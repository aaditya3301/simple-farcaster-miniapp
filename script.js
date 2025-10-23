// ======= App State =======
let appState = {
    isLoaded: false,
    user: { username: null, displayName: null, isAuthenticated: false },
    currentTime: new Date(),
    startTime: new Date(),
    environment: 'unknown'
};

// ======= DOM Elements =======
let loadingEl, contentEl, authStatusEl, usernameEl, displayNameEl;
let currentTimeEl, appReadyStatusEl, sdkStatusEl;
let uptimeEl, environmentEl, lastUpdatedEl;

function initDOM() {
    loadingEl = document.getElementById('loading');
    contentEl = document.getElementById('content');
    authStatusEl = document.getElementById('auth-status');
    usernameEl = document.getElementById('username');
    displayNameEl = document.getElementById('display-name');
    currentTimeEl = document.getElementById('current-time');
    appReadyStatusEl = document.getElementById('app-ready-status');
    sdkStatusEl = document.getElementById('sdk-status');
    uptimeEl = document.getElementById('uptime');
    environmentEl = document.getElementById('environment');
    lastUpdatedEl = document.getElementById('last-updated');
}

// ======= SDK Detection & Ready =======
async function callSDKReady() {
    console.log("🚀 Waiting for Farcaster SDK...");
    const maxAttempts = 100; // 10s max
    let attempts = 0;

    while (attempts < maxAttempts) {
        attempts++;
        const sdk = window.farcasterSdk || window.farcaster;
        if (sdk?.actions?.ready) {
            try {
                await sdk.actions.ready();
                console.log("🎉 Farcaster SDK ready() called successfully!");
                return sdk;
            } catch (err) {
                console.error("❌ Error calling ready():", err);
                return null;
            }
        }
        await new Promise(res => setTimeout(res, 100));
    }

    console.warn("⏰ Timeout waiting for SDK (local testing likely)");
    return null;
}

// ======= Authentication =======
async function authenticateUser(sdk) {
    try {
        authStatusEl.textContent = 'Authenticating...';
        if (sdk?.context?.user) {
            const user = sdk.context.user;
            appState.user = {
                username: user.username || 'farcaster-user',
                displayName: user.displayName || user.username || 'Farcaster User',
                isAuthenticated: true
            };
            appState.environment = 'farcaster';
        } else if (sdk) {
            appState.user = { username: null, displayName: null, isAuthenticated: false };
            appState.environment = 'farcaster-no-user';
        } else {
            appState.user = { username: 'local-test-user', displayName: 'Local Test User', isAuthenticated: true };
            appState.environment = 'local-testing';
        }
        environmentEl.textContent = appState.environment;
        updateUserDisplay();
    } catch (err) {
        console.error('Authentication error:', err);
        appState.user = { username: null, displayName: null, isAuthenticated: false };
        environmentEl.textContent = 'error';
        updateUserDisplay();
    }
}

function updateUserDisplay() {
    if (appState.user.isAuthenticated) {
        authStatusEl.textContent = 'Authenticated';
        usernameEl.textContent = `Username: ${appState.user.username}`;
        displayNameEl.textContent = `Display Name: ${appState.user.displayName}`;
    } else {
        authStatusEl.textContent = 'Not authenticated';
        usernameEl.textContent = 'Username: Not available';
        displayNameEl.textContent = 'Display Name: Not available';
    }
}

// ======= Time & Uptime =======
function updateCurrentTime() {
    appState.currentTime = new Date();
    currentTimeEl.textContent = `Current Time: ${appState.currentTime.toLocaleString()}`;
}

function updateUptime() {
    const uptimeSeconds = Math.floor((new Date() - appState.startTime) / 1000);
    const minutes = Math.floor(uptimeSeconds / 60);
    const seconds = uptimeSeconds % 60;
    uptimeEl.textContent = minutes > 0 ? `Uptime: ${minutes}m ${seconds}s` : `Uptime: ${seconds}s`;
}

// ======= App Info =======
function initAppInfo() {
    lastUpdatedEl.textContent = new Date().toLocaleDateString();
}

// ======= Main App Init =======
async function initializeApp() {
    initDOM();

    const sdk = await callSDKReady();
    sdkStatusEl.textContent = sdk ? 'SDK Found ✅' : 'SDK Not Found (Local Test)';

    setInterval(updateCurrentTime, 1000);
    setInterval(updateUptime, 1000);
    initAppInfo();

    await authenticateUser(sdk);

    appState.isLoaded = true;
    loadingEl.classList.add('hidden');
    contentEl.classList.remove('hidden');
    appReadyStatusEl.textContent = 'App is ready! ✅';
    console.log("✅ App fully initialized");
}

document.addEventListener('DOMContentLoaded', initializeApp);
