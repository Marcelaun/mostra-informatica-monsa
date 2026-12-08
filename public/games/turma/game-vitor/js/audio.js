window.PG2 = window.PG2 || {};

window.PG2.AudioEngine = function () {
  this.ctx = null;
  this.initialized = false;
  this.muted = false;
  this.masterGain = null;

  // Engine synth nodes
  this.oscMain = null;
  this.oscSub = null;
  this.oscHarm = null;
  this.oscIntake = null;
  this.engineFilter = null;
  this.engineShaper = null;
  this.engineGain = null;

  // Wind & scrape & tire noise
  this.noiseBuffer = null;
  this.windGain = null;
  this.windFilter = null;
  this.scrapeGain = null;
  this.scrapeFilter = null;
  this.brakeGain = null;
  this.brakeFilter = null;

  this.limiterPhase = 0;
  this.popCooldown = 0;
  this.lastGear = 1;
};

window.PG2.AudioEngine.prototype.makeDistortionCurve = function (amount) {
  const k = typeof amount === 'number' ? amount : 50;
  const n = 44100;
  const curve = new Float32Array(n);
  const deg = Math.PI / 180;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
  }
  return curve;
};

window.PG2.AudioEngine.prototype.init = function () {
  if (this.initialized) {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return;
  }
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  this.ctx = new AudioCtx();
  this.masterGain = this.ctx.createGain();
  this.masterGain.gain.value = this.muted ? 0 : 0.42;
  this.masterGain.connect(this.ctx.destination);

  // Create reusable white noise buffer
  const sampleRate = this.ctx.sampleRate;
  this.noiseBuffer = this.ctx.createBuffer(1, sampleRate * 2, sampleRate);
  const data = this.noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  // Engine chain: Oscillators -> Shaper -> Exhaust Filter -> Engine Gain -> Master
  this.engineShaper = this.ctx.createWaveShaper();
  this.engineShaper.curve = this.makeDistortionCurve(28);
  this.engineShaper.oversample = '2x';

  this.engineFilter = this.ctx.createBiquadFilter();
  this.engineFilter.type = 'lowpass';
  this.engineFilter.frequency.value = 420;
  this.engineFilter.Q.value = 2.6;

  this.engineGain = this.ctx.createGain();
  this.engineGain.gain.value = 0.001;

  this.engineShaper.connect(this.engineFilter);
  this.engineFilter.connect(this.engineGain);
  this.engineGain.connect(this.masterGain);

  this.oscMain = this.ctx.createOscillator();
  this.oscMain.type = 'sawtooth';
  this.oscMain.frequency.value = 50;
  const gMain = this.ctx.createGain();
  gMain.gain.value = 0.55;
  this.oscMain.connect(gMain);
  gMain.connect(this.engineShaper);

  this.oscSub = this.ctx.createOscillator();
  this.oscSub.type = 'triangle';
  this.oscSub.frequency.value = 25;
  const gSub = this.ctx.createGain();
  gSub.gain.value = 0.7;
  this.oscSub.connect(gSub);
  gSub.connect(this.engineShaper);

  this.oscHarm = this.ctx.createOscillator();
  this.oscHarm.type = 'square';
  this.oscHarm.frequency.value = 100;
  const gHarm = this.ctx.createGain();
  gHarm.gain.value = 0.22;
  this.oscHarm.connect(gHarm);
  gHarm.connect(this.engineShaper);

  this.oscIntake = this.ctx.createOscillator();
  this.oscIntake.type = 'sawtooth';
  this.oscIntake.frequency.value = 150;
  const gIntake = this.ctx.createGain();
  gIntake.gain.value = 0.14;
  this.oscIntake.connect(gIntake);
  gIntake.connect(this.engineShaper);

  this.oscMain.start();
  this.oscSub.start();
  this.oscHarm.start();
  this.oscIntake.start();

  // Wind loop
  const windSrc = this.ctx.createBufferSource();
  windSrc.buffer = this.noiseBuffer;
  windSrc.loop = true;
  this.windFilter = this.ctx.createBiquadFilter();
  this.windFilter.type = 'bandpass';
  this.windFilter.frequency.value = 380;
  this.windFilter.Q.value = 0.7;
  this.windGain = this.ctx.createGain();
  this.windGain.gain.value = 0;
  windSrc.connect(this.windFilter);
  this.windFilter.connect(this.windGain);
  this.windGain.connect(this.masterGain);
  windSrc.start();

  // Metal scrape sparks loop
  const scrapeSrc = this.ctx.createBufferSource();
  scrapeSrc.buffer = this.noiseBuffer;
  scrapeSrc.loop = true;
  this.scrapeFilter = this.ctx.createBiquadFilter();
  this.scrapeFilter.type = 'bandpass';
  this.scrapeFilter.frequency.value = 2800;
  this.scrapeFilter.Q.value = 2.4;
  this.scrapeGain = this.ctx.createGain();
  this.scrapeGain.gain.value = 0;
  scrapeSrc.connect(this.scrapeFilter);
  this.scrapeFilter.connect(this.scrapeGain);
  this.scrapeGain.connect(this.masterGain);
  scrapeSrc.start();

  // Tire screech loop
  const brakeSrc = this.ctx.createBufferSource();
  brakeSrc.buffer = this.noiseBuffer;
  brakeSrc.loop = true;
  this.brakeFilter = this.ctx.createBiquadFilter();
  this.brakeFilter.type = 'bandpass';
  this.brakeFilter.frequency.value = 1450;
  this.brakeFilter.Q.value = 6.5;
  this.brakeGain = this.ctx.createGain();
  this.brakeGain.gain.value = 0;
  brakeSrc.connect(this.brakeFilter);
  this.brakeFilter.connect(this.brakeGain);
  this.brakeGain.connect(this.masterGain);
  brakeSrc.start();

  this.initialized = true;
};

