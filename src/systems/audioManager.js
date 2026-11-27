export function createAudioManager(initialSettings = { muted: false, volume: 0.5 }) {
  let settings = { ...initialSettings };
  let context = null;

  function ensureContext() {
    if (settings.muted) return null;
    if (!context && globalThis.AudioContext) {
      context = new globalThis.AudioContext();
    }
    if (context?.state === 'suspended') context.resume().catch(() => {});
    return context;
  }

  function tone(frequency, duration, type = 'sine', gain = 0.08) {
    const ctx = ensureContext();
    if (!ctx) return;
    const oscillator = ctx.createOscillator();
    const volume = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    volume.gain.setValueAtTime(Math.max(0.001, settings.volume * gain), ctx.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    oscillator.connect(volume).connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  }

  const patterns = {
    click: () => tone(420, 0.06, 'triangle', 0.05),
    shed: () => { tone(260, 0.12, 'sine', 0.07); tone(320, 0.1, 'sine', 0.05); },
    weft: () => tone(520, 0.1, 'triangle', 0.05),
    beat: () => { tone(150, 0.16, 'square', 0.05); tone(110, 0.12, 'sine', 0.04); },
    success: () => { tone(520, 0.1, 'sine', 0.06); setTimeout(() => tone(660, 0.12, 'sine', 0.06), 90); },
    error: () => tone(180, 0.18, 'sawtooth', 0.04)
  };

  return {
    play(name) {
      patterns[name]?.();
    },
    setSettings(next) {
      settings = { ...settings, ...next };
    },
    getSettings() {
      return { ...settings };
    }
  };
}
