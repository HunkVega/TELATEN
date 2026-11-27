const SETTINGS_KEY = 'gedogan.settings.v1';
const PROGRESS_KEY = 'gedogan.progress.v1';

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function safeGet(key) {
  try {
    return globalThis.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function safeSet(key, value) {
  try {
    globalThis.localStorage?.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function loadSettings(defaults = { muted: false, volume: 0.5 }) {
  const raw = safeGet(SETTINGS_KEY);
  if (!raw) return { ...defaults };
  try {
    const parsed = JSON.parse(raw) ?? {};
    const volume = Number(parsed.volume);
    return {
      muted: Boolean(parsed.muted),
      volume: Number.isFinite(volume) ? clamp(volume, 0, 1) : defaults.volume
    };
  } catch {
    return { ...defaults };
  }
}

export function saveSettings(settings) {
  return safeSet(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadProgress(defaults = { completedLevels: [], unlockedLevel: 1 }) {
  const raw = safeGet(PROGRESS_KEY);
  if (!raw) return { completedLevels: [], unlockedLevel: 1 };
  try {
    const parsed = JSON.parse(raw) ?? {};
    const completedLevels = Array.isArray(parsed.completedLevels)
      ? [...new Set(parsed.completedLevels.filter(Number.isInteger))].sort((a, b) => a - b)
      : [];
    const unlocked = Number(parsed.unlockedLevel);
    return {
      completedLevels,
      unlockedLevel: Number.isInteger(unlocked) && unlocked >= 1 ? unlocked : 1
    };
  } catch {
    return { completedLevels: [], unlockedLevel: 1 };
  }
}

export function saveProgress(progress) {
  return safeSet(PROGRESS_KEY, JSON.stringify(progress));
}
