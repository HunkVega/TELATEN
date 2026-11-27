import { getChallengePrompt, gradeThreadChallenge } from '../core/threadChallenge.js';

const body = () => document.getElementById('minigame-body');
const feedback = () => document.getElementById('minigame-feedback');

function clamp(value, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value));
}

export function createMinigameManager({ ui, sound, feedbackFx }) {
  let activeCleanup = null;
  let previousFocus = null;

  function cleanup() {
    if (activeCleanup) {
      activeCleanup();
      activeCleanup = null;
    }
  }

  function finish(result) {
    cleanup();
    ui.hideMinigame();
    previousFocus?.focus?.();
    previousFocus = null;
    feedbackFx?.celebrate?.(result.success ? 'threadSuccess' : 'threadMiss');
    result.onFinish(result);
  }

  function startRhythm(result) {
    const container = body();
    container.innerHTML = `
      <div class="rhythm-track">
        <div class="rhythm-zone"></div>
        <div class="rhythm-marker" id="rhythm-marker"></div>
      </div>
      <p class="mini-hint">Tekan Spasi atau klik ketika penanda berada di zona target.</p>
    `;
    const marker = document.getElementById('rhythm-marker');
    let round = 0;
    let start = null;
    let hits = 0;
    let perfect = 0;
    let good = 0;
    let frame = null;
    let latestProgress = 0;
    const duration = 1500;
    const targetCenter = 0.72;

    function judge() {
      const error = Math.abs(latestProgress - targetCenter);
      if (error <= 0.06) {
        perfect += 1;
        hits += 1;
        feedback().textContent = 'Perfect!';
      } else if (error <= 0.14) {
        good += 1;
        hits += 1;
        feedback().textContent = 'Good.';
      } else {
        feedback().textContent = 'Miss.';
      }
      sound.play(error <= 0.14 ? 'quizCorrect' : 'threadMiss');
      round += 1;
      start = performance.now();
      if (round >= 3) {
        const bonus = perfect * 30 + good * 15;
        finish({ ...result, bonus, success: hits >= 2, detail: `${perfect} Perfect, ${good} Good` });
      }
    }

    function loop(now) {
      if (start === null) start = now;
      latestProgress = clamp((now - start) / duration);
      marker.style.left = `${latestProgress * 100}%`;
      if (latestProgress >= 1) {
        feedback().textContent = 'Miss.';
        sound.play('threadMiss');
        round += 1;
        start = now;
        if (round >= 3) {
          const bonus = perfect * 30 + good * 15;
          finish({ ...result, bonus, success: hits >= 2, detail: `${perfect} Perfect, ${good} Good` });
          return;
        }
      }
      frame = requestAnimationFrame(loop);
    }

    function onKey(event) {
      if (event.code === 'Space') {
        event.preventDefault();
        judge();
      }
    }

    container.addEventListener('click', judge);
    window.addEventListener('keydown', onKey);
    frame = requestAnimationFrame(loop);
    activeCleanup = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKey);
      container.removeEventListener('click', judge);
    };
  }

  function startTension(result) {
    const container = body();
    container.innerHTML = `
      <div class="tension-bar">
        <div class="tension-zone"></div>
        <div class="tension-needle" id="tension-needle"></div>
      </div>
      <button type="button" class="primary" id="tension-hold" data-sound="none">Tahan untuk menaikkan ketegangan</button>
      <p class="mini-hint">Lepaskan jika terlalu tegang. Pertahankan jarum di zona ideal.</p>
    `;
    const needle = document.getElementById('tension-needle');
    const hold = document.getElementById('tension-hold');
    let tension = 0.35;
    let holding = false;
    let inZoneTime = 0;
    let last = performance.now();
    let frame = null;
    const duration = 3000;
    const elapsedStart = last;

    function setHolding(value) {
      holding = value;
    }

    const down = (event) => { event.preventDefault(); setHolding(true); };
    const up = () => setHolding(false);
    const keyDown = (event) => {
      if (event.code === 'Space' && !event.repeat) {
        event.preventDefault();
        setHolding(true);
      }
    };
    const keyUp = (event) => {
      if (event.code === 'Space') setHolding(false);
    };
    hold.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);

    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      tension = clamp(tension + (holding ? 0.55 : -0.42) * dt);
      needle.style.left = `${tension * 100}%`;
      if (tension >= 0.55 && tension <= 0.75) inZoneTime += dt * 1000;
      const elapsed = now - elapsedStart;
      feedback().textContent = tension < 0.55 ? 'Terlalu kendur.' : tension > 0.75 ? 'Terlalu tegang.' : 'Ketegangan ideal.';
      if (elapsed >= duration) {
        const ratio = inZoneTime / duration;
        const bonus = Math.round(ratio * 40);
        finish({ ...result, bonus, success: ratio >= 0.5, detail: `${Math.round(ratio * 100)}% waktu ideal` });
        return;
      }
      frame = requestAnimationFrame(loop);
    }

    frame = requestAnimationFrame(loop);
    activeCleanup = () => {
      cancelAnimationFrame(frame);
      hold.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
    };
  }

  function startThread(result) {
    const challenge = result.challenge;
    const container = body();
    if (!challenge || !container) {
      finish({ ...result, bonus: 0, success: false, detail: 'Tantangan benang tidak tersedia.' });
      return;
    }

    const choices = Array.isArray(challenge.choices) ? challenge.choices : [];
    const slots = Math.max(0, Number(challenge.slots) || 0);
    const targets = (challenge.targetColorIds ?? [])
      .map((id) => choices.find((color) => color.id === id))
      .filter(Boolean);
    let selections = [];

    container.innerHTML = `
      <p class="mini-hint"></p>
      <div class="thread-current">
        <span class="thread-chip" id="thread-current-chip" aria-hidden="true"></span>
        <span id="thread-current-label"></span>
      </div>
      <ol class="thread-targets" id="thread-targets" aria-label="Urutan warna target"></ol>
      <div class="thread-slots" id="thread-slots" aria-label="Pilihan Anda"></div>
      <div class="thread-choices" id="thread-choices" role="group" aria-label="Pilih warna benang"></div>
      <div class="thread-actions">
        <button type="button" id="thread-reset" class="quiet" data-sound="none">Ulangi pilihan</button>
        <button type="button" id="thread-check" class="primary" data-sound="none" disabled>Periksa urutan</button>
      </div>
    `;

    const hint = container.querySelector('.mini-hint');
    const targetHost = container.querySelector('#thread-targets');
    const slotHost = container.querySelector('#thread-slots');
    const choiceHost = container.querySelector('#thread-choices');
    const reset = container.querySelector('#thread-reset');
    const check = container.querySelector('#thread-check');
    const currentChip = container.querySelector('#thread-current-chip');
    const currentLabel = container.querySelector('#thread-current-label');

    if (hint) hint.textContent = getChallengePrompt(challenge);
    const currentColor = choices.find((color) => color.id === result.currentColorId);
    if (currentChip && currentColor) currentChip.style.backgroundColor = currentColor.hex;
    if (currentLabel) currentLabel.textContent = currentColor
      ? `Benang aktif: ${currentColor.label}`
      : 'Benang aktif tidak tersedia.';

    targets.forEach((color, index) => {
      const item = document.createElement('li');
      item.className = 'thread-target';
      item.setAttribute('aria-label', `Target ${index + 1}: ${color.label}`);
      const dot = document.createElement('span');
      dot.style.backgroundColor = color.hex;
      item.append(document.createTextNode(String(index + 1)), dot);
      targetHost?.appendChild(item);
    });

    choices.forEach((color) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `thread-choice${color.id === result.currentColorId ? ' is-current-thread' : ''}`;
      button.dataset.threadChoice = color.id;
      button.dataset.sound = 'none';
      button.style.backgroundColor = color.hex;
      button.setAttribute(
        'aria-label',
        `Pilih ${color.label}${color.id === result.currentColorId ? ', benang aktif' : ''}`
      );
      choiceHost?.appendChild(button);
    });

    function renderSlots() {
      if (!slotHost) return;
      slotHost.innerHTML = '';
      for (let index = 0; index < slots; index += 1) {
        const slot = document.createElement('div');
        const color = choices.find((entry) => entry.id === selections[index]);
        slot.className = 'thread-slot';
        slot.dataset.filled = String(Boolean(color));
        slot.setAttribute('aria-label', `Posisi ${index + 1}: ${color?.label ?? 'kosong'}`);
        const dot = document.createElement('span');
        dot.style.backgroundColor = color?.hex ?? 'transparent';
        slot.appendChild(dot);
        slotHost.appendChild(slot);
      }
      choiceHost?.querySelectorAll('[data-thread-choice]').forEach((button) => {
        button.disabled = selections.length >= slots;
      });
      if (check) check.disabled = selections.length !== slots || slots === 0;
    }

    function onClick(event) {
      const button = event.target.closest?.('[data-thread-choice]');
      if (!button || button.disabled || selections.length >= slots) return;
      selections.push(button.dataset.threadChoice);
      sound.play('threadSelect');
      if (feedback()) feedback().textContent = `Pilihan ${selections.length} dari ${slots} tersimpan.`;
      renderSlots();
    }

    function onReset() {
      selections = [];
      sound.play('click');
      if (feedback()) feedback().textContent = 'Pilihan dikosongkan.';
      renderSlots();
    }

    function onCheck() {
      if (selections.length !== slots) return;
      const grade = gradeThreadChallenge(challenge, selections);
      finish({ ...result, ...grade, detail: grade.feedback });
    }

    container.addEventListener('click', onClick);
    reset?.addEventListener('click', onReset);
    check?.addEventListener('click', onCheck);
    renderSlots();
    activeCleanup = () => {
      container.removeEventListener('click', onClick);
      reset?.removeEventListener('click', onReset);
      check?.removeEventListener('click', onCheck);
    };
  }

  return {
    start(id, result) {
      cleanup();
      previousFocus = document.activeElement;
      ui.showMinigame({ title: result.title, instruction: result.instruction });
      feedback().textContent = '';
      if (id === 'thread') startThread(result);
      else if (id === 'rhythm') startRhythm(result);
      else if (id === 'tension') startTension(result);
      else finish({ ...result, bonus: 0, success: false, detail: 'Minigame tidak tersedia.' });
      requestAnimationFrame(() => document.getElementById('minigame-modal')?.focus?.());
    },
    isActive() {
      return Boolean(activeCleanup);
    },
    stop() {
      cleanup();
      ui.hideMinigame();
      previousFocus?.focus?.();
      previousFocus = null;
    }
  };
}
