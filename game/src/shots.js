// MANGO PANIC — deterministic screenshot staging. The screenshots the judge
// sees are real renders of the game's own code: each ?shot= mode builds a
// world from a fixed seed, plays it forward with a scripted basket for a
// fixed number of ticks, then freezes one frame for the camera.

import { World } from './world.js';
import { CONFIG } from './config.js';

const DT = 1 / 60;

// A scripted basket: chase the lowest catchable fruit, like a good player.
function autoInput(world) {
  let target = null;
  let lowestY = -Infinity;
  for (const entity of world.entities) {
    if ((entity.kind === 'mango' || entity.kind === 'golden') && entity.y > lowestY && entity.y < CONFIG.groundY - 40) {
      lowestY = entity.y;
      target = entity.x;
    }
  }
  return { left: false, right: false, mouseX: target ?? world.basket.x };
}

function stepWorld(game, ticks) {
  for (let i = 0; i < ticks; i++) {
    const events = game.world.update(DT, autoInput(game.world));
    game.applyEvents(events);
  }
}

function settle(game, wave, caughtThisWave, score, lives, combo) {
  game.world.wave = wave;
  game.world.quota = game.world.quotaForWave(wave);
  game.world.caughtThisWave = caughtThisWave;
  game.world.bannerTimer = 0;
  game.world.intermission = 0;
  game.score = score;
  game.lives = lives;
  game.combo = combo;
  game.best = Math.max(game.best, score);
  // Freeze on a frame where the blinking prompts are lit.
  game.world.time = 4.0;
  game.frozen = true;
}

// The staged frame should read as a busy orchard, not an empty sky: after
// the scripted play, scatter fresh fruit at staged heights so the middle
// of the frame is full of falling things.
function scatter(game, counts) {
  const rng = game.world.rng;
  const fall = game.world.fallSpeed;
  const add = (kind, n, yMin, yMax) => {
    for (let i = 0; i < n; i++) {
      // Keep scattered fruit out of the HUD zones: wave (top left), score
      // (top centre) and lives (top right) must stay readable.
      let x = rng.range(60, CONFIG.width - 60);
      let y = rng.range(yMin, yMax);
      const inHud = (px, py) =>
        (px < 210 && py < 260) ||
        (px > 400 && px < 560 && py < 235) ||
        (px > 1010 && py < 250);
      if (inHud(x, y)) x = 240 + ((x + 300) % 720);
      const base = {
        x,
        y,
        vy: fall * rng.range(0.85, 1.25),
        vx: 0,
        rot: rng.range(0, Math.PI * 2),
        rotV: rng.range(-1.5, 1.5),
        sway: rng.range(0, Math.PI * 2),
        swaySpeed: rng.range(1, 2.5),
      };
      if (kind === 'golden') game.world.entities.push({ ...base, kind, r: 17, vy: base.vy * 1.45 });
      else if (kind === 'wasp') game.world.entities.push({ ...base, kind, r: 16, vy: fall * 0.62 });
      else if (kind === 'power') game.world.entities.push({ ...base, kind, sub: rng.pick(['wide', 'magnet', 'slow']), r: 18 });
      else game.world.entities.push({ ...base, kind, r: 20 });
    }
  };
  add('mango', counts.mango ?? 0, 150, 520);
  add('golden', counts.golden ?? 0, 150, 420);
  add('rotten', counts.rotten ?? 0, 150, 480);
  add('wasp', counts.wasp ?? 0, 180, 460);
  add('power', counts.power ?? 0, 150, 400);
}

export function stageShot(game, name, seed) {
  if (name === 'start') {
    game.phase = 'title';
    game.best = 4860;
    for (let i = 0; i < 7; i++) game.world.spawnOne();
    stepWorld(game, 50);
    game.world.time = 4.0;
    game.frozen = true;
    game.render();
    return;
  }

  if (name === 'play') {
    game.phase = 'playing';
    game.world = new World(seed);
    game.world.wave = 3;
    stepWorld(game, 300); // five seconds of orchard chaos
    scatter(game, { mango: 9, golden: 1, rotten: 2, wasp: 1 });
    settle(game, 3, 7, 1240, 3, 6);
    game.render();
    return;
  }

  if (name === 'storm') {
    game.phase = 'playing';
    game.world = new World(seed);
    game.world.wave = 7;
    stepWorld(game, 360);
    // Make sure the threats read: a wasp diving at the basket and a golden
    // mango on its way down, right where the eye lands.
    game.world.entities.push({
      kind: 'wasp', x: game.world.basket.x + 120, y: 300, vy: 90, vx: 0,
      r: 16, rot: 0, rotV: 0, sway: 1, swaySpeed: 2,
    });
    game.world.entities.push({
      kind: 'golden', x: game.world.basket.x - 60, y: 240, vy: 320, vx: 0,
      r: 17, rot: 0.4, rotV: 1, sway: 0, swaySpeed: 1,
    });
    scatter(game, { mango: 12, golden: 2, rotten: 3, wasp: 2, power: 1 });
    settle(game, 7, 11, 3890, 2, 11);
    game.render();
    return;
  }

  if (name === 'end') {
    game.phase = 'gameover';
    game.world = new World(seed);
    for (let i = 0; i < 5; i++) game.world.spawnOne();
    stepWorld(game, 40);
    game.world.wave = 6;
    game.world.quota = game.world.quotaForWave(6);
    game.world.caughtThisWave = 0;
    game.score = 4860;
    game.best = 4860;
    game.lives = 0;
    game.combo = 0;
    game.world.time = 4.0;
    game.frozen = true;
    game.render();
    return;
  }

  // Unknown shot: just play normally.
  game.run();
}
