// Import Farcaster Mini App SDK
// Note: In a real deployment, this would be bundled or loaded via CDN
let sdk = null;

// Try to load SDK, but gracefully handle if not available
try {
    // Check for the real Farcaster SDK first
    if (typeof window !== 'undefined') {
        // Check if SDK was loaded by the HTML script
        if (window.farcasterSdk) {
            sdk = window.farcasterSdk;
            console.log('Using pre-loaded Farcaster SDK');
        } else if (window.farcaster) {
            sdk = window.farcaster;
            console.log('Using window.farcaster SDK');
        } else {
            throw new Error('SDK not available');
        }
    } else {
        throw new Error('Window not available');
    }
} catch (error) {
    console.warn('Failed to load Farcaster SDK, using mock:', error);
    // Fallback mock SDK for development/testing
    sdk = {
        actions: {
            ready: async () => {
                console.log('Mock SDK ready called - app would be ready in real Farcaster client');
                return Promise.resolve();
            }
        },
        context: null // No user context in mock
    };
}

// CRITICAL: Call sdk.actions.ready() as soon as possible
// This function will keep trying until SDK is available or timeout
async function waitForSDKAndCallReady() {
    const maxAttempts = 50; // 5 seconds max wait
    const delayMs = 100; // Check every 100ms
    
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        try {
            // Try to get SDK from any available source
            let currentSdk = sdk;
            if (!currentSdk && typeof window !== 'undefined') {
                if (window.farcasterSdk) {
                    currentSdk = window.farcasterSdk;
                } else if (window.farcaster) {
                    currentSdk = window.farcaster;
                }
            }
            
            if (currentSdk && currentSdk.actions && currentSdk.actions.ready) {
                console.log(`SDK found on attempt ${attempt + 1}, calling ready()...`);
                await currentSdk.actions.ready();
                console.log('SUCCESS: sdk.actions.ready() called - splash screen should be hidden');
                return true;
            }
            
            // Wait before next attempt
            if (attempt < maxAttempts - 1) {
                await new Promise(resolve => setTimeout(resolve, delayMs));
            }
            
        } catch (error) {
            console.error(`Ready call attempt ${attempt + 1} failed:`, error);
            if (attempt < maxAttempts - 1) {
                await new Promise(resolve => setTimeout(resolve, delayMs));
            }
        }
    }
    
    console.warn('Failed to call sdk.actions.ready() after all attempts - app may not be in Farcaster client');
    return false;
}

// Start trying to call ready immediately
waitForSDKAndCallReady();

// App state
let appState = {
    isLoaded: false,
    user: {
        username: null,
        displayName: null,
        isAuthenticated: false
    },
    currentTime: new Date(),
    startTime: new Date(),
    sdkInitialized: false,
    environment: 'unknown'
};

// DOM elements
const loadingElement = document.getElementById('loading');
const contentElement = document.getElementById('content');
const authStatusElement = document.getElementById('auth-status');
const usernameElement = document.getElementById('username');
const displayNameElement = document.getElementById('display-name');
const currentTimeElement = document.getElementById('current-time');
const appReadyStatusElement = document.getElementById('app-ready-status');
const appVersionElement = document.getElementById('app-version');
const sdkStatusElement = document.getElementById('sdk-status');
const uptimeElement = document.getElementById('uptime');
const environmentElement = document.getElementById('environment');
const lastUpdatedElement = document.getElementById('last-updated');

// Initialize Farcaster SDK
async function initializeFarcasterSDK() {
    try {
        console.log('Initializing Farcaster SDK...');
        sdkStatusElement.textContent = 'SDK Status: Initializing...';
        
        // Check if SDK is available
        if (!sdk) {
            throw new Error('Farcaster SDK not available');
        }
        
        // Verify SDK has required methods
        if (!sdk.actions) {
            throw new Error('SDK actions not available');
        }
        
        // Determine environment
        if (sdk.context && sdk.context.user) {
            appState.environment = 'farcaster';
            environmentElement.textContent = 'Farcaster Client';
        } else if (window.farcaster) {
            appState.environment = 'farcaster-no-user';
            environmentElement.textContent = 'Farcaster Client (No User)';
        } else {
            appState.environment = 'development';
            environmentElement.textContent = 'Development Mode';
        }
        
        appState.sdkInitialized = true;
        sdkStatusElement.textContent = 'SDK Status: Initialized';
        console.log('Farcaster SDK initialized successfully');
        
    } catch (error) {
        console.error('Failed to initialize Farcaster SDK:', error);
        sdkStatusElement.textContent = 'SDK Status: Failed';
        appState.environment = 'error';
        environmentElement.textContent = 'Error';
        throw new Error(`SDK initialization failed: ${error.message}`);
    }
}

// Call sdk.actions.ready() to signal app is ready
async function callSDKReady() {
    try {
        console.log('Calling sdk.actions.ready()...');
        
        // Try to get SDK from multiple possible sources
        let currentSdk = sdk;
        if (!currentSdk && typeof window !== 'undefined') {
            if (window.farcasterSdk) {
                currentSdk = window.farcasterSdk;
            } else if (window.farcaster) {
                currentSdk = window.farcaster;
            }
        }
        
        // Ensure SDK and actions are available
        if (!currentSdk || !currentSdk.actions || !currentSdk.actions.ready) {
            console.warn('SDK ready method not available - app may not be running in Farcaster client');
            return;
        }
        
        // Call ready to hide splash screen
        await currentSdk.actions.ready();
        console.log('Successfully called sdk.actions.ready() - splash screen should be hidden');
        
    } catch (error) {
        console.error('Error calling sdk.actions.ready():', error);
        // Don't throw here as this shouldn't break the app
        // The app should still work even if ready() fails
    }
}

