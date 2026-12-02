// SNATCHPOND main: fixed-step game loop, run state, scoring, lives, ponds and instant restart.

import { FIELD, FROG, PALETTE, RUN, STEP, TONGUE } from './config.js';
import { makeRandom } from './random.js';
import { createInput, takeFire, takeMute, takePause, takeRestart } from './input.js';
import {
  isMuted, playCatchPop, playGameOver, playGoldenChime, playHeronScreech, playMissSplash,
  playStingBuzz, playTongueFire, playWaveHorn, toggleMute, unlockAudio,
} from './audio.js';
import {
  addFloatingText, addRipple, burstSparks, createParticles, drawParticles, updateParticles,
} from './particles.js';
import { attachCatch, createTongue, fireTongue, stickTongue, tongueDistance, updateTongue } from './tongue.js';
import { findTongueCatch, preyEscaped, spawnPrey, updatePrey } from './prey.js';
import { createHeron, heronStrikeHits, pondSpec, updateHeron } from './waves.js';
import { drawAimGuide, drawFrog, drawHeron, drawPondScene, drawPreySprite, drawTelegraphOverlay, drawTongue } from './render.js';
import {
  drawBossProgress, drawComboBadge, drawDeathReason, drawGameOver, drawLivesCorner, drawPaused,
  drawPondBadge, drawScoreTop, drawTitleScreen, drawWaveBanner,
} from './hud.js';

const BEST_KEY = 'snatchpond-best-v1';
const EXTRA_LIFE_EVERY = RUN.extraLifeBase;

function loadBest() {
  if (typeof localStorage === 'undefined') return 0;
  return Number(localStorage.getItem(BEST_KEY) || 0);
}

function saveBest(best) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(BEST_KEY, String(best));
}

export function createRun(seed) {
  return {
    seed,
    random: makeRandom(seed),
    time: 0,
    screen: 'title',
    score: 0,
    best: loadBest(),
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
    missFlashTimer: 0,
    paused: false,
    spec: pondSpec(1),
    spawnTimer: 0,
    catchesThisPond: 0,
    totalCatches: 0,
    nextExtraLife: EXTRA_LIFE_EVERY,
    extraLivesEarned: 0,
    catchDistance: 0,
  };
}

export function startPond(run, pond) {
  run.pond = pond;
  run.spec = pondSpec(pond);
  run.catchesThisPond = 0;
  run.spawnTimer = 0.4;
  run.bannerTimer = 1.6;
  run.prey = run.prey.filter((prey) => !prey.caught);
  if (run.spec.boss) {
    run.heron = createHeron(run.random);
    playHeronScreech();
  } else if (run.heron) {
    run.heron.phase = 'leave';
    run.heron.timer = 0;
  }
}

export function startRun(run) {
  run.screen = 'play';
  run.score = 0;
  run.lives = RUN.lives;
  run.pondsCleared = 0;
  run.combo = 0;
  run.comboTimer = 0;
  run.deathReason = '';
  run.reasonTimer = 0;
  run.hurtTimer = 0;
  run.invulnerableTimer = 0;
  run.missFlashTimer = 0;
  run.paused = false;
  run.tongue = createTongue();
  run.particles = createParticles();
  run.prey = [];
  run.heron = null;
  run.totalCatches = 0;
  run.nextExtraLife = EXTRA_LIFE_EVERY;
  run.extraLivesEarned = 0;
  startPond(run, 1);
  playWaveHorn();
}

export function endRun(run, reason) {
  run.screen = 'over';
  run.deathReason = reason;
  run.particles.texts = [];
  run.particles.sparks = [];
  run.particles.ripples = [];
  run.prey = [];
  run.tongue.phase = 'idle';
  run.tongue.caught = null;
  run.heron = null;
  if (run.score > run.best) {
    run.best = run.score;
    saveBest(run.best);
  }
  playGameOver();
}

function loseLife(run, reason) {
  if (run.invulnerableTimer > 0 || run.screen !== 'play') return;
  run.lives -= 1;
  run.hurtTimer = 0.5;
  run.invulnerableTimer = RUN.invulnerableSeconds;
  run.combo = 0;
  run.comboTimer = 0;
  run.deathReason = reason;
  run.reasonTimer = 1.2;
  if (run.lives <= 0) endRun(run, reason);
}

function distanceFactor(distance) {
  return 1 + Math.min(1, distance / TONGUE.maxRange);
}

