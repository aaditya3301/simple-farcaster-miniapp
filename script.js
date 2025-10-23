// Farcaster Mini App - Proper SDK Integration
// This follows the official Farcaster documentation pattern

// Check if we're in development mode (for mock SDK)
const isDevelopment = !window.farcaster && !window.farcasterSdk && 
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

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

// DOM elements (will be initialized when DOM is ready)
let loadingElement, contentElement, authStatusElement, usernameElement, displayNameElement;
let currentTimeElement, appReadyStatusElement, appVersionElement, sdkStatusElement;
let uptimeElement, environmentElement, lastUpdatedElement;

// Wait for real Farcaster SDK to be available
async function waitForFarcasterSDK() {
    console.log("⏳ Waiting for Farcaster SDK...");
    
    return new Promise(resolve => {
        const check = () => {
            if (window.farcaster?.actions?.ready) {
                console.log("✅ Farcaster SDK detected");
                resolve(window.farcaster);
            } else if (isDevelopment) {
                console.log("🔧 Development mode - using mock SDK");
                // Mock SDK for development only
                const mockSdk = {
                    actions: {
                        ready: async () => {
                            console.log('Mock SDK ready called - app would be ready in real Farcaster client');
                            return Promise.resolve();
                        }
                    },
                    context: {
                        user: {
                            username: 'demo-user',
                            displayName: 'Demo User'
                        }
                    }
                };
                resolve(mockSdk);
            } else {
                console.log("⏳ Still waiting for Farcaster SDK...");
                setTimeout(check, 100);
            }
        };
        check();
    });
}

// Call sdk.actions.ready() to hide splash screen
async function callSDKReady(sdk) {
    try {
        console.log("🎯 Calling sdk.actions.ready()...");
        await sdk.actions.ready();
        console.log("🎉 SDK ready called successfully - splash screen should be hidden");
        return true;
    } catch (error) {
        console.error('Error calling sdk.actions.ready():', error);
        return false;
    }
}

// Initialize DOM elements
function initializeDOMElements() {
    loadingElement = document.getElementById('loading');
    contentElement = document.getElementById('content');
    authStatusElement = document.getElementById('auth-status');
    usernameElement = document.getElementById('username');
    displayNameElement = document.getElementById('display-name');
    currentTimeElement = document.getElementById('current-time');
    appReadyStatusElement = document.getElementById('app-ready-status');
    appVersionElement = document.getElementById('app-version');
    sdkStatusElement = document.getElementById('sdk-status');
    uptimeElement = document.getElementById('uptime');
    environmentElement = document.getElementById('environment');
    lastUpdatedElement = document.getElementById('last-updated');
}

// Authenticate user through Farcaster SDK
async function authenticateUser(sdk) {
    try {
        authStatusElement.textContent = 'Authenticating...';
        
        // Check if SDK has user context
        if (sdk.context && sdk.context.user) {
            const user = sdk.context.user;
            
            if (user && user.username) {
                // Authentication successful
                appState.user = {
                    username: user.username,
                    displayName: user.displayName || user.username,
                    isAuthenticated: true
                };
                
                appState.environment = 'farcaster';
                environmentElement.textContent = 'Farcaster Client';
                console.log('Authentication successful:', appState.user);
            } else {
                throw new Error('User data not available');
            }
        } else if (isDevelopment) {
            // Development mode
            appState.user = {
                username: 'demo-user',
                displayName: 'Demo User',
                isAuthenticated: true
            };
            appState.environment = 'development';
            environmentElement.textContent = 'Development Mode';
            console.log('Development mode: using demo user');
        } else {
            throw new Error('SDK context not available');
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
        authStatusElement.textContent = 'Authenticated';
        usernameElement.textContent = `Username: ${appState.user.username}`;
        displayNameElement.textContent = `Display Name: ${appState.user.displayName}`;
    } else {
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
    const buildDate = new Date('2024-01-01');
    lastUpdatedElement.textContent = buildDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Handle authentication errors
function handleAuthenticationError(error) {
    appState.user = {
        username: null,
        displayName: null,
        isAuthenticated: false
    };
    
    authStatusElement.textContent = 'Not authenticated';
    usernameElement.textContent = 'Username: Not available';
    displayNameElement.textContent = 'Display Name: Not available';
    
    appState.environment = 'error';
    environmentElement.textContent = 'Error';
    
    console.error('Authentication error:', error);
}

// Handle initialization errors
function handleInitializationError(error) {
    console.error('Initialization error:', error);
    
    loadingElement.innerHTML = `
        <div class="error">
            <p>Error loading app: ${error.message}</p>
            <p>Please try refreshing the page.</p>
        </div>
    `;
    
    if (appReadyStatusElement) {
        appReadyStatusElement.textContent = 'App failed to load';
    }
    
    if (error.message.includes('SDK')) {
        loadingElement.innerHTML += '<p><small>Note: This app requires running in a Farcaster client.</small></p>';
    }
}

// Main app initialization
async function initializeApp() {
    try {
        console.log("🚀 Initializing Farcaster Mini App...");
        
        // Initialize DOM elements
        initializeDOMElements();
        
        // Update SDK status
        sdkStatusElement.textContent = 'SDK Status: Waiting for Farcaster SDK...';
        
        // Wait for the real Farcaster SDK to be available
        const sdk = await waitForFarcasterSDK();
        
        // Update SDK status
        sdkStatusElement.textContent = 'SDK Status: SDK Found';
        appState.sdkInitialized = true;
        
        // Initialize app components
        updateCurrentTime();
        setInterval(updateCurrentTime, 1000);
        setInterval(updateUptime, 1000);
        initializeAppInfo();
        
        // Authenticate user
        await authenticateUser(sdk);
        
        // Mark app as loaded
        appState.isLoaded = true;
        
        // Show content and hide loading
        loadingElement.classList.add('hidden');
        contentElement.classList.remove('hidden');
        appReadyStatusElement.textContent = 'App is ready! ✅';
        
        // Small delay to ensure DOM is fully rendered (prevent jitter)
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // CRITICAL: Call sdk.actions.ready() ONLY after interface is fully ready
        sdkStatusElement.textContent = 'SDK Status: Calling ready()...';
        const readySuccess = await callSDKReady(sdk);
        
        if (readySuccess) {
            sdkStatusElement.textContent = 'SDK Status: Ready called successfully ✅';
        } else {
            sdkStatusElement.textContent = 'SDK Status: Ready call failed ❌';
        }
        
        console.log("✅ App initialization complete - interface should be visible");
        
    } catch (error) {
        console.error('Error initializing app:', error);
        handleInitializationError(error);
    }
}

// Start the app when DOM is loaded
document.addEventListener("DOMContentLoaded", initializeApp);