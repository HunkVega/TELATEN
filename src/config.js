export const GAME_TITLE = 'GEDOGAN: THE ART OF WEAVING';

export const WARP_COUNT = 24;
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const FABRIC = { x: 260, width: 800, top: 336, bottom: 560 };

export const TOOL_ZONES = {
  opener: { x1: 170, x2: 1110, y1: 250, y2: 450, start: 250, end: 410, release: 0.85 },
  shuttle: {
    x1: 190,
    x2: 1090,
    y1: 280,
    y2: 480,
    start: 200,
    end: 1060,
    centerY: 360,
    radius: 70,
    release: 0.90
  },
  pusher: { x1: 600, x2: 820, y1: 150, y2: 350, start: 170, end: 330, release: 0.85 }
};

export const PALETTE = [
  { id: 'merah', label: 'Merah', hex: '#b23a2b' },
  { id: 'kuning', label: 'Kuning', hex: '#d99b28' },
  { id: 'hijau', label: 'Hijau', hex: '#2e6f5e' },
  { id: 'biru', label: 'Biru', hex: '#3d5a80' },
  { id: 'ungu', label: 'Ungu', hex: '#8c4a8c' },
  { id: 'putih', label: 'Putih', hex: '#e6dfd1' }
];

export function getThreadPalette(state) {
  const palette = state?.threadPalette;
  if (palette && Array.isArray(palette.colors) && palette.colors.length > 0) return palette;
  return { label: 'Palet standar', kind: 'fabric', colors: PALETTE };
}

export function getThreadColors(state) {
  return getThreadPalette(state).colors;
}

export function getThreadColorId(state, colorIndex = 0) {
  const colors = getThreadColors(state);
  return colors[colorIndex]?.id ?? colors[0]?.id ?? null;
}

export const LEVELS = [
  { id: 1, name: 'Mengenal Gedogan', targetRows: 6, pattern: 'stripe-2', description: 'Tarik kayu, seret benang, tekan papan.' },
  { id: 2, name: 'Membuka Celah Benang', targetRows: 8, pattern: 'stripe-3' },
  { id: 3, name: 'Memasukkan Benang', targetRows: 10, pattern: 'checker' },
  { id: 4, name: 'Merapatkan Benang', targetRows: 12, pattern: 'chevron' },
  { id: 5, name: 'Kain Sederhana', targetRows: 14, pattern: 'stripe-2' },
  { id: 6, name: 'Motif Dasar', targetRows: 16, pattern: 'checker' },
  { id: 7, name: 'Kombinasi Tantangan', targetRows: 18, pattern: 'chevron' },
  { id: 8, name: 'Motif Kompleks', targetRows: 20, pattern: 'chevron' }
];

export const EVENT_CONFIG = {
  weights: {
    thread: 100
  },
  enabled: ['thread'],
  minProgressRows: 2,
  cooldownRows: 2,
  maxConsecutive: 1
};

export const ASSUMPTION_NOTE =
  'Simulasi ini disederhanakan. Detail alat dapat berbeda di tiap daerah.';

export function getLevel(levelId = 1) {
  return LEVELS.find((level) => level.id === levelId) ?? LEVELS[0];
}

export function expectedWeftColor(rowIndex, pattern = 'stripe-2') {
  if (pattern === 'checker') return rowIndex % 2 === 0 ? 0 : 3;
  if (pattern === 'chevron') return rowIndex % 4 < 2 ? 1 : 2;
  if (pattern === 'stripe-3') return Math.floor(rowIndex / 3) % PALETTE.length;
  return Math.floor(rowIndex / 2) % PALETTE.length;
}
