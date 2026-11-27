import { CANVAS_HEIGHT, CANVAS_WIDTH, LEVELS, TOOL_ZONES, getLevel, getThreadColorId, getThreadPalette } from './config.js';
import { ISLANDS } from './data/islandCatalog.js';
import { THREAD_PALETTES } from './data/threadPalettes.js';
import {
  applyEventResult,
  beatWeft,
  createInitialState,
  insertWeft,
  openShed,
  selectColor,
  startWeaving
} from './core/state.js';
import { buildQuiz, getQuizFeedback, gradeQuizAnswer, isQuizPassed } from './core/quiz.js';
import { createThreadChallenge, getChallengePrompt } from './core/threadChallenge.js';
import { rewindRows } from './core/rewind.js';
import { selectEvent } from './core/eventDirector.js';
import { evaluateCompletion } from './core/progression.js';
import { loadProgress, loadSettings, saveProgress, saveSettings } from './core/saveManager.js';
import { renderResultFabric, renderScene } from './render/canvasRenderer.js';
import { loadFabricTexture } from './render/fabricTexture.js';
import { createAnimationState, pulseBeat, tickAnimations } from './systems/animationController.js';
import { createCulturalBackground } from './systems/culturalBackground.js';
import { createInteractionFeedback } from './systems/interactionFeedback.js';
import { createSoundEngine } from './systems/soundEngine.js';
import { createInputController } from './systems/inputController.js';
import { createMinigameManager } from './systems/minigameManager.js';
import { createUIManager } from './systems/uiManager.js';
import {
  canBeat,
  canInsertWeft,
  canOpenShed,
  getActiveTool,
  precisionFromProgress
} from './systems/weavingMechanics.js';

const canvas = document.getElementById('loom-canvas');
const ctx = canvas.getContext('2d');
const previewCanvas = document.getElementById('menu-loom-preview');
const previewCtx = previewCanvas?.getContext('2d') ?? null;
const resultCanvas = document.getElementById('result-fabric');
const resultCtx = resultCanvas?.getContext('2d') ?? null;
const reducedMotionQuery = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const NEAR_MARGIN = 0.12;
const PREVIEW_CYCLE = 3200;

const settings = loadSettings();
const sound = createSoundEngine(settings);
const feedback = createInteractionFeedback({ sound });
const background = createCulturalBackground({ reducedMotionQuery });
feedback.start();
background.start();

const SCREEN_ATMOSPHERE = Object.freeze({
  map: 'map',
  menu: 'map',
  game: 'weave',
  result: 'result',
  help: 'reading',
  encyclopedia: 'reading'
});

const ui = createUIManager({
  onScreenChange: (name) => {
    currentScreen = name;
    background.setAtmosphere(SCREEN_ATMOSPHERE[name] ?? 'map');
    resizeAllCanvases();
  },
  selectColor: (index) => {
    state = selectColor(state, index);
    state = { ...state, selectedColorId: getThreadColorId(state, index) };
    if (currentScreen === 'map' && activeIsland) renderIslandDetail();
    else ui.renderGame(state, progress);
    requestFrame();
  },
  startLevel,
  getLevels: () => LEVELS,
  openIsland,
  answerQuiz,
  startIsland
});
const minigames = createMinigameManager({ ui, sound, feedbackFx: feedback });

let settingsState = { ...settings };
let progress = loadProgress();
let state = createInitialState(1);
let animation = createAnimationState();
let manual = { opener: null, shuttle: null, pusher: null };
let activeMinigame = null;
let activeIsland = null;
let islandOriginButton = null;
let inputController = null;
let hintForced = null;
let gestureDismissed = false;
let gestureStartedAt = 0;
let previewPaused = false;
let previewState = createInitialState(1);
let previewAnimation = createAnimationState();
let previewCaption = '';
let resultShownAt = 0;
let lastTime = performance.now();
let lastToolSoundAt = 0;
let currentScreen = 'map';
let frameId = null;
let fabricTexture = null;
let fabricStatus = 'loading';
let fabricError = '';
let fabricRequestId = 0;

