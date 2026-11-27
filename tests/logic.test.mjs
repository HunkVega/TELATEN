import test from 'node:test';
import assert from 'node:assert/strict';

import { EVENT_CONFIG, TOOL_ZONES, expectedWeftColor } from '../src/config.js';
import { selectEvent } from '../src/core/eventDirector.js';
import { evaluateCompletion, isLevelUnlocked } from '../src/core/progression.js';
import { calculateRowScore } from '../src/core/scoring.js';
import { getActiveTool, getInstruction } from '../src/systems/weavingMechanics.js';
import {
  applyEventResult,
  beatWeft,
  createInitialState,
  insertWeft,
  openShed,
  startWeaving
} from '../src/core/state.js';

function oneRowState() {
  let state = startWeaving(createInitialState(1));
  state = openShed(state);
  state = insertWeft(state, 0.9);
  return beatWeft(state, 0.8);
}

test('core weaving loop adds one fabric row', () => {
  const state = oneRowState();
  assert.equal(state.rows.length, 1);
  assert.equal(state.phase, 'ready');
  assert.equal(state.shedOpen, false);
});

test('beat is ignored before weft insertion', () => {
  const initial = openShed(createInitialState(1));
  const unchanged = beatWeft(initial);
  assert.equal(unchanged, initial);
  assert.equal(unchanged.rows.length, 0);
});

test('score increases after a completed row', () => {
  const state = oneRowState();
  assert.ok(state.score.total > 0);
  assert.equal(state.score.evaluatedRows, 1);
  assert.ok(state.score.quality > 0);
});

test('row score calculation is deterministic', () => {
  const result = calculateRowScore({ precision: 1, density: 1 });
  assert.deepEqual(result, { accuracy: 100, quality: 100, points: 120 });
});

test('event director waits for minimum progress', () => {
  const state = { ...createInitialState(1), rows: [], rowsSinceEvent: 0 };
  assert.equal(selectEvent(state, EVENT_CONFIG, () => 0.1), null);
});

test('event director respects cooldown', () => {
  const state = { ...createInitialState(1), rows: [{}, {}], rowsSinceEvent: 1 };
  assert.equal(selectEvent(state, EVENT_CONFIG, () => 0.1), null);
});

test('event director avoids repeating last event when alternatives exist', () => {
  const state = {
    ...createInitialState(1),
    rows: [{}, {}],
    rowsSinceEvent: 2,
    lastEventId: 'rhythm'
  };
  const picked = selectEvent(state, EVENT_CONFIG, () => 0.01);
  assert.ok(picked);
  assert.notEqual(picked, 'rhythm');
});

test('event result updates score and history', () => {
  const state = oneRowState();
  const updated = applyEventResult(state, 'rhythm', 30, true);
  assert.equal(updated.score.eventBonus, 30);
  assert.equal(updated.eventHistory.length, 1);
  assert.equal(updated.eventHistory[0].id, 'rhythm');
});

test('level 1 completion unlocks level 2', () => {
  const rows = Array.from({ length: 6 }, () => ({}));
  const state = { ...createInitialState(1), rows };
  const result = evaluateCompletion(state, []);
  assert.equal(result.completed, true);
  assert.equal(result.nextLevelId, 2);
  assert.deepEqual(result.unlockedLevels, [1]);
  assert.equal(isLevelUnlocked(2, result.unlockedLevels), true);
  assert.equal(isLevelUnlocked(3, result.unlockedLevels), false);
});

test('event director blocks a second event without a completed row', () => {
  const base = {
    ...createInitialState(1),
    rows: [{}, {}],
    rowsSinceEvent: 2,
    consecutiveEvents: 1
  };
  assert.equal(selectEvent(base, EVENT_CONFIG, () => 0.1), null);
});

test('pattern generator is deterministic', () => {
  assert.equal(expectedWeftColor(0, 'stripe-2'), 0);
  assert.equal(expectedWeftColor(2, 'stripe-2'), 1);
  assert.equal(expectedWeftColor(1, 'checker'), 3);
});

test('drag progress is stored in state', () => {
  const opened = openShed(createInitialState(1), 0.9);
  assert.equal(opened.openerProgress, 0.9);
  const beaten = beatWeft(insertWeft(opened, 1), 0.8);
  assert.equal(beaten.beatProgress, 0.8);
});

test('each phase points to one direct-control tool', () => {
  assert.equal(getActiveTool(createInitialState(1)), 'opener');
  assert.equal(getInstruction(createInitialState(1)), 'Tarik kayu pembuka.');
  const opened = openShed(createInitialState(1));
  assert.equal(getActiveTool(opened), 'shuttle');
  assert.equal(getInstruction(opened), 'Seret pembawa benang ke ujung kanan.');
  const inserted = insertWeft(opened, 1);
  assert.equal(getActiveTool(inserted), 'pusher');
});

test('shuttle release threshold covers the visible target circle', () => {
  const zone = TOOL_ZONES.shuttle;
  const leftEdgeProgress = (zone.end - zone.radius - zone.start) / (zone.end - zone.start);
  assert.ok(zone.release <= leftEdgeProgress + 0.001);
});

test('shuttle crosses the full loom width', () => {
  const zone = TOOL_ZONES.shuttle;
  assert.ok(zone.start <= 210);
  assert.ok(zone.end >= 1040);
  assert.ok(zone.end - zone.start >= 800);
});
