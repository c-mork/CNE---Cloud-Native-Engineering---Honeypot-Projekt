const pageLoadedAt = performance.now();

// Counters filled by the event listeners
const stats = {
  keyCount: 0,
  pasteCount: 0,
  mouseMoves: 0,
  hiddenCount: 0,
  firstInputAt: null,
  lastKeyAt: null,
  keyIntervalSum: 0,
};
let started = false;
let loginOpenedAt = null;

// Sets all counters back to zero, so each login attempt is measured separately
function resetStats() {
  stats.keyCount = 0;
  stats.pasteCount = 0;
  stats.mouseMoves = 0;
  stats.hiddenCount = 0;
  stats.firstInputAt = null;
  stats.lastKeyAt = null;
  stats.keyIntervalSum = 0;
}

// Called by login.jsx when the login window opens
export function markLoginOpened() {
  startTracking();
  loginOpenedAt = performance.now();
  resetStats();
}

// Called once from App.jsx on app load
export function startTracking() {
  if (started) return;
  started = true;
  const opts = { passive: true };

  document.addEventListener("keydown", () => {
    const now = performance.now();
    stats.keyCount++;
    if (stats.firstInputAt === null) stats.firstInputAt = now;
    if (stats.lastKeyAt !== null) stats.keyIntervalSum += now - stats.lastKeyAt;
    stats.lastKeyAt = now;
  }, opts);

  document.addEventListener("paste", () => { stats.pasteCount++; }, opts);
  document.addEventListener("mousemove", () => { stats.mouseMoves++; }, opts);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stats.hiddenCount++;
  });
}

export function getSessionId() {
  try {
    let id = sessionStorage.getItem("sid");
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem("sid", id);
    }
    return id;
  } catch {
    return null; // storage can be blocked
  }
}

// trapValue = value of the hidden trap input
export function collectClientInfo(trapValue = "") {
  const now = performance.now();
  const intervals = Math.max(stats.keyCount - 1, 1);
  return {
    screen_w: window.screen.width,
    screen_h: window.screen.height,
    viewport_w: window.innerWidth,
    viewport_h: window.innerHeight,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    language: navigator.language,
    touch: navigator.maxTouchPoints > 0,
    ms_on_page: Math.round(now - pageLoadedAt),

    webdriver: navigator.webdriver === true,
    hardware_concurrency: navigator.hardwareConcurrency ?? null,
    device_memory: navigator.deviceMemory ?? null,
    color_depth: window.screen.colorDepth,
    pixel_ratio: window.devicePixelRatio,
    platform: navigator.platform,
    languages: (navigator.languages || []).join(","),
    referrer: document.referrer.slice(0, 300),
    key_count: stats.keyCount,
    paste_count: stats.pasteCount,
    mouse_moves: stats.mouseMoves,
    tab_hidden_count: stats.hiddenCount,
    avg_key_interval_ms:
      stats.keyCount > 1 ? Math.round(stats.keyIntervalSum / intervals) : null,
        ms_to_first_input:
      stats.firstInputAt === null || loginOpenedAt === null
        ? null
        : Math.round(stats.firstInputAt - loginOpenedAt),
    ms_since_login_open:
      loginOpenedAt === null ? null : Math.round(now - loginOpenedAt),
    trap_filled: trapValue.length > 0,
  };
}