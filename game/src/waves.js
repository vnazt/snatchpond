// Waves: each pond escalates spawn pressure and wasp share; every 5th pond the heron boss hunts.

import { FROG } from './config.js';
import { randomRange } from './random.js';

export const HERON_CATCHES_TO_DRIVE_OFF = 5;
export const HERON_TELEGRAPH_SECONDS = 1.15;
export const HERON_STRIKE_SECONDS = 0.28;
export const HERON_RECOVER_SECONDS = 0.9;

export function pondSpec(pond) {
  const boss = pond % 5 === 0;
  const depth = Math.min(pond - 1, 14);
  return {
    pond,
    boss,
    quota: boss ? HERON_CATCHES_TO_DRIVE_OFF : 8 + Math.min(pond, 10),
    spawnInterval: Math.max(0.55, 1.5 - depth * 0.07),
    maxActive: Math.min(4 + Math.floor(depth * 0.7), 11),
    speedScale: 1 + depth * 0.045,
    weights: [
      { value: 'fly', weight: 34 },
      { value: 'moth', weight: 18 },
      { value: 'dragonfly', weight: 10 + depth * 0.5 },
      { value: 'beetle', weight: 8 },
      { value: 'golden', weight: 5 },
      { value: 'wasp', weight: 7 + depth * 0.9 },
    ],
  };
}

export function createHeron(random) {
  return {
    x: -140,
    phase: 'enter',
    timer: 0,
    telegraphSeconds: HERON_TELEGRAPH_SECONDS,
    strikeX: FROG.x,
    strikeY: FROG.y - 30,
    catchesDuringTelegraph: 0,
    side: random() < 0.5 ? -1 : 1,
  };
}

export function updateHeron(heron, dt, random) {
  heron.timer += dt;
  if (heron.phase === 'enter') {
    heron.x += (640 - heron.x) * Math.min(1, dt * 1.6);
    if (heron.timer >= 1.1) {
      heron.phase = 'telegraph';
      heron.timer = 0;
      heron.catchesDuringTelegraph = 0;
      heron.strikeX = FROG.x + randomRange(random, -46, 46);
      heron.strikeY = FROG.y - 30;
      return 'telegraph';
    }
    return 'enter';
  }
  if (heron.phase === 'telegraph') {
    heron.x = 640 + Math.sin(heron.timer * 2.2) * 90;
    if (heron.timer >= heron.telegraphSeconds) {
      heron.phase = 'strike';
      heron.timer = 0;
      return 'strike';
    }
    return 'telegraph';
  }
  if (heron.phase === 'strike') {
    if (heron.timer >= HERON_STRIKE_SECONDS) {
      heron.phase = 'recover';
      heron.timer = 0;
    }
    return 'strike';
  }
  if (heron.phase === 'recover') {
    heron.x += (640 - heron.x) * Math.min(1, dt * 2);
    if (heron.timer >= HERON_RECOVER_SECONDS) {
      heron.phase = 'telegraph';
      heron.timer = 0;
      heron.catchesDuringTelegraph = 0;
      heron.strikeX = FROG.x + randomRange(random, -46, 46);
      return 'telegraph';
    }
    return 'recover';
  }
  heron.x += heron.side * 420 * dt;
  return 'leave';
}

export function heronStrikeHits(heron) {
  return heron.catchesDuringTelegraph === 0;
}
