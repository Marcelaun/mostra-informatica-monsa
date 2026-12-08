/**
 * Audio Engine for 3D Horse Game
 * Procedural Web Audio API synthesis - 100% self-contained, no external files needed!
 */

class HorseAudioManager {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.initialized = false;

    // Wind ambience nodes
    this.windNode = null;
    this.windGain = null;
    this.windFilter = null;

    // Step rhythm tracking
    this.lastStepTime = 0;
    this.stepIndex = 0;
  }

  init() {
    if (this.initialized) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      this.initWindAmbience();
      this.initialized = true;
    } catch (e) {
      console.warn("Web Audio API not supported", e);
    }
  }

  ensureContext() {
    if (!this.initialized) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.windGain) {
      this.windGain.gain.setValueAtTime(this.isMuted ? 0 : 0.05, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  // --- Procedural Wind Synthesizer (Swells during Gallop) ---
  initWindAmbience() {
    if (!this.ctx) return;
    // Generate pink-ish noise buffer
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    this.windFilter = this.ctx.createBiquadFilter();
    this.windFilter.type = 'lowpass';
    this.windFilter.frequency.setValueAtTime(350, this.ctx.currentTime);

    this.windGain = this.ctx.createGain();
    this.windGain.gain.setValueAtTime(0.04, this.ctx.currentTime);

    whiteNoise.connect(this.windFilter);
    this.windFilter.connect(this.windGain);
    this.windGain.connect(this.ctx.destination);
    whiteNoise.start(0);
  }

  updateWindSpeed(speedRatio) {
    if (!this.ctx || this.isMuted || !this.windFilter || !this.windGain) return;
    const now = this.ctx.currentTime;
    // Modulate cutoff & volume based on horse speed
    const cutoff = 250 + speedRatio * 900;
    const gain = 0.02 + speedRatio * 0.12;
    this.windFilter.frequency.setTargetAtTime(cutoff, now, 0.2);
    this.windGain.gain.setTargetAtTime(gain, now, 0.2);
  }

  // --- Procedural Hoofbeat Sound (clop-clop) ---
  playHoofbeat(intensity = 1.0, isFront = true) {
    if (!this.ctx || this.isMuted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;

    // 1. Hollow body resonance (pitch dropped sine/triangle)
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'triangle';

    const baseFreq = isFront ? 110 : 85; // Rear hooves are slightly deeper
    const pitchJitter = (Math.random() - 0.5) * 15;
    osc.frequency.setValueAtTime(baseFreq + pitchJitter + 90, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq + pitchJitter, now + 0.04);

    oscGain.gain.setValueAtTime(0.18 * intensity, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(oscGain);
    oscGain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);

    // 2. Earth / turf crunch (short bandpass noise click)
    const bufferSize = this.ctx.sampleRate * 0.04;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      noiseData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(isFront ? 1200 : 900, now);
    noiseFilter.Q.setValueAtTime(1.8, now);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.22 * intensity, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);
    noiseSource.start(now);
  }

  // --- Horse Whinny / Neigh (Relincho) ---
  playNeigh() {
    if (!this.ctx || this.isMuted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;
    const duration = 1.35;

    // Carrier Oscillator
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';

    // Vibrato / Flutter LFO
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(14, now); // 14 Hz whinny vibrato

    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(70, now);
    lfoGain.gain.linearRampToValueAtTime(120, now + 0.4);
    lfoGain.gain.linearRampToValueAtTime(30, now + duration);

    lfo.connect(osc.frequency);

    // Frequency Envelope: starts high, wavers, then glides down
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(650, now + 0.6);
    osc.frequency.exponentialRampToValueAtTime(320, now + duration);

    // Formant Bandpass Filter (simulates vocal tract)
    const formant = this.ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(1100, now);
    formant.frequency.exponentialRampToValueAtTime(1400, now + 0.3);
    formant.frequency.exponentialRampToValueAtTime(750, now + duration);
    formant.Q.setValueAtTime(3.2, now);

    // Master Amplitude Envelope
    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(0.001, now);
    amp.gain.linearRampToValueAtTime(0.28, now + 0.12);
    amp.gain.exponentialRampToValueAtTime(0.20, now + 0.7);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(formant);
    formant.connect(amp);
    amp.connect(this.ctx.destination);

    lfo.start(now);
    osc.start(now);
    lfo.stop(now + duration);
    osc.stop(now + duration);
  }

  // --- Horse Snort / Resfolegar ---
  playSnort() {
    if (!this.ctx || this.isMuted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;
    const duration = 0.4;

    const bufferSize = this.ctx.sampleRate * duration;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      // Modulate with rhythmic flutter
      const flutter = Math.sin(2 * Math.PI * 32 * (i / this.ctx.sampleRate));
      data[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * flutter);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(600, now);
    filter.Q.setValueAtTime(1.5, now);

    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(0.18, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(amp);
    amp.connect(this.ctx.destination);
    noise.start(now);
  }

  // --- Jump & Vault Sound ---
  playJump() {
    if (!this.ctx || this.isMuted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;

    // Upward pitch swoop
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.18);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  // --- Landing Impact Sound ---
  playLand() {
    if (!this.ctx || this.isMuted) return;
    this.ensureContext();
    this.playHoofbeat(1.8, true);
    setTimeout(() => {
      this.playHoofbeat(1.4, false);
    }, 60);
  }

  // --- Collectible Chime (Carrot / Apple) ---
  playPickup(isGolden = false) {
    if (!this.ctx || this.isMuted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;
    const notes = isGolden ? [523.25, 659.25, 783.99, 1046.50] : [440, 554.37, 659.25]; // C5-E5-G5-C6 or A-C#-E

    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);

      gain.gain.setValueAtTime(0.001, now + idx * 0.05);
      gain.gain.linearRampToValueAtTime(0.18, now + idx * 0.05 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.05 + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.4);
    });
  }

  // --- Checkpoint Clear Chime ---
  playCheckpoint() {
    if (!this.ctx || this.isMuted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;
    const chord = [392.00, 493.88, 587.33, 783.99]; // G major fanfare
    chord.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.65);
    });
  }
}

// Global instance
window.horseAudio = new HorseAudioManager();

