(function () {
  if (typeof THREE === 'undefined') {
    alert('Não foi possível carregar Three.js. Verifique sua conexão com a internet e recarregue a página.');
    return;
  }

  const PG2 = window.PG2;
  const save = PG2.loadSave();

  // --- THREE.JS SETUP ---
  const container = document.getElementById('game-container');
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 680);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputEncoding = THREE.sRGBEncoding;
  container.appendChild(renderer.domElement);

  const world = new PG2.World(scene, renderer);
  const audio = new PG2.AudioEngine();

  let currentBikeSpec = PG2.getBikeById(save.selectedBike);
  let currentExhaust = PG2.getExhaustById(save.exhaustId);
  let physics = new PG2.BikePhysics(currentBikeSpec, currentExhaust, save.gearbox);
  let bikeModel = null;

  // Game states: 'menu', 'garage', 'playing', 'paused', 'crashed'
  let gameState = 'menu';
  let previewBikeId = save.selectedBike;
  let cameraMode = 0; // 0: Chase, 1: Helmet FPV, 2: Side Grau
  const CAMERA_NAMES = ['3ª PESSOA', 'CAPACETE', 'LATERAL'];

  // Orbit camera for Menu / Garage
  let orbitAngle = 0.72;
  let orbitPitch = 0.24;
  let orbitDist = 3.35;
  let isDragging = false;
  let lastMouseX = 0;
  let lastMouseY = 0;
  let garageRevHeld = false;
  let garageRpm = 1400;

  // Smooth camera vectors
  const camPos = new THREE.Vector3(0, 2.2, 5);
  const camLook = new THREE.Vector3(0, 1, -5);
  const tmpVec = new THREE.Vector3();
  const tmpVec2 = new THREE.Vector3();

  // Input state
  const input = {
    throttle: false,
    rbrake: false,
    fbrake: false,
    clutch: false,
    left: false,
    right: false,
    rev: false,
    hand: false,
    stand: false
  };

  // --- DOM REFERENCES ---
  const els = {
    menuOverlay: document.getElementById('menu-overlay'),
    garageOverlay: document.getElementById('garage-overlay'),
    crashOverlay: document.getElementById('crash-overlay'),
    pauseOverlay: document.getElementById('pause-overlay'),
    hud: document.getElementById('hud'),
    scrapeGlow: document.getElementById('scrape-glow'),
    crashFlash: document.getElementById('crash-flash'),

    menuMoney: document.getElementById('menu-money'),
    menuBikeClass: document.getElementById('menu-bike-class'),
    menuBikeName: document.getElementById('menu-bike-name'),
    statPower: document.getElementById('stat-power'),
    statTorque: document.getElementById('stat-torque'),
    statControl: document.getElementById('stat-control'),

    garageMoney: document.getElementById('garage-money'),
    garageBikeList: document.getElementById('garage-bike-list'),
    garagePaintList: document.getElementById('garage-paint-list'),
    garageExhaustList: document.getElementById('garage-exhaust-list'),
    optMirrors: document.getElementById('opt-mirrors'),
    optPlateUp: document.getElementById('opt-plate-up'),
    btnGarageAction: document.getElementById('btn-garage-action'),
    btnTestRev: document.getElementById('btn-test-rev'),

    hudScore: document.getElementById('hud-score'),
    hudMoney: document.getElementById('hud-money'),
    hudBest: document.getElementById('hud-best'),
    hudCamName: document.getElementById('hud-cam-name'),
    hudAngleVal: document.getElementById('hud-angle-val'),
    angleNeedle: document.getElementById('angle-needle'),
    pillClutch: document.getElementById('pill-clutch'),
    pillRbrake: document.getElementById('pill-rbrake'),
    pillLimiter: document.getElementById('pill-limiter'),

    hudSpeed: document.getElementById('hud-speed'),
    hudGear: document.getElementById('hud-gear'),
    hudRpmText: document.getElementById('hud-rpm-text'),
    hudBikeLabel: document.getElementById('hud-bike-label'),
    hudDist: document.getElementById('hud-dist'),
    rpmFill: document.getElementById('rpm-fill'),
    shiftLights: document.getElementById('shift-lights').children,

    comboBox: document.getElementById('combo-box'),
    comboTrick: document.getElementById('combo-trick'),
    comboPoints: document.getElementById('combo-points'),
    comboMult: document.getElementById('combo-mult'),
    comboSub: document.getElementById('combo-sub'),
    eventToast: document.getElementById('event-toast'),

    crashReason: document.getElementById('crash-reason'),
    crashDetail: document.getElementById('crash-detail'),
    crashLost: document.getElementById('crash-lost'),
    crashEarned: document.getElementById('crash-earned'),

    touchControls: document.getElementById('touch-controls')
  };

  function formatMoney(v) {
    return 'R$ ' + Math.round(v).toLocaleString('pt-BR');
  }

  let toastTimer = 0;
  function showToast(text) {
    els.eventToast.textContent = text;
    els.eventToast.classList.add('show');
    toastTimer = 2.4;
  }

  // --- REBUILD 3D BIKE ---
  function rebuildBike(bikeId) {
    if (bikeModel) {
      scene.remove(bikeModel.root);
    }
    const spec = PG2.getBikeById(bikeId || save.selectedBike);
    const ex = PG2.getExhaustById(save.exhaustId);
    currentBikeSpec = spec;
    currentExhaust = ex;

    bikeModel = PG2.BikeBuilder.build(spec, {
      paintHex: save.paintHex,
      exhaustId: save.exhaustId,
      mirrors: save.mirrors,
      plateUp: save.plateUp
    });
    bikeModel.setHeadlightNightMode(save.timeOfDay === 'night');
    scene.add(bikeModel.root);

    physics.setSpecs(spec, ex, save.gearbox);
    audio.setExhaustProfile(ex);
    els.hudBikeLabel.textContent = spec.name;
  }

  // --- SYNC MENU & GARAGE UI ---
  function updateMenuUI() {
    const spec = PG2.getBikeById(save.selectedBike);
    els.menuMoney.textContent = formatMoney(save.money);
    els.menuBikeClass.textContent = spec.className;
    els.menuBikeName.textContent = spec.name;
    els.statPower.style.width = spec.stats.power + '%';
    els.statTorque.style.width = spec.stats.torque + '%';
    els.statControl.style.width = spec.stats.control + '%';

    document.querySelectorAll('#mode-selector .pill').forEach(b => {
      b.classList.toggle('active', b.dataset.mode === save.mode);
    });
    document.querySelectorAll('#time-selector .pill').forEach(b => {
      b.classList.toggle('active', b.dataset.time === save.timeOfDay);
    });
    document.querySelectorAll('#gearbox-selector .pill').forEach(b => {
      b.classList.toggle('active', b.dataset.gearbox === save.gearbox);
    });
  }

  function updateGarageUI() {
    els.garageMoney.textContent = formatMoney(save.money);

    // Bike list
    els.garageBikeList.innerHTML = '';
    PG2.BIKES.forEach(b => {
      const owned = save.ownedBikes.indexOf(b.id) !== -1;
      const div = document.createElement('div');
      div.className = 'bike-item' + (previewBikeId === b.id ? ' selected' : '');
      div.innerHTML =
        '<div><div class="b-name">' + b.name + '</div><div class="b-sub">' + b.subtitle + '</div></div>' +
        '<div class="b-price ' + (owned ? '' : 'locked') + '">' +
        (save.selectedBike === b.id ? 'EQUIPADA' : owned ? 'NA GARAGEM' : formatMoney(b.price)) +
        '</div>';
      div.addEventListener('click', () => {
        previewBikeId = b.id;
        if (owned) {
          save.selectedBike = b.id;
          PG2.saveGame(save);
        }
        rebuildBike(previewBikeId);
        updateGarageUI();
      });
      els.garageBikeList.appendChild(div);
    });

    // Paint swatches
    els.garagePaintList.innerHTML = '';
    PG2.PAINTS.forEach(p => {
      const sw = document.createElement('button');
      sw.className = 'swatch' + (save.paintHex === p.hex ? ' active' : '');
      sw.style.background = p.hex;
      sw.title = p.name;
      sw.addEventListener('click', () => {
        save.paintHex = p.hex;
        PG2.saveGame(save);
        rebuildBike(previewBikeId);
        updateGarageUI();
      });
      els.garagePaintList.appendChild(sw);
    });

    // Exhausts
    els.garageExhaustList.innerHTML = '';
    PG2.EXHAUSTS.forEach(ex => {
      const owned = save.ownedExhausts.indexOf(ex.id) !== -1;
      const btn = document.createElement('button');
      btn.className = 'pill' + (save.exhaustId === ex.id ? ' active' : '');
      btn.textContent = ex.name + (owned ? '' : ' — ' + formatMoney(ex.price));
      btn.addEventListener('click', () => {
        if (!owned) {
          if (save.money >= ex.price) {
            save.money -= ex.price;
            save.ownedExhausts.push(ex.id);
          } else {
            showToast('Saldo insuficiente para este escapamento!');
            return;
          }
        }
        save.exhaustId = ex.id;
        PG2.saveGame(save);
        rebuildBike(previewBikeId);
        updateGarageUI();
      });
      els.garageExhaustList.appendChild(btn);
    });

    els.optMirrors.checked = !!save.mirrors;
    els.optPlateUp.checked = !!save.plateUp;

    const pBike = PG2.getBikeById(previewBikeId);
    const isOwned = save.ownedBikes.indexOf(previewBikeId) !== -1;
    if (isOwned) {
      els.btnGarageAction.textContent = 'ACELERAR COM ' + pBike.name.toUpperCase();
    } else if (save.money >= pBike.price) {
      els.btnGarageAction.textContent = 'COMPRAR ' + pBike.name.toUpperCase() + ' (' + formatMoney(pBike.price) + ')';
    } else {
      els.btnGarageAction.textContent = 'FALTA ' + formatMoney(pBike.price - save.money) + ' PARA COMPRAR';
    }
  }

  // --- STATE TRANSITIONS ---
  function setOverlay(state) {
    gameState = state;
    els.menuOverlay.classList.toggle('active', state === 'menu');
    els.garageOverlay.classList.toggle('active', state === 'garage');
    els.crashOverlay.classList.toggle('active', state === 'crashed');
    els.pauseOverlay.classList.toggle('active', state === 'paused');
    els.hud.classList.toggle('hidden', state !== 'playing');

    if (state === 'menu' || state === 'garage') {
      if (bikeModel) bikeModel.setFirstPersonVisibility(false);
    } else if (state === 'playing') {
      if (bikeModel) bikeModel.setFirstPersonVisibility(cameraMode === 1);
    }
  }

  function startRiding() {
    audio.init();
    if (save.ownedBikes.indexOf(previewBikeId) !== -1) {
      save.selectedBike = previewBikeId;
    }
    PG2.saveGame(save);
    rebuildBike(save.selectedBike);
    world.setMode(save.mode);
    world.applyTimeOfDay(save.timeOfDay);
    bikeModel.setHeadlightNightMode(save.timeOfDay === 'night');
    physics.reset();
    world.resetTraffic(physics.z);
    bikeModel.root.position.set(physics.x, 0, physics.z);
    camPos.set(physics.x, 2.0, physics.z + 4.4);
    els.hudBest.textContent = save.bestScore.toLocaleString('pt-BR');
    setOverlay('playing');
    showToast('DICA: W + ESPAÇO para puxar o grau • S (Freio Traseiro) para equilibrar!');
  }

  function openGarage() {
    audio.init();
    previewBikeId = save.selectedBike;
    rebuildBike(previewBikeId);
    physics.reset();
    bikeModel.root.position.set(2.0, 0, 0);
    bikeModel.updateVisuals(physics, 0.016, 0);
    world.setMode('retao');
    orbitAngle = 0.85;
    orbitPitch = 0.22;
    orbitDist = 3.2;
    updateGarageUI();
    setOverlay('garage');
  }

  function openMenu() {
    previewBikeId = save.selectedBike;
    rebuildBike(save.selectedBike);
    physics.reset();
    bikeModel.root.position.set(2.0, 0, 0);
    bikeModel.updateVisuals(physics, 0.016, 0);
    world.setMode('retao');
    updateMenuUI();
    setOverlay('menu');
  }

  function respawnBike() {
    physics.crashed = false;
    physics.pitch = 0;
    physics.pitchVel = 0;
    physics.speed = 0;
    physics.speedKmh = 0;
    physics.vx = 0;
    physics.lean = 0;
    physics.x = 2.0;
    physics.gear = 1;
    physics.rpm = currentBikeSpec.idleRpm;
    world.resetTraffic(physics.z);
    setOverlay('playing');
  }

  // --- UI EVENTS ---
  document.getElementById('btn-play').addEventListener('click', startRiding);
  document.getElementById('btn-garage').addEventListener('click', openGarage);
  document.getElementById('btn-garage-back').addEventListener('click', openMenu);

  els.btnGarageAction.addEventListener('click', () => {
    const pBike = PG2.getBikeById(previewBikeId);
    const isOwned = save.ownedBikes.indexOf(previewBikeId) !== -1;
    if (!isOwned) {
      if (save.money >= pBike.price) {
        save.money -= pBike.price;
        save.ownedBikes.push(pBike.id);
        save.selectedBike = pBike.id;
        PG2.saveGame(save);
        updateGarageUI();
      } else {
        showToast('Faça mais graus na pista para juntar ' + formatMoney(pBike.price - save.money) + '!');
      }
      return;
    }
    save.selectedBike = pBike.id;
    PG2.saveGame(save);
    startRiding();
  });

  // Test Rev button in Garage
  const startGarageRev = () => { audio.init(); garageRevHeld = true; };
  const stopGarageRev = () => { garageRevHeld = false; };
  els.btnTestRev.addEventListener('mousedown', startGarageRev);
  els.btnTestRev.addEventListener('mouseup', stopGarageRev);
  els.btnTestRev.addEventListener('mouseleave', stopGarageRev);
  els.btnTestRev.addEventListener('touchstart', e => { e.preventDefault(); startGarageRev(); });
  els.btnTestRev.addEventListener('touchend', stopGarageRev);

  els.optMirrors.addEventListener('change', () => {
    save.mirrors = els.optMirrors.checked;
    PG2.saveGame(save);
    rebuildBike(previewBikeId);
  });
  els.optPlateUp.addEventListener('change', () => {
    save.plateUp = els.optPlateUp.checked;
    PG2.saveGame(save);
    rebuildBike(previewBikeId);
  });

  document.querySelectorAll('#mode-selector .pill').forEach(btn => {
    btn.addEventListener('click', () => {
      save.mode = btn.dataset.mode;
      PG2.saveGame(save);
      updateMenuUI();
    });
  });

  document.querySelectorAll('#time-selector .pill').forEach(btn => {
    btn.addEventListener('click', () => {
      save.timeOfDay = btn.dataset.time;
      PG2.saveGame(save);
      world.applyTimeOfDay(save.timeOfDay);
      if (bikeModel) bikeModel.setHeadlightNightMode(save.timeOfDay === 'night');
      updateMenuUI();
    });
  });

  document.querySelectorAll('#gearbox-selector .pill').forEach(btn => {
    btn.addEventListener('click', () => {
      save.gearbox = btn.dataset.gearbox;
      PG2.saveGame(save);
      physics.gearbox = save.gearbox;
      updateMenuUI();
    });
  });

  // HUD & Modal Buttons
  function cycleCamera() {
    cameraMode = (cameraMode + 1) % CAMERA_NAMES.length;
    els.hudCamName.textContent = CAMERA_NAMES[cameraMode];
    if (bikeModel) bikeModel.setFirstPersonVisibility(cameraMode === 1);
  }
  document.getElementById('btn-cam').addEventListener('click', cycleCamera);
  document.getElementById('btn-mute').addEventListener('click', () => {
    audio.init();
    audio.setMuted(!audio.muted);
    document.getElementById('btn-mute').textContent = audio.muted ? '🔇' : '🔊';
  });
  document.getElementById('btn-touch-toggle').addEventListener('click', () => {
    els.touchControls.classList.toggle('hidden');
  });
  document.getElementById('btn-pause').addEventListener('click', () => {
    if (gameState === 'playing') setOverlay('paused');
  });
  document.getElementById('btn-resume').addEventListener('click', () => setOverlay('playing'));
  document.getElementById('btn-pause-restart').addEventListener('click', startRiding);
  document.getElementById('btn-pause-garage').addEventListener('click', openGarage);
  document.getElementById('btn-pause-menu').addEventListener('click', openMenu);
  document.getElementById('btn-respawn').addEventListener('click', respawnBike);
  document.getElementById('btn-crash-garage').addEventListener('click', openGarage);

  // Touch Controls wiring
  document.querySelectorAll('.t-btn').forEach(btn => {
    const key = btn.dataset.key;
    const on = e => { e.preventDefault(); audio.init(); input[key] = true; };
    const off = e => { e.preventDefault(); input[key] = false; };
    btn.addEventListener('touchstart', on);
    btn.addEventListener('touchend', off);
    btn.addEventListener('touchcancel', off);
    btn.addEventListener('mousedown', on);
    btn.addEventListener('mouseup', off);
    btn.addEventListener('mouseleave', off);
  });

  // Keyboard Controls
  const KEY_MAP = {
    KeyW: 'throttle', ArrowUp: 'throttle',
    KeyS: 'rbrake', ArrowDown: 'rbrake',
    KeyA: 'left', ArrowLeft: 'left',
    KeyD: 'right', ArrowRight: 'right',
    Space: 'clutch', ShiftLeft: 'clutch', ShiftRight: 'clutch',
    KeyF: 'fbrake',
    KeyR: 'rev',
    KeyG: 'hand',
    KeyH: 'stand'
  };

  window.addEventListener('keydown', e => {
    if (e.code === 'Escape') {
      if (gameState === 'playing') setOverlay('paused');
      else if (gameState === 'paused') setOverlay('playing');
      return;
    }
    if (gameState === 'crashed' && e.code === 'Space') {
      e.preventDefault();
      respawnBike();
      return;
    }
    if (gameState === 'playing') {
      if (e.code === 'KeyC') { cycleCamera(); return; }
      if (e.code === 'KeyM') {
        audio.init();
        audio.setMuted(!audio.muted);
        document.getElementById('btn-mute').textContent = audio.muted ? '🔇' : '🔊';
        return;
      }
      if (e.code === 'KeyE') { physics.shiftUp(); return; }
      if (e.code === 'KeyQ') { physics.shiftDown(); return; }
    }
    const mapped = KEY_MAP[e.code];
    if (mapped) {
      if (gameState === 'playing') e.preventDefault();
      input[mapped] = true;
    }
  });

  window.addEventListener('keyup', e => {
    const mapped = KEY_MAP[e.code];
    if (mapped) input[mapped] = false;
  });

  // Garage Orbit Mouse/Touch Drag
  renderer.domElement.addEventListener('mousedown', e => {
    if (gameState !== 'garage' && gameState !== 'menu') return;
    isDragging = true;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
  });
  window.addEventListener('mouseup', () => { isDragging = false; });
  window.addEventListener('mousemove', e => {
    if (!isDragging) return;
    const dx = e.clientX - lastMouseX;
    const dy = e.clientY - lastMouseY;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    orbitAngle -= dx * 0.008;
    orbitPitch = Math.max(0.06, Math.min(0.65, orbitPitch + dy * 0.006));
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // --- HUD UPDATE ---
  function updateHUD() {
    els.hudScore.textContent = Math.round(physics.score).toLocaleString('pt-BR');
    els.hudMoney.textContent = formatMoney(save.money);
    els.hudSpeed.textContent = Math.round(physics.speedKmh);
    els.hudGear.textContent = physics.gear;
    els.hudRpmText.textContent = (physics.rpm / 1000).toFixed(1) + 'k RPM';
    els.hudDist.textContent = (physics.distanceM / 1000).toFixed(2) + ' km';

    // RPM Arc (stroke-dasharray = 220)
    const rpmFrac = Math.max(0, Math.min(1, physics.rpm / currentBikeSpec.maxRpm));
    els.rpmFill.style.strokeDashoffset = (220 * (1 - rpmFrac)).toFixed(1);
    els.rpmFill.style.stroke = rpmFrac > 0.88 ? '#ff3547' : rpmFrac > 0.72 ? '#ffb020' : '#ff6b1a';

    // Shift lights
    const litCount = Math.round(Math.max(0, (rpmFrac - 0.45) / 0.55) * 8);
    const blinkOff = physics.isLimiter && Math.floor(performance.now() / 65) % 2 === 0;
    for (let i = 0; i < 8; i++) {
      const span = els.shiftLights[i];
      span.className = '';
      if (i < litCount && !blinkOff) {
        span.className = i < 3 ? 'g' : i < 6 ? 'y' : 'r';
      }
    }

    // Wheelie Angle Gauge
    const clampedPitch = Math.max(0, Math.min(90, physics.pitch));
    els.hudAngleVal.textContent = (physics.pitch < -2 ? Math.round(physics.pitch) : Math.round(clampedPitch)) + '°';
    els.angleNeedle.style.left = ((clampedPitch / 90) * 100).toFixed(1) + '%';

    els.pillClutch.classList.toggle('on', !!input.clutch);
    els.pillRbrake.classList.toggle('on', physics.rearBrake > 0.15);
    els.pillLimiter.classList.toggle('on', physics.isLimiter);

    // Scrape Glow Vignette
    els.scrapeGlow.style.opacity = physics.isScraping ? '0.85' : '0';

    // Active Combo Banner
    if (physics.comboActive && physics.comboPoints > 8) {
      els.comboBox.classList.remove('hidden');
      els.comboBox.classList.toggle('scraping', physics.isScraping);
      els.comboTrick.textContent = physics.comboLabel;
      els.comboPoints.textContent = '+' + Math.round(physics.comboPoints).toLocaleString('pt-BR');
      els.comboMult.textContent = 'x' + physics.comboMult.toFixed(1);
      els.comboSub.textContent = Math.round(physics.comboDist) + 'm • ' + physics.comboTime.toFixed(1) + 's';
    } else {
      els.comboBox.classList.add('hidden');
    }
  }

  // --- CAMERA UPDATE ---
  function updateCamera(dt, nowSec) {
    if (gameState === 'menu' || gameState === 'garage') {
      if (!isDragging) {
        orbitAngle += dt * (gameState === 'menu' ? 0.22 : 0.14);
      }
      const centerX = bikeModel.root.position.x + (gameState === 'garage' ? -0.45 : 0.35);
      const centerY = 0.85;
      const centerZ = bikeModel.root.position.z - 0.5;
      const dist = gameState === 'menu' ? 3.9 : orbitDist;

      camera.fov += (50 - camera.fov) * Math.min(1, dt * 6);
      camera.updateProjectionMatrix();

      camera.position.set(
        centerX + Math.sin(orbitAngle) * Math.cos(orbitPitch) * dist,
        centerY + Math.sin(orbitPitch) * dist,
        centerZ + Math.cos(orbitAngle) * Math.cos(orbitPitch) * dist
      );
      camera.lookAt(centerX, centerY, centerZ);
      return;
    }

    // Dynamic Speed FOV
    const targetFov = (cameraMode === 1 ? 74 : 62) + Math.min(20, physics.speedKmh * 0.10);
    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 6);
    camera.updateProjectionMatrix();

    // Micro road shake & scrape shake
    const shakeAmp = (physics.isScraping ? 0.05 : 0) + (physics.speedKmh / 240) * 0.012;
    const shakeX = (Math.random() - 0.5) * shakeAmp;
    const shakeY = (Math.random() - 0.5) * shakeAmp;

    if (cameraMode === 0) {
      // 3rd Person Dynamic Chase Cam
      const wheelieLift = Math.max(0, physics.pitch / 75);
      const desiredPos = tmpVec.set(
        physics.x + physics.lean * 0.75 + shakeX,
        1.68 + wheelieLift * 0.35 + shakeY,
        physics.z + 3.55 + (physics.speedKmh / 220) * 0.55 - wheelieLift * 0.25
      );
      camPos.lerp(desiredPos, Math.min(1, dt * 11));
      const desiredLook = tmpVec2.set(
        physics.x + physics.lean * 0.3,
        1.05 + wheelieLift * 0.45,
        physics.z - 8.5
      );
      camLook.lerp(desiredLook, Math.min(1, dt * 14));
      camera.position.copy(camPos);
      camera.lookAt(camLook);
    } else if (cameraMode === 1) {
      // 1st Person Helmet Cam (mounted on rider head looking over live dashboard!)
      bikeModel.root.updateMatrixWorld(true);
      bikeModel.fpvAnchor.getWorldPosition(tmpVec);
      camera.position.copy(tmpVec);
      camera.position.x += shakeX * 0.4;
      camera.position.y += shakeY * 0.4;

      const lookAhead = tmpVec2.set(
        physics.x - Math.sin(physics.steerAngle) * 1.4,
        tmpVec.y - 0.18 + (physics.pitch * 0.018),
        physics.z - 16
      );
      camera.lookAt(lookAhead);
    } else {
      // Cinematic Side Wheelie Cam
      const desiredPos = tmpVec.set(
        physics.x + 3.85 + shakeX,
        1.25 + shakeY,
        physics.z - 0.65
      );
      camPos.lerp(desiredPos, Math.min(1, dt * 10));
      const desiredLook = tmpVec2.set(
        physics.x,
        0.95 + Math.max(0, physics.pitch * 0.008),
        physics.z - 0.7
      );
      camLook.lerp(desiredLook, Math.min(1, dt * 12));
      camera.position.copy(camPos);
      camera.lookAt(camLook);
    }
  }

  // --- MAIN GAME LOOP ---
  let lastTime = performance.now();
  let wasCrashed = false;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const nowSec = now * 0.001;

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) els.eventToast.classList.remove('show');
    }

    if (gameState === 'playing') {
      physics.update(dt, input, world.traffic, save.mode);

      // Process physics events (banked combos, near misses)
      while (physics.events.length > 0) {
        const ev = physics.events.shift();
        if (ev.moneyBonus > 0) {
          save.money += ev.moneyBonus;
        }
        if (physics.score > save.bestScore) {
          save.bestScore = Math.round(physics.score);
          els.hudBest.textContent = save.bestScore.toLocaleString('pt-BR');
        }
        PG2.saveGame(save);
        showToast(ev.text);
      }

      // Check fresh crash transition
      if (physics.crashed && !wasCrashed) {
        wasCrashed = true;
        audio.playCrash();
        els.crashFlash.style.opacity = '1';
        setTimeout(() => { els.crashFlash.style.opacity = '0'; }, 120);
        els.crashReason.textContent = physics.crashReason;
        els.crashDetail.textContent = physics.crashDetail;
        els.crashLost.textContent = physics.lostComboPoints.toLocaleString('pt-BR') + ' pts';
        els.crashEarned.textContent = formatMoney(physics.sessionMoney);
        setOverlay('crashed');
      } else if (!physics.crashed) {
        wasCrashed = false;
      }

      // Sync 3D bike transform & animations
      bikeModel.root.position.set(physics.x, 0, physics.z);
      bikeModel.updateVisuals(physics, dt, nowSec);

      // Spawn realistic tail scrape sparks!
      if (physics.isScraping && physics.speedKmh > 12) {
        bikeModel.root.updateMatrixWorld(true);
        bikeModel.scrapePoint.getWorldPosition(tmpVec);
        const count = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < count; i++) {
          world.spawnSpark(tmpVec, physics.speed);
        }
      }

      // Spawn light tire/clutch smoke on hard launch or heavy brake
      if ((input.clutch && input.throttle && physics.speedKmh < 30 && Math.random() < 0.35) ||
          (physics.tireSlip > 0.5 && Math.random() < 0.45)) {
        tmpVec.set(physics.x, 0.12, physics.z + 0.15);
        world.spawnSmoke(tmpVec);
      }

      world.update(dt, bikeModel.root.position, physics.speed);

      audio.update(dt, {
        bike: currentBikeSpec,
        exhaust: currentExhaust,
        rpm: physics.rpm,
        throttle: physics.throttle,
        speedKmh: physics.speedKmh,
        gear: physics.gear,
        isLimiter: physics.isLimiter,
        isScraping: physics.isScraping,
        tireSlip: physics.tireSlip,
        engineOff: false
      });

      updateHUD();
    } else if (gameState === 'garage') {
      // Allow live revving / corte de giro inside Garage!
      const b = currentBikeSpec;
      if (garageRevHeld) {
        garageRpm = Math.min(b.maxRpm, garageRpm + 22000 * dt);
      } else {
        garageRpm += (b.idleRpm - garageRpm) * Math.min(1, dt * 6);
      }
      const lim = garageRevHeld && garageRpm > b.maxRpm * 0.95;
      if (lim && Math.random() < dt * 16) {
        physics.backfireTimer = 0.08;
      } else {
        physics.backfireTimer = Math.max(0, physics.backfireTimer - dt);
      }
      physics.rpm = garageRpm;
      bikeModel.updateVisuals(physics, dt, nowSec);
      world.update(dt, bikeModel.root.position, 0);
      audio.update(dt, {
        bike: b,
        exhaust: currentExhaust,
        rpm: garageRpm,
        throttle: garageRevHeld ? 1 : 0,
        speedKmh: 0,
        gear: 1,
        isLimiter: lim,
        isScraping: false,
        tireSlip: 0,
        engineOff: !garageRevHeld && garageRpm < b.idleRpm + 120
      });
    } else {
      // Menu / Paused / Crashed
      world.update(dt, bikeModel.root.position, 0);
      audio.update(dt, {
        bike: currentBikeSpec,
        exhaust: currentExhaust,
        rpm: currentBikeSpec.idleRpm,
        throttle: 0,
        speedKmh: 0,
        gear: 1,
        isLimiter: false,
        isScraping: false,
        tireSlip: 0,
        engineOff: true
      });
    }

    updateCamera(dt, nowSec);
    renderer.render(scene, camera);
  }

  // --- BOOT ---
  rebuildBike(save.selectedBike);
  world.applyTimeOfDay(save.timeOfDay);
  bikeModel.setHeadlightNightMode(save.timeOfDay === 'night');
  world.setMode('retao');
  bikeModel.root.position.set(2.0, 0, 0);
  bikeModel.updateVisuals(physics, 0.016, 0);
  updateMenuUI();
  setOverlay('menu');
  requestAnimationFrame(animate);
})();
