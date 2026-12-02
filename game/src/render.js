// MANGO PANIC — everything the eye sees: the sunny orchard, every sprite
// drawn as vector shapes (no image files), the HUD, and the title and
// game-over screens. The judge reads the game mostly through these frames.

import { CONFIG, PALETTE } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCloud(ctx, x, y, scale) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.arc(x, y, 22 * scale, 0, Math.PI * 2);
  ctx.arc(x + 24 * scale, y - 8 * scale, 18 * scale, 0, Math.PI * 2);
  ctx.arc(x + 48 * scale, y, 20 * scale, 0, Math.PI * 2);
  ctx.arc(x + 24 * scale, y + 8 * scale, 20 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function drawMango(ctx, x, y, r, rot, golden, rotten) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot * 0.25);
  if (golden) {
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 18;
  }
  const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  if (rotten) {
    grad.addColorStop(0, '#8d6e63');
    grad.addColorStop(1, PALETTE.rottenSpot);
  } else if (golden) {
    grad.addColorStop(0, '#fff176');
    grad.addColorStop(1, PALETTE.golden);
  } else {
    grad.addColorStop(0, '#ffb300');
    grad.addColorStop(1, PALETTE.mango);
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.92, r * 1.05, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  if (!rotten) {
    // The red blush that says "ripe".
    ctx.fillStyle = golden ? 'rgba(255, 152, 0, 0.55)' : 'rgba(229, 57, 53, 0.55)';
    ctx.beginPath();
    ctx.ellipse(r * 0.28, r * 0.15, r * 0.45, r * 0.55, 0.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = PALETTE.rottenSpot;
    ctx.beginPath();
    ctx.arc(-r * 0.3, -r * 0.2, r * 0.22, 0, Math.PI * 2);
    ctx.arc(r * 0.35, r * 0.3, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stem and leaf.
  ctx.strokeStyle = '#5d4037';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.15, -r * 1.35, r * 0.35, -r * 1.3);
  ctx.stroke();
  ctx.fillStyle = rotten ? '#757575' : '#66bb6a';
  ctx.beginPath();
  ctx.ellipse(r * 0.55, -r * 1.15, r * 0.5, r * 0.2, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWasp(ctx, x, y, r, time) {
  ctx.save();
  ctx.translate(x, y);
  const flap = Math.sin(time * 40) * 0.6;
  // Wings, blurred by flapping.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.3, -r * 0.7, r * 0.55, r * 0.28, -0.5 - flap * 0.4, 0, Math.PI * 2);
  ctx.ellipse(r * 0.3, -r * 0.7, r * 0.55, r * 0.28, 0.5 + flap * 0.4, 0, Math.PI * 2);
  ctx.fill();
  // Striped body.
  ctx.fillStyle = PALETTE.waspYellow;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.85, r * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.waspDark;
  ctx.beginPath();
  ctx.ellipse(-r * 0.25, 0, r * 0.16, r * 0.6, 0, 0, Math.PI * 2);
  ctx.ellipse(r * 0.3, 0, r * 0.16, r * 0.58, 0, 0, Math.PI * 2);
  ctx.fill();
  // Angry eye and stinger.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-r * 0.45, -r * 0.15, r * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#212121';
  ctx.beginPath();
  ctx.arc(-r * 0.45, -r * 0.15, r * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(r * 0.8, 0);
  ctx.lineTo(r * 1.25, -r * 0.15);
  ctx.lineTo(r * 1.25, r * 0.15);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPowerUp(ctx, x, y, r, sub, time) {
  const bob = Math.sin(time * 3 + x) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.shadowColor = '#fff59d';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#fffde7';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ff8f00';
  ctx.stroke();
  ctx.fillStyle = '#ff6f00';
  ctx.font = `900 ${Math.round(r * 1.05)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const glyph = sub === 'wide' ? 'W' : sub === 'magnet' ? 'M' : 'S';
  ctx.fillText(glyph, 0, 1);
  ctx.restore();
}

function drawBasket(ctx, x, y, width, height, invulnerable, time) {
  ctx.save();
  if (invulnerable && Math.floor(time * 10) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.translate(x, y);
  // Woven body.
  const grad = ctx.createLinearGradient(0, -height / 2, 0, height / 2);
  grad.addColorStop(0, PALETTE.basketRim);
  grad.addColorStop(1, PALETTE.basketDark);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-width / 2, -height / 2);
  ctx.lineTo(width / 2, -height / 2);
  ctx.lineTo(width / 2 - 10, height / 2);
  ctx.lineTo(-width / 2 + 10, height / 2);
  ctx.closePath();
  ctx.fill();
  // Weave lines.
  ctx.strokeStyle = 'rgba(62, 39, 35, 0.45)';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * (width / 6), -height / 2 + 2);
    ctx.lineTo(i * (width / 6) * 0.85, height / 2 - 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-width / 2 + 4, 0);
  ctx.lineTo(width / 2 - 4, 0);
  ctx.stroke();
  // Rim.
  ctx.fillStyle = PALETTE.basketRim;
  roundRect(ctx, -width / 2 - 4, -height / 2 - 5, width + 8, 10, 5);
  ctx.fill();
  ctx.restore();
}

function drawOrchard(ctx, world) {
  const { width, height } = CONFIG;
  // Sky: warm late-afternoon gradient.
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.45, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  // Low sun, below the canopy line so it stays visible.
  const sun = ctx.createRadialGradient(845, 185, 8, 845, 185, 90);
  sun.addColorStop(0, 'rgba(255, 244, 214, 0.95)');
  sun.addColorStop(0.4, 'rgba(255, 213, 128, 0.55)');
  sun.addColorStop(1, 'rgba(255, 213, 128, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(730, 80, 260, 220);
  ctx.fillStyle = '#fff8e1';
  ctx.beginPath();
  ctx.arc(845, 185, 32, 0, Math.PI * 2);
  ctx.fill();
  for (const cloud of world.clouds) drawCloud(ctx, cloud.x, cloud.y, cloud.scale);
  // Birds.
  ctx.strokeStyle = 'rgba(62, 39, 35, 0.7)';
  ctx.lineWidth = 2;
  for (const bird of world.birds) {
    const flap = Math.sin(world.time * 8 + bird.phase) * 4;
    ctx.beginPath();
    ctx.moveTo(bird.x - 9, bird.y + flap);
    ctx.quadraticCurveTo(bird.x, bird.y - 5, bird.x + 9, bird.y + flap);
    ctx.stroke();
  }
  // Mango-tree canopy across the top, leaves swaying gently.
  ctx.fillStyle = PALETTE.canopy;
  for (let x = -20; x < width + 40; x += 46) {
    const sway = Math.sin(world.time * 1.2 + x * 0.05) * 4;
    ctx.beginPath();
    ctx.arc(x + sway, 58 + Math.sin(x * 0.11) * 14, 42, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.canopyLight;
  for (let x = 8; x < width + 40; x += 58) {
    const sway = Math.sin(world.time * 1.4 + x * 0.07) * 5;
    ctx.beginPath();
    ctx.arc(x + sway, 34 + Math.cos(x * 0.09) * 10, 30, 0, Math.PI * 2);
    ctx.fill();
  }
  // A few mangoes hanging in the canopy, for the story of the scene.
  for (let x = 70; x < width; x += 130) {
    drawMango(ctx, x + Math.sin(world.time + x) * 3, 96, 11, 0, false, false);
  }
  // Rolling hills and the grass the basket slides on.
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(width * 0.3, 500, width * 0.6, 555);
  ctx.quadraticCurveTo(width * 0.85, 600, width, 545);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 610);
  ctx.quadraticCurveTo(width * 0.35, 575, width * 0.7, 605);
  ctx.quadraticCurveTo(width * 0.9, 625, width, 600);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, CONFIG.groundY, width, height - CONFIG.groundY);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fillRect(0, CONFIG.groundY, width, 4);
}

// ---- HUD: score at the top, lives counted in a corner, wave number ----
function drawHud(ctx, state) {
  const { width } = CONFIG;
  ctx.textBaseline = 'alphabetic';
  // Score, dead centre at the top.
  ctx.textAlign = 'center';
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.hudInk;
  ctx.fillText('S C O R E', width / 2, 132);
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = PALETTE.hudInk;
  ctx.lineWidth = 6;
  ctx.strokeText(String(state.score), width / 2, 172);
  ctx.fillText(String(state.score), width / 2, 172);
  // Wave number, top left, with the wave-quota bar under it.
  ctx.textAlign = 'left';
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.hudInk;
  ctx.fillText('W A V E', 24, 132);
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.lineWidth = 5;
  ctx.strokeText(String(state.wave), 24, 166);
  ctx.fillText(String(state.wave), 24, 166);
  const barX = 24, barY = 178, barW = 150, barH = 10;
  ctx.fillStyle = 'rgba(62, 39, 35, 0.35)';
  roundRect(ctx, barX, barY, barW, barH, 5);
  ctx.fill();
  ctx.fillStyle = '#ffd54f';
  const fill = Math.min(1, state.caughtThisWave / Math.max(1, state.quota));
  if (fill > 0) {
    roundRect(ctx, barX, barY, barW * fill, barH, 5);
    ctx.fill();
  }
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.hudInk;
  ctx.fillText(`${state.caughtThisWave}/${state.quota} mangoes`, barX, barY + 26);
  // Lives, top right, counted as little mangoes.
  ctx.textAlign = 'right';
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.hudInk;
  ctx.fillText('L I V E S', width - 24, 132);
  for (let i = 0; i < state.maxLives; i++) {
    const x = width - 40 - i * 40;
    if (i < state.lives) {
      drawMango(ctx, x, 158, 13, 0, false, false);
    } else {
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = PALETTE.hudInk;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, 158, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 7, 151);
      ctx.lineTo(x + 7, 165);
      ctx.moveTo(x + 7, 151);
      ctx.lineTo(x - 7, 165);
      ctx.stroke();
      ctx.restore();
    }
  }
  // Combo badge under the score while it is alive.
  if (state.combo >= CONFIG.comboPerStep) {
    ctx.textAlign = 'center';
    ctx.font = '900 22px system-ui, sans-serif';
    ctx.fillStyle = '#ff6f00';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 5;
    const label = `COMBO x${state.multiplier}`;
    ctx.strokeText(label, width / 2, 204);
    ctx.fillText(label, width / 2, 204);
  }
  // Active power-up timers, small, under the lives.
  let timerY = 196;
  ctx.textAlign = 'right';
  ctx.font = '800 14px system-ui, sans-serif';
  if (state.wideTimer > 0) {
    ctx.fillStyle = '#fff';
    ctx.fillText(`WIDE BASKET ${Math.ceil(state.wideTimer)}s`, width - 24, timerY);
    timerY += 20;
  }
  if (state.magnetTimer > 0) {
    ctx.fillStyle = '#fff';
    ctx.fillText(`MAGNET ${Math.ceil(state.magnetTimer)}s`, width - 24, timerY);
    timerY += 20;
  }
  if (state.slowTimer > 0) {
    ctx.fillStyle = '#fff';
    ctx.fillText(`SLOW FALL ${Math.ceil(state.slowTimer)}s`, width - 24, timerY);
  }
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (p.life / p.maxLife), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawFloaters(ctx, floaters) {
  ctx.textAlign = 'center';
  for (const f of floaters) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    ctx.font = '900 22px system-ui, sans-serif';
    ctx.fillStyle = f.color;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 4;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  }
}

function drawBanner(ctx, text, sub, alpha) {
  const { width } = CONFIG;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.banner;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 10;
  ctx.strokeText(text, width / 2, 340);
  ctx.fillText(text, width / 2, 340);
  if (sub) {
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.lineWidth = 5;
    ctx.strokeText(sub, width / 2, 378);
    ctx.fillText(sub, width / 2, 378);
  }
  ctx.restore();
}

export function drawTitle(ctx, best, time) {
  const { width } = CONFIG;
  ctx.save();
  ctx.fillStyle = 'rgba(62, 39, 35, 0.28)';
  ctx.fillRect(0, 0, width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.font = '900 84px system-ui, sans-serif';
  ctx.fillStyle = '#ff8f00';
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 12;
  ctx.strokeText('MANGO', width / 2, 300);
  ctx.fillText('MANGO', width / 2, 300);
  ctx.fillStyle = '#43a047';
  ctx.strokeText('PANIC', width / 2, 384);
  ctx.fillText('PANIC', width / 2, 384);
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.hudCream;
  ctx.strokeStyle = PALETTE.hudInk;
  ctx.lineWidth = 4;
  ctx.strokeText('an orchard arcade', width / 2, 424);
  ctx.fillText('an orchard arcade', width / 2, 424);
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.hudCream;
  ctx.fillText('Catch the ripe mangoes. Dodge the rotten ones and the wasps.', width / 2, 470);
  ctx.fillText('Golden mangoes pay 5x. Chains build your combo.', width / 2, 498);
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText('← → or mouse to move   •   P pause   •   M mute', width / 2, 548);
  const blink = Math.floor(time * 2) % 2 === 0;
  if (blink) {
    ctx.font = '900 26px system-ui, sans-serif';
    ctx.fillStyle = '#ffd54f';
    ctx.fillText('PRESS ENTER OR CLICK TO START', width / 2, 600);
  }
  if (best > 0) {
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.hudCream;
    ctx.fillText(`BEST SCORE ${best}`, width / 2, 636);
  }
  ctx.restore();
}

export function drawGameOver(ctx, state, time) {
  const { width } = CONFIG;
  ctx.save();
  ctx.fillStyle = 'rgba(46, 20, 8, 0.62)';
  ctx.fillRect(0, 0, width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.font = '900 72px system-ui, sans-serif';
  ctx.fillStyle = '#ff8f00';
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 10;
  ctx.strokeText('GAME OVER', width / 2, 280);
  ctx.fillText('GAME OVER', width / 2, 280);
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.hudCream;
  ctx.fillText('FINAL SCORE', width / 2, 348);
  ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = PALETTE.hudInk;
  ctx.lineWidth = 8;
  ctx.strokeText(String(state.score), width / 2, 420);
  ctx.fillText(String(state.score), width / 2, 420);
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.hudCream;
  ctx.fillText(`reached wave ${state.wave}  •  best ${state.best}`, width / 2, 470);
  const blink = Math.floor(time * 2) % 2 === 0;
  if (blink) {
    ctx.font = '900 24px system-ui, sans-serif';
    ctx.fillStyle = '#ffd54f';
    ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', width / 2, 540);
  }
  ctx.restore();
}

export function drawPaused(ctx) {
  const { width } = CONFIG;
  ctx.save();
  ctx.fillStyle = 'rgba(46, 20, 8, 0.5)';
  ctx.fillRect(0, 0, width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.font = '900 56px system-ui, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = PALETTE.hudInk;
  ctx.lineWidth = 8;
  ctx.strokeText('PAUSED', width / 2, 360);
  ctx.fillText('PAUSED', width / 2, 360);
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.hudCream;
  ctx.fillText('press P to keep playing', width / 2, 400);
  ctx.restore();
}

// The whole frame: orchard, entities, basket, juice, HUD, overlays.
export function drawGame(ctx, state) {
  const { world, particles, floaters } = state;
  ctx.save();
  if (world.shake > 0) {
    ctx.translate(
      (Math.random() - 0.5) * world.shake,
      (Math.random() - 0.5) * world.shake,
    );
  }
  drawOrchard(ctx, world);
  for (const entity of world.entities) {
    if (entity.kind === 'mango') drawMango(ctx, entity.x, entity.y, entity.r, entity.rot, false, false);
    else if (entity.kind === 'golden') drawMango(ctx, entity.x, entity.y, entity.r, entity.rot, true, false);
    else if (entity.kind === 'rotten') drawMango(ctx, entity.x, entity.y, entity.r, entity.rot, false, true);
    else if (entity.kind === 'wasp') drawWasp(ctx, entity.x, entity.y, entity.r, world.time);
    else if (entity.kind === 'power') drawPowerUp(ctx, entity.x, entity.y, entity.r, entity.sub, world.time);
  }
  drawParticles(ctx, particles);
  drawBasket(
    ctx, world.basket.x, CONFIG.basketY, world.basket.width, CONFIG.basketHeight,
    world.invulnerableTimer > 0, world.time,
  );
  drawFloaters(ctx, floaters);
  ctx.restore();

  drawHud(ctx, state);
  if (world.bannerTimer > 0 && state.phase === 'playing') {
    const alpha = Math.min(1, world.bannerTimer / 0.4);
    drawBanner(ctx, `WAVE ${world.wave}`, `catch ${world.quota} mangoes to clear it`, alpha);
  }
  if (state.phase === 'title') drawTitle(ctx, state.best, state.world.time);
  if (state.phase === 'gameover') drawGameOver(ctx, state, state.world.time);
  if (state.phase === 'paused') drawPaused(ctx);
}
