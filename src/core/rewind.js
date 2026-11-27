import { calculateRowScore } from './scoring.js';

function clampRewindCount(count) {
  const parsed = Number(count);
  if (!Number.isFinite(parsed)) return 2;
  return Math.max(0, Math.floor(parsed));
}

function feedbackFor(removedRows) {
  if (removedRows === 2) return 'Dua baris dikurangi. Skor dihitung ulang dari sisa baris.';
  if (removedRows === 1) return 'Satu baris dikurangi. Skor dihitung ulang dari sisa baris.';
  return 'Tidak ada baris yang bisa dikurangi. Skor tetap dihitung ulang.';
}

export function rewindRows(state, count = 2) {
  if (!state || typeof state !== 'object') return state;

  const existingRows = Array.isArray(state.rows) ? state.rows : [];
  const removedRows = Math.min(2, clampRewindCount(count), existingRows.length);
  const remaining = existingRows
    .slice(0, existingRows.length - removedRows)
    .map((row, index) => ({ ...row, index }));

  const validEvents = (Array.isArray(state.eventHistory) ? state.eventHistory : [])
    .filter((event) => {
      const rowIndex = Number(event?.rowIndex);
      return Number.isFinite(rowIndex) && rowIndex >= 0 && rowIndex <= remaining.length;
    })
    .map((event) => ({ ...event }));

  const rowScores = remaining.map((row) => calculateRowScore(row));
  const qualitySum = rowScores.reduce((sum, result) => sum + result.quality, 0);
  const accuracySum = rowScores.reduce((sum, result) => sum + result.accuracy, 0);
  const rowTotal = rowScores.reduce((sum, result) => sum + result.points, 0);
  const eventBonus = validEvents.reduce((sum, event) => sum + (Number(event.bonus) || 0), 0);
  const evaluatedRows = remaining.length;
  const lastScore = rowScores[rowScores.length - 1] ?? { quality: 0, accuracy: 0 };

  let combo = 0;
  for (let index = rowScores.length - 1; index >= 0 && rowScores[index].quality >= 75; index -= 1) {
    combo += 1;
  }

  let consecutiveEvents = 0;
  for (const event of validEvents) {
    consecutiveEvents = event.success ? consecutiveEvents + 1 : 0;
  }

  const lastEvent = validEvents[validEvents.length - 1] ?? null;
  const score = {
    ...(state.score ?? {}),
    total: rowTotal + eventBonus,
    qualitySum,
    accuracySum,
    quality: evaluatedRows > 0 ? Math.round(qualitySum / evaluatedRows) : 0,
    accuracy: evaluatedRows > 0 ? Math.round(accuracySum / evaluatedRows) : 0,
    evaluatedRows,
    eventBonus,
    lastQuality: lastScore.quality,
    lastAccuracy: lastScore.accuracy
  };

  return {
    ...state,
    phase: 'ready',
    shedOpen: false,
    openerProgress: 0,
    shuttleProgress: 0,
    beatProgress: 0,
    pendingWeft: null,
    rows: remaining,
    score,
    combo,
    rowsSinceEvent: lastEvent ? Math.max(0, evaluatedRows - Number(lastEvent.rowIndex)) : evaluatedRows,
    lastEventId: lastEvent?.id ?? null,
    consecutiveEvents,
    eventHistory: validEvents,
    completedAt: null,
    feedback: feedbackFor(removedRows)
  };
}
