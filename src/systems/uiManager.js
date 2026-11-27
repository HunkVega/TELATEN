import { ASSUMPTION_NOTE, getLevel, getThreadColors, getThreadPalette } from '../config.js';
import { creditSummaryFor } from '../data/culturalAssets.js';
import { getQuizFeedback, isQuizPassed } from '../core/quiz.js';
import { completionPercent, isLevelUnlocked } from '../core/progression.js';
import { calculateRowScore } from '../core/scoring.js';
import { getActiveTool, getInstruction } from './weavingMechanics.js';

const byId = (id) => document.getElementById(id);
const TOOL_LABELS = { opener: 'kayu pembuka', shuttle: 'pembawa benang', pusher: 'papan pemadat' };

export function createUIManager(handlers) {
  const screens = {
    map: byId('screen-map'),
    menu: byId('screen-menu'),
    game: byId('screen-game'),
    result: byId('screen-result'),
    help: byId('screen-help'),
    encyclopedia: byId('screen-encyclopedia')
  };

  function showScreen(name) {
    Object.entries(screens).forEach(([key, element]) => {
      element?.classList.toggle('hidden', key !== name);
    });
    handlers.onScreenChange?.(name);
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  const islandById = new Map();
  let activeIslandId = null;
  let hoverLabel = byId('map-hover-label');

  function showHoverLabel(island) {
    const label = hoverLabel ?? byId('map-hover-label');
    hoverLabel = label;
    if (!label || !island?.map) return;
    label.textContent = island.label;
    const centerX = island.map.x + island.map.w / 2;
    const centerY = island.map.y + island.map.h / 2;
    label.style.left = `${Math.max(10, Math.min(90, (centerX / 1200) * 100)).toFixed(2)}%`;
    label.style.top = `${Math.max(12, Math.min(90, (centerY / 720) * 100)).toFixed(2)}%`;
    label.classList.add('is-visible');
  }

  function hideHoverLabel(button) {
    const label = hoverLabel ?? byId('map-hover-label');
    hoverLabel = label;
    if (!label) return;
    const fallback = activeIslandId ? islandById.get(activeIslandId) : null;
    const leaving = button ? islandById.get(button.dataset.islandId) : null;
    if (fallback && fallback !== leaving) {
      showHoverLabel(fallback);
      return;
    }
    label.classList.remove('is-visible');
  }

  function renderMap(islands) {
    const container = byId('map-islands');
    if (!container) return;
    container.replaceChildren();
    islandById.clear();
    activeIslandId = null;
    hoverLabel?.classList.remove('is-visible');

    const mapWidth = 1200;
    const mapHeight = 720;
    const areaRank = new Map(
      [...islands]
        .sort((a, b) => b.map.w * b.map.h - a.map.w * a.map.h)
        .map((island, index) => [island.id, index + 1])
    );

    islands.forEach((island) => {
      islandById.set(island.id, island);
      const button = element('button', 'island-button');
      button.type = 'button';
      button.dataset.islandId = island.id;
      button.setAttribute('aria-label', `Pilih pulau ${island.label}`);
      button.title = `Buka ${island.label}`;
      button.style.left = `${(island.map.x / mapWidth) * 100}%`;
      button.style.top = `${(island.map.y / mapHeight) * 100}%`;
      button.style.width = `${(island.map.w / mapWidth) * 100}%`;
      button.style.height = `${(island.map.h / mapHeight) * 100}%`;
      const baseZ = String(areaRank.get(island.id) ?? 1);
      button.dataset.baseZ = baseZ;
      button.style.zIndex = baseZ;

      button.dataset.sound = 'none';
      const shape = element('span', 'island-shape');
      shape.style.setProperty('--silhouette', `url("${island.silhouetteUrl}")`);
      shape.setAttribute('aria-hidden', 'true');
      const knot = element('span', 'island-knot');
      knot.setAttribute('aria-hidden', 'true');
      button.append(shape, knot);

      button.addEventListener('click', () => handlers.openIsland(island.id, button));
      button.addEventListener('pointerenter', () => showHoverLabel(island));
      button.addEventListener('pointerleave', () => hideHoverLabel(button));
      button.addEventListener('focus', () => showHoverLabel(island));
      button.addEventListener('blur', () => hideHoverLabel(button));
      container.appendChild(button);
    });
  }

  function setActiveIsland(islandId) {
    activeIslandId = islandId ?? null;
    byId('map-islands')?.querySelectorAll('.island-button').forEach((button) => {
      const active = button.dataset.islandId === activeIslandId;
      button.dataset.active = String(active);
      button.style.zIndex = active ? '50' : (button.dataset.baseZ ?? '1');
    });
    if (activeIslandId) showHoverLabel(islandById.get(activeIslandId));
    else hideHoverLabel();
  }

  function zoomMapTo(island) {
    const stage = byId('map-stage');
    if (!stage || !island?.map) return;
    const centerX = island.map.x + island.map.w / 2;
    const centerY = island.map.y + island.map.h / 2;
    stage.style.transformOrigin = `${(centerX / 1200) * 100}% ${(centerY / 720) * 100}%`;
    stage.classList.add('is-zoomed');
    setActiveIsland(island.id);
  }

  function resetMapZoom() {
    const stage = byId('map-stage');
    if (!stage) return;
    stage.classList.remove('is-zoomed');
    stage.style.transformOrigin = 'center center';
    setActiveIsland(null);
  }

  function setDetailOpen(open) {
    const detail = byId('island-detail');
    if (!detail) return;
    document.body.classList.toggle('is-detail-open', Boolean(open));
    if (open) {
      detail.classList.remove('hidden');
      requestAnimationFrame(() => detail.classList.add('is-open'));
    } else {
      detail.classList.remove('is-open');
      detail.classList.add('hidden');
      byId('detail-media')?.removeAttribute('data-island-id');
    }
  }

  function focusDetailTitle() {
    byId('detail-title')?.focus?.();
  }

  function renderIslandDetail({ island, quiz, palette, selectedColorIndex = 0, fabricStatus = 'ready', fabricError = '' }) {
    if (!island || !palette) return;
    const title = byId('detail-title');
    if (title) title.textContent = `Pulau ${island.label}`;

    const detail = byId('island-detail');
    if (detail) detail.dataset.islandId = island.id;

    const media = byId('detail-media');
    if (media && media.dataset.islandId !== island.id) {
      media.dataset.islandId = island.id;
      media.replaceChildren();
      const practice = island.id === 'papua';
      if (island.fabricUrl) {
        const figure = element('figure', 'detail-figure fabric-figure');
        const image = element('img');
        image.src = island.fabricUrl;
        image.alt = practice ? 'Pola latihan proyek, bukan tekstil Papua' : `Pola ${island.fabricLabel}`;
        image.loading = 'eager';
        image.decoding = 'async';
        image.width = 1024;
        image.height = 576;
        image.addEventListener('error', () => { image.dataset.failed = 'true'; }, { once: true });
        figure.append(
          image,
          element(
            'figcaption',
            'detail-caption',
            practice ? 'Pola latihan proyek, bukan tekstil Papua.' : `Gambar rujukan lokal: ${island.fabricLabel}. Warna dasar hasil tenun dapat diubah.`
          )
        );
        media.appendChild(figure);
      }
      if (island.ornamentUrl) {
        const figure = element('figure', 'detail-figure ornament-figure');
        const image = element('img');
        image.src = island.ornamentUrl;
        image.alt = `Ornamen geometris proyek untuk ${island.label}`;
        image.loading = 'lazy';
        image.decoding = 'async';
        image.width = 320;
        image.height = 320;
        figure.append(
          image,
          element('figcaption', 'detail-caption', 'Ornamen geometris proyek, bukan artefak historis.')
        );
        media.appendChild(figure);
      }
    }

    const status = byId('detail-status');
    if (status) {
      status.textContent = fabricStatus === 'loading' ? 'Menyiapkan motif kain...'
        : fabricStatus === 'error' ? fabricError
        : island.id === 'papua'
        ? 'Pola latihan proyek, bukan tekstil Papua. Enam warna benang memakai token latihan, bukan klaim kain Papua.'
        : `Motif: ${island.fabricLabel}. Pilih warna dasar, lalu tenun motifnya baris demi baris. Sumber dan izin gambar lokal belum terverifikasi.`;
      status.dataset.state = fabricStatus;
    }

    const credit = byId('detail-credit');
    if (credit) {
      credit.replaceChildren();
      creditSummaryFor(island).forEach((line) => credit.appendChild(element('p', null, line)));
      const link = element('a', null, 'Lihat kredit lengkap');
      link.href = './documentation/ASSET_CREDITS.md';
      credit.appendChild(link);
    }

    const questionHost = byId('quiz-questions');
    if (questionHost) {
      questionHost.replaceChildren();
      (quiz?.questions ?? []).forEach((question) => {
        const block = element('div', 'quiz-question');
        block.append(element('p', null, question.prompt));
        const options = element('div', 'quiz-options');
        question.options.forEach((option) => {
          const button = element('button', 'quiz-option', option.label);
          button.type = 'button';
          button.dataset.sound = 'none';
          const solved = Boolean(question.correct);
          const revealing = Boolean(question.revealed) && !solved;
          button.disabled = solved;
          button.dataset.state = solved
            ? (option.id === question.answerId ? 'correct' : 'wrong')
            : (revealing && option.id === question.answerId ? 'hint' : 'idle');
          button.setAttribute('aria-label', `${question.prompt} Jawaban: ${option.label}${revealing ? '. Jawaban terverifikasi ditandai, pilih untuk melanjutkan.' : ''}`);
          button.addEventListener('click', () => handlers.answerQuiz(question.id, option.id));
          options.appendChild(button);
        });
        block.appendChild(options);
        if (question.revealed) block.appendChild(element('p', 'source-note', question.sourceNote));
        questionHost.appendChild(block);
      });
    }

    const feedback = byId('quiz-feedback');
    if (feedback) feedback.textContent = getQuizFeedback(quiz);

    const paletteTitle = byId('detail-palette-title');
    if (paletteTitle) paletteTitle.textContent = 'Pilih warna dasar kain';
    const swatches = byId('detail-swatches');
    if (swatches) {
      swatches.replaceChildren();
      swatches.setAttribute('role', 'group');
      palette.colors.forEach((color, index) => {
        const swatch = element('button', 'detail-swatch');
        swatch.type = 'button';
        swatch.dataset.sound = 'threadSelect';
        swatch.style.backgroundColor = color.hex;
        swatch.setAttribute('aria-pressed', String(index === selectedColorIndex));
        swatch.setAttribute('aria-label', `Warna dasar ${color.label}, ${color.hex}`);
        swatch.addEventListener('click', () => {
          handlers.selectColor(index);
          requestAnimationFrame(() => swatches.querySelectorAll('button')[index]?.focus());
        });
        swatches.appendChild(swatch);
      });
    }

    const start = byId('btn-start-island');
    if (start) {
      const passed = isQuizPassed(quiz);
      start.disabled = !passed || fabricStatus !== 'ready';
      start.title = fabricStatus === 'ready' ? (passed ? '' : 'Selesaikan kuis untuk membuka alat tenun.') : 'Tunggu sampai motif kain siap.';
    }
  }

  function renderPalette(state) {
    const container = byId('palette');
    if (!container) return;
    container.replaceChildren();
    const colors = getThreadColors(state);
    colors.forEach((color, index) => {
      const selected = index === state.selectedColorIndex;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `swatch ${selected ? 'selected' : ''}`;
      button.dataset.sound = 'threadSelect';
      button.style.backgroundColor = color.hex;
      button.setAttribute('aria-label', `Pilih benang ${color.label}`);
      button.setAttribute('aria-pressed', String(selected));
      button.addEventListener('click', () => {
        handlers.selectColor(index);
        container.querySelectorAll('button')[index]?.focus();
      });
      container.appendChild(button);
    });
  }

  function renderGame(state, progress) {
    const level = getLevel(state.levelId);
    const activeTool = getActiveTool(state);
    const instruction = getInstruction(state);
    const palette = state.threadPalette ?? getThreadPalette(state);
    const threadTitle = byId('thread-title');
    if (threadTitle) threadTitle.textContent = 'Warna dasar kain';

    byId('level-name').textContent = `Level ${level.id}: ${level.name}`;
    byId('row-count').textContent = `${state.rows.length} / ${level.targetRows}`;
    byId('score-value').textContent = String(state.score.total);
    byId('quality-value').textContent = `${state.score.quality}%`;
    byId('combo-value').textContent = String(state.combo);
    byId('instruction').textContent = instruction;

    const phaseRail = byId('phase-rail');
    if (phaseRail) {
      phaseRail.dataset.activeTool = activeTool;
      phaseRail.querySelectorAll('li[data-tool]').forEach((item) => {
        if (item.dataset.tool === activeTool) item.setAttribute('aria-current', 'step');
        else item.removeAttribute('aria-current');
      });
    }
    const activeToolNote = byId('active-tool-note');
    if (activeToolNote) activeToolNote.textContent = `Alat aktif: ${TOOL_LABELS[activeTool]}.`;
    byId('progress-fill').style.transform = `scaleX(${completionPercent(state) / 100})`;

    const assumption = byId('assumption-note');
    if (assumption) assumption.textContent = ASSUMPTION_NOTE;

    const canvas = byId('loom-canvas');
    if (canvas) {
      canvas.dataset.activeTool = activeTool;
      canvas.setAttribute('aria-label', `Alat tenun Gedogan. ${instruction}`);
    }
    renderPalette(state);

    const levelList = byId('level-list');
    if (levelList) {
      const clearedLevels = progress?.completedLevels ?? [];
      levelList.replaceChildren();
      Object.values(handlers.getLevels()).forEach((item) => {
        const cleared = clearedLevels.includes(item.id);
        const unlocked = isLevelUnlocked(item.id, clearedLevels);
        const node = document.createElement('li');
        node.className = cleared ? 'level-node is-cleared' : 'level-node';

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'level-chip';
        button.dataset.state = cleared
          ? 'cleared'
          : item.id === state.levelId
            ? 'active'
            : unlocked
              ? 'open'
              : 'locked';
        button.disabled = !unlocked;
        button.setAttribute(
          'aria-label',
          `Misi ${item.id}: ${item.name}${cleared ? ', selesai' : unlocked ? '' : ', terkunci'}`
        );

        const number = document.createElement('span');
        number.className = 'level-num';
        number.textContent = String(item.id);
        const label = document.createElement('span');
        label.className = 'level-label';
        label.textContent = item.name;
        button.append(number, label);

        button.addEventListener('click', () => handlers.startLevel(item.id));
        node.appendChild(button);
        levelList.appendChild(node);
      });
    }
  }

  function showMinigame(meta) {
    const overlay = byId('minigame-overlay');
    overlay?.classList.remove('hidden');
    byId('minigame-title').textContent = meta.title;
    byId('minigame-instruction').textContent = meta.instruction;
  }

  function hideMinigame() {
    byId('minigame-overlay')?.classList.add('hidden');
  }

  function showResult(state, completion) {
    showScreen('result');
    const lastRow = state.rows[state.rows.length - 1];
    const lastPoints = lastRow ? calculateRowScore(lastRow).points : 0;
    byId('result-last-score').textContent = `+${lastPoints}`;
    byId('result-score').textContent = String(state.score.total);
    byId('result-quality').textContent = `${state.score.quality}%`;
    byId('result-accuracy').textContent = `${state.score.accuracy}%`;
    byId('result-rows').textContent = `${state.rows.length} baris`;
    byId('result-status').textContent = completion.completed ? 'Kain selesai.' : 'Sesi dihentikan.';
  }

  function setSettings(settings) {
    const mute = byId('setting-mute');
    const volume = byId('setting-volume');
    if (mute) mute.checked = settings.muted;
    if (volume) volume.value = String(Math.round(settings.volume * 100));
  }

  return {
    showScreen,
    renderMap,
    zoomMapTo,
    resetMapZoom,
    setDetailOpen,
    focusDetailTitle,
    renderIslandDetail,
    renderGame,
    showMinigame,
    hideMinigame,
    showResult,
    setSettings,
    elements: byId
  };
}
