/* ===================================================================
   CYBERDRIVE 3D - MAIN GAME ORCHESTRATOR & LOOP
   WebGL Three.js Renderer, Cameras, Skidmarks, Particles & Mini-Map
   =================================================================== */

class Game {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.canvas = document.getElementById('webgl-canvas');

    // Three.js Core
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.sunLight = null;
    this.ambientLight = null;

    // Components
    this.car = null;
    this.track = null;
    this.physics = null;

    // Camera Modes: 0 = Chase, 1 = Bumper, 2 = Hood, 3 = Cinematic Drone
    this.cameraMode = 0;
    this.cameraDampedPos = new THREE.Vector3();
    this.cameraDampedLook = new THREE.Vector3();
    this.baseFov = 62;

    // Particle & VFX Systems
    this.tireSmokeParticles = [];
    this.skidMarkMeshes = [];
    this.lastSkidPointL = null;
    this.lastSkidPointR = null;

    // Input state
    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      handbrake: false,
      nitro: false
    };

    // Game loop timing
    this.clock = new THREE.Clock();
    this.isPaused = false;
    this.currentTheme = 'midnight'; // 'midnight', 'sunset', 'day'

    // Mini-map
    this.minimapCanvas = document.getElementById('minimap-canvas');
    this.minimapCtx = this.minimapCanvas ? this.minimapCanvas.getContext('2d') : null;

    this.initThree();
    this.initWorld();
    this.initParticles();
    this.initInputs();
    this.initUI();

    // Start Animation Loop
    window.addEventListener('resize', () => this.onWindowResize());
    this.animate();
  }

  initThree() {
    // 1. WebGL Renderer with graceful fallback
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (e) {
      console.warn("High-performance WebGL failed, falling back to standard WebGL:", e);
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: false
      });
    }
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    // 2. Scene with Exponential Fog
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060914);
    this.scene.fog = new THREE.FogExp2(0x060914, 0.0022);

    // 3. Perspective Camera
    this.camera = new THREE.PerspectiveCamera(
      this.baseFov,
      window.innerWidth / window.innerHeight,
      0.1,
      1400
    );
    this.camera.position.set(0, 10, -20);

    // 4. Lights
    this.ambientLight = new THREE.AmbientLight(0x223355, 0.9);
    this.scene.add(this.ambientLight);

    const hemiLight = new THREE.HemisphereLight(0x00f3ff, 0x140a28, 0.6);
    this.scene.add(hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xddeeff, 2.2);
    this.sunLight.position.set(120, 200, 100);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 400;
    this.sunLight.shadow.camera.left = -90;
    this.sunLight.shadow.camera.right = 90;
    this.sunLight.shadow.camera.top = 90;
    this.sunLight.shadow.camera.bottom = -90;
    this.scene.add(this.sunLight);
  }

  initWorld() {
    // Build Track & City
    this.track = new TrackManager(this.scene);

    // Build Player SuperCar
    this.car = new SuperCar(this.scene, {
      primaryColor: 0x00f3ff, // Cyber Cyan
      underglowColor: 0x00f3ff
    });

    // Build Vehicle Physics Dynamics
    this.physics = new VehiclePhysics(this.car, this.track);

    // Camera initial tracking
    this.cameraDampedPos.copy(this.physics.position).add(new THREE.Vector3(0, 6, -14));
    this.cameraDampedLook.copy(this.physics.position);
  }

  // --- TIRE SMOKE & PARTICLES ---
  initParticles() {
    const smokeGeo = new THREE.SphereGeometry(0.35, 6, 6);
    const smokeMat = new THREE.MeshBasicMaterial({
      color: 0xcccccc,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending
    });

    // Pool of 60 smoke particles
    for (let i = 0; i < 60; i++) {
      const mesh = new THREE.Mesh(smokeGeo, smokeMat.clone());
      this.scene.add(mesh);
      this.tireSmokeParticles.push({
        mesh: mesh,
        alive: false,
        life: 0,
        maxLife: 0.65,
        velocity: new THREE.Vector3()
      });
    }
  }

  spawnTireSmoke(pos) {
    for (let i = 0; i < this.tireSmokeParticles.length; i++) {
      const p = this.tireSmokeParticles[i];
      if (!p.alive) {
        p.alive = true;
        p.life = 0;
        p.mesh.position.copy(pos);
        p.mesh.scale.set(0.8, 0.8, 0.8);
        p.velocity.set(
          (Math.random() - 0.5) * 2,
          1.5 + Math.random() * 2,
          (Math.random() - 0.5) * 2
        );
        p.mesh.material.opacity = 0.5;
        break;
      }
    }
  }

  updateParticles(dt) {
    this.tireSmokeParticles.forEach(p => {
      if (p.alive) {
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.alive = false;
          p.mesh.material.opacity = 0;
        } else {
          p.mesh.position.addScaledVector(p.velocity, dt);
          const progress = p.life / p.maxLife;
          const currentScale = 0.8 + progress * 2.8;
          p.mesh.scale.set(currentScale, currentScale, currentScale);
          p.mesh.material.opacity = 0.45 * (1 - progress);
        }
      }
    });

    // Lay skidmarks on ground when drifting or hard braking
    if (this.physics.isDrifting || (this.physics.brake > 0 && Math.abs(this.physics.speed) > 15)) {
      this.addSkidSegment();
    } else {
      this.lastSkidPointL = null;
      this.lastSkidPointR = null;
    }
  }

  addSkidSegment() {
    const heading = this.physics.heading;
    const pos = this.physics.position;
    const lateralX = Math.cos(heading) * 0.95;
    const lateralZ = -Math.sin(heading) * 0.95;

    const leftTirePos = new THREE.Vector3(pos.x - lateralX, 0.08, pos.z - lateralZ);
    const rightTirePos = new THREE.Vector3(pos.x + lateralX, 0.08, pos.z + lateralZ);

    this.spawnTireSmoke(leftTirePos);
    this.spawnTireSmoke(rightTirePos);

    if (this.lastSkidPointL && this.lastSkidPointR) {
      const dist = leftTirePos.distanceTo(this.lastSkidPointL);
      if (dist > 1.2 && dist < 15) {
        // Build twin skid line strip
        const skidGeo = new THREE.BufferGeometry();
        const positions = [
          this.lastSkidPointL.x, 0.06, this.lastSkidPointL.z,
          leftTirePos.x, 0.06, leftTirePos.z,
          this.lastSkidPointR.x, 0.06, this.lastSkidPointR.z,
          rightTirePos.x, 0.06, rightTirePos.z
        ];
        skidGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        const skidMat = new THREE.LineBasicMaterial({
          color: 0x111111,
          transparent: true,
          opacity: 0.65,
          linewidth: 3
        });
        const skidLine = new THREE.LineSegments(skidGeo, skidMat);
        this.scene.add(skidLine);
        this.skidMarkMeshes.push(skidLine);

        // Keep skidmark pool capped at 120 segments
        if (this.skidMarkMeshes.length > 120) {
          const old = this.skidMarkMeshes.shift();
          this.scene.remove(old);
          old.geometry.dispose();
          old.material.dispose();
        }
      }
    }

    this.lastSkidPointL = leftTirePos.clone();
    this.lastSkidPointR = rightTirePos.clone();
  }

  // --- INPUT CONTROLS ---
  initInputs() {
    window.addEventListener('keydown', (e) => {
      // First user key gesture unlocks Web Audio
      if (window.gameAudio) window.gameAudio.resume();

      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          this.keys.forward = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
          this.keys.backward = true;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          this.keys.left = true;
          break;
        case 'KeyD':
        case 'ArrowRight':
          this.keys.right = true;
          break;
        case 'Space':
          this.keys.handbrake = true;
          e.preventDefault();
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          this.keys.nitro = true;
          break;
        case 'KeyC':
          this.toggleCamera();
          break;
        case 'KeyR':
          this.physics.resetPosition();
          break;
        case 'KeyM':
          this.toggleMusic();
          break;
        case 'KeyL':
          this.cycleTheme();
          break;
        case 'Escape':
        case 'KeyP':
          this.togglePause();
          break;
      }
    });

    window.addEventListener('keyup', (e) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          this.keys.forward = false;
          if (this.physics.speed > 25 && window.gameAudio) {
            window.gameAudio.playTurboBlowOff();
          }
          break;
        case 'KeyS':
        case 'ArrowDown':
          this.keys.backward = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          this.keys.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          this.keys.right = false;
          break;
        case 'Space':
          this.keys.handbrake = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          this.keys.nitro = false;
          break;
      }
    });

    // Touch device detection & mobile controls
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      const touchContainer = document.getElementById('touch-controls');
      if (touchContainer) touchContainer.style.display = 'block';
      this.bindTouchControls();
    }
  }

  bindTouchControls() {
    const bindBtn = (id, keyName) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const start = (e) => {
        e.preventDefault();
        if (window.gameAudio) window.gameAudio.resume();
        this.keys[keyName] = true;
        btn.classList.add('pressed');
      };
      const end = (e) => {
        e.preventDefault();
        this.keys[keyName] = false;
        btn.classList.remove('pressed');
        if (keyName === 'forward' && this.physics.speed > 25 && window.gameAudio) {
          window.gameAudio.playTurboBlowOff();
        }
      };
      btn.addEventListener('touchstart', start, { passive: false });
      btn.addEventListener('touchend', end, { passive: false });
      btn.addEventListener('touchcancel', end, { passive: false });
    };

    bindBtn('touch-gas', 'forward');
    bindBtn('touch-brake', 'backward');
    bindBtn('touch-left', 'left');
    bindBtn('touch-right', 'right');
    bindBtn('touch-drift', 'handbrake');
    bindBtn('touch-nitro', 'nitro');
  }

  // Poll Gamepad API
  pollGamepad() {
    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = gamepads[0];
    if (!gp) return;

    if (window.gameAudio) window.gameAudio.resume();

    // Left analog stick X axis steering
    const steerAxis = gp.axes[0];
    this.keys.left = steerAxis < -0.2;
    this.keys.right = steerAxis > 0.2;

    // Triggers or buttons
    // RT (button 7) = Accelerate, LT (button 6) = Brake
    const rt = gp.buttons[7] ? gp.buttons[7].value : 0;
    const lt = gp.buttons[6] ? gp.buttons[6].value : 0;
    this.keys.forward = rt > 0.1 || (gp.buttons[12] && gp.buttons[12].pressed);
    this.keys.backward = lt > 0.1 || (gp.buttons[13] && gp.buttons[13].pressed);

    // A button (0) = Nitro, B button (1) or X button (2) = Handbrake
    this.keys.nitro = gp.buttons[0] && gp.buttons[0].pressed;
    this.keys.handbrake = gp.buttons[1] && gp.buttons[1].pressed;
  }

  // --- CAMERA UPDATE ---
  toggleCamera() {
    this.cameraMode = (this.cameraMode + 1) % 4;
    const camNames = ['CHASE CAM', 'BUMPER CAM', 'HOOD CAM', 'DRONE CAM'];
    this.showAnnouncement(camNames[this.cameraMode]);
  }

  updateCamera(dt) {
    const heading = this.physics.heading;
    const carPos = this.physics.position;
    const speed = this.physics.speed;

    const forward = new THREE.Vector3(Math.sin(heading), 0, Math.cos(heading));
    let targetCamPos = new THREE.Vector3();
    let targetLookAt = new THREE.Vector3();

    // Dynamic FOV based on speed and Nitro
    const targetFov = this.baseFov + (this.physics.nitro ? 14 : 0) + (Math.abs(speed) / 80) * 10;
    this.camera.fov += (targetFov - this.camera.fov) * 5 * dt;
    this.camera.updateProjectionMatrix();

    if (this.cameraMode === 0) {
      // 1. Chase Cam (Dynamic behind car with smooth spring lag)
      const distBehind = 9.5 + (Math.abs(speed) / 70) * 2.5;
      const heightAbove = 3.6 + (Math.abs(speed) / 70) * 0.8;
      targetCamPos.copy(carPos).subScaledVector(forward, distBehind);
      targetCamPos.y += heightAbove;

      targetLookAt.copy(carPos).addScaledVector(forward, 6.0);
      targetLookAt.y += 1.2;

      this.cameraDampedPos.lerp(targetCamPos, 9 * dt);
      this.cameraDampedLook.lerp(targetLookAt, 11 * dt);

    } else if (this.cameraMode === 1) {
      // 2. Bumper Cam (Aggressive road level)
      targetCamPos.copy(carPos).addScaledVector(forward, 2.3);
      targetCamPos.y += 0.6;
      targetLookAt.copy(carPos).addScaledVector(forward, 25.0);
      targetLookAt.y += 0.5;

      this.cameraDampedPos.lerp(targetCamPos, 20 * dt);
      this.cameraDampedLook.lerp(targetLookAt, 20 * dt);

    } else if (this.cameraMode === 2) {
      // 3. Cockpit / Hood Cam
      targetCamPos.copy(carPos).addScaledVector(forward, 0.4);
      targetCamPos.y += 1.35;
      targetLookAt.copy(carPos).addScaledVector(forward, 15.0);
      targetLookAt.y += 1.2;

      this.cameraDampedPos.lerp(targetCamPos, 22 * dt);
      this.cameraDampedLook.lerp(targetLookAt, 22 * dt);

    } else {
      // 4. Cinematic Drone Cam (Slowly rotating orbit)
      const time = performance.now() * 0.0006;
      const orbitDist = 16.0;
      targetCamPos.set(
        carPos.x + Math.sin(time) * orbitDist,
        carPos.y + 6.0,
        carPos.z + Math.cos(time) * orbitDist
      );
      targetLookAt.copy(carPos);
      targetLookAt.y += 1.0;

      this.cameraDampedPos.lerp(targetCamPos, 5 * dt);
      this.cameraDampedLook.lerp(targetLookAt, 6 * dt);
    }

    this.camera.position.copy(this.cameraDampedPos);
    this.camera.lookAt(this.cameraDampedLook);
  }

  // --- THEMES & LIGHTING ---
  cycleTheme() {
    if (this.currentTheme === 'midnight') {
      this.setTheme('sunset');
    } else if (this.currentTheme === 'sunset') {
      this.setTheme('day');
    } else {
      this.setTheme('midnight');
    }
  }

  setTheme(themeName) {
    this.currentTheme = themeName;
    if (themeName === 'midnight') {
      this.scene.background.setHex(0x060914);
      this.scene.fog.color.setHex(0x060914);
      this.ambientLight.color.setHex(0x223355);
      this.sunLight.color.setHex(0x88bbff);
      this.sunLight.intensity = 1.8;
      this.showAnnouncement("MIDNIGHT CYBERPUNK");
    } else if (themeName === 'sunset') {
      this.scene.background.setHex(0x2d0b28);
      this.scene.fog.color.setHex(0x2d0b28);
      this.ambientLight.color.setHex(0x551133);
      this.sunLight.color.setHex(0xffaa44);
      this.sunLight.intensity = 2.4;
      this.showAnnouncement("SYNTHWAVE SUNSET");
    } else if (themeName === 'day') {
      this.scene.background.setHex(0x87ceeb);
      this.scene.fog.color.setHex(0x87ceeb);
      this.ambientLight.color.setHex(0x667788);
      this.sunLight.color.setHex(0xffffff);
      this.sunLight.intensity = 2.8;
      this.showAnnouncement("DAYLIGHT CIRCUIT");
    }
  }

  // --- MINIMAP RADAR ---
  updateMinimap() {
    if (!this.minimapCtx) return;
    const ctx = this.minimapCtx;
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;

    // Clear
    ctx.clearRect(0, 0, w, h);

    // Center of track bounds is roughly (25, 60) with span ~500m
    const centerX = 40;
    const centerZ = 60;
    const scale = 0.22; // world to radar pixels
    const cx = w / 2;
    const cy = h / 2;

    // Draw track path
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const p = this.track.trackCurve.getPointAt(i / steps);
      const mx = cx + (p.x - centerX) * scale;
      const my = cy + (p.z - centerZ) * scale;
      if (i === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    }
    ctx.closePath();
    ctx.stroke();

    // Draw Checkpoints
    this.track.checkpoints.forEach(cp => {
      const mx = cx + (cp.position.x - centerX) * scale;
      const my = cy + (cp.position.z - centerZ) * scale;
      ctx.fillStyle = cp.passed ? '#00ff66' : '#ffe600';
      ctx.beginPath();
      ctx.arc(mx, my, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw Player Car blip
    const carX = cx + (this.physics.position.x - centerX) * scale;
    const carY = cy + (this.physics.position.z - centerZ) * scale;
    const heading = this.physics.heading;

    ctx.save();
    ctx.translate(carX, carY);
    ctx.rotate(heading);

    // Glowing Arrow
    ctx.fillStyle = '#ff007f';
    ctx.shadowColor = '#ff007f';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(0, 7);
    ctx.lineTo(-4, -5);
    ctx.lineTo(0, -3);
    ctx.lineTo(4, -5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // --- UI & HUD UPDATER ---
  initUI() {
    // Expose notification helper to physics
    window.showHudNotification = (text, type) => this.showAnnouncement(text, type);

    // Audio button
    const musicBtn = document.getElementById('btn-music');
    if (musicBtn) {
      musicBtn.addEventListener('click', () => this.toggleMusic());
    }

    const soundBtn = document.getElementById('btn-sound');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        if (window.gameAudio) {
          const isMuted = window.gameAudio.toggleMute();
          soundBtn.classList.toggle('active', !isMuted);
          soundBtn.innerHTML = isMuted ? '🔇 MUTED' : '🔊 SFX ON';
        }
      });
    }

    // Camera button
    const camBtn = document.getElementById('btn-camera');
    if (camBtn) {
      camBtn.addEventListener('click', () => this.toggleCamera());
    }

    // Theme button
    const themeBtn = document.getElementById('btn-theme');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => this.cycleTheme());
    }

    // Reset button
    const resetBtn = document.getElementById('btn-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => this.physics.resetPosition());
    }

    // Garage / Settings Modal bindings
    const garageBtn = document.getElementById('btn-garage');
    const garageModal = document.getElementById('garage-modal');
    const closeModalBtn = document.getElementById('btn-close-modal');
    const resumeBtn = document.getElementById('btn-resume');

    if (garageBtn && garageModal) {
      garageBtn.addEventListener('click', () => {
        garageModal.classList.add('open');
        this.isPaused = true;
      });
    }

    const closeModal = () => {
      if (garageModal) garageModal.classList.remove('open');
      this.isPaused = false;
    };

    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    if (resumeBtn) resumeBtn.addEventListener('click', closeModal);

    // Car Paint Swatches
    const swatches = document.querySelectorAll('.color-swatch');
    swatches.forEach(swatch => {
      swatch.addEventListener('click', () => {
        swatches.forEach(s => s.classList.remove('active'));
        swatch.classList.add('active');
        const colorHex = parseInt(swatch.dataset.color, 16);
        this.car.setPrimaryColor(colorHex);
      });
    });

    // Underglow Swatches
    const underglowSwatches = document.querySelectorAll('.underglow-swatch');
    underglowSwatches.forEach(swatch => {
      swatch.addEventListener('click', () => {
        underglowSwatches.forEach(s => s.classList.remove('active'));
        swatch.classList.add('active');
        const colorHex = parseInt(swatch.dataset.color, 16);
        this.car.setUnderglowColor(colorHex);
      });
    });
  }

  toggleMusic() {
    if (window.gameAudio) {
      const playing = window.gameAudio.toggleMusic();
      const musicBtn = document.getElementById('btn-music');
      if (musicBtn) {
        musicBtn.classList.toggle('active', playing);
        musicBtn.innerHTML = playing ? '🎵 BGM: ON' : '🎵 BGM: OFF';
      }
      this.showAnnouncement(playing ? "SYNTHWAVE MUSIC ON" : "MUSIC OFF");
    }
  }

  togglePause() {
    const modal = document.getElementById('garage-modal');
    if (modal) {
      if (modal.classList.contains('open')) {
        modal.classList.remove('open');
        this.isPaused = false;
      } else {
        modal.classList.add('open');
        this.isPaused = true;
      }
    }
  }

  showAnnouncement(text, type = '') {
    const el = document.getElementById('big-announcement');
    if (!el) return;
    el.textContent = text;
    el.className = 'show ' + type;
    clearTimeout(this.announcementTimer);
    this.announcementTimer = setTimeout(() => {
      el.className = '';
    }, 1500);
  }

  updateHUD() {
    const kmh = Math.round(Math.abs(this.physics.speed) * 3.6);
    
    // Digital Speed Number
    const speedEl = document.getElementById('hud-speed');
    if (speedEl) speedEl.textContent = kmh;

    // Speedometer Radial Gauge Fill (max ~300 km/h)
    const gaugeEl = document.getElementById('gauge-fill');
    if (gaugeEl) {
      // 565 is full circle stroke dash offset
      const maxOffset = 565;
      const travel = 420; // 270 degree arc
      const fraction = Math.min(1, kmh / 280);
      gaugeEl.style.strokeDashoffset = maxOffset - fraction * travel;
    }

    // Gear Badge
    const gearEl = document.getElementById('hud-gear');
    if (gearEl) {
      gearEl.textContent = this.physics.gear;
      gearEl.classList.toggle('reverse', this.physics.gear === 'R');
    }

    // RPM Bar
    const rpmEl = document.getElementById('rpm-fill');
    if (rpmEl) {
      rpmEl.style.width = `${Math.round(this.physics.rpmRatio * 100)}%`;
    }

    // Nitro Bar
    const nitroFill = document.getElementById('nitro-fill');
    const nitroPct = document.getElementById('nitro-pct');
    if (nitroFill && nitroPct) {
      const pct = Math.round((this.physics.nitroAmount / this.physics.nitroCapacity) * 100);
      nitroFill.style.width = `${pct}%`;
      nitroPct.textContent = `${pct}%`;
      nitroFill.classList.toggle('depleted', pct < 10);
    }

    // Drift Panel
    const driftPanel = document.getElementById('drift-panel');
    const driftScoreEl = document.getElementById('hud-drift-score');
    const driftMultEl = document.getElementById('hud-drift-mult');
    if (driftPanel && driftScoreEl && driftMultEl) {
      if (this.physics.isDrifting) {
        driftPanel.classList.add('active');
        driftScoreEl.textContent = `+${this.physics.driftScore}`;
        driftMultEl.textContent = `x${this.physics.driftMultiplier}`;
      } else {
        driftPanel.classList.remove('active');
      }
    }

    // Lap Counter & Timers
    const lapEl = document.getElementById('hud-lap');
    if (lapEl) lapEl.textContent = `${this.physics.currentLap} / 3`;

    const timerEl = document.getElementById('hud-time');
    if (timerEl) {
      const s = this.physics.currentLapTime;
      const mins = Math.floor(s / 60);
      const secs = (s % 60).toFixed(2);
      timerEl.textContent = `${mins.toString().padStart(2, '0')}:${secs.padStart(5, '0')}`;
    }

    const bestEl = document.getElementById('hud-best-time');
    if (bestEl && this.physics.bestLapTime) {
      const bs = this.physics.bestLapTime;
      const bMins = Math.floor(bs / 60);
      const bSecs = (bs % 60).toFixed(2);
      bestEl.textContent = `${bMins.toString().padStart(2, '0')}:${bSecs.padStart(5, '0')}`;
    }

    // Speed Lines Effect Overlay (warp effect at high speeds)
    const speedLines = document.getElementById('speed-lines-overlay');
    if (speedLines) {
      speedLines.classList.toggle('active', kmh > 190 || this.physics.nitro);
    }
  }

  // --- AUDIO BINDINGS ---
  updateAudio() {
    if (!window.gameAudio) return;
    window.gameAudio.updateEngine(
      this.physics.rpmRatio,
      this.physics.throttle > 0,
      this.physics.brake > 0
    );
    // Drift tire squeal audio
    const skidIntensity = this.physics.isDrifting ? (Math.abs(this.physics.driftAngle) * (Math.abs(this.physics.speed) / 30)) : 0;
    window.gameAudio.updateSkid(skidIntensity);
    window.gameAudio.setNitroActive(this.physics.nitro && this.physics.throttle > 0 && this.physics.speed > 5);
  }

  onWindowResize() {
    if (!this.camera || !this.renderer) return;
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  // --- MAIN ANIMATION LOOP ---
  animate() {
    requestAnimationFrame(() => this.animate());

    const dt = this.clock.getDelta();

    if (!this.isPaused) {
      this.pollGamepad();
      this.physics.setInputs(this.keys);
      this.physics.update(dt);
      this.track.update(dt, this.physics.position);
      this.updateParticles(dt);
      this.updateCamera(dt);
      this.updateMinimap();
      this.updateHUD();
      this.updateAudio();
    }

    this.renderer.render(this.scene, this.camera);
  }
}

