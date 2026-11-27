import { FABRIC, WARP_COUNT, getLevel, getThreadColors } from '../config.js';

const clothCaches = new WeakMap();

export function fabricLayout(state) {
  const targetRows = getLevel(state.levelId).targetRows;
  const rowHeight = (FABRIC.bottom - FABRIC.top) / targetRows;
  return { ...FABRIC, rowHeight, targetRows };
}

export function pendingFabricWidth(state) {
  if (state.phase === 'weft-inserted' && state.pendingWeft) return 1;
  return state.phase === 'shed-open' ? Math.max(0, Math.min(1, state.shuttleProgress || 0)) : 0;
}

function drawBand(ctx, state, texture, index, colorIndex, density, width = FABRIC.width) {
  const { rowHeight } = fabricLayout(state);
  const top = index * rowHeight;
  const colors = getThreadColors(state);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, top, width, rowHeight);
  ctx.clip();
  ctx.globalAlpha = 1;
  ctx.fillStyle = colors[colorIndex]?.hex ?? colors[0]?.hex;
  ctx.fillRect(0, top, FABRIC.width, rowHeight);
  if (texture) ctx.drawImage(texture, 0, 0, FABRIC.width, FABRIC.bottom - FABRIC.top);
  ctx.fillStyle = `rgba(34, 29, 22, ${Math.max(0, 1 - density) * 0.18})`;
  ctx.fillRect(0, top, FABRIC.width, rowHeight);
  ctx.restore();
}

function wovenCloth(ctx, state, texture) {
  let cache = clothCaches.get(ctx);
  if (!cache) {
    const canvas = ctx.canvas.ownerDocument.createElement('canvas');
    canvas.width = FABRIC.width;
    canvas.height = FABRIC.bottom - FABRIC.top;
    cache = { canvas, ctx: canvas.getContext('2d') };
    clothCaches.set(ctx, cache);
  }
  if (cache.rows !== state.rows || cache.texture !== texture || cache.levelId !== state.levelId || cache.palette !== state.threadPalette) {
    cache.ctx.clearRect(0, 0, cache.canvas.width, cache.canvas.height);
    state.rows.slice(0, getLevel(state.levelId).targetRows).forEach((row, index) => {
      drawBand(cache.ctx, state, texture, index, row.colorIndex, row.density);
    });
    cache.rows = state.rows;
    cache.texture = texture;
    cache.levelId = state.levelId;
    cache.palette = state.threadPalette;
  }
  return cache.canvas;
}

export function drawWovenCloth(ctx, state, texture, { x = 0, y = 0, width = FABRIC.width, height = FABRIC.bottom - FABRIC.top } = {}) {
  ctx.drawImage(wovenCloth(ctx, state, texture), x, y, width, height);
}

export function drawFabric(ctx, state, animation = {}, texture = null) {
  const layout = fabricLayout(state);
  const rows = state.rows.slice(0, layout.targetRows);
  const beat = Math.max(0, Math.min(1, animation.beat ?? 0));
  const wovenHeight = rows.length * layout.rowHeight;
  const pendingWidth = rows.length < layout.targetRows ? pendingFabricWidth(state) : 0;

  ctx.save();
  ctx.translate(layout.x, layout.top);
  drawWovenCloth(ctx, state, texture);
  if (pendingWidth > 0) {
    const colorIndex = state.pendingWeft?.colorIndex ?? state.selectedColorIndex;
    drawBand(ctx, state, texture, rows.length, colorIndex, 1, layout.width * pendingWidth);
  }
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(70, 48, 28, 0.28)';
  ctx.lineWidth = 1;
  for (let i = 1; i < WARP_COUNT; i += 1) {
    const lineX = layout.x + (layout.width / WARP_COUNT) * i;
    ctx.beginPath();
    ctx.moveTo(lineX, layout.top);
    ctx.lineTo(lineX, layout.top + wovenHeight);
    ctx.stroke();
  }

  ctx.strokeStyle = '#8a5f3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(layout.x, layout.top);
  ctx.lineTo(layout.x, layout.top + wovenHeight);
  ctx.moveTo(layout.x + layout.width, layout.top);
  ctx.lineTo(layout.x + layout.width, layout.top + wovenHeight);
  ctx.stroke();

  if (beat > 0.05 && rows.length > 0) {
    const pressY = layout.top + wovenHeight - beat * 3;
    ctx.globalAlpha = 0.35 * beat;
    ctx.strokeStyle = '#b23a2b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(layout.x + 8, pressY);
    ctx.lineTo(layout.x + layout.width - 8, pressY);
    ctx.stroke();
  }

  ctx.restore();
}

export const FABRIC_BOUNDS = FABRIC;
