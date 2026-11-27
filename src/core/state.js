import { updateScore } from './scoring.js';

export function createInitialState(levelId = 1) {
  return {
    levelId,
    phase: 'ready',
    shedOpen: false,
    openerProgress: 0,
    shuttleProgress: 0,
    beatProgress: 0,
    rows: [],
    selectedColorIndex: 0,
    pendingWeft: null,
    score: {
      total: 0,
      qualitySum: 0,
      accuracySum: 0,
      quality: 0,
      accuracy: 0,
      evaluatedRows: 0,
      eventBonus: 0,
      mistakes: 0
    },
    combo: 0,
    rowsSinceEvent: 0,
    lastEventId: null,
    consecutiveEvents: 0,
    eventHistory: [],
    startedAt: null,
    completedAt: null
  };
}

export function startWeaving(state, now = Date.now()) {
  return { ...state, startedAt: state.startedAt ?? now, phase: 'ready' };
}

export function openShed(state, progress = 1) {
  if (state.phase !== 'ready') return state;
  const clamped = Math.max(0, Math.min(1, progress));
  return {
    ...state,
    phase: 'shed-open',
    shedOpen: true,
    openerProgress: clamped,
    shuttleProgress: 0
  };
}

export function insertWeft(state, precision = 1) {
  if (state.phase !== 'shed-open') return state;
  const clamped = Math.max(0, Math.min(1, precision));
  return {
    ...state,
    phase: 'weft-inserted',
    shuttleProgress: 1,
    pendingWeft: { colorIndex: state.selectedColorIndex, precision: clamped }
  };
}

export function beatWeft(state, timing = 1) {
  if (state.phase !== 'weft-inserted' || !state.pendingWeft) return state;
  const timingScore = Math.max(0, Math.min(1, timing));
  const precision = state.pendingWeft.precision;
  const density = 0.55 + 0.45 * timingScore;
  const row = {
    index: state.rows.length,
    colorIndex: state.pendingWeft.colorIndex,
    precision,
    density,
    timestamp: Date.now()
  };
  const rows = [...state.rows, row];
  const rowScore = updateScore(state.score, { precision, density });
  return {
    ...state,
    phase: 'ready',
    shedOpen: false,
    openerProgress: 0,
    shuttleProgress: 0,
    beatProgress: timingScore,
    pendingWeft: null,
    rows,
    score: rowScore,
    combo: rowScore.lastQuality >= 75 ? state.combo + 1 : 0,
    rowsSinceEvent: state.rowsSinceEvent + 1,
    consecutiveEvents: 0
  };
}

export function selectColor(state, colorIndex) {
  return { ...state, selectedColorIndex: colorIndex };
}

export function applyEventResult(state, eventId, bonus = 0, success = true) {
  const score = {
    ...state.score,
    eventBonus: state.score.eventBonus + bonus,
    total: state.score.total + bonus
  };
  return {
    ...state,
    score,
    combo: success ? state.combo + 1 : 0,
    rowsSinceEvent: 0,
    lastEventId: eventId,
    consecutiveEvents: state.consecutiveEvents + 1,
    eventHistory: [
      ...state.eventHistory,
      { id: eventId, bonus, success, rowIndex: state.rows.length }
    ]
  };
}
