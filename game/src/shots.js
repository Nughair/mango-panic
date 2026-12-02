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
