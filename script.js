// Simple Farcaster Mini App - FIXED for Splash Screen Issue
// Calls sdk.actions.ready() immediately when SDK is detected

// CRITICAL: Call ready() as soon as possible
(function callReadyImmediately() {
    console.log("🚀 Starting immediate ready() call check...");
    
    let attempts = 0;
    const maxAttempts = 50; // 5 seconds max
    
    function checkAndCallReady() {
        attempts++;
        console.log(`Attempt ${attempts}: Checking for Farcaster SDK...`);
        
        if (window.farcaster?.actions?.ready) {
            console.log("✅ Farcaster SDK detected! Calling ready()...");
            
            window.farcaster.actions.ready()
                .then(() => {
                    console.log("🎉 SUCCESS: sdk.actions.ready() called - splash screen should be hidden!");
                })
                .catch(error => {
                    console.error("❌ Error calling ready():", error);
                });
            
            return; // Stop checking once we call ready()
        }
        
        if (attempts < maxAttempts) {
            setTimeout(checkAndCallReady, 100);
        } else {
            console.log("⏰ Timeout: No Farcaster SDK found (probably local testing)");
        }
    }
    
    // Start checking immediately
    checkAndCallReady();
})();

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

// Authenticate user
async function authenticateUser() {
    try {
        authStatusElement.textContent = 'Authenticating...';
        
        if (window.farcaster?.context?.user) {
            const user = window.farcaster.context.user;
            
            appState.user = {
                username: user.username || 'farcaster-user',
                displayName: user.displayName || user.username || 'Farcaster User',
                isAuthenticated: true
            };
            
            appState.environment = 'farcaster';
            environmentElement.textContent = 'Farcaster Client';
            console.log('Authentication successful:', appState.user);
        } else if (window.farcaster) {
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
        
        // Update SDK status
        if (window.farcaster) {
            sdkStatusElement.textContent = 'SDK Status: Farcaster SDK Found ✅';
        } else {
            sdkStatusElement.textContent = 'SDK Status: Not found (Local Testing)';
        }
        
        // Initialize app components
        updateCurrentTime();
        setInterval(updateCurrentTime, 1000);
        setInterval(updateUptime, 1000);
        initializeAppInfo();
        
        // Authenticate user
        await authenticateUser();
        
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