/**
 * FESTIVAL DE PIPA 3D - SISTEMA DE ÁUDIO PROCEDURAL (Web Audio API)
 * Gera efeitos sonoros realistas sem necessidade de arquivos externos:
 * - Vento dinâmico modulado por altitude e velocidade
 * - Zunido e vibração de plástico/papel da pipa no vento forte
 * - Tensão estridente da linha
 * - Raspagem e faíscas ao cruzar linhas (atrito de cerol)
 * - Estalo seco de linha cortada ("PLOC!")
 * - Moedas e comemoração de corte ("RELO!")
 */

class SoundSystem {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.initialized = false;
    
    // Nós de áudio contínuo
    this.windNode = null;
    this.windGain = null;
    this.windFilter = null;

    this.flutterNode = null;
    this.flutterGain = null;

    this.humNode = null;
    this.humGain = null;
  }

  init() {
    if (this.initialized) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      this.setupContinuousSounds();
      this.initialized = true;
    } catch (e) {
      console.warn("Web Audio API não suportada ou bloqueada:", e);
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setupContinuousSounds() {
    if (!this.ctx) return;

    // 1. Som de Vento Contínuo (White Noise + Bandpass Filter)
    const bufferSize = 2 * this.ctx.sampleRate;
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
    this.windFilter.frequency.value = 350;
    this.windFilter.Q.value = 1.2;

    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.08;

    whiteNoise.connect(this.windFilter);
    this.windFilter.connect(this.windGain);
    this.windGain.connect(this.ctx.destination);
    whiteNoise.start();

    // 2. Som de Vibração / Flutter da Pipa (Oscilador modulado)
    this.flutterNode = this.ctx.createOscillator();
    this.flutterNode.type = 'sawtooth';
    this.flutterNode.frequency.value = 45;

    const flutterFilter = this.ctx.createBiquadFilter();
    flutterFilter.type = 'lowpass';
    flutterFilter.frequency.value = 180;

    this.flutterGain = this.ctx.createGain();
    this.flutterGain.gain.value = 0.0;

    this.flutterNode.connect(flutterFilter);
    flutterFilter.connect(this.flutterGain);
    this.flutterGain.connect(this.ctx.destination);
    this.flutterNode.start();

    // 3. Zunido da Linha Esticada (Harmônico agudo sutil)
    this.humNode = this.ctx.createOscillator();
    this.humNode.type = 'sine';
    this.humNode.frequency.value = 220;

    this.humGain = this.ctx.createGain();
    this.humGain.gain.value = 0.0;

    this.humNode.connect(this.humGain);
    this.humGain.connect(this.ctx.destination);
    this.humNode.start();
  }

  // Atualiza parâmetros dinâmicos de voo a cada frame
  updateFlight(speed, tension, altitude) {
    if (!this.initialized || this.isMuted || !this.ctx) return;

    const now = this.ctx.currentTime;

    // Atualiza filtro do vento com base na velocidade e altitude
    if (this.windFilter && this.windGain) {
      const targetFreq = 250 + speed * 12 + altitude * 3;
      const targetGain = Math.min(0.25, 0.05 + speed * 0.005);
      this.windFilter.frequency.setTargetAtTime(targetFreq, now, 0.1);
      this.windGain.gain.setTargetAtTime(targetGain, now, 0.1);
    }

    // Vibração do plástico no vento forte ou durante puxão
    if (this.flutterGain && this.flutterNode) {
      const flutterVal = speed > 12 ? Math.min(0.12, (speed - 12) * 0.008) : 0;
      this.flutterGain.gain.setTargetAtTime(flutterVal, now, 0.05);
      this.flutterNode.frequency.setTargetAtTime(40 + speed * 2.5, now, 0.05);
    }

    // Zunido da linha sob alta tensão
    if (this.humGain && this.humNode) {
      const humVal = tension > 0.6 ? (tension - 0.6) * 0.08 : 0;
      this.humGain.gain.setTargetAtTime(humVal, now, 0.05);
      this.humNode.frequency.setTargetAtTime(200 + tension * 400, now, 0.05);
    }
  }

  // Som de atrito de cerol quando as linhas se cruzam
  playFriction() {
    if (!this.initialized || this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(800 + Math.random() * 400, now);
    osc.frequency.exponentialRampToValueAtTime(1400 + Math.random() * 600, now + 0.1);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  // Estalo de linha cortada ("PLOC!")
  playCut() {
    if (!this.initialized || this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Estalo percussivo
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(450, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.15);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  // Som de puxão veloz (Swish)
  playPull() {
    if (!this.initialized || this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.18);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  // Fanfarra de comemoração / Moedas ganhas
  playVictory() {
    if (!this.initialized || this.isMuted || !this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // Acorde Dó Maior
    notes.forEach((freq, idx) => {
      const now = this.ctx.currentTime + idx * 0.08;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    });
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.windGain) {
      this.windGain.gain.value = this.isMuted ? 0 : 0.08;
    }
    return this.isMuted;
  }
}

window.soundSystem = new SoundSystem();
