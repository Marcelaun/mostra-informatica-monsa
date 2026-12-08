// ==========================================
// SISTEMA DE ÁUDIO PROCEDURAL (WEB AUDIO API)
// Totalmente autônomo, sem dependências externas!
// ==========================================

class SoundManager {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.musicEnabled = true;

    // Nós de áudio do motor
    this.engineOsc = null;
    this.engineGain = null;
    this.engineSubOsc = null;
    this.engineFilter = null;
    this.isEngineRunning = false;

    // Música de fundo sintetizada
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.isBgmPlaying = false;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // ================= Som do Motor Contínuo =================
  startEngine() {
    if (!this.sfxEnabled) return;
    this.init();
    if (this.isEngineRunning) return;

    try {
      // Oscilador principal em dente de serra para ronco de motor
      this.engineOsc = this.ctx.createOscillator();
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.setValueAtTime(45, this.ctx.currentTime);

      // Sub-oscilador para graves encorpados (V8 / Turbo)
      this.engineSubOsc = this.ctx.createOscillator();
      this.engineSubOsc.type = 'triangle';
      this.engineSubOsc.frequency.setValueAtTime(22.5, this.ctx.currentTime);

      // Filtro passa-baixa dinâmico
      this.engineFilter = this.ctx.createBiquadFilter();
      this.engineFilter.type = 'lowpass';
      this.engineFilter.frequency.setValueAtTime(320, this.ctx.currentTime);

      // Controle de volume do motor
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.setValueAtTime(0.08, this.ctx.currentTime);

      this.engineOsc.connect(this.engineFilter);
      this.engineSubOsc.connect(this.engineFilter);
      this.engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.ctx.destination);

      this.engineOsc.start();
      this.engineSubOsc.start();
      this.isEngineRunning = true;
    } catch (e) {
      console.warn("Audio Context init error:", e);
    }
  }

  updateEngine(speedRatio, isNitro = false) {
    if (!this.isEngineRunning || !this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    
    // Frequência varia de 40Hz (marcha lenta) até 210Hz (alta rotação)
    const baseFreq = 40 + Math.min(speedRatio, 1.4) * 150;
    const boost = isNitro ? 35 : 0;
    
    this.engineOsc.frequency.setTargetAtTime(baseFreq + boost, now, 0.05);
    this.engineSubOsc.frequency.setTargetAtTime((baseFreq + boost) * 0.5, now, 0.05);
    
    // Abre o filtro sonoro com a velocidade
    const filterFreq = 300 + speedRatio * 850 + (isNitro ? 500 : 0);
    this.engineFilter.frequency.setTargetAtTime(filterFreq, now, 0.05);
    
    // Volume proporcional
    const volume = 0.05 + Math.min(speedRatio, 1.0) * 0.08;
    this.engineGain.gain.setTargetAtTime(volume, now, 0.05);
  }

  stopEngine() {
    if (!this.isEngineRunning) return;
    try {
      if (this.engineGain) {
        this.engineGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      }
      setTimeout(() => {
        if (this.engineOsc) {
          this.engineOsc.stop();
          this.engineOsc.disconnect();
          this.engineOsc = null;
        }
        if (this.engineSubOsc) {
          this.engineSubOsc.stop();
          this.engineSubOsc.disconnect();
          this.engineSubOsc = null;
        }
        this.isEngineRunning = false;
      }, 50);
    } catch (e) {}
  }

  // ================= Efeitos Especiais (SFX) =================
  playNitroBlast() {
    if (!this.sfxEnabled) return;
    this.init();

    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(150, now + 0.4);
    filter.Q.setValueAtTime(3, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
  }

  playNearMiss() {
    if (!this.sfxEnabled) return;
    this.init();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.25);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  playCoin() {
    if (!this.sfxEnabled) return;
    this.init();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(987.77, now); // B5
    osc.frequency.setValueAtTime(1318.51, now + 0.08); // E6

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playPowerup() {
    if (!this.sfxEnabled) return;
    this.init();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(1100, now + 0.35);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  playCrash() {
    if (!this.sfxEnabled) return;
    this.init();

    const now = this.ctx.currentTime;
    
    // Ruído de explosão
    const bufferSize = this.ctx.sampleRate * 0.8;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.2));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.frequency.exponentialRampToValueAtTime(60, now + 0.7);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    // Oscilador grave de impacto (Boom)
    const boom = this.ctx.createOscillator();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(150, now);
    boom.frequency.exponentialRampToValueAtTime(25, now + 0.6);

    const boomGain = this.ctx.createGain();
    boomGain.gain.setValueAtTime(0.4, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    boom.connect(boomGain);
    boomGain.connect(this.ctx.destination);

    noise.start(now);
    boom.start(now);
    boom.stop(now + 0.6);
  }

  playDriftScreech() {
    if (!this.sfxEnabled) return;
    this.init();

    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.Q.setValueAtTime(8, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
  }

  // ================= Trilha Sonora Synthwave Retro Procedural =================
  startMusic() {
    if (!this.musicEnabled) return;
    this.init();
    if (this.isBgmPlaying) return;
    this.isBgmPlaying = true;
    this.bgmStep = 0;

    // Escala menor harmônica estilo Synthwave (D minor / F maior)
    const bassNotes = [73.42, 73.42, 87.31, 73.42, 65.41, 65.41, 82.41, 73.42]; // D2, F2, C2, E2
    const arpeggios = [293.66, 349.23, 440.00, 523.25, 440.00, 349.23, 440.00, 392.00]; // D4, F4, A4, C5

    const interval = 135; // ~133 BPM (16th notes)
    this.bgmTimer = setInterval(() => {
      if (!this.musicEnabled || !this.isBgmPlaying || !this.ctx) return;
      const now = this.ctx.currentTime;
      const step = this.bgmStep % 16;

      // 1. Linha de Baixo Pulsante (Cyber Bass)
      if (step % 2 === 0) {
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bassOsc.type = 'sawtooth';
        const noteIndex = Math.floor(step / 2) % bassNotes.length;
        bassOsc.frequency.setValueAtTime(bassNotes[noteIndex], now);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(450, now);
        filter.frequency.exponentialRampToValueAtTime(100, now + 0.12);

        bassGain.gain.setValueAtTime(0.08, now);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

        bassOsc.connect(filter);
        filter.connect(bassGain);
        bassGain.connect(this.ctx.destination);

        bassOsc.start(now);
        bassOsc.stop(now + 0.15);
      }

      // 2. Arpejo Synthwave Melódico
      if (step % 2 === 1) {
        const arpOsc = this.ctx.createOscillator();
        const arpGain = this.ctx.createGain();
        arpOsc.type = 'square';
        const arpIndex = (this.bgmStep) % arpeggios.length;
        arpOsc.frequency.setValueAtTime(arpeggios[arpIndex], now);

        arpGain.gain.setValueAtTime(0.025, now);
        arpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

        arpOsc.connect(arpGain);
        arpGain.connect(this.ctx.destination);

        arpOsc.start(now);
        arpOsc.stop(now + 0.1);
      }

      // 3. Batida de Bateria Eletrônica (Kick nos tempos 0, 4, 8, 12 e Snare no 4 e 12)
      if (step % 4 === 0) {
        // Kick sintetizado
        const kickOsc = this.ctx.createOscillator();
        const kickGain = this.ctx.createGain();
        kickOsc.frequency.setValueAtTime(120, now);
        kickOsc.frequency.exponentialRampToValueAtTime(30, now + 0.08);

        kickGain.gain.setValueAtTime(0.12, now);
        kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

        kickOsc.connect(kickGain);
        kickGain.connect(this.ctx.destination);
        kickOsc.start(now);
        kickOsc.stop(now + 0.09);
      } else if (step === 4 || step === 12) {
        // Snare sintetizado (ruído estalado)
        const snBuf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.08, this.ctx.sampleRate);
        const snData = snBuf.getChannelData(0);
        for (let i = 0; i < snData.length; i++) snData[i] = Math.random() * 2 - 1;
        const snSource = this.ctx.createBufferSource();
        snSource.buffer = snBuf;
        const snGain = this.ctx.createGain();
        snGain.gain.setValueAtTime(0.07, now);
        snGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        snSource.connect(snGain);
        snGain.connect(this.ctx.destination);
        snSource.start(now);
      }

      this.bgmStep++;
    }, interval);
  }

  stopMusic() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.isBgmPlaying = false;
  }

  toggleSfx() {
    this.sfxEnabled = !this.sfxEnabled;
    if (!this.sfxEnabled) {
      this.stopEngine();
    }
    return this.sfxEnabled;
  }

  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    if (!this.musicEnabled) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
    return this.musicEnabled;
  }
}

// Instância global
const audio = new SoundManager();
