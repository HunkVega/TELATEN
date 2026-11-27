function hashString(value) {
  const text = String(value);
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createRng(seed) {
  let state = hashString(seed) || 0x9e3779b9;
  return () => {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

function normalizeRowIndex(rowIndex) {
  const parsed = Number(rowIndex);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0;
}

function shuffle(items, rng) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(rng() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function selectTargetIndices(colors, islandId, row) {
  if (colors.length === 0) return [];
  const count = Math.min(colors.length, 4);
  const start = (hashString(islandId) + row) % colors.length;
  const step = colors.length > 1
    ? 1 + (hashString(`${islandId}:${row}:step`) % (colors.length - 1))
    : 0;
  const selected = [];
  let cursor = start;

  for (let guard = 0; guard < colors.length && selected.length < count; guard += 1) {
    if (!selected.includes(cursor)) selected.push(cursor);
    cursor = (cursor + step) % colors.length;
  }
  for (let index = 0; index < colors.length && selected.length < count; index += 1) {
    if (!selected.includes(index)) selected.push(index);
  }
  return selected;
}

export function createThreadChallenge({ islandId = 'unknown', rowIndex = 0, palette = {}, slots = 4 } = {}) {
  const island = String(islandId);
  const row = normalizeRowIndex(rowIndex);
  const colors = Array.isArray(palette.colors)
    ? palette.colors.filter((color) => color && color.id !== undefined && color.id !== null)
    : [];
  const requestedSlots = Number.isFinite(Number(slots)) ? Math.floor(Number(slots)) : 4;
  const slotCount = Math.max(0, Math.min(colors.length, requestedSlots));
  const seed = `${island}:${row}`;
  const targetIndices = selectTargetIndices(colors, island, row).slice(0, slotCount);
  const targetColorIds = targetIndices.map((index) => colors[index].id);
  const choices = shuffle(colors, createRng(`${seed}:choices`)).map((color) => ({
    id: color.id,
    label: color.label,
    hex: color.hex
  }));

  return {
    islandId: island,
    rowIndex: row,
    slots: slotCount,
    seed,
    kind: palette.kind === 'practice' ? 'practice' : 'fabric',
    practice: palette.kind === 'practice',
    label: palette.label ?? '',
    targetColorIds,
    expected: [...targetColorIds],
    choices
  };
}

export function gradeThreadChallenge(challenge, selections = []) {
  const expected = Array.isArray(challenge?.targetColorIds)
    ? [...challenge.targetColorIds]
    : Array.isArray(challenge?.expected)
      ? [...challenge.expected]
      : [];
  const given = Array.isArray(selections)
    ? selections.map((selection) => (typeof selection === 'string' ? selection : selection?.id ?? null))
    : [];
  let correctCount = 0;
  for (let index = 0; index < expected.length; index += 1) {
    if (given[index] === expected[index]) correctCount += 1;
  }
  const success = expected.length > 0 && given.length === expected.length && correctCount === expected.length;
  return {
    success,
    correctCount,
    expected,
    selections: given,
    feedback: success
      ? `Tepat. ${correctCount} warna berurutan.`
      : `Belum cocok. ${correctCount} dari ${expected.length} warna benar.`,
    bonus: success ? correctCount * 10 : 0
  };
}

export function getChallengePrompt(challenge) {
  const count = Array.isArray(challenge?.targetColorIds)
    ? challenge.targetColorIds.length
    : challenge?.slots ?? 0;
  if (challenge?.practice) {
    return `Palet latihan: pilih ${count} warna sesuai urutan target. Warna ini bukan kain lokal.`;
  }
  return `Pilih ${count} warna benang dari aset kain lokal sesuai urutan target.`;
}
