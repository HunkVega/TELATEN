import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { TOOL_ZONES } from '../src/config.js';
import { ISLANDS } from '../src/data/islandCatalog.js';
import { THREAD_PALETTES } from '../src/data/threadPalettes.js';
import sumateraModule from '../src/data/islands/sumatera.js';
import jawaModule from '../src/data/islands/jawa.js';
import baliModule from '../src/data/islands/bali.js';
import nusaTenggaraModule from '../src/data/islands/nusa-tenggara.js';
import kalimantanModule from '../src/data/islands/kalimantan.js';
import sulawesiModule from '../src/data/islands/sulawesi.js';
import malukuModule from '../src/data/islands/maluku.js';
import papuaModule from '../src/data/islands/papua.js';
import { buildQuiz, getQuizFeedback, gradeQuizAnswer, isQuizPassed } from '../src/core/quiz.js';
import { createThreadChallenge, getChallengePrompt, gradeThreadChallenge } from '../src/core/threadChallenge.js';
import { rewindRows } from '../src/core/rewind.js';
import { calculateRowScore } from '../src/core/scoring.js';
import { createInitialState } from '../src/core/state.js';

const EXPECTED_POSITIONS = {
  sumatera: { x: -11.67, y: 44.84, w: 320.44, h: 497.69 },
  jawa: { x: 246.06, y: 480.63, w: 294.97, h: 150.98 },
  bali: { x: 486.06, y: 571.58, w: 65.29, h: 60.03 },
  'nusa-tenggara': { x: 522.19, y: 560.21, w: 327.61, h: 152.82 },
  kalimantan: { x: 341.55, y: -6.53, w: 302.71, h: 473.27 },
  sulawesi: { x: 599.61, y: 204, w: 199.49, h: 312 },
  maluku: { x: 749.29, y: 177.47, w: 307.87, h: 440.85 },
  papua: { x: 904.13, y: 279.79, w: 307.87, h: 366.27 }
};

const EXPECTED_HEX = {
  sumatera: ['#4A1745', '#E8B84B', '#9C2E2A', '#F3E7CF', '#7A4A2B', '#2F1B14'],
  jawa: ['#3B2A20', '#A44A2C', '#D89B2B', '#173E5A', '#F3E7CF', '#6E5B45'],
  bali: ['#9C2E2A', '#D89B2B', '#F3E7CF', '#3F6B4A', '#2F1B14', '#E7C27A'],
  'nusa-tenggara': ['#2F1B14', '#D89B2B', '#173E5A', '#F3E7CF', '#3F6B4A', '#9C2E2A'],
  kalimantan: ['#173E5A', '#F3E7CF', '#2F1B14', '#6C8FA3', '#D89B2B', '#3F6B4A'],
  sulawesi: ['#C96E9E', '#53B7A7', '#173E5A', '#F3E7CF', '#9C2E2A', '#3F6B4A'],
  maluku: ['#2F1B14', '#F3E7CF', '#A44A2C', '#D89B2B', '#6E5B45', '#173E5A'],
  papua: ['#3F6B4A', '#173E5A', '#2F1B14', '#D89B2B', '#F3E7CF', '#9C2E2A']
};

const ISLAND_MODULES = [
  ['sumatera', sumateraModule],
  ['jawa', jawaModule],
  ['bali', baliModule],
  ['nusa-tenggara', nusaTenggaraModule],
  ['kalimantan', kalimantanModule],
  ['sulawesi', sulawesiModule],
  ['maluku', malukuModule],
  ['papua', papuaModule]
];

const SHARED_ASSET_PATHS = {
  'culture-wayang': 'assets/cultural/wayang-naga.svg',
  'culture-rumah-gadang': 'assets/cultural/rumah-gadang.svg',
  'culture-batik-malay': 'assets/cultural/batik-sekalianan.svg'
};

function assetExists(relativePath) {
  return existsSync(fileURLToPath(new URL(`../${relativePath}`, import.meta.url)));
}

function islandModuleUrl(id) {
  return new URL(`../src/data/islands/${id}.js`, import.meta.url);
}