function deliverCatch(run) {
  const prey = run.lastCatch;
  run.lastCatch = null;
  if (!prey) return;
  run.combo = run.comboTimer > 0 ? Math.min(run.combo + 1, RUN.comboCap) : 1;
  run.comboTimer = RUN.comboWindowSeconds;
  const points = Math.round(prey.points * distanceFactor(run.catchDistance) * run.combo);
  run.score += points;
  run.catchesThisPond += 1;
  run.totalCatches += 1;
  if (run.heron && run.heron.phase === 'telegraph') run.heron.catchesDuringTelegraph += 1;

  const label = run.combo >= 2 ? `+${points} ×${run.combo}` : `+${points}`;
  addFloatingText(run.particles, FROG.mouthX, FROG.mouthY - 70, label, prey.kind === 'golden' ? PALETTE.gold : PALETTE.combo);
  burstSparks(run.particles, FROG.mouthX, FROG.mouthY - 10, prey.kind === 'golden' ? PALETTE.gold : '#b9f6ca', prey.kind === 'golden' ? 22 : 14);
  if (prey.kind === 'golden') playGoldenChime();
  else playCatchPop(run.combo);

  if (run.score >= run.nextExtraLife && run.extraLivesEarned < RUN.extraLifeMax) {
    run.extraLivesEarned += 1;
    run.nextExtraLife += Math.round(RUN.extraLifeBase * RUN.extraLifeGrowth ** run.extraLivesEarned);
    if (run.lives < RUN.maxLives) {
      run.lives += 1;
      addFloatingText(run.particles, FROG.mouthX, FROG.mouthY - 120, 'EXTRA LIFE', PALETTE.frogBody);
    }
  }

  if (run.catchesThisPond >= run.spec.quota) {
    run.pondsCleared += 1;
    addFloatingText(run.particles, FIELD.width / 2, 250, run.spec.boss ? 'HERON DRIVEN OFF!' : 'POND CLEARED!', PALETTE.sunsetSoft);
    startPond(run, run.pond + 1);
    playWaveHorn();
  }
}

function resolveTongueContact(run) {
  const tongue = run.tongue;
  if (tongue.phase !== 'extending' && tongue.phase !== 'holding') return;
  const prey = findTongueCatch(run.prey, tongue.tipX, tongue.tipY, TONGUE.tipRadius);
  if (!prey) return;
  run.catchDistance = tongueDistance(tongue);
  if (prey.kind === 'wasp') {
    prey.caught = true;
    run.prey = run.prey.filter((item) => item !== prey);
    burstSparks(run.particles, prey.x, prey.y, PALETTE.danger, 18);
    addFloatingText(run.particles, prey.x, prey.y - 30, 'STUNG!', PALETTE.danger);
    playStingBuzz();
    tongue.phase = 'retracting';
    loseLife(run, 'STUNG!');
    return;
  }
  prey.caught = true;
  run.prey = run.prey.filter((item) => item !== prey);
  run.lastCatch = prey;
  attachCatch(tongue, prey);
  if (prey.kind === 'beetle') stickTongue(tongue);
}

export function stepRun(run, input, dt) {
  run.time += dt;
  if (run.bannerTimer > 0) run.bannerTimer -= dt;
  if (run.reasonTimer > 0) run.reasonTimer -= dt;
  if (run.hurtTimer > 0) run.hurtTimer -= dt;
  if (run.invulnerableTimer > 0) run.invulnerableTimer -= dt;
  if (run.missFlashTimer > 0) run.missFlashTimer -= dt;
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

  if (run.screen === 'play') {
    run.spawnTimer -= dt;
    if (run.spawnTimer <= 0) {
      spawnPrey(run.prey, run.random, run.spec);
      run.spawnTimer = run.spec.spawnInterval * (0.75 + run.random() * 0.5);
    }
    for (const prey of run.prey) updatePrey(prey, dt);
    run.prey = run.prey.filter((prey) => !preyEscaped(prey));

    if (run.heron) {
      const event = updateHeron(run.heron, dt, run.random);
      if (event === 'strike') {
        if (heronStrikeHits(run.heron)) {
          addFloatingText(run.particles, FROG.x, FROG.y - 110, 'THE HERON GOT YOU', PALETTE.danger);
          burstSparks(run.particles, FROG.x, FROG.y - 30, PALETTE.danger, 20);
          loseLife(run, 'THE HERON GOT YOU');
        } else {
          addRipple(run.particles, run.heron.strikeX, run.heron.strikeY + 30);
          addFloatingText(run.particles, run.heron.strikeX, run.heron.strikeY - 40, 'DODGED!', '#b9f6ca');
          playMissSplash();
        }
      }
      if (run.heron.phase === 'leave' && Math.abs(run.heron.x) > FIELD.width + 220) run.heron = null;
    }
  }

  const tongueEvent = updateTongue(run.tongue, dt);
  if (run.screen === 'play') resolveTongueContact(run);
  if (tongueEvent === 'delivered') deliverCatch(run);
  if (tongueEvent === 'missed') {
    const splashY = Math.max(run.tongue.targetY, 330);
    addRipple(run.particles, run.tongue.targetX, splashY);
    burstSparks(run.particles, run.tongue.targetX, splashY, '#bfe9ff', 10);
    playMissSplash();
    run.missFlashTimer = 0.35;
    run.combo = 0;
    run.comboTimer = 0;
  }
  updateParticles(run.particles, dt);
}

