const PATTERNS = Object.freeze({
  hover: [{ frequency: 720, duration: 0.04, type: 'sine', gain: 0.02 }],
  focus: [{ frequency: 560, duration: 0.04, type: 'sine', gain: 0.018 }],
  click: [
    { frequency: 420, duration: 0.055, type: 'triangle', gain: 0.05 },
    { frequency: 840, duration: 0.035, type: 'sine', gain: 0.015 }
  ],
  open: [{ frequency: 330, duration: 0.09, type: 'triangle', gain: 0.04, glide: 440 }],
  close: [{ frequency: 310, duration: 0.08, type: 'triangle', gain: 0.035, glide: 240 }],
  zoom: [{ frequency: 260, duration: 0.11, type: 'sine', gain: 0.035, glide: 520 }],
  quizCorrect: [
    { frequency: 520, duration: 0.08, type: 'sine', gain: 0.04 },
    { frequency: 660, duration: 0.08, offset: 0.07, type: 'sine', gain: 0.035 }
  ],
  quizWrong: [{ frequency: 180, duration: 0.14, type: 'triangle', gain: 0.04, glide: 140 }],
  toolProgress: [{ frequency: 300, duration: 0.05, type: 'triangle', gain: 0.025 }],
  toolMiss: [{ frequency: 210, duration: 0.11, type: 'triangle', gain: 0.035, glide: 160 }],
  rowComplete: [
    { frequency: 440, duration: 0.08, type: 'sine', gain: 0.04 },
    { frequency: 580, duration: 0.09, offset: 0.065, type: 'sine', gain: 0.035 }
  ],
  threadSelect: [{ frequency: 600, duration: 0.055, type: 'sine', gain: 0.03 }],
  threadSuccess: [
    { frequency: 520, duration: 0.08, type: 'sine', gain: 0.04 },
    { frequency: 780, duration: 0.08, offset: 0.065, type: 'sine', gain: 0.035 }
  ],
  threadMiss: [{ frequency: 200, duration: 0.12, type: 'triangle', gain: 0.035, glide: 150 }],
  completion: [
    { frequency: 440, duration: 0.08, type: 'sine', gain: 0.04 },
    { frequency: 660, duration: 0.08, offset: 0.07, type: 'sine', gain: 0.035 },
    { frequency: 880, duration: 0.09, offset: 0.14, type: 'sine', gain: 0.03 }
  ]
});

const ALIASES = Object.freeze({
  success: 'completion',
  error: 'quizWrong',
  shed: 'open',
  weft: 'toolProgress',
  beat: 'rowComplete'
});

export function createSoundEngine(initialSettings = { muted: false, volume: 0.5 }) {
  let settings = { muted: false, volume: 0.5, ...initialSettings };
  let context = null;
  let master = null;
  let unlocked = false;
  let lastHoverAt = 0;
  let lastFocusAt = 0;
  let lastProgressAt = 0;

  function ensureContext() {
    if (settings.muted || !unlocked) return null;
    const AudioContextClass = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!context) {
      context = new AudioContextClass();
      master = context.createGain();
      master.connect(context.destination);
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }

  function setMasterGain() {
    if (!master || !context) return;
    master.gain.setTargetAtTime(settings.muted ? 0 : Math.max(0, settings.volume), context.currentTime, 0.01);
  }

  function tone(partial) {
    const ctx = ensureContext();
    if (!ctx || !master) return;
    const start = ctx.currentTime + (partial.offset || 0);
    const duration = Math.min(0.24, Math.max(0.02, partial.duration || 0.06));
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();
    oscillator.type = partial.type || 'sine';
    oscillator.frequency.setValueAtTime(partial.frequency, start);
    if (partial.glide) {
      oscillator.frequency.exponentialRampToValueAtTime(partial.glide, start + duration * 0.9);
    }
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, partial.gain || 0.03), start + 0.006);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope).connect(master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.01);
  }

  function play(name) {
    if (!unlocked || settings.muted) return;
    const eventName = ALIASES[name] ?? name;
    const pattern = PATTERNS[eventName];
    if (!pattern) return;

    const now = performance.now();
    if (eventName === 'hover') {
      if (now - lastHoverAt < 90) return;
      lastHoverAt = now;
    } else if (eventName === 'focus') {
      if (now - lastFocusAt < 120) return;
      lastFocusAt = now;
    } else if (eventName === 'toolProgress') {
      if (now - lastProgressAt < 120) return;
      lastProgressAt = now;
    }

    pattern.forEach(tone);
  }

  function setSettings(next) {
    settings = { ...settings, ...next };
    setMasterGain();
    ensureContext();
  }

  function unlock() {
    unlocked = true;
    ensureContext();
    setMasterGain();
  }

  function dispose() {
    if (context && typeof context.close === 'function') context.close().catch(() => {});
    context = null;
    master = null;
    unlocked = false;
  }

  setMasterGain();

  return {
    setSettings,
    unlock,
    play,
    dispose
  };
}
