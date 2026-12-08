(() => {
  const { Levels, Player, Particles, Audio, GifRecorder } = window.Parkour;

  // DOM Elements
  const container = document.getElementById('game-container');
  const hud = document.getElementById('hud');
  const menuOverlay = document.getElementById('menu-overlay');
  const courseGrid = document.getElementById('course-select');
  const victoryBox = document.getElementById('victory-box');
  const btnPlay = document.getElementById('btn-play');
  const btnRestart = document.getElementById('btn-restart');
  const btnGif = document.getElementById('btn-gif');
  const recIndicator = document.getElementById('rec-indicator');
  const recText = document.getElementById('rec-text');
  const inputSens = document.getElementById('input-sens');
  const sensVal = document.getElementById('sens-val');

  const hudTime = document.getElementById('hud-time');
  const hudBest = document.getElementById('hud-best');
  const hudStageName = document.getElementById('hud-stage-name');
  const hudCp = document.getElementById('hud-cp');
  const hudSpeed = document.getElementById('hud-speed');
  const hudSpeedBar = document.getElementById('hud-speed-bar');
  const hudSound = document.getElementById('hud-sound');
  const speedLines = document.getElementById('speed-lines');
  const screenFlash = document.getElementById('screen-flash');
  const crosshair = document.getElementById('crosshair');
  const parkourFeed = document.getElementById('parkour-feed');

  const abilityDash = document.getElementById('ability-dash');
  const dashCdFill = document.getElementById('dash-cd-fill');
  const abilityWall = document.getElementById('ability-wall');
  const abilitySlide = document.getElementById('ability-slide');
  const abilityGrab = document.getElementById('ability-grab');
  const ledgePrompt = document.getElementById('ledge-prompt');

  const winTime = document.getElementById('win-time');
  const winBest = document.getElementById('win-best');
  const winRecordMsg = document.getElementById('win-record-msg');

  // Three.js Setup
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(76, window.innerWidth / window.innerHeight, 0.1, 450);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x334155, 0.75);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 0.95);
  dirLight.position.set(45, 85, 35);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  dirLight.shadow.camera.near = 5;
  dirLight.shadow.camera.far = 260;
  const d = 95;
  dirLight.shadow.camera.left = -d;
  dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d;
  dirLight.shadow.camera.bottom = -d * 1.6;
  scene.add(dirLight);

  // Systems
  const particles = new Particles(scene);
  const levelMgr = new Levels.LevelManager(scene);

  function addFeed(text, color = '#00e5ff') {
    const item = document.createElement('div');
    item.className = 'feed-item';
    item.textContent = text;
    item.style.borderLeftColor = color;
    parkourFeed.appendChild(item);
    setTimeout(() => item.remove(), 1100);
  }

  const player = new Player(camera, particles, addFeed);

  // GIF Recorder
  const gifRecorder = new GifRecorder.Recorder((state, sec) => {
    if (state === 'recording') {
      recIndicator.classList.remove('hidden');
      recText.textContent = `REC ${sec.toFixed(1)}s / 12s [G]`;
      btnGif.textContent = '■ PARAR E SALVAR GIF';
      btnGif.classList.add('recording');
    } else if (state === 'encoding') {
      recIndicator.classList.remove('hidden');
      recText.textContent = 'GERANDO GIF...';
      btnGif.textContent = 'GERANDO GIF...';
    } else if (state === 'saved') {
      recIndicator.classList.add('hidden');
      btnGif.textContent = '● GRAVAR GIF';
      btnGif.classList.remove('recording');
      addFeed('GIF SALVO!', '#06d6a0');
    } else {
      recIndicator.classList.add('hidden');
      btnGif.textContent = '● GRAVAR GIF';
      btnGif.classList.remove('recording');
    }
  });

  // Game State
  let selectedCourseIdx = 0;
  let currentCourse = null;
  let activeRespawn = { x: 0, y: 2, z: 0, yaw: 0 };
  let cpReached = 0;
  let runTime = 0;
  let isPlaying = false;
  let isFinished = false;
  let hasStartedMoving = false;
  let clock = new THREE.Clock();

  // Best Times Persistence
  function getBestTime(courseId) {
    const raw = localStorage.getItem(`stride_best_${courseId}`);
    return raw ? parseFloat(raw) : null;
  }

  function setBestTime(courseId, timeSec) {
    localStorage.setItem(`stride_best_${courseId}`, timeSec.toFixed(3));
  }

  function formatTime(sec) {
    if (sec === null || sec === undefined || isNaN(sec)) return '--:--.--';
    const mins = Math.floor(sec / 60);
    const secs = Math.floor(sec % 60);
    const ms = Math.floor((sec % 1) * 100);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(ms).padStart(2, '0')}`;
  }

  function renderCourseCards() {
    courseGrid.innerHTML = '';
    Levels.COURSES.forEach((c, idx) => {
      const card = document.createElement('div');
      card.className = `course-card ${idx === selectedCourseIdx ? 'selected' : ''}`;
      const best = getBestTime(c.id);
      card.innerHTML = `
        <span class="diff">${c.difficulty}</span>
        <h3>${c.shortName}</h3>
        <p>${c.desc}</p>
        <div class="course-best">Recorde: ${formatTime(best)}</div>
      `;
      card.addEventListener('click', () => {
        selectedCourseIdx = idx;
        renderCourseCards();
        loadCourse(idx);
      });
      courseGrid.appendChild(card);
    });
  }

  function loadCourse(idx) {
    particles.clear();
    currentCourse = levelMgr.load(idx);
    activeRespawn = { ...currentCourse.spawn };
    cpReached = 0;
    runTime = 0;
    isFinished = false;
    hasStartedMoving = false;

    player.reset(activeRespawn);
    hudStageName.textContent = currentCourse.name;
    hudCp.textContent = `CHECKPOINT 0 / ${currentCourse.checkpoints.length}`;
    hudBest.textContent = formatTime(getBestTime(currentCourse.id));
    hudTime.textContent = formatTime(0);
    victoryBox.classList.add('hidden');
  }

  function respawnAtCheckpoint() {
    player.reset(activeRespawn);
    Audio.fall();
    screenFlash.style.opacity = '1';
    setTimeout(() => { screenFlash.style.opacity = '0'; }, 180);
  }

  let hadPointerLock = false;
  let lastTouchLook = null;

  function startGame() {
    Audio.init();
    if (isFinished) {
      loadCourse(selectedCourseIdx);
    }
    victoryBox.classList.add('hidden');
    isPlaying = true;
    hadPointerLock = false;
    menuOverlay.classList.add('hidden');
    hud.classList.remove('hidden');
    clock.getDelta();
    try {
      if (!('ontouchstart' in window) && renderer.domElement.requestPointerLock) {
        renderer.domElement.requestPointerLock();
      }
    } catch (_) {}
  }

  // Pointer Lock Events
  document.addEventListener('pointerlockchange', () => {
    const locked = document.pointerLockElement === renderer.domElement;
    if (locked) {
      hadPointerLock = true;
      isPlaying = true;
      menuOverlay.classList.add('hidden');
      hud.classList.remove('hidden');
      clock.getDelta();
    } else if (hadPointerLock) {
      isPlaying = false;
      hadPointerLock = false;
      hud.classList.add('hidden');
      menuOverlay.classList.remove('hidden');
      player.keys = {};
      if (!isFinished) {
        btnPlay.textContent = 'CONTINUAR';
        btnRestart.classList.remove('hidden');
      }
      renderCourseCards();
    }
  });

  // Mouse, Touch-Look & Keyboard Input
  document.addEventListener('mousemove', (e) => {
    if (!isPlaying) return;
    if (document.pointerLockElement === renderer.domElement || e.buttons === 1) {
      player.onMouseMove(e.movementX, e.movementY);
    }
  });

  renderer.domElement.addEventListener('touchstart', (e) => {
    if (!isPlaying || e.touches.length === 0) return;
    const t = e.touches[0];
    lastTouchLook = { x: t.clientX, y: t.clientY };
  }, { passive: true });

  renderer.domElement.addEventListener('touchmove', (e) => {
    if (!isPlaying || !lastTouchLook || e.touches.length === 0) return;
    const t = e.touches[0];
    const dx = t.clientX - lastTouchLook.x;
    const dy = t.clientY - lastTouchLook.y;
    lastTouchLook = { x: t.clientX, y: t.clientY };
    player.onMouseMove(dx * 1.6, dy * 1.6);
  }, { passive: true });

  renderer.domElement.addEventListener('touchend', () => {
    lastTouchLook = null;
  }, { passive: true });

  document.addEventListener('mousedown', (e) => {
    if (!isPlaying) return;
    if (e.button === 2) {
      player.tryDash();
    }
  });

  document.addEventListener('contextmenu', (e) => e.preventDefault());

  document.addEventListener('keydown', (e) => {
    if (e.code === 'KeyM') {
      const muted = Audio.toggleMute();
      hudSound.textContent = muted ? 'OFF' : 'ON';
      return;
    }

    if (e.code === 'KeyG') {
      gifRecorder.toggle(renderer.domElement);
      return;
    }

    if (!isPlaying) return;

    if (e.code === 'KeyR') {
      loadCourse(selectedCourseIdx);
      return;
    }
    if (e.code === 'Backspace') {
      e.preventDefault();
      respawnAtCheckpoint();
      return;
    }

    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      hasStartedMoving = true;
    }

    player.onKeyDown(e.code);
  });

  document.addEventListener('keyup', (e) => {
    player.onKeyUp(e.code);
  });

  // UI Listeners
  btnPlay.addEventListener('click', startGame);
  btnRestart.addEventListener('click', () => {
    loadCourse(selectedCourseIdx);
    startGame();
  });

  btnGif.addEventListener('click', () => {
    if (gifRecorder.recording) {
      gifRecorder.stopAndDownload();
    } else {
      gifRecorder.start(renderer.domElement);
      startGame();
    }
  });

  inputSens.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    player.sensitivity = val;
    sensVal.textContent = val.toFixed(1);
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Checkpoints & Finish Check
  function checkObjectives() {
    // Checkpoints
    for (const cp of levelMgr.checkpoints) {
      if (!cp.activated && player.pos.distanceTo(cp.pos) < 2.6) {
        cp.activated = true;
        cp.ringMat.color.setHex(0x06d6a0);
        cp.ringMat.emissive.setHex(0x06d6a0);
        cp.padMat.color.setHex(0x06d6a0);
        cpReached++;
        activeRespawn = { x: cp.pos.x, y: cp.pos.y + 0.5, z: cp.pos.z, yaw: player.yaw };
        hudCp.textContent = `CHECKPOINT ${cpReached} / ${levelMgr.checkpoints.length}`;
        Audio.checkpoint();
        particles.burst(cp.pos, 0xffd166, 18, 7);
        addFeed('CHECKPOINT!', '#ffd166');
      }
    }

    // Finish Portal
    if (levelMgr.finishObj && !isFinished) {
      const dist = player.pos.distanceTo(levelMgr.finishObj.pos);
      if (dist < 3.0) {
        isFinished = true;
        Audio.win();
        particles.burst(levelMgr.finishObj.pos, 0x06d6a0, 32, 10);

        const prevBest = getBestTime(currentCourse.id);
        let isNewRecord = false;
        if (prevBest === null || runTime < prevBest) {
          setBestTime(currentCourse.id, runTime);
          isNewRecord = true;
        }

        winTime.textContent = formatTime(runTime);
        winBest.textContent = formatTime(getBestTime(currentCourse.id));
        winRecordMsg.classList.toggle('hidden', !isNewRecord);
        victoryBox.classList.remove('hidden');
        btnPlay.textContent = 'JOGAR NOVAMENTE';
        btnRestart.classList.add('hidden');

        document.exitPointerLock();
      }
    }

    // Fall out of bounds
    if (player.pos.y < currentCourse.fallY) {
      respawnAtCheckpoint();
    }
  }

  function updateHUD() {
    hudTime.textContent = formatTime(runTime);

    const horizSpeed = Math.hypot(player.vel.x, player.vel.z);
    hudSpeed.textContent = horizSpeed.toFixed(1);
    const speedPct = Math.min(100, (horizSpeed / 20) * 100);
    hudSpeedBar.style.width = `${speedPct}%`;

    // Speed lines
    const lineOpacity = THREE.MathUtils.clamp((horizSpeed - 12.5) / 8, 0, 0.85);
    speedLines.style.opacity = lineOpacity.toFixed(2);

    // Dash cooldown
    const dashRatio = 1 - (player.dashCooldown / player.dashMaxCooldown);
    dashCdFill.style.width = `${Math.round(dashRatio * 100)}%`;
    abilityDash.classList.toggle('ready', player.dashCooldown <= 0);

    // Active states
    abilityWall.classList.toggle('active', player.wallRunning);
    abilitySlide.classList.toggle('active', player.sliding);
    abilityGrab.classList.toggle('active', player.ledgeGrabbing || player.ledgeClimbing);
    ledgePrompt.classList.toggle('hidden', !player.ledgeGrabbing);

    crosshair.classList.toggle('wallrun', player.wallRunning);
    crosshair.classList.toggle('dash', player.dashActiveTimer > 0);
    crosshair.classList.toggle('grab', player.ledgeGrabbing);
  }

  // Main Game Loop
  function animate() {
    requestAnimationFrame(animate);
    const dt = clock.getDelta();
    const elapsed = clock.elapsedTime;

    levelMgr.update(dt, elapsed);
    particles.update(dt);

    if (isPlaying && !isFinished) {
      if (hasStartedMoving) {
        runTime += dt;
      }
      player.update(dt, levelMgr.colliders);
      checkObjectives();
      updateHUD();
    }

    renderer.render(scene, camera);
    gifRecorder.captureIfDue(renderer.domElement, dt);
  }

  // Initialize
  renderCourseCards();
  loadCourse(0);
  animate();
})();

