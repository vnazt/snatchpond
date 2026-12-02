// SNATCHPOND tuning: field size, frog and tongue physics, prey table, pond escalation, palette.

export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;

export const FROG = {
  x: 640,
  y: 648,
  radius: 46,
  mouthX: 640,
  mouthY: 618,
};

export const TONGUE = {
  maxRange: 600,
  extendSpeed: 2600,
  retractSpeed: 1900,
  holdSeconds: 0.05,
  stickySeconds: 0.45,
  tipRadius: 17,
};

export const RUN = {
  lives: 3,
  comboCap: 5,
  comboWindowSeconds: 4,
  invulnerableSeconds: 1.2,
  extraLifeBase: 1200,
  extraLifeGrowth: 1.6,
  extraLifeMax: 3,
  maxLives: 6,
};

export const PREY_KINDS = {
  fly:       { points: 10, radius: 15, speed: 95,  label: 'Housefly' },
  moth:      { points: 15, radius: 18, speed: 62,  label: 'Dusk Moth' },
  dragonfly: { points: 25, radius: 16, speed: 215, label: 'Dragonfly' },
  golden:    { points: 50, radius: 15, speed: 165, label: 'Golden Fly' },
  beetle:    { points: 20, radius: 20, speed: 74,  label: 'Armored Beetle' },
  wasp:      { points: 0,  radius: 17, speed: 128, label: 'Wasp' },
};

export const PALETTE = {
  waterDeep: '#06222b',
  waterMid: '#0a3542',
  waterLight: '#11505f',
  sunset: '#ff9e5e',
  sunsetSoft: '#ffd9a0',
  lily: '#1d7a4f',
  lilyDark: '#145c3a',
  frogBody: '#57c84b',
  frogBelly: '#d8f7b0',
  frogDark: '#2e7d32',
  tongue: '#ff6b9d',
  tongueTip: '#ff9ec4',
  hudText: '#ffffff',
  hudShadow: 'rgba(2, 20, 26, 0.85)',
  gold: '#ffd23e',
  danger: '#ff5252',
  combo: '#ffe66d',
};