// Safe game boot that works whether DOMContentLoaded has fired or not
function bootCyberDrive() {
  if (window.currentGame) return;
  try {
    console.log("🚀 Iniciando CyberDrive 3D...");
    window.currentGame = new Game();
  } catch (err) {
    console.error("Erro fatal ao inicializar o jogo:", err);
    var errBox = document.createElement('div');
    errBox.id = 'fatal-error-dialog';
    errBox.style.cssText = 'position:fixed;top:30px;left:50%;transform:translateX(-50%);max-width:90%;width:550px;background:#15050a;border:2px solid #ff0055;box-shadow:0 0 35px rgba(255,0,85,0.7);padding:25px;border-radius:15px;z-index:999999;font-family:sans-serif;color:#ffffff;';
    errBox.innerHTML = '<h2 style="color:#ff0055;margin-bottom:10px;">⚠️ Erro ao Inicializar o Jogo</h2><p style="color:#ddd;font-size:14px;line-height:1.5;">Ocorreu um erro ao carregar o WebGL ou Three.js:</p><pre style="background:rgba(0,0,0,0.6);padding:10px;border-radius:8px;font-size:12px;color:#ff88aa;overflow-x:auto;margin:10px 0;">' + err.message + '\n' + (err.stack || '') + '</pre><button onclick="location.reload()" style="background:#ff0055;color:#fff;border:none;padding:10px 20px;border-radius:8px;font-weight:bold;cursor:pointer;">Tentar Novamente</button>';
    document.body.appendChild(errBox);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootCyberDrive);
} else {
  // DOM is already parsed! Start immediately
  bootCyberDrive();
}
