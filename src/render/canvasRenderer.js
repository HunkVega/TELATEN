import { CANVAS_HEIGHT, CANVAS_WIDTH, TOOL_ZONES, WARP_COUNT, getThreadColors } from '../config.js';
import { getActiveTool, getInstruction } from '../systems/weavingMechanics.js';
import { drawFabric, drawWovenCloth } from './fabricRenderer.js';

const RESULT_WIDTH = 1280;
const RESULT_HEIGHT = 360;
let staticScene = null;

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawBackground(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  gradient.addColorStop(0, '#EAFBF2');
  gradient.addColorStop(1, '#BEE6D5');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.save();
  ctx.globalAlpha = 0.13;
  ctx.strokeStyle = '#0B5149';
  ctx.lineWidth = 1;
  for (let x = 20; x < CANVAS_WIDTH; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x - 28, CANVAS_HEIGHT);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWood(ctx, x, y, width, height, angle = 0) {
  ctx.save();
  ctx.translate(x + width / 2, y + height / 2);
  ctx.rotate(angle);

  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#133D38';
  roundedRect(ctx, -width / 2 + 4, -height / 2 + 9, width, height, 8);
  ctx.fill();
  ctx.globalAlpha = 1;

  const grain = ctx.createLinearGradient(0, -height / 2, 0, height / 2);
  grain.addColorStop(0, '#9B6B43');
  grain.addColorStop(0.45, '#7D5333');
  grain.addColorStop(1, '#5D3A24');
  ctx.fillStyle = grain;
  roundedRect(ctx, -width / 2, -height / 2, width, height, 8);
  ctx.fill();
  ctx.strokeStyle = '#3F2617';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 226, 180, 0.3)';
  ctx.lineWidth = 1.5;
  for (let i = -height / 2 + 12; i < height / 2 - 4; i += 16) {
    ctx.beginPath();
    ctx.moveTo(-width / 2 + 7, i);
    ctx.lineTo(width / 2 - 7, i + 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFrame(ctx) {
  drawWood(ctx, 128, 96, 58, 520);
  drawWood(ctx, 1094, 96, 58, 520);
  drawWood(ctx, 150, 108, 980, 42);
  drawWood(ctx, 150, 592, 980, 36);

  ctx.fillStyle = '#5c3a22';
  ctx.beginPath();
  ctx.ellipse(158, 648, 92, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(1120, 648, 92, 18, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawGuide(ctx, tool, hint, now = 0, reducedMotion = false) {
  ctx.save();
  ctx.globalAlpha = hint ? 0.72 : 0.35;
  ctx.setLineDash([12, 8]);
  ctx.strokeStyle = '#0B5149';
  ctx.lineWidth = hint ? 4 : 3;
  if (tool === 'opener') {
    const zone = TOOL_ZONES.opener;
    ctx.beginPath();
    ctx.moveTo(zone.x1 + 20, zone.end);
    ctx.lineTo(zone.x2 - 10, zone.end);
    ctx.stroke();
  } else if (tool === 'shuttle') {
    const zone = TOOL_ZONES.shuttle;
    ctx.beginPath();
    ctx.moveTo(zone.start, zone.centerY);
    ctx.lineTo(zone.end, zone.centerY);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(zone.end, zone.centerY, zone.radius, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    const zone = TOOL_ZONES.pusher;
    ctx.beginPath();
    ctx.moveTo(zone.x1 - 10, zone.end);
    ctx.lineTo(zone.x2 + 10, zone.end);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

function drawWarp(ctx, animation) {
  const centerY = TOOL_ZONES.shuttle.centerY;
  const separation = 46 * animation.shed;
  ctx.lineWidth = 2.4;
  for (let i = 0; i < WARP_COUNT; i += 1) {
    const y = centerY + (i % 2 === 0 ? -separation : separation);
    ctx.strokeStyle = i % 3 === 0 ? '#b98a54' : '#edcf9e';
    ctx.beginPath();
    ctx.moveTo(200, y);
    ctx.lineTo(1080, y);
    ctx.stroke();
  }
}

function setToolStyle(ctx, active) {
  ctx.globalAlpha = active ? 1 : 0.42;
  ctx.lineWidth = active ? 6 : 2;
  return active ? '#C43B30' : '#6b4428';
}

function drawOpener(ctx, animation, active) {
  ctx.save();
  const zone = TOOL_ZONES.opener;
  const y = zone.start + (zone.end - zone.start) * animation.opener;
  const stroke = setToolStyle(ctx, active);
  const barX = zone.x1 + 40;
  const barWidth = zone.x2 - zone.x1 - 80;

  drawWood(ctx, barX, y, barWidth, 48);

  ctx.fillStyle = '#8a5934';
  ctx.strokeStyle = stroke;
  ctx.lineWidth = active ? 6 : 2;
  [barX + 16, barX + barWidth - 16].forEach((cx) => {
    ctx.beginPath();
    ctx.arc(cx, y + 24, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  ctx.fillStyle = '#F6C85F';
  ctx.beginPath();
  ctx.moveTo(640, y + 12);
  ctx.lineTo(658, y + 44);
  ctx.lineTo(622, y + 44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawShuttle(ctx, state, animation, active) {
  ctx.save();
  const zone = TOOL_ZONES.shuttle;
  const colors = getThreadColors(state);
  const colorIndex = state.pendingWeft?.colorIndex ?? state.selectedColorIndex;
  const color = colors[colorIndex]?.hex ?? colors[0]?.hex;
  const x = zone.start + (zone.end - zone.start) * animation.shuttle;
  const y = zone.centerY;
  const stroke = setToolStyle(ctx, active);

  ctx.strokeStyle = color;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(zone.start, y);
  ctx.lineTo(x, y);
  ctx.stroke();

  if (active && animation.shuttle > 0.04) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#F6C85F';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(Math.max(zone.start, x - 170), y);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = '#6d4528';
  roundedRect(ctx, x - 72, y - 34, 144, 68, 17);
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = active ? 6 : 2;
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3c2415';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#F5FFF8';
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPusher(ctx, animation, active) {
  ctx.save();
  const zone = TOOL_ZONES.pusher;
  const y = zone.start + (zone.end - zone.start) * animation.pusher;
  const stroke = setToolStyle(ctx, active);
  const x = zone.x1 + 10;

  ctx.fillStyle = '#7a4f2e';
  roundedRect(ctx, x + 76, y - 26, 48, 26, 7);
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = active ? 6 : 2;
  ctx.stroke();

  ctx.fillStyle = '#835735';
  roundedRect(ctx, x, y, 200, 132, 9);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 225, 175, 0.32)';
  ctx.lineWidth = 2;
  for (let i = y + 18; i < y + 122; i += 18) {
    ctx.beginPath();
    ctx.moveTo(x + 14, i);
    ctx.lineTo(x + 186, i + 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHint(ctx, state, tool) {
  ctx.save();
  ctx.font = '800 20px "Segoe UI", sans-serif';
  ctx.fillStyle = 'rgba(245, 255, 248, 0.98)';
  roundedRect(ctx, 40, 22, 470, 52, 14);
  ctx.fill();
  ctx.strokeStyle = '#0B5149';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#133D38';
  ctx.fillText(getInstruction(state), 60, 56);

  ctx.font = '800 16px "Segoe UI", sans-serif';
  ctx.fillStyle = '#C43B30';
  const text = tool === 'opener' ? 'Tarik kayu ke garis bawah.' : tool === 'shuttle' ? 'Seret benang sampai ujung kanan.' : 'Tekan papan ke garis bawah.';
  ctx.fillText(text, 60, 98);

  ctx.font = '14px "Segoe UI", sans-serif';
  ctx.fillStyle = '#365A53';
  ctx.fillText('Tombol ? menyalakan petunjuk panjang kapan saja.', 40, 694);
  ctx.restore();
}

function drawToolCue(ctx, tool, animation, hint, now = 0, reducedMotion = false) {
  const zone = TOOL_ZONES[tool];
  let x;
  let y;
  let text;

  if (tool === 'opener') {
    const barY = zone.start + (zone.end - zone.start) * animation.opener;
    x = zone.x1 + 50;
    y = barY - 64;
    text = 'Tarik kayu ke garis bawah';
  } else if (tool === 'shuttle') {
    const shuttleX = zone.start + (zone.end - zone.start) * animation.shuttle;
    x = Math.min(zone.end - 230, Math.max(zone.start + 50, shuttleX + 92));
    y = zone.centerY - 76;
    text = 'Seret benang sampai ujung kanan';
  } else {
    const pusherY = zone.start + (zone.end - zone.start) * animation.pusher;
    x = zone.x1 - 6;
    y = pusherY - 60;
    text = 'Tekan papan ke garis bawah';
  }

  ctx.save();
  ctx.font = '800 17px "Segoe UI", sans-serif';
  const width = Math.ceil(ctx.measureText(text).width) + 28;
  ctx.globalAlpha = hint ? 1 : 0.92;
  ctx.fillStyle = '#133D38';
  roundedRect(ctx, x, y, width, 38, 12);
  ctx.fill();
  ctx.fillStyle = '#F5FFF8';
  ctx.fillText(text, x + 14, y + 25);
  ctx.restore();
}

function gesturePath(tool) {
  const zone = TOOL_ZONES[tool];
  if (tool === 'shuttle') return { x1: zone.start + 10, y: zone.centerY - 46, x2: zone.end - 10, y2: zone.centerY - 46 };
  if (tool === 'opener') return { x1: zone.x1 + 118, y: zone.start + 24, x2: zone.x1 + 118, y2: zone.end + 24 };
  return { x1: zone.x1 + 112, y: zone.start + 8, x2: zone.x1 + 112, y2: zone.end + 8 };
}

function drawGestureMarker(ctx, tool, now, reducedMotion, gestureStart = 0) {
  const elapsed = Math.max(0, now - gestureStart);
  if (elapsed > 3000) return;
  const path = gesturePath(tool);
  ctx.save();
  ctx.strokeStyle = '#C43B30';
  ctx.fillStyle = '#F5FFF8';
  ctx.lineWidth = 5;
  ctx.setLineDash([10, 8]);
  ctx.globalAlpha = 0.58;
  ctx.beginPath();
  ctx.moveTo(path.x1, path.y);
  ctx.lineTo(path.x2, path.y2);
  ctx.stroke();
  ctx.setLineDash([]);

  let progress = 1;
  if (!reducedMotion) {
    if (elapsed < 900) progress = elapsed / 900;
    else if (elapsed < 1500) progress = 1;
    else if (elapsed < 2400) progress = (elapsed - 1500) / 900;
    else if (elapsed < 3000) progress = 1;
    else progress = null;
  }
  if (progress !== null) {
    const eased = progress * progress * (3 - 2 * progress);
    const cx = path.x1 + (path.x2 - path.x1) * eased;
    const cy = path.y + (path.y2 - path.y) * eased;
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy - 4);
    ctx.lineTo(cx + 6, cy + 4);
    ctx.lineTo(cx - 5, cy + 11);
    ctx.stroke();
  }
  ctx.restore();
}

export function renderScene(ctx, state, animation, options = {}) {
  const active = getActiveTool(state);
  const hint = Boolean(options.hint);
  const now = options.now ?? 0;
  const reducedMotion = Boolean(options.reducedMotion);
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (!staticScene) {
    staticScene = ctx.canvas.ownerDocument.createElement('canvas');
    staticScene.width = CANVAS_WIDTH;
    staticScene.height = CANVAS_HEIGHT;
    const backgroundCtx = staticScene.getContext('2d');
    drawBackground(backgroundCtx);
    drawFrame(backgroundCtx);
  }
  ctx.drawImage(staticScene, 0, 0);
  drawGuide(ctx, active, hint, now, reducedMotion);
  drawOpener(ctx, animation, active === 'opener');
  drawFabric(ctx, state, animation, options.fabricTexture ?? null);
  drawWarp(ctx, animation);
  drawShuttle(ctx, state, animation, active === 'shuttle');
  drawPusher(ctx, animation, active === 'pusher');
  if (options.showGesture) drawGestureMarker(ctx, active, now, reducedMotion, options.gestureStart ?? 0);
  drawToolCue(ctx, active, animation, hint, now, reducedMotion);
  if (hint) drawHint(ctx, state, active);
}

export function renderResultFabric(ctx, state, options = {}) {
  const now = options.now ?? 0;
  const reducedMotion = Boolean(options.reducedMotion);
  const rows = state.rows ?? [];
  ctx.clearRect(0, 0, RESULT_WIDTH, RESULT_HEIGHT);

  ctx.fillStyle = '#D8F5E5';
  ctx.fillRect(0, 0, RESULT_WIDTH, RESULT_HEIGHT);

  ctx.save();
  ctx.strokeStyle = 'rgba(11, 81, 73, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 60; x < RESULT_WIDTH; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 30);
    ctx.lineTo(x, RESULT_HEIGHT - 30);
    ctx.stroke();
  }
  ctx.restore();

  const frameX = 90;
  const frameY = 34;
  const frameW = RESULT_WIDTH - 180;
  const frameH = RESULT_HEIGHT - 68;
  const reveal = reducedMotion ? 1 : Math.min(1, Math.max(0, now / 320));

  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#0B5149';
  roundedRect(ctx, frameX + 6, frameY + 12, frameW, frameH, 18);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#F5FFF8';
  roundedRect(ctx, frameX, frameY, frameW, frameH, 18);
  ctx.fill();
  ctx.strokeStyle = '#0B5149';
  ctx.lineWidth = 5;
  ctx.stroke();

  const rowCount = Math.max(1, rows.length);
  const rowH = (frameH - 28) / rowCount;
  const clothW = frameW - 36;
  const clothX = frameX + 18;
  const clothTop = frameY + 14;
  const lift = reducedMotion ? 0 : (1 - reveal) * 24;

  ctx.save();
  ctx.beginPath();
  roundedRect(ctx, clothX, clothTop + lift, clothW, rows.length * rowH, 10);
  ctx.clip();
  drawWovenCloth(ctx, state, options.fabricTexture ?? null, {
    x: clothX, y: clothTop + lift, width: clothW, height: frameH - 28
  });
  ctx.restore();

  ctx.globalAlpha = 0.16;
  ctx.strokeStyle = '#133D38';
  ctx.lineWidth = 1;
  for (let x = clothX + 16; x < clothX + clothW; x += 18) {
    ctx.beginPath();
    ctx.moveTo(x, clothTop);
    ctx.lineTo(x, clothTop + rows.length * rowH);
    ctx.stroke();
  }
  ctx.restore();
}
