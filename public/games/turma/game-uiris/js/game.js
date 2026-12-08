/**
 * Main Game Controller for 3D Horse Game
 * Manages Three.js rendering, lighting, camera, input, physics, mini-map & HUD
 */

class HorseGame {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.clock = new THREE.Clock();

    // Game stats
    this.score = 0;
    this.carrotsCollected = 0;
    this.totalCarrots = 12;
    this.applesCollected = 0;
    this.hurdlesCleared = 0;
    this.totalHurdles = 8;
    this.raceTimer = 0;
    this.raceActive = false;

    // Camera modes: 0 = Chase 3rd-Person, 1 = Rider 1st-Person, 2 = Cinematic
    this.cameraMode = 0;
    this.cameraOffset = new THREE.Vector3(0, 3.8, -7.5);
    this.cameraTarget = new THREE.Vector3();

    // Input state
    this.input = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      sprint: false,
      slow: false
    };
    window.gameInput = this.input;

    // Mini-map canvas
    this.minimapCanvas = document.getElementById('minimap');
    this.minimapCtx = this.minimapCanvas ? this.minimapCanvas.getContext('2d') : null;

    // Initialize systems
    this.initThree();
    this.initSkyAndLighting();
    this.initSystems();
    this.initInput();
    this.initUI();

    // Global callbacks for collectibles
    window.onCarrotCollected = () => this.handleCarrotCollected();
    window.onAppleCollected = () => this.handleAppleCollected();
    window.onHurdleCleared = (num) => this.handleHurdleCleared(num);
    window.onHurdleKnocked = (num) => this.handleHurdleKnocked(num);

    // Start loop
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);

    // Window resize handler
    window.addEventListener('resize', () => this.onWindowResize());
  }

  // --- Initialize Three.js WebGL Renderer & Scene ---
  initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xa7d8ff); // Sky blue
    this.scene.fog = new THREE.FogExp2(0xa7d8ff, 0.0038);

    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(0, 5, -10);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputEncoding = THREE.sRGBEncoding;

    this.container.appendChild(this.renderer.domElement);
  }

  // --- Lighting & Dynamic Clouds ---
  initSkyAndLighting() {
    // 1. Ambient & Hemisphere Light
    const hemiLight = new THREE.HemisphereLight(0xdbeeff, 0x5a9e32, 0.65);
    this.scene.add(hemiLight);

    const ambientLight = new THREE.AmbientLight(0xfff5e6, 0.35);
    this.scene.add(ambientLight);

    // 2. Sunlight (Directional with shadows)
    this.sunLight = new THREE.DirectionalLight(0xfff7e6, 1.25);
    this.sunLight.position.set(60, 100, 50);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 280;

    const d = 60;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0004;

    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // 3. Fluffy Low-Poly Clouds in Sky
    this.clouds = new THREE.Group();
    const cloudMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.88,
      flatShading: true
    });

    for (let c = 0; c < 22; c++) {
      const cloud = new THREE.Group();
      const parts = 3 + Math.floor(Math.random() * 4);
      for (let p = 0; p < parts; p++) {
        const sphere = new THREE.Mesh(
          new THREE.DodecahedronGeometry(8 + Math.random() * 6, 1),
          cloudMat
        );
        sphere.position.set((p - parts / 2) * 9, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 6);
        cloud.add(sphere);
      }
      cloud.position.set(
        (Math.random() - 0.5) * 500,
        65 + Math.random() * 25,
        (Math.random() - 0.5) * 500
      );
      this.clouds.add(cloud);
    }
    this.scene.add(this.clouds);
  }

  // --- Subsystems ---
  initSystems() {
    this.particles = new ParticleSystem(this.scene);
    this.world = new GameWorld(this.scene);
    this.horse = new Horse(this.scene);

    // Position horse in central arena
    const startY = this.world.getTerrainHeight(0, 0);
    this.horse.mesh.position.set(0, startY, 0);
    this.horse.heading = 0;
  }

  // --- Controls & Key Listeners ---
  initInput() {
    const onKey = (code, isDown) => {
      // Audio unlock on user gesture
      if (window.horseAudio) {
        window.horseAudio.ensureContext();
      }

      switch (code) {
        case 'KeyW':
        case 'ArrowUp':
          this.input.forward = isDown;
          break;
        case 'KeyS':
        case 'ArrowDown':
          this.input.backward = isDown;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          this.input.left = isDown;
          break;
        case 'KeyD':
        case 'ArrowRight':
          this.input.right = isDown;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          this.input.sprint = isDown;
          break;
        case 'Space':
          if (isDown) {
            if (this.horse.speed > 0.5) {
              this.horse.jump();
            } else {
              this.horse.rearUp();
            }
          }
          break;
        case 'KeyE':
          if (isDown) this.horse.rearUp();
          break;
        case 'KeyH':
          if (isDown) this.horse.neigh();
          break;
        case 'KeyF':
          if (isDown && this.world && this.world.currentNearbyStall) {
            this.mountStallHorse(this.world.currentNearbyStall);
          }
          break;
        case 'KeyC':
          if (isDown) this.toggleCameraMode();
          break;
        case 'KeyR':
          if (isDown) this.resetHorsePosition();
          break;
        case 'KeyM':
          if (isDown) this.toggleAudio();
          break;
      }
    };

    window.addEventListener('keydown', (e) => {
      // Don't intercept function keys or reload
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      onKey(e.code, true);
    });

    window.addEventListener('keyup', (e) => {
      onKey(e.code, false);
    });

    // Touch device support check
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      const touchBox = document.getElementById('touch-controls');
      if (touchBox) touchBox.style.display = 'flex';
      this.bindTouchControls();
    }
  }

  bindTouchControls() {
    const bindBtn = (id, key, isAction = false) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (window.horseAudio) window.horseAudio.ensureContext();
        if (isAction) {
          if (key === 'jump') this.horse.jump();
          if (key === 'neigh') this.horse.neigh();
        } else {
          this.input[key] = true;
        }
      });
      el.addEventListener('touchend', (e) => {
        e.preventDefault();
        if (!isAction) this.input[key] = false;
      });
    };

    bindBtn('touch-up', 'forward');
    bindBtn('touch-down', 'backward');
    bindBtn('touch-left', 'left');
    bindBtn('touch-right', 'right');
    bindBtn('touch-sprint', 'sprint');
    bindBtn('touch-jump', 'jump', true);
    bindBtn('touch-neigh', 'neigh', true);
  }

  // --- UI Interactivity ---
  initUI() {
    // HUD Button binds
    const btnCoat = document.getElementById('btn-coat-modal');
    const modalCoat = document.getElementById('coat-modal');
    const btnCloseCoat = document.getElementById('close-coat-modal');

    if (btnCoat && modalCoat) {
      btnCoat.addEventListener('click', () => modalCoat.classList.add('active'));
    }
    if (btnCloseCoat && modalCoat) {
      btnCloseCoat.addEventListener('click', () => modalCoat.classList.remove('active'));
    }

    // Coat selection cards
    const coatCards = document.querySelectorAll('.coat-card');
    coatCards.forEach(card => {
      card.addEventListener('click', () => {
        coatCards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        const coatKey = card.dataset.coat;
        this.horse.setCoat(coatKey);
        this.showToast(`Pelagem trocada: ${HORSE_COATS[coatKey].name}`);
      });
    });

    // Camera toggle button
    const btnCam = document.getElementById('btn-camera-toggle');
    if (btnCam) {
      btnCam.addEventListener('click', () => this.toggleCameraMode());
    }

    // Audio mute button
    const btnAudio = document.getElementById('btn-sound-toggle');
    if (btnAudio) {
      btnAudio.addEventListener('click', () => this.toggleAudio());
    }

    // Reset button
    const btnReset = document.getElementById('btn-reset');
    if (btnReset) {
      btnReset.addEventListener('click', () => this.resetHorsePosition());
    }

    // Stall mount prompt click listener (touch / mouse friendly)
    const stallPrompt = document.getElementById('stall-prompt');
    if (stallPrompt) {
      stallPrompt.addEventListener('click', () => {
        if (this.world && this.world.currentNearbyStall) {
          this.mountStallHorse(this.world.currentNearbyStall);
        }
      });
    }
  }

  toggleAudio() {
    if (window.horseAudio) {
      window.horseAudio.ensureContext();
      const muted = window.horseAudio.toggleMute();
      const icon = document.getElementById('sound-icon');
      if (icon) icon.textContent = muted ? '🔇' : '🔊';
      this.showToast(muted ? 'Som Desativado' : 'Som Ativado');
    }
  }

  toggleCameraMode() {
    this.cameraMode = (this.cameraMode + 1) % 3;
    const names = ['3ª Pessoa (Atrás)', '1ª Pessoa (Cavaleiro)', 'Cinemática (Visão Ampla)'];
    this.showToast(`Câmera: ${names[this.cameraMode]}`);
  }

  resetHorsePosition() {
    const y = this.world.getTerrainHeight(0, 0);
    this.horse.mesh.position.set(0, y, 0);
    this.horse.speed = 0;
    this.horse.heading = 0;
    this.showToast('Cavalo reposicionado na arena!');
  }

  // --- Collectible & Hurdle Handlers ---
  handleCarrotCollected() {
    this.score += 100;
    this.carrotsCollected++;
    this.horse.stamina = this.horse.maxStamina; // Full vigor refill!
    this.showToast(`🥕 Cenoura Dourada! (+100 pts & Vigor Máximo)`);
    this.updateHUDStats();
  }

  handleAppleCollected() {
    this.score += 50;
    this.applesCollected++;
    this.horse.stamina = Math.min(this.horse.maxStamina, this.horse.stamina + 35);
    this.showToast(`🍎 Maçã Suculenta! (+50 pts)`);
    this.updateHUDStats();
  }

  handleHurdleCleared(num) {
    this.score += 150;
    this.hurdlesCleared++;
    if (!this.raceActive) {
      this.raceActive = true;
      this.raceTimer = 0;
    }
    this.showToast(`🏆 Salto Limpo! Obstáculo #${num} Vencido (+150 pts)`);
    this.updateHUDStats();

    if (this.hurdlesCleared >= this.totalHurdles) {
      this.showToast(`🎉 PARABÉNS! Circuito Completo em ${this.raceTimer.toFixed(1)}s!`, 5000);
      this.score += 1000;
    }
  }

  handleHurdleKnocked(num) {
    this.score = Math.max(0, this.score - 30);
    this.showToast(`⚠️ Barra derrubada no Obstáculo #${num}! Salte com mais altura!`);
    this.updateHUDStats();
  }

  // --- Mount Horse from Stall ---
  mountStallHorse(stall) {
    if (!stall || !stall.data) return;
    const d = stall.data;

    // Apply coat preset & custom horse colors
    this.horse.setCoat(d.coatKey);
    this.horse.materials.body.color.setHex(d.body);
    this.horse.materials.belly.color.setHex(d.body);
    this.horse.materials.muzzle.color.setHex(d.muzzle);
    this.horse.materials.mane.color.setHex(d.mane);
    this.horse.materials.tail.color.setHex(d.mane);

    // Audio & particles feedback
    if (window.horseAudio) {
      window.horseAudio.playNeigh();
    }
    if (this.particles) {
      this.particles.spawnSparkleBurst(
        this.horse.mesh.position.clone().add(new THREE.Vector3(0, 1.6, 0)),
        0xffd700,
        35
      );
    }

    this.showToast(`🐎 Você montou em ${d.name}! (${d.desc})`, 4000);
  }

  showToast(message, duration = 2800) {
    const toast = document.getElementById('hud-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, duration);
  }

  updateHUDStats() {
    const elScore = document.getElementById('hud-score');
    if (elScore) elScore.textContent = this.score;

    const elCarrots = document.getElementById('hud-carrots');
    if (elCarrots) elCarrots.textContent = `${this.carrotsCollected}/${this.totalCarrots}`;

    const elHurdles = document.getElementById('hud-hurdles');
    if (elHurdles) elHurdles.textContent = `${this.hurdlesCleared}/${this.totalHurdles}`;
  }

  // --- Dynamic Follow Camera ---
  updateCamera(dt) {
    const horsePos = this.horse.mesh.position;
    const heading = this.horse.heading;

    // Manage rider head visibility in 1st person cockpit view
    if (this.cameraMode === 1) {
      this.horse.setRiderHeadVisible(false);
    } else {
      this.horse.setRiderHeadVisible(true);
    }

    if (this.cameraMode === 0) {
      // --- 3rd-Person Chase Camera ---
      // Dynamically pull back slightly at high speed for sense of rush
      const speedRatio = Math.max(0, this.horse.speed) / this.horse.maxSpeed;
      const targetDist = 7.2 + speedRatio * 3.6;
      const targetHeight = 3.5 + speedRatio * 0.8;

      const idealOffset = new THREE.Vector3(
        -Math.sin(heading) * targetDist,
        targetHeight,
        -Math.cos(heading) * targetDist
      );

      const idealPos = horsePos.clone().add(idealOffset);

      // Prevent camera from dipping beneath terrain hills!
      const minCamY = this.world.getTerrainHeight(idealPos.x, idealPos.z) + 1.3;
      if (idealPos.y < minCamY) {
        idealPos.y = minCamY;
      }

      // Smooth camera lerp
      this.camera.position.lerp(idealPos, 0.12);

      // Look at rider chest & horse withers
      const lookTarget = horsePos.clone().add(new THREE.Vector3(0, 1.8, 0));
      this.cameraTarget.lerp(lookTarget, 0.18);
      this.camera.lookAt(this.cameraTarget);

    } else if (this.cameraMode === 1) {
      // --- 1st-Person Rider View (Cockpit) ---
      // Positioned exactly at rider eye level above saddle
      const eyePos = horsePos.clone().add(new THREE.Vector3(
        Math.sin(heading) * 0.25,
        2.45,
        Math.cos(heading) * 0.25
      ));
      this.camera.position.copy(eyePos);

      const lookAhead = horsePos.clone().add(new THREE.Vector3(
        Math.sin(heading) * 20,
        2.1,
        Math.cos(heading) * 20
      ));
      this.camera.lookAt(lookAhead);

    } else if (this.cameraMode === 2) {
      // --- Cinematic Wide View ---
      const orbitDist = 14.0;
      const idealPos = horsePos.clone().add(new THREE.Vector3(
        -Math.sin(heading + 0.6) * orbitDist,
        4.8,
        -Math.cos(heading + 0.6) * orbitDist
      ));
      const minCamY = this.world.getTerrainHeight(idealPos.x, idealPos.z) + 1.5;
      if (idealPos.y < minCamY) idealPos.y = minCamY;

      this.camera.position.lerp(idealPos, 0.08);
      this.camera.lookAt(horsePos.clone().add(new THREE.Vector3(0, 1.8, 0)));
    }
  }

  // --- Real-time Mini-Map Rendering ---
  updateMiniMap() {
    if (!this.minimapCtx) return;
    const ctx = this.minimapCtx;
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;

    ctx.clearRect(0, 0, w, h);

    // Coordinate mapping: map +/- 220 world units to canvas
    const worldRadius = 220;
    const toMapX = (wx) => ((wx / (worldRadius * 2)) + 0.5) * w;
    const toMapY = (wz) => ((wz / (worldRadius * 2)) + 0.5) * h;

    // 1. Draw River Curve
    ctx.strokeStyle = '#29b6f6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let wz = -worldRadius; wz <= worldRadius; wz += 20) {
      const rx = 75 + Math.sin(wz * 0.02) * 22;
      const mx = toMapX(rx);
      const my = toMapY(wz);
      if (wz === -worldRadius) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    }
    ctx.stroke();

    // 2. Draw Center Arena Circle
    ctx.strokeStyle = '#d4be8c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(toMapX(0), toMapY(0), (28 / (worldRadius * 2)) * w, 0, Math.PI * 2);
    ctx.stroke();

    // 3. Draw 20-Stall Equestrian Stables (Haras das 20 Baias)
    ctx.fillStyle = '#5d4037';
    const bmx = toMapX(-46);
    const bmy = toMapY(0);
    const bmw = (17 / (worldRadius * 2)) * w;
    const bmh = (43 / (worldRadius * 2)) * h;
    ctx.fillRect(bmx - bmw / 2, bmy - bmh / 2, bmw, bmh);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bmx - bmw / 2, bmy - bmh / 2, bmw, bmh);

    // 4. Draw Uncollected Carrots (Orange dots)
    ctx.fillStyle = '#ff9800';
    this.world.carrots.forEach(c => {
      if (!c.collected) {
        ctx.beginPath();
        ctx.arc(toMapX(c.group.position.x), toMapY(c.group.position.z), 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 4. Draw Hurdles (Blue squares)
    this.world.hurdles.forEach(h => {
      ctx.fillStyle = h.cleared ? '#00e676' : '#e53935';
      ctx.fillRect(toMapX(h.pos.x) - 2, toMapY(h.pos.z) - 2, 4, 4);
    });

    // 5. Draw Player Horse as Directional Arrow
    const px = toMapX(this.horse.mesh.position.x);
    const py = toMapY(this.horse.mesh.position.z);
    const head = this.horse.heading;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-head + Math.PI); // Orient with heading
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4, 5);
    ctx.lineTo(-4, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // --- HUD Gauge & Gait Updating ---
  updateHUD() {
    // Speed Bar
    const speedRatio = Math.max(0, Math.abs(this.horse.speed)) / this.horse.maxSpeed;
    const speedBar = document.getElementById('speed-bar');
    if (speedBar) speedBar.style.width = `${Math.round(speedRatio * 100)}%`;

    // Gait Text
    const gaitVal = document.getElementById('gait-name');
    if (gaitVal) {
      const stateMap = {
        'IDLE': 'Parado',
        'WALK': 'Passo (Andar)',
        'TROT': 'Trote Suave',
        'GALLOP': speedRatio > 0.85 ? 'Disparada!' : 'Galope',
        'JUMP': 'Em Voo (Salto!)',
        'REAR': 'Empinado!'
      };
      gaitVal.textContent = stateMap[this.horse.state] || this.horse.state;
      gaitVal.style.color = (this.horse.state === 'GALLOP' && speedRatio > 0.85) ? '#ff5252' : '#58d68d';
    }

    // Stamina Bar
    const staminaRatio = this.horse.stamina / this.horse.maxStamina;
    const staminaBar = document.getElementById('stamina-bar');
    if (staminaBar) {
      staminaBar.style.width = `${Math.round(staminaRatio * 100)}%`;
      staminaBar.style.background = staminaRatio < 0.25 ? '#e74c3c' : (staminaRatio < 0.6 ? '#f39c12' : '#2ecc71');
    }

    // Race Timer
    if (this.raceActive && this.hurdlesCleared < this.totalHurdles) {
      const elTimer = document.getElementById('hud-timer');
      if (elTimer) elTimer.textContent = `${this.raceTimer.toFixed(1)}s`;
    }

    // Nearby Stall Mount Prompt (Haras das 20 Baias)
    const stallPrompt = document.getElementById('stall-prompt');
    if (stallPrompt) {
      if (this.world && this.world.currentNearbyStall) {
        const s = this.world.currentNearbyStall.data;
        stallPrompt.style.display = 'flex';
        stallPrompt.innerHTML = `<span>🐎</span><div><strong>Baia #${s.id}: ${s.name}</strong> (${s.desc})<br><span style="font-size: 11px; color: #ffd700;">Aperte [F] ou clique para Montar</span></div>`;
      } else {
        stallPrompt.style.display = 'none';
      }
    }
  }

  // --- Main Animation Frame Loop ---
  animate() {
    requestAnimationFrame(this.animate);

    const dt = Math.min(this.clock.getDelta(), 0.1);

    if (this.raceActive && this.hurdlesCleared < this.totalHurdles) {
      this.raceTimer += dt;
    }

    // 1. Update Horse
    this.horse.update(
      dt,
      this.input,
      (x, z) => this.world.getTerrainHeight(x, z),
      this.particles
    );

    // 2. Keep Sunlight Centered on Horse for Crisp Shadows
    this.sunLight.position.set(
      this.horse.mesh.position.x + 60,
      100,
      this.horse.mesh.position.z + 50
    );
    this.sunLight.target.position.copy(this.horse.mesh.position);

    // 3. Drift Sky Clouds
    if (this.clouds) {
      this.clouds.children.forEach(c => {
        c.position.x += dt * 1.5;
        if (c.position.x > 260) c.position.x = -260;
      });
    }

    // 4. Update World Props & Collectibles
    this.world.update(dt, this.horse.mesh.position, this.particles);

    // 5. Update Particles
    this.particles.update(dt, this.horse.mesh.position);

    // 6. Camera Follow
    this.updateCamera(dt);

    // 7. HUD & Radar
    this.updateHUD();
    this.updateMiniMap();

    // 8. Render Frame
    this.renderer.render(this.scene, this.camera);
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}

// Bootstrap once window DOM loads
window.addEventListener('DOMContentLoaded', () => {
  window.horseGame = new HorseGame();
});

