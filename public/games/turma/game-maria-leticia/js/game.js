// Main Game Engine & Controller for Minecraft Three.js
class Game {
  constructor() {
    this.container = document.getElementById('canvas-container');

    // 1. Three.js Core Setup
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.clock = new THREE.Clock();

    // 2. Audio & Particles
    this.soundManager = window.soundManager;
    this.particleSystem = new window.ParticleSystem(this.scene);

    // 3. Voxel World
    this.world = new window.VoxelWorld(this.scene, this.soundManager, this.particleSystem);

    // 4. Player
    this.player = new window.Player(this.camera, this.renderer.domElement, this.world, this.soundManager);
    this.scene.add(this.camera);

    // 5. Lighting & Sky
    this.setupLighting();
    this.setupSkyAndClouds();

    // 6. Mining State
    this.isMouseDown = false;
    this.mouseButton = -1;
    this.mineProgress = 0;
    this.mineTarget = null;
    this.mineSpeed = 2.5; // Creative instant or fast survival

    // 7. Hotbar items setup (9 slots)
    // Default slots: Grass, Dirt, Stone, Cobble, Wood, Planks, Leaves, Glass, TNT
    this.hotbarSlots = [1, 2, 3, 4, 5, 6, 7, 9, 15];
    this.activeSlotIdx = 0;

    // 8. Day-Night Cycle
    this.dayTime = 0.25; // 0 to 1 (0.25 = noon, 0.75 = midnight)
    this.dayDuration = 180; // 3 minutes per full day
    this.dayCycleEnabled = true;

    // 9. Debug & UI
    this.fps = 60;
    this.frameCount = 0;
    this.fpsTimer = 0;
    this.debugVisible = false;

    // Init systems
    this.initWorld();
    this.initHotbarUI();
    this.initInventoryUI();
    this.initEventListeners();
    this.initSettingsUI();

    // Window Resize
    window.addEventListener('resize', () => this.onResize());

    // Notification welcome
    this.showNotification('Bem-vindo ao Minecraft Three.js! Clique para começar.');

    // Start Game Loop
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  setupLighting() {
    // Ambient light
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    this.scene.add(this.ambientLight);

    // Sun / Directional Light with Shadows
    this.sunLight = new THREE.DirectionalLight(0xfff5e6, 0.9);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 150;
    const d = 35;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    // Hemisphere light for realistic bounce lighting
    this.hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x3d2817, 0.35);
    this.scene.add(this.hemiLight);

    // Atmospheric Fog
    this.fog = new THREE.FogExp2(0x87ceeb, 0.015);
    this.scene.fog = this.fog;
  }

