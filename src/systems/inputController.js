import { CANVAS_HEIGHT, CANVAS_WIDTH, TOOL_ZONES } from '../config.js';

export function createInputController({ canvas, handlers, isBlocked = () => false }) {
  let dragging = null;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT
    };
  }

  function clamp01(value) {
    return Math.max(0, Math.min(1, value));
  }

  function inZone(point, zone) {
    return point.x >= zone.x1 && point.x <= zone.x2 && point.y >= zone.y1 && point.y <= zone.y2;
  }

  function progressFor(tool, point) {
    const zone = TOOL_ZONES[tool];
    if (tool === 'shuttle') return clamp01((point.x - zone.start) / (zone.end - zone.start));
    return clamp01((point.y - zone.start) / (zone.end - zone.start));
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (isBlocked()) return;
    const tool = handlers.getActiveTool();
    if (!tool || !handlers.canDragTool(tool)) return;
    const point = toLogical(event);
    if (!inZone(point, TOOL_ZONES[tool])) return;
    dragging = tool;
    canvas.setPointerCapture?.(event.pointerId);
    handlers.onToolProgress(tool, progressFor(tool, point));
    event.preventDefault();
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!dragging || isBlocked()) return;
    if (!handlers.canDragTool(dragging)) {
      dragging = null;
      return;
    }
    handlers.onToolProgress(dragging, progressFor(dragging, toLogical(event)));
    event.preventDefault();
  });

  function finishDrag(event) {
    if (!dragging) return;
    const tool = dragging;
    dragging = null;
    handlers.onToolRelease(tool, progressFor(tool, toLogical(event)));
  }

  canvas.addEventListener('pointerup', finishDrag);
  function cancelDrag() {
    const tool = dragging;
    dragging = null;
    if (tool) handlers.onToolCancel?.(tool);
  }

  canvas.addEventListener('pointercancel', cancelDrag);
  canvas.addEventListener('lostpointercapture', cancelDrag);

  window.addEventListener('keydown', (event) => {
    if (isBlocked() || event.repeat) return;
    const target = event.target;
    if (globalThis.Element && target instanceof Element && target.closest('button, input, select, textarea, [contenteditable="true"]')) return;
    if (event.code === 'Space' || event.code === 'Enter') {
      event.preventDefault();
      handlers.onPrimary();
    }
    if (event.code === 'KeyR') handlers.onRestart();
  });

  return {
    isDragging() {
      return Boolean(dragging);
    },
    cancelDrag() {
      cancelDrag();
    }
  };
}