function makeRows(count) {
  return Array.from({ length: count }, (_, offset) => ({
    index: 100 + offset,
    colorIndex: offset % 6,
    precision: 0.7 + offset * 0.01,
    density: 0.8,
    timestamp: 1000 + offset
  }));
}

test('catalog has eight islands in the designed west-to-east order', () => {
  assert.equal(ISLANDS.length, 8);
  assert.deepEqual(ISLANDS.map((island) => island.id), Object.keys(EXPECTED_POSITIONS));
  for (const island of ISLANDS) {
    assert.deepEqual(island.map, EXPECTED_POSITIONS[island.id]);
    assert.equal(island.paletteId, island.id);
    assert.equal(island.paletteKind, island.id === 'papua' ? 'practice' : 'fabric');
  }
});

test('eight island modules exist and the catalog only aggregates them', () => {
  assert.equal(ISLAND_MODULES.length, 8);

  for (const [id, module] of ISLAND_MODULES) {
    assert.ok(existsSync(fileURLToPath(islandModuleUrl(id))), `missing module: ${id}.js`);
    assert.equal(module.id, id);
    assert.deepEqual(module, ISLANDS.find((island) => island.id === id));
  }

  assert.deepEqual(
    ISLANDS,
    ISLAND_MODULES.map(([, module]) => module)
  );
});

test('catalog uses new credited asset packages and every asset file exists', () => {
  assert.ok(assetExists('assets/islands/indonesia.svg'), 'missing map backdrop');

  for (const [id, assetPath] of Object.entries(SHARED_ASSET_PATHS)) {
    assert.ok(assetExists(assetPath), `missing shared asset for ${id}: ${assetPath}`);
  }

  for (const island of ISLANDS) {
    assert.equal(island.silhouetteUrl, `assets/islands/${island.id}/silhouette.svg`);
    assert.equal(island.fabricUrl, island.id === 'papua'
      ? 'assets/islands/papua/fabric.svg' : `assets/textiles/${island.id}.webp`);
    if (island.id !== 'papua') {
      assert.equal(island.fabricBaseRgb.length, 3);
      assert.ok(island.fabricBaseRgb.every((value) => Number.isInteger(value) && value >= 0 && value <= 255));
    }
    assert.equal(island.ornamentUrl, `assets/islands/${island.id}/ornament.svg`);

    for (const url of [island.silhouetteUrl, island.fabricUrl, island.ornamentUrl]) {
      assert.ok(assetExists(url), `missing asset: ${url}`);
    }

    assert.deepEqual(island.creditIds.slice(0, 3), [
      `map-${island.id}`,
      `fabric-${island.id}`,
      `ornament-${island.id}`
    ]);
    for (const creditId of island.creditIds.slice(3)) {
      assert.ok(Object.hasOwn(SHARED_ASSET_PATHS, creditId), `unknown shared credit: ${creditId}`);
    }
  }

  const papua = ISLANDS.find((island) => island.id === 'papua');
  assert.equal(papua.paletteKind, 'practice');
  assert.equal(papua.fabricLabel, 'Pola latihan, bukan kain Papua');
  assert.equal(THREAD_PALETTES[papua.paletteId].kind, 'practice');
});

