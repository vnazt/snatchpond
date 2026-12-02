// Audio: every sound is synthesized with WebAudio — no audio files, nothing to load.

let context = null;
let muted = false;

export function unlockAudio() {
  if (typeof window === 'undefined') return;
  if (context === null) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) context = new AudioCtor();
  }
  if (context && context.state === 'suspended') context.resume();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone({ freq, endFreq, seconds, type = 'sine', gain = 0.16, delay = 0 }) {
  if (!context || muted) return;
  const start = context.currentTime + delay;
  const osc = context.createOscillator();
  const amp = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + seconds);
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(amp).connect(context.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

export function playTongueFire() {
  tone({ freq: 700, endFreq: 180, seconds: 0.09, type: 'square', gain: 0.06 });
}

export function playCatchPop(combo) {
  const base = 420 + Math.min(combo, 5) * 90;
  tone({ freq: base, endFreq: base * 1.8, seconds: 0.1, type: 'sine', gain: 0.2 });
  tone({ freq: base * 2, seconds: 0.06, type: 'triangle', gain: 0.08, delay: 0.02 });
}

export function playGoldenChime() {
  tone({ freq: 880, seconds: 0.12, type: 'triangle', gain: 0.16 });
  tone({ freq: 1318, seconds: 0.16, type: 'triangle', gain: 0.14, delay: 0.06 });
  tone({ freq: 1760, seconds: 0.2, type: 'sine', gain: 0.1, delay: 0.12 });
}

export function playMissSplash() {
  tone({ freq: 220, endFreq: 70, seconds: 0.14, type: 'sine', gain: 0.1 });
}

export function playStingBuzz() {
  tone({ freq: 160, endFreq: 90, seconds: 0.3, type: 'sawtooth', gain: 0.18 });
  tone({ freq: 165, endFreq: 95, seconds: 0.3, type: 'square', gain: 0.08 });
}

export function playHeronScreech() {
  tone({ freq: 1400, endFreq: 500, seconds: 0.35, type: 'sawtooth', gain: 0.12 });
}

export function playWaveHorn() {
  tone({ freq: 330, seconds: 0.14, type: 'triangle', gain: 0.14 });
  tone({ freq: 494, seconds: 0.2, type: 'triangle', gain: 0.14, delay: 0.1 });
}

export function playGameOver() {
  tone({ freq: 392, seconds: 0.22, type: 'triangle', gain: 0.16 });
  tone({ freq: 311, seconds: 0.22, type: 'triangle', gain: 0.16, delay: 0.18 });
  tone({ freq: 233, seconds: 0.4, type: 'triangle', gain: 0.16, delay: 0.36 });
}
