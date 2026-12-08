// js/arcade/sound.js - Zero-Dependency Web Audio Retro Arcade Sound Engine
export class ArcadeAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.volume = 0.35;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  tone(freq, endFreq, duration, type = 'square', vol = 0.4) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + duration);
    }
    gain.gain.setValueAtTime(this.volume * vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + duration);
  }

  noise(duration, filterFreq = 800, vol = 0.5) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * duration);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, t);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(this.volume * vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(t);
  }

  playClick() { this.tone(620, 880, 0.06, 'sine', 0.3); }
  playJump() { this.tone(240, 620, 0.14, 'triangle', 0.4); }
  playDoubleJump() { this.tone(380, 920, 0.16, 'sine', 0.45); }
  playCoin() {
    this.tone(987, 987, 0.06, 'square', 0.25);
    setTimeout(() => this.tone(1318, 1318, 0.14, 'square', 0.25), 55);
  }
  playLaser() { this.tone(950, 200, 0.09, 'sawtooth', 0.25); }
  playKick() { this.tone(170, 55, 0.11, 'sine', 0.7); }
  playSuperKick() {
    this.tone(220, 60, 0.18, 'sawtooth', 0.6);
    this.tone(600, 1200, 0.22, 'triangle', 0.35);
  }
  playExplosion() {
    this.noise(0.35, 500, 0.75);
    this.tone(120, 30, 0.32, 'sawtooth', 0.5);
  }
  playNitro() { this.tone(220, 840, 0.25, 'sawtooth', 0.3); }
  playPowerup() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => setTimeout(() => this.tone(n, n, 0.1, 'triangle', 0.35), i * 55));
  }
  playGoal() {
    const notes = [523, 659, 784, 1046, 1318];
    notes.forEach((n, i) => setTimeout(() => this.tone(n, n * 1.02, 0.18, 'square', 0.32), i * 80));
    this.noise(1.1, 1400, 0.35);
  }
  playGameOver() {
    const notes = [440, 392, 349, 261];
    notes.forEach((n, i) => setTimeout(() => this.tone(n, n * 0.96, 0.22, 'sawtooth', 0.32), i * 130));
  }
}

export const arcadeAudio = new ArcadeAudio();