test('island modules contain no legacy fabric directory or PNG references', () => {
  for (const [id] of ISLAND_MODULES) {
    const source = readFileSync(fileURLToPath(islandModuleUrl(id)), 'utf8');
    assert.doesNotMatch(source, /assets\/fabrics\//, `legacy fabric path in ${id}.js`);
    assert.doesNotMatch(source, /\.png\b/i, `PNG reference in ${id}.js`);
  }
});

test('thread palettes have six unique locked hex colors per island', () => {
  const paletteIds = Object.keys(THREAD_PALETTES);
  assert.equal(paletteIds.length, 8);
  assert.equal(new Set(paletteIds).size, 8);
  assert.deepEqual([...paletteIds].sort(), [...Object.keys(EXPECTED_HEX)].sort());

  for (const [id, palette] of Object.entries(THREAD_PALETTES)) {
    assert.equal(palette.colors.length, 6);
    assert.deepEqual(palette.colors.map((color) => color.hex), EXPECTED_HEX[id]);
    assert.equal(new Set(palette.colors.map((color) => color.id)).size, 6);
    assert.equal(new Set(palette.colors.map((color) => color.hex)).size, 6);
    for (const color of palette.colors) {
      assert.match(color.hex, /^#[0-9A-F]{6}$/);
      assert.ok(color.label);
    }
  }

  assert.equal(THREAD_PALETTES.papua.kind, 'practice');
  assert.equal(THREAD_PALETTES.papua.label, 'Practice palette');
  for (const id of paletteIds.filter((id) => id !== 'papua')) {
    assert.equal(THREAD_PALETTES[id].kind, 'fabric');
    assert.equal(THREAD_PALETTES[id].label, 'Original SVG palette');
  }
});

test('every island has three questions tied to the new credited asset package', () => {
  for (const island of ISLANDS) {
    assert.equal(island.quiz.length, 3);
    for (const question of island.quiz) {
      assert.ok(question.id);
      assert.ok(question.prompt);
      assert.ok(question.sourceNote);
      assert.equal(question.options.length, 2);
      assert.equal(new Set(question.options.map((option) => option.id)).size, 2);
      assert.equal(new Set(question.options.map((option) => option.label)).size, 2);
      assert.ok(question.options.some((option) => option.id === question.answerId));
    }
  }

  for (const island of ISLANDS.filter((item) => item.id !== 'papua')) {
    const [motif, paletteQuestion, silhouette] = island.quiz;
    assert.ok(motif.options.some(
      (option) => option.id === motif.answerId && option.label === island.fabricLabel
    ));
    assert.match(paletteQuestion.prompt, /enam warna/i);
    assert.ok(paletteQuestion.options.some(
      (option) => option.id === paletteQuestion.answerId && /Warna dasar kain/.test(option.label)
    ));
    assert.match(paletteQuestion.sourceNote, /warna dasar benang/i);
    assert.ok(silhouette.options.some(
      (option) => option.id === silhouette.answerId && /Natural Earth/.test(option.label)
    ));
    assert.match(silhouette.sourceNote, /turunan data Natural Earth domain publik/i);
  }

  const papua = ISLANDS.find((island) => island.id === 'papua');
  const papuaText = papua.quiz
    .flatMap((question) => [question.prompt, question.sourceNote, ...question.options.map((option) => option.label)])
    .join(' ');
  assert.match(papuaText, /tidak tersedia/i);
  assert.match(papuaText, /pola latihan/i);
  assert.match(papuaText, /token latihan/i);
  assert.match(papuaText, /bukan klaim kain Papua/i);
});

test('minigame stays global and no island module owns a minigame field', () => {
  assert.equal(typeof createThreadChallenge, 'function');
  for (const island of ISLANDS) {
    assert.equal(Object.hasOwn(island, 'minigame'), false);
    assert.equal(Object.hasOwn(island, 'threadChallenge'), false);
  }
});

test('quiz grading is deterministic and passes only after all answers are correct', () => {
  const quiz = buildQuiz(ISLANDS[0]);
  assert.deepEqual(buildQuiz(ISLANDS[0]), quiz);
  assert.equal(isQuizPassed(quiz), false);
  assert.equal(getQuizFeedback(quiz), '');

  const answered = quiz.questions.reduce(
    (current, question) => gradeQuizAnswer(current, question.id, question.answerId),
    quiz
  );
  const repeated = quiz.questions.reduce(
    (current, question) => gradeQuizAnswer(current, question.id, question.answerId),
    quiz
  );

  assert.deepEqual(answered, repeated);
  assert.equal(isQuizPassed(answered), true);
  assert.match(getQuizFeedback(answered), /Tepat/);
  assert.equal(quiz.questions[0].correct, false);
});

test('quiz misses stay neutral, reveal the asset answer after two tries, and do not throw', () => {
  const quiz = buildQuiz(ISLANDS[0]);
  const question = quiz.questions[0];
  const wrongId = question.options.find((option) => option.id !== question.answerId).id;
  const correctLabel = question.options.find((option) => option.id === question.answerId).label;

  const firstMiss = gradeQuizAnswer(quiz, question.id, wrongId);
  assert.equal(firstMiss.lastCorrect, false);
  assert.doesNotMatch(getQuizFeedback(firstMiss), /Jawaban terverifikasi/);

  const secondMiss = gradeQuizAnswer(firstMiss, question.id, wrongId);
  assert.equal(secondMiss.questions[0].wrongCount, 2);
  assert.equal(secondMiss.questions[0].revealed, true);
  assert.ok(getQuizFeedback(secondMiss).includes(correctLabel));
  assert.equal(isQuizPassed(secondMiss), false);
  assert.equal(Object.hasOwn(secondMiss, 'rows'), false);
  assert.equal(Object.hasOwn(secondMiss, 'score'), false);

  assert.doesNotThrow(() => gradeQuizAnswer(quiz, 'missing-question', 'a'));
  assert.doesNotThrow(() => gradeQuizAnswer(quiz, question.id, 'missing-option'));
  assert.match(getQuizFeedback(gradeQuizAnswer(quiz, 'missing-question', 'a')), /tidak ditemukan/i);
});

test('thread challenge is deterministic and exposes unique visible choices', () => {
  const options = { islandId: 'bali', rowIndex: 2, palette: THREAD_PALETTES.bali };
  const first = createThreadChallenge(options);
  const second = createThreadChallenge(options);

  assert.deepEqual(first, second);
  assert.equal(first.targetColorIds.length, 4);
  assert.equal(new Set(first.targetColorIds).size, 4);
  assert.equal(first.choices.length, 6);
  assert.equal(new Set(first.choices.map((color) => color.id)).size, 6);
  assert.equal(new Set(first.choices.map((color) => color.hex)).size, 6);
  for (const targetId of first.targetColorIds) {
    assert.ok(first.choices.some((color) => color.id === targetId));
  }
  assert.deepEqual(first.expected, first.targetColorIds);
  assert.equal(first.practice, false);

  for (const key of ['duration', 'startedAt', 'endsAt', 'timeLimit', 'remainingMs']) {
    assert.equal(Object.hasOwn(first, key), false);
  }
});

test('thread challenge changes targets by row and keeps practice deterministic', () => {
  const base = { islandId: 'sumatera', palette: THREAD_PALETTES.sumatera };
  const rowZero = createThreadChallenge({ ...base, rowIndex: 0 });
  const rowOne = createThreadChallenge({ ...base, rowIndex: 1 });
  assert.notDeepEqual(rowZero.targetColorIds, rowOne.targetColorIds);
  assert.notEqual(rowZero.seed, rowOne.seed);

  const practice = createThreadChallenge({
    islandId: 'papua',
    rowIndex: 3,
    palette: THREAD_PALETTES.papua
  });
  assert.deepEqual(practice, createThreadChallenge({
    islandId: 'papua',
    rowIndex: 3,
    palette: THREAD_PALETTES.papua
  }));
  assert.equal(practice.kind, 'practice');
  assert.equal(practice.practice, true);
  assert.match(getChallengePrompt(practice), /Palet latihan/);
  assert.match(getChallengePrompt(practice), /bukan kain lokal/);
});

test('thread challenge grading requires exact ordered matches', () => {
  const challenge = createThreadChallenge({
    islandId: 'jawa',
    rowIndex: 1,
    palette: THREAD_PALETTES.jawa
  });
  const expected = challenge.targetColorIds;

  const success = gradeThreadChallenge(challenge, expected);
  assert.deepEqual(success, gradeThreadChallenge(challenge, expected));
  assert.equal(success.success, true);
  assert.equal(success.correctCount, 4);
  assert.equal(success.bonus, 40);
  assert.deepEqual(success.expected, expected);
  assert.deepEqual(success.selections, expected);
  assert.match(success.feedback, /Tepat/);

  const failed = gradeThreadChallenge(challenge, [...expected].reverse());
  assert.equal(failed.success, false);
  assert.equal(failed.correctCount, 0);

  const partial = gradeThreadChallenge(challenge, [expected[0], 'invalid', 'invalid', 'invalid']);
  assert.equal(partial.success, false);
  assert.equal(partial.correctCount, 1);

  const extra = gradeThreadChallenge(challenge, [...expected, expected[0]]);
  assert.equal(extra.success, false);
  assert.match(getChallengePrompt(challenge), /aset kain lokal/);
});

test('rewindRows clamps to two rows, normalizes indices, and resets tools', () => {
  const original = {
    ...createInitialState(1),
    phase: 'weft-inserted',
    shedOpen: true,
    openerProgress: 0.9,
    shuttleProgress: 0.8,
    beatProgress: 0.7,
    pendingWeft: { colorIndex: 2, precision: 0.9 },
    rows: makeRows(5),
    completedAt: 12345
  };

  const rewound = rewindRows(original, 5);

  assert.notStrictEqual(rewound, original);
  assert.equal(rewound.rows.length, 3);
  assert.deepEqual(rewound.rows.map((row) => row.index), [0, 1, 2]);
  assert.equal(original.rows.length, 5);
  assert.notStrictEqual(rewound.rows[0], original.rows[0]);
  assert.equal(rewound.phase, 'ready');
  assert.equal(rewound.shedOpen, false);
  assert.equal(rewound.openerProgress, 0);
  assert.equal(rewound.shuttleProgress, 0);
  assert.equal(rewound.beatProgress, 0);
  assert.equal(rewound.pendingWeft, null);
  assert.equal(rewound.completedAt, null);
  assert.match(rewound.feedback, /Dua baris/);
});

test('rewindRows recomputes score and drops invalid eventHistory entries', () => {
  const original = {
    ...createInitialState(1),
    rows: makeRows(4),
    score: { ...createInitialState(1).score, total: 999, eventBonus: 999, evaluatedRows: 99 },
    eventHistory: [
      { id: 'rhythm', bonus: 30, success: true, rowIndex: 2 },
      { id: 'tension', bonus: 20, success: true, rowIndex: 3 },
      { id: 'invalid', bonus: 500, success: true, rowIndex: 99 },
      { id: 'bad-index', bonus: 500, success: true }
    ]
  };

  const rewound = rewindRows(original, 2);
  const rowScores = rewound.rows.map((row) => calculateRowScore(row));
  const expectedRowTotal = rowScores.reduce((sum, result) => sum + result.points, 0);
  const expectedQuality = rowScores.reduce((sum, result) => sum + result.quality, 0);
  const expectedAccuracy = rowScores.reduce((sum, result) => sum + result.accuracy, 0);

  assert.equal(rewound.eventHistory.length, 1);
  assert.equal(rewound.eventHistory[0].id, 'rhythm');
  assert.equal(rewound.score.eventBonus, 30);
  assert.equal(rewound.score.evaluatedRows, 2);
  assert.equal(rewound.score.qualitySum, expectedQuality);
  assert.equal(rewound.score.accuracySum, expectedAccuracy);
  assert.equal(rewound.score.total, expectedRowTotal + 30);
  assert.equal(rewound.score.quality, Math.round(expectedQuality / 2));
  assert.equal(rewound.score.accuracy, Math.round(expectedAccuracy / 2));
  assert.equal(rewound.score.lastQuality, rowScores[1].quality);
  assert.equal(rewound.rowsSinceEvent, 0);
  assert.equal(original.eventHistory.length, 4);
  assert.equal(original.score.total, 999);
});

test('rewindRows handles one row, zero rows, and zero count without negative state', () => {
  const threeRows = { ...createInitialState(1), rows: makeRows(3) };
  const oneRow = { ...createInitialState(1), rows: makeRows(1) };
  const noRows = createInitialState(1);

  const byOne = rewindRows(threeRows, 1);
  assert.equal(byOne.rows.length, 2);
  assert.match(byOne.feedback, /Satu baris/);

  const byZero = rewindRows(threeRows, 0);
  assert.equal(byZero.rows.length, 3);
  assert.match(byZero.feedback, /Tidak ada baris/);

  const clamped = rewindRows(oneRow, 2);
  assert.equal(clamped.rows.length, 0);
  assert.equal(clamped.score.total, 0);
  assert.equal(clamped.score.evaluatedRows, 0);
  assert.match(clamped.feedback, /Satu baris/);

  const empty = rewindRows(noRows, 2);
  assert.equal(empty.rows.length, 0);
  assert.equal(empty.score.quality, 0);
  assert.match(empty.feedback, /Tidak ada baris/);
});

test('existing TOOL_ZONES remain unchanged', () => {
  assert.deepEqual(TOOL_ZONES, {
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
  });
});
