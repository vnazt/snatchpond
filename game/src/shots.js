// Screenshot scenes behind ?shot=cover|boss|over|title: each stages a real run state —
// composed prey, a tongue mid-catch, a heron telegraph — then freezes it for the camera.

import { FROG, PREY_KINDS, STEP } from './config.js';
import { endRun, startPond, startRun, stepRun } from './main.js';
import { addFloatingText, burstSparks } from './particles.js';

function placePrey(run, kind, x, y, vx) {
  run.prey.push({
    kind,
    x,
    y,
    baseY: y,
    vx,
    radius: PREY_KINDS[kind].radius,
    points: PREY_KINDS[kind].points,
    phase: x * 0.01,
    age: 0.7,
    caught: false,
  });
}

function stepFrames(run, input, frames) {
  for (let i = 0; i < frames; i += 1) stepRun(run, input, STEP);
}

function stageCover(run, input) {
  startRun(run);
  startPond(run, 3);
  run.score = 1240;
  run.combo = 4;
  run.comboTimer = 3.1;
  run.catchesThisPond = 5;
  run.bannerTimer = 0;
  placePrey(run, 'golden', 905, 295, -60);
  placePrey(run, 'fly', 355, 235, 80);
  placePrey(run, 'moth', 520, 175, 45);
  placePrey(run, 'dragonfly', 185, 335, 150);
  placePrey(run, 'beetle', 1085, 435, -55);
  placePrey(run, 'wasp', 1015, 225, -95);
  addFloatingText(run.particles, 560, 330, '+160 ×4', '#ffe66d');
  burstSparks(run.particles, 560, 360, '#b9f6ca', 16);
  input.aimX = 880;
  input.aimY = 295;
  input.fireQueued = true;
  for (let i = 0; i < 40; i += 1) {
    stepRun(run, input, STEP);
    const golden = run.prey.find((prey) => prey.kind === 'golden');
    if (golden && Math.hypot(golden.x - run.tongue.tipX, golden.y - run.tongue.tipY) < 58) break;
    if (run.tongue.phase !== 'extending') break;
  }
}

function stageBoss(run, input) {
  startRun(run);
  startPond(run, 5);
  run.score = 2870;
  run.lives = 2;
  run.combo = 3;
  run.comboTimer = 2.6;
  run.catchesThisPond = 3;
  run.bannerTimer = 0;
  placePrey(run, 'fly', 300, 260, 85);
  placePrey(run, 'dragonfly', 720, 200, -170);
  placePrey(run, 'moth', 1020, 320, -50);
  placePrey(run, 'golden', 470, 150, 120);
  placePrey(run, 'wasp', 880, 420, -110);
  for (let i = 0; i < 240; i += 1) {
    stepRun(run, input, STEP);
    if (run.heron && run.heron.phase === 'telegraph' && run.heron.timer > 0.55) break;
  }
  if (run.heron) run.heron.x = 930;
  input.aimX = 700;
  input.aimY = 210;
}

function stageOver(run, input) {
  startRun(run);
  startPond(run, 7);
  run.score = 3410;
  run.pondsCleared = 6;
  run.lives = 0;
  run.bannerTimer = 0;
  placePrey(run, 'fly', 420, 280, 70);
  placePrey(run, 'moth', 860, 240, -45);
  endRun(run, 'THE HERON GOT YOU');
  stepFrames(run, input, 3);
}

function stageTitle(run, input) {
  run.best = 3410;
  run.screen = 'title';
  stepFrames(run, input, 24);
  input.aimX = 640;
  input.aimY = 300;
}

export function stageShot(name, run, input) {
  if (name === 'boss') stageBoss(run, input);
  else if (name === 'over') stageOver(run, input);
  else if (name === 'title') stageTitle(run, input);
  else stageCover(run, input);
}
