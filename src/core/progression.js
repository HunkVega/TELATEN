import { LEVELS, getLevel } from '../config.js';

export function isLevelUnlocked(levelId, completedLevels = []) {
  if (levelId === 1) return true;
  return completedLevels.includes(levelId - 1);
}

export function evaluateCompletion(state, completedLevels = []) {
  const level = getLevel(state.levelId);
  const completed = state.rows.length >= level.targetRows;
  const nextLevel = completed ? LEVELS.find((item) => item.id === level.id + 1) : null;
  return {
    completed,
    levelId: level.id,
    targetRows: level.targetRows,
    currentRows: state.rows.length,
    nextLevelId: nextLevel?.id ?? null,
    unlockedLevels: completed ? [...new Set([...completedLevels, level.id])] : completedLevels
  };
}

export function completionPercent(state) {
  const level = getLevel(state.levelId);
  return Math.min(100, Math.round((state.rows.length / level.targetRows) * 100));
}
