// Rancho do Boiadeiro 3D - Sistema de Áudio Procedural (Web Audio API)
// Não requer nenhum arquivo MP3 externo! Funciona instantaneamente offline e online.

class RanchAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.lastMooTime = 0;
    this.lastFootstepTime = 0;
    this.initAudioOnUserAction();
  }

  initAudioOnUserAction() {
    const unlock = () => {
      if (!this.ctx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContext();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      window.removeEventListener('click', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    };

    window.addEventListener('click', unlock);
    window.addEventListener('keydown', unlock);
    window.addEventListener('touchstart', unlock);
  }

  ensureContext() {
    if (!this.enabled) return false;
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return true;
  }

  toggleSound() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  // Toque Autêntico do Berrante Pantaneiro (Chicote / Toque de Reunir o Gado)
  playBerrante() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;

    // O berrante tem uma nota inicial grave que sobe para o tom principal com rica ressonância harmônica
    const notes = [
      { freq: 110, dur: 0.35, gain: 0.3 }, // Lá grave inicial
      { freq: 165, dur: 0.5, gain: 0.45 }, // Mi
      { freq: 220, dur: 1.4, gain: 0.5 },  // Lá agudo com sustentação e vibrato
      { freq: 220, dur: 0.9, gain: 0.35 }  // Eco final
    ];

    let startOffset = 0;
    notes.forEach((note, idx) => {
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      // Formante do berrante (chifre de boi dá efeito passa-banda vocal)
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(note.freq * 2.2, now + startOffset);
      filter.Q.setValueAtTime(3.5, now + startOffset);

      osc1.type = 'sawtooth';
      osc2.type = 'triangle';

      osc1.frequency.setValueAtTime(note.freq, now + startOffset);
      osc2.frequency.setValueAtTime(note.freq * 1.008, now + startOffset); // Leve desafinação rica

      // Vibrato característico do berranteiro
      if (idx >= 2) {
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.setValueAtTime(5.5, now + startOffset);
        lfoGain.gain.setValueAtTime(4.0, now + startOffset);
        lfo.connect(osc1.frequency);
        lfo.start(now + startOffset);
        lfo.stop(now + startOffset + note.dur);
      }

      gainNode.gain.setValueAtTime(0.001, now + startOffset);
      gainNode.gain.linearRampToValueAtTime(note.gain, now + startOffset + 0.1);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + startOffset + note.dur);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc1.start(now + startOffset);
      osc2.start(now + startOffset);
      osc1.stop(now + startOffset + note.dur);
      osc2.stop(now + startOffset + note.dur);

      startOffset += note.dur * 0.75;
    });
  }

  // Mugido de Boi / Vaca realista (Muuu)
  playMoo(pitchMultiplier = 1.0, isCalf = false) {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;
    if (now - this.lastMooTime < 0.8) return; // Evitar sobreposição excessiva
    this.lastMooTime = now;

    const baseFreq = isCalf ? 190 * pitchMultiplier : 85 * pitchMultiplier;
    const duration = isCalf ? 0.9 : 1.6;

    const osc = this.ctx.createOscillator();
    const subOsc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    subOsc.type = 'sine';

    // Curva de pitch realista do mugido (sobe suave e desce no final)
    osc.frequency.setValueAtTime(baseFreq * 0.95, now);
    osc.frequency.linearRampToValueAtTime(baseFreq * 1.15, now + 0.4);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.82, now + duration);

    subOsc.frequency.setValueAtTime(baseFreq * 0.5, now);
    subOsc.frequency.linearRampToValueAtTime(baseFreq * 0.6, now + 0.4);
    subOsc.frequency.exponentialRampToValueAtTime(baseFreq * 0.45, now + duration);

    // Formante vocal
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isCalf ? 750 : 380, now);
    filter.frequency.linearRampToValueAtTime(isCalf ? 950 : 520, now + 0.5);
    filter.frequency.exponentialRampToValueAtTime(isCalf ? 600 : 320, now + duration);
    filter.Q.setValueAtTime(4.0, now);

    gainNode.gain.setValueAtTime(0.001, now);
    gainNode.gain.linearRampToValueAtTime(0.3, now + 0.25);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    subOsc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    osc.start(now);
    subOsc.start(now);
    osc.stop(now + duration);
    subOsc.stop(now + duration);
  }

  // Chocalho / Sino de Boi (Cowbell rústico)
  playCowbell() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc2.type = 'square';

    osc.frequency.setValueAtTime(540, now);
    osc2.frequency.setValueAtTime(800, now);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, now);
    filter.Q.setValueAtTime(8.0, now);

    gainNode.gain.setValueAtTime(0.2, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.3);
    osc2.stop(now + 0.3);
  }

  // Som de Dinheiro / Caixa Registradora (Venda de Gado ou Leite)
  playCash() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;

    // Arpeggio brilhante de moedas
    [987.77, 1318.51, 1567.98, 2093.00].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);

      gainNode.gain.setValueAtTime(0.001, now + i * 0.07);
      gainNode.gain.linearRampToValueAtTime(0.18, now + i * 0.07 + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.35);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.36);
    });
  }

  // Som de Alimentar / Despejar Ração no Cocho
  playFeed() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;

    // Ruído de grãos e feno caindo
    const bufferSize = this.ctx.sampleRate * 0.3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.setValueAtTime(2.0, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(now);
  }

  // Som de Ordenha Mecânica / Jato de Leite
  playMilking() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;

    [0, 0.18].forEach(timeOffset => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now + timeOffset);
      osc.frequency.exponentialRampToValueAtTime(220, now + timeOffset + 0.12);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(600, now + timeOffset);

      gain.gain.setValueAtTime(0.25, now + timeOffset);
      gain.gain.exponentialRampToValueAtTime(0.01, now + timeOffset + 0.12);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + timeOffset);
      osc.stop(now + timeOffset + 0.13);
    });
  }

  // Som de Passos na Terra / Grama do Peão
  playFootstep() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;
    if (now - this.lastFootstepTime < 0.25) return;
    this.lastFootstepTime = now;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.08);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(280, now);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  // Som de Conclusão de Missão / Level Up
  playMissionSuccess() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.50]; // Acorde Maior de C

    chord.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0.01, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.2, now + idx * 0.08 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.6);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.62);
    });
  }

  // Relincho de Cavalo (Horse Whinny)
  playHorseWhinny() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const gainNode = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(450, now);
    osc.frequency.linearRampToValueAtTime(750, now + 0.25);
    osc.frequency.linearRampToValueAtTime(320, now + 1.2);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(14, now);
    lfoGain.gain.setValueAtTime(40, now);
    lfo.connect(osc.frequency);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.Q.setValueAtTime(3.0, now);

    gainNode.gain.setValueAtTime(0.001, now);
    gainNode.gain.linearRampToValueAtTime(0.3, now + 0.15);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    lfo.start(now);
    osc.start(now);
    lfo.stop(now + 1.25);
    osc.stop(now + 1.25);
  }

  // Galope de Cascos de Cavalo (Clip-Clop)
  playHoofStep() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;

    [0, 0.09].forEach(offset => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now + offset);
      osc.frequency.exponentialRampToValueAtTime(50, now + offset + 0.07);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(400, now + offset);

      gain.gain.setValueAtTime(0.18, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.07);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + offset);
      osc.stop(now + offset + 0.08);
    });
  }

  // Som de Laço / Corda zunindo no ar
  playLassoSound() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;

    const bufferSize = this.ctx.sampleRate * 0.25;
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
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.2);
    filter.Q.setValueAtTime(5.0, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(now);
  }
}

// Instância global de áudio
window.ranchAudio = new RanchAudio();