// Initialize the app
async function initializeApp() {
    try {
        console.log('Initializing Farcaster Mini App...');
        
        // Note: sdk.actions.ready() is already being called immediately when script loads
        // No need to call it again here
        
        // Initialize Farcaster SDK
        await initializeFarcasterSDK();
        
        // Update current time
        updateCurrentTime();
        
        // Set up time update interval
        setInterval(updateCurrentTime, 1000);
        
        // Set up uptime update interval
        setInterval(updateUptime, 1000);
        
        // Initialize app info
        initializeAppInfo();
        
        // Initialize SDK and authenticate user
        await authenticateUser();
        
        // Mark app as loaded and ready
        appState.isLoaded = true;
        
        // Hide loading screen and show content
        loadingElement.classList.add('hidden');
        contentElement.classList.remove('hidden');
        
        // Update app status
        appReadyStatusElement.textContent = 'App is ready! ✅';
        
    } catch (error) {
        console.error('Error initializing app:', error);
        handleInitializationError(error);
    }
}

// Authenticate user through Farcaster SDK
async function authenticateUser() {
    try {
        authStatusElement.textContent = 'Authenticating...';
        
        // Check if SDK is available and has user context
        if (!sdk || !sdk.context || !sdk.context.user) {
            console.warn('SDK context not available - may not be running in Farcaster client');
            
            // In development mode, simulate a demo user
            if (appState.environment === 'development') {
                console.log('Development mode: using demo user');
                appState.user = {
                    username: 'demo-user',
                    displayName: 'Demo User',
                    isAuthenticated: true
                };
                updateUserDisplay();
                return;
            }
            
            throw new Error('SDK context not available');
        }
        
        // Get user information from SDK context
        const user = sdk.context.user;
        
        if (user && user.username) {
            // Authentication successful - user data is available
            appState.user = {
                username: user.username,
                displayName: user.displayName || user.username,
                isAuthenticated: true
            };
            
            console.log('Authentication successful:', appState.user);
        } else {
            // No user data available - authentication failed
            throw new Error('User data not available');
        }
        
        updateUserDisplay();
        
    } catch (error) {
        console.error('Authentication error:', error);
        handleAuthenticationError(error);
    }
}

// Update user display in the UI
function updateUserDisplay() {
    if (appState.user.isAuthenticated) {
        // Requirements 2.2 and 2.3: Display username and display name when authentication succeeds
        authStatusElement.textContent = 'Authenticated';
        usernameElement.textContent = `Username: ${appState.user.username}`;
        displayNameElement.textContent = `Display Name: ${appState.user.displayName}`;
    } else {
        // Requirement 2.4: Display "Not authenticated" message if authentication fails
        authStatusElement.textContent = 'Not authenticated';
        usernameElement.textContent = 'Username: Not available';
        displayNameElement.textContent = 'Display Name: Not available';
    }
}

// Update current time display
function updateCurrentTime() {
    appState.currentTime = new Date();
    const timeString = appState.currentTime.toLocaleString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    currentTimeElement.textContent = `Current Time: ${timeString}`;
}

// Update uptime display
function updateUptime() {
    const now = new Date();
    const uptimeMs = now - appState.startTime;
    const uptimeSeconds = Math.floor(uptimeMs / 1000);
    const minutes = Math.floor(uptimeSeconds / 60);
    const seconds = uptimeSeconds % 60;
    
    if (minutes > 0) {
        uptimeElement.textContent = `Uptime: ${minutes}m ${seconds}s`;
    } else {
        uptimeElement.textContent = `Uptime: ${seconds} seconds`;
    }
}

// Initialize app information
function initializeAppInfo() {
    // Set last updated time (simulating build time)
    const buildDate = new Date('2024-01-01'); // This would typically come from build process
    lastUpdatedElement.textContent = buildDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Handle initialization errors
function handleInitializationError(error) {
    console.error('Initialization error:', error);
    
    // Show error in loading element
    loadingElement.innerHTML = `
        <div class="error">
            <p>Error loading app: ${error.message}</p>
            <p>Please try refreshing the page.</p>
        </div>
    `;
    
    // Also update app status if elements are available
    if (appReadyStatusElement) {
        appReadyStatusElement.textContent = 'App failed to load';
    }
    
    // If it's an SDK error, show specific guidance
    if (error.message.includes('SDK')) {
        loadingElement.innerHTML += '<p><small>Note: This app requires running in a Farcaster client.</small></p>';
    }
}

// Handle authentication errors
function handleAuthenticationError(error) {
    // Set user state to not authenticated
    appState.user = {
        username: null,
        displayName: null,
        isAuthenticated: false
    };
    
    // Update UI to show "Not authenticated" as required by requirement 2.4
    authStatusElement.textContent = 'Not authenticated';
    usernameElement.textContent = 'Username: Not available';
    displayNameElement.textContent = 'Display Name: Not available';
    
    console.error('Authentication error:', error);
}

// Start the app when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeApp);