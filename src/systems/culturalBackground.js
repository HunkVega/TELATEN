const INTRO_KEY = 'gedogan-intro-seen';
const VISITED_KEY = 'gedogan-atmospheres-seen';
const INTRO_LIMIT = 1320;

const ATMOSPHERES = Object.freeze({
  map: {
    atmosphere: { opacity: 0.92, visible: true },
    distant: { opacity: 0.2, visible: true },
    midground: { opacity: 0.28, visible: true },
    threads: { opacity: 0.26, visible: true },
    vignette: { opacity: 0.55, visible: true }
  },
  island: {
    atmosphere: { opacity: 0.88, visible: true },
    distant: { opacity: 0.16, visible: true },
    midground: { opacity: 0.22, visible: true },
    threads: { opacity: 0.2, visible: true },
    vignette: { opacity: 0.45, visible: true }
  },
  weave: {
    atmosphere: { opacity: 0.8, visible: true },
    distant: { opacity: 0.1, visible: true },
    midground: { opacity: 0.12, visible: true },
    threads: { opacity: 0.12, visible: true },
    vignette: { opacity: 0.5, visible: true }
  },
  result: {
    atmosphere: { opacity: 0.86, visible: true },
    distant: { opacity: 0.12, visible: true },
    midground: { opacity: 0.16, visible: true },
    threads: { opacity: 0.16, visible: true },
    vignette: { opacity: 0.48, visible: true }
  },
  reading: {
    atmosphere: { opacity: 0.9, visible: true },
    distant: { opacity: 0, visible: false },
    midground: { opacity: 0, visible: false },
    threads: { opacity: 0.08, visible: true },
    vignette: { opacity: 0.35, visible: true }
  }
});

const LAYER_CONFIGS = Object.freeze([
  {
    id: 'atmosphere',
    selector: '.culture-layer.atmosphere',
    x: 0, y: 0, scale: 1,
    parallax: { x: 3, y: 2 },
    drift: { x: 0, y: 0 },
    speed: 0.16, phase: 0.2, blur: 0
  },
  {
    id: 'distant',
    selector: '.culture-layer.distant',
    x: 0, y: 0, scale: 1,
    parallax: { x: 5, y: 4 },
    drift: { x: 0, y: 0 },
    speed: 0.2, phase: 1.4, blur: 4
  },
  {
    id: 'midground',
    selector: '.culture-layer.midground',
    x: 0, y: 0, scale: 1,
    parallax: { x: 4, y: 3 },
    drift: { x: 0, y: 0 },
    speed: 0.18, phase: 2.7, blur: 2
  },
  {
    id: 'threads',
    selector: '.culture-layer.threads',
    x: 0, y: 0, scale: 1,
    parallax: { x: 6, y: 3 },
    drift: { x: 0, y: 0 },
    speed: 0.16, phase: 3.9, blur: 0
  },
  {
    id: 'vignette',
    selector: '.culture-layer.vignette',
    x: 0, y: 0, scale: 1,
    parallax: { x: 2, y: 2 },
    drift: { x: 0, y: 0 },
    speed: 0.12, phase: 5.1, blur: 0
  }
]);

