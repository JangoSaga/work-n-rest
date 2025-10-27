# Work-n-Rest — Chrome Extension

A lightweight Pomodoro-style productivity extension that enforces break periods by blurring distracting tabs and optionally blocking navigation to blacklisted sites.

## Features
- Pomodoro timer with Focus (25 min) and Break (5 min) sessions (durations are configurable in code).
- Global blur overlay on active tabs during breaks with a friendly break card (content script).
- Block navigation to configured distracting sites while in Focus mode.
- Persisted state using chrome.storage (timer state, blocked sites, working site).
- API via chrome.runtime messages for starting/stopping timers and managing site lists.

## Tech stack
- Chrome Extension platform (Manifest V3 compatible patterns)
- Plain JavaScript (background service worker + content script)
- DOM/CSS for overlay UI injected by the content script

## How it works (referenced files)
- background.js
    - Manages timer state, switching between focus and break sessions.
    - Stores/restores state (focusMode, remainingTime, blockedSites, workingSite, timerActive).
    - Applies/removes blur across tabs using chrome.scripting.executeScript and chrome.tabs.sendMessage.
    - Listens to chrome.webNavigation.onBeforeNavigate to redirect attempts to distracting sites to a warning page when focus mode is active.
    - Exposes message handlers: `startFocus`, `startBreak`, `stopTimer`, `addSite`, `removeSite`, `setWorkingSite`, `clearWorkingSite`, `getState`.

- content.js
    - Injects a full-page, high-z-index overlay with a centered card and randomized break tip.
    - Provides functions to create/remove the overlay and listens for `applyBlur` / `removeBlur` messages from the background script.

## Permissions required
Add these to manifest.json:
- "storage" — persist timer and site lists
- "tabs" — query and update tabs
- "scripting" — inject content scripts programmatically
- "webNavigation" — block/redirect navigation to distracting sites

Also include host permissions or use broad tab queries depending on your manifest configuration.

## Installation (developer / local)
1. Clone or copy the repository to a local folder.
2. Open Chrome and go to chrome://extensions.
3. Enable "Developer mode" (top-right).
4. Click "Load unpacked" and select the extension folder (`work-n-rest`).
5. Ensure the extension's manifest lists the required permissions and references `background.js` and `content.js`.
6. Use the extension popup (or your UI) to start Focus / Break or manage blocked sites. Alternatively, use the runtime message API for testing:
     - chrome.runtime.sendMessage({ action: "startFocus" })
     - chrome.runtime.sendMessage({ action: "startBreak" })
     - chrome.runtime.sendMessage({ action: "stopTimer" })

## Developed by ❤️ JangoSaga