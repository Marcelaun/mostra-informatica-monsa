// Procedural Web Audio API Synthwave Engine & Sound FX for Neon Edge: Kamilly
class SoundManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.isMuted = false;
    this.isPlayingMusic = false;
    this.bpm = 126;
    this.step = 0;
    this.musicTimer = null;
    this.bossMode = false;
    this.overdriveMode = false;
    
    // Scale: D Minor Pentatonic / Synthwave scale
    this.bassNotes = [73.42, 82.41, 87.31, 98.00, 110.00, 123.47, 130.81, 146.83]; // D2, E2, F2, G2, A2, B2, C3, D3
    this.leadScale = [293.66, 329.63, 349.23, 392.00, 440.00, 523.25, 587.33]; // D4, E4, F4, G4, A4, C5, D5
    
    // Load muted state
    const saved = localStorage.getItem('kamilly_muted');
    if (saved !== null) {
      this.isMuted = (saved === 'true');
    }
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.7, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
      
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
      this.musicGain.connect(this.masterGain);
      
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(0.6, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);
    } catch (e) {
      console.warn("AudioContext init error:", e);
    }
  }

  ensureContext() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.ensureContext();
    this.isMuted = !this.isMuted;
    localStorage.setItem('kamilly_muted', this.isMuted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.7, this.ctx.currentTime, 0.05);
    }
    return this.isMuted;
  }

  // ================= SYNTHWAVE MUSIC SEQUENCER =================
  startMusic() {
    this.ensureContext();
    if (this.isPlayingMusic) return;
    this.isPlayingMusic = true;
    this.step = 0;
    this.scheduleNextBeat();
  }

  stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  setBossMode(active) {
    this.bossMode = active;
    this.bpm = active ? 140 : 126;
  }

  setOverdrive(active) {
    this.overdriveMode = active;
    this.bpm = active ? 150 : (this.bossMode ? 140 : 126);
  }

  scheduleNextBeat() {
    if (!this.isPlayingMusic || !this.ctx) return;
    
    const stepDuration = 60 / this.bpm / 4; // 16th note
    const time = this.ctx.currentTime + 0.02;
    
    // Play synthwave sequence step
    this.playSequencerStep(time, this.step);
    
    this.step = (this.step + 1) % 64;
    this.musicTimer = setTimeout(() => {
      this.scheduleNextBeat();
    }, stepDuration * 1000);
  }

  playSequencerStep(time, step) {
    if (!this.ctx || this.isMuted) return;

    // 1. Kick Drum (On beats 0, 4, 8, 12...)
    if (step % 4 === 0) {
      this.synthKick(time);
    }

    // 2. Snare Drum (On beats 4, 12, 20...)
    if (step % 8 === 4) {
      this.synthSnare(time);
    }

    // 3. Hi-Hat (Every 2nd 16th note off-beat)
    if (step % 2 === 1) {
      this.synthHiHat(time, step % 4 === 2 ? 0.35 : 0.2);
    }

    // 4. Synthwave Arpeggiated Bass (Pumping 16th notes)
    // Progression: D minor -> F major -> C major -> A minor (every 16 steps)
    let rootFreq = 73.42; // D2
    const bar = Math.floor(step / 16);
    if (bar === 1) rootFreq = 87.31; // F2
    else if (bar === 2) rootFreq = 65.41; // C2
    else if (bar === 3) rootFreq = 55.00; // A1

    // Bassline pattern: root, root, octave, 5th, etc.
    const pattern = [0, 0, 12, 7, 0, 12, 7, 0];
    const semitone = pattern[step % 8];
    const freq = rootFreq * Math.pow(2, semitone / 12);
    
    this.synthBassNote(time, freq, 0.12);

    // 5. Synth Lead Melody (Cyber synth bells during overdrive/boss)
    if (this.overdriveMode || (step % 4 === 0 && Math.random() > 0.4)) {
      const leadNote = this.leadScale[Math.floor(Math.random() * this.leadScale.length)];
      this.synthLeadNote(time, leadNote, 0.2);
    }
  }

  synthKick(time) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(32, time + 0.12);
    
    gain.gain.setValueAtTime(0.8, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
    
    osc.connect(gain);
    gain.connect(this.musicGain);
    
    osc.start(time);
    osc.stop(time + 0.15);
  }

  synthSnare(time) {
    // White noise + snappy tone
    const bufferSize = this.ctx.sampleRate * 0.1;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.03));
    }
    
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1200, time);
    
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.4, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    
    noise.start(time);
  }

  synthHiHat(time, vol = 0.2) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'square';
    osc.frequency.setValueAtTime(8000 + Math.random() * 2000, time);
    
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7000, time);

    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + 0.04);
  }

  synthBassNote(time, freq, duration) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    const cutoff = this.bossMode ? 1800 : (this.overdriveMode ? 2400 : 900);
    filter.frequency.setValueAtTime(cutoff, time);
    filter.frequency.exponentialRampToValueAtTime(250, time + duration);

    gain.gain.setValueAtTime(0.4, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + duration);
  }

  synthLeadNote(time, freq, duration) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.18, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + duration);
  }

  // ================= SOUND EFFECTS (SFX) =================
  playLaser() {
    if (!this.ctx || this.isMuted) return;
    const time = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(950, time);
    osc.frequency.exponentialRampToValueAtTime(80, time + 0.12);

    gain.gain.setValueAtTime(0.35, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(time);
    osc.stop(time + 0.13);
  }

  playSlash() {
    if (!this.ctx || this.isMuted) return;
    const time = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(450, time);
    osc.frequency.linearRampToValueAtTime(120, time + 0.18);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, time);
    filter.Q.setValueAtTime(3, time);

    gain.gain.setValueAtTime(0.5, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(time);
    osc.stop(time + 0.18);
  }

  playExplosion(isLarge = false) {
    if (!this.ctx || this.isMuted) return;
    const time = this.ctx.currentTime;
    const duration = isLarge ? 0.6 : 0.28;

    // Sub-bass sweep
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(isLarge ? 90 : 130, time);
    osc.frequency.exponentialRampToValueAtTime(25, time + duration);

    gain.gain.setValueAtTime(isLarge ? 0.7 : 0.45, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(time);
    osc.stop(time + duration);

    // Rumble noise
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.1));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isLarge ? 400 : 600, time);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(isLarge ? 0.5 : 0.3, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.sfxGain);

    noise.start(time);
  }

  playHit() {
    if (!this.ctx || this.isMuted) return;
    const time = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(180, time);
    osc.frequency.exponentialRampToValueAtTime(50, time + 0.05);

    gain.gain.setValueAtTime(0.3, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.05);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(time);
    osc.stop(time + 0.05);
  }

  playPickupXP() {
    if (!this.ctx || this.isMuted) return;
    const time = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    const notes = [659.25, 880.00, 1046.50, 1318.51]; // E5, A5, C6, E6
    const note = notes[Math.floor(Math.random() * notes.length)];

    osc.type = 'sine';
    osc.frequency.setValueAtTime(note, time);
    osc.frequency.exponentialRampToValueAtTime(note * 1.5, time + 0.08);

    gain.gain.setValueAtTime(0.25, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(time);
    osc.stop(time + 0.09);
  }

  playDash() {
    if (!this.ctx || this.isMuted) return;
    const time = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, time);
    osc.frequency.exponentialRampToValueAtTime(60, time + 0.22);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, time);
    filter.frequency.exponentialRampToValueAtTime(200, time + 0.22);

    gain.gain.setValueAtTime(0.55, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(time);
    osc.stop(time + 0.22);
  }

  playLevelUp() {
    if (!this.ctx || this.isMuted) return;
    const chords = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    chords.forEach((freq, idx) => {
      const time = this.ctx.currentTime + idx * 0.07;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.4, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.4);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(time);
      osc.stop(time + 0.45);
    });
  }

  playBossAlarm() {
    if (!this.ctx || this.isMuted) return;
    const time = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const subTime = time + i * 0.25;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(660, subTime);
      osc.frequency.exponentialRampToValueAtTime(440, subTime + 0.2);

      gain.gain.setValueAtTime(0.5, subTime);
      gain.gain.exponentialRampToValueAtTime(0.01, subTime + 0.22);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(subTime);
      osc.stop(subTime + 0.22);
    }
  }

  playGameOver() {
    if (!this.ctx || this.isMuted) return;
    const notes = [440, 415.30, 392.00, 349.23, 293.66]; // Sad falling notes
    notes.forEach((freq, idx) => {
      const time = this.ctx.currentTime + idx * 0.15;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.35, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(time);
      osc.stop(time + 0.4);
    });
  }
}

// Global instance
window.soundManager = new SoundManager();
