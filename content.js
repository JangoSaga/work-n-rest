// content.js
(function () {
  if (window.__pomodoro_content_installed) return;
  window.__pomodoro_content_installed = true;

  let overlay = null;

  const breakTips = [
    "💧 Drink some water - stay hydrated!",
    "👀 Look away from your screen - follow the 20-20-20 rule",
    "🚶 Stand up and stretch your legs",
    "💬 Chat with a friend or colleague",
    "🧘 Take a few deep breaths",
    "☕ Grab a coffee or tea",
    "🌿 Step outside for fresh air",
    "📱 Check your messages",
    "🎵 Listen to your favorite song",
    "✨ Tidy up your workspace",
  ];

  function getRandomTip() {
    return breakTips[Math.floor(Math.random() * breakTips.length)];
  }

  function createOverlay() {
    overlay = document.createElement("div");
    overlay.id = "__pomodoro_blur_overlay";
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 2147483647;
      pointer-events: auto;
      backdrop-filter: blur(8px);
      background: linear-gradient(135deg, rgba(102, 126, 234, 0.15), rgba(118, 75, 162, 0.15));
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      animation: fadeIn 0.5s ease-in;
    `;

    const card = document.createElement("div");
    card.style.cssText = `
      background: white;
      padding: 48px;
      border-radius: 24px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      text-align: center;
      max-width: 500px;
      animation: slideUp 0.6s ease-out;
    `;

    const icon = document.createElement("div");
    icon.style.cssText = `
      font-size: 64px;
      margin-bottom: 20px;
    `;
    icon.innerHTML = `
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="28" fill="#667eea" opacity="0.2"/>
        <path d="M32 12v20l12 12" stroke="#667eea" stroke-width="4" stroke-linecap="round"/>
        <circle cx="32" cy="32" r="24" stroke="#667eea" stroke-width="3" fill="none"/>
      </svg>
    `;

    const title = document.createElement("h2");
    title.style.cssText = `
      font-size: 32px;
      font-weight: 700;
      color: #333;
      margin-bottom: 16px;
    `;
    title.textContent = "Break Time!";

    const message = document.createElement("p");
    message.style.cssText = `
      font-size: 18px;
      color: #666;
      margin-bottom: 12px;
      line-height: 1.6;
    `;
    message.textContent = "Step away from work and recharge.";

    const tip = document.createElement("div");
    tip.style.cssText = `
      font-size: 20px;
      color: #667eea;
      font-weight: 600;
      margin-top: 24px;
      padding: 20px;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
      border-radius: 12px;
    `;
    tip.textContent = getRandomTip();

    card.appendChild(icon);
    card.appendChild(title);
    card.appendChild(message);
    card.appendChild(tip);
    overlay.appendChild(card);

    // Add CSS animations
    const style = document.createElement("style");
    style.textContent = `
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes slideUp {
        from {
          opacity: 0;
          transform: translateY(30px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `;
    overlay.appendChild(style);

    return overlay;
  }

  function applyBlur() {
    if (document.getElementById("__pomodoro_blur_overlay")) return;
    try {
      const ov = createOverlay();
      document.documentElement.appendChild(ov);
    } catch (e) {
      console.error("Pomodoro: Could not apply blur", e);
    }
  }

  function removeBlur() {
    const el = document.getElementById("__pomodoro_blur_overlay");
    if (el) el.remove();
  }

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.action === "applyBlur") applyBlur();
    if (msg.action === "removeBlur") removeBlur();
  });
})();