window.PG2.AudioEngine.prototype.setMuted = function (mute) {
  this.muted = mute;
  if (this.masterGain && this.ctx) {
    this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.42, this.ctx.currentTime, 0.05);
  }
};

window.PG2.AudioEngine.prototype.setExhaustProfile = function (exhaust) {
  if (!this.initialized || !this.engineShaper) return;
  const amount = 18 + exhaust.rasp * 75;
  this.engineShaper.curve = this.makeDistortionCurve(amount);
};

window.PG2.AudioEngine.prototype.playBackfire = function (intensity) {
  if (!this.initialized || this.muted || !this.ctx) return;
  const now = this.ctx.currentTime;
  const src = this.ctx.createBufferSource();
  src.buffer = this.noiseBuffer;

  const filter = this.ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(220 + Math.random() * 280, now);
  filter.Q.value = 1.2;

  const gain = this.ctx.createGain();
  const vol = Math.min(0.95, 0.45 * (intensity || 1));
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09 + Math.random() * 0.06);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(this.masterGain);
  src.start(now);
  src.stop(now + 0.16);
};

window.PG2.AudioEngine.prototype.playGearShift = function () {
  if (!this.initialized || this.muted || !this.ctx) return;
  const now = this.ctx.currentTime;
  const osc = this.ctx.createOscillator();
  const g = this.ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(140, now);
  osc.frequency.exponentialRampToValueAtTime(48, now + 0.07);
  g.gain.setValueAtTime(0.32, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
  osc.connect(g);
  g.connect(this.masterGain);
  osc.start(now);
  osc.stop(now + 0.09);
};

window.PG2.AudioEngine.prototype.playCrash = function () {
  if (!this.initialized || this.muted || !this.ctx) return;
  const now = this.ctx.currentTime;
  const src = this.ctx.createBufferSource();
  src.buffer = this.noiseBuffer;
  const filter = this.ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(900, now);
  filter.frequency.exponentialRampToValueAtTime(120, now + 0.45);
  const g = this.ctx.createGain();
  g.gain.setValueAtTime(0.85, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
  src.connect(filter);
  filter.connect(g);
  g.connect(this.masterGain);
  src.start(now);
  src.stop(now + 0.52);
};

window.PG2.AudioEngine.prototype.update = function (dt, params) {
  if (!this.initialized || !this.ctx) return;
  const now = this.ctx.currentTime;
  const bike = params.bike;
  const exhaust = params.exhaust;
  const rpm = Math.max(bike.idleRpm * 0.8, params.rpm);
  const throttle = params.throttle || 0;
  const speedKmh = params.speedKmh || 0;
  const isLimiter = !!params.isLimiter;
  const isScraping = !!params.isScraping;
  const tireSlip = params.tireSlip || 0;

  if (params.gear !== this.lastGear && params.gear > 0) {
    this.playGearShift();
    if (exhaust.popChance > 0.4 && Math.random() < exhaust.popChance * 0.45) {
      this.playBackfire(0.65);
    }
    this.lastGear = params.gear;
  }

  // Firing frequency based on engine cylinders (4-stroke)
  // 1 cyl: rpm/120 Hz; 2 cyl: rpm/60 Hz; 4 cyl: rpm/30 Hz
  const cylFactor = bike.cylinders === 4 ? 0.032 : bike.cylinders === 2 ? 0.0185 : 0.0115;
  const baseFreq = Math.max(22, rpm * cylFactor);

  // Subtle idle rumble jitter
  const idleJitter = (1 - throttle) * Math.sin(now * 28) * 1.4;
  this.oscMain.frequency.setTargetAtTime(baseFreq + idleJitter, now, 0.02);
  this.oscSub.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.02);
  this.oscHarm.frequency.setTargetAtTime(baseFreq * (bike.cylinders === 4 ? 2.0 : 1.5), now, 0.02);
  this.oscIntake.frequency.setTargetAtTime(baseFreq * (bike.cylinders === 4 ? 3.01 : 2.02), now, 0.02);

  // Exhaust cutoff opens dramatically with throttle & RPM
  const rpmNorm = Math.min(1, rpm / bike.maxRpm);
  const filterFreq = 190 + rpmNorm * (1200 + exhaust.rasp * 1800) + throttle * (650 + exhaust.rasp * 950);
  this.engineFilter.frequency.setTargetAtTime(filterFreq, now, 0.03);
  this.engineFilter.Q.setTargetAtTime(1.8 + exhaust.rasp * 3.5, now, 0.05);

  // Authentic Brazilian "Randandan" rev limiter cut!
  let limiterMult = 1.0;
  this.popCooldown = Math.max(0, this.popCooldown - dt);
  if (isLimiter) {
    const cutHz = bike.cylinders === 4 ? 17.5 : 13.5;
    this.limiterPhase += dt * cutHz * Math.PI * 2;
    const wave = Math.sin(this.limiterPhase);
    limiterMult = wave > -0.15 ? 1.18 : 0.14;
    if (wave < -0.75 && this.popCooldown <= 0 && Math.random() < exhaust.popChance) {
      this.playBackfire(0.6 + exhaust.rasp * 0.5);
      this.popCooldown = 0.085;
    }
  }

  const targetVol = (0.14 + throttle * 0.24 + rpmNorm * 0.22) * exhaust.volume * limiterMult * (params.engineOff ? 0 : 1);
  this.engineGain.gain.setTargetAtTime(Math.max(0.0001, targetVol), now, 0.018);

  // Wind noise proportional to speed
  const windLevel = Math.min(0.45, Math.pow(speedKmh / 180, 1.8) * 0.42);
  this.windGain.gain.setTargetAtTime(windLevel, now, 0.08);
  this.windFilter.frequency.setTargetAtTime(240 + speedKmh * 5.2, now, 0.08);

  // Tail scrape metallic sparks noise
  const scrapeVol = isScraping ? Math.min(0.55, 0.2 + (speedKmh / 120) * 0.35) : 0;
  this.scrapeGain.gain.setTargetAtTime(scrapeVol, now, 0.03);
  this.scrapeFilter.frequency.setTargetAtTime(2200 + Math.random() * 1400, now, 0.04);

  // Tire screech on heavy brake
  this.brakeGain.gain.setTargetAtTime(Math.min(0.32, tireSlip * 0.32), now, 0.04);
};
