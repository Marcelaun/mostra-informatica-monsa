/**
 * SHINOBI LEGENDS - Motor de Áudio Anime (Web Audio API)
 * Efeitos sonoros de katana flamejante, Shunpo, explosão de Despertar e trilha anime
 */

class AnimeSoundEngine {
  constructor() {
    this.ctx = null;
    this.soundEnabled = true;
    this.musicEnabled = true;
    this.bgmPlaying = false;
    this.bgmTimer = null;
    this.currentStep = 0;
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

  // Corte de Katana Flamejante (Respiração da Chama)
  playSlash() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(950, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.13);

      gain.gain.setValueAtTime(0.38, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.13);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.14);
    } catch (e) {}
  }

  // Ativação do Modo Despertar / Bankai / Super Saiyan (Explosão de Aura)
  playAwakening() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      // Explosão de energia
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.35);

      gain.gain.setValueAtTime(0.45, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.45);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.46);

      // Sino harmônico celestial de poder supremo
      [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
        const hOsc = this.ctx.createOscillator();
        const hGain = this.ctx.createGain();
        const t = now + 0.15 + (idx * 0.05);

        hOsc.type = 'triangle';
        hOsc.frequency.setValueAtTime(freq, t);

        hGain.gain.setValueAtTime(0.25, t);
        hGain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

        hOsc.connect(hGain);
        hGain.connect(this.ctx.destination);

        hOsc.start(t);
        hOsc.stop(t + 0.36);
      });
    } catch (e) {}
  }

  // Shunpo / Passo Relâmpago (Flash Step)
  playDash() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.07);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.16);

      gain.gain.setValueAtTime(0.32, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.16);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.17);
    } catch (e) {}
  }

  // Pulo Ninja Shinobi
  playJump() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.12);

      gain.gain.setValueAtTime(0.22, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.13);
    } catch (e) {}
  }

  playDoubleJump() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(450, now);
      osc.frequency.exponentialRampToValueAtTime(950, now + 0.14);

      gain.gain.setValueAtTime(0.25, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.14);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.15);
    } catch (e) {}
  }

  // Derrota de Demônio (Explosão de Trovão)
  playExplosion() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.25);

      gain.gain.setValueAtTime(0.42, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.26);
    } catch (e) {}
  }

  // Coleta de Orbe de Chakra Místico
  playCore() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      const notes = [587.33, 880.00, 1174.66, 1760.00]; // D5, A5, D6, A6
      notes.forEach((freq, idx) => {
        const now = this.ctx.currentTime + (idx * 0.04);
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.19);
      });
    } catch (e) {}
  }

  // Dano Recebido
  playHurt() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.linearRampToValueAtTime(70, now + 0.22);

      gain.gain.setValueAtTime(0.35, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.22);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.23);
    } catch (e) {}
  }

  // Vitória no Capítulo
  playVictory() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      const melody = [
        { f: 523.25, d: 0.12 },
        { f: 659.25, d: 0.12 },
        { f: 783.99, d: 0.12 },
        { f: 1046.50, d: 0.35 }
      ];
      let t = this.ctx.currentTime;
      melody.forEach(n => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.f, t);
        gain.gain.setValueAtTime(0.26, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + n.d);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + n.d + 0.05);
        t += n.d;
      });
    } catch (e) {}
  }

  playGameOver() {
    if (!this.soundEnabled || !this.ctx) return;
    try {
      const notes = [330, 293.66, 261.63, 196];
      let t = this.ctx.currentTime;
      notes.forEach(f => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.25, t);
        gain.gain.linearRampToValueAtTime(0.01, t + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.26);
        t += 0.24;
      });
    } catch (e) {}
  }

  // Trilha Épica de Anime Battle Shonen (Arpeggios enérgicos estilo abertura de anime)
  startBGM() {
    if (!this.musicEnabled || this.bgmPlaying || !this.ctx) return;
    this.bgmPlaying = true;

    // Escala Pentatônica Japonesa / Anime Rock (Insen / Hirajoshi moderna)
    const leadNotes = [329.63, 349.23, 440.00, 493.88, 523.25, 659.25];
    const bassNotes = [82.41, 98.00, 110.00, 123.47];

    const stepDuration = 0.16;
    const playStep = () => {
      if (!this.bgmPlaying || !this.musicEnabled || !this.ctx) return;
      const now = this.ctx.currentTime;

      // Baixo agressivo
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      const bassFreq = bassNotes[(Math.floor(this.currentStep / 2)) % bassNotes.length];

      bassOsc.type = 'sawtooth';
      bassOsc.frequency.setValueAtTime(bassFreq, now);
      bassGain.gain.setValueAtTime(0.08, now);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + stepDuration * 0.95);

      bassOsc.connect(bassGain);
      bassGain.connect(this.ctx.destination);
      bassOsc.start(now);
      bassOsc.stop(now + stepDuration);

      // Lead estilo Shamisen / Guitarra de Anime
      if (Math.random() > 0.2) {
        const leadOsc = this.ctx.createOscillator();
        const leadGain = this.ctx.createGain();
        const note = leadNotes[Math.floor(Math.random() * leadNotes.length)];

        leadOsc.type = 'square';
        leadOsc.frequency.setValueAtTime(note, now);
        leadGain.gain.setValueAtTime(0.045, now);
        leadGain.gain.exponentialRampToValueAtTime(0.001, now + stepDuration * 0.85);

        leadOsc.connect(leadGain);
        leadGain.connect(this.ctx.destination);
        leadOsc.start(now);
        leadOsc.stop(now + stepDuration);
      }

      this.currentStep++;
      this.bgmTimer = setTimeout(playStep, stepDuration * 1000);
    };

    playStep();
  }

  stopBGM() {
    this.bgmPlaying = false;
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    return this.soundEnabled;
  }

  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    if (this.musicEnabled) {
      this.init();
      this.startBGM();
    } else {
      this.stopBGM();
    }
    return this.musicEnabled;
  }
}

const soundEngine = new AnimeSoundEngine();
