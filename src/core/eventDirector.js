import { EVENT_CONFIG } from '../config.js';

function weightedPick(ids, weights, rng) {
  const available = ids.filter((id) => (weights[id] ?? 0) > 0);
  if (available.length === 0) return null;
  const total = available.reduce((sum, id) => sum + weights[id], 0);
  let roll = rng() * total;
  for (const id of available) {
    roll -= weights[id];
    if (roll <= 0) return id;
  }
  return available[available.length - 1];
}

export function selectEvent(state, config = EVENT_CONFIG, rng = Math.random) {
  if (state.rows.length < config.minProgressRows) return null;
  if (state.rowsSinceEvent < config.cooldownRows) return null;
  if (state.consecutiveEvents >= config.maxConsecutive) return null;

  const weights = { ...config.weights };
  let candidates = config.enabled.filter((id) => (weights[id] ?? 0) > 0);
  if (candidates.length === 0) return null;

  if (candidates.length > 1 && state.lastEventId && candidates.includes(state.lastEventId)) {
    candidates = candidates.filter((id) => id !== state.lastEventId);
  }

  return weightedPick(candidates, weights, rng);
}
