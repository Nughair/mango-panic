// MANGO PANIC — every sound is synthesized with WebAudio: no audio files,
// no network, and the pitch of a catch rises with the player's combo.

export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  // The first user gesture unlocks audio in the browser; until then every
  // call is a silent no-op, so headless screenshots never throw.
  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return;
    }
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      this.context = new Ctor();
    } catch {
      this.context = null;
    }
  }

  tone(freq, seconds, type = 'sine', volume = 0.12, when = 0, slideTo = null) {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime + when;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain).connect(this.context.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  // A catch blip that climbs a semitone per combo step — the reward sound.
  catchFruit(combo) {
    const step = Math.min(combo, 24);
    const freq = 520 * Math.pow(2, step / 12);
    this.tone(freq, 0.12, 'sine', 0.14);
    this.tone(freq * 2, 0.08, 'triangle', 0.05);
  }

  golden() {
    this.tone(880, 0.1, 'sine', 0.12);
    this.tone(1108, 0.1, 'sine', 0.12, 0.07);
    this.tone(1318, 0.18, 'sine', 0.12, 0.14);
  }

  powerUp() {
    this.tone(392, 0.1, 'triangle', 0.12);
    this.tone(523, 0.1, 'triangle', 0.12, 0.08);
    this.tone(659, 0.16, 'triangle', 0.12, 0.16);
  }

  // A wasp sting: a short angry buzz, pitch falling.
  sting() {
    this.tone(220, 0.25, 'sawtooth', 0.12, 0, 110);
    this.tone(110, 0.3, 'square', 0.06, 0.02, 55);
  }

  rotten() {
    this.tone(180, 0.2, 'square', 0.1, 0, 90);
  }

  miss() {
    this.tone(160, 0.12, 'sine', 0.06, 0, 120);
  }

  waveClear() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((freq, i) => this.tone(freq, 0.14, 'triangle', 0.12, i * 0.09));
  }

  gameOver() {
    const notes = [392, 330, 262, 196];
    notes.forEach((freq, i) => this.tone(freq, 0.3, 'triangle', 0.12, i * 0.16));
  }

  click() {
    this.tone(700, 0.05, 'square', 0.06);
  }
}
