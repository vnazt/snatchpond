// SNATCHPOND main: fixed-step game loop, run state, scoring, lives, ponds and instant restart.

import { FIELD, FROG, RUN, STEP, TONGUE } from './config.js';
import { makeRandom } from './random.js';
import { createInput, takeFire, takeMute, takePause, takeRestart } from './input.js';
import {
  isMuted, playGameOver, playMissSplash, playTongueFire, toggleMute, unlockAudio,
} from './audio.js';
import { addRipple, createParticles, drawParticles, updateParticles } from './particles.js';
import { createTongue, fireTongue, updateTongue } from './tongue.js';
import { drawAimGuide, drawFrog, drawPondScene, drawTongue } from './render.js';
import {
  drawComboBadge, drawGameOver, drawLivesCorner, drawPaused, drawPondBadge, drawScoreTop, drawTitleScreen,
} from './hud.js';

const BEST_KEY = 'snatchpond-best-v1';

export function createRun(seed) {
  return {
    seed,
    random: makeRandom(seed),
    time: 0,
    screen: 'title',
    score: 0,
    best: Number(localStorage.getItem(BEST_KEY) || 0),
    lives: RUN.lives,
    pond: 1,
    pondsCleared: 0,
    combo: 0,
    comboTimer: 0,
    tongue: createTongue(),
    particles: createParticles(),
    prey: [],
    heron: null,
    deathReason: '',
    bannerTimer: 0,
    reasonTimer: 0,
    hurtTimer: 0,
    invulnerableTimer: 0,
    paused: false,
  };
}

export function startRun(run) {
  run.screen = 'play';
  run.score = 0;
  run.lives = RUN.lives;
  run.pond = 1;
  run.pondsCleared = 0;
  run.combo = 0;
  run.comboTimer = 0;
  run.deathReason = '';
  run.bannerTimer = 1.6;
  run.reasonTimer = 0;
  run.hurtTimer = 0;
  run.invulnerableTimer = 0;
  run.paused = false;
  run.tongue = createTongue();
  run.prey = [];
  run.heron = null;
}

export function endRun(run, reason) {
  run.screen = 'over';
  run.deathReason = reason;
  if (run.score > run.best) {
    run.best = run.score;
    localStorage.setItem(BEST_KEY, String(run.best));
  }
  playGameOver();
}

function stepRun(run, input, dt) {
  run.time += dt;
  if (run.bannerTimer > 0) run.bannerTimer -= dt;
  if (run.reasonTimer > 0) run.reasonTimer -= dt;
  if (run.hurtTimer > 0) run.hurtTimer -= dt;
  if (run.invulnerableTimer > 0) run.invulnerableTimer -= dt;
  if (run.comboTimer > 0) {
    run.comboTimer -= dt;
    if (run.comboTimer <= 0) run.combo = 0;
  }

  if (takeFire(input)) {
    unlockAudio();
    if (run.screen === 'title') {
      startRun(run);
    } else if (run.screen === 'over') {
      startRun(run);
    } else if (fireTongue(run.tongue, input.aimX, input.aimY)) {
      playTongueFire();
    }
  }
  if (takeRestart(input) && run.screen !== 'title') startRun(run);
  if (takeMute(input)) toggleMute();
  if (takePause(input) && run.screen === 'play') run.paused = !run.paused;
  if (run.paused) return;

  const tongueEvent = updateTongue(run.tongue, dt);
  if (tongueEvent === 'missed') {
    addRipple(run.particles, run.tongue.targetX, Math.max(run.tongue.targetY, 330));
    playMissSplash();
    run.combo = 0;
    run.comboTimer = 0;
  }
  updateParticles(run.particles, dt);
}

function drawRun(ctx, run, input) {
  drawPondScene(ctx, run.time);
  if (run.screen === 'play' && run.tongue.phase === 'idle' && !run.paused) {
    drawAimGuide(ctx, input.aimX, input.aimY, TONGUE.maxRange);
  }
  if (run.tongue.phase !== 'idle') {
    drawTongue(ctx, run.tongue.tipX, run.tongue.tipY, run.tongue.caught?.kind || null);
  }
  drawFrog(ctx, input.aimX, input.aimY, run.tongue.phase !== 'idle', run.hurtTimer > 0);
  drawParticles(ctx, run.particles);

  drawScoreTop(ctx, run.score);
  drawLivesCorner(ctx, Math.max(0, run.lives));
  drawPondBadge(ctx, run.pond);
  drawComboBadge(ctx, run.combo, run.comboTimer / RUN.comboWindowSeconds);
  if (isMuted()) {
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillText('MUTED (M)', FIELD.width - 40, 96);
  }

  if (run.screen === 'title') drawTitleScreen(ctx, run.best, run.time);
  if (run.screen === 'over') drawGameOver(ctx, run.score, run.best, run.pondsCleared, run.deathReason);
  if (run.paused) drawPaused(ctx);
}

function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const input = createInput(canvas);
  const params = new URLSearchParams(location.search);
  const seed = Number(params.get('seed') || 20261202);
  const run = createRun(seed);

  let accumulator = 0;
  let last = performance.now();
  function frame(now) {
    accumulator += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (accumulator >= STEP) {
      stepRun(run, input, STEP);
      accumulator -= STEP;
    }
    drawRun(ctx, run, input);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

boot();