function drawRun(ctx, run, input) {
  drawPondScene(ctx, run.time);
  if (run.heron) drawHeron(ctx, run.heron, run.time);
  for (const prey of run.prey) drawPreySprite(ctx, prey.kind, prey.x, prey.y, run.time, prey.phase);
  if (run.screen === 'play' && run.tongue.phase === 'idle' && !run.paused) {
    const waspAtAim = run.prey.some((prey) => prey.kind === 'wasp' && Math.hypot(prey.x - input.aimX, prey.y - input.aimY) < 40);
    drawAimGuide(ctx, input.aimX, input.aimY, TONGUE.maxRange, run.missFlashTimer > 0, waspAtAim);
  }
  if (run.tongue.phase !== 'idle') {
    drawTongue(ctx, run.tongue.tipX, run.tongue.tipY, run.tongue.caught?.kind || null, run.time, run.tongue.phase === 'extending', run.tongue.phase === 'sticky');
  }
  const blink = run.invulnerableTimer > 0 && Math.floor(run.time * 14) % 2 === 0;
  const squash = run.tongue.phase === 'extending' ? Math.max(0, 1 - tongueDistance(run.tongue) / 90) : 0;
  if (!blink && run.screen !== 'over') drawFrog(ctx, input.aimX, input.aimY, run.tongue.phase !== 'idle', run.hurtTimer > 0, squash, run.missFlashTimer > 0);
  drawTelegraphOverlay(ctx, run.heron, run.time);
  drawParticles(ctx, run.particles);

  if (run.screen !== 'title') {
    drawScoreTop(ctx, run.score);
    drawLivesCorner(ctx, Math.max(0, run.lives));
    drawPondBadge(ctx, run.pond);
    if (run.bannerTimer <= 0) {
      drawComboBadge(ctx, run.combo, run.comboTimer / RUN.comboWindowSeconds);
      if (run.spec.boss && run.screen === 'play') drawBossProgress(ctx, run.catchesThisPond, run.spec.quota);
    }
  }
  if (isMuted()) {
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillText('MUTED (M)', FIELD.width - 40, 96);
  }
  if (run.bannerTimer > 0 && run.screen === 'play') {
    drawWaveBanner(ctx, run.pond, Math.min(1, run.bannerTimer / 0.5));
  }
  if (run.reasonTimer > 0 && run.screen === 'play') {
    drawDeathReason(ctx, run.deathReason, Math.min(1, run.reasonTimer / 0.4));
  }

  if (run.screen === 'title') drawTitleScreen(ctx, run.best, run.time);
  if (run.screen === 'over') {
    drawGameOver(ctx, run.score, run.best, run.pondsCleared, run.deathReason);
    drawFrog(ctx, FROG.mouthX, FROG.mouthY - 240, false, true, 0, false);
  }
  if (run.paused) drawPaused(ctx);
}

async function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const input = createInput(canvas);
  const params = new URLSearchParams(location.search);
  const seed = Number(params.get('seed') || 20261202);
  const run = createRun(seed);

  const shot = params.get('shot');
  if (shot) {
    const { stageShot } = await import('./shots.js');
    stageShot(shot, run, input);
    drawRun(ctx, run, input);
    requestAnimationFrame(() => {
      drawRun(ctx, run, input);
      window.__shotReady = true;
    });
    return;
  }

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

if (typeof document !== 'undefined') boot();
