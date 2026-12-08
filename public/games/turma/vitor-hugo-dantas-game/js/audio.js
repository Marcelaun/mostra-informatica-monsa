/* ==========================================================================
   SUPER COPA DANTAS 2026 - PROCEDURAL AUDIO ENGINE (Web Audio API)
   100% Zero External Dependencies - Realistic whistles, kicks, crowd, goals
   ========================================================================== */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.masterGain = null;
    this.crowdGain = null;
    this.crowdSource = null;
    this.crowdFilter = null;
    this.isCrowdRunning = false;
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.8;
      this.masterGain.connect(this.ctx.destination);
      this.startAmbientCrowd();
    } catch (e) {
      console.warn("Web Audio API not supported", e);
    }
  }

  ensureReady() {
    if (!this.ctx) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain) {
      this.masterGain.gain.value = this.isMuted ? 0 : 0.8;
    }
    return !this.isMuted;
  }

  // Realistic Referee Whistle (Double Tone with Tremolo)
  whistle(type = 'short') {
    if (this.isMuted) return;
    this.ensureReady();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const dur = type === 'long' ? 0.9 : 0.35;

    // Dual Oscillators for authentic referee whistle frequencies
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const tremolo = this.ctx.createOscillator();
    const tremoloGain = this.ctx.createGain();
    const gainNode = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(2850, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(3120, now);

    // Tremolo (vibrato/trill)
    tremolo.type = 'sine';
    tremolo.frequency.setValueAtTime(25, now);
    tremoloGain.gain.setValueAtTime(300, now);

    tremolo.connect(osc1.frequency);
    tremolo.connect(osc2.frequency);

    gainNode.gain.setValueAtTime(0.001, now);
    gainNode.gain.linearRampToValueAtTime(0.35, now + 0.05);
    gainNode.gain.setValueAtTime(0.35, now + dur - 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(this.masterGain);

    tremolo.start(now);
    osc1.start(now);
    osc2.start(now);

    tremolo.stop(now + dur);
    osc1.stop(now + dur);
    osc2.stop(now + dur);

    if (type === 'triple') {
      setTimeout(() => this.whistle('short'), 200);
      setTimeout(() => this.whistle('long'), 450);
    }
  }

  // Ball Kick (Punchy physical impact + noise thump)
  kick(power = 1.0) {
    if (this.isMuted) return;
    this.ensureReady();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // Pitch envelope: fast drop
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160 + (power * 40), now);
    osc.frequency.exponentialRampToValueAtTime(35, now + 0.12);

    const volume = Math.min(0.9, 0.4 + (power * 0.4));
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.15);

    // Subtle noise slap for boot leather contact
    this.playNoiseContact(now, 0.04, 0.25 * power);
  }

  // Soft pass
  pass() {
    this.kick(0.5);
  }

  // Metallic Post / Crossbar hit (CLANG!)
  postHit() {
    if (this.isMuted) return;
    this.ensureReady();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'square';
    osc1.frequency.setValueAtTime(840, now);
    osc1.frequency.exponentialRampToValueAtTime(780, now + 0.4);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1420, now);

    gain.gain.setValueAtTime(0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.5);
    osc2.stop(now + 0.5);
  }

  // Ball hitting the nylon net (SWOOSH / RATTLE)
  netHit() {
    if (this.isMuted) return;
    this.ensureReady();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    this.playNoiseContact(now, 0.25, 0.4, 600);
  }

  // Turf slide tackle
  tackle() {
    if (this.isMuted) return;
    this.ensureReady();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    this.playNoiseContact(now, 0.2, 0.3, 400);
  }

  // Noise generator helper for impacts/nets/turf
  playNoiseContact(startTime, duration, volume, filterFreq = 800) {
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start(startTime);
    noise.stop(startTime + duration);
  }

  // Continuous background ambient stadium murmur
  startAmbientCrowd() {
    if (!this.ctx || this.isCrowdRunning) return;

    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1);
    }

    this.crowdSource = this.ctx.createBufferSource();
    this.crowdSource.buffer = buffer;
    this.crowdSource.loop = true;

    this.crowdFilter = this.ctx.createBiquadFilter();
    this.crowdFilter.type = 'bandpass';
    this.crowdFilter.frequency.value = 380;
    this.crowdFilter.Q.value = 1.2;

    this.crowdGain = this.ctx.createGain();
    this.crowdGain.gain.value = 0.08;

    this.crowdSource.connect(this.crowdFilter);
    this.crowdFilter.connect(this.crowdGain);
    this.crowdGain.connect(this.masterGain);

    this.crowdSource.start(0);
    this.isCrowdRunning = true;
  }

  // Crowd Gasp ("Uhhhh!") on close call
  crowdGasp() {
    if (this.isMuted) return;
    this.ensureReady();
    if (!this.crowdGain) return;

    const now = this.ctx.currentTime;
    this.crowdFilter.frequency.setValueAtTime(250, now);
    this.crowdFilter.frequency.exponentialRampToValueAtTime(750, now + 0.3);
    this.crowdFilter.frequency.exponentialRampToValueAtTime(320, now + 0.8);

    this.crowdGain.gain.setValueAtTime(0.08, now);
    this.crowdGain.gain.linearRampToValueAtTime(0.35, now + 0.25);
    this.crowdGain.gain.exponentialRampToValueAtTime(0.08, now + 0.9);
  }

  // Massive Explosive GOAL Celebration (Roar + stadium horn + chants)
  goalCheer() {
    if (this.isMuted) return;
    this.ensureReady();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // Surge crowd ambient volume
    if (this.crowdGain && this.crowdFilter) {
      this.crowdFilter.frequency.setValueAtTime(600, now);
      this.crowdFilter.frequency.linearRampToValueAtTime(1100, now + 0.5);
      this.crowdGain.gain.setValueAtTime(0.1, now);
      this.crowdGain.gain.linearRampToValueAtTime(0.55, now + 0.3);
      this.crowdGain.gain.setValueAtTime(0.5, now + 2.5);
      this.crowdGain.gain.exponentialRampToValueAtTime(0.08, now + 4.5);
    }

    // Stadium Airhorn blast (classic Latin football horn!)
    this.stadiumHorn(now);
    this.stadiumHorn(now + 0.25);
    this.stadiumHorn(now + 0.55);

    // Celebratory victory chords
    this.playChords(now + 0.6);
  }

  // Stadium Airhorn
  stadiumHorn(time) {
    if (!this.ctx) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(466.16, time); // Bb4
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(472.00, time); // Slight detune for brass horn effect

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.35, time + 0.03);
    gain.gain.setValueAtTime(0.35, time + 0.16);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + 0.22);
    osc2.stop(time + 0.22);
  }

  // Celebratory brass chords
  playChords(time) {
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C Major arpeggio / fanfare
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const startT = time + (idx * 0.12);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startT);

      gain.gain.setValueAtTime(0.01, startT);
      gain.gain.linearRampToValueAtTime(0.3, startT + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, startT + 0.5);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startT);
      osc.stop(startT + 0.5);
    });
  }

  // Sci-fi Super Shot Flame Charge
  superShot() {
    if (this.isMuted) return;
    this.ensureReady();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(100, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.35);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.linearRampToValueAtTime(0.7, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.45);

    // Followed by hard boom
    setTimeout(() => this.kick(1.8), 200);
  }

  // UI Click sound
  uiClick() {
    if (this.isMuted) return;
    this.ensureReady();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(700, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.05);
  }
}

// Global audio instance
window.soundEngine = new SoundEngine();
