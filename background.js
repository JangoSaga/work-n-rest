// background.js
// Permissions required in manifest.json: "storage", "tabs", "scripting", "webNavigation"

let focusMode = false;
let distractingSites = [];
let workingSite = null;
let timer = null;
let remainingTime = 0;
let timerActive = false; // NEW: Track if timer is actually running

// Load state on startup
chrome.storage.local.get(
  ["focusMode", "remainingTime", "blockedSites", "workingSite", "timerActive"],
  (data) => {
    distractingSites = data.blockedSites || [];
    workingSite = data.workingSite || null;
    timerActive = data.timerActive || false;

    // Only restore timer if it was actually active
    if (
      data.timerActive &&
      data.focusMode !== undefined &&
      data.remainingTime > 0
    ) {
      focusMode = data.focusMode;
      remainingTime = data.remainingTime;
      runTimer();
    }
  }
);

// ---------- Timer control ----------
function startFocus() {
  focusMode = true;
  remainingTime = 25 * 60;
  timerActive = true;
  console.log("Started FOCUS (25 min).");
  broadcastToAllTabs({ action: "removeBlur" });
  chrome.storage.local.set({ timerActive: true });
  runTimer();
}

function startBreak() {
  focusMode = false;
  remainingTime = 5 * 60;
  timerActive = true;
  console.log("Started BREAK (5 min).");
  applyBlurToAllTabs();
  chrome.storage.local.set({ timerActive: true });
  runTimer();
}

function stopTimer() {
  clearInterval(timer);
  timer = null;
  timerActive = false;
  remainingTime = 0;
  chrome.storage.local.set({ timerActive: false, remainingTime: 0 });
}

function runTimer() {
  clearInterval(timer);
  timer = setInterval(() => {
    remainingTime--;
    chrome.storage.local.set({ focusMode, remainingTime });

    if (remainingTime <= 0) {
      clearInterval(timer);
      if (focusMode) {
        startBreak();
      } else {
        startFocus();
      }
    }
  }, 1000);
}

// ---------- Tab / Blur helpers ----------
function broadcastToAllTabs(message) {
  chrome.tabs.query({}, (tabs) => {
    for (const tab of tabs) {
      if (
        !tab.url ||
        tab.url.startsWith("chrome://") ||
        tab.url.startsWith("chrome-extension://")
      )
        continue;
      chrome.tabs.sendMessage(tab.id, message, () => {});
    }
  });
}

function shouldBlurTab(url) {
  if (!workingSite) return true;

  try {
    const hostname = new URL(url).hostname;
    return hostname === workingSite;
  } catch (e) {
    return true;
  }
}

function applyBlurToAllTabs() {
  chrome.tabs.query({}, (tabs) => {
    for (const tab of tabs) {
      if (
        !tab.url ||
        tab.url.startsWith("chrome://") ||
        tab.url.startsWith("chrome-extension://")
      )
        continue;

      if (shouldBlurTab(tab.url)) {
        chrome.scripting
          .executeScript({
            target: { tabId: tab.id },
            files: ["content.js"],
          })
          .then(() => {
            chrome.tabs.sendMessage(tab.id, { action: "applyBlur" }, () => {});
          })
          .catch(() => {});
      }
    }
  });
}

// ---------- Navigation blocking ----------
chrome.webNavigation.onBeforeNavigate.addListener(
  (details) => {
    if (!focusMode || !timerActive) return;
    if (details.frameId !== 0) return;

    const url = (details.url || "").toLowerCase();
    if (distractingSites.some((site) => url.includes(site))) {
      chrome.tabs.update(details.tabId, {
        url: chrome.runtime.getURL("/pages/warning.html"),
      });
    }
  },
  { url: [{}] }
);

// ---------- Message handling ----------
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "startFocus") {
    startFocus();
    sendResponse({ ok: true });
  } else if (msg.action === "startBreak") {
    startBreak();
    sendResponse({ ok: true });
  } else if (msg.action === "stopTimer") {
    stopTimer();
    broadcastToAllTabs({ action: "removeBlur" });
    sendResponse({ ok: true });
  } else if (msg.action === "addSite") {
    if (msg.site && typeof msg.site === "string") {
      const site = msg.site.toLowerCase();
      if (!distractingSites.includes(site)) {
        distractingSites.push(site);
        chrome.storage.local.set({ blockedSites: distractingSites });
      }
      sendResponse({ ok: true });
    } else {
      sendResponse({ ok: false });
    }
  } else if (msg.action === "removeSite") {
    if (
      typeof msg.index === "number" &&
      msg.index >= 0 &&
      msg.index < distractingSites.length
    ) {
      distractingSites.splice(msg.index, 1);
      chrome.storage.local.set({ blockedSites: distractingSites });
      sendResponse({ ok: true });
    } else {
      sendResponse({ ok: false });
    }
  } else if (msg.action === "setWorkingSite") {
    if (msg.site && typeof msg.site === "string") {
      workingSite = msg.site.toLowerCase();
      chrome.storage.local.set({ workingSite });
      sendResponse({ ok: true });
    } else {
      sendResponse({ ok: false });
    }
  } else if (msg.action === "clearWorkingSite") {
    workingSite = null;
    chrome.storage.local.set({ workingSite: null });
    sendResponse({ ok: true });
  } else if (msg.action === "getState") {
    sendResponse({
      focusMode,
      remainingTime,
      distractingSites,
      workingSite,
      timerActive,
    });
  }
});
