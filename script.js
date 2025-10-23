// Simple Farcaster Mini App - Production Ready
// Waits for real Farcaster SDK and calls ready() properly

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
    environment: 'unknown'
};

// DOM elements
let loadingElement, contentElement, authStatusElement, usernameElement, displayNameElement;
let currentTimeElement, appReadyStatusElement, sdkStatusElement;
let uptimeElement, environmentElement, lastUpdatedElement;

// Initialize DOM elements
function initializeDOMElements() {
    loadingElement = document.getElementById('loading');
    contentElement = document.getElementById('content');
    authStatusElement = document.getElementById('auth-status');
    usernameElement = document.getElementById('username');
    displayNameElement = document.getElementById('display-name');
    currentTimeElement = document.getElementById('current-time');
    appReadyStatusElement = document.getElementById('app-ready-status');
    sdkStatusElement = document.getElementById('sdk-status');
    uptimeElement = document.getElementById('uptime');
    environmentElement = document.getElementById('environment');
    lastUpdatedElement = document.getElementById('last-updated');
}

// Wait for Farcaster SDK and call ready() - with timeout for local testing
async function waitForFarcasterSDKAndCallReady() {
    console.log("⏳ Waiting for Farcaster SDK...");

    return new Promise(resolve => {
        let attempts = 0;
        const maxAttempts = 20; // 2 seconds max wait

        const check = () => {
            attempts++;

            // Check for real Farcaster SDK
            if (window.farcaster?.actions?.ready) {
                console.log("✅ Farcaster SDK detected");
                // Call ready immediately when SDK is found
                window.farcaster.actions.ready()
                    .then(() => {
                        console.log("🎉 SDK ready called successfully - splash screen hidden");
                        resolve(window.farcaster);
                    })
                    .catch(error => {
                        console.error("Error calling ready:", error);
                        resolve(window.farcaster); // Still resolve to continue app
                    });
            } else if (attempts >= maxAttempts) {
                // Timeout - probably testing locally
                console.log("⏰ Timeout waiting for Farcaster SDK - continuing without it (local testing)");
                resolve(null);
            } else {
                // Keep checking every 100ms
                setTimeout(check, 100);
            }
        };
        check();
    });
}

// Authenticate user
async function authenticateUser(sdk) {
    try {
        authStatusElement.textContent = 'Authenticating...';

        if (sdk && sdk.context && sdk.context.user) {
            const user = sdk.context.user;

            appState.user = {
                username: user.username || 'farcaster-user',
                displayName: user.displayName || user.username || 'Farcaster User',
                isAuthenticated: true
            };

            appState.environment = 'farcaster';
            environmentElement.textContent = 'Farcaster Client';
            console.log('Authentication successful:', appState.user);
        } else if (sdk) {
            // SDK exists but no user context
            appState.user = {
                username: null,
                displayName: null,
                isAuthenticated: false
            };
            appState.environment = 'farcaster-no-user';
            environmentElement.textContent = 'Farcaster Client (No User)';
        } else {
            // No SDK - probably local testing
            appState.user = {
                username: 'local-test-user',
                displayName: 'Local Test User',
                isAuthenticated: true
            };
            appState.environment = 'local-testing';
            environmentElement.textContent = 'Local Testing Mode';
            console.log('Local testing mode - using test user');
        }

        updateUserDisplay();

    } catch (error) {
        console.error('Authentication error:', error);
        handleAuthenticationError();
    }
}

// Update user display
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

// Update current time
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

// Update uptime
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

// Initialize app info
function initializeAppInfo() {
    const buildDate = new Date();
    lastUpdatedElement.textContent = buildDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Handle authentication errors
function handleAuthenticationError() {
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
}

// Main app initialization
async function initializeApp() {
    try {
        console.log("🚀 Initializing Farcaster Mini App...");

        // Initialize DOM elements
        initializeDOMElements();

        // Update status
        sdkStatusElement.textContent = 'SDK Status: Waiting for Farcaster SDK...';

        // Wait for Farcaster SDK and call ready() immediately
        const sdk = await waitForFarcasterSDKAndCallReady();

        // Update status based on whether SDK was found
        if (sdk) {
            sdkStatusElement.textContent = 'SDK Status: Ready called ✅';
        } else {
            sdkStatusElement.textContent = 'SDK Status: Not found (Local Testing)';
        }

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

        console.log("✅ App initialization complete");

    } catch (error) {
        console.error('Error initializing app:', error);

        // Show error but still try to show the app
        loadingElement.innerHTML = `
            <div class="error">
                <p>Error: ${error.message}</p>
                <p>App may not be running in Farcaster client.</p>
            </div>
        `;

        // Still show content after a delay
        setTimeout(() => {
            loadingElement.classList.add('hidden');
            contentElement.classList.remove('hidden');
            appReadyStatusElement.textContent = 'App loaded with errors';
            sdkStatusElement.textContent = 'SDK Status: Error';
            environmentElement.textContent = 'Error - Not in Farcaster';
        }, 2000);
    }
}

// Start the app when DOM is loaded
document.addEventListener("DOMContentLoaded", initializeApp);