const MINIGAME_META = {
  thread: {
    title: 'Cocokkan urutan benang',
    instruction: 'Pilih warna sesuai urutan target.'
  }
};

function resetManual() {
  manual = { opener: null, shuttle: null, pusher: null };
}

function playToolProgress() {
  const now = performance.now();
  if (now - lastToolSoundAt < 120) return;
  lastToolSoundAt = now;
  sound.play('toolProgress');
}

function hintEnabled() {
  if (hintForced !== null) return hintForced;
  return state.levelId === 1 && state.rows.length === 0;
}

function gestureEnabled() {
  return hintEnabled() && !gestureDismissed && state.rows.length === 0;
}

function updateHintButton() {
  const button = document.getElementById('btn-hint');
  if (!button) return;
  const enabled = hintEnabled();
  button.setAttribute('aria-pressed', String(enabled));
  button.setAttribute('aria-label', enabled ? 'Sembunyikan petunjuk panjang' : 'Tampilkan petunjuk panjang');
  button.textContent = '?';
  button.title = enabled ? 'Sembunyikan petunjuk' : 'Tampilkan petunjuk';
}

function updatePauseButton() {
  const button = document.getElementById('btn-pause-preview');
  if (!button) return;
  const reduced = Boolean(reducedMotionQuery?.matches);
  button.disabled = reduced;
  button.setAttribute('aria-pressed', String(previewPaused));
  button.textContent = reduced ? 'Animasi dimatikan' : previewPaused ? 'Lanjut animasi' : 'Jeda animasi';
}

function resizeCanvas(target, context, width, height) {
  if (!target || !context) return;
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  const displayWidth = target.getBoundingClientRect().width;
  const scale = Math.min(2, Math.max(0.25, displayWidth * dpr / width));
  const pixelWidth = Math.round(width * scale);
  const pixelHeight = Math.round(height * scale);
  if (target.width !== pixelWidth || target.height !== pixelHeight) {
    target.width = pixelWidth;
    target.height = pixelHeight;
    context.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
  }
}

