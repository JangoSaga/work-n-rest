// popup.js

const timerEl = document.getElementById("timer");
const modeLabel = document.getElementById("modeLabel");
const startFocusBtn = document.getElementById("startFocus");
const startBreakBtn = document.getElementById("startBreak");
const stopTimerBtn = document.getElementById("stopTimer");
const siteInput = document.getElementById("siteInput");
const addSiteBtn = document.getElementById("addSiteBtn");
const sitesList = document.getElementById("sitesList");
const setWorkingSiteBtn = document.getElementById("setWorkingSite");
const clearWorkingSiteBtn = document.getElementById("clearWorkingSite");
const workingSiteDisplay = document.getElementById("workingSiteDisplay");

// Format seconds -> MM:SS
function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// Render sites list
function renderSites(sites) {
  sitesList.innerHTML = "";
  sites.forEach((site, index) => {
    const li = document.createElement("li");
    li.className = "site-item";
    li.innerHTML = `
      <span class="site-name">${site}</span>
      <button class="btn-remove" data-index="${index}">Remove</button>
    `;
    sitesList.appendChild(li);
  });

  // Add remove listeners
  document.querySelectorAll(".btn-remove").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const index = parseInt(e.target.dataset.index);
      chrome.runtime.sendMessage({ action: "removeSite", index }, updateState);
    });
  });
}

// Fetch state from background
function updateState() {
  chrome.runtime.sendMessage({ action: "getState" }, (res) => {
    if (!res) return;

    // Show/hide stop button based on timer state
    if (res.timerActive) {
      stopTimerBtn.style.display = "flex";
      startFocusBtn.style.display = "none";
      startBreakBtn.style.display = "none";
    } else {
      stopTimerBtn.style.display = "none";
      startFocusBtn.style.display = "flex";
      startBreakBtn.style.display = "flex";
    }

    // Update timer and mode
    if (res.timerActive) {
      modeLabel.textContent = res.focusMode
        ? "🎯 Focus Mode Active"
        : "☕ Break Time Active";
      modeLabel.style.color = res.focusMode ? "#667eea" : "#f5576c";
      timerEl.style.color = res.focusMode ? "#667eea" : "#f5576c";
      timerEl.textContent = formatTime(res.remainingTime);
    } else {
      modeLabel.textContent = "Ready to Focus";
      modeLabel.style.color = "#667eea";
      timerEl.style.color = "#667eea";
      timerEl.textContent = "25:00";
    }

    // Render distracting sites
    renderSites(res.distractingSites || []);

    // Show working site if set
    if (res.workingSite) {
      workingSiteDisplay.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" style="display: inline; vertical-align: middle; margin-right: 6px;">
          <path d="M13.854 3.646a.5.5 0 0 1 0 .708l-7 7a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L6.5 10.293l6.646-6.647a.5.5 0 0 1 .708 0z"/>
        </svg>
        Work Site: <strong>${res.workingSite}</strong>
      `;
      workingSiteDisplay.classList.add("active");
      setWorkingSiteBtn.style.display = "none";
      clearWorkingSiteBtn.style.display = "block";
    } else {
      workingSiteDisplay.classList.remove("active");
      setWorkingSiteBtn.style.display = "block";
      clearWorkingSiteBtn.style.display = "none";
    }
  });
}

// Update every second only if timer is active
let updateInterval = setInterval(() => {
  chrome.runtime.sendMessage({ action: "getState" }, (res) => {
    if (res && res.timerActive) {
      timerEl.textContent = formatTime(res.remainingTime);
    }
  });
}, 1000);

updateState();

// Button listeners
startFocusBtn.addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "startFocus" }, updateState);
});

startBreakBtn.addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "startBreak" }, updateState);
});

stopTimerBtn.addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "stopTimer" }, updateState);
});

addSiteBtn.addEventListener("click", () => {
  const site = siteInput.value.trim().toLowerCase();
  if (site) {
    chrome.runtime.sendMessage({ action: "addSite", site }, (res) => {
      if (res.ok) {
        siteInput.value = "";
        updateState();
      }
    });
  }
});

siteInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    addSiteBtn.click();
  }
});

setWorkingSiteBtn.addEventListener("click", () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0] && tabs[0].url) {
      try {
        const url = new URL(tabs[0].url);
        const hostname = url.hostname;
        chrome.runtime.sendMessage(
          { action: "setWorkingSite", site: hostname },
          updateState
        );
      } catch (e) {
        console.error("Invalid URL");
      }
    }
  });
});

clearWorkingSiteBtn.addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "clearWorkingSite" }, updateState);
});