  setupSkyAndClouds() {
    // Sun Visual Mesh
    const sunGeo = new THREE.BoxGeometry(6, 6, 6);
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xfff0aa });
    this.sunMesh = new THREE.Mesh(sunGeo, sunMat);
    this.scene.add(this.sunMesh);

    // Moon Visual Mesh
    const moonGeo = new THREE.BoxGeometry(5, 5, 5);
    const moonMat = new THREE.MeshBasicMaterial({ color: 0xddddff });
    this.moonMesh = new THREE.Mesh(moonGeo, moonMat);
    this.scene.add(this.moonMesh);

    // Starfield for night sky
    const starsGeo = new THREE.BufferGeometry();
    const starCount = 500;
    const starCoords = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      const r = 250;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      starCoords[i] = r * Math.sin(phi) * Math.cos(theta);
      starCoords[i + 1] = Math.abs(r * Math.cos(phi)); // Upper hemisphere
      starCoords[i + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    starsGeo.setAttribute('position', new THREE.BufferAttribute(starCoords, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, transparent: true, opacity: 0 });
    this.stars = new THREE.Points(starsGeo, starMat);
    this.scene.add(this.stars);

    // Clouds Layer (Floating blocky clouds at Y = 28)
    this.clouds = new THREE.Group();
    const cloudMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.65,
    });
    for (let i = 0; i < 28; i++) {
      const w = 8 + Math.floor(Math.random() * 16);
      const d = 8 + Math.floor(Math.random() * 16);
      const cMesh = new THREE.Mesh(new THREE.BoxGeometry(w, 2, d), cloudMat);
      cMesh.position.set(
        (Math.random() - 0.5) * 120,
        28 + (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 120
      );
      this.clouds.add(cMesh);
    }
    this.scene.add(this.clouds);
  }

  initWorld() {
    // Try loading saved world, otherwise generate fresh hills
    if (!this.world.loadSavedWorld()) {
      this.world.generate('hills');
    }

    // Position player safely on the surface
    const spawnX = 0;
    const spawnZ = 0;
    let surfaceY = 20;
    for (let y = 30; y >= 1; y--) {
      if (this.world.getBlock(spawnX, y, spawnZ) !== 0) {
        surfaceY = y + 1;
        break;
      }
    }
    this.player.position.set(spawnX, surfaceY, spawnZ);
  }

  // Populate hotbar icons
  initHotbarUI() {
    const hotbarElem = document.getElementById('hotbar');
    hotbarElem.innerHTML = '';

    for (let i = 0; i < 9; i++) {
      const slot = document.createElement('div');
      slot.className = `hotbar-slot ${i === this.activeSlotIdx ? 'active' : ''}`;
      slot.dataset.index = i;

      const num = document.createElement('span');
      num.className = 'slot-number';
      num.textContent = i + 1;
      slot.appendChild(num);

      const canvas = document.createElement('canvas');
      canvas.className = 'slot-canvas';
      canvas.width = 16;
      canvas.height = 16;
      slot.appendChild(canvas);

      slot.addEventListener('click', () => {
        this.selectHotbarSlot(i);
        this.soundManager.playClick();
      });

      hotbarElem.appendChild(slot);
    }

    this.updateHotbarIcons();
    this.updateItemLabel();
  }

  updateHotbarIcons() {
    const slots = document.querySelectorAll('.hotbar-slot');
    slots.forEach((slot, idx) => {
      const bId = this.hotbarSlots[idx];
      const def = window.textureGenerator.getBlock(bId);
      const canvas = slot.querySelector('.slot-canvas');
      if (canvas && def && def.icon) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, 16, 16);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(def.icon, 0, 0, 16, 16);
      }
    });
  }

  selectHotbarSlot(index) {
    this.activeSlotIdx = (index + 9) % 9;
    const slots = document.querySelectorAll('.hotbar-slot');
    slots.forEach((s, idx) => {
      s.classList.toggle('active', idx === this.activeSlotIdx);
    });

    const activeBlockId = this.hotbarSlots[this.activeSlotIdx];
    this.player.updateHeldBlock(activeBlockId);
    this.updateItemLabel();
  }

  updateItemLabel() {
    const activeBlockId = this.hotbarSlots[this.activeSlotIdx];
    const def = window.textureGenerator.getBlock(activeBlockId);
    const label = document.getElementById('item-label');
    if (label && def) {
      label.textContent = def.name;
    }
  }

  // Populate Inventory screen palette
  initInventoryUI() {
    const invGrid = document.getElementById('inventory-grid');
    if (!invGrid) return;
    invGrid.innerHTML = '';

    const defs = window.textureGenerator.blockDefinitions;
    Object.values(defs).forEach((def) => {
      const slot = document.createElement('div');
      slot.className = 'inventory-slot';
      slot.title = `Clique para colocar na mão: ${def.name}`;

      const canvas = document.createElement('canvas');
      canvas.width = 16;
      canvas.height = 16;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(def.icon, 0, 0, 16, 16);

      const name = document.createElement('span');
      name.className = 'inventory-slot-name';
      name.textContent = def.name.split(' ')[0];

      slot.appendChild(canvas);
      slot.appendChild(name);

      slot.addEventListener('click', () => {
        this.hotbarSlots[this.activeSlotIdx] = def.id;
        this.updateHotbarIcons();
        this.selectHotbarSlot(this.activeSlotIdx);
        this.soundManager.playClick();
        this.showNotification(`Item selecionado: ${def.name}`);
        this.toggleInventory(false);
        this.renderer.domElement.requestPointerLock();
      });

      invGrid.appendChild(slot);
    });
  }

  toggleInventory(forceState = null) {
    const invModal = document.getElementById('inventory-modal');
    const isHidden = invModal.classList.contains('hidden');
    const newState = forceState !== null ? forceState : isHidden;

    if (newState) {
      document.exitPointerLock();
      invModal.classList.remove('hidden');
    } else {
      invModal.classList.add('hidden');
    }
  }

  // Event handlers
  initEventListeners() {
    // Canvas Click / Pointer Lock Request
    const startModal = document.getElementById('start-modal');
    const startBtn = document.getElementById('start-btn');
    const resumeBtn = document.getElementById('resume-btn');

    const requestLock = () => {
      this.renderer.domElement.requestPointerLock();
    };

    if (startBtn) startBtn.addEventListener('click', requestLock);
    if (resumeBtn) resumeBtn.addEventListener('click', requestLock);

    // Mouse Down (Mining & Placing)
    window.addEventListener('mousedown', (e) => {
      if (!this.player.isLocked) return;

      this.isMouseDown = true;
      this.mouseButton = e.button;

      const origin = this.camera.position.clone();
      const dir = this.player.getLookDirection();
      const ray = this.world.raycast(origin, dir, 5.5);

      if (e.button === 0) {
        // Left Click: Mine / Attack block
        this.player.triggerSwing();
        if (ray.hit) {
          this.mineTarget = ray.point.clone();
          this.mineProgress = 0;
          // Creative mode: Instant break
          this.world.breakBlock(ray.point.x, ray.point.y, ray.point.z);
        }
      } else if (e.button === 2) {
        // Right Click: Place block or interact
        e.preventDefault();
        this.player.triggerSwing();

        if (ray.hit) {
          // If clicking TNT, prime it!
          if (ray.blockId === 15) {
            this.world.primeTNT(ray.point.x, ray.point.y, ray.point.z);
            return;
          }

          // Otherwise place currently selected block against surface
          const placePos = ray.point.clone().add(ray.normal);

          // Prevent placing block inside player's own bounding box
          const pMinX = Math.floor(this.player.position.x - this.player.width / 2);
          const pMaxX = Math.floor(this.player.position.x + this.player.width / 2);
          const pMinY = Math.floor(this.player.position.y);
          const pMaxY = Math.floor(this.player.position.y + this.player.height);
          const pMinZ = Math.floor(this.player.position.z - this.player.width / 2);
          const pMaxZ = Math.floor(this.player.position.z + this.player.width / 2);

          const insidePlayer =
            placePos.x >= pMinX && placePos.x <= pMaxX &&
            placePos.y >= pMinY && placePos.y <= pMaxY &&
            placePos.z >= pMinZ && placePos.z <= pMaxZ;

          if (!insidePlayer) {
            const activeId = this.hotbarSlots[this.activeSlotIdx];
            this.world.placeBlock(placePos.x, placePos.y, placePos.z, activeId);
          }
        }
      } else if (e.button === 1) {
        // Middle Click: Pick Block
        e.preventDefault();
        if (ray.hit) {
          this.hotbarSlots[this.activeSlotIdx] = ray.blockId;
          this.updateHotbarIcons();
          this.selectHotbarSlot(this.activeSlotIdx);
          this.soundManager.playClick();
        }
      }
    });

    window.addEventListener('mouseup', () => {
      this.isMouseDown = false;
      this.mouseButton = -1;
      this.mineProgress = 0;
      this.world.setBreakProgress(0);
    });

    // Disable default context menu
    window.addEventListener('contextmenu', (e) => e.preventDefault());

    // Scroll Wheel: Change hotbar selection
    window.addEventListener('wheel', (e) => {
      if (!this.player.isLocked) return;
      if (e.deltaY > 0) {
        this.selectHotbarSlot(this.activeSlotIdx + 1);
      } else {
        this.selectHotbarSlot(this.activeSlotIdx - 1);
      }
    });

    // Keyboard Hotkeys
    window.addEventListener('keydown', (e) => {
      // 1-9 Number keys
      if (e.code >= 'Digit1' && e.code <= 'Digit9') {
        const slotIdx = parseInt(e.code.replace('Digit', '')) - 1;
        this.selectHotbarSlot(slotIdx);
        this.soundManager.playClick();
      }

      // 'E' for Inventory
      if (e.code === 'KeyE') {
        const invModal = document.getElementById('inventory-modal');
        const isHidden = invModal.classList.contains('hidden');
        this.toggleInventory(isHidden);
        this.soundManager.playClick();
      }

      // 'F3' for Debug Screen
      if (e.code === 'F3') {
        e.preventDefault();
        this.debugVisible = !this.debugVisible;
        const f3 = document.getElementById('f3-screen');
        if (f3) f3.style.display = this.debugVisible ? 'block' : 'none';
      }

      // 'R' to Teleport to surface spawn
      if (e.code === 'KeyR' && this.player.isLocked) {
        this.player.position.set(0, 24, 0);
        this.player.velocity.set(0, 0, 0);
        this.showNotification('Teleportado para o ponto inicial!');
      }
    });
  }

  // Settings & Menu Controls
  initSettingsUI() {
    const volSlider = document.getElementById('volume-slider');
    if (volSlider) {
      volSlider.addEventListener('input', (e) => {
        this.soundManager.setVolume(parseFloat(e.target.value));
      });
    }

    const musicSlider = document.getElementById('music-slider');
    if (musicSlider) {
      musicSlider.addEventListener('input', (e) => {
        this.soundManager.setMusicVolume(parseFloat(e.target.value));
      });
    }

    const dayCycleSelect = document.getElementById('time-select');
    if (dayCycleSelect) {
      dayCycleSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        if (val === 'cycle') {
          this.dayCycleEnabled = true;
        } else {
          this.dayCycleEnabled = false;
          if (val === 'day') this.dayTime = 0.25;
          if (val === 'sunset') this.dayTime = 0.5;
          if (val === 'night') this.dayTime = 0.75;
          this.updateDayNight(0);
        }
      });
    }

    // World presets buttons
    const genHillsBtn = document.getElementById('gen-hills-btn');
    if (genHillsBtn) genHillsBtn.addEventListener('click', () => {
      this.world.generate('hills');
      this.showNotification('Novo mundo gerado: Colinas!');
      this.renderer.domElement.requestPointerLock();
    });

    const genFlatBtn = document.getElementById('gen-flat-btn');
    if (genFlatBtn) genFlatBtn.addEventListener('click', () => {
      this.world.generate('flat');
      this.showNotification('Novo mundo gerado: Mundo Plano!');
      this.renderer.domElement.requestPointerLock();
    });

    const genMountainsBtn = document.getElementById('gen-mountains-btn');
    if (genMountainsBtn) genMountainsBtn.addEventListener('click', () => {
      this.world.generate('mountains');
      this.showNotification('Novo mundo gerado: Montanhas!');
      this.renderer.domElement.requestPointerLock();
    });

    const resetWorldBtn = document.getElementById('reset-world-btn');
    if (resetWorldBtn) resetWorldBtn.addEventListener('click', () => {
      if (confirm('Tem certeza de que deseja resetar e limpar o mundo?')) {
        this.world.clearSavedWorld();
        this.showNotification('Mundo resetado com sucesso!');
        this.renderer.domElement.requestPointerLock();
      }
    });

    const closeInvBtn = document.getElementById('close-inventory-btn');
    if (closeInvBtn) closeInvBtn.addEventListener('click', () => {
      this.toggleInventory(false);
      this.renderer.domElement.requestPointerLock();
    });
  }

  showNotification(msg) {
    const notif = document.getElementById('notification');
    if (!notif) return;
    notif.textContent = msg;
    notif.classList.add('show');
    clearTimeout(this.notifTimeout);
    this.notifTimeout = setTimeout(() => {
      notif.classList.remove('show');
    }, 2800);
  }

  // Update Day-Night visual cycle, Sun/Moon position, fog, and light colors
  updateDayNight(delta) {
    if (this.dayCycleEnabled) {
      this.dayTime = (this.dayTime + delta / this.dayDuration) % 1;
    }

    // Angle in radians (0 to 2*PI)
    const angle = this.dayTime * Math.PI * 2;
    const sunDist = 120;

    // Orbit coordinates
    const sunX = Math.cos(angle) * sunDist;
    const sunY = Math.sin(angle) * sunDist;

    // Position sun and moon
    this.sunLight.position.set(sunX, sunY, 40);
    this.sunMesh.position.set(sunX, sunY, 40);

    this.moonMesh.position.set(-sunX, -sunY, -40);

    // Day/Night colors interpolation
    const isDay = sunY > 0;
    const dayRatio = Math.max(0, Math.min(1, (sunY + 20) / 40));

    // Colors: Daylight Sky (#87CEEB) to Night Sky (#050b14)
    const daySky = new THREE.Color(0x87ceeb);
    const sunsetSky = new THREE.Color(0xec5d39);
    const nightSky = new THREE.Color(0x060913);

    let skyColor = new THREE.Color();
    if (dayRatio > 0.5) {
      skyColor.lerpColors(sunsetSky, daySky, (dayRatio - 0.5) * 2);
    } else {
      skyColor.lerpColors(nightSky, sunsetSky, dayRatio * 2);
    }

    this.scene.background = skyColor;
    this.fog.color.copy(skyColor);

    // Light intensities
    this.sunLight.intensity = Math.max(0.1, dayRatio * 1.1);
    this.ambientLight.intensity = Math.max(0.2, dayRatio * 0.55);

    // Stars opacity during night
    if (this.stars) {
      this.stars.material.opacity = Math.max(0, 1 - dayRatio * 1.5);
    }
  }

  // Update F3 debug panel text
  updateDebugScreen() {
    if (!this.debugVisible) return;
    const f3 = document.getElementById('f3-screen');
    if (!f3) return;

    const p = this.player.position;
    const dir = this.player.getLookDirection();
    let facing = 'Norte (-Z)';
    if (Math.abs(dir.x) > Math.abs(dir.z)) {
      facing = dir.x > 0 ? 'Leste (+X)' : 'Oeste (-X)';
    } else {
      facing = dir.z > 0 ? 'Sul (+Z)' : 'Norte (-Z)';
    }

    f3.innerHTML = `
      <strong>MINECRAFT THREE.JS r128</strong><br>
      FPS: ${this.fps}<br>
      XYZ: ${p.x.toFixed(2)} / ${p.y.toFixed(2)} / ${p.z.toFixed(2)}<br>
      Bloco: ${Math.floor(p.x)} / ${Math.floor(p.y)} / ${Math.floor(p.z)}<br>
      Direção: ${facing}<br>
      Blocos Carregados: ${this.world.voxels.size}<br>
      Hora do Dia: ${(this.dayTime * 24).toFixed(1)}h<br>
      No Chão: ${this.player.isGrounded ? 'SIM' : 'NÃO'}<br>
      Voando: ${this.player.isFlying ? 'SIM' : 'NÃO'}<br>
    `;
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  // Main Render & Physics Loop
  animate() {
    requestAnimationFrame(this.animate);

    const delta = this.clock.getDelta();

    // FPS Counter
    this.frameCount++;
    this.fpsTimer += delta;
    if (this.fpsTimer >= 0.5) {
      this.fps = Math.round(this.frameCount / this.fpsTimer);
      this.frameCount = 0;
      this.fpsTimer = 0;
      this.updateDebugScreen();
    }

    // Update Player & Physics
    this.player.update(delta);

    // Update Voxel World (primed TNT animations)
    this.world.update(delta);

    // Update Particle System
    this.particleSystem.update(delta);

    // Drift Clouds slowly
    if (this.clouds) {
      this.clouds.position.x = (this.clouds.position.x + delta * 0.8) % 120;
    }

    // Day/Night Cycle
    this.updateDayNight(delta);

    // Target Block Raycasting & Outline Highlight
    const origin = this.camera.position.clone();
    const dir = this.player.getLookDirection();
    const ray = this.world.raycast(origin, dir, 5.5);
    this.world.updateHighlight(ray);

    // Render Scene
    this.renderer.render(this.scene, this.camera);
  }
}

// Start game when DOM is loaded
window.addEventListener('DOMContentLoaded', () => {
  window.game = new Game();
});
