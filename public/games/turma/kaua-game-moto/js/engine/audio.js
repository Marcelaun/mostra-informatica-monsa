/**
 * Superbike GP - Web Audio API Sound Synthesizer
 * Sintetizador procedural completo sem arquivos de áudio externos!
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.isInitialized = false;

    // Nós de áudio do motor
    this.engineOsc1 = null;
    this.engineOsc2 = null;
    this.engineSub = null;
    this.engineFilter = null;
    this.engineGain = null;
    this.masterGain = null;

    // Ruído de vento
    this.windGain = null;
    this.windFilter = null;

    // Derrapagem / Pneu
    this.skidGain = null;

    // Nitro
    this.nitroGain = null;

    // Trilha Sonora Eletrônica / Synthwave (Procedural)
    this.musicGain = null;
    this.isMusicPlaying = false;
    this.isMusicMuted = false;
    this.musicTimer = null;
    this.musicStep = 0;

    this.currentRPM = 1000;
    this.targetRPM = 1000;
  }

  init() {
    if (this.isInitialized) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();

      // Master Gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.setupEngineSound();
      this.setupWindSound();
      this.setupSkidSound();
      this.setupNitroSound();

      this.isInitialized = true;
    } catch (e) {
      console.warn("Web Audio API não suportada ou bloqueada:", e);
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setupEngineSound() {
    if (!this.ctx) return;

    // Oscilador 1: Som principal do motor 4 cilindros (sawtooth com harmonics)
    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc1.type = 'sawtooth';
    this.engineOsc1.frequency.setValueAtTime(65, this.ctx.currentTime);

    // Oscilador 2: Pulso secundário para ressonância e aspereza mecânica
    this.engineOsc2 = this.ctx.createOscillator();
    this.engineOsc2.type = 'triangle';
    this.engineOsc2.frequency.setValueAtTime(130, this.ctx.currentTime);

    // Sub-bass para o ronco encorpado do escapamento esportivo
    this.engineSub = this.ctx.createOscillator();
    this.engineSub.type = 'sine';
    this.engineSub.frequency.setValueAtTime(45, this.ctx.currentTime);

    // Filtro Passa-Baixa dinâmico controlado pelo acelerador/RPM
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.setValueAtTime(400, this.ctx.currentTime);
    this.engineFilter.Q.setValueAtTime(3.5, this.ctx.currentTime);

    // Distorção leve (WaveShaper) para timbre de superbike
    const distortion = this.ctx.createWaveShaper();
    distortion.curve = this.makeDistortionCurve(18);
    distortion.oversample = '2x';

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.setValueAtTime(0.0, this.ctx.currentTime);

    this.engineOsc1.connect(this.engineFilter);
    this.engineOsc2.connect(this.engineFilter);
    this.engineSub.connect(this.engineGain);
    this.engineFilter.connect(distortion);
    distortion.connect(this.engineGain);
    this.engineGain.connect(this.masterGain);

    this.engineOsc1.start();
    this.engineOsc2.start();
    this.engineSub.start();
  }

  makeDistortionCurve(amount) {
    const k = typeof amount === 'number' ? amount : 50;
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < n_samples; ++i) {
      const x = (i * 2) / n_samples - 1;
      curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  setupWindSound() {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    this.windFilter = this.ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.setValueAtTime(350, this.ctx.currentTime);
    this.windFilter.Q.setValueAtTime(1.0, this.ctx.currentTime);

    this.windGain = this.ctx.createGain();
    this.windGain.gain.setValueAtTime(0, this.ctx.currentTime);

    whiteNoise.connect(this.windFilter);
    this.windFilter.connect(this.windGain);
    this.windGain.connect(this.masterGain);

    whiteNoise.start();
  }

  setupSkidSound() {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, this.ctx.currentTime);
    filter.Q.setValueAtTime(4.0, this.ctx.currentTime);

    this.skidGain = this.ctx.createGain();
    this.skidGain.gain.setValueAtTime(0, this.ctx.currentTime);

    noise.connect(filter);
    filter.connect(this.skidGain);
    this.skidGain.connect(this.masterGain);

    noise.start();
  }

  setupNitroSound() {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1800, this.ctx.currentTime);

    this.nitroGain = this.ctx.createGain();
    this.nitroGain.gain.setValueAtTime(0, this.ctx.currentTime);

    noise.connect(filter);
    filter.connect(this.nitroGain);
    this.nitroGain.connect(this.masterGain);

    noise.start();
  }

  update(rpm, throttle, speedKmh, isDrifting, isNitroActive) {
    if (!this.isInitialized || this.isMuted) return;

    const time = this.ctx.currentTime;

    // RPM varia entre 1200 (marcha lenta) e 14500 (corte de giro)
    const normalizedRPM = Math.max(1200, Math.min(14500, rpm));
    const baseFreq = 50 + (normalizedRPM / 14500) * 360;

    // Frequências dos osciladores
    this.engineOsc1.frequency.setTargetAtTime(baseFreq, time, 0.04);
    this.engineOsc2.frequency.setTargetAtTime(baseFreq * 1.5, time, 0.04);
    this.engineSub.frequency.setTargetAtTime(baseFreq * 0.5, time, 0.04);

    // Filtro abre com aceleração para ronco esportivo vibrante
    const filterFreq = 300 + (throttle * 2400) + (normalizedRPM / 14500) * 1800;
    this.engineFilter.frequency.setTargetAtTime(filterFreq, time, 0.05);

    // Volume do motor
    const targetEngineVol = 0.22 + (throttle * 0.28) + (normalizedRPM / 14500) * 0.15;
    this.engineGain.gain.setTargetAtTime(targetEngineVol, time, 0.05);

    // Vento com velocidade
    const windVol = Math.max(0, Math.min(0.35, (speedKmh - 60) / 250 * 0.35));
    this.windGain.gain.setTargetAtTime(windVol, time, 0.1);
    this.windFilter.frequency.setTargetAtTime(300 + speedKmh * 5, time, 0.1);

    // Som de derrapagem / frenagem brusca
    const skidVol = isDrifting ? 0.28 : 0;
    this.skidGain.gain.setTargetAtTime(skidVol, time, 0.08);

    // Som de Nitro
    const nitroVol = isNitroActive ? 0.32 : 0;
    this.nitroGain.gain.setTargetAtTime(nitroVol, time, 0.08);
  }

  // Efeito sonoro de troca de marcha (corte e estalo de escape)
  playGearShift() {
    if (!this.isInitialized || this.isMuted) return;
    try {
      const time = this.ctx.currentTime;
      // Estalo no escapamento (pop)
      const popOsc = this.ctx.createOscillator();
      const popGain = this.ctx.createGain();
      popOsc.type = 'triangle';
      popOsc.frequency.setValueAtTime(140, time);
      popOsc.frequency.exponentialRampToValueAtTime(30, time + 0.09);

      popGain.gain.setValueAtTime(0.4, time);
      popGain.gain.exponentialRampToValueAtTime(0.01, time + 0.09);

      popOsc.connect(popGain);
      popGain.connect(this.masterGain);

      popOsc.start(time);
      popOsc.stop(time + 0.1);
    } catch (e) {}
  }

  // Bips de contagem regressiva
  playBeep(isHigh = false) {
    if (!this.isInitialized || this.isMuted) return;
    try {
      const time = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(isHigh ? 987.77 : 440, time); // B5 ou A4

      gain.gain.setValueAtTime(0.3, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + (isHigh ? 0.45 : 0.2));

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(time);
      osc.stop(time + (isHigh ? 0.5 : 0.25));
    } catch (e) {}
  }

  // Impacto com barreiras
  playCrash() {
    if (!this.isInitialized || this.isMuted) return;
    try {
      const time = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(90, time);
      osc.frequency.exponentialRampToValueAtTime(20, time + 0.25);

      gain.gain.setValueAtTime(0.5, time);
      gain.gain.exponentialRampToValueAtTime(0.01, time + 0.3);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(time);
      osc.stop(time + 0.32);
    } catch (e) {}
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.7, this.ctx.currentTime);
    }
    return this.isMuted;
  }
}

window.SoundEngine = SoundEngine;

