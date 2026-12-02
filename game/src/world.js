// MANGO PANIC — the orchard itself: falling fruit, wasps, power-ups, the
// wave director and every collision. It knows nothing about score or sound;
// it reports events and the game loop decides what they are worth.

import { CONFIG } from './config.js';
import { makeRng } from './random.js';

const POWER_KINDS = ['wide', 'magnet', 'slow'];

export class World {
  constructor(seed = 1) {
    this.rng = makeRng(seed);
    this.time = 0;
    this.entities = []; // {kind, sub, x, y, vy, vx, r, rot, rotV, sway, swaySpeed, caught}
    this.basket = {
      x: CONFIG.width / 2,
      width: CONFIG.basketWidth,
      targetX: null,
    };
    this.wave = 1;
    this.caughtThisWave = 0;
    this.quota = this.quotaForWave(1);
    this.spawnTimer = 0.6;
    this.bannerTimer = 0; // seconds left of the WAVE N banner
    this.intermission = 0; // seconds of no spawning between waves
    this.wideTimer = 0;
    this.magnetTimer = 0;
    this.slowTimer = 0;
    this.invulnerableTimer = 0;
    this.shake = 0; // screen-shake magnitude, decays
    this.birds = []; // ambient decoration: {x, y, speed, phase}
    this.clouds = [];
    for (let i = 0; i < 5; i++) {
      this.clouds.push({
        x: this.rng.range(0, CONFIG.width),
        y: this.rng.range(30, 170),
        speed: this.rng.range(6, 16),
        scale: this.rng.range(0.7, 1.4),
      });
    }
  }

  quotaForWave(wave) {
    return CONFIG.quotaBase + CONFIG.quotaPerWave * (wave - 1);
  }

  get slowFactor() {
    return this.slowTimer > 0 ? CONFIG.slowFactor : 1;
  }

  get fallSpeed() {
    return (CONFIG.baseFallSpeed + CONFIG.fallSpeedPerWave * (this.wave - 1)) * this.slowFactor;
  }

  get spawnInterval() {
    return Math.max(
      CONFIG.minSpawnInterval,
      CONFIG.baseSpawnInterval - CONFIG.spawnIntervalPerWave * (this.wave - 1),
    );
  }

  spawnOne() {
    const weights = { ...CONFIG.spawnWeights };
    if (this.wave < 2) {
      weights.wasp = 0;
      weights.power = 0.02;
    }
    const kind = this.rng.weighted(weights);
    const base = {
      x: this.rng.range(50, CONFIG.width - 50),
      y: -30,
      vy: this.fallSpeed * this.rng.range(0.85, 1.25),
      vx: 0,
      rot: this.rng.range(0, Math.PI * 2),
      rotV: this.rng.range(-1.5, 1.5),
      sway: this.rng.range(0, Math.PI * 2),
      swaySpeed: this.rng.range(1, 2.5),
    };
    if (kind === 'mango' || kind === 'rotten') {
      this.entities.push({ ...base, kind, r: 20 });
    } else if (kind === 'golden') {
      this.entities.push({ ...base, kind, r: 17, vy: base.vy * 1.45 });
    } else if (kind === 'wasp') {
      this.entities.push({
        ...base, kind, r: 16, vy: this.fallSpeed * 0.62, vx: 0,
      });
    } else {
      this.entities.push({
        ...base, kind: 'power', sub: this.rng.pick(POWER_KINDS), r: 18,
      });
    }
  }

  startWaveBanner() {
    this.bannerTimer = 1.6;
  }

  // Move the basket: keyboard slides it, the mouse drags it by target.
  moveBasket(dt, input) {
    const basket = this.basket;
    const half = basket.width / 2;
    if (input.mouseX !== null && !input.left && !input.right) {
      basket.targetX = input.mouseX;
      const dx = basket.targetX - basket.x;
      basket.x += dx * Math.min(1, dt * 18);
    } else {
      basket.targetX = null;
      if (input.left) basket.x -= CONFIG.basketSpeed * dt;
      if (input.right) basket.x += CONFIG.basketSpeed * dt;
    }
    basket.x = Math.max(half, Math.min(CONFIG.width - half, basket.x));
    basket.width = this.wideTimer > 0 ? CONFIG.wideWidth : CONFIG.basketWidth;
  }

  // One fixed step. Returns the events of this step for the game loop.
  update(dt, input) {
    const events = [];
    this.time += dt;
    if (this.bannerTimer > 0) this.bannerTimer -= dt;
    if (this.intermission > 0) this.intermission -= dt;
    if (this.wideTimer > 0) this.wideTimer -= dt;
    if (this.magnetTimer > 0) this.magnetTimer -= dt;
    if (this.slowTimer > 0) this.slowTimer -= dt;
    if (this.invulnerableTimer > 0) this.invulnerableTimer -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 26);

    for (const cloud of this.clouds) {
      cloud.x += cloud.speed * dt;
      if (cloud.x > CONFIG.width + 90) cloud.x = -90;
    }
    if (this.rng.next() < dt * 0.12 && this.birds.length < 3) {
      this.birds.push({
        x: -40, y: this.rng.range(60, 200),
        speed: this.rng.range(50, 90), phase: this.rng.range(0, 6),
      });
    }
    for (const bird of this.birds) bird.x += bird.speed * dt;
    this.birds = this.birds.filter((bird) => bird.x < CONFIG.width + 60);

    this.moveBasket(dt, input);

    if (this.intermission <= 0) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnOne();
        this.spawnTimer = this.spawnInterval * this.rng.range(0.75, 1.25);
      }
    }

    const basket = this.basket;
    const basketTop = CONFIG.basketY - CONFIG.basketHeight / 2;
    const basketBottom = CONFIG.basketY + CONFIG.basketHeight / 2;
    const survivors = [];

    for (const entity of this.entities) {
      entity.sway += entity.swaySpeed * dt;
      entity.rot += entity.rotV * dt;
      if (entity.kind === 'wasp') {
        // Wasps drift sideways and, from wave 4, lean toward the basket.
        entity.x += Math.sin(entity.sway * 2) * 42 * dt;
        if (this.wave >= 4) {
          entity.x += Math.sign(basket.x - entity.x) * 26 * dt;
        }
      } else if (this.magnetTimer > 0 && Math.abs(entity.x - basket.x) < CONFIG.magnetRadius) {
        entity.x += Math.sign(basket.x - entity.x) * 150 * dt;
      }
      entity.y += entity.vy * dt;

      const inBasketX = Math.abs(entity.x - basket.x) < basket.width / 2 + entity.r * 0.55;
      const inBasketY = entity.y + entity.r > basketTop && entity.y - entity.r < basketBottom;
      if (inBasketX && inBasketY && entity.y < CONFIG.groundY) {
        if (entity.kind === 'mango' || entity.kind === 'golden') {
          events.push({ type: 'catch', kind: entity.kind, x: entity.x, y: entity.y });
          this.caughtThisWave++;
          if (this.caughtThisWave >= this.quota) {
            events.push({ type: 'waveClear', wave: this.wave });
            this.wave++;
            this.caughtThisWave = 0;
            this.quota = this.quotaForWave(this.wave);
            this.intermission = 1.4;
            this.startWaveBanner();
          }
        } else if (entity.kind === 'rotten') {
          events.push({ type: 'rotten', x: entity.x, y: entity.y });
        } else if (entity.kind === 'wasp') {
          if (this.invulnerableTimer <= 0) {
            events.push({ type: 'sting', x: entity.x, y: entity.y });
            this.invulnerableTimer = CONFIG.invulnerableSeconds;
            this.shake = 14;
          } else {
            events.push({ type: 'stingBlocked', x: entity.x, y: entity.y });
          }
        } else if (entity.kind === 'power') {
          events.push({ type: 'power', sub: entity.sub, x: entity.x, y: entity.y });
          if (entity.sub === 'wide') this.wideTimer = CONFIG.wideSeconds;
          if (entity.sub === 'magnet') this.magnetTimer = CONFIG.magnetSeconds;
          if (entity.sub === 'slow') this.slowTimer = CONFIG.slowSeconds;
        }
        continue; // caught things leave the field
      }

      if (entity.y - entity.r > CONFIG.groundY + 30) {
        if (entity.kind === 'mango' || entity.kind === 'golden') {
          events.push({ type: 'miss', kind: entity.kind, x: entity.x });
        }
        continue; // things that hit the grass are gone
      }
      survivors.push(entity);
    }
    this.entities = survivors;
    return events;
  }
}