function resizeAllCanvases() {
  if (currentScreen === 'game') resizeCanvas(canvas, ctx, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (currentScreen === 'menu') resizeCanvas(previewCanvas, previewCtx, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (currentScreen === 'result') resizeCanvas(resultCanvas, resultCtx, 1280, 360);
  requestFrame();
}

function render() {
  ui.renderGame(state, progress);
  updateHintButton();
  requestFrame();
}

function setFeedback(message, tone = 'neutral') {
  const el = document.getElementById('action-feedback');
  if (!el) return;
  el.textContent = message;
  el.dataset.tone = tone;
  el.classList.remove('is-pulsing');
  void el.offsetWidth;
  el.classList.add('is-pulsing');
}

function renderIslandDetail() {
  ui.renderIslandDetail({
    island: activeIsland, quiz: state.quiz, palette: state.threadPalette,
    selectedColorIndex: state.selectedColorIndex, fabricStatus, fabricError
  });
}

async function openIsland(islandId, originButton = null) {
  const island = ISLANDS.find((item) => item.id === islandId);
  const palette = island ? THREAD_PALETTES[island.paletteId] : null;
  if (!island || !palette) return;

  activeIsland = island;
  const requestId = ++fabricRequestId;
  fabricTexture = null;
  fabricStatus = 'loading';
  fabricError = '';
  islandOriginButton = originButton ?? document.querySelector(`[data-island-id="${island.id}"]`);
  state = {
    ...startWeaving(createInitialState(progress.unlockedLevel || 1)),
    activeIslandId: island.id,
    threadPalette: palette,
    quiz: buildQuiz(island),
    selectedColorIndex: 0,
    selectedColorId: palette.colors[0]?.id ?? null
  };

  ui.zoomMapTo(island);
  renderIslandDetail();
  ui.setDetailOpen(true);
  document.body.dataset.islandId = island.id;
  background.setAtmosphere('island');
  sound.play('open');
  sound.play('zoom');
  requestAnimationFrame(() => ui.focusDetailTitle());
  try {
    const texture = await loadFabricTexture(island.fabricUrl, island.fabricBaseRgb);
    if (requestId !== fabricRequestId || activeIsland?.id !== island.id) return;
    fabricTexture = texture;
    fabricStatus = 'ready';
  } catch (error) {
    if (requestId !== fabricRequestId || activeIsland?.id !== island.id) return;
    fabricStatus = 'error';
    fabricError = error.message;
  }
  renderIslandDetail();
}

function answerQuiz(questionId, optionId) {
  if (!activeIsland || !state.quiz) return;
  state = { ...state, quiz: gradeQuizAnswer(state.quiz, questionId, optionId) };
  renderIslandDetail();
  sound.play(state.quiz.lastCorrect ? 'quizCorrect' : 'quizWrong');
  if (isQuizPassed(state.quiz)) feedback.celebrate('quizPass');
}

function closeIslandDetail(restoreFocus = true) {
  const detail = document.getElementById('island-detail');
  const wasOpen = Boolean(detail && !detail.classList.contains('hidden'));
  ui.resetMapZoom();
  ui.setDetailOpen(false);
  activeIsland = null;
  fabricRequestId += 1;
  delete document.body.dataset.islandId;
  background.setAtmosphere('map');
  if (wasOpen) sound.play('close');
  if (restoreFocus) {
    const origin = islandOriginButton ?? document.querySelector('.island-button');
    requestAnimationFrame(() => origin?.focus?.());
  }
  islandOriginButton = null;
}

function startIsland() {
  if (!activeIsland || fabricStatus !== 'ready' || !isQuizPassed(state.quiz)) return;
  ui.resetMapZoom();
  ui.setDetailOpen(false);
  delete document.body.dataset.islandId;
  startLevel(progress.unlockedLevel || 1);
}

function goToMap() {
  inputController?.cancelDrag?.();
  resetManual();
  minigames.stop();
  activeMinigame = null;
  closeIslandDetail(false);
  activeIsland = null;
  islandOriginButton = null;
  ui.showScreen('map');
  render();
}

function startLevel(levelId = 1) {
  const level = getLevel(levelId);
  const palette = activeIsland ? THREAD_PALETTES[activeIsland.paletteId] : getThreadPalette(state);
  const selectedColorIndex = state.selectedColorIndex;
  state = {
    ...startWeaving(createInitialState(level.id)),
    activeIslandId: activeIsland?.id ?? state.activeIslandId ?? null,
    threadPalette: palette,
    quiz: state.quiz ?? null,
    selectedColorIndex,
    selectedColorId: getThreadColorId({ threadPalette: palette }, selectedColorIndex)
  };
  animation = createAnimationState();
  activeMinigame = null;
  inputController?.cancelDrag?.();
  resetManual();
  hintForced = null;
  gestureDismissed = false;
  gestureStartedAt = performance.now();
  minigames.stop();
  ui.showScreen('game');
  setFeedback('Mulai dari kayu pembuka.', 'neutral');
  render();
  sound.play('zoom');
}

function finishSession() {
  const completion = evaluateCompletion(state, progress.completedLevels);
  if (completion.completed) {
    progress = {
      ...progress,
      completedLevels: completion.unlockedLevels,
      unlockedLevel: Math.max(progress.unlockedLevel, completion.nextLevelId ?? progress.unlockedLevel)
    };
    saveProgress(progress);
  }
  background.setAtmosphere('result');
  feedback.celebrate('completion');
  resultShownAt = performance.now();
  ui.showResult(state, completion);
  const nextButton = document.getElementById('btn-next-level');
  if (nextButton) nextButton.disabled = !completion.nextLevelId;
}

function maybeTriggerEvent() {
  const eventId = selectEvent(state);
  if (eventId !== 'thread' || !MINIGAME_META.thread) return false;

  const palette = getThreadPalette(state);
  const challenge = createThreadChallenge({
    islandId: activeIsland?.id ?? state.activeIslandId ?? 'unknown',
    rowIndex: state.rows.length,
    palette
  });
  const selectedColorId = state.selectedColorId ?? getThreadColorId(state, state.selectedColorIndex);
  activeMinigame = 'thread';
  minigames.start('thread', {
    ...MINIGAME_META.thread,
    instruction: getChallengePrompt(challenge),
    challenge,
    currentColorId: selectedColorId,
    onFinish: (result) => {
      activeMinigame = null;
      if (result.success) {
        const matchesSelectedThread = Boolean(
          selectedColorId && challenge.targetColorIds[0] === selectedColorId
        );
        const selectionBonus = matchesSelectedThread ? 5 : 0;
        const bonus = (result.bonus ?? 0) + selectionBonus;
        state = applyEventResult(state, 'thread', bonus, true);
        setFeedback(
          matchesSelectedThread
            ? `Urutan benang tepat. Bonus ${bonus}, termasuk pilihan benang aktif.`
            : `Urutan benang tepat. Bonus ${bonus}.`,
          'success'
        );
      } else {
        state = rewindRows(state, 2);
        const feedback = [state.feedback, result.feedback].filter(Boolean).join(' ');
        setFeedback(feedback, 'retry');
      }
      render();
    }
  });
  return true;
}

function doOpenShed(progressValue = 1) {
  if (minigames.isActive() || !canOpenShed(state)) return;
  gestureDismissed = true;
  state = openShed(state, progressValue);
  manual.opener = null;
  sound.play('open');
  setFeedback('Celah terbuka. Sekarang lintasi benang.', 'success');
  render();
}

function doInsertWeft(precision = 0.95) {
  if (minigames.isActive() || !canInsertWeft(state)) return;
  gestureDismissed = true;
  state = insertWeft(state, precision);
  manual.shuttle = null;
  sound.play('toolProgress');
  setFeedback('Benang masuk. Sekarang padatkan.', 'success');
  render();
}

function doBeat(timing = 0.95) {
  if (minigames.isActive() || !canBeat(state)) return;
  gestureDismissed = true;
  state = beatWeft(state, timing);
  manual.pusher = null;
  animation = pulseBeat(animation);
  feedback.celebrate('rowComplete');
  setFeedback(timing >= 0.85 ? 'Rapat dan pas. Satu baris terbentuk.' : 'Baris terbentuk. Coba lebih rapat lagi.', timing >= 0.85 ? 'success' : 'neutral');
  render();

  const completion = evaluateCompletion(state, progress.completedLevels);
  if (completion.completed) {
    finishSession();
    return;
  }
  maybeTriggerEvent();
}

function onPrimary() {
  if (state.phase === 'ready') doOpenShed(1);
  else if (state.phase === 'shed-open') doInsertWeft(0.95);
  else if (state.phase === 'weft-inserted') doBeat(0.95);
}

inputController = createInputController({
  canvas,
  handlers: {
    getActiveTool: () => getActiveTool(state),
    canDragTool: (tool) => tool === getActiveTool(state) && !minigames.isActive(),
    onToolProgress: (tool, value) => {
      gestureDismissed = true;
      manual[tool] = value;
      if (tool === 'opener') state = { ...state, openerProgress: value };
      if (tool === 'shuttle') state = { ...state, shuttleProgress: value };
      if (tool === 'pusher') state = { ...state, beatProgress: value };
      playToolProgress();
      requestFrame();
    },
    onToolRelease: (tool, value) => {
      if (tool === 'opener') {
        if (value >= TOOL_ZONES.opener.release) doOpenShed(value);
        else {
          manual.opener = null;
          state = { ...state, openerProgress: 0 };
          const near = value >= TOOL_ZONES.opener.release - NEAR_MARGIN;
          setFeedback(
            near ? 'Hampir sampai garis. Tarik sedikit lagi.' : 'Belum sampai garis. Tarik kayu pembuka lebih jauh.',
            near ? 'near' : 'retry'
          );
          sound.play('toolMiss');
        }
      } else if (tool === 'shuttle') {
        if (value >= TOOL_ZONES.shuttle.release) doInsertWeft(precisionFromProgress(value));
        else {
          manual.shuttle = null;
          state = { ...state, shuttleProgress: 0 };
          const near = value >= TOOL_ZONES.shuttle.release - NEAR_MARGIN;
          setFeedback(
            near ? 'Hampir di ujung kanan. Seret sedikit lagi.' : 'Belum sampai ujung kanan. Ulangi seretan.',
            near ? 'near' : 'retry'
          );
          sound.play('toolMiss');
        }
      } else if (tool === 'pusher') {
        if (value >= TOOL_ZONES.pusher.release) doBeat(value);
        else {
          manual.pusher = null;
          state = { ...state, beatProgress: 0 };
          const near = value >= TOOL_ZONES.pusher.release - NEAR_MARGIN;
          setFeedback(
            near ? 'Hampir rapat. Tekan sedikit lagi.' : 'Tekanan belum cukup. Coba lagi.',
            near ? 'near' : 'retry'
          );
          sound.play('toolMiss');
        }
      }
      requestFrame();
    },
    onToolCancel: (tool) => {
      if (tool === 'opener') state = { ...state, openerProgress: 0 };
      if (tool === 'shuttle') state = { ...state, shuttleProgress: 0 };
      if (tool === 'pusher') state = { ...state, beatProgress: 0 };
      manual[tool] = null;
      setFeedback('Gerakan dibatalkan. Baris belum berubah.', 'neutral');
      render();
    },
    onPrimary,
    onRestart: () => {
      if (!document.getElementById('screen-game').classList.contains('hidden')) startLevel(state.levelId);
    }
  },
  isBlocked: () => currentScreen !== 'game' || minigames.isActive()
});

document.getElementById('btn-start')?.addEventListener('click', () => startLevel(progress.unlockedLevel || 1));
document.getElementById('btn-hint')?.addEventListener('click', () => {
  hintForced = !hintEnabled();
  if (hintForced) {
    gestureDismissed = false;
    gestureStartedAt = performance.now();
  }
  updateHintButton();
  requestFrame();
});
document.getElementById('btn-restart')?.addEventListener('click', () => startLevel(state.levelId));
document.getElementById('btn-menu')?.addEventListener('click', goToMap);
document.getElementById('btn-result-menu')?.addEventListener('click', goToMap);
document.getElementById('btn-next-level')?.addEventListener('click', () => {
  const next = getLevel(state.levelId + 1);
  if (next && getLevel(next.id).id === next.id) startLevel(next.id);
});
document.getElementById('btn-open-help')?.addEventListener('click', () => ui.showScreen('help'));
document.getElementById('btn-close-help')?.addEventListener('click', goToMap);
document.getElementById('btn-open-encyclopedia')?.addEventListener('click', () => ui.showScreen('encyclopedia'));
document.getElementById('btn-close-encyclopedia')?.addEventListener('click', goToMap);
document.getElementById('btn-map-help')?.addEventListener('click', () => ui.showScreen('help'));
document.getElementById('btn-map-encyclopedia')?.addEventListener('click', () => ui.showScreen('encyclopedia'));
document.getElementById('btn-detail-back')?.addEventListener('click', () => closeIslandDetail(true));
document.getElementById('btn-start-island')?.addEventListener('click', startIsland);
document.getElementById('btn-pause-preview')?.addEventListener('click', () => {
  previewPaused = !previewPaused;
  updatePauseButton();
  requestFrame();
});
reducedMotionQuery?.addEventListener?.('change', () => {
  updatePauseButton();
  requestFrame();
});

window.addEventListener('keydown', (event) => {
  sound.unlock();
  if (event.key !== 'Escape') return;
  if (minigames.isActive()) {
    activeMinigame = null;
    minigames.stop();
    setFeedback('Tantangan dihentikan. Lanjut menenun.', 'neutral');
    requestFrame();
    return;
  }
  const detail = document.getElementById('island-detail');
  if (detail && !detail.classList.contains('hidden')) closeIslandDetail(true);
});

document.getElementById('setting-mute')?.addEventListener('change', (event) => {
  settingsState = { ...settingsState, muted: event.target.checked };
  sound.setSettings(settingsState);
  saveSettings(settingsState);
});
document.getElementById('setting-volume')?.addEventListener('input', (event) => {
  settingsState = { ...settingsState, volume: Number(event.target.value) / 100 };
  sound.setSettings(settingsState);
  saveSettings(settingsState);
});

function staticPreviewState() {
  const opened = openShed(createInitialState(1), 1);
  const inserted = insertWeft(opened, 1);
  return { state: beatWeft(inserted, 1), animation: { shed: 1, opener: 1, shuttle: 1, pusher: 0, beat: 0.4 } };
}

function tickPreview(now) {
  const reduced = Boolean(reducedMotionQuery?.matches);
  if (previewPaused || reduced) {
    const snapshot = staticPreviewState();
    previewState = snapshot.state;
    previewAnimation = snapshot.animation;
    if (previewCaption !== 'Tarik. Lintasi. Padatkan.') {
      previewCaption = 'Tarik. Lintasi. Padatkan.';
      const caption = document.getElementById('preview-caption');
      if (caption) caption.textContent = previewCaption;
    }
    return;
  }

  const cycle = now % PREVIEW_CYCLE;
  const opened = cycle >= 300;
  const inserted = cycle >= 1500;
  const beaten = cycle >= 1660;
  let next = createInitialState(1);
  if (opened) next = openShed(next, 1);
  if (inserted) next = insertWeft(next, 1);
  if (beaten) next = beatWeft(next, 1);
  previewState = next;
  previewAnimation = {
    shed: opened ? 1 : 0,
    opener: opened ? 1 : 0,
    shuttle: inserted ? 1 : 0,
    pusher: 0,
    beat: beaten ? Math.max(0, 1 - (cycle - 1660) / 520) : 0
  };

  const caption = !opened ? 'Tarik kayu pembuka.' : !inserted ? 'Seret benang ke ujung kanan.' : !beaten ? 'Tekan papan pemadat.' : 'Tarik. Lintasi. Padatkan.';
  if (previewCaption !== caption) {
    previewCaption = caption;
    const captionEl = document.getElementById('preview-caption');
    if (captionEl) captionEl.textContent = caption;
  }
}

ui.setSettings(settingsState);
ui.renderMap(ISLANDS);
resizeAllCanvases();
globalThis.addEventListener('resize', resizeAllCanvases);
updatePauseButton();
render();
ui.showScreen('map');
globalThis.addEventListener?.('pagehide', () => {
  if (frameId !== null) cancelAnimationFrame(frameId);
  frameId = null;
  background.stop();
  feedback.stop();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (frameId !== null) cancelAnimationFrame(frameId);
    frameId = null;
  } else {
    lastTime = performance.now();
    requestFrame();
  }
});

globalThis.addEventListener('pageshow', () => {
  background.start();
  feedback.start();
  requestFrame();
});

function requestFrame() {
  if (frameId === null && !document.hidden) frameId = requestAnimationFrame(frame);
}

function frame(now) {
  frameId = null;
  if (document.hidden) return;
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const reduced = Boolean(reducedMotionQuery?.matches);
  let needsAnotherFrame = false;

  if (currentScreen === 'menu' && previewCtx) {
    tickPreview(now);
    renderScene(previewCtx, previewState, previewAnimation, {
      hint: false,
      now,
      reducedMotion: reduced || previewPaused
    });
    needsAnotherFrame = !reduced && !previewPaused;
  }
  if (currentScreen === 'game') {
    const previous = animation;
    animation = tickAnimations(animation, state, reduced ? 1 : dt, manual);
    const moving = Object.keys(animation).some((key) => animation[key] !== previous[key]);
    renderScene(ctx, state, animation, {
      hint: hintEnabled(),
      now,
      reducedMotion: reduced,
      showGesture: gestureEnabled(),
      gestureStart: gestureStartedAt,
      fabricTexture
    });
    needsAnotherFrame = !reduced && (moving || (gestureEnabled() && now - gestureStartedAt <= 3000));
  }
  if (currentScreen === 'result' && resultCtx) {
    const elapsed = now - resultShownAt;
    renderResultFabric(resultCtx, state, { now: elapsed, reducedMotion: reduced, fabricTexture });
    needsAnotherFrame = !reduced && elapsed < 320;
  }

  if (needsAnotherFrame) requestFrame();
}
requestFrame();
