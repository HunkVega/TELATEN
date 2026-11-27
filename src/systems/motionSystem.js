const PROFILES = {
  introAtmosphere: { duration: 260, easing: 'ease-out' },
  threadEnter: { duration: 520, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
  fabricReveal: { duration: 420, easing: 'ease-out' },
  hover: { duration: 120, easing: 'ease-out' },
  ripple: { duration: 420, easing: 'ease-out' },
  completion: { duration: 320, easing: 'ease-out' },
  parallax: { duration: 0, easing: 'linear' }
};

export const MOTION = Object.freeze(PROFILES);

export function reducedMotion() {
  return Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
}

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

function transformFor(values) {
  const x = Number(values.x) || 0;
  const y = Number(values.y) || 0;
  const scale = Number(values.scale ?? 1);
  const rotate = Number(values.rotate) || 0;
  return `translate3d(${x}px, ${y}px, 0) scale(${scale}) rotate(${rotate}deg)`;
}

export function writeLayer(element, values = {}) {
  if (!element?.style) return;
  element.style.transform = transformFor(values);
  if (values.opacity !== undefined) {
    element.style.opacity = String(clamp01(Number(values.opacity) || 0));
  }
}

export function animateLayer(element, values = {}) {
  if (!element?.style) return null;

  const profile = typeof values.preset === 'string' ? MOTION[values.preset] : null;
  const duration = Number(values.duration ?? profile?.duration ?? MOTION.hover.duration);
  const easing = values.easing ?? profile?.easing ?? MOTION.hover.easing;
  const targetTransform = transformFor(values);
  const hasOpacity = values.opacity !== undefined;
  const targetOpacity = hasOpacity ? clamp01(Number(values.opacity) || 0) : 1;

  const computed = globalThis.getComputedStyle?.(element);
  const fromTransform = computed?.transform && computed.transform !== 'none'
    ? computed.transform
    : 'none';
  const fromOpacity = hasOpacity && computed ? clamp01(Number(computed.opacity) || 0) : 1;

  writeLayer(element, values);

  if (reducedMotion() || duration <= 0 || typeof element.animate !== 'function') {
    return null;
  }

  const animation = element.animate(
    [
      { transform: fromTransform, opacity: fromOpacity },
      { transform: targetTransform, opacity: targetOpacity }
    ],
    {
      duration,
      easing,
      delay: Number(values.delay) || 0,
      fill: 'both'
    }
  );

  animation.addEventListener?.('finish', () => animation.cancel(), { once: true });
  return animation;
}