function readSession(key, fallback) {
  try {
    const value = globalThis.sessionStorage?.getItem(key);
    return value === null || value === undefined ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

function writeSession(key, value) {
  try {
    globalThis.sessionStorage?.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

function clamp01(value) {
  return Math.max(0, Math.min(1, Number(value) || 0));
}

function transformFor(config, pointer, scroll, seconds) {
  const driftX = Math.sin(seconds * config.speed + config.phase) * config.drift.x;
  const driftY = Math.cos(seconds * config.speed * 0.8 + config.phase) * config.drift.y;
  const x = config.x + pointer.x * config.parallax.x + driftX;
  const y = config.y + pointer.y * config.parallax.y + scroll * config.parallax.y * 0.6 + driftY;
  return `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${config.scale})`;
}

export function createCulturalBackground({ reducedMotionQuery } = {}) {
  const backdrop = document.getElementById('cultural-backdrop');
  const intro = document.getElementById('culture-intro');
  const motionQuery = reducedMotionQuery ?? globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const mobileQuery = globalThis.matchMedia?.('(max-width: 699px)');

  const layers = LAYER_CONFIGS.map((config) => ({
    ...config,
    element: backdrop?.querySelector(config.selector) ?? null
  })).filter((config) => config.element);

  const storedVisited = readSession(VISITED_KEY, []);
  const visited = new Set(Array.isArray(storedVisited) ? storedVisited.filter((name) => ATMOSPHERES[name]) : []);

  let atmosphere = 'map';
  let introComplete = false;
  let started = false;
  let frameId = null;
  let headerFrameId = null;
  let introTimer = null;
  let lastFrame = 0;
  let skipPointer = null;
  let skipKey = null;
  const pointer = { x: 0, y: 0 };
  const pointerTarget = { x: 0, y: 0 };
  let scroll = 0;
  let scrollTarget = 0;

  function isReduced() {
    return Boolean(motionQuery?.matches);
  }

  function isHidden() {
    return Boolean(document.hidden);
  }

  function isMobile() {
    return Boolean(mobileQuery?.matches || (globalThis.innerWidth ?? 0) < 700);
  }

  function writeStaticTransforms() {
    layers.forEach((config) => {
      config.element.style.transform = transformFor(config, { x: 0, y: 0 }, 0, 0);
    });
  }

  function applyAtmosphere() {
    const profile = ATMOSPHERES[atmosphere] ?? ATMOSPHERES.map;
    backdrop?.setAttribute('data-atmosphere', atmosphere);
    layers.forEach((config) => {
      const setting = profile[config.id] ?? { opacity: 1, visible: true };
      const opacity = setting.visible ? setting.opacity : 0;
      config.element.style.opacity = String(opacity);
      config.element.dataset.visible = String(setting.visible);
    });
  }

  function applyMobileComposition() {
    backdrop?.setAttribute('data-mobile', String(isMobile()));
  }

  function updateHeaderFade() {
    headerFrameId = null;
    const value = Math.min(0.62, clamp01(scrollTarget) * 0.52);
    document.documentElement.style.setProperty('--scroll-fade', value.toFixed(3));
  }

  function scheduleHeaderFade() {
    if (isReduced()) {
      updateHeaderFade();
      return;
    }
    if (headerFrameId === null) headerFrameId = requestAnimationFrame(updateHeaderFade);
  }

  function renderFrame(now) {
    frameId = null;
    if (!started || !introComplete || isHidden() || isReduced()) return;

    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    const easing = 1 - Math.pow(0.001, dt);
    pointer.x += (pointerTarget.x - pointer.x) * easing;
    pointer.y += (pointerTarget.y - pointer.y) * easing;
    scroll += (scrollTarget - scroll) * easing;

    const seconds = now / 1000;
    layers.forEach((config) => {
      config.element.style.transform = transformFor(config, pointer, scroll, seconds);
    });

    if (Math.abs(pointerTarget.x - pointer.x) > 0.001 || Math.abs(pointerTarget.y - pointer.y) > 0.001 || Math.abs(scrollTarget - scroll) > 0.001) {
      frameId = requestAnimationFrame(renderFrame);
    }
  }

  function maybeResume() {
    if (!started || !introComplete || isHidden() || isReduced() || frameId !== null) return;
    lastFrame = performance.now();
    frameId = requestAnimationFrame(renderFrame);
  }

  function pauseFrame() {
    if (frameId !== null) cancelAnimationFrame(frameId);
    frameId = null;
  }

  function completeIntro() {
    if (introComplete) return;
    introComplete = true;
    if (introTimer !== null) clearTimeout(introTimer);
    introTimer = null;
    if (skipPointer) globalThis.removeEventListener?.('pointerdown', skipPointer);
    if (skipKey) globalThis.removeEventListener?.('keydown', skipKey);
    skipPointer = null;
    skipKey = null;
    intro?.classList.remove('is-playing');
    intro?.classList.add('is-complete');
    document.body.classList.remove('is-intro');
    document.body.classList.add('culture-ready');
    writeSession(INTRO_KEY, true);
    writeStaticTransforms();
    maybeResume();
  }

  function beginIntro() {
    introComplete = false;
    intro?.classList.add('is-playing');
    intro?.classList.remove('is-complete');
    document.body.classList.add('is-intro');
    document.body.classList.remove('culture-ready');

    skipPointer = () => completeIntro();
    skipKey = (event) => {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ' || event.key === 'Tab') completeIntro();
    };
    globalThis.addEventListener?.('pointerdown', skipPointer, { passive: true });
    globalThis.addEventListener?.('keydown', skipKey, { passive: true });
    introTimer = setTimeout(completeIntro, INTRO_LIMIT);
  }

  function onPointerMove(event) {
    if (atmosphere === 'weave') return;
    pointerTarget.x = (event.clientX / Math.max(1, globalThis.innerWidth || 1)) * 2 - 1;
    pointerTarget.y = (event.clientY / Math.max(1, globalThis.innerHeight || 1)) * 2 - 1;
    maybeResume();
  }

  function onScroll() {
    const max = Math.max(1, document.documentElement.scrollHeight - (globalThis.innerHeight || 1));
    scrollTarget = clamp01((globalThis.scrollY || 0) / max);
    scheduleHeaderFade();
    maybeResume();
  }

  function onVisibility() {
    if (isHidden()) pauseFrame();
    else maybeResume();
  }

  function onMotionChange() {
    if (isReduced()) {
      pauseFrame();
      completeIntro();
      writeStaticTransforms();
      updateHeaderFade();
    } else {
      maybeResume();
    }
  }

  function onMobileChange() {
    applyMobileComposition();
  }

  function attach() {
    globalThis.addEventListener?.('pointermove', onPointerMove, { passive: true });
    globalThis.addEventListener?.('scroll', onScroll, { passive: true });
    document.addEventListener?.('visibilitychange', onVisibility);
    motionQuery?.addEventListener?.('change', onMotionChange);
    mobileQuery?.addEventListener?.('change', onMobileChange);
  }

  function detach() {
    globalThis.removeEventListener?.('pointermove', onPointerMove);
    globalThis.removeEventListener?.('scroll', onScroll);
    document.removeEventListener?.('visibilitychange', onVisibility);
    motionQuery?.removeEventListener?.('change', onMotionChange);
    mobileQuery?.removeEventListener?.('change', onMobileChange);
    if (skipPointer) globalThis.removeEventListener?.('pointerdown', skipPointer);
    if (skipKey) globalThis.removeEventListener?.('keydown', skipKey);
    skipPointer = null;
    skipKey = null;
  }

  function setAtmosphere(name) {
    atmosphere = ATMOSPHERES[name] ? name : 'map';
    visited.add(atmosphere);
    writeSession(VISITED_KEY, Array.from(visited));
    applyAtmosphere();
    if (atmosphere === 'weave') {
      pauseFrame();
      pointer.x = pointerTarget.x = 0;
      pointer.y = pointerTarget.y = 0;
      scroll = scrollTarget;
      writeStaticTransforms();
    }
    if (!introComplete || isReduced() || !started) writeStaticTransforms();
  }

  function start() {
    if (started) return;
    started = true;
    layers.forEach((config) => {
      if (config.blur > 0) config.element.style.filter = `blur(${config.blur}px)`;
    });
    applyMobileComposition();
    applyAtmosphere();
    writeStaticTransforms();
    updateHeaderFade();
    attach();

    if (readSession(INTRO_KEY, false) === true || isReduced()) completeIntro();
    else beginIntro();

    maybeResume();
  }

  function stop() {
    started = false;
    detach();
    pauseFrame();
    if (headerFrameId !== null) cancelAnimationFrame(headerFrameId);
    headerFrameId = null;
    if (introTimer !== null) clearTimeout(introTimer);
    introTimer = null;
  }

  function getState() {
    return {
      atmosphere,
      introComplete,
      running: frameId !== null,
      reducedMotion: isReduced(),
      visited: Array.from(visited)
    };
  }

  return {
    start,
    stop,
    setAtmosphere,
    setIntroComplete: completeIntro,
    getState
  };
}
