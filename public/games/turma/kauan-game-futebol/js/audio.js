/**
 * Sistema de Áudio Sintetizado do Estádio (Web Audio API)
 * Efeitos sonoros realistas sem necessidade de arquivos externos:
 * Apito do árbitro, chute forte, bola na trave, torcida vibrando e comemoração de Gol!
 */

class SoundSystem {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.masterGain = null;
    this.crowdGain = null;
    this.crowdFilter = null;
    this.crowdOsc = null;
    this.isCrowdActive = false;
    this.initialized = false;
  }

  init() {
    if (this.initialized) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.8, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.initialized = true;
      this.startCrowdAmbience();
    } catch (e) {
      console.warn('Web Audio não suportado ou bloqueado:', e);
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
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.8, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  // Ruído contínuo para a torcida no estádio
  startCrowdAmbience() {
    if (!this.ctx || this.isCrowdActive) return;
    try {
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        // Brown/Pink noise filter
        data[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = data[i];
        data[i] *= 1.5;
      }

      const noiseSource = this.ctx.createBufferSource();
      noiseSource.buffer = buffer;
      noiseSource.loop = true;

      this.crowdFilter = this.ctx.createBiquadFilter();
      this.crowdFilter.type = 'lowpass';
      this.crowdFilter.frequency.setValueAtTime(320, this.ctx.currentTime);

      this.crowdGain = this.ctx.createGain();
      this.crowdGain.gain.setValueAtTime(0.12, this.ctx.currentTime);

      noiseSource.connect(this.crowdFilter);
      this.crowdFilter.connect(this.crowdGain);
      this.crowdGain.connect(this.masterGain);

      noiseSource.start();
      this.isCrowdActive = true;
    } catch (e) {
      console.warn('Erro ao iniciar torcida ambiente:', e);
    }
  }

  // Modula a intensidade da torcida quando a bola se aproxima da área
  setCrowdExcitement(factor) {
    if (!this.ctx || !this.crowdFilter || !this.crowdGain || this.isMuted) return;
    // factor vai de 0.0 (meio de campo calmo) até 1.0 (dentro da grande área)
    const clamped = Math.max(0, Math.min(1, factor));
    const now = this.ctx.currentTime;
    const targetFreq = 280 + clamped * 450;
    const targetGain = 0.12 + clamped * 0.22;
    this.crowdFilter.frequency.setTargetAtTime(targetFreq, now, 0.2);
    this.crowdGain.gain.setTargetAtTime(targetGain, now, 0.2);
  }

  // Apito do Árbitro realista (duplo tom com vibração rápida e trinado)
  playWhistle(isShort = true) {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const t = this.ctx.currentTime;
    const duration = isShort ? 0.35 : 0.85;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const vibrato = this.ctx.createOscillator();
    const vibratoGain = this.ctx.createGain();
    const whistleGain = this.ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(2650, t);
    osc2.frequency.setValueAtTime(2950, t);

    // Trinado característico de apito metálico com esfera de cortiça
    vibrato.frequency.setValueAtTime(28, t);
    vibratoGain.gain.setValueAtTime(140, t);
    vibrato.connect(osc1.frequency);
    vibrato.connect(osc2.frequency);

    whistleGain.gain.setValueAtTime(0.001, t);
    whistleGain.gain.linearRampToValueAtTime(0.45, t + 0.04);
    whistleGain.gain.setValueAtTime(0.45, t + duration - 0.08);
    whistleGain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    osc1.connect(whistleGain);
    osc2.connect(whistleGain);
    whistleGain.connect(this.masterGain);

    vibrato.start(t);
    osc1.start(t);
    osc2.start(t);

    vibrato.stop(t + duration);
    osc1.stop(t + duration);
    osc2.stop(t + duration);
  }

  // Chute na bola (estalo e impacto de couro)
  playKick(power = 0.7) {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    const startFreq = 160 + (power * 90);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, t);
    osc.frequency.exponentialRampToValueAtTime(35, t + 0.12);

    const kickVolume = 0.25 + (power * 0.45);
    gain.gain.setValueAtTime(kickVolume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + 0.16);

    // Ruído percussivo de impacto na chuteira
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.04);
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(800 + power * 600, t);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.25 * power, t);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.masterGain);

    noise.start(t);
  }

  // Bola explodindo na Trave (som metálico "CLAAANG!")
  playPostHit() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const t = this.ctx.currentTime;
    const freqs = [540, 890, 1420, 2180];
    freqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      const amp = 0.3 / (idx + 1);
      gain.gain.setValueAtTime(amp, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9 + (idx * 0.1));

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 1.2);
    });
  }

  // Explosão da torcida ao sair o GOL!
  playGoalCheer() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const t = this.ctx.currentTime;
    const duration = 3.5;

    // Corneta / Sirene de comemoração
    const horn = this.ctx.createOscillator();
    const hornGain = this.ctx.createGain();
    horn.type = 'sawtooth';
    horn.frequency.setValueAtTime(330, t);
    horn.frequency.setValueAtTime(392, t + 0.3);
    horn.frequency.setValueAtTime(440, t + 0.6);

    hornGain.gain.setValueAtTime(0.15, t);
    hornGain.gain.linearRampToValueAtTime(0.2, t + 0.6);
    hornGain.gain.exponentialRampToValueAtTime(0.001, t + 1.8);

    horn.connect(hornGain);
    hornGain.connect(this.masterGain);
    horn.start(t);
    horn.stop(t + 1.8);

    // Erupção de palmas e grito da torcida
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1);
    }

    const cheerSource = this.ctx.createBufferSource();
    cheerSource.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(700, t);
    filter.frequency.exponentialRampToValueAtTime(1400, t + 1.2);
    filter.Q.setValueAtTime(1.8, t);

    const cheerGain = this.ctx.createGain();
    cheerGain.gain.setValueAtTime(0.01, t);
    cheerGain.gain.linearRampToValueAtTime(0.7, t + 0.4);
    cheerGain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    cheerSource.connect(filter);
    filter.connect(cheerGain);
    cheerGain.connect(this.masterGain);

    cheerSource.start(t);
  }

  // Carrinho / Dividida na grama
  playTackle() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const t = this.ctx.currentTime;
    const duration = 0.25;

    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(500, t);
    filter.frequency.linearRampToValueAtTime(250, t + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start(t);
  }

  // Som sutil de clique nos menus
  playClick() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, t);
    osc.frequency.exponentialRampToValueAtTime(200, t + 0.05);

    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + 0.05);
  }
}

// Instância global de áudio
const audioManager = new SoundSystem();
