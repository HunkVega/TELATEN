import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { ISLANDS } from '../src/data/islandCatalog.js';
import { FABRIC, LEVELS } from '../src/config.js';
import { createInitialState, openShed, insertWeft, beatWeft, selectColor } from '../src/core/state.js';
import { rewindRows } from '../src/core/rewind.js';
import { fabricLayout, pendingFabricWidth, drawWovenCloth } from '../src/render/fabricRenderer.js';
import { motifOpacity } from '../src/render/fabricTexture.js';

test('motif mask clears source base but retains contrasting pattern pixels', () => {
  assert.equal(motifOpacity(131, 30, 34, [131, 30, 34]), 0);
  assert.equal(motifOpacity(134, 32, 35, [131, 30, 34]), 0);
  assert.equal(motifOpacity(245, 220, 100, [131, 30, 34]), 255);
  const partial = motifOpacity(175, 40, 45, [131, 30, 34]);
  assert.ok(partial > 0 && partial < 255);
});

test('all levels finish at the same cloth bounds without expanding the motif', () => {
  for (const level of LEVELS) {
    const layout = fabricLayout(createInitialState(level.id));
    assert.equal(layout.rowHeight * level.targetRows, FABRIC.bottom - FABRIC.top);
    assert.equal(layout.width, FABRIC.width);
  }
});

test('new motif width follows shuttle progress and disappears on canceled or rewound row', () => {
  let state = openShed(createInitialState(1));
  assert.equal(pendingFabricWidth(state), 0);
  assert.equal(pendingFabricWidth({ ...state, shuttleProgress: 0.35 }), 0.35);
  assert.equal(pendingFabricWidth({ ...state, shuttleProgress: 2 }), 1);
  state = insertWeft(state);
  assert.equal(pendingFabricWidth(state), 1);
  state = beatWeft(state);
  assert.equal(pendingFabricWidth(state), 0);
  assert.equal(pendingFabricWidth(rewindRows(insertWeft(openShed(state)), 2)), 0);
});

test('changing active yarn never recolors already woven rows or a pending weft', () => {
  const first = beatWeft(insertWeft(openShed(createInitialState(1))));
  let second = selectColor(first, 3);
  second = insertWeft(openShed(second));
  second = selectColor(second, 5);
  assert.equal(second.pendingWeft.colorIndex, 3);
  const woven = beatWeft(second);
  assert.deepEqual(woven.rows.map((row) => row.colorIndex), [0, 3]);
  assert.equal(woven.selectedColorIndex, 5);
});

test('cloth composite is cached across animation frames and rebuilt after rewind', () => {
  let clears = 0;
  let rects = 0;
  const noop = () => {};
  const cacheCtx = {
    clearRect() { clears += 1; }, fillRect() { rects += 1; },
    save: noop, restore: noop, beginPath: noop, rect: noop, clip: noop, drawImage: noop
  };
  const ctx = {
    canvas: { ownerDocument: { createElement: () => ({ getContext: () => cacheCtx }) } },
    drawImage: noop
  };
  const woven = beatWeft(insertWeft(openShed(createInitialState(1))));
  drawWovenCloth(ctx, woven, null);
  assert.equal(clears, 1);
  assert.equal(rects, 2);
  drawWovenCloth(ctx, { ...woven, openerProgress: 0.4 }, null);
  assert.equal(clears, 1);
  drawWovenCloth(ctx, rewindRows(woven, 2), null);
  assert.equal(clears, 2);
});

test('optimized user textiles have traceable source hashes and explicit unknown rights', () => {
  const sources = JSON.parse(readFileSync(new URL('../documentation/TEXTILE_SOURCES.json', import.meta.url), 'utf8'));
  assert.equal(sources.entries.length, 7);
  for (const island of ISLANDS.filter((entry) => entry.id !== 'papua')) {
    const entry = sources.entries.find((record) => record.islandId === island.id);
    assert.ok(entry);
    assert.equal(entry.assetPath, island.fabricUrl);
    assert.deepEqual(entry.runtimeBaseRgb, island.fabricBaseRgb);
    assert.equal(entry.license, 'UNKNOWN');
    assert.match(entry.sourceSha256, /^[a-f0-9]{64}$/);
    const data = readFileSync(new URL(`../${entry.assetPath}`, import.meta.url));
    assert.equal(data.length, entry.bytes);
    assert.equal(createHash('sha256').update(data).digest('hex'), entry.sha256);
    assert.ok(entry.bytes < entry.sourceBytes);
    assert.ok(entry.dimensions[0] <= 1024 && entry.dimensions[1] <= 576);
  }
  assert.ok(!sources.entries.some((entry) => entry.islandId === 'papua'));
});
