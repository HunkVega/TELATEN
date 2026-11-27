export function canOpenShed(state) {
  return state.phase === 'ready';
}

export function canInsertWeft(state) {
  return state.phase === 'shed-open';
}

export function canBeat(state) {
  return state.phase === 'weft-inserted';
}

export function getActiveTool(state) {
  if (state.phase === 'ready') return 'opener';
  if (state.phase === 'shed-open') return 'shuttle';
  return 'pusher';
}

export function precisionFromProgress(progress) {
  const distance = Math.abs(progress - 1);
  return Math.max(0.35, 1 - distance * 0.65);
}

export function getInstruction(state) {
  if (state.phase === 'ready') return 'Tarik kayu pembuka.';
  if (state.phase === 'shed-open') return 'Seret pembawa benang ke ujung kanan.';
  return 'Tekan papan pemadat.';
}
