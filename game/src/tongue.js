// Tongue: the frog's weapon — extend toward the aim point, hold a beat, retract with the catch.

import { FROG, TONGUE } from './config.js';

export function createTongue() {
  return {
    phase: 'idle',
    tipX: FROG.mouthX,
    tipY: FROG.mouthY,
    targetX: FROG.mouthX,
    targetY: FROG.mouthY,
    timer: 0,
    caught: null,
    reachedAim: false,
  };
}

export function fireTongue(tongue, aimX, aimY) {
  if (tongue.phase !== 'idle') return false;
  const dx = aimX - FROG.mouthX;
  const dy = aimY - FROG.mouthY;
  const dist = Math.hypot(dx, dy) || 1;
  const reach = Math.min(dist, TONGUE.maxRange);
  tongue.targetX = FROG.mouthX + (dx / dist) * reach;
  tongue.targetY = FROG.mouthY + (dy / dist) * reach;
  tongue.tipX = FROG.mouthX;
  tongue.tipY = FROG.mouthY;
  tongue.phase = 'extending';
  tongue.timer = 0;
  tongue.caught = null;
  tongue.reachedAim = false;
  return true;
}

export function tongueDistance(tongue) {
  return Math.hypot(tongue.tipX - FROG.mouthX, tongue.tipY - FROG.mouthY);
}

export function updateTongue(tongue, dt) {
  if (tongue.phase === 'idle') return 'idle';

  if (tongue.phase === 'extending') {
    const dx = tongue.targetX - tongue.tipX;
    const dy = tongue.targetY - tongue.tipY;
    const dist = Math.hypot(dx, dy);
    const move = TONGUE.extendSpeed * dt;
    if (dist <= move) {
      tongue.tipX = tongue.targetX;
      tongue.tipY = tongue.targetY;
      tongue.phase = 'holding';
      tongue.timer = 0;
      tongue.reachedAim = true;
      return 'reached';
    }
    tongue.tipX += (dx / dist) * move;
    tongue.tipY += (dy / dist) * move;
    return 'extending';
  }

  if (tongue.phase === 'holding') {
    tongue.timer += dt;
    if (tongue.timer >= TONGUE.holdSeconds) tongue.phase = 'retracting';
    return 'holding';
  }

  if (tongue.phase === 'sticky') {
    tongue.timer += dt;
    if (tongue.timer >= TONGUE.stickySeconds) tongue.phase = 'retracting';
    return 'sticky';
  }

  const dx = FROG.mouthX - tongue.tipX;
  const dy = FROG.mouthY - tongue.tipY;
  const dist = Math.hypot(dx, dy);
  const move = TONGUE.retractSpeed * dt;
  if (dist <= move) {
    tongue.tipX = FROG.mouthX;
    tongue.tipY = FROG.mouthY;
    tongue.phase = 'idle';
    const caught = tongue.caught;
    tongue.caught = null;
    return caught ? 'delivered' : 'missed';
  }
  tongue.tipX += (dx / dist) * move;
  tongue.tipY += (dy / dist) * move;
  return 'retracting';
}

export function stickTongue(tongue) {
  tongue.phase = 'sticky';
  tongue.timer = 0;
}

export function attachCatch(tongue, prey) {
  tongue.caught = prey;
  if (tongue.phase === 'extending' || tongue.phase === 'holding') tongue.phase = 'retracting';
}
