// Render: the dusk pond scene, the frog, prey sprites, tongue and heron — all vector-drawn, no images.

import { FIELD, FROG, PALETTE } from './config.js';

const LILY_PADS = [
  { x: 150, y: 600, r: 52 }, { x: 330, y: 660, r: 40 }, { x: 1010, y: 620, r: 58 },
  { x: 1170, y: 670, r: 44 }, { x: 820, y: 675, r: 36 }, { x: 470, y: 690, r: 30 },
  { x: 640, y: 668, r: 88 },
];

const REEDS = [40, 78, 116, 1150, 1192, 1234];

export function drawPondScene(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#1b2a5e');
  sky.addColorStop(0.55, '#5a3d7a');
  sky.addColorStop(1, PALETTE.sunset);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, 300);

  ctx.fillStyle = PALETTE.sunsetSoft;
  ctx.beginPath();
  ctx.arc(640, 292, 54, 0, Math.PI * 2);
  ctx.fill();

  const water = ctx.createLinearGradient(0, 300, 0, FIELD.height);
  water.addColorStop(0, PALETTE.waterLight);
  water.addColorStop(0.25, PALETTE.waterMid);
  water.addColorStop(1, PALETTE.waterDeep);
  ctx.fillStyle = water;
  ctx.fillRect(0, 300, FIELD.width, FIELD.height - 300);

  ctx.fillStyle = 'rgba(255, 190, 120, 0.35)';
  for (let i = 0; i < 26; i += 1) {
    const y = 312 + i * 15;
    const wobble = Math.sin(time * 1.6 + i * 1.7) * 14;
    const width = 30 + i * 7;
    ctx.fillRect(640 - width / 2 + wobble, y, width, 3);
  }

  ctx.strokeStyle = 'rgba(160, 230, 255, 0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i += 1) {
    const y = 340 + i * 27;
    const x = ((i * 173) % 1100) + 60 + Math.sin(time * 0.9 + i * 2.3) * 10;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 70, y);
    ctx.stroke();
  }

  for (const pad of LILY_PADS) drawLilyPad(ctx, pad.x, pad.y, pad.r);

  ctx.strokeStyle = '#0d3b2e';
  ctx.lineWidth = 7;
  for (const x of REEDS) {
    ctx.beginPath();
    ctx.moveTo(x, FIELD.height);
    ctx.quadraticCurveTo(x + 8, 480, x - 6, 330);
    ctx.stroke();
    ctx.fillStyle = '#6b4a2b';
    ctx.fillRect(x - 11, 318, 10, 42);
  }

  ctx.fillStyle = 'rgba(255, 240, 170, 0.8)';
  for (let i = 0; i < 22; i += 1) {
    const x = (i * 271) % FIELD.width + Math.sin(time * 0.7 + i * 3.1) * 16;
    const y = 200 + ((i * 97) % 380) + Math.cos(time * 0.9 + i * 1.9) * 10;
    const glow = 0.35 + 0.3 * Math.sin(time * 2.2 + i * 2.7);
    ctx.globalAlpha = Math.max(0.08, glow);
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawLilyPad(ctx, x, y, r) {
  ctx.fillStyle = PALETTE.lilyDark;
  ctx.beginPath();
  ctx.ellipse(x, y + 5, r, r * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.lily;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.36, 0, 0.35, Math.PI * 2 - 0.35);
  ctx.lineTo(x, y);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.62, r * 0.22, 0, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawAimGuide(ctx, aimX, aimY, rangeLeft, missFlash = false, waspWarning = false) {
  const dx = aimX - FROG.mouthX;
  const dy = aimY - FROG.mouthY;
  const dist = Math.hypot(dx, dy) || 1;
  const reach = Math.min(dist, rangeLeft);
  const ex = FROG.mouthX + (dx / dist) * reach;
  const ey = FROG.mouthY + (dy / dist) * reach;
  ctx.setLineDash([2, 12]);
  ctx.strokeStyle = 'rgba(2, 20, 26, 0.55)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(FROG.mouthX, FROG.mouthY);
  ctx.lineTo(ex, ey);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(FROG.mouthX, FROG.mouthY);
  ctx.lineTo(ex, ey);
  ctx.stroke();
  ctx.setLineDash([]);
  const outOfRange = dist > rangeLeft;
  const reticle = missFlash || waspWarning ? PALETTE.danger : outOfRange ? 'rgba(180, 190, 200, 0.9)' : 'rgba(255, 230, 109, 0.9)';
  ctx.strokeStyle = reticle;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(ex, ey, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ex, ey, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = reticle;
  ctx.fill();
  if (waspWarning) {
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = PALETTE.hudShadow;
    ctx.strokeText('!', ex, ey - 24);
    ctx.fillStyle = PALETTE.danger;
    ctx.fillText('!', ex, ey - 24);
  }
}

function tonguePoint(t, tipX, tipY, wobble) {
  const midX = (FROG.mouthX + tipX) / 2 + wobble;
  const midY = (FROG.mouthY + tipY) / 2 + 14;
  const a = 1 - t;
  return {
    x: a * a * FROG.mouthX + 2 * a * t * midX + t * t * tipX,
    y: a * a * FROG.mouthY + 2 * a * t * midY + t * t * tipY,
  };
}

export function drawTongue(ctx, tipX, tipY, caughtKind, time = 0, extending = false, sticky = false) {
  if (sticky) {
    tipX += Math.sin(time * 60) * 2.2;
    tipY += Math.cos(time * 53) * 2.2;
  }
  const wobble = extending ? Math.sin(time * 46) * 4 : 0;
  ctx.strokeStyle = PALETTE.tongue;
  ctx.lineCap = 'round';
  const segments = [
    { from: 0, to: 0.42, width: 16 },
    { from: 0.42, to: 0.76, width: 12 },
    { from: 0.76, to: 1, width: 8 },
  ];
  for (const segment of segments) {
    const start = tonguePoint(segment.from, tipX, tipY, wobble);
    const end = tonguePoint(segment.to, tipX, tipY, wobble);
    ctx.lineWidth = segment.width;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.tongueTip;
  ctx.beginPath();
  ctx.arc(tipX, tipY, 14, 0, Math.PI * 2);
  ctx.fill();
  if (sticky) {
    ctx.fillStyle = 'rgba(220, 245, 255, 0.8)';
    for (let i = 0; i < 3; i += 1) {
      const bx = tipX + Math.sin(time * 7 + i * 2.1) * 13;
      const by = tipY - 8 - ((time * 26 + i * 9) % 20);
      ctx.beginPath();
      ctx.arc(bx, by, 3.4 - i * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (caughtKind) drawPreySprite(ctx, caughtKind, tipX, tipY, 0, 0);
}

export function drawFrog(ctx, aimX, aimY, mouthOpen, hurtFlash, squash = 0, sadMouth = false) {
  const lookX = Math.max(-6, Math.min(6, (aimX - FROG.x) / 60));
  const lookY = Math.max(-4, Math.min(4, (aimY - FROG.y) / 60));
  const bodyRx = 58 * (1 + squash * 0.12);
  const bodyRy = 46 * (1 - squash * 0.18);
  const bodyY = FROG.y + squash * 5;

  ctx.fillStyle = hurtFlash ? '#ff8a80' : PALETTE.frogDark;
  ctx.beginPath();
  ctx.ellipse(FROG.x - 52, FROG.y + 30, 30, 14, -0.4, 0, Math.PI * 2);
  ctx.ellipse(FROG.x + 52, FROG.y + 30, 30, 14, 0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = hurtFlash ? '#ffb3ab' : PALETTE.frogBody;
  ctx.beginPath();
  ctx.ellipse(FROG.x, bodyY, bodyRx, bodyRy, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.frogBelly;
  ctx.beginPath();
  ctx.ellipse(FROG.x, FROG.y + 16, 36, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  for (const side of [-1, 1]) {
    const eyeX = FROG.x + side * 30;
    const eyeY = FROG.y - 42;
    ctx.fillStyle = hurtFlash ? '#ffb3ab' : PALETTE.frogBody;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#12222b';
    ctx.beginPath();
    ctx.arc(eyeX + lookX, eyeY + lookY, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeX + lookX + 2, eyeY + lookY - 2, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = '#1d5c26';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (mouthOpen) {
    ctx.ellipse(FROG.mouthX, FROG.mouthY + 8, 22, 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#7a2340';
    ctx.fill();
  } else if (sadMouth) {
    ctx.arc(FROG.x, FROG.y + 6, 20, Math.PI * 1.2, Math.PI * 1.8);
    ctx.stroke();
  } else {
    ctx.arc(FROG.x, FROG.y - 16, 34, 0.25, Math.PI - 0.25);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(255, 150, 170, 0.55)';
  ctx.beginPath();
  ctx.arc(FROG.x - 44, FROG.y - 8, 9, 0, Math.PI * 2);
  ctx.arc(FROG.x + 44, FROG.y - 8, 9, 0, Math.PI * 2);
  ctx.fill();
}

export function drawPreySprite(ctx, kind, x, y, time, phase) {
  const flap = Math.sin(time * 42 + phase) * 0.55;
  ctx.save();
  ctx.translate(x, y);

  const wing = (side, len, lift) => {
    ctx.fillStyle = 'rgba(220, 245, 255, 0.75)';
    ctx.beginPath();
    ctx.ellipse(side * len * 0.55, -6 - lift, len * 0.55, 7, side * (0.5 + flap * 0.5), 0, Math.PI * 2);
    ctx.fill();
  };

  if (kind === 'fly') {
    wing(-1, 26, 2); wing(1, 26, 2);
    ctx.fillStyle = '#37474f';
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e53935';
    ctx.beginPath(); ctx.arc(-6, -3, 4, 0, Math.PI * 2); ctx.arc(6, -3, 4, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'moth') {
    ctx.fillStyle = '#d7c9f2';
    ctx.beginPath(); ctx.ellipse(-16, -4, 16, 10, -0.6 - flap * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(16, -4, 16, 10, 0.6 + flap * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8e7cc3';
    ctx.beginPath(); ctx.ellipse(0, 0, 8, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8e7cc3'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-3, -12); ctx.lineTo(-9, -20); ctx.moveTo(3, -12); ctx.lineTo(9, -20); ctx.stroke();
  } else if (kind === 'dragonfly') {
    wing(-1, 34, 4); wing(1, 34, 4);
    ctx.fillStyle = '#26c6da';
    ctx.beginPath(); ctx.ellipse(0, 2, 6, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#00838f';
    ctx.beginPath(); ctx.arc(0, -16, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b2ebf2';
    ctx.beginPath(); ctx.arc(-4, -18, 3.4, 0, Math.PI * 2); ctx.arc(4, -18, 3.4, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'golden') {
    const pulse = 1 + Math.sin(time * 6 + phase) * 0.12;
    ctx.fillStyle = 'rgba(255, 210, 62, 0.3)';
    ctx.beginPath(); ctx.arc(0, 0, 24 * pulse, 0, Math.PI * 2); ctx.fill();
    wing(-1, 28, 3); wing(1, 28, 3);
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8e1';
    ctx.beginPath(); ctx.arc(-5, -3, 3.4, 0, Math.PI * 2); ctx.arc(5, -3, 3.4, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'beetle') {
    ctx.fillStyle = '#4e342e';
    ctx.beginPath(); ctx.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6d4c41';
    ctx.beginPath(); ctx.ellipse(0, -3, 13, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(0, -22); ctx.stroke();
    ctx.fillStyle = '#ffecb3';
    ctx.beginPath(); ctx.arc(-6, -6, 2.6, 0, Math.PI * 2); ctx.arc(6, -6, 2.6, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'wasp') {
    const aura = 1 + Math.sin(time * 9 + phase) * 0.18;
    ctx.fillStyle = 'rgba(255, 60, 60, 0.22)';
    ctx.beginPath(); ctx.arc(0, 0, 26 * aura, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 82, 82, 0.75)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 0, 23 * aura, 0, Math.PI * 2); ctx.stroke();
    wing(-1, 30, 4); wing(1, 30, 4);
    ctx.fillStyle = '#fdd835';
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#212121';
    ctx.fillRect(-11, -10, 5, 20);
    ctx.fillRect(-1, -11, 5, 22);
    ctx.fillRect(8, -9, 4, 18);
    ctx.beginPath();
    ctx.moveTo(0, 11); ctx.lineTo(-4, 20); ctx.lineTo(4, 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e53935';
    ctx.beginPath(); ctx.arc(-5, -6, 3.2, 0, Math.PI * 2); ctx.arc(5, -6, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawHeron(ctx, heron, time) {
  const x = heron.x;
  const y = 182 + Math.sin(time * 1.4) * 8;
  ctx.fillStyle = '#263238';
  ctx.beginPath();
  ctx.ellipse(x, y, 74, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  const wingLift = Math.sin(time * 5) * 16;
  ctx.beginPath();
  ctx.ellipse(x - 66, y - 18 - wingLift, 58, 15, -0.5, 0, Math.PI * 2);
  ctx.ellipse(x + 66, y - 18 - wingLift, 58, 15, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#263238';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 60, y - 8);
  ctx.quadraticCurveTo(x + 96, y + 6, x + 88, y + 34);
  ctx.stroke();
  ctx.fillStyle = '#37474f';
  ctx.beginPath();
  ctx.arc(x + 88, y + 38, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb300';
  ctx.beginPath();
  ctx.moveTo(x + 100, y + 40);
  ctx.lineTo(x + 150, y + 48);
  ctx.lineTo(x + 100, y + 50);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff5252';
  ctx.beginPath();
  ctx.arc(x + 92, y + 34, 4, 0, Math.PI * 2);
  ctx.fill();

  if (heron.phase === 'strike') {
    ctx.strokeStyle = '#ffb300';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x + 100, y + 44);
    ctx.lineTo(heron.strikeX, heron.strikeY);
    ctx.stroke();
  }
}

export function drawTelegraphOverlay(ctx, heron, time) {
  if (!heron || heron.phase !== 'telegraph') return;
  const fraction = Math.min(1, heron.timer / heron.telegraphSeconds);
  const radius = 150 - fraction * 85;
  ctx.strokeStyle = 'rgba(255, 82, 82, 0.95)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(heron.strikeX, heron.strikeY, radius, radius * 0.42, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 82, 82, 0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(heron.strikeX, heron.strikeY, 62, 26, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#ffd23e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(heron.strikeX, heron.strikeY - 86, 17, -Math.PI / 2, -Math.PI / 2 + fraction * Math.PI * 2);
  ctx.stroke();
  const pulse = 0.1 + 0.1 * Math.sin(time * (6 + fraction * 14));
  ctx.strokeStyle = `rgba(255, 60, 60, ${pulse + fraction * 0.12})`;
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, FIELD.width - 14, FIELD.height - 14);
}
