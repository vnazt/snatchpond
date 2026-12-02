// Input: mouse aims the tongue, click or SPACE fires, R restarts instantly, M mutes, P pauses.

import { FIELD } from './config.js';

export function createInput(canvas) {
  const input = {
    aimX: FIELD.width / 2,
    aimY: 240,
    fireQueued: false,
    restartQueued: false,
    muteQueued: false,
    pauseQueued: false,
    pointerSeen: false,
  };

  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const point = toField(event);
    input.aimX = point.x;
    input.aimY = point.y;
    input.pointerSeen = true;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = toField(event);
    input.aimX = point.x;
    input.aimY = point.y;
    input.pointerSeen = true;
    input.fireQueued = true;
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
      input.fireQueued = true;
      event.preventDefault();
    } else if (event.code === 'KeyR') {
      input.restartQueued = true;
    } else if (event.code === 'KeyM') {
      input.muteQueued = true;
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      input.pauseQueued = true;
    } else if (event.code.startsWith('Arrow')) {
      const step = 26;
      if (event.code === 'ArrowLeft') input.aimX -= step;
      if (event.code === 'ArrowRight') input.aimX += step;
      if (event.code === 'ArrowUp') input.aimY -= step;
      if (event.code === 'ArrowDown') input.aimY += step;
      input.aimX = Math.max(0, Math.min(FIELD.width, input.aimX));
      input.aimY = Math.max(0, Math.min(FIELD.height, input.aimY));
      input.pointerSeen = true;
      event.preventDefault();
    }
  });

  return input;
}

export function takeFire(input) {
  const fired = input.fireQueued;
  input.fireQueued = false;
  return fired;
}

export function takeRestart(input) {
  const restart = input.restartQueued;
  input.restartQueued = false;
  return restart;
}

export function takeMute(input) {
  const mute = input.muteQueued;
  input.muteQueued = false;
  return mute;
}

export function takePause(input) {
  const pause = input.pauseQueued;
  input.pauseQueued = false;
  return pause;
}
