// Simple Farcaster Mini App - FIXED for Race Condition
// Waits for DOMContentLoaded before calling sdk.actions.ready()

// CRITICAL: Ensure SDK is ready - FIXED VERSION
async function ensureSDKReady() {
    console.log("🚀 Waiting for Farcaster SDK to be available...");
    
    let attempts = 0;
    const maxAttempts = 100; // 10 seconds max (increased for slow devices)
    
    // Poll until SDK is available
    while (attempts < maxAttempts) {
        attempts++;
        
        // Check for imported SDK first
        if (window.farcasterSdk?.actions?.ready) {
            console.log("✅ Imported Farcaster SDK found! Calling ready()...");
            try {
                await window.farcasterSdk.actions.ready();
                console.log("🎉 SUCCESS: sdk.actions.ready() called - splash screen should be hidden!");
                return true;
            } catch (error) {
                console.error("❌ Error calling ready():", error);
                return false;
            }
        }
        
        // Check for injected SDK (fallback)
        if (window.farcaster?.actions?.ready) {
            console.log("✅ Injected Farcaster SDK found! Calling ready()...");
            try {
                await window.farcaster.actions.ready();
                console.log("🎉 SUCCESS: window.farcaster.actions.ready() called - splash screen should be hidden!");
                return true;
            } catch (error) {
                console.error("❌ Error calling ready():", error);
                return false;
            }
        }
        
        // Only log progress occasionally to avoid spam
        if (attempts === 1 || attempts % 20 === 0) {
            console.log(`Still waiting for SDK... (attempt ${attempts}/${maxAttempts})`);
        }
        
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log("⏰ Timeout: No Farcaster SDK found (testing in browser - this is normal)");
    console.log("💡 To test splash screen behavior, use the Farcaster Mini App preview tool");
    return false;
}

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

// Get SDK (imported or injected)
function getSDK() {
    return window.farcasterSdk || window.farcaster;
}

// Authenticate user
async function authenticateUser() {
    try {
        authStatusElement.textContent = 'Authenticating...';
        
        const sdk = getSDK();
        
        if (sdk?.context?.user) {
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
        
        // Update SDK status
        const sdk = getSDK();
        if (sdk) {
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

// CRITICAL FIX: Wait for DOMContentLoaded before calling ready()
document.addEventListener("DOMContentLoaded", async () => {
    console.log("📄 DOM loaded, now calling SDK ready...");
    
    // Call SDK ready FIRST (before app initialization)
    await ensureSDKReady();
    
    // Then initialize the app
    await initializeApp();
});