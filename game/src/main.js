// MANGO PANIC — the game loop and the state machine: title, playing,
// paused, game over. It owns score, combo, lives and juice; the World owns
// the orchard and the Renderer owns the pixels.

import { CONFIG } from './config.js';
import { World } from './world.js';
import { drawGame } from './render.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';

export class MangoPanic {
  constructor(canvas, seed = 1) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.canvas.width = CONFIG.width;
    this.canvas.height = CONFIG.height;
    this.input = new Input(canvas);
    this.sounds = new SoundBank();
    this.world = new World(seed);
    this.phase = 'title'; // title | playing | paused | gameover
    this.score = 0;
    this.best = 0;
    try {
      this.best = Number(localStorage.getItem('mangoPanicBest') || 0) || 0;
    } catch {
      this.best = 0;
    }
    this.lives = CONFIG.startLives;
    this.combo = 0;
    this.particles = [];
    this.floaters = [];
    this.lastTime = 0;
    this.frozen = false; // screenshot staging: render one frame, stop
    this.shotName = null;
    this.world.startWaveBanner();
  }

  get multiplier() {
    return 1 + Math.min(
      CONFIG.maxComboMultiplier - 1,
      Math.floor(this.combo / CONFIG.comboPerStep),
    );
  }

  burst(x, y, color, count = 14, speed = 180) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.8);
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - 60,
        life: 0.55 + Math.random() * 0.25,
        maxLife: 0.8,
        color,
        size: 3 + Math.random() * 4,
      });
    }
  }

  floater(x, y, text, color = '#fff') {
    this.floaters.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
  }

  applyEvents(events) {
    for (const event of events) {
      if (event.type === 'catch') {
        this.combo++;
        const points = (event.kind === 'golden' ? CONFIG.goldenPoints : CONFIG.mangoPoints) * this.multiplier;
        this.score += points;
        this.floater(event.x, event.y - 24, `+${points}`, event.kind === 'golden' ? '#ffd700' : '#fff');
        this.burst(event.x, event.y, event.kind === 'golden' ? '#ffd700' : '#ffb300');
        if (event.kind === 'golden') this.sounds.golden();
        else this.sounds.catchFruit(this.combo);
      } else if (event.type === 'miss') {
        if (this.combo >= CONFIG.comboPerStep) {
          this.floater(event.x, CONFIG.groundY - 30, 'combo lost', '#ff8a65');
        }
        this.combo = 0;
        this.sounds.miss();
      } else if (event.type === 'rotten') {
        this.loseLife(event.x, event.y, 'rotten mango!');
        this.sounds.rotten();
      } else if (event.type === 'sting') {
        this.loseLife(event.x, event.y, 'stung!');
        this.sounds.sting();
      } else if (event.type === 'stingBlocked') {
        this.floater(event.x, event.y - 24, 'dodged!', '#fff');
      } else if (event.type === 'power') {
        const names = { wide: 'WIDE BASKET!', magnet: 'MAGNET!', slow: 'SLOW FALL!' };
        this.floater(event.x, event.y - 24, names[event.sub] || 'POWER!', '#ffeb3b');
        this.burst(event.x, event.y, '#fff59d', 18, 220);
        this.sounds.powerUp();
      } else if (event.type === 'waveClear') {
        const bonus = CONFIG.waveClearBonus * event.wave;
        this.score += bonus;
        this.floater(CONFIG.width / 2, 300, `WAVE BONUS +${bonus}`, '#ffd54f');
        this.sounds.waveClear();
      }
    }
  }

  loseLife(x, y, label) {
    this.lives--;
    this.combo = 0;
    this.floater(x, y - 24, label, '#ff5252');
    this.burst(x, y, '#ff5252', 20, 240);
    if (this.lives <= 0) this.endGame();
  }

  endGame() {
    this.phase = 'gameover';
    if (this.score > this.best) {
      this.best = this.score;
      try {
        localStorage.setItem('mangoPanicBest', String(this.best));
      } catch {
        // Private browsing: the best score just lives for the session.
      }
    }
    this.sounds.gameOver();
  }

  startGame() {
    this.world = new World((Math.random() * 1e9) | 0);
    this.score = 0;
    this.lives = CONFIG.startLives;
    this.combo = 0;
    this.particles = [];
    this.floaters = [];
    this.phase = 'playing';
    this.world.startWaveBanner();
    this.sounds.unlock();
    this.sounds.click();
  }

  update(dt) {
    if (this.phase !== 'playing') return;
    const events = this.world.update(dt, this.input);
    this.applyEvents(events);
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 420 * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const f of this.floaters) {
      f.y -= 42 * dt;
      f.life -= dt;
    }
    this.floaters = this.floaters.filter((f) => f.life > 0);
  }

  handleKeys() {
    const input = this.input;
    if (input.wasPressed('m')) {
      this.sounds.muted = !this.sounds.muted;
    }
    if (this.phase === 'title') {
      if (input.wasPressed('enter') || input.wasPressed(' ') || input.wasClicked()) {
        this.startGame();
      }
    } else if (this.phase === 'playing') {
      if (input.wasPressed('p') || input.wasPressed('escape')) {
        this.phase = 'paused';
        this.sounds.click();
      }
    } else if (this.phase === 'paused') {
      if (input.wasPressed('p') || input.wasPressed('escape') || input.wasClicked()) {
        this.phase = 'playing';
        this.sounds.click();
      }
    } else if (this.phase === 'gameover') {
      if (input.wasPressed('r') || input.wasPressed('enter') || input.wasClicked()) {
        this.startGame();
      }
    }
    input.consume();
  }

  render() {
    this.draw();
  }

  draw() {
    this.ctx.clearRect(0, 0, CONFIG.width, CONFIG.height);
    // Round joins keep stroked display type (GAME OVER, MANGO) spike-free.
    this.ctx.lineJoin = 'round';
    this.ctx.lineCap = 'round';
    drawGame(this.ctx, {
      world: this.world,
      particles: this.particles,
      floaters: this.floaters,
      phase: this.phase,
      score: this.score,
      best: this.best,
      lives: this.lives,
      maxLives: CONFIG.startLives,
      wave: this.world.wave,
      caughtThisWave: this.world.caughtThisWave,
      quota: this.world.quota,
      combo: this.combo,
      multiplier: this.multiplier,
      wideTimer: this.world.wideTimer,
      magnetTimer: this.world.magnetTimer,
      slowTimer: this.world.slowTimer,
    });
  }

  // The animation frame: input, one fixed world step, one frame.
  frame(now) {
    if (this.frozen) return;
    const dt = Math.min(0.05, (now - this.lastTime) / 1000 || 0.016);
    this.lastTime = now;
    this.handleKeys();
    if (this.phase === 'playing') this.update(dt);
    else this.world.time += dt; // the orchard keeps breathing on menus
    this.render();
    requestAnimationFrame((t) => this.frame(t));
  }

  run() {
    this.render();
    requestAnimationFrame((t) => {
      this.lastTime = t;
      this.frame(t);
    });
  }
}
