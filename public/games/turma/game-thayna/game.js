/**
 * ============================================================================
 * MOTO SPEED 3D - HIGHWAY RUSH
 * Engine: Three.js
 * Mechanics: Traffic Rider, Wheelies, Nitro, Near-Miss combos, Dual Camera
 * Audio: Synthesized Web Audio API (Zero external assets required)
 * ============================================================================
 */

(function () {
  'use strict';

  // ==========================================
  // GAME CONFIG & CONSTANTS
  // ==========================================
  const CONFIG = {
    ROAD_WIDTH: 17,             // Total highway width (4 lanes)
    LANES_COUNT: 4,
    LANE_WIDTH: 4.25,
    SEGMENT_LENGTH: 100,        // Length of each road chunk
    SEGMENTS_COUNT: 16,         // Active road chunks (1,600m total highway)
    MAX_SPEED: 280,             // Normal max speed (km/h)
    NITRO_MAX_SPEED: 340,       // Max speed with nitro (km/h)
    ACCELERATION: 65,           // km/h per second
    BRAKING: 140,               // km/h per second
    COAST_DECEL: 25,            // Natural deceleration
    STEER_SPEED: 9.5,           // Lateral movement speed
    MAX_LEAN_ANGLE: 0.55,       // Max roll angle (radians) in turns (~31 deg)
    MAX_WHEELIE_ANGLE: 0.52,    // Max pitch angle (radians) in wheelie (~30 deg)
    TRAFFIC_DENSITY: 14,        // Max active cars
    MIN_SPAWN_DIST: 90,         // Distance ahead to spawn cars
    MAX_SPAWN_DIST: 260,
    DESPAWN_DIST: -35,          // Distance behind player to recycle cars
    NEAR_MISS_DISTANCE: 2.1,    // Distance threshold for near miss
    NEAR_MISS_COOLDOWN: 1.0     // Seconds between near misses on same vehicle
  };

  // Convert km/h to Three.js units per second (1 Three.js unit ~ 1 meter)
  function kmhToUnits(kmh) {
    return kmh / 3.6;
  }

  // ==========================================
  // AUDIO SYNTHESIZER (Web Audio API)
  // ==========================================
  class SoundManager {
    constructor() {
      this.ctx = null;
      this.isMuted = false;
      this.initialized = false;

      // Engine audio nodes
      this.engineOsc1 = null;
      this.engineOsc2 = null;
      this.engineFilter = null;
      this.engineGain = null;

      // Wind audio nodes
      this.windGain = null;
      this.windFilter = null;

      // Nitro audio nodes
      this.nitroGain = null;
      this.nitroFilter = null;
    }

    init() {
      if (this.initialized) return;
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContext();
        this._setupEngine();
        this._setupWind();
        this._setupNitro();
        this.initialized = true;
      } catch (e) {
        console.warn('Web Audio not supported:', e);
      }
    }

    resume() {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    _setupEngine() {
      // 4-Cylinder Superbike synthesis using polyphonic detuned sawtooth waves
      this.engineOsc1 = this.ctx.createOscillator();
      this.engineOsc2 = this.ctx.createOscillator();
      this.engineOsc1.type = 'sawtooth';
      this.engineOsc2.type = 'triangle';

      this.engineFilter = this.ctx.createBiquadFilter();
      this.engineFilter.type = 'lowpass';
      this.engineFilter.frequency.value = 400;
      this.engineFilter.Q.value = 3.5;

      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0;

      this.engineOsc1.connect(this.engineFilter);
      this.engineOsc2.connect(this.engineFilter);
      this.engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.ctx.destination);

      this.engineOsc1.start();
      this.engineOsc2.start();
    }

    _setupWind() {
      // White noise for atmospheric high speed wind
      const bufferSize = this.ctx.sampleRate * 2;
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
      this.windFilter.frequency.value = 800;
      this.windFilter.Q.value = 1.2;

      this.windGain = this.ctx.createGain();
      this.windGain.gain.value = 0;

      whiteNoise.connect(this.windFilter);
      this.windFilter.connect(this.windGain);
      this.windGain.connect(this.ctx.destination);

      whiteNoise.start();
    }

    _setupNitro() {
      // Nitro roaring sound
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      this.nitroFilter = this.ctx.createBiquadFilter();
      this.nitroFilter.type = 'lowpass';
      this.nitroFilter.frequency.value = 1200;

      this.nitroGain = this.ctx.createGain();
      this.nitroGain.gain.value = 0;

      whiteNoise.connect(this.nitroFilter);
      this.nitroFilter.connect(this.nitroGain);
      this.nitroGain.connect(this.ctx.destination);

      whiteNoise.start();
    }

    updateEngine(speed, maxSpeed, isAccelerating, rpmNormalized) {
      if (!this.initialized || this.isMuted) return;

      const baseFreq = 50 + rpmNormalized * 220;
      this.engineOsc1.frequency.setTargetAtTime(baseFreq, this.ctx.currentTime, 0.05);
      this.engineOsc2.frequency.setTargetAtTime(baseFreq * 1.5, this.ctx.currentTime, 0.05);

      const filterCutoff = 300 + rpmNormalized * 2200;
      this.engineFilter.frequency.setTargetAtTime(filterCutoff, this.ctx.currentTime, 0.05);

      const targetGain = isAccelerating ? 0.28 : 0.12;
      this.engineGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.08);

      // Wind sound proportional to speed
      const speedRatio = speed / maxSpeed;
      const windTarget = Math.max(0, (speedRatio - 0.2) * 0.22);
      this.windGain.gain.setTargetAtTime(windTarget, this.ctx.currentTime, 0.1);
      this.windFilter.frequency.setTargetAtTime(500 + speedRatio * 1500, this.ctx.currentTime, 0.1);
    }

    setNitro(active) {
      if (!this.initialized || this.isMuted) return;
      const targetGain = active ? 0.35 : 0;
      this.nitroGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.08);
    }

    playNearMiss() {
      if (!this.initialized || this.isMuted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880, now); // A5
      osc.frequency.exponentialRampToValueAtTime(1760, now + 0.18); // A6

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.35);
    }

    playHorn() {
      if (!this.initialized || this.isMuted) return;
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(420, now);
      osc2.frequency.setValueAtTime(510, now);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.4);
      osc2.stop(now + 0.4);
    }

    playScrape() {
      if (!this.initialized || this.isMuted) return;
      const now = this.ctx.currentTime;
      if (this._lastScrape && now - this._lastScrape < 0.12) return;
      this._lastScrape = now;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1200 + Math.random() * 400, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.15);

      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    }

    playCrash() {
      if (!this.initialized) return;
      const now = this.ctx.currentTime;

      // Deep boom
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.8);
      oscGain.gain.setValueAtTime(0.6, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      osc.connect(oscGain);
      oscGain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.8);

      // Metal crunch noise
      const bufferSize = this.ctx.sampleRate * 0.6;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.15));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.5, now);
      noise.connect(noiseGain);
      noiseGain.connect(this.ctx.destination);
      noise.start(now);

      // Stop engine sound
      if (this.engineGain) {
        this.engineGain.gain.setValueAtTime(0, now);
      }
      if (this.windGain) {
        this.windGain.gain.setValueAtTime(0, now);
      }
      if (this.nitroGain) {
        this.nitroGain.gain.setValueAtTime(0, now);
      }
    }

    stopAll() {
      if (this.engineGain) this.engineGain.gain.value = 0;
      if (this.windGain) this.windGain.gain.value = 0;
      if (this.nitroGain) this.nitroGain.gain.value = 0;
    }

    toggleMute() {
      this.isMuted = !this.isMuted;
      if (this.isMuted) {
        this.stopAll();
      }
      return this.isMuted;
    }
  }

  // ==========================================
  // PROCEDURAL 3D MOTORCYCLE BUILDER
  // ==========================================
  // ==========================================
  // PROCEDURAL 3D MOTORCYCLE BUILDER (4 MODELS + CUSTOM PARTS)
  // ==========================================
  function createMotorcycle(type = 'superbike', colors = {}) {
    const bikeRoot = new THREE.Group();

    // Default colors
    const bodyColor = (colors.body !== undefined) ? colors.body : 0x00e5ff;
    const frameColor = (colors.frame !== undefined) ? colors.frame : 0x181a20;
    const rimsColor = (colors.rims !== undefined) ? colors.rims : 0x00e5ff;
    const neonColor = (colors.neon !== undefined) ? colors.neon : 0x00e5ff;

    // Materials
    const bodyMat = new THREE.MeshStandardMaterial({
      color: bodyColor,
      metalness: 0.7,
      roughness: 0.25
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: frameColor,
      metalness: 0.85,
      roughness: 0.3
    });
    const rimsMat = new THREE.MeshStandardMaterial({
      color: rimsColor,
      metalness: 0.8,
      roughness: 0.2
    });
    const neonMat = new THREE.MeshBasicMaterial({
      color: neonColor,
      transparent: true,
      opacity: 0.85
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xeeeeee,
      metalness: 0.95,
      roughness: 0.15
    });
    const blackMat = new THREE.MeshStandardMaterial({
      color: 0x181a20,
      metalness: 0.4,
      roughness: 0.6
    });
    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x111317,
      metalness: 0.8,
      roughness: 0.35
    });
    const tireMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      roughness: 0.85,
      metalness: 0.1
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x112233,
      transparent: true,
      opacity: 0.65,
      roughness: 0.1,
      metalness: 0.1,
      transmission: 0.8
    });
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff0022 });

    // Tilting body container (handles lean and wheelie pitch)
    const bikeBody = new THREE.Group();
    bikeRoot.add(bikeBody);

    // 1. REAR WHEEL
    const rearWheelGroup = new THREE.Group();
    const rearWheelZ = (type === 'chopper') ? 1.15 : 0.95;
    const rearTireRadius = (type === 'chopper') ? 0.38 : 0.42;
    const rearTireWidth = (type === 'chopper') ? 0.36 : 0.26;
    rearWheelGroup.position.set(0, rearTireRadius, rearWheelZ);

    const rearTireGeom = new THREE.CylinderGeometry(rearTireRadius, rearTireRadius, rearTireWidth, 24);
    rearTireGeom.rotateZ(Math.PI / 2);
    const rearTire = new THREE.Mesh(rearTireGeom, tireMat);
    rearTire.castShadow = true;
    rearWheelGroup.add(rearTire);

    // Rear Rim in rimsMat
    const rimGeom = new THREE.CylinderGeometry(rearTireRadius * 0.72, rearTireRadius * 0.72, rearTireWidth * 0.85, 16);
    rimGeom.rotateZ(Math.PI / 2);
    const rearRim = new THREE.Mesh(rimGeom, rimsMat);
    rearWheelGroup.add(rearRim);

    // Rear Brake Disc
    const rearDisc = new THREE.Mesh(new THREE.CylinderGeometry(rearTireRadius * 0.58, rearTireRadius * 0.58, 0.02, 16).rotateZ(Math.PI / 2), chromeMat);
    rearWheelGroup.add(rearDisc);
    bikeBody.add(rearWheelGroup);

    // 2. REAR SWINGARM & SUSPENSION
    const swingarm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.9), frameMat);
    swingarm.position.set(0, 0.44, 0.5);
    swingarm.castShadow = true;
    bikeBody.add(swingarm);

    // Mono-shock or dual shock spring
    const springGeom = new THREE.CylinderGeometry(0.05, 0.05, 0.35, 8);
    springGeom.rotateX(Math.PI / 4);
    const spring = new THREE.Mesh(springGeom, new THREE.MeshStandardMaterial({ color: 0xffcc00, metalness: 0.8 }));
    spring.position.set(0, 0.58, 0.38);
    bikeBody.add(spring);

    // 3. ENGINE BLOCK & EXHAUST
    const engine = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.4, 0.5), (type === 'chopper') ? chromeMat : blackMat);
    engine.position.set(0, 0.52, 0);
    engine.castShadow = true;
    bikeBody.add(engine);

    // Distinct exhausts per bike type
    let exhaustTipZ = 0.85;
    let exhaustTipY = 0.62;
    if (type === 'motard') {
      // High-mount side megaphone exhaust
      const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.9, 12).rotateX(-Math.PI / 3.8), chromeMat);
      exh.position.set(0.22, 0.75, 0.55);
      bikeBody.add(exh);
      exhaustTipZ = 0.95;
      exhaustTipY = 0.85;
    } else if (type === 'naked') {
      // Short stubby underslung exhaust
      const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.45, 12).rotateX(-Math.PI / 3), carbonMat);
      exh.position.set(0.19, 0.36, 0.45);
      bikeBody.add(exh);
      exhaustTipZ = 0.65;
      exhaustTipY = 0.4;
    } else if (type === 'chopper') {
      // Dual long chrome straight drag pipes
      const exh1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.3, 12).rotateX(-Math.PI / 2.1), chromeMat);
      exh1.position.set(0.22, 0.38, 0.65);
      bikeBody.add(exh1);
      const exh2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 12).rotateX(-Math.PI / 2.1), chromeMat);
      exh2.position.set(0.22, 0.28, 0.6);
      bikeBody.add(exh2);
      exhaustTipZ = 1.25;
      exhaustTipY = 0.38;
    } else {
      // Superbike twin exhaust
      const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.75, 12).rotateX(-Math.PI / 3.2), chromeMat);
      exh.position.set(0.21, 0.5, 0.55);
      bikeBody.add(exh);
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.35, 12).rotateX(-Math.PI / 3.2), carbonMat);
      tip.position.set(0.22, 0.62, 0.85);
      bikeBody.add(tip);
    }

    // Nitro Flame Mesh
    const nitroFlame = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.4, 8).rotateX(-Math.PI / 2.2), new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0 }));
    nitroFlame.position.set(0.22, exhaustTipY + 0.1, exhaustTipZ + 0.2);
    bikeBody.add(nitroFlame);

    // Underglow Neon Tube & Light
    const neonTube = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.6), neonMat);
    neonTube.position.set(0, 0.25, 0.1);
    bikeBody.add(neonTube);

    const neonLight = new THREE.PointLight(neonColor, 1.8, 4.5);
    neonLight.position.set(0, 0.2, 0.1);
    bikeBody.add(neonLight);

    // 4. MAIN FRAME & FUEL TANK
    if (type === 'motard') {
      // Slender flat dirt-bike tank
      const tank = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.65), bodyMat);
      tank.position.set(0, 0.88, -0.05);
      tank.rotation.x = -0.1;
      tank.castShadow = true;
      bikeBody.add(tank);

      // Long motocross flat bench seat
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.09, 0.7), blackMat);
      seat.position.set(0, 0.87, 0.42);
      seat.castShadow = true;
      bikeBody.add(seat);

      // High rear fender with license plate
      const rearFender = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.5), bodyMat);
      rearFender.position.set(0, 0.88, 0.88);
      rearFender.rotation.x = 0.25;
      bikeBody.add(rearFender);
    } else if (type === 'naked') {
      // Muscular wide tank with air scoops
      const tank = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.35, 0.68), bodyMat);
      tank.position.set(0, 0.85, -0.05);
      tank.rotation.x = -0.18;
      tank.castShadow = true;
      bikeBody.add(tank);

      // Exposed red/custom trellis frame tubes
      const frameTubeL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 8).rotateZ(0.6).rotateX(-0.3), frameMat);
      frameTubeL.position.set(-0.23, 0.68, 0);
      bikeBody.add(frameTubeL);
      const frameTubeR = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 8).rotateZ(-0.6).rotateX(-0.3), frameMat);
      frameTubeR.position.set(0.23, 0.68, 0);
      bikeBody.add(frameTubeR);

      // Naked seat & sharp tail
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.45), blackMat);
      seat.position.set(0, 0.78, 0.38);
      bikeBody.add(seat);

      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 4).rotateX(-Math.PI / 2).rotateZ(Math.PI / 4), bodyMat);
      tail.position.set(0, 0.85, 0.78);
      tail.scale.set(1, 0.55, 1);
      bikeBody.add(tail);
    } else if (type === 'chopper') {
      // Teardrop cruiser tank
      const tank = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12).scale(0.8, 0.8, 1.4), bodyMat);
      tank.position.set(0, 0.82, -0.05);
      tank.rotation.x = -0.22;
      bikeBody.add(tank);

      // Low scooped leather bucket seat
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.4), blackMat);
      seat.position.set(0, 0.65, 0.42);
      seat.rotation.x = 0.2;
      bikeBody.add(seat);

      // Chrome sissy bar
      const sissyBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 8).rotateX(0.25), chromeMat);
      sissyBar.position.set(0, 0.95, 0.85);
      bikeBody.add(sissyBar);
    } else {
      // Superbike fairings & aerodynamic tank
      const tank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.7), bodyMat);
      tank.position.set(0, 0.82, -0.05);
      tank.rotation.x = -0.15;
      tank.castShadow = true;
      bikeBody.add(tank);

      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.45), blackMat);
      seat.position.set(0, 0.78, 0.4);
      seat.rotation.x = 0.1;
      bikeBody.add(seat);

      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 4).rotateX(-Math.PI / 2).rotateZ(Math.PI / 4), bodyMat);
      tail.position.set(0, 0.85, 0.85);
      tail.scale.set(1, 0.6, 1);
      bikeBody.add(tail);
    }

    // Taillight
    const taillight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.04), taillightMat);
    taillight.position.set(0, 0.86, (type === 'chopper') ? 0.95 : 1.12);
    bikeBody.add(taillight);

    // 5. FRONT FORK & STEERING GROUP
    const frontSteerGroup = new THREE.Group();
    const steerPivotZ = (type === 'chopper') ? -0.3 : -0.45;
    frontSteerGroup.position.set(0, 0.82, steerPivotZ);
    bikeBody.add(frontSteerGroup);

    // Fork geometry & rake
    const forkRake = (type === 'chopper') ? -0.55 : ((type === 'motard') ? -0.28 : -0.35);
    const forkLength = (type === 'chopper') ? 1.25 : ((type === 'motard') ? 1.15 : 0.95);
    const forkGeom = new THREE.CylinderGeometry(0.035, 0.035, forkLength, 12).rotateX(forkRake);
    const forkL = new THREE.Mesh(forkGeom, (type === 'motard') ? new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9 }) : chromeMat);
    forkL.position.set(-0.16, -0.36, -0.15);
    frontSteerGroup.add(forkL);
    const forkR = new THREE.Mesh(forkGeom, (type === 'motard') ? new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9 }) : chromeMat);
    forkR.position.set(0.16, -0.36, -0.15);
    frontSteerGroup.add(forkR);

    // Front Wheel
    const frontWheelGroup = new THREE.Group();
    const frontWheelZ = (type === 'chopper') ? -0.7 : -0.45;
    frontWheelGroup.position.set(0, -0.42, frontWheelZ);

    const frontTireGeom = new THREE.CylinderGeometry(0.40, 0.40, (type === 'chopper') ? 0.16 : 0.20, 24).rotateZ(Math.PI / 2);
    const frontTire = new THREE.Mesh(frontTireGeom, tireMat);
    frontTire.castShadow = true;
    frontWheelGroup.add(frontTire);

    const frontRim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 16).rotateZ(Math.PI / 2), rimsMat);
    frontWheelGroup.add(frontRim);
    const frontDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 16).rotateZ(Math.PI / 2), chromeMat);
    frontWheelGroup.add(frontDisc);
    frontSteerGroup.add(frontWheelGroup);

    // Front Headlight & Mask depending on model
    if (type === 'motard') {
      // High beak mudguard
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 4).rotateX(-Math.PI / 2).rotateZ(Math.PI / 4), bodyMat);
      beak.position.set(0, 0.02, -0.45);
      beak.scale.set(1.2, 0.3, 1);
      frontSteerGroup.add(beak);

      // Small angular headlight mask
      const mask = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.12), bodyMat);
      mask.position.set(0, 0.18, -0.32);
      frontSteerGroup.add(mask);

      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.04), headlightMat);
      hl.position.set(0, 0.18, -0.39);
      frontSteerGroup.add(hl);
    } else if (type === 'naked') {
      // Aggressive Predator headlight mask
      const mask = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.38, 4).rotateX(-Math.PI / 2.3).rotateZ(Math.PI / 4), bodyMat);
      mask.position.set(0, 0.12, -0.3);
      frontSteerGroup.add(mask);

      const hl1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.04), headlightMat);
      hl1.position.set(0, 0.15, -0.44);
      frontSteerGroup.add(hl1);
    } else if (type === 'chopper') {
      // Retro round bullet headlight
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), chromeMat);
      hl.position.set(0, 0.15, -0.42);
      frontSteerGroup.add(hl);
      const hlLens = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), headlightMat);
      hlLens.position.set(0, 0.15, -0.54);
      hlLens.rotation.y = Math.PI;
      frontSteerGroup.add(hlLens);
    } else {
      // Superbike cowl & tinted windshield
      const cowl = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.5, 4).rotateX(-Math.PI / 2.6).rotateZ(Math.PI / 4), bodyMat);
      cowl.position.set(0, 0.12, -0.25);
      cowl.scale.set(1.1, 0.8, 1);
      frontSteerGroup.add(cowl);

      const shield = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.35).rotateX(-0.9), glassMat);
      shield.position.set(0, 0.28, -0.28);
      frontSteerGroup.add(shield);

      const headL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.04), headlightMat);
      headL.position.set(-0.11, 0.08, -0.5);
      frontSteerGroup.add(headL);
      const headR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.04), headlightMat);
      headR.position.set(0.11, 0.08, -0.5);
      frontSteerGroup.add(headR);
    }

    // Actual Three.js Spotlight Illuminating Ahead
    const headlightLight = new THREE.SpotLight(0xffffff, 2.5, 65, Math.PI / 5, 0.4, 1.2);
    headlightLight.position.set(0, 0.1, -0.55);
    headlightLight.target.position.set(0, -1, -25);
    frontSteerGroup.add(headlightLight);
    frontSteerGroup.add(headlightLight.target);

    // Handlebars per type
    if (type === 'chopper') {
      // High ape-hanger handlebars
      const apeHanger = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.85, 8).rotateZ(Math.PI / 2), chromeMat);
      apeHanger.position.set(0, 0.5, -0.15);
      frontSteerGroup.add(apeHanger);
    } else if (type === 'motard') {
      // Wide motocross handlebar with crossbar
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.82, 8).rotateZ(Math.PI / 2), blackMat);
      bar.position.set(0, 0.28, -0.18);
      frontSteerGroup.add(bar);
      const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 8).rotateZ(Math.PI / 2), frameMat);
      crossbar.position.set(0, 0.35, -0.18);
      frontSteerGroup.add(crossbar);
    } else {
      // Standard / clip-ons
      const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, (type === 'naked') ? 0.76 : 0.65, 8).rotateZ(Math.PI / 2), blackMat);
      handlebar.position.set(0, (type === 'naked') ? 0.24 : 0.18, -0.15);
      frontSteerGroup.add(handlebar);
    }

    // 6. RIDER CHARACTER
    const riderGroup = new THREE.Group();
    riderGroup.position.set(0, 0.85, 0.3);

    const torsoMat = new THREE.MeshStandardMaterial({ color: 0x1a1c22, roughness: 0.7 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.5, 0.28), torsoMat);
    torso.position.set(0, 0.22, -0.2);
    torso.rotation.x = (type === 'chopper') ? 0.15 : ((type === 'motard') ? -0.25 : -0.65);
    torso.castShadow = true;
    riderGroup.add(torso);

    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 16).scale(0.9, 1.1, 1.05), bodyMat);
    helmet.position.set(0, (type === 'chopper') ? 0.58 : 0.52, (type === 'chopper') ? -0.15 : -0.42);
    helmet.castShadow = true;
    riderGroup.add(helmet);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 0.14), new THREE.MeshStandardMaterial({ color: 0x050505, metalness: 0.9, roughness: 0.1 }));
    visor.position.set(0, (type === 'chopper') ? 0.56 : 0.5, (type === 'chopper') ? -0.25 : -0.52);
    riderGroup.add(visor);

    bikeBody.add(riderGroup);

    return {
      type: type,
      root: bikeRoot,
      body: bikeBody,
      steerGroup: frontSteerGroup,
      frontWheel: frontWheelGroup,
      rearWheel: rearWheelGroup,
      rider: riderGroup,
      nitroFlame: nitroFlame,
      headlightLight: headlightLight,
      neonLight: neonLight,
      materials: {
        body: bodyMat,
        frame: frameMat,
        rims: rimsMat,
        neon: neonMat
      },
      wheelieLiftRate: (type === 'motard') ? 10.5 : ((type === 'naked') ? 9.0 : ((type === 'chopper') ? 6.5 : 7.5)),
      maxWheelieAngle: (type === 'motard') ? 0.94 : ((type === 'naked') ? 0.88 : ((type === 'chopper') ? 0.76 : 0.85))
    };
  }

  function createSportBike(primaryColorHex = 0x00e5ff) {
    return createMotorcycle('superbike', { body: primaryColorHex });
  }

  // ==========================================
  // PROCEDURAL TRAFFIC VEHICLE BUILDER
  // ==========================================
  const VEHICLE_TYPES = ['sedan', 'sports', 'suv', 'truck', 'taxi'];
  const VEHICLE_COLORS = [
    0xdd2222, // Red
    0x2255dd, // Blue
    0xffffff, // White
    0x222222, // Black
    0x888888, // Silver
    0xffaa00, // Orange
    0x00cc44  // Emerald
  ];

  function createTrafficVehicle(type = 'sedan') {
    const group = new THREE.Group();
    const color = (type === 'taxi') ? 0xffcc00 : VEHICLE_COLORS[Math.floor(Math.random() * VEHICLE_COLORS.length)];

    const paintMat = new THREE.MeshStandardMaterial({ color, metalness: 0.6, roughness: 0.35 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x111e2e, metalness: 0.8, roughness: 0.1 });
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.8 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.9, roughness: 0.2 });
    const headMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xff0022 });

    let width = 2.0;
    let length = 4.4;
    let height = 1.35;
    let speed = 90 + Math.random() * 40; // km/h

    if (type === 'truck') {
      width = 2.4;
      length = 10.5;
      height = 3.2;
      speed = 65 + Math.random() * 25; // Trucks are slower

      // Truck Cabin
      const cab = new THREE.Mesh(new THREE.BoxGeometry(width, 2.8, 3.0), paintMat);
      cab.position.set(0, 1.6, -3.4);
      cab.castShadow = true;
      group.add(cab);

      // Cab Windshield
      const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(width * 0.92, 1.1, 0.1), glassMat);
      cabGlass.position.set(0, 2.1, -4.91);
      group.add(cabGlass);

      // Giant Cargo Container / Trailer
      const trailerMat = new THREE.MeshStandardMaterial({ color: 0xdedede, metalness: 0.3, roughness: 0.6 });
      const trailer = new THREE.Mesh(new THREE.BoxGeometry(width * 0.98, 3.1, 7.2), trailerMat);
      trailer.position.set(0, 1.9, 1.8);
      trailer.castShadow = true;
      group.add(trailer);

      // Decorative trailer stripe
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(width * 1.01, 0.4, 7.2), paintMat);
      stripe.position.set(0, 1.8, 1.8);
      group.add(stripe);

    } else if (type === 'suv') {
      width = 2.1;
      length = 4.6;
      height = 1.7;
      speed = 85 + Math.random() * 35;

      const body = new THREE.Mesh(new THREE.BoxGeometry(width, 0.85, length), paintMat);
      body.position.set(0, 0.75, 0);
      body.castShadow = true;
      group.add(body);

      const cabin = new THREE.Mesh(new THREE.BoxGeometry(width * 0.9, 0.85, length * 0.65), glassMat);
      cabin.position.set(0, 1.45, 0.2);
      cabin.castShadow = true;
      group.add(cabin);

      // Roof rails
      const railL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, length * 0.55), chromeMat);
      railL.position.set(-width * 0.38, 1.9, 0.2);
      group.add(railL);
      const railR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, length * 0.55), chromeMat);
      railR.position.set(width * 0.38, 1.9, 0.2);
      group.add(railR);

    } else if (type === 'sports') {
      width = 2.05;
      length = 4.5;
      height = 1.15;
      speed = 125 + Math.random() * 45; // Supercars are faster!

      const body = new THREE.Mesh(new THREE.BoxGeometry(width, 0.55, length), paintMat);
      body.position.set(0, 0.5, 0);
      body.castShadow = true;
      group.add(body);

      const cabin = new THREE.Mesh(new THREE.BoxGeometry(width * 0.82, 0.55, length * 0.45), glassMat);
      cabin.position.set(0, 0.95, 0.1);
      cabin.castShadow = true;
      group.add(cabin);

      // Rear Spoiler / Wing
      const wing = new THREE.Mesh(new THREE.BoxGeometry(width * 0.9, 0.06, 0.35), paintMat);
      wing.position.set(0, 1.05, 2.0);
      group.add(wing);
      const standL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.15), blackMat);
      standL.position.set(-0.6, 0.9, 2.0);
      group.add(standL);
      const standR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.15), blackMat);
      standR.position.set(0.6, 0.9, 2.0);
      group.add(standR);

    } else {
      // Standard Sedan / Taxi
      const body = new THREE.Mesh(new THREE.BoxGeometry(width, 0.65, length), paintMat);
      body.position.set(0, 0.6, 0);
      body.castShadow = true;
      group.add(body);

      const cabin = new THREE.Mesh(new THREE.BoxGeometry(width * 0.86, 0.65, length * 0.52), glassMat);
      cabin.position.set(0, 1.15, 0.15);
      cabin.castShadow = true;
      group.add(cabin);

      if (type === 'taxi') {
        const taxiSign = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.15, 0.2), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        taxiSign.position.set(0, 1.55, 0.15);
        group.add(taxiSign);
      }
    }

    // Front Headlights
    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.05), headMat);
    hlL.position.set(-width * 0.36, 0.6, -length / 2 - 0.01);
    group.add(hlL);
    const hlR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.05), headMat);
    hlR.position.set(width * 0.36, 0.6, -length / 2 - 0.01);
    group.add(hlR);

    // Rear Taillights (Red)
    const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.05), tailMat);
    tlL.position.set(-width * 0.36, 0.65, length / 2 + 0.01);
    group.add(tlL);
    const tlR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.05), tailMat);
    tlR.position.set(width * 0.36, 0.65, length / 2 + 0.01);
    group.add(tlR);

    // Wheels
    const wheelGeom = new THREE.CylinderGeometry(0.35, 0.35, 0.25, 16);
    wheelGeom.rotateZ(Math.PI / 2);
    const wheelPositions = [
      [-width / 2, 0.35, -length * 0.32],
      [width / 2, 0.35, -length * 0.32],
      [-width / 2, 0.35, length * 0.32],
      [width / 2, 0.35, length * 0.32]
    ];
    wheelPositions.forEach(pos => {
      const w = new THREE.Mesh(wheelGeom, blackMat);
      w.position.set(...pos);
      group.add(w);
    });

    return {
      mesh: group,
      width: width,
      length: length,
      height: height,
      speedKmh: speed,
      targetLane: 0,
      currentLane: 0,
      laneChangeTimer: 5 + Math.random() * 8,
      nearMissed: false
    };
  }

  // ==========================================
  // HIGHWAY ROAD SYSTEM & ENVIRONMENT
  // ==========================================
  class HighwaySystem {
    constructor(scene) {
      this.scene = scene;
      this.segments = [];
      this.headIndex = 0;
      this.furthestZ = 0;
      this.roadTexture = this._generateAsphaltTexture();

      this._initSegments();
      this._initDistantScenery();
      this.reset();
    }

    _generateAsphaltTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');

      // Dark asphalt noise
      ctx.fillStyle = '#1c1f26';
      ctx.fillRect(0, 0, 512, 1024);

      // Noise grain
      const imgData = ctx.getImageData(0, 0, 512, 1024);
      for (let i = 0; i < imgData.data.length; i += 4) {
        const noise = (Math.random() - 0.5) * 20;
        imgData.data[i] = Math.max(0, Math.min(255, imgData.data[i] + noise));
        imgData.data[i + 1] = Math.max(0, Math.min(255, imgData.data[i + 1] + noise));
        imgData.data[i + 2] = Math.max(0, Math.min(255, imgData.data[i + 2] + noise));
      }
      ctx.putImageData(imgData, 0, 0);

      // Solid outer white lane lines
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(16, 0, 8, 1024);
      ctx.fillRect(512 - 24, 0, 8, 1024);

      // Dashed lane dividers
      ctx.fillStyle = '#e6e6e6';
      const laneStep = 512 / 4;
      for (let lane = 1; lane < 4; lane++) {
        const x = lane * laneStep - 3;
        for (let y = 0; y < 1024; y += 64) {
          ctx.fillRect(x, y, 6, 36);
        }
      }

      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(1, 4);
      return texture;
    }

    _initSegments() {
      const segLength = CONFIG.SEGMENT_LENGTH;
      const count = CONFIG.SEGMENTS_COUNT;

      const roadMat = new THREE.MeshStandardMaterial({
        map: this.roadTexture,
        roughness: 0.85,
        metalness: 0.15,
        side: THREE.DoubleSide
      });

      const groundMat = new THREE.MeshStandardMaterial({
        color: 0x14181a,
        roughness: 0.95,
        side: THREE.DoubleSide
      });

      const guardrailMat = new THREE.MeshStandardMaterial({
        color: 0x8899aa,
        metalness: 0.85,
        roughness: 0.3
      });

      for (let i = 0; i < count; i++) {
        const segGroup = new THREE.Group();

        // 1. Road Surface Mesh (Frustum culling disabled to prevent unexpected popping)
        const roadGeom = new THREE.PlaneGeometry(CONFIG.ROAD_WIDTH, segLength);
        roadGeom.rotateX(-Math.PI / 2);
        const roadMesh = new THREE.Mesh(roadGeom, roadMat);
        roadMesh.receiveShadow = true;
        roadMesh.frustumCulled = false;
        segGroup.add(roadMesh);

        // 2. Roadside Shoulder / Verge
        const groundGeom = new THREE.PlaneGeometry(220, segLength);
        groundGeom.rotateX(-Math.PI / 2);
        const groundMesh = new THREE.Mesh(groundGeom, groundMat);
        groundMesh.position.y = -0.05;
        groundMesh.receiveShadow = true;
        groundMesh.frustumCulled = false;
        segGroup.add(groundMesh);

        // 3. Left & Right Guardrails
        const railGeom = new THREE.BoxGeometry(0.3, 0.6, segLength);
        const railL = new THREE.Mesh(railGeom, guardrailMat);
        railL.position.set(-CONFIG.ROAD_WIDTH / 2 - 0.4, 0.4, 0);
        railL.castShadow = true;
        railL.frustumCulled = false;
        segGroup.add(railL);

        const railR = new THREE.Mesh(railGeom, guardrailMat);
        railR.position.set(CONFIG.ROAD_WIDTH / 2 + 0.4, 0.4, 0);
        railR.castShadow = true;
        railR.frustumCulled = false;
        segGroup.add(railR);

        // 4. Street Lamp Poles (spaced every 40 units)
        for (let lampZ of [-segLength * 0.25, segLength * 0.25]) {
          const poleGroup = new THREE.Group();
          poleGroup.position.set(CONFIG.ROAD_WIDTH / 2 + 1.2, 0, lampZ);

          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 6.5, 8), guardrailMat);
          pole.position.y = 3.25;
          pole.frustumCulled = false;
          poleGroup.add(pole);

          // Horizontal Arm
          const arm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 0.1), guardrailMat);
          arm.position.set(-0.9, 6.4, 0);
          arm.frustumCulled = false;
          poleGroup.add(arm);

          // Glowing Lamp Head
          const lampHead = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.15, 0.35), new THREE.MeshBasicMaterial({ color: 0xffea9f }));
          lampHead.position.set(-1.8, 6.35, 0);
          lampHead.frustumCulled = false;
          poleGroup.add(lampHead);

          segGroup.add(poleGroup);
        }

        this.scene.add(segGroup);
        this.segments.push(segGroup);
      }
    }

    _initDistantScenery() {
      // Procedural distant futuristic metropolis skyline
      const skylineGroup = new THREE.Group();
      skylineGroup.position.set(0, 0, -500);

      const buildingMat = new THREE.MeshBasicMaterial({ color: 0x070c14 });

      for (let x = -260; x <= 260; x += 18) {
        if (Math.abs(x) < 25) continue; // Keep highway center clear
        const bHeight = 40 + Math.random() * 95;
        const bWidth = 12 + Math.random() * 14;

        const bMesh = new THREE.Mesh(new THREE.BoxGeometry(bWidth, bHeight, 18), buildingMat);
        bMesh.position.set(x, bHeight / 2 - 5, (Math.random() - 0.5) * 120);
        skylineGroup.add(bMesh);

        // Neon roof antenna or beacon
        if (Math.random() > 0.4) {
          const beacon = new THREE.Mesh(
            new THREE.SphereGeometry(0.9, 8, 8),
            new THREE.MeshBasicMaterial({ color: Math.random() > 0.5 ? 0xff0055 : 0x00e5ff })
          );
          beacon.position.set(bMesh.position.x, bHeight, bMesh.position.z);
          skylineGroup.add(beacon);
        }
      }

      this.scene.add(skylineGroup);
      this.skyline = skylineGroup;
    }

    reset() {
      const segLength = CONFIG.SEGMENT_LENGTH;
      const count = CONFIG.SEGMENTS_COUNT;
      this.headIndex = 0;

      // Keep 3 segments (300m) behind origin and 13 segments (1300m) ahead
      const behindCount = 3;
      for (let i = 0; i < count; i++) {
        const zPos = (behindCount - 1 - i) * segLength;
        this.segments[i].position.set(0, 0, zPos);
      }
      this.furthestZ = (behindCount - count) * segLength;
    }

    update(playerZ) {
      const segLength = CONFIG.SEGMENT_LENGTH;

      // Seamless circular ring-buffer recycling:
      // Only recycle when a segment is at least 250m behind the player
      while (this.segments[this.headIndex].position.z > playerZ + 250) {
        const seg = this.segments[this.headIndex];
        seg.position.z = this.furthestZ - segLength;
        this.furthestZ = seg.position.z;
        this.headIndex = (this.headIndex + 1) % this.segments.length;
      }

      // Parallax distant skyline follow player
      if (this.skyline) {
        this.skyline.position.z = playerZ - 500;
      }
    }
  }

  // ==========================================
  // PARTICLE SYSTEM (Nitro, Sparks, Debris)
  // ==========================================
  class ParticleManager {
    constructor(scene) {
      this.scene = scene;
      this.particles = [];

      // Particle geometries & materials
      this.nitroMat = new THREE.MeshBasicMaterial({
        color: 0x00e5ff,
        transparent: true,
        opacity: 0.9
      });
      this.sparkMat = new THREE.MeshBasicMaterial({
        color: 0xffaa00,
        transparent: true,
        opacity: 0.95
      });
      this.smokeMat = new THREE.MeshBasicMaterial({
        color: 0x444b55,
        transparent: true,
        opacity: 0.5
      });
      this.geom = new THREE.BoxGeometry(0.12, 0.12, 0.12);
    }

    spawnNitroTrail(pos, count = 2) {
      for (let i = 0; i < count; i++) {
        const p = new THREE.Mesh(this.geom, this.nitroMat);
        p.position.set(
          pos.x + (Math.random() - 0.5) * 0.15,
          pos.y + (Math.random() - 0.5) * 0.15,
          pos.z + (Math.random() - 0.5) * 0.2
        );
        p.velocity = new THREE.Vector3(
          (Math.random() - 0.5) * 1.5,
          (Math.random() - 0.5) * 1.5,
          5 + Math.random() * 8
        );
        p.life = 0.35;
        p.maxLife = 0.35;
        p.scale.setScalar(1.2 + Math.random() * 0.6);

        this.scene.add(p);
        this.particles.push(p);
      }
    }

    spawnSparks(pos, count = 3) {
      for (let i = 0; i < count; i++) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), this.sparkMat);
        p.position.set(
          pos.x + (Math.random() - 0.5) * 0.25,
          pos.y + Math.random() * 0.08,
          pos.z + (Math.random() - 0.5) * 0.2
        );
        p.velocity = new THREE.Vector3(
          (Math.random() - 0.5) * 5,
          1.5 + Math.random() * 3.5,
          5 + Math.random() * 10
        );
        p.life = 0.22;
        p.maxLife = 0.22;
        p.scale.setScalar(1);
        this.scene.add(p);
        this.particles.push(p);
      }
    }

    spawnCrashExplosion(pos, count = 45) {
      for (let i = 0; i < count; i++) {
        const mat = (i % 3 === 0) ? this.sparkMat : (i % 3 === 1 ? this.nitroMat : this.smokeMat);
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.25), mat);
        p.position.copy(pos);
        p.velocity = new THREE.Vector3(
          (Math.random() - 0.5) * 20,
          3 + Math.random() * 14,
          (Math.random() - 0.5) * 20
        );
        p.rotSpeed = new THREE.Vector3(
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10
        );
        p.life = 1.2 + Math.random() * 0.8;
        p.maxLife = p.life;

        this.scene.add(p);
        this.particles.push(p);
      }
    }

    update(delta) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= delta;

        if (p.life <= 0) {
          this.scene.remove(p);
          this.particles.splice(i, 1);
          continue;
        }

        // Apply velocity & gravity
        p.position.addScaledVector(p.velocity, delta);
        if (p.velocity.y > -15) p.velocity.y -= 18 * delta; // Gravity

        if (p.rotSpeed) {
          p.rotation.x += p.rotSpeed.x * delta;
          p.rotation.y += p.rotSpeed.y * delta;
        }

        // Fade out
        const ratio = p.life / p.maxLife;
        p.scale.setScalar(ratio);
        p.material.opacity = ratio * 0.9;
      }
    }

    clear() {
      for (let p of this.particles) {
        this.scene.remove(p);
      }
      this.particles = [];
    }
  }

  // ==========================================
  // MAIN GAME ENGINE CONTROLLER
  // ==========================================
  class MotoGame {
    constructor() {
      // DOM Elements
      this.container = document.getElementById('game-container');
      this.startScreen = document.getElementById('start-screen');
      this.gameOverScreen = document.getElementById('game-over-screen');
      this.pauseScreen = document.getElementById('pause-screen');
      this.hud = document.getElementById('hud');

      // HUD Elements
      this.scoreDisplay = document.getElementById('score-display');
      this.distanceDisplay = document.getElementById('distance-display');
      this.speedValue = document.getElementById('speed-value');
      this.gearValue = document.getElementById('gear-value');
      this.speedoProgress = document.getElementById('speedo-progress');
      this.rpmFill = document.getElementById('rpm-fill');
      this.rpmText = document.getElementById('rpm-text');
      this.nitroFill = document.getElementById('nitro-fill');
      this.nitroPercent = document.getElementById('nitro-percent');
      this.alertBanner = document.getElementById('alert-banner');
      this.comboDisplay = document.getElementById('combo-display');
      this.comboMultiplierText = document.getElementById('combo-multiplier');
      this.wheelieBadge = document.getElementById('wheelie-badge');
      this.scrapeBadge = document.getElementById('scrape-badge');
      this.wheelieTimerText = document.getElementById('wheelie-timer-text');
      this.nearMissCountText = document.getElementById('near-miss-count');
      this.camNameText = document.getElementById('cam-name');
      this.timeNameText = document.getElementById('time-name');
      this.soundIcon = document.getElementById('sound-icon');
      this.menuHighScoreText = document.getElementById('menu-high-score');
      this.garageModal = document.getElementById('garage-modal');

      // Visual Overlays
      this.speedVignette = document.getElementById('speed-vignette');
      this.nitroFx = document.getElementById('nitro-fx');
      this.nearMissFlash = document.getElementById('near-miss-flash');

      // Radar Mini-map
      this.radarCanvas = document.getElementById('radar-canvas');
      this.radarCtx = this.radarCanvas ? this.radarCanvas.getContext('2d') : null;

      // Audio
      this.sound = new SoundManager();

      // State
      this.isPlaying = false;
      this.isPaused = false;
      this.isGameOver = false;
      this.isGarageOpen = false;

      // Bike Physics State
      this.speedKmh = 0;
      this.bikeX = 0;
      this.bikeZ = 0;
      this.leanAngle = 0;
      this.wheelieAngle = 0;
      this.isWheelie = false;
      this.isNitro = false;
      this.nitroFuel = 100; // 0 to 100
      this.currentGear = 'N';

      // Gameplay Stats
      this.score = 0;
      this.distanceMeters = 0;
      this.topSpeedKmh = 0;
      this.nearMisses = 0;
      this.combo = 1;
      this.comboTimer = 0;
      this.wheelieTotalTime = 0;
      this.currentWheelieStreak = 0;
      this.highScore = parseInt(localStorage.getItem('motospeed_high_score') || '0', 10);
      if (this.menuHighScoreText) this.menuHighScoreText.textContent = this.highScore.toLocaleString();

      // Camera Modes: 'third' | 'cockpit'
      this.cameraMode = 'third';
      this.camShakeIntensity = 0;

      // Time of Day: 0 = Day, 1 = Sunset, 2 = Night
      this.timeModeIndex = 0;
      this.timeModes = ['DIA', 'PÔR DO SOL', 'NOITE'];

      // Controls State
      this.keys = {
        up: false,
        down: false,
        left: false,
        right: false,
        nitro: false,
        wheelie: false
      };

      // Bike Models & Customization Parts State
      this.bikeType = 'superbike';
      this.bikeColors = {
        body: 0x00e5ff,
        frame: 0x181a20,
        rims: 0x00e5ff,
        neon: 0x00e5ff
      };
      this.activePart = 'body';

      // Traffic
      this.trafficVehicles = [];

      // Clock
      this.clock = new THREE.Clock();

      // Initialize Three.js Engine
      this._initThree();
      this._initScene();
      this._setupEventListeners();
      this._setupTouchControls();

      // Start render loop
      this._animate = this._animate.bind(this);
      requestAnimationFrame(this._animate);
    }

    _initThree() {
      // Scene
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x76b5ee);
      this.scene.fog = new THREE.Fog(0x76b5ee, 200, 950);

      // Camera with 1500 unit view distance so road never clips
      const aspect = window.innerWidth / window.innerHeight;
      this.camera = new THREE.PerspectiveCamera(65, aspect, 0.1, 1500);

      // WebGL Renderer
      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.1;
      this.container.appendChild(this.renderer.domElement);

      // Window Resize Listener
      window.addEventListener('resize', () => {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
      });
    }

    _initScene() {
      // Lights
      this.ambientLight = new THREE.AmbientLight(0xddeeff, 0.6);
      this.scene.add(this.ambientLight);

      this.dirLight = new THREE.DirectionalLight(0xfffaed, 1.4);
      this.dirLight.position.set(25, 45, 20);
      this.dirLight.castShadow = true;
      this.dirLight.shadow.mapSize.width = 1024;
      this.dirLight.shadow.mapSize.height = 1024;
      this.dirLight.shadow.camera.near = 10;
      this.dirLight.shadow.camera.far = 120;
      this.dirLight.shadow.camera.left = -20;
      this.dirLight.shadow.camera.right = 20;
      this.dirLight.shadow.camera.top = 20;
      this.dirLight.shadow.camera.bottom = -20;
      this.scene.add(this.dirLight);

      // Highway System
      this.highway = new HighwaySystem(this.scene);

      // Particle Manager
      this.particles = new ParticleManager(this.scene);

      // Motorcycle
      this._buildPlayerBike();

      // Traffic
      this._initTraffic();

      // Set Day Mode default
      this._applyTimeOfDay();
    }

    _buildPlayerBike() {
      if (this.bike) {
        this.scene.remove(this.bike.root);
      }
      this.bike = createMotorcycle(this.bikeType, this.bikeColors);
      this.bike.root.position.set(this.bikeX, 0, this.bikeZ);
      this.scene.add(this.bike.root);
    }

    openGarage() {
      this.isGarageOpen = true;
      if (this.garageModal) this.garageModal.classList.remove('hidden');
      if (this.hud) this.hud.classList.add('hidden');
      if (this.startScreen) this.startScreen.classList.add('hidden');
      if (this.pauseScreen) this.pauseScreen.classList.add('hidden');
      if (this.sound) this.sound.stopAll();
    }

    closeGarage() {
      this.isGarageOpen = false;
      if (this.garageModal) this.garageModal.classList.add('hidden');
      if (this.isPlaying) {
        if (this.hud) this.hud.classList.remove('hidden');
        if (this.sound) this.sound.resume();
      } else {
        if (this.startScreen) this.startScreen.classList.remove('hidden');
      }
    }

    setBikeType(type) {
      this.bikeType = type;
      this._buildPlayerBike();
      const cards = document.querySelectorAll('.bike-card');
      cards.forEach(c => {
        c.classList.toggle('active', c.getAttribute('data-type') === type);
      });
    }

    setPartColor(part, colorHex) {
      this.bikeColors[part] = colorHex;
      if (this.bike && this.bike.materials && this.bike.materials[part]) {
        this.bike.materials[part].color.setHex(colorHex);
      }
      if (part === 'neon' && this.bike && this.bike.neonLight) {
        this.bike.neonLight.color.setHex(colorHex);
      }
    }

    _initTraffic() {
      // Clear existing
      for (let v of this.trafficVehicles) {
        this.scene.remove(v.mesh);
      }
      this.trafficVehicles = [];

      // Spawn initial fleet of traffic vehicles ahead
      for (let i = 0; i < CONFIG.TRAFFIC_DENSITY; i++) {
        const type = VEHICLE_TYPES[Math.floor(Math.random() * VEHICLE_TYPES.length)];
        const car = createTrafficVehicle(type);

        const lane = Math.floor(Math.random() * CONFIG.LANES_COUNT);
        car.currentLane = lane;
        car.targetLane = lane;
        const xPos = this._getLaneX(lane);
        const zPos = -CONFIG.MIN_SPAWN_DIST - i * 16 - Math.random() * 12;

        car.mesh.position.set(xPos, 0, zPos);
        this.scene.add(car.mesh);
        this.trafficVehicles.push(car);
      }
    }

    _getLaneX(laneIndex) {
      // 4 lanes: lane 0 (far left) to lane 3 (far right)
      // Center of highway is 0. Total width = 17, Lane width = 4.25
      return -CONFIG.ROAD_WIDTH / 2 + CONFIG.LANE_WIDTH * (laneIndex + 0.5);
    }

    _setupEventListeners() {
      // Keyboard input
      window.addEventListener('keydown', (e) => {
        if (!this.sound.initialized) this.sound.init();

        switch (e.code) {
          case 'KeyW':
          case 'ArrowUp':
            this.keys.up = true;
            break;
          case 'KeyS':
          case 'ArrowDown':
            this.keys.down = true;
            break;
          case 'KeyA':
          case 'ArrowLeft':
            this.keys.left = true;
            break;
          case 'KeyD':
          case 'ArrowRight':
            this.keys.right = true;
            break;
          case 'ShiftLeft':
          case 'ShiftRight':
            this.keys.nitro = true;
            break;
          case 'Space':
          case 'KeyG':
            this.keys.wheelie = true;
            break;
          case 'KeyC':
            this.toggleCamera();
            break;
          case 'KeyH':
            this.sound.playHorn();
            break;
          case 'KeyT':
            this.cycleTimeOfDay();
            break;
          case 'KeyM':
            this.toggleSound();
            break;
          case 'KeyP':
          case 'Escape':
            if (this.isPlaying && !this.isGameOver) this.togglePause();
            break;
        }
      });

      window.addEventListener('keyup', (e) => {
        switch (e.code) {
          case 'KeyW':
          case 'ArrowUp':
            this.keys.up = false;
            break;
          case 'KeyS':
          case 'ArrowDown':
            this.keys.down = false;
            break;
          case 'KeyA':
          case 'ArrowLeft':
            this.keys.left = false;
            break;
          case 'KeyD':
          case 'ArrowRight':
            this.keys.right = false;
            break;
          case 'ShiftLeft':
          case 'ShiftRight':
            this.keys.nitro = false;
            break;
          case 'Space':
          case 'KeyG':
            this.keys.wheelie = false;
            break;
        }
      });

      // UI Buttons
      document.getElementById('btn-start').addEventListener('click', () => this.startGame());
      document.getElementById('btn-restart').addEventListener('click', () => this.startGame());
      document.getElementById('btn-back-menu').addEventListener('click', () => this.showMenu());
      document.getElementById('btn-resume').addEventListener('click', () => this.togglePause());
      document.getElementById('btn-pause-menu').addEventListener('click', () => this.showMenu());

      document.getElementById('btn-cam-toggle').addEventListener('click', () => this.toggleCamera());
      document.getElementById('btn-time-toggle').addEventListener('click', () => this.cycleTimeOfDay());
      document.getElementById('btn-sound-toggle').addEventListener('click', () => this.toggleSound());

      // Garage Modal Interactions
      const openGarageHandler = () => this.openGarage();
      const btnGarageToggle = document.getElementById('btn-garage-toggle');
      if (btnGarageToggle) btnGarageToggle.addEventListener('click', openGarageHandler);
      const btnOpenGarage = document.getElementById('btn-open-garage');
      if (btnOpenGarage) btnOpenGarage.addEventListener('click', openGarageHandler);
      const btnPauseGarage = document.getElementById('btn-pause-garage');
      if (btnPauseGarage) btnPauseGarage.addEventListener('click', openGarageHandler);
      const btnCloseGarage = document.getElementById('btn-close-garage');
      if (btnCloseGarage) btnCloseGarage.addEventListener('click', () => this.closeGarage());

      // Motorcycle Model Selector Cards
      const bikeCards = document.querySelectorAll('.bike-card');
      bikeCards.forEach(card => {
        card.addEventListener('click', () => {
          const type = card.getAttribute('data-type');
          this.setBikeType(type);
        });
      });

      // Parts Tabs (Carenagem, Chassi, Rodas, Neon)
      const partTabs = document.querySelectorAll('.part-tab');
      partTabs.forEach(tab => {
        tab.addEventListener('click', () => {
          partTabs.forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          this.activePart = tab.getAttribute('data-part');
        });
      });

      // Color Palette Picker for Parts and Start Menu
      const colorDots = document.querySelectorAll('.color-dot');
      colorDots.forEach(dot => {
        dot.addEventListener('click', () => {
          const parent = dot.parentElement;
          if (parent) {
            parent.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
          }
          dot.classList.add('active');
          const colorHex = parseInt(dot.getAttribute('data-color').replace('#', '0x'), 16);
          this.setPartColor(this.activePart, colorHex);
        });
      });
    }

    _setupTouchControls() {
      // Touch event handlers for mobile devices
      const bindTouch = (id, keyName) => {
        const btn = document.getElementById(id);
        if (!btn) return;
        const activate = (e) => {
          e.preventDefault();
          this.keys[keyName] = true;
          if (!this.sound.initialized) this.sound.init();
        };
        const deactivate = (e) => {
          e.preventDefault();
          this.keys[keyName] = false;
        };
        btn.addEventListener('touchstart', activate, { passive: false });
        btn.addEventListener('touchend', deactivate, { passive: false });
        btn.addEventListener('mousedown', activate);
        btn.addEventListener('mouseup', deactivate);
      };

      bindTouch('touch-gas-btn', 'up');
      bindTouch('touch-brake-btn', 'down');
      bindTouch('touch-left-btn', 'left');
      bindTouch('touch-right-btn', 'right');
      bindTouch('touch-nitro-btn', 'nitro');
      bindTouch('touch-grau-btn', 'wheelie');
    }

    startGame() {
      this.sound.init();
      this.sound.resume();

      // Reset state
      this.isPlaying = true;
      this.isPaused = false;
      this.isGameOver = false;

      this.speedKmh = 0;
      this.bikeX = 0;
      this.bikeZ = 0;
      this.leanAngle = 0;
      this.wheelieAngle = 0;
      this.nitroFuel = 100;
      this.score = 0;
      this.distanceMeters = 0;
      this.topSpeedKmh = 0;
      this.nearMisses = 0;
      this.combo = 1;
      this.comboTimer = 0;
      this.wheelieTotalTime = 0;
      this.currentWheelieStreak = 0;

      // Rebuild bike & traffic
      this._buildPlayerBike();
      this._initTraffic();
      this.highway.reset();
      this.particles.clear();

      // Show HUD, Hide Menus
      this.startScreen.classList.add('hidden');
      this.gameOverScreen.classList.add('hidden');
      this.pauseScreen.classList.add('hidden');
      this.hud.classList.remove('hidden');

      this.clock.start();
    }

    showMenu() {
      this.isPlaying = false;
      this.isPaused = false;
      this.isGameOver = false;
      this.sound.stopAll();
      this.highway.reset();

      this.hud.classList.add('hidden');
      this.gameOverScreen.classList.add('hidden');
      this.pauseScreen.classList.add('hidden');
      this.startScreen.classList.remove('hidden');

      if (this.menuHighScoreText) {
        this.menuHighScoreText.textContent = this.highScore.toLocaleString();
      }
    }

    togglePause() {
      this.isPaused = !this.isPaused;
      if (this.isPaused) {
        this.pauseScreen.classList.remove('hidden');
        this.sound.stopAll();
      } else {
        this.pauseScreen.classList.add('hidden');
        this.sound.resume();
        this.clock.getDelta(); // flush delta
      }
    }

    toggleCamera() {
      this.cameraMode = (this.cameraMode === 'third') ? 'cockpit' : 'third';
      if (this.camNameText) {
        this.camNameText.textContent = (this.cameraMode === 'third') ? '3ª PESSOA' : '1ª PESSOA';
      }

      // Hide or show rider body depending on cockpit mode so it doesn't obstruct view
      if (this.bike && this.bike.rider) {
        this.bike.rider.visible = (this.cameraMode === 'third');
      }
    }

    cycleTimeOfDay() {
      this.timeModeIndex = (this.timeModeIndex + 1) % this.timeModes.length;
      this._applyTimeOfDay();
    }

    _applyTimeOfDay() {
      const mode = this.timeModes[this.timeModeIndex];
      if (this.timeNameText) this.timeNameText.textContent = mode;

      if (mode === 'DIA') {
        // Bright blue day
        this.scene.background.set(0x76b5ee);
        this.scene.fog.color.set(0x76b5ee);
        this.scene.fog.near = 200;
        this.scene.fog.far = 950;
        this.ambientLight.color.set(0xffffff);
        this.ambientLight.intensity = 0.8;
        this.dirLight.color.set(0xfffaea);
        this.dirLight.intensity = 1.4;
        if (this.bike) this.bike.headlightLight.intensity = 1.0;
      } else if (mode === 'PÔR DO SOL') {
        // Golden Sunset
        this.scene.background.set(0x3e1f3a);
        this.scene.fog.color.set(0x3e1f3a);
        this.scene.fog.near = 160;
        this.scene.fog.far = 850;
        this.ambientLight.color.set(0xffaa77);
        this.ambientLight.intensity = 0.55;
        this.dirLight.color.set(0xff6622);
        this.dirLight.intensity = 1.3;
        if (this.bike) this.bike.headlightLight.intensity = 2.0;
      } else {
        // Cyber Midnight
        this.scene.background.set(0x060912);
        this.scene.fog.color.set(0x060912);
        this.scene.fog.near = 120;
        this.scene.fog.far = 800;
        this.ambientLight.color.set(0x223355);
        this.ambientLight.intensity = 0.35;
        this.dirLight.color.set(0x3366bb);
        this.dirLight.intensity = 0.6;
        if (this.bike) this.bike.headlightLight.intensity = 3.5;
      }
    }

    toggleSound() {
      const muted = this.sound.toggleMute();
      if (this.soundIcon) {
        this.soundIcon.textContent = muted ? '🔇' : '🔊';
      }
    }

    triggerCrash() {
      if (this.isGameOver) return;
      this.isGameOver = true;
      this.isPlaying = false;
      this.sound.playCrash();

      // Screen shake & particles explosion
      this.camShakeIntensity = 1.6;
      this.particles.spawnCrashExplosion(this.bike.root.position, 60);

      // Hide bike
      this.bike.root.visible = false;

      // Update High Score
      const isNewRecord = this.score > this.highScore;
      if (isNewRecord) {
        this.highScore = Math.floor(this.score);
        localStorage.setItem('motospeed_high_score', this.highScore.toString());
      }

      // Populate Game Over Screen
      document.getElementById('final-score').textContent = Math.floor(this.score).toLocaleString();
      document.getElementById('final-distance').textContent = (this.distanceMeters / 1000).toFixed(2) + ' KM';
      document.getElementById('final-top-speed').textContent = Math.floor(this.topSpeedKmh) + ' KM/H';
      document.getElementById('final-near-misses').textContent = this.nearMisses;
      document.getElementById('final-wheelie-time').textContent = this.wheelieTotalTime.toFixed(1) + ' s';

      const recBanner = document.getElementById('record-banner');
      if (recBanner) {
        if (isNewRecord && this.score > 0) {
          recBanner.classList.remove('hidden');
        } else {
          recBanner.classList.add('hidden');
        }
      }

      setTimeout(() => {
        this.gameOverScreen.classList.remove('hidden');
      }, 1000);
    }

    triggerNearMiss(car) {
      if (car.nearMissed) return;
      car.nearMissed = true;

      this.nearMisses++;
      this.sound.playNearMiss();

      // Refill nitro
      this.nitroFuel = Math.min(100, this.nitroFuel + 25);

      // Increase combo
      this.combo = Math.min(10, this.combo + 1);
      this.comboTimer = 3.5;

      // Bonus Score
      const bonus = 500 * this.combo;
      this.score += bonus;

      // Visual flash & alert
      this._showAlert(`⚡ NEAR MISS! +${bonus} PTS`);
      if (this.nearMissFlash) {
        this.nearMissFlash.style.opacity = '0.9';
        setTimeout(() => {
          if (this.nearMissFlash) this.nearMissFlash.style.opacity = '0';
        }, 180);
      }
    }

    _showAlert(text) {
      if (!this.alertBanner) return;
      this.alertBanner.textContent = text;
      this.alertBanner.classList.remove('hidden');
      clearTimeout(this._alertTimeout);
      this._alertTimeout = setTimeout(() => {
        if (this.alertBanner) this.alertBanner.classList.add('hidden');
      }, 1400);
    }

    // ==========================================
    // GAME LOOP UPDATE & PHYSICS
    // ==========================================
    _update(delta) {
      if (!this.isPlaying || this.isPaused || this.isGarageOpen) {
        // Menu or garage turntable animation: smoothly rotate bike in 3D
        if (this.bike) {
          this.bike.root.position.set(0, 0, 0);
          this.bike.root.rotation.y += 0.015;
          this.bike.body.rotation.z = 0;
          this.bike.body.rotation.x = 0;
          this.camera.position.set(2.4, 1.4, 2.9);
          this.camera.lookAt(0, 0.65, 0);
        }
        return;
      }

      // Clamp delta to prevent huge jumps
      delta = Math.min(delta, 0.05);

      // 1. NITRO BOOST HANDLING
      const wantsNitro = this.keys.nitro && this.nitroFuel > 0 && this.speedKmh > 40;
      if (wantsNitro) {
        this.isNitro = true;
        this.nitroFuel = Math.max(0, this.nitroFuel - 28 * delta);
        this.sound.setNitro(true);
        if (this.nitroFx) this.nitroFx.style.opacity = '0.75';

        // Spawn exhaust flame particles
        const flameWorldPos = new THREE.Vector3();
        this.bike.nitroFlame.getWorldPosition(flameWorldPos);
        this.particles.spawnNitroTrail(flameWorldPos, 3);
        this.bike.nitroFlame.material.opacity = 0.95;
      } else {
        this.isNitro = false;
        // Slowly regenerate nitro when not using it
        this.nitroFuel = Math.min(100, this.nitroFuel + 5 * delta);
        this.sound.setNitro(false);
        if (this.nitroFx) this.nitroFx.style.opacity = '0';
        this.bike.nitroFlame.material.opacity = 0;
      }

      // 2. ACCELERATION & BRAKING PHYSICS
      const targetMaxSpeed = this.isNitro ? CONFIG.NITRO_MAX_SPEED : CONFIG.MAX_SPEED;
      const isAccelerating = this.keys.up;

      if (isAccelerating) {
        const accelRate = this.isNitro ? CONFIG.ACCELERATION * 1.6 : CONFIG.ACCELERATION;
        this.speedKmh = Math.min(targetMaxSpeed, this.speedKmh + accelRate * delta);
      } else if (this.keys.down) {
        this.speedKmh = Math.max(0, this.speedKmh - CONFIG.BRAKING * delta);
      } else {
        this.speedKmh = Math.max(0, this.speedKmh - CONFIG.COAST_DECEL * delta);
      }

      if (this.speedKmh > this.topSpeedKmh) {
        this.topSpeedKmh = this.speedKmh;
      }

      // 3. GEAR & RPM SIMULATION
      const gearThresholds = [45, 90, 140, 195, 245, 300];
      let gearNum = 1;
      for (let i = 0; i < gearThresholds.length; i++) {
        if (this.speedKmh > gearThresholds[i]) {
          gearNum = i + 2;
        }
      }
      this.currentGear = (this.speedKmh < 2) ? 'N' : Math.min(6, gearNum);

      // RPM calculation (1.2k idle up to 14.0k redline)
      const gearMin = (gearNum === 1) ? 0 : gearThresholds[gearNum - 2];
      const gearMax = (gearNum <= 6) ? gearThresholds[gearNum - 1] : 340;
      const rpmFraction = (this.speedKmh - gearMin) / Math.max(20, gearMax - gearMin);
      const normalizedRpm = Math.max(0.1, Math.min(1.0, rpmFraction));

      // Update Engine Synthesizer Audio
      this.sound.updateEngine(this.speedKmh, CONFIG.MAX_SPEED, isAccelerating, normalizedRpm);

      // 4. STEERING & LATERAL LEAN PHYSICS
      let steerInput = 0;
      if (this.keys.left) steerInput -= 1;
      if (this.keys.right) steerInput += 1;

      // Speed sensitivity factor (prevent twitchy turns at 280 km/h)
      const speedFactor = Math.min(1.0, this.speedKmh / 60);
      const lateralSpeed = CONFIG.STEER_SPEED * speedFactor;
      this.bikeX += steerInput * lateralSpeed * delta;

      // Road boundary limits (crash into guardrail if steering off-road)
      const maxRoadX = CONFIG.ROAD_WIDTH / 2 - 0.7;
      if (Math.abs(this.bikeX) > maxRoadX) {
        this.triggerCrash();
        return;
      }

      // Lean angle interpolation
      const targetLean = -steerInput * CONFIG.MAX_LEAN_ANGLE * speedFactor;
      this.leanAngle += (targetLean - this.leanAngle) * 9 * delta;

      // Front wheel steer rotation
      const steerForkRot = -steerInput * 0.18 * (1 - speedFactor * 0.5);

      // 5. WHEELIE ("NO GRAU" & RASPÃO DE PLACA) MECHANICS
      // Triggered by Space, G, on-screen button, OR holding W + S simultaneously!
      const wantsWheelie = (this.keys.wheelie || (this.keys.up && this.keys.down)) && this.speedKmh > 18;
      this.isWheelie = wantsWheelie;

      const liftRate = (this.bike && this.bike.wheelieLiftRate) || 8.0;
      const maxAngle = (this.bike && this.bike.maxWheelieAngle) || 0.86;
      const targetWheelie = this.isWheelie ? maxAngle : 0;
      this.wheelieAngle += (targetWheelie - this.wheelieAngle) * liftRate * delta;

      // License Plate Scrape ("Raspão de Placa") when wheelie reaches max tilt
      const isScraping = this.isWheelie && this.wheelieAngle > 0.65 && this.speedKmh > 35;
      if (isScraping) {
        // Spawn sparks behind rear wheel
        const scrapePos = new THREE.Vector3(this.bikeX, 0.05, this.bikeZ + 1.25);
        this.particles.spawnSparks(scrapePos, 3);
        this.sound.playScrape();
        this.score += 700 * delta * this.combo; // Huge bonus for scraping the plate!

        if (this.scrapeBadge) this.scrapeBadge.classList.remove('hidden');
      } else {
        if (this.scrapeBadge) this.scrapeBadge.classList.add('hidden');
      }

      if (this.isWheelie && this.speedKmh > 20) {
        this.wheelieTotalTime += delta;
        this.currentWheelieStreak += delta;

        // Continuous wheelie bonus points!
        this.score += 350 * delta * this.combo;

        if (this.wheelieBadge) {
          this.wheelieBadge.classList.remove('hidden');
          if (this.wheelieTimerText) {
            this.wheelieTimerText.textContent = this.currentWheelieStreak.toFixed(1);
          }
        }
      } else {
        this.currentWheelieStreak = 0;
        if (this.wheelieBadge) this.wheelieBadge.classList.add('hidden');
      }

      // 6. COMBO MULTIPLIER TIMEOUT
      if (this.comboTimer > 0) {
        this.comboTimer -= delta;
        if (this.comboDisplay) {
          this.comboDisplay.classList.remove('hidden');
          if (this.comboMultiplierText) this.comboMultiplierText.textContent = this.combo;
        }
      } else {
        this.combo = 1;
        if (this.comboDisplay) this.comboDisplay.classList.add('hidden');
      }

      // 7. DISTANCE & BASE SCORE PROGRESSION
      const forwardVelocity = kmhToUnits(this.speedKmh); // Units per second
      this.distanceMeters += forwardVelocity * delta;
      this.bikeZ -= forwardVelocity * delta; // Forward is -Z

      // Base score increases with distance traveled and speed
      this.score += (this.speedKmh / 36) * delta * 10 * this.combo;

      // 8. APPLY TRANSFORMS TO BIKE MESH
      this.bike.root.position.set(this.bikeX, 0, this.bikeZ);
      this.bike.body.rotation.z = this.leanAngle;
      this.bike.body.rotation.x = this.wheelieAngle;
      this.bike.steerGroup.rotation.y = steerForkRot;

      // Spin wheels
      const wheelSpin = (forwardVelocity / 0.42) * delta;
      this.bike.frontWheel.rotation.x += wheelSpin;
      this.bike.rearWheel.rotation.x += wheelSpin;

      // 9. HIGHWAY SYSTEM CHUNK RECYCLING
      this.highway.update(this.bikeZ);

      // 10. TRAFFIC VEHICLES UPDATE & AI
      this._updateTraffic(delta, forwardVelocity);

      // 11. UPDATE PARTICLES
      this.particles.update(delta);

      // 12. CAMERA RIG & POST-EFFECTS
      this._updateCamera(delta);

      // 13. UPDATE HUD & RADAR
      this._updateHUD(normalizedRpm);
    }

    _updateTraffic(delta, playerVelocity) {
      for (let car of this.trafficVehicles) {
        const carVelocity = kmhToUnits(car.speedKmh);

        // Move car forward (-Z)
        car.mesh.position.z -= carVelocity * delta;

        // Smooth Lane Changing AI
        car.laneChangeTimer -= delta;
        if (car.laneChangeTimer <= 0) {
          car.laneChangeTimer = 6 + Math.random() * 8;
          // Randomly pick adjacent lane
          const laneDelta = Math.random() > 0.5 ? 1 : -1;
          const newLane = Math.max(0, Math.min(CONFIG.LANES_COUNT - 1, car.currentLane + laneDelta));
          car.targetLane = newLane;
        }

        // Smoothly interpolate car X towards target lane X
        const targetX = this._getLaneX(car.targetLane);
        car.mesh.position.x += (targetX - car.mesh.position.x) * 2.5 * delta;

        // Recycle cars that fall far behind or are too far ahead
        const relativeZ = car.mesh.position.z - this.bikeZ;

        if (relativeZ > 30) {
          // Car was passed and is now behind player! Respawn far ahead
          car.nearMissed = false;
          car.speedKmh = 75 + Math.random() * 55;
          const newLane = Math.floor(Math.random() * CONFIG.LANES_COUNT);
          car.currentLane = newLane;
          car.targetLane = newLane;
          car.mesh.position.x = this._getLaneX(newLane);
          car.mesh.position.z = this.bikeZ - CONFIG.MIN_SPAWN_DIST - Math.random() * 120;
        } else if (relativeZ < -CONFIG.MAX_SPAWN_DIST - 100) {
          // Car went too far ahead
          car.mesh.position.z = this.bikeZ - CONFIG.MIN_SPAWN_DIST - Math.random() * 60;
        }

        // ------------------------------------
        // COLLISION & NEAR-MISS DETECTION
        // ------------------------------------
        // Check relative distance in X and Z
        const dx = Math.abs(this.bikeX - car.mesh.position.x);
        const dz = Math.abs(this.bikeZ - car.mesh.position.z);

        const hitDistX = (car.width / 2) + 0.35; // Player bike width radius ~ 0.35
        const hitDistZ = (car.length / 2) + 0.95; // Player bike length radius ~ 0.95

        // CRASH COLLISION
        if (dx < hitDistX && dz < hitDistZ) {
          this.triggerCrash();
          return;
        }

        // NEAR MISS DETECTION (Skimming closely at > 80 km/h)
        if (this.speedKmh > 80 && !car.nearMissed) {
          const nearDistX = hitDistX + CONFIG.NEAR_MISS_DISTANCE;
          if (dx < nearDistX && dz < hitDistZ * 1.1) {
            this.triggerNearMiss(car);
          }
        }
      }
    }

    _updateCamera(delta) {
      // Screen shake decay
      if (this.camShakeIntensity > 0) {
        this.camShakeIntensity = Math.max(0, this.camShakeIntensity - delta * 3.5);
      }
      const shakeX = (Math.random() - 0.5) * this.camShakeIntensity * 0.4;
      const shakeY = (Math.random() - 0.5) * this.camShakeIntensity * 0.4;

      // Speed FOV Warp Effect (wider FOV as speed increases)
      const speedRatio = this.speedKmh / CONFIG.MAX_SPEED;
      const baseFov = (this.cameraMode === 'third') ? 65 : 75;
      const targetFov = baseFov + speedRatio * 18 + (this.isNitro ? 8 : 0);
      this.camera.fov += (targetFov - this.camera.fov) * 5 * delta;
      this.camera.updateProjectionMatrix();

      // Speed Vignette Overlay
      if (this.speedVignette) {
        this.speedVignette.style.opacity = Math.max(0, (speedRatio - 0.4) * 1.5).toString();
      }

      if (this.cameraMode === 'third') {
        // 3RD PERSON CHASE CAMERA
        const targetCamX = this.bikeX * 0.45 + shakeX;
        const targetCamY = 2.4 + this.wheelieAngle * 0.5 + shakeY;
        const targetCamZ = this.bikeZ + 5.2 + (this.isNitro ? 0.6 : 0);

        this.camera.position.x += (targetCamX - this.camera.position.x) * 12 * delta;
        this.camera.position.y += (targetCamY - this.camera.position.y) * 10 * delta;
        this.camera.position.z += (targetCamZ - this.camera.position.z) * 14 * delta;

        // Look at bike front / road ahead
        this.camera.lookAt(this.bikeX * 0.8, 1.2 + this.wheelieAngle * 0.8, this.bikeZ - 14);
      } else {
        // 1ST PERSON COCKPIT / HANDLEBAR VIEW
        this.camera.position.set(
          this.bikeX + shakeX * 0.3,
          1.28 + this.wheelieAngle * 0.9 + shakeY * 0.3,
          this.bikeZ - 0.15
        );
        this.camera.rotation.z = -this.leanAngle * 0.65;
        this.camera.lookAt(
          this.bikeX,
          1.2 + this.wheelieAngle * 0.8,
          this.bikeZ - 25
        );
      }
    }

    _updateHUD(normalizedRpm) {
      // 1. Digital Speedometer
      const speedInt = Math.floor(this.speedKmh);
      if (this.speedValue) this.speedValue.textContent = speedInt;
      if (this.gearValue) this.gearValue.textContent = this.currentGear;

      // Speedometer Circular Progress SVG
      if (this.speedoProgress) {
        const maxDisplaySpeed = 340;
        const fraction = Math.min(1.0, this.speedKmh / maxDisplaySpeed);
        // Dasharray is 280. Offset 280 = empty, 0 = full
        const offset = 280 - (fraction * 280);
        this.speedoProgress.style.strokeDashoffset = offset;
      }

      // 2. RPM Bar
      if (this.rpmFill) {
        this.rpmFill.style.width = `${Math.floor(normalizedRpm * 100)}%`;
      }
      if (this.rpmText) {
        const rpmNum = (1.2 + normalizedRpm * 12.8).toFixed(1);
        this.rpmText.textContent = rpmNum;
      }

      // 3. Nitro Bar
      if (this.nitroFill) {
        this.nitroFill.style.width = `${Math.floor(this.nitroFuel)}%`;
      }
      if (this.nitroPercent) {
        this.nitroPercent.textContent = `${Math.floor(this.nitroFuel)}%`;
      }

      // 4. Score & Distance
      if (this.scoreDisplay) {
        this.scoreDisplay.textContent = Math.floor(this.score).toLocaleString();
      }
      if (this.distanceDisplay) {
        this.distanceDisplay.textContent = (this.distanceMeters / 1000).toFixed(1);
      }
      if (this.nearMissCountText) {
        this.nearMissCountText.textContent = this.nearMisses;
      }

      // 5. Radar / Mini-map of Upcoming Traffic
      this._drawRadar();
    }

    _drawRadar() {
      if (!this.radarCtx) return;
      const ctx = this.radarCtx;
      const w = this.radarCanvas.width;
      const h = this.radarCanvas.height;

      ctx.clearRect(0, 0, w, h);

      // Highway Lanes (vertical lines)
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.2)';
      ctx.lineWidth = 1;
      for (let i = 1; i < CONFIG.LANES_COUNT; i++) {
        const x = (w / CONFIG.LANES_COUNT) * i;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      // Radar range: 120 units ahead
      const radarRange = 120;

      // Draw Traffic Cars
      for (let car of this.trafficVehicles) {
        const relZ = car.mesh.position.z - this.bikeZ;
        if (relZ < 0 && relZ > -radarRange) {
          // Normalize position
          const normY = ((-relZ) / radarRange); // 0 (at bike) to 1 (far ahead)
          const carY = h - (normY * h);
          const normX = (car.mesh.position.x + CONFIG.ROAD_WIDTH / 2) / CONFIG.ROAD_WIDTH;
          const carX = normX * w;

          ctx.fillStyle = (car.speedKmh > 110) ? '#00e5ff' : '#ff4444';
          ctx.fillRect(carX - 3, carY - 4, 6, 8);
        }
      }

      // Draw Player Bike Icon (Bottom Center)
      const playerNormX = (this.bikeX + CONFIG.ROAD_WIDTH / 2) / CONFIG.ROAD_WIDTH;
      const playerX = playerNormX * w;
      ctx.fillStyle = '#00ff66';
      ctx.beginPath();
      ctx.arc(playerX, h - 12, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // ==========================================
    // RENDER ANIMATION LOOP
    // ==========================================
    _animate() {
      requestAnimationFrame(this._animate);

      const delta = this.clock.getDelta();
      this._update(delta);

      this.renderer.render(this.scene, this.camera);
    }
  }

  // ==========================================
  // INITIALIZE ON DOM READY
  // ==========================================
  window.addEventListener('DOMContentLoaded', () => {
    window.motoGame = new MotoGame();
  });
})();
