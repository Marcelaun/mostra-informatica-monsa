/**
 * Procedural Web Audio API Sound System for X1 Soccer 3D
 * Generates all SFX procedurally with zero external asset dependencies!
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.isInitialized = false;
  }

  init() {
    if (this.isInitialized) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      this.isInitialized = true;
    } catch (e) {
      console.warn('Web Audio not supported:', e);
    }
  }

  ensureContext() {
    if (!this.isInitialized) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }

  // Chute na bola (punchy soccer kick sound)
  playKick(power = 0.5) {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // Transient click for leather contact
    const clickOsc = this.ctx.createOscillator();
    const clickGain = this.ctx.createGain();

    const startFreq = 160 + power * 80;
    osc.frequency.setValueAtTime(startFreq, t);
    osc.frequency.exponentialRampToValueAtTime(35, t + 0.12);

    gain.gain.setValueAtTime(0.7 * Math.min(1.2, power + 0.3), t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(300, t);
    clickOsc.frequency.exponentialRampToValueAtTime(60, t + 0.03);
    clickGain.gain.setValueAtTime(0.5, t);
    clickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.03);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    clickOsc.connect(clickGain);
    clickGain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.15);
    clickOsc.start(t);
    clickOsc.stop(t + 0.04);
  }

  // Quique da bola no gramado
  playBounce(intensity = 0.5) {
    if (this.isMuted || intensity < 0.08) return;
    this.ensureContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.frequency.setValueAtTime(90, t);
    osc.frequency.exponentialRampToValueAtTime(30, t + 0.07);

    gain.gain.setValueAtTime(0.3 * Math.min(1, intensity), t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.08);
  }

  // Bola na trave (Metálico CLANG!)
  playPostHit() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const freqs = [520, 880, 1420, 2150];

    freqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      const decay = 0.3 + idx * 0.15;
      gain.gain.setValueAtTime(0.4 / (idx + 1), t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + decay);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + decay);
    });
  }

  // Bola na rede (ruído filtrado macio)
  playNetSwish() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.4));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, t);
    filter.frequency.exponentialRampToValueAtTime(200, t + 0.2);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(t);
  }

  // Apito do árbitro (Dois tons em vibrato)
  playWhistle(isDouble = false) {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const playSingleTone = (startTime, duration) => {
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const gain = this.ctx.createGain();

      // Vibrato
      lfo.frequency.setValueAtTime(32, startTime);
      lfoGain.gain.setValueAtTime(25, startTime);
      lfo.connect(lfoGain);

      osc1.frequency.setValueAtTime(2450, startTime);
      osc2.frequency.setValueAtTime(2780, startTime);
      lfoGain.connect(osc1.frequency);
      lfoGain.connect(osc2.frequency);

      gain.gain.setValueAtTime(0.01, startTime);
      gain.gain.linearRampToValueAtTime(0.35, startTime + 0.03);
      gain.gain.setValueAtTime(0.35, startTime + duration - 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      lfo.start(startTime);
      osc1.start(startTime);
      osc2.start(startTime);

      lfo.stop(startTime + duration);
      osc1.stop(startTime + duration);
      osc2.stop(startTime + duration);
    };

    const now = this.ctx.currentTime;
    if (isDouble) {
      playSingleTone(now, 0.18);
      playSingleTone(now + 0.24, 0.35);
    } else {
      playSingleTone(now, 0.3);
    }
  }

  // Carrinho / Desarme (Slide tackle)
  playTackle() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.25;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / bufferSize);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(650, t);
    filter.Q.setValueAtTime(1.5, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.25);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(t);
  }

  // Comemoração de Gol (Sirene/Corneta + Fanfarra)
  playGoalCelebration() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    this.playWhistle(true);

    const t = this.ctx.currentTime + 0.1;
    // Horn chords
    const notes = [261.63, 329.63, 392.00, 523.25]; // C major triad
    notes.forEach((freq) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1200, t);

      gain.gain.setValueAtTime(0.12, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.4);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.6);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 1.7);
    });

    // Crowd roar simulation
    const crowdBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 2.5, this.ctx.sampleRate);
    const crowdData = crowdBuffer.getChannelData(0);
    for (let i = 0; i < crowdData.length; i++) {
      crowdData[i] = (Math.random() * 2 - 1);
    }
    const crowdNoise = this.ctx.createBufferSource();
    crowdNoise.buffer = crowdBuffer;

    const crowdFilter = this.ctx.createBiquadFilter();
    crowdFilter.type = 'bandpass';
    crowdFilter.frequency.setValueAtTime(450, t);
    crowdFilter.Q.setValueAtTime(0.8, t);

    const crowdGain = this.ctx.createGain();
    crowdGain.gain.setValueAtTime(0.01, t);
    crowdGain.gain.linearRampToValueAtTime(0.35, t + 0.5);
    crowdGain.gain.exponentialRampToValueAtTime(0.01, t + 2.4);

    crowdNoise.connect(crowdFilter);
    crowdFilter.connect(crowdGain);
    crowdGain.connect(this.ctx.destination);

    crowdNoise.start(t);
  }
}

// Global instance
window.soundEngine = new SoundEngine();
