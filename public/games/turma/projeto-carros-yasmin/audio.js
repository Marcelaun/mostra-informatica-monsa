// ============================================================
// AUDIO SYSTEM - SINTETIZADOR WEB AUDIO PARA CARROS REBAIXADOS
// ============================================================

export class CarAudioManager {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.isInitialized = false;

    // Nós de áudio do motor
    this.engineGain = null;
    this.engineOsc1 = null;
    this.engineOsc2 = null;
    this.engineFilter = null;
    this.idleGain = null;
    this.driveGain = null;

    // Estado do motor
    this.currentRPM = 900;
    this.targetRPM = 900;
    this.isRevving = false;
    this.isLimiterActive = false;

    // Som de raspagem / faísca
    this.scrapeGain = null;
    this.scrapeNoise = null;
    this.isScraping = false;

    // Sistema de Som Automotivo (Paredão)
    this.stereoEnabled = false;
    this.stereoVolume = 0.8;
    this.bassPulsing = 0; // Exportado para animar os alto-falantes 3D
    this.beatInterval = null;
    this.beatStep = 0;
  }

  init() {
    if (this.isInitialized) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      this.setupMaster();
      this.setupEngineSound();
      this.setupScrapeSound();
      this.isInitialized = true;
      console.log('Sistema de Áudio Automotivo Inicializado!');
    } catch (e) {
      console.warn('Erro ao inicializar Web Audio:', e);
    }
  }

  resumeContext() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setupMaster() {
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);
  }

  setupEngineSound() {
    const t = this.ctx.currentTime;

    // Filtro do motor
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.setValueAtTime(450, t);
    this.engineFilter.Q.setValueAtTime(2.5, t);

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.setValueAtTime(0.18, t);

    // Oscilador 1 (grave, pistões)
    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc1.type = 'sawtooth';
    this.engineOsc1.frequency.setValueAtTime(35, t);

    // Oscilador 2 (harmônicos do escape esportivo)
    this.engineOsc2 = this.ctx.createOscillator();
    this.engineOsc2.type = 'triangle';
    this.engineOsc2.frequency.setValueAtTime(70, t);

    // Distorção suave para ronco esportivo encorpado
    const waveshaper = this.ctx.createWaveShaper();
    waveshaper.curve = this.makeDistortionCurve(18);
    waveshaper.oversample = '2x';

    this.engineOsc1.connect(waveshaper);
    this.engineOsc2.connect(waveshaper);
    waveshaper.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.masterGain);

    this.engineOsc1.start();
    this.engineOsc2.start();
  }

  makeDistortionCurve(amount) {
    const k = amount;
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < n_samples; ++i) {
      const x = (i * 2) / n_samples - 1;
      curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  setupScrapeSound() {
    // Ruído contínuo de chassi raspando
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const scrapeFilter = this.ctx.createBiquadFilter();
    scrapeFilter.type = 'bandpass';
    scrapeFilter.frequency.setValueAtTime(2200, this.ctx.currentTime);
    scrapeFilter.Q.setValueAtTime(4.0, this.ctx.currentTime);

    this.scrapeGain = this.ctx.createGain();
    this.scrapeGain.gain.setValueAtTime(0, this.ctx.currentTime);

    whiteNoise.connect(scrapeFilter);
    scrapeFilter.connect(this.scrapeGain);
    this.scrapeGain.connect(this.masterGain);
    whiteNoise.start();
  }

  // Atualização por frame do motor
  update(rpm, speedKmh, throttle, isBraking) {
    if (!this.isInitialized) return;
    this.resumeContext();

    this.targetRPM = rpm;
    // Interpolação suave do RPM
    this.currentRPM += (this.targetRPM - this.currentRPM) * 0.15;

    const t = this.ctx.currentTime;
    // Frequência base baseada em motor 4 cilindros (RPM / 120 aprox)
    const baseFreq = Math.max(28, (this.currentRPM / 60) * 1.5);
    this.engineOsc1.frequency.setTargetAtTime(baseFreq, t, 0.05);
    this.engineOsc2.frequency.setTargetAtTime(baseFreq * 2.01, t, 0.05);

    // Abrir o filtro com o acelerador (ronco esportivo direto)
    const filterFreq = 300 + (this.currentRPM / 7000) * 1600 + (throttle ? 700 : 0);
    this.engineFilter.frequency.setTargetAtTime(Math.min(3200, filterFreq), t, 0.08);

    // Volume do motor
    const vol = 0.12 + (this.currentRPM / 7000) * 0.16 + (throttle ? 0.07 : 0);
    this.engineGain.gain.setTargetAtTime(this.isMuted ? 0 : vol, t, 0.05);

    // Efeito de corte de giro
    if (this.currentRPM >= 6800 && throttle) {
      if (!this.isLimiterActive) {
        this.triggerLimiterPop();
      }
    }
  }

  // Espirro da Válvula de Alívio do Turbo ("Tshiii!")
  playTurboBlowOff() {
    if (!this.isInitialized || this.isMuted) return;
    const t = this.ctx.currentTime;

    const bufferSize = this.ctx.sampleRate * 0.4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.1));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3800, t);
    filter.frequency.exponentialRampToValueAtTime(1400, t + 0.35);
    filter.Q.setValueAtTime(6.0, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(t);
  }

  // Barulho da Suspensão a Ar ("TSSSHHH")
  playAirSuspensionSound(isRelease = true) {
    if (!this.isInitialized || this.isMuted) return;
    this.resumeContext();
    const t = this.ctx.currentTime;
    const duration = isRelease ? 0.38 : 0.28;

    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(isRelease ? 2200 : 1800, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(t);
  }

  // Efeito de raspagem no chão (chassi/para-choque pegando)
  setScraping(isScraping, intensity = 1.0) {
    if (!this.isInitialized || this.isMuted) return;
    const t = this.ctx.currentTime;
    if (isScraping) {
      this.scrapeGain.gain.setTargetAtTime(Math.min(0.35, 0.25 * intensity), t, 0.04);
    } else {
      this.scrapeGain.gain.setTargetAtTime(0, t, 0.08);
    }
  }

  // Estalo / Tiro do limitador de giro
  triggerLimiterPop() {
    this.isLimiterActive = true;
    setTimeout(() => {
      this.isLimiterActive = false;
    }, 90);

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(120, t);
    osc.frequency.exponentialRampToValueAtTime(30, t + 0.07);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  // Buzina clássica
  playHorn(active) {
    if (!this.isInitialized || this.isMuted) return;
    this.resumeContext();
    const t = this.ctx.currentTime;

    if (active) {
      if (!this.hornOsc1) {
        this.hornOsc1 = this.ctx.createOscillator();
        this.hornOsc2 = this.ctx.createOscillator();
        this.hornGain = this.ctx.createGain();

        this.hornOsc1.type = 'sawtooth';
        this.hornOsc2.type = 'sawtooth';
        this.hornOsc1.frequency.setValueAtTime(420, t);
        this.hornOsc2.frequency.setValueAtTime(520, t);

        this.hornGain.gain.setValueAtTime(0.22, t);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, t);

        this.hornOsc1.connect(filter);
        this.hornOsc2.connect(filter);
        filter.connect(this.hornGain);
        this.hornGain.connect(this.masterGain);

        this.hornOsc1.start(t);
        this.hornOsc2.start(t);
      }
    } else {
      if (this.hornOsc1) {
        try {
          this.hornGain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
          this.hornOsc1.stop(t + 0.05);
          this.hornOsc2.stop(t + 0.05);
        } catch (e) {}
        this.hornOsc1 = null;
        this.hornOsc2 = null;
      }
    }
  }

  // ============================================================
  // PAREDÃO DE SOM AUTOMOTIVO (Sintetizador de Beat com Subwoofer)
  // ============================================================
  toggleStereo() {
    this.init();
    this.stereoEnabled = !this.stereoEnabled;
    if (this.stereoEnabled) {
      this.startAutomotiveBeat();
    } else {
      this.stopAutomotiveBeat();
    }
    return this.stereoEnabled;
  }

  startAutomotiveBeat() {
    if (this.beatInterval) clearInterval(this.beatInterval);
    const bpm = 132;
    const intervalMs = (60 / bpm / 4) * 1000; // semicolcheias (16th notes)
    this.beatStep = 0;

    this.beatInterval = setInterval(() => {
      this.playBeatStep(this.beatStep);
      this.beatStep = (this.beatStep + 1) % 16;
    }, intervalMs);
  }

  stopAutomotiveBeat() {
    if (this.beatInterval) {
      clearInterval(this.beatInterval);
      this.beatInterval = null;
    }
    this.bassPulsing = 0;
  }

  playBeatStep(step) {
    if (!this.stereoEnabled || !this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;

    // Padrão de Beat estilo Funk Automotivo / Brazilian Bass
    // Kick 808 pesado nos steps: 0, 4, 8, 12 e variações
    const isKick = step === 0 || step === 3 || step === 6 || step === 10 || step === 12;
    const isSnare = step === 4 || step === 12;
    const isHiHat = step % 2 === 0;

    if (isKick) {
      this.play808Kick(t);
      this.bassPulsing = 1.0;
    } else {
      this.bassPulsing = Math.max(0, this.bassPulsing - 0.18);
    }

    if (isSnare) {
      this.playSnare(t);
    }

    if (isHiHat) {
      this.playHat(t);
    }
  }

  play808Kick(t) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    // Punch descendente de 160Hz -> 42Hz (subgrave profundo que faz tremer)
    osc.frequency.setValueAtTime(155, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.18);

    gain.gain.setValueAtTime(0.48 * this.stereoVolume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + 0.4);
  }

  playSnare(t) {
    const bufferSize = this.ctx.sampleRate * 0.15;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.04));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1100, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.22 * this.stereoVolume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(t);
  }

  playHat(t) {
    const bufferSize = this.ctx.sampleRate * 0.04;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6500, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.08 * this.stereoVolume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(t);
  }
}
