// Prey: six kinds cross the pond on readable flight patterns — spawn, steer, and catch tests.

import { FIELD, PREY_KINDS } from './config.js';
import { pickWeighted, randomRange } from './random.js';

const SPAWN_Y_MIN = 120;
const SPAWN_Y_MAX = 520;
const EDGE_MARGIN = 60;

export function createPrey(kind, random, speedScale) {
  const table = PREY_KINDS[kind];
  const fromLeft = random() < 0.5;
  const speed = table.speed * speedScale * randomRange(random, 0.9, 1.1);
  return {
    kind,
    x: fromLeft ? -EDGE_MARGIN : FIELD.width + EDGE_MARGIN,
    y: randomRange(random, SPAWN_Y_MIN, SPAWN_Y_MAX),
    baseY: 0,
    vx: fromLeft ? speed : -speed,
    radius: table.radius,
    points: table.points,
    phase: randomRange(random, 0, Math.PI * 2),
    age: 0,
    caught: false,
  };
}

export function spawnPrey(preyList, random, spec) {
  if (preyList.length >= spec.maxActive) return null;
  const kind = pickWeighted(random, spec.weights);
  const prey = createPrey(kind, random, spec.speedScale);
  prey.baseY = prey.y;
  preyList.push(prey);
  return prey;
}

function patternOffset(prey) {
  const t = prey.age;
  if (prey.kind === 'fly') return Math.sin(t * 3.1 + prey.phase) * 16;
  if (prey.kind === 'moth') return Math.sin(t * 1.4 + prey.phase) * 34;
  if (prey.kind === 'dragonfly') return Math.sin(t * 5.2 + prey.phase) * 26;
  if (prey.kind === 'golden') {
    const zig = ((t * 1.9 + prey.phase) % 2 + 2) % 2;
    return (zig < 1 ? zig : 2 - zig) * 88 - 44;
  }
  if (prey.kind === 'beetle') return Math.sin(t * 0.9 + prey.phase) * 8;
  return Math.sin(t * 2.6 + prey.phase) * 22 + Math.sin(t * 23 + prey.phase * 3) * 4;
}

export function updatePrey(prey, dt) {
  prey.age += dt;
  prey.x += prey.vx * dt;
  prey.y = prey.baseY + patternOffset(prey);
}

export function preyEscaped(prey) {
  return prey.x < -EDGE_MARGIN - 40 || prey.x > FIELD.width + EDGE_MARGIN + 40;
}

export function findTongueCatch(preyList, tipX, tipY, tipRadius) {
  let best = null;
  let bestDist = Infinity;
  for (const prey of preyList) {
    if (prey.caught) continue;
    const dist = Math.hypot(prey.x - tipX, prey.y - tipY);
    if (dist <= tipRadius + prey.radius && dist < bestDist) {
      best = prey;
      bestDist = dist;
    }
  }
  return best;
}

export function preyLabel(kind) {
  return PREY_KINDS[kind].label;
}
