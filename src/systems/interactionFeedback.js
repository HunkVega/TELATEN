import { MOTION, reducedMotion } from './motionSystem.js';

const SOUND_BY_ID = Object.freeze({
  'btn-map-help': 'open',
  'btn-map-encyclopedia': 'open',
  'btn-open-help': 'open',
  'btn-open-encyclopedia': 'open',
  'btn-close-help': 'close',
  'btn-close-encyclopedia': 'close',
  'btn-hint': 'focus',
  'btn-restart': 'open'
});

const CELEBRATION_SOUND = Object.freeze({
  rowComplete: 'rowComplete',
  completion: 'completion',
  quizPass: 'completion',
  threadSuccess: 'threadSuccess',
  threadMiss: 'threadMiss'
});

function interactiveHost(target) {
  return target?.closest?.('button, canvas') ?? null;
}

const RIPPLE_HOST_SELECTOR = '.primary, .quiet, .mini-control, .hint-toggle, .level-chip, .thread-choice';

function isActionHost(host) {
  if (host?.tagName !== 'BUTTON' || host.disabled) return false;
  if (host.classList.contains('island-button') || host.classList.contains('swatch')) return false;
  return host.matches(RIPPLE_HOST_SELECTOR);
}

function resolveSound(target) {
  const explicit = target?.closest?.('[data-sound]');
  if (explicit) return explicit.getAttribute('data-sound');
  const node = interactiveHost(target);
  if (!node) return 'none';
  return SOUND_BY_ID[node.id] ?? 'click';
}

export function createInteractionFeedback({ sound } = {}) {
  let started = false;
  let pressedHost = null;
  let celebrateTimer = null;
  let lastRippleAt = 0;

  function onPointerOver(event) {
    const host = interactiveHost(event.target);
    if (!host || resolveSound(event.target) === 'none') return;
    sound?.play('hover');
  }

  function onFocusIn(event) {
    const host = interactiveHost(event.target);
    if (!host || resolveSound(event.target) === 'none') return;
    sound?.play('focus');
  }

  function onPointerDown(event) {
    sound?.unlock?.();
    const host = interactiveHost(event.target);
    pressedHost = host?.tagName === 'BUTTON' ? host : null;
    pressedHost?.classList.add('is-pressed');
  }

  function onPointerUp() {
    pressedHost?.classList.remove('is-pressed');
    pressedHost = null;
  }

  function rippleFrame(host) {
    if (host?.tagName === 'CANVAS') return host.parentElement ?? host;
    return host;
  }

  function addRipple(host, event) {
    if (reducedMotion() || !host) return;
    const now = performance.now();
    if (now - lastRippleAt < 90) return;
    lastRippleAt = now;

    const frame = rippleFrame(host);
    const rect = frame.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height, 88);
    const ripple = document.createElement('span');
    ripple.className = 'feedback-ripple';
    ripple.setAttribute('aria-hidden', 'true');
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    const clientX = Number(event?.clientX);
    const clientY = Number(event?.clientY);
    const left = Number.isFinite(clientX) ? clientX - rect.left - size / 2 : rect.width / 2 - size / 2;
    const top = Number.isFinite(clientY) ? clientY - rect.top - size / 2 : rect.height / 2 - size / 2;
    ripple.style.left = `${left}px`;
    ripple.style.top = `${top}px`;
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    frame.appendChild(ripple);
    setTimeout(() => ripple.remove(), MOTION.ripple.duration + 120);
  }

  function onClick(event) {
    const host = interactiveHost(event.target);
    if (!host) return;
    const name = resolveSound(event.target);
    if (name !== 'none') sound?.play(name);
    if (isActionHost(host)) addRipple(host, event);
  }

  function start() {
    if (started) return;
    started = true;
    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('click', onClick, { passive: true });
    globalThis.addEventListener?.('pointerup', onPointerUp, { passive: true });
    globalThis.addEventListener?.('pointercancel', onPointerUp, { passive: true });
  }

  function stop() {
    if (!started) return;
    started = false;
    document.removeEventListener('pointerover', onPointerOver);
    document.removeEventListener('focusin', onFocusIn);
    document.removeEventListener('pointerdown', onPointerDown);
    document.removeEventListener('click', onClick);
    globalThis.removeEventListener?.('pointerup', onPointerUp);
    globalThis.removeEventListener?.('pointercancel', onPointerUp);
    pressedHost?.classList.remove('is-pressed');
    pressedHost = null;
    if (celebrateTimer !== null) clearTimeout(celebrateTimer);
    celebrateTimer = null;
    document.body.classList.remove('is-celebrating');
    delete document.body.dataset.celebrate;
  }

  function celebrate(type = 'completion') {
    sound?.play(CELEBRATION_SOUND[type] ?? 'click');
    document.body.dataset.celebrate = type;
    document.body.classList.add('is-celebrating');
    if (celebrateTimer !== null) clearTimeout(celebrateTimer);
    celebrateTimer = setTimeout(() => {
      document.body.classList.remove('is-celebrating');
      delete document.body.dataset.celebrate;
      celebrateTimer = null;
    }, MOTION.completion.duration + 120);
  }

  return {
    start,
    stop,
    celebrate
  };
}
