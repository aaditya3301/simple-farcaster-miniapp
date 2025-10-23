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

// Call sdk.actions.ready() to hide splash screen after app is fully loaded
async function waitForSDKAndCallReady() {
    try {
        console.log('App interface is ready, calling sdk.actions.ready()...');

        // Debug: Check what's available
        console.log('Available SDK sources:', {
            windowFarcasterSdk: !!window.farcasterSdk,
            windowFarcaster: !!window.farcaster,
            localSdk: !!sdk
        });

        // Get SDK from window (should be available by now)
        let currentSdk = window.farcasterSdk || window.farcaster || sdk;

        if (currentSdk && currentSdk.actions && currentSdk.actions.ready) {
            console.log('SDK found, calling ready()...');
            // Call ready to hide splash screen - app interface is now ready
            await currentSdk.actions.ready();
            console.log('SUCCESS: sdk.actions.ready() called - splash screen hidden, app visible');
            return true;
        } else {
            console.warn('SDK not available - app may not be running in Farcaster client');
            console.log('SDK debug info:', {
                currentSdk: !!currentSdk,
                hasActions: !!(currentSdk && currentSdk.actions),
                hasReady: !!(currentSdk && currentSdk.actions && currentSdk.actions.ready)
            });
            return false;
        }

    } catch (error) {
        console.error('Error calling sdk.actions.ready():', error);
        return false;
    }
}

// Don't call ready immediately - wait until app is fully loaded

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



// Initialize the app
async function initializeApp() {
    try {
        console.log('Initializing Farcaster Mini App...');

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

        // Small delay to ensure DOM is fully rendered and avoid jitter
        await new Promise(resolve => setTimeout(resolve, 100));

        // CRITICAL: Call sdk.actions.ready() ONLY after interface is fully loaded and ready
        // This hides the splash screen and shows the app content
        await waitForSDKAndCallReady();
        console.log('App initialization complete - interface should be visible');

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