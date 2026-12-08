/**
 * AudioEngine - Gerador Procedural de Efeitos Sonoros e Trilha Sonora
 * Implementado 100% via Web Audio API (Zero arquivos externos, zero dependências quebradas)
 */

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.musicEnabled = true;
    this.masterGain = null;
    this.sfxGain = null;
    this.musicGain = null;

    this.chaseOscillator = null;
    this.chaseGain = null;
    this.chaseTimer = null;
    this.isChasing = false;

    this.ambientTimer = null;
  }

  init() {
    if (this.ctx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    this.ctx = new AudioContext();

    // Nós de Ganho Mestre
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.setValueAtTime(1.0, this.ctx.currentTime);
    this.sfxGain.connect(this.masterGain);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
    this.musicGain.connect(this.masterGain);

    this.startAmbientMusic();
  }

  ensureContext() {
    if (!this.ctx) {
      this.init();
    } else if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setSfxEnabled(val) {
    this.sfxEnabled = val;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setValueAtTime(val ? 1.0 : 0.0, this.ctx.currentTime);
    }
  }

  setMusicEnabled(val) {
    this.musicEnabled = val;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setValueAtTime(val ? 0.35 : 0.0, this.ctx.currentTime);
    }
  }

  // Passos do jogador
  playFootstep(isSprinting = false, isCrouching = false) {
    if (!this.sfxEnabled || !this.ctx) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    const baseFreq = isCrouching ? 80 : (isSprinting ? 140 : 110);
    const volume = isCrouching ? 0.04 : (isSprinting ? 0.18 : 0.09);

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq + Math.random() * 20, t);
    osc.frequency.exponentialRampToValueAtTime(35, t + 0.08);

    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.08);
  }

  // Pegar ovo do ninho
  playEggPick(rarity = 'common') {
    if (!this.sfxEnabled || !this.ctx) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    let freqs = [523.25, 659.25, 783.99, 1046.50]; // Dó, Mi, Sol, Dó
    if (rarity === 'golden') {
      freqs = [440, 554.37, 659.25, 880, 1108.73, 1318.51];
    } else if (rarity === 'ruby' || rarity === 'emerald') {
      freqs = [587.33, 739.99, 880, 1174.66];
    }

    freqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = rarity === 'golden' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t + idx * 0.06);

      gain.gain.setValueAtTime(0, t + idx * 0.06);
      gain.gain.linearRampToValueAtTime(0.18, t + idx * 0.06 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.06 + 0.35);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t + idx * 0.06);
      osc.stop(t + idx * 0.06 + 0.4);
    });
  }

  // Entregar ovos no carrinho de fuga (Fanfarra alegre)
  playEggDeposit() {
    if (!this.sfxEnabled || !this.ctx) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const chords = [
      { f: 523.25, time: 0 },
      { f: 659.25, time: 0.08 },
      { f: 783.99, time: 0.16 },
      { f: 1046.50, time: 0.24 },
      { f: 1318.51, time: 0.36 }
    ];

    chords.forEach(note => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.f, t + note.time);

      gain.gain.setValueAtTime(0, t + note.time);
      gain.gain.linearRampToValueAtTime(0.2, t + note.time + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + note.time + 0.5);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t + note.time);
      osc.stop(t + note.time + 0.6);
    });
  }

  // Arremessar distração (Whoosh)
  playDistractionThrow() {
    if (!this.sfxEnabled || !this.ctx) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, t);
    osc.frequency.exponentialRampToValueAtTime(200, t + 0.18);

    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.2);
  }

  // Impacto da distração no chão (Clatter)
  playDistractionLand() {
    if (!this.sfxEnabled || !this.ctx) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    [0, 0.06, 0.11].forEach((delay, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(700 - i * 150, t + delay);

      gain.gain.setValueAtTime(0.12 - i * 0.03, t + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.05);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t + delay);
      osc.stop(t + delay + 0.06);
    });
  }

  // Bomba de Fumaça (Puff explosivo macio)
  playSmokeBomb() {
    if (!this.sfxEnabled || !this.ctx) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.45);

    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.5);
  }

  // Alerta do Guardião (Grito agudo / Squawk de surpresa)
  playGuardAlert() {
    if (!this.sfxEnabled || !this.ctx) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, t);
    osc.frequency.linearRampToValueAtTime(740, t + 0.12);
    osc.frequency.linearRampToValueAtTime(450, t + 0.28);

    gain.gain.setValueAtTime(0.28, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.38);
  }

  // Ronco do Monstro adormecido (Zzz)
  playGuardSnore() {
    if (!this.sfxEnabled || !this.ctx) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(65, t);
    osc.frequency.linearRampToValueAtTime(95, t + 0.8);
    osc.frequency.linearRampToValueAtTime(60, t + 1.5);

    gain.gain.setValueAtTime(0.01, t);
    gain.gain.linearRampToValueAtTime(0.08, t + 0.7);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.6);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 1.7);
  }

  // Trilha Dinâmica de Perseguição / Fuga
  setChaseState(chasing) {
    if (this.isChasing === chasing) return;
    this.isChasing = chasing;

    if (!this.musicEnabled || !this.ctx) return;
    this.ensureContext();

    if (chasing) {
      this.startChaseRhythm();
    } else {
      this.stopChaseRhythm();
    }
  }

  startChaseRhythm() {
    this.stopChaseRhythm();
    let step = 0;
    this.chaseTimer = setInterval(() => {
      if (!this.isChasing || !this.musicEnabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      const notes = [130.81, 146.83, 155.56, 174.61]; // C3, D3, Eb3, F3
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(notes[step % notes.length], t);

      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

      osc.connect(gain);
      gain.connect(this.musicGain);

      osc.start(t);
      osc.stop(t + 0.2);
      step++;
    }, 220);
  }

  stopChaseRhythm() {
    if (this.chaseTimer) {
      clearInterval(this.chaseTimer);
      this.chaseTimer = null;
    }
  }

  // Música ambiente misteriosa / furtiva
  startAmbientMusic() {
    if (this.ambientTimer) clearInterval(this.ambientTimer);

    const scale = [261.63, 311.13, 349.23, 392.00, 466.16]; // Pentatônica menor
    this.ambientTimer = setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.isChasing) return;
      if (Math.random() < 0.4) {
        const t = this.ctx.currentTime;
        const note = scale[Math.floor(Math.random() * scale.length)];
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(note, t);

        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.05, t + 0.6);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);

        osc.connect(gain);
        gain.connect(this.musicGain);

        osc.start(t);
        osc.stop(t + 2.6);
      }
    }, 1800);
  }

  // Vitória
  playVictory() {
    if (!this.sfxEnabled || !this.ctx) return;
    this.ensureContext();
    const t = this.ctx.currentTime;
    const fanfare = [
      { f: 523.25, time: 0 },
      { f: 659.25, time: 0.14 },
      { f: 783.99, time: 0.28 },
      { f: 1046.50, time: 0.45 },
      { f: 880.00, time: 0.6 },
      { f: 1046.50, time: 0.78 }
    ];

    fanfare.forEach(note => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.f, t + note.time);

      gain.gain.setValueAtTime(0, t + note.time);
      gain.gain.linearRampToValueAtTime(0.22, t + note.time + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + note.time + 0.6);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t + note.time);
      osc.stop(t + note.time + 0.65);
    });
  }

  // Derrota / Captura
  playGameOver() {
    if (!this.sfxEnabled || !this.ctx) return;
    this.ensureContext();
    const t = this.ctx.currentTime;
    const sadNotes = [392.00, 369.99, 349.23, 311.13, 261.63];

    sadNotes.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t + idx * 0.22);

      gain.gain.setValueAtTime(0.18, t + idx * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.22 + 0.35);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t + idx * 0.22);
      osc.stop(t + idx * 0.22 + 0.4);
    });
  }
}

// Instância global do sintetizador de áudio
window.audioEngine = new AudioEngine();
