/**
 * AudioManager - Sintetizador de Áudio Procedural usando Web Audio API
 * Sem necessidade de arquivos de áudio externos.
 */
class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('skyhopper_sound_muted') === 'true';
    this.chargingOsc = null;
    this.chargingGain = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('skyhopper_sound_muted', this.muted);
    return this.muted;
  }

  isMuted() {
    return this.muted;
  }

  /**
   * Inicia o som contínuo de carregamento de força
   */
  startChargingSound() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    this.stopChargingSound();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    // A frequência sobe gradualmente até 500Hz simulando tensão da mola
    osc.frequency.exponentialRampToValueAtTime(550, this.ctx.currentTime + 1.8);

    // Filtro passa-baixa para suavizar o som de zumbido
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 1.8);

    gain.gain.setValueAtTime(0.01, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.12, this.ctx.currentTime + 0.1);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    this.chargingOsc = osc;
    this.chargingGain = gain;
  }

  stopChargingSound() {
    if (this.chargingOsc) {
      try {
        if (this.chargingGain && this.ctx) {
          this.chargingGain.gain.setValueAtTime(this.chargingGain.gain.value, this.ctx.currentTime);
          this.chargingGain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
        }
        this.chargingOsc.stop(this.ctx ? this.ctx.currentTime + 0.05 : 0);
      } catch (e) {}
      this.chargingOsc = null;
      this.chargingGain = null;
    }
  }

  /**
   * Som de Salto (Boing / Spring)
   */
  playJumpSound() {
    this.stopChargingSound();
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    const t = this.ctx.currentTime;
    osc.frequency.setValueAtTime(260, t);
    osc.frequency.exponentialRampToValueAtTime(620, t + 0.15);

    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.22);
  }

  /**
   * Som de Pouso Suave na Plataforma
   */
  playLandSound() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    const t = this.ctx.currentTime;
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(80, t + 0.12);

    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.15);
  }

  /**
   * Som de Pouso Perfeito (Acorde Cristalino Harmonioso)
   */
  playPerfectSound(comboCount = 1) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    // Frequências da escala maior que sobem com o combo
    const baseFreqs = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    const shift = (comboCount % 4);

    baseFreqs.forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = this.ctx.currentTime + (index * 0.05);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq * Math.pow(1.05, shift), t);

      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  /**
   * Som de Queda / Game Over
   */
  playFallSound() {
    this.stopChargingSound();
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    const t = this.ctx.currentTime;
    osc.frequency.setValueAtTime(320, t);
    osc.frequency.exponentialRampToValueAtTime(60, t + 0.5);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, t);
    filter.frequency.exponentialRampToValueAtTime(100, t + 0.5);

    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.6);
  }

  /**
   * Som de Clique na UI
   */
  playClickSound() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    const t = this.ctx.currentTime;
    osc.frequency.setValueAtTime(800, t);
    osc.frequency.exponentialRampToValueAtTime(400, t + 0.05);

    gain.gain.setValueAtTime(0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.06);
  }

  /**
   * Som de Seleção/Equipamento de Personagem
   */
  playSelectSound() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    [440, 554.37, 659.25].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = this.ctx.currentTime + (idx * 0.05);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.2);
    });
  }
}

// Exporta globalmente para o jogo
window.soundManager = new SoundManager();
