// HUD: score at the top, lives in the corner, pond number, combo badge, title and game-over screens.

import { FIELD, PALETTE } from './config.js';

function shadowText(ctx, text, x, y, size, color, align = 'center') {
  ctx.font = `bold ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.lineWidth = Math.max(4, size / 7);
  ctx.strokeStyle = PALETTE.hudShadow;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function drawScoreTop(ctx, score) {
  shadowText(ctx, `SCORE ${score}`, FIELD.width / 2, 58, 46, PALETTE.hudText);
}

export function drawLivesCorner(ctx, lives) {
  for (let i = 0; i < lives; i += 1) {
    const x = 52 + i * 52;
    const y = 44;
    ctx.fillStyle = PALETTE.frogBody;
    ctx.beginPath();
    ctx.arc(x, y, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x - 7, y - 12, 6, 0, Math.PI * 2);
    ctx.arc(x + 7, y - 12, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#12222b';
    ctx.beginPath();
    ctx.arc(x - 7, y - 12, 3, 0, Math.PI * 2);
    ctx.arc(x + 7, y - 12, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (lives > 0) shadowText(ctx, 'LIVES', 52, 92, 20, 'rgba(255,255,255,0.85)', 'left');
}

export function drawPondBadge(ctx, pond) {
  shadowText(ctx, `POND ${pond}`, FIELD.width - 40, 58, 40, PALETTE.sunsetSoft, 'right');
}

export function drawComboBadge(ctx, combo, comboFraction) {
  if (combo < 2) return;
  shadowText(ctx, `COMBO ×${combo}`, FIELD.width / 2, 104, 34, PALETTE.combo);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(FIELD.width / 2 - 90, 114, 180, 8);
  ctx.fillStyle = PALETTE.combo;
  ctx.fillRect(FIELD.width / 2 - 90, 114, 180 * Math.max(0, Math.min(1, comboFraction)), 8);
}

export function drawBossProgress(ctx, caught, needed) {
  shadowText(ctx, `DRIVE OFF THE HERON: ${caught}/${needed}`, FIELD.width / 2, 148, 26, '#ff8a80');
}

export function drawWaveBanner(ctx, pond, alpha) {
  ctx.globalAlpha = alpha;
  shadowText(ctx, pond % 5 === 0 ? `POND ${pond} — THE HERON COMES` : `POND ${pond}`, FIELD.width / 2, 330, 56, PALETTE.sunsetSoft);
  ctx.globalAlpha = 1;
}

export function drawDeathReason(ctx, reason, alpha) {
  ctx.globalAlpha = alpha;
  shadowText(ctx, reason, FIELD.width / 2, 300, 52, PALETTE.danger);
  ctx.globalAlpha = 1;
}

export function drawTitleScreen(ctx, best, time) {
  ctx.fillStyle = 'rgba(4, 24, 32, 0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  const pulse = 1 + Math.sin(time * 2.4) * 0.015;
  ctx.save();
  ctx.translate(FIELD.width / 2, 190);
  ctx.scale(pulse, pulse);
  const logo = ctx.createLinearGradient(-330, 0, 330, 0);
  logo.addColorStop(0, '#7dff6a');
  logo.addColorStop(0.55, '#ffe66d');
  logo.addColorStop(1, '#ff9e5e');
  ctx.font = '900 104px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 14;
  ctx.strokeStyle = 'rgba(2, 20, 26, 0.9)';
  ctx.strokeText('SNATCHPOND', 0, 0);
  ctx.fillStyle = logo;
  ctx.fillText('SNATCHPOND', 0, 0);
  ctx.restore();

  shadowText(ctx, 'Snatch prey with your tongue — farther prey pays more!', FIELD.width / 2, 252, 30, '#ffffff');
  shadowText(ctx, 'MOUSE aim · CLICK or SPACE snatch · chain catches for COMBO ×5', FIELD.width / 2, 296, 24, 'rgba(255,255,255,0.9)');
  shadowText(ctx, 'Never snatch a wasp. Dodge the heron. R restarts instantly.', FIELD.width / 2, 330, 24, 'rgba(255,255,255,0.9)');

  const blink = 0.55 + 0.45 * Math.sin(time * 4);
  ctx.globalAlpha = blink;
  shadowText(ctx, 'CLICK OR SPACE TO PLAY', FIELD.width / 2, 420, 38, PALETTE.combo);
  ctx.globalAlpha = 1;

  if (best > 0) shadowText(ctx, `BEST ${best}`, FIELD.width / 2, 470, 26, PALETTE.sunsetSoft);
}

export function drawGameOver(ctx, score, best, pondsCleared, reason) {
  ctx.fillStyle = 'rgba(4, 18, 26, 0.66)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  shadowText(ctx, 'THE POND GOES QUIET', FIELD.width / 2, 180, 64, '#ffffff');
  if (reason) shadowText(ctx, reason, FIELD.width / 2, 230, 30, PALETTE.danger);
  shadowText(ctx, 'FINAL SCORE', FIELD.width / 2, 305, 30, 'rgba(255,255,255,0.85)');
  shadowText(ctx, `${score}`, FIELD.width / 2, 390, 96, PALETTE.combo);
  shadowText(ctx, `BEST ${best} · PONDS CLEARED ${pondsCleared}`, FIELD.width / 2, 448, 28, PALETTE.sunsetSoft);
  shadowText(ctx, 'R — INSTANT RESTART', FIELD.width / 2, 518, 34, '#ffffff');
  shadowText(ctx, 'CLICK or SPACE also restarts', FIELD.width / 2, 552, 22, 'rgba(255,255,255,0.75)');
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(4, 18, 26, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  shadowText(ctx, 'PAUSED', FIELD.width / 2, 360, 60, '#ffffff');
  shadowText(ctx, 'P to resume · R to restart', FIELD.width / 2, 410, 26, 'rgba(255,255,255,0.85)');
}
