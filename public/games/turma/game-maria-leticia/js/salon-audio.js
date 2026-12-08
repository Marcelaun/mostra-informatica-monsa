/* ==========================================================================
   SALÃO DE BELEZA DA MARIA LETÍCIA - MOTOR DE ÁUDIO WEB SYNTH
   100% sintetizado com Web Audio API nativo (sem dependências externas)
   ========================================================================== */

class SalonAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.isMuted = false;
    this.isMusicPlaying = false;
    this.musicTimer = null;
    
    // Continuous loop sound nodes
    this.clipperOsc = null;
    this.clipperGain = null;
    this.showerNoise = null;
    this.showerGain = null;
    this.dryerNoise = null;
    this.dryerGain = null;

    this.initAudioContext();
  }

  initAudioContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      this.ctx = new AudioContextClass();
      
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.8;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.9;
      this.sfxGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.22;
      this.musicGain.connect(this.masterGain);
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.8, this.ctx.currentTime, 0.05);
    }
    return !this.isMuted;
  }

  // --- Sound: Tesoura (Scissors Cut) ---
  playScissors() {
    if (!this.ctx || this.isMuted) return;
    this.resume();

    const t = this.ctx.currentTime;
    
    // Snip 1 (close)
    this.triggerSnip(t);
    // Snip 2 (reopen click)
    this.triggerSnip(t + 0.07, 0.6);
  }

  triggerSnip(time, volume = 1.0) {
    const bufferSize = this.ctx.sampleRate * 0.04;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3200 + Math.random() * 800, time);
    filter.Q.value = 3;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.5 * volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(time);
    noise.stop(time + 0.05);
  }

  // --- Sound: Máquina de Cortar / Barbeador (Hair Clipper) ---
  startClipper() {
    if (!this.ctx || this.isMuted || this.clipperOsc) return;
    this.resume();

    const t = this.ctx.currentTime;
    this.clipperOsc = this.ctx.createOscillator();
    this.clipperOsc.type = 'sawtooth';
    this.clipperOsc.frequency.setValueAtTime(110, t); // 110Hz motor buzz

    // Add vibrato/sub-buzz
    const lfo = this.ctx.createOscillator();
    lfo.type = 'square';
    lfo.frequency.value = 35;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 25;
    lfo.connect(this.clipperOsc.frequency);
    lfo.start(t);
    this.clipperLfo = lfo;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(650, t);

    this.clipperGain = this.ctx.createGain();
    this.clipperGain.gain.setValueAtTime(0.001, t);
    this.clipperGain.gain.exponentialRampToValueAtTime(0.25, t + 0.08);

    this.clipperOsc.connect(filter);
    filter.connect(this.clipperGain);
    this.clipperGain.connect(this.sfxGain);

    this.clipperOsc.start(t);
  }

  stopClipper() {
    if (this.clipperOsc && this.clipperGain && this.ctx) {
      const t = this.ctx.currentTime;
      this.clipperGain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      setTimeout(() => {
        if (this.clipperOsc) {
          try {
            this.clipperOsc.stop();
            this.clipperLfo?.stop();
            this.clipperOsc.disconnect();
            this.clipperLfo?.disconnect();
          } catch(e) {}
          this.clipperOsc = null;
          this.clipperGain = null;
          this.clipperLfo = null;
        }
      }, 90);
    }
  }

  // --- Sound: Poção Mágica de Crescimento / Spray de Glitter ---
  playMagicSparkle() {
    if (!this.ctx || this.isMuted) return;
    this.resume();

    const t = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98, 2093.00]; // C5 to C7 arpeggio
    
    notes.forEach((freq, idx) => {
      const noteTime = t + idx * 0.045;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, noteTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, noteTime);
      gain.gain.linearRampToValueAtTime(0.2, noteTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.35);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(noteTime);
      osc.stop(noteTime + 0.4);
    });
  }

  // --- Sound: Ducha / Chuveirinho (Water Shower) ---
  startShower() {
    if (!this.ctx || this.isMuted || this.showerNoise) return;
    this.resume();

    const t = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    this.showerNoise = this.ctx.createBufferSource();
    this.showerNoise.buffer = buffer;
    this.showerNoise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, t);
    filter.Q.value = 1.2;

    this.showerGain = this.ctx.createGain();
    this.showerGain.gain.setValueAtTime(0.001, t);
    this.showerGain.gain.linearRampToValueAtTime(0.28, t + 0.15);

    this.showerNoise.connect(filter);
    filter.connect(this.showerGain);
    this.showerGain.connect(this.sfxGain);

    this.showerNoise.start(t);
  }

  stopShower() {
    if (this.showerNoise && this.showerGain && this.ctx) {
      const t = this.ctx.currentTime;
      this.showerGain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      setTimeout(() => {
        if (this.showerNoise) {
          try {
            this.showerNoise.stop();
            this.showerNoise.disconnect();
          } catch(e) {}
          this.showerNoise = null;
          this.showerGain = null;
        }
      }, 140);
    }
  }

  // --- Sound: Bolhas de Sabão Pop (Shampoo Bubble Pop) ---
  playBubblePop() {
    if (!this.ctx || this.isMuted) return;
    this.resume();

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    const baseFreq = 600 + Math.random() * 800;
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 2.2, t + 0.05);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.07);
  }

  // --- Sound: Secador de Cabelo (Blow Dryer) ---
  startDryer() {
    if (!this.ctx || this.isMuted || this.dryerNoise) return;
    this.resume();

    const t = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    this.dryerNoise = this.ctx.createBufferSource();
    this.dryerNoise.buffer = buffer;
    this.dryerNoise.loop = true;

    // Filter for air sound
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, t);

    // Motor tone
    const motor = this.ctx.createOscillator();
    motor.type = 'triangle';
    motor.frequency.setValueAtTime(140, t);
    const motorGain = this.ctx.createGain();
    motorGain.gain.value = 0.15;
    motor.connect(motorGain);
    motor.start(t);
    this.dryerMotor = motor;

    this.dryerGain = this.ctx.createGain();
    this.dryerGain.gain.setValueAtTime(0.001, t);
    this.dryerGain.gain.linearRampToValueAtTime(0.22, t + 0.2);

    this.dryerNoise.connect(filter);
    filter.connect(this.dryerGain);
    motorGain.connect(this.dryerGain);
    this.dryerGain.connect(this.sfxGain);

    this.dryerNoise.start(t);
  }

  stopDryer() {
    if (this.dryerNoise && this.dryerGain && this.ctx) {
      const t = this.ctx.currentTime;
      this.dryerGain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      setTimeout(() => {
        if (this.dryerNoise) {
          try {
            this.dryerNoise.stop();
            this.dryerMotor?.stop();
            this.dryerNoise.disconnect();
            this.dryerMotor?.disconnect();
          } catch(e) {}
          this.dryerNoise = null;
          this.dryerMotor = null;
          this.dryerGain = null;
        }
      }, 200);
    }
  }

  // --- Sound: Chapadinha / Alisador Sizzle ---
  playSizzle() {
    if (!this.ctx || this.isMuted) return;
    this.resume();

    const t = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.12;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.4));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(4500, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(t);
    noise.stop(t + 0.13);
  }

  // --- Sound: Babyliss Modelador de Cachos Boing ---
  playCurlBoing() {
    if (!this.ctx || this.isMuted) return;
    this.resume();

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, t);
    osc.frequency.exponentialRampToValueAtTime(800, t + 0.1);
    osc.frequency.exponentialRampToValueAtTime(440, t + 0.22);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.26);
  }

  // --- Sound: Pente / Escova (Comb Brush) ---
  playComb() {
    if (!this.ctx || this.isMuted) return;
    this.resume();

    const t = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.08;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, t);
    filter.Q.value = 1.5;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(t);
    noise.stop(t + 0.09);
  }

  // --- Sound: Câmera Fotográfica (Shutter + Flash) ---
  playCameraShutter() {
    if (!this.ctx || this.isMuted) return;
    this.resume();

    const t = this.ctx.currentTime;
    // Click 1 (Mirror up)
    this.triggerShutterClick(t, 600);
    // Click 2 (Shutter close)
    this.triggerShutterClick(t + 0.06, 950);
    
    // Flash chime
    setTimeout(() => {
      this.playSparkleChime();
    }, 100);
  }

  triggerShutterClick(time, freq) {
    const osc = this.ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(60, time + 0.035);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.35, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(time);
    osc.stop(time + 0.045);
  }

  playSparkleChime() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    [1046.5, 1318.5, 1567.9, 2093.0].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + i * 0.05);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.2, t + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.05 + 0.3);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t + i * 0.05);
      osc.stop(t + i * 0.05 + 0.35);
    });
  }

  // --- Sound: Reações Vocais / Riso Fofo do Cliente ---
  playReaction(type = 'happy') {
    if (!this.ctx || this.isMuted) return;
    this.resume();

    const t = this.ctx.currentTime;
    if (type === 'happy' || type === 'love') {
      // "Hihihi!" / "Amei!"
      const freqs = [587.33, 739.99, 880.00]; // D5, F#5, A5
      freqs.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + idx * 0.08);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.18, t + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.08 + 0.16);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t + idx * 0.08);
        osc.stop(t + idx * 0.08 + 0.18);
      });
    } else if (type === 'tickle') {
      // Giggles
      for (let i = 0; i < 4; i++) {
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(650 + (i % 2) * 120, t + i * 0.06);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.15, t + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.05);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t + i * 0.06);
        osc.stop(t + i * 0.06 + 0.06);
      }
    }
  }

  // --- Background Melody: Música Alegre e Fofa do Salão ---
  toggleMusic() {
    this.resume();
    if (this.isMusicPlaying) {
      this.stopMusic();
      return false;
    } else {
      this.startMusic();
      return true;
    }
  }

  startMusic() {
    if (!this.ctx || this.isMusicPlaying) return;
    this.isMusicPlaying = true;

    // Upbeat, cute pentatonic chord progression (C - Am - F - G)
    const melody = [
      { note: 523.25, dur: 0.3 }, // C5
      { note: 659.25, dur: 0.3 }, // E5
      { note: 783.99, dur: 0.3 }, // G5
      { note: 880.00, dur: 0.4 }, // A5
      { note: 783.99, dur: 0.3 }, // G5
      { note: 659.25, dur: 0.3 }, // E5
      { note: 587.33, dur: 0.4 }, // D5
      { note: 523.25, dur: 0.5 }, // C5
      { note: 440.00, dur: 0.3 }, // A4
      { note: 523.25, dur: 0.3 }, // C5
      { note: 659.25, dur: 0.4 }, // E5
      { note: 587.33, dur: 0.6 }, // D5
    ];

    let noteIdx = 0;
    const playNext = () => {
      if (!this.isMusicPlaying || !this.ctx) return;
      const cur = melody[noteIdx];
      const t = this.ctx.currentTime;

      // Soft electric piano / bell voice
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(cur.note, t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.08, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + cur.dur);

      osc.connect(gain);
      gain.connect(this.musicGain);

      osc.start(t);
      osc.stop(t + cur.dur + 0.05);

      noteIdx = (noteIdx + 1) % melody.length;
      this.musicTimer = setTimeout(playNext, cur.dur * 900);
    };

    playNext();
  }

  stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

// Global instance
window.salonAudio = new SalonAudio();
