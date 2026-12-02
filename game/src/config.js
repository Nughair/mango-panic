// MANGO PANIC — tuning and palette. One place for every number the game
// balances on, so the wave director, the renderer and the HUD all agree.

export const CONFIG = {
  width: 960,
  height: 720,
  groundY: 648, // top of the grass strip the basket slides on
  basketY: 622, // basket centre height
  basketWidth: 110,
  basketHeight: 26,
  basketSpeed: 560, // px per second
  wideWidth: 168,
  wideSeconds: 10,
  magnetSeconds: 8,
  magnetRadius: 190,
  slowSeconds: 8,
  slowFactor: 0.6,
  invulnerableSeconds: 1.5,
  startLives: 3,
  maxComboMultiplier: 8,
  comboPerStep: 5, // every 5 straight catches the multiplier grows by 1
  mangoPoints: 10,
  goldenPoints: 50,
  waveClearBonus: 250, // times the wave number just cleared
  // Spawn weights per kind; wasps join from wave 2, power-ups from wave 2.
  spawnWeights: { mango: 0.62, golden: 0.06, rotten: 0.16, wasp: 0.10, power: 0.06 },
  baseFallSpeed: 140, // px/s at wave 1
  fallSpeedPerWave: 22,
  baseSpawnInterval: 1.05, // seconds at wave 1
  spawnIntervalPerWave: 0.07,
  minSpawnInterval: 0.34,
  quotaBase: 10, // mangoes to catch to clear wave 1
  quotaPerWave: 3,
};

// Warm orchard palette — sunny, high-contrast, deliberately NOT neon.
export const PALETTE = {
  skyTop: '#ffd98e',
  skyMid: '#ffb347',
  skyBottom: '#ffeec2',
  hillFar: '#8bc34a',
  hillNear: '#689f38',
  grass: '#558b2f',
  canopy: '#2e7d32',
  canopyLight: '#43a047',
  trunk: '#6d4c41',
  mango: '#ff8f00',
  mangoBlush: '#e53935',
  golden: '#ffd700',
  rotten: '#6d4c41',
  rottenSpot: '#4e342e',
  waspYellow: '#ffc107',
  waspDark: '#212121',
  basket: '#8d6e63',
  basketDark: '#6d4c41',
  basketRim: '#a1887f',
  hudInk: '#3e2723',
  hudCream: '#fff8e1',
  banner: '#ff6f00',
};
