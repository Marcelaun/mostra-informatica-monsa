/**
 * MOTOR DE ÁUDIO PROCEDURAL WEB AUDIO API
 * Simula ronco real de motor monocilíndrico e 4 cilindros,
 * corte de giro estralado (PÁ-PÁ-PÁ), escape Torbal/Dore,
 * faíscas da placa, buzina e sirene da polícia.
 */

class MotoAudio {
  constructor() {
    this.ctx = null;
    this.initialized = false;
    this.muted = false;

    // Nós de áudio do motor
    this.engineOsc1 = null;
    this.engineOsc2 = null;
    this.engineGain = null;
    this.filterNode = null;
    this.distortionNode = null;

    // Estado do motor
    this.currentRPM = 1200;
    this.targetRPM = 1200;
    this.isCutting = false;
    this.corteInterval = null;
    this.scrapeNoiseNode = null;
    this.scrapeGain = null;

    // Configuração de escape
    this.exhaustType = 'original'; // 'original', 'torbal', 'dore'
  }

  init() {
    if (this.initialized) return;

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      // Master Gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.setupEngineSynth();
      this.setupScrapeSynth();

      this.initialized = true;
    } catch (e) {
      console.warn('Web Audio não suportado ou bloqueado:', e);
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setupEngineSynth() {
    // Oscilador 1 (harmônico grave / pistão)
    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc1.type = 'sawtooth';

    // Oscilador 2 (pulso de compressão)
    this.engineOsc2 = this.ctx.createOscillator();
    this.engineOsc2.type = 'triangle';

    // Distorção para estralador
    this.distortionNode = this.ctx.createWaveShaper();
    this.distortionNode.curve = this.makeDistortionCurve(18);

    // Filtro Passa-Baixa (abertura com a aceleração)
    this.filterNode = this.ctx.createBiquadFilter();
    this.filterNode.type = 'lowpass';
    this.filterNode.frequency.setValueAtTime(600, this.ctx.currentTime);
    this.filterNode.Q.setValueAtTime(3.5, this.ctx.currentTime);

    // Ganho do Motor
    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.setValueAtTime(0.12, this.ctx.currentTime);

    // Conexões
    this.engineOsc1.connect(this.distortionNode);
    this.engineOsc2.connect(this.distortionNode);
    this.distortionNode.connect(this.filterNode);
    this.filterNode.connect(this.engineGain);
    this.engineGain.connect(this.masterGain);

    this.engineOsc1.start();
    this.engineOsc2.start();
  }

  setupScrapeSynth() {
    // Ruído branco filtrado para raspar da placa no asfalto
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
    scrapeFilter.frequency.setValueAtTime(3200, this.ctx.currentTime);
    scrapeFilter.Q.setValueAtTime(4.0, this.ctx.currentTime);

    this.scrapeGain = this.ctx.createGain();
    this.scrapeGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

    whiteNoise.connect(scrapeFilter);
    scrapeFilter.connect(this.scrapeGain);
    this.scrapeGain.connect(this.masterGain);

    whiteNoise.start();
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

  setExhaust(type) {
    this.exhaustType = type;
    if (!this.filterNode || !this.distortionNode) return;

    if (type === 'torbal') {
      // Estralador seco, alto e rasgado
      this.distortionNode.curve = this.makeDistortionCurve(55);
      this.filterNode.Q.setValueAtTime(7.0, this.ctx.currentTime);
    } else if (type === 'dore') {
      // Ronco encorpado esportivo
      this.distortionNode.curve = this.makeDistortionCurve(35);
      this.filterNode.Q.setValueAtTime(4.5, this.ctx.currentTime);
    } else {
      // Original
      this.distortionNode.curve = this.makeDistortionCurve(12);
      this.filterNode.Q.setValueAtTime(2.0, this.ctx.currentTime);
    }
  }

  updateEngine(rpm, isCutting) {
    if (!this.initialized || this.muted) return;

    this.currentRPM = rpm;
    const now = this.ctx.currentTime;

    // Se estiver no corte de giro (corte estralado PÁ-PÁ-PÁ)
    if (isCutting) {
      if (!this.isCutting) {
        this.isCutting = true;
        this.triggerCortePops();
      }
      return;
    } else {
      this.isCutting = false;
    }

    // Frequência base proporcional ao RPM
    // Monocilíndrica: 1 disparo a cada 2 rotações (4T)
    const baseFreq = (rpm / 60) * 0.9;
    const osc2Freq = baseFreq * 1.5;

    this.engineOsc1.frequency.setTargetAtTime(Math.max(25, baseFreq), now, 0.05);
    this.engineOsc2.frequency.setTargetAtTime(Math.max(38, osc2Freq), now, 0.05);

    // Filtro abre com o acelerador
    const filterFreq = 400 + (rpm / 11000) * 3200;
    this.filterNode.frequency.setTargetAtTime(filterFreq, now, 0.06);

    // Volume do motor
    const targetGain = 0.08 + (rpm / 11000) * 0.16;
    this.engineGain.gain.setTargetAtTime(targetGain, now, 0.05);
  }

  triggerCortePops() {
    if (!this.isCutting || this.muted) return;

    const now = this.ctx.currentTime;
    // Dispara pipoco de escape
    const popOsc = this.ctx.createOscillator();
    popOsc.type = 'sawtooth';
    popOsc.frequency.setValueAtTime(140 + Math.random() * 80, now);

    const popGain = this.ctx.createGain();
    popGain.gain.setValueAtTime(0.4, now);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    popOsc.connect(popGain);
    popGain.connect(this.masterGain);

    popOsc.start(now);
    popOsc.stop(now + 0.07);

    // Agendar próximo pipoco rapidamente (corte rápido 18Hz)
    setTimeout(() => {
      if (this.isCutting) {
        this.triggerCortePops();
      }
    }, 55);
  }

  setScraping(isScraping) {
    if (!this.initialized || !this.scrapeGain || this.muted) return;
    const now = this.ctx.currentTime;
    if (isScraping) {
      this.scrapeGain.gain.setTargetAtTime(0.28, now, 0.04);
    } else {
      this.scrapeGain.gain.setTargetAtTime(0.0001, now, 0.08);
    }
  }

  playHorn() {
    if (!this.initialized || this.muted) return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const hornGain = this.ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sine';

    osc1.frequency.setValueAtTime(420, now);
    osc2.frequency.setValueAtTime(440, now);

    hornGain.gain.setValueAtTime(0.25, now);
    hornGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc1.connect(hornGain);
    osc2.connect(hornGain);
    hornGain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.26);
    osc2.stop(now + 0.26);
  }

  playCrash() {
    if (!this.initialized || this.muted) return;
    const now = this.ctx.currentTime;

    // Ruído e impacto grave de tombo
    const noiseOsc = this.ctx.createOscillator();
    noiseOsc.type = 'sawtooth';
    noiseOsc.frequency.setValueAtTime(100, now);
    noiseOsc.frequency.exponentialRampToValueAtTime(20, now + 0.4);

    const crashGain = this.ctx.createGain();
    crashGain.gain.setValueAtTime(0.5, now);
    crashGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    noiseOsc.connect(crashGain);
    crashGain.connect(this.masterGain);

    noiseOsc.start(now);
    noiseOsc.stop(now + 0.5);
  }

  playStuntScore() {
    if (!this.initialized || this.muted) return;
    const now = this.ctx.currentTime;

    // Som de moeda / respeito do GTA / arcade
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now); // D5
    osc.frequency.setValueAtTime(880, now + 0.08); // A5

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.7, this.ctx.currentTime);
    }
    return this.muted;
  }
}

// Instância Global de Áudio
window.motoAudio = new MotoAudio();
