export function createAnimationState() {
  return { shed: 0, opener: 0, shuttle: 0, pusher: 0, beat: 0 };
}

function approach(current, target, speed, dt) {
  if (current < target) return Math.min(target, current + speed * dt);
  if (current > target) return Math.max(target, current - speed * dt);
  return current;
}

export function tickAnimations(animation, state, dt, manual = {}) {
  const targetOpener = manual.opener ?? (state.shedOpen ? 1 : 0);
  const targetShuttle = manual.shuttle ?? (state.phase === 'weft-inserted' ? 1 : 0);
  const targetPusher = manual.pusher ?? 0;

  return {
    shed: approach(animation.shed, targetOpener, 2.4, dt),
    opener: approach(animation.opener, targetOpener, manual.opener != null ? 14 : 3, dt),
    shuttle: approach(animation.shuttle, targetShuttle, manual.shuttle != null ? 14 : 2.2, dt),
    pusher: approach(animation.pusher, targetPusher, manual.pusher != null ? 14 : 3, dt),
    beat: approach(animation.beat, 0, 3.2, dt)
  };
}

export function pulseBeat(animation) {
  return { ...animation, beat: 1 };
}
