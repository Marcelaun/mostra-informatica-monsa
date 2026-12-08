/* ===================================================================
   CYBERDRIVE 3D - PROCEDURAL WEB AUDIO SYNTHESIZER
   100% Autonomous - Zero External Audio Files Required
   =================================================================== */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.musicGain = null;
    
    this.isMuted = false;
    this.isMusicPlaying = false;
    this.initialized = false;
    
    // Engine sound state
    this.engineGain = null;
    this.engineOsc1 = null;
    this.engineOsc2 = null;
    this.engineSub = null;
    this.engineFilter = null;
    this.engineDistortion = null;
    this.currentRPM = 1000;
    
    // Skid sound state
    this.skidGain = null;
    this.skidFilter = null;
    
    // Nitro sound state
    this.nitroGain = null;
    this.nitroNoise = null;
    this.nitroFilter = null;
    
    // Music sequencer state
    this.musicTimer = null;
    this.stepIndex = 0;
    this.bpm = 124;
  }

  init() {
    if (this.initialized) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();

      // Master buses
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(0.9, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
      this.musicGain.connect(this.masterGain);

      this.initEngineSynth();
      this.initSkidSynth();
      this.initNitroSynth();

      this.initialized = true;
    } catch (e) {
      console.warn("AudioContext not permitted or not supported yet:", e);
    }
  }

  resume() {
    if (!this.initialized) this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // --- ENGINE SYNTHESIZER ---
  initEngineSynth() {
    // Distortion Curve
    this.engineDistortion = this.ctx.createWaveShaper();
    this.engineDistortion.curve = this.makeDistortionCurve(20);
    this.engineDistortion.oversample = '4x';

    // Lowpass filter with resonance for growl
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.setValueAtTime(450, this.ctx.currentTime);
    this.engineFilter.Q.setValueAtTime(3.5, this.ctx.currentTime);

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.setValueAtTime(0.01, this.ctx.currentTime);

    // Osc 1: Sawtooth (Primary cylinder firing)
    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc1.type = 'sawtooth';
    this.engineOsc1.frequency.setValueAtTime(45, this.ctx.currentTime);

    // Osc 2: Triangle (Higher harmonic warmth)
    this.engineOsc2 = this.ctx.createOscillator();
    this.engineOsc2.type = 'triangle';
    this.engineOsc2.frequency.setValueAtTime(90, this.ctx.currentTime);

    // Osc 3: Sub Sine (Deep exhaust thud)
    this.engineSub = this.ctx.createOscillator();
    this.engineSub.type = 'sine';
    this.engineSub.frequency.setValueAtTime(22.5, this.ctx.currentTime);

    this.engineOsc1.connect(this.engineDistortion);
    this.engineOsc2.connect(this.engineDistortion);
    this.engineSub.connect(this.engineFilter);

    this.engineDistortion.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.sfxGain);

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

  updateEngine(rpmRatio, throttle, isBraking) {
    if (!this.initialized || !this.engineOsc1) return;
    const now = this.ctx.currentTime;
    // Map RPM ratio (0 to 1) to frequency
    const baseFreq = 38 + rpmRatio * 185; 
    this.engineOsc1.frequency.setTargetAtTime(baseFreq, now, 0.05);
    this.engineOsc2.frequency.setTargetAtTime(baseFreq * 1.5, now, 0.05);
    this.engineSub.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.05);

    // Filter frequency opens up with throttle
    const filterFreq = 300 + rpmRatio * 1400 + (throttle ? 700 : 0);
    this.engineFilter.frequency.setTargetAtTime(filterFreq, now, 0.06);

    // Engine volume
    let vol = 0.12 + rpmRatio * 0.22 + (throttle ? 0.15 : 0);
    if (isBraking) vol *= 0.7;
    this.engineGain.gain.setTargetAtTime(vol, now, 0.05);
  }

  // --- BLOW-OFF VALVE / TURBO ---
  playTurboBlowOff() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    const noiseBuffer = this.createNoiseBuffer(0.4);
    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2800, now);
    filter.Q.setValueAtTime(5.0, now);
    filter.frequency.exponentialRampToValueAtTime(800, now + 0.38);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(now);
    noise.stop(now + 0.4);
  }

  // --- TIRE SKID SYNTHESIZER ---
  initSkidSynth() {
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.createNoiseBuffer(2);

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    this.skidFilter = this.ctx.createBiquadFilter();
    this.skidFilter.type = 'bandpass';
    this.skidFilter.frequency.setValueAtTime(1400, this.ctx.currentTime);
    this.skidFilter.Q.setValueAtTime(4.0, this.ctx.currentTime);

    this.skidGain = this.ctx.createGain();
    this.skidGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

    noise.connect(this.skidFilter);
    this.skidFilter.connect(this.skidGain);
    this.skidGain.connect(this.sfxGain);

    noise.start();
  }

  updateSkid(intensity) {
    if (!this.initialized || !this.skidGain) return;
    const now = this.ctx.currentTime;
    const clamped = Math.max(0, Math.min(1, intensity));
    const targetVol = clamped > 0.15 ? (clamped - 0.15) * 0.45 : 0.0001;
    this.skidGain.gain.setTargetAtTime(targetVol, now, 0.04);
    this.skidFilter.frequency.setTargetAtTime(1200 + clamped * 800, now, 0.05);
  }

  // --- NITRO SYNTHESIZER ---
  initNitroSynth() {
    const noiseBuffer = this.createNoiseBuffer(2);
    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    this.nitroFilter = this.ctx.createBiquadFilter();
    this.nitroFilter.type = 'bandpass';
    this.nitroFilter.frequency.setValueAtTime(600, this.ctx.currentTime);
    this.nitroFilter.Q.setValueAtTime(2.0, this.ctx.currentTime);

    this.nitroGain = this.ctx.createGain();
    this.nitroGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

    noise.connect(this.nitroFilter);
    this.nitroFilter.connect(this.nitroGain);
    this.nitroGain.connect(this.sfxGain);

    noise.start();
  }

  setNitroActive(active) {
    if (!this.initialized || !this.nitroGain) return;
    const now = this.ctx.currentTime;
    if (active) {
      this.nitroGain.gain.setTargetAtTime(0.35, now, 0.06);
      this.nitroFilter.frequency.setTargetAtTime(1600, now, 0.1);
    } else {
      this.nitroGain.gain.setTargetAtTime(0.0001, now, 0.1);
      this.nitroFilter.frequency.setTargetAtTime(600, now, 0.1);
    }
  }

  // --- IMPACT / COLLISION SOUND ---
  playCrash(intensity = 0.5) {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    
    // Sub punch
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.25);

    const oscGain = this.ctx.createGain();
    oscGain.gain.setValueAtTime(Math.min(0.6, intensity * 0.8), now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(oscGain);
    oscGain.connect(this.sfxGain);

    // Crunch noise
    const noiseBuffer = this.createNoiseBuffer(0.2);
    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(900, now);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(Math.min(0.5, intensity * 0.6), now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.26);
    noise.start(now);
    noise.stop(now + 0.21);
  }

  // --- CHECKPOINT / COIN SOUNDS ---
  playCoinChime() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.05);
      gain.gain.setValueAtTime(0.2, now + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.2);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.22);
    });
  }

  playCheckpointChime() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    const chords = [
      { f: 440, t: 0 },
      { f: 554.37, t: 0.08 },
      { f: 659.25, t: 0.16 },
      { f: 880, t: 0.24 }
    ];
    chords.forEach(c => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(c.f, now + c.t);
      gain.gain.setValueAtTime(0.25, now + c.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + c.t + 0.35);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + c.t);
      osc.stop(now + c.t + 0.36);
    });
  }

  playBoostPadSound() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.3);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1500, now);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.36);
  }

  // --- RETRO SYNTHWAVE SOUNDTRACK GENERATOR ---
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
    if (this.isMusicPlaying) return;
    this.isMusicPlaying = true;
    this.stepIndex = 0;
    const stepDuration = 60 / this.bpm / 4; // 16th note in seconds

    // Bassline chord notes: Am, F, C, G
    const bassProgressions = [
      // Am
      [110, 110, 110, 110,  110, 110, 110, 110,  110, 110, 110, 110,  110, 110, 130.8, 146.8],
      // F
      [87.3, 87.3, 87.3, 87.3,  87.3, 87.3, 87.3, 87.3,  87.3, 87.3, 87.3, 87.3,  87.3, 87.3, 98, 110],
      // C
      [130.8, 130.8, 130.8, 130.8,  130.8, 130.8, 130.8, 130.8,  130.8, 130.8, 130.8, 130.8,  130.8, 130.8, 146.8, 164.8],
      // G
      [98, 98, 98, 98,  98, 98, 98, 98,  98, 98, 98, 98,  98, 98, 110, 123.5]
    ];

    // Lead Arpeggio
    const leadNotes = [
      440, 523.25, 659.25, 523.25, 440, 523.25, 783.99, 659.25,
      349.23, 440, 523.25, 440, 349.23, 440, 659.25, 523.25,
      523.25, 659.25, 783.99, 659.25, 523.25, 659.25, 1046.5, 783.99,
      392, 493.88, 587.33, 493.88, 392, 493.88, 783.99, 587.33
    ];

    const playStep = () => {
      if (!this.isMusicPlaying) return;
      const now = this.ctx.currentTime;
      const step16 = this.stepIndex % 16;
      const barIndex = Math.floor((this.stepIndex / 16) % 4);

      // 1. Kick Drum (on beats 0, 4, 8, 12)
      if (step16 % 4 === 0) {
        this.synthKick(now);
      }

      // 2. Snare Drum (on beats 4, 12)
      if (step16 === 4 || step16 === 12) {
        this.synthSnare(now);
      }

      // 3. Hi-Hat (on every 16th or off-beat)
      this.synthHiHat(now, step16 % 2 === 0 ? 0.05 : 0.08);

      // 4. Bassline (16th notes rolling)
      const bassFreq = bassProgressions[barIndex][step16];
      this.synthBassNote(now, bassFreq, stepDuration * 0.85);

      // 5. Lead Arpeggio
      const leadFreq = leadNotes[(this.stepIndex / 2) % leadNotes.length];
      if (this.stepIndex % 2 === 0) {
        this.synthLeadNote(now, leadFreq, stepDuration * 1.6);
      }

      this.stepIndex++;
      this.musicTimer = setTimeout(playStep, stepDuration * 1000);
    };

    playStep();
  }

  stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  synthKick(time) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(35, time + 0.12);
    gain.gain.setValueAtTime(0.8, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.16);
  }

  synthSnare(time) {
    // Tone
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, time);
    osc.frequency.exponentialRampToValueAtTime(80, time + 0.1);
    oscGain.gain.setValueAtTime(0.4, time);
    oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
    osc.connect(oscGain);
    oscGain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.11);

    // Noise snap
    const noiseBuffer = this.createNoiseBuffer(0.15);
    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1200, time);
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.35, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.musicGain);
    noise.start(time);
    noise.stop(time + 0.16);
  }

  synthHiHat(time, vol = 0.06) {
    const noiseBuffer = this.createNoiseBuffer(0.04);
    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7000, time);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    noise.start(time);
    noise.stop(time + 0.05);
  }

  synthBassNote(time, freq, duration) {
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, time);
    filter.Q.setValueAtTime(3.0, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.28, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + duration + 0.01);
  }

  synthLeadNote(time, freq, duration) {
    const osc = this.ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, time);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, time);
    filter.frequency.exponentialRampToValueAtTime(800, time + duration);
    filter.Q.setValueAtTime(2.0, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.12, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + duration + 0.01);
  }

  createNoiseBuffer(seconds) {
    const sampleRate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, sampleRate * seconds, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  toggleMute() {
    if (!this.initialized) this.init();
    this.isMuted = !this.isMuted;
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.85, this.ctx.currentTime);
    }
    return this.isMuted;
  }
}

// Global audio engine instance
window.gameAudio = new SoundEngine();
