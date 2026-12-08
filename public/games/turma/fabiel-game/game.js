/**
 * Main Game Controller for X1 Soccer 3D
 * Handles Three.js rendering, camera management, match state loop, goal detection,
 * confetti particles, 2D radar, HUD bindings, and inputs.
 */

class X1Game {
  constructor() {
    this.canvas = document.getElementById('bg-canvas');
    this.radarCanvas = document.getElementById('radar-canvas');
    this.radarCtx = this.radarCanvas.getContext('2d');

    // Field dimensions
    this.fieldParams = {
      length: 44,
      width: 26,
      goalWidth: 6.8,
      goalHeight: 2.8,
      goalDepth: 2.4
    };

    // Match configuration
    this.gameMode = 'ai'; // 'ai' or '2p'
    this.aiDifficulty = 'medium';
    this.matchDuration = 180; // seconds
    this.matchTimer = this.matchDuration;
    this.isPaused = false;
    this.gameState = 'MENU'; // 'MENU', 'PLAYING', 'GOAL_CELEBRATION', 'GAME_OVER'

    // Scores
    this.scoreP1 = 0;
    this.scoreP2 = 0;

    // Cameras: 'follow', 'tv', 'top'
    this.cameraMode = 'follow';
    this.camModesList = ['follow', 'tv', 'top'];
    this.camModeIndex = 0;

    // Input states
    this.keys = {};
    this.inputP1 = { moveDir: new THREE.Vector3(), sprint: false, kick: false, tackle: false };
    this.inputP2 = { moveDir: new THREE.Vector3(), sprint: false, kick: false, tackle: false };

    // Mobile touch
    this.touchJoystick = { active: false, startX: 0, startY: 0, moveX: 0, moveY: 0 };

    // Confetti particles
    this.confettiParticles = [];

    // Goal reset timer
    this.goalTimer = 0;

    this.initThree();
    this.initWorld();
    this.initEvents();
    this.initMobileControls();
    this.updateHUD();

    // Start render loop
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  // 1. Setup Three.js Scene, Camera, and Renderer
  initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060c18);
    this.scene.fog = new THREE.FogExp2(0x060c18, 0.015);

    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(50, aspect, 0.5, 150);
    this.camera.position.set(0, 18, -25);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });
  }

  // 2. Build Stadium, Ball, Players & Physics
  initWorld() {
    this.stadium = new StadiumBuilder(this.scene, this.fieldParams);
    this.ballMesh = this.stadium.buildAll();

    this.physics = new SoccerBallPhysics(this.ballMesh, this.fieldParams);

    // Player 1 (Brasil)
    const p1Config = {
      jerseyColor: 0xffd700, // Amarelo canarinho
      shortsColor: 0x003399, // Azul royal
      socksColor: 0xffffff,  // Branco
      skinColor: 0x9e6843,   // Morena
      hairColor: 0x111111,
      number: 10
    };
    this.player1 = new SoccerPlayer('p1', 'Brasil (Você)', false, p1Config, this.fieldParams);
    this.scene.add(this.player1.group);

    // Player 2 / Bot (Rival)
    const p2Config = {
      jerseyColor: 0x00d4ff, // Azul celeste neon
      shortsColor: 0x111111, // Preto
      socksColor: 0x00d4ff,
      skinColor: 0xd6a374,
      hairColor: 0x4a3219,
      number: 7
    };
    this.player2 = new SoccerPlayer('p2', 'Rival', true, p2Config, this.fieldParams);
    this.scene.add(this.player2.group);

    // Create Confetti Mesh Group
    this.buildConfettiSystem();

    // Position on kickoff
    this.resetKickoff('p1');
  }

  buildConfettiSystem() {
    this.confettiGroup = new THREE.Group();
    const count = 150;
    const colors = [0xffd700, 0x00ff88, 0x00e5ff, 0xff3366, 0xffffff];
    const geo = new THREE.PlaneGeometry(0.2, 0.2);

    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colors[Math.floor(Math.random() * colors.length)],
        side: THREE.DoubleSide
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.confettiGroup.add(mesh);
      this.confettiParticles.push({
        mesh,
        vel: new THREE.Vector3(),
        rotVel: new THREE.Vector3()
      });
    }
    this.scene.add(this.confettiGroup);
  }

  spawnConfetti(origin) {
    this.confettiParticles.forEach((p) => {
      p.mesh.visible = true;
      p.mesh.position.set(
        origin.x + (Math.random() - 0.5) * 5,
        origin.y + 1 + Math.random() * 2,
        origin.z + (Math.random() - 0.5) * 5
      );
      p.vel.set(
        (Math.random() - 0.5) * 14,
        8 + Math.random() * 12,
        (Math.random() - 0.5) * 14
      );
      p.rotVel.set(
        Math.random() * 8,
        Math.random() * 8,
        Math.random() * 8
      );
    });
  }

  updateConfetti(dt) {
    this.confettiParticles.forEach((p) => {
      if (!p.mesh.visible) return;
      p.vel.y -= 18 * dt; // Gravity
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += p.rotVel.x * dt;
      p.mesh.rotation.y += p.rotVel.y * dt;

      if (p.mesh.position.y <= 0.05) {
        p.mesh.position.y = 0.05;
        p.vel.set(0, 0, 0);
      }
    });
  }

  resetKickoff(kickingTeam = 'p1') {
    // P1 starts in front of Negative Z goal, facing Positive Z
    this.player1.resetPosition(0, -6, 1);
    // P2 starts in front of Positive Z goal, facing Negative Z
    this.player2.resetPosition(0, 6, -1);

    // Ball at center spot
    this.physics.reset(0, 0);

    // Give kicking team priority offset
    if (kickingTeam === 'p1') {
      this.player1.resetPosition(0, -1.2, 1);
    } else {
      this.player2.resetPosition(0, 1.2, -1);
    }

    this.showToast(kickingTeam === 'p1' ? 'SAÍDA DO BRASIL!' : 'SAÍDA DO RIVAL!');
    if (window.soundEngine) window.soundEngine.playWhistle(false);
  }

  // 3. User & DOM Event Listeners
  initEvents() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;

      if (e.code === 'KeyC') {
        this.toggleCamera();
      }
      if (e.code === 'KeyM') {
        this.toggleSound();
      }
      if (e.code === 'Escape') {
        this.togglePause();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    // Quick HUD Buttons
    document.getElementById('btn-cam').addEventListener('click', () => this.toggleCamera());
    document.getElementById('btn-sound').addEventListener('click', () => this.toggleSound());
    document.getElementById('btn-pause').addEventListener('click', () => this.togglePause());

    // Main Menu Options Toggle
    const modeBtns = document.querySelectorAll('[data-mode]');
    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        modeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.gameMode = btn.dataset.mode;
        const diffGroup = document.getElementById('difficulty-group');
        const p2Guide = document.querySelector('.local-2p-guide');
        if (this.gameMode === '2p') {
          diffGroup.classList.add('hidden');
          p2Guide.style.opacity = '1';
          document.getElementById('match-mode-label').innerText = 'MODO X1 • 2 JOGADORES';
          document.getElementById('p2-name-display').innerText = 'JOGADOR 2';
        } else {
          diffGroup.classList.remove('hidden');
          p2Guide.style.opacity = '0.5';
          document.getElementById('match-mode-label').innerText = 'MODO X1 • VS IA';
          document.getElementById('p2-name-display').innerText = 'RIVAL (IA)';
        }
      });
    });

    const diffBtns = document.querySelectorAll('[data-diff]');
    diffBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        diffBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.aiDifficulty = btn.dataset.diff;
      });
    });

    const timeBtns = document.querySelectorAll('[data-time]');
    timeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        timeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.matchDuration = parseInt(btn.dataset.time, 10);
      });
    });

    // Play Game Button
    document.getElementById('btn-play-game').addEventListener('click', () => {
      if (window.soundEngine) window.soundEngine.ensureContext();
      this.startNewMatch();
    });

    // Game Over Rematch & Menu Buttons
    document.getElementById('btn-rematch').addEventListener('click', () => {
      document.getElementById('game-over-modal').classList.add('hidden');
      this.startNewMatch();
    });

    document.getElementById('btn-back-menu').addEventListener('click', () => {
      document.getElementById('game-over-modal').classList.add('hidden');
      document.getElementById('start-modal').classList.remove('hidden');
      this.gameState = 'MENU';
    });

    // Pause Menu Buttons
    document.getElementById('btn-resume').addEventListener('click', () => this.togglePause());
    document.getElementById('btn-restart-match').addEventListener('click', () => {
      this.togglePause();
      this.startNewMatch();
    });
    document.getElementById('btn-exit-to-menu').addEventListener('click', () => {
      this.togglePause();
      document.getElementById('start-modal').classList.remove('hidden');
      this.gameState = 'MENU';
    });
  }

  // 4. Virtual Touch Controls (Mobile)
  initMobileControls() {
    const joystickZone = document.getElementById('joystick-zone');
    const joystickThumb = document.getElementById('joystick-thumb');

    const handleTouch = (clientX, clientY) => {
      const rect = joystickZone.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const maxDist = rect.width / 2 - 20;

      let dx = clientX - centerX;
      let dy = clientY - centerY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > maxDist) {
        dx = (dx / dist) * maxDist;
        dy = (dy / dist) * maxDist;
      }

      joystickThumb.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      this.touchJoystick.moveX = dx / maxDist;
      this.touchJoystick.moveY = dy / maxDist;
    };

    joystickZone.addEventListener('touchstart', (e) => {
      this.touchJoystick.active = true;
      handleTouch(e.touches[0].clientX, e.touches[0].clientY);
    });

    joystickZone.addEventListener('touchmove', (e) => {
      if (this.touchJoystick.active) {
        handleTouch(e.touches[0].clientX, e.touches[0].clientY);
      }
    });

    const endTouch = () => {
      this.touchJoystick.active = false;
      this.touchJoystick.moveX = 0;
      this.touchJoystick.moveY = 0;
      joystickThumb.style.transform = 'translate(-50%, -50%)';
    };

    joystickZone.addEventListener('touchend', endTouch);
    joystickZone.addEventListener('touchcancel', endTouch);

    // Action buttons
    const btnSprint = document.getElementById('btn-mobile-sprint');
    btnSprint.addEventListener('touchstart', () => { this.keys['ShiftLeft'] = true; });
    btnSprint.addEventListener('touchend', () => { this.keys['ShiftLeft'] = false; });

    const btnTackle = document.getElementById('btn-mobile-tackle');
    btnTackle.addEventListener('touchstart', () => { this.keys['KeyF'] = true; });
    btnTackle.addEventListener('touchend', () => { this.keys['KeyF'] = false; });

    const btnKick = document.getElementById('btn-mobile-kick');
    btnKick.addEventListener('touchstart', () => { this.keys['Space'] = true; });
    btnKick.addEventListener('touchend', () => { this.keys['Space'] = false; });
  }

  startNewMatch() {
    this.scoreP1 = 0;
    this.scoreP2 = 0;
    this.matchTimer = this.matchDuration;
    this.gameState = 'PLAYING';

    this.player1.shots = 0;
    this.player1.tackles = 0;
    this.player1.possessionFrames = 0;

    this.player2.isAI = (this.gameMode === 'ai');
    this.player2.aiDifficulty = this.aiDifficulty;
    this.player2.shots = 0;
    this.player2.tackles = 0;
    this.player2.possessionFrames = 0;

    document.getElementById('start-modal').classList.add('hidden');
    document.getElementById('goal-banner').classList.add('hidden');

    this.resetKickoff('p1');
    this.updateHUD();
  }

  toggleCamera() {
    this.camModeIndex = (this.camModeIndex + 1) % this.camModesList.length;
    this.cameraMode = this.camModesList[this.camModeIndex];

    const label = document.getElementById('cam-label');
    if (this.cameraMode === 'follow') label.innerText = 'DINÂMICA';
    else if (this.cameraMode === 'tv') label.innerText = 'TV LATERAL';
    else label.innerText = 'TÁTICA';
  }

  toggleSound() {
    if (!window.soundEngine) return;
    const isMuted = window.soundEngine.toggleMute();
    document.getElementById('sound-icon-on').classList.toggle('hidden', isMuted);
    document.getElementById('sound-icon-off').classList.toggle('hidden', !isMuted);
  }

  togglePause() {
    if (this.gameState === 'MENU' || this.gameState === 'GAME_OVER') return;
    this.isPaused = !this.isPaused;
    document.getElementById('pause-modal').classList.toggle('hidden', !this.isPaused);
  }

  showToast(text, durationMs = 2000) {
    const toast = document.getElementById('match-toast');
    document.getElementById('toast-text').innerText = text;
    toast.classList.remove('hidden');
    setTimeout(() => {
      toast.classList.add('hidden');
    }, durationMs);
  }

  // 5. Goal Trigger & Celebration
  onGoal(scorer) {
    if (this.gameState === 'GOAL_CELEBRATION') return;
    this.gameState = 'GOAL_CELEBRATION';
    this.goalTimer = 4.0;

    if (scorer === 'p1') {
      this.scoreP1++;
      this.player1.startCelebration();
      document.getElementById('goal-text').innerText = 'GOLAÇO!';
      document.getElementById('goal-scorer').innerText = 'BRASIL MARCOU!';
      document.getElementById('p1-score').classList.add('score-pop');
      setTimeout(() => document.getElementById('p1-score').classList.remove('score-pop'), 400);
    } else {
      this.scoreP2++;
      this.player2.startCelebration();
      document.getElementById('goal-text').innerText = 'GOL DO RIVAL!';
      document.getElementById('goal-scorer').innerText = 'O RIVAL MARCOU!';
      document.getElementById('p2-score').classList.add('score-pop');
      setTimeout(() => document.getElementById('p2-score').classList.remove('score-pop'), 400);
    }

    if (window.soundEngine) window.soundEngine.playGoalCelebration();
    this.spawnConfetti(this.physics.position);

    document.getElementById('goal-banner').classList.remove('hidden');
    this.updateHUD();
  }

  // 6. Game Over Trigger
  endMatch() {
    this.gameState = 'GAME_OVER';

    document.getElementById('final-p1-score').innerText = this.scoreP1;
    document.getElementById('final-p2-score').innerText = this.scoreP2;

    const winnerText = document.getElementById('winner-announcement');
    if (this.scoreP1 > this.scoreP2) {
      winnerText.innerText = 'VITÓRIA HISTÓRICA DO BRASIL! 🏆';
      winnerText.style.color = 'var(--primary-accent)';
    } else if (this.scoreP2 > this.scoreP1) {
      winnerText.innerText = 'O RIVAL VENCEU O CONFRONTO!';
      winnerText.style.color = 'var(--danger-accent)';
    } else {
      winnerText.innerText = 'EMPATE EMOCIONANTE NO X1!';
      winnerText.style.color = 'var(--secondary-accent)';
    }

    // Stats
    document.getElementById('stat-p1-shots').innerText = this.player1.shots;
    document.getElementById('stat-p2-shots').innerText = this.player2.shots;
    document.getElementById('stat-p1-tackles').innerText = this.player1.tackles;
    document.getElementById('stat-p2-tackles').innerText = this.player2.tackles;

    const totalPoss = (this.player1.possessionFrames + this.player2.possessionFrames) || 1;
    const p1Pct = Math.round((this.player1.possessionFrames / totalPoss) * 100);
    const p2Pct = 100 - p1Pct;
    document.getElementById('stat-p1-possession').innerText = `${p1Pct}%`;
    document.getElementById('stat-p2-possession').innerText = `${p2Pct}%`;

    document.getElementById('game-over-modal').classList.remove('hidden');
    if (window.soundEngine) window.soundEngine.playWhistle(true);
  }

  // 7. Parse Inputs for Human Players
  updateInputs() {
    // Player 1: Setinhas do Teclado (Arrow Keys) ou WASD
    this.inputP1.moveDir.set(0, 0, 0);
    if (this.keys['ArrowUp'] || this.keys['KeyW']) this.inputP1.moveDir.z += 1;    // Frente (Gol do rival)
    if (this.keys['ArrowDown'] || this.keys['KeyS']) this.inputP1.moveDir.z -= 1;  // Trás (Seu gol)
    if (this.keys['ArrowLeft'] || this.keys['KeyA']) this.inputP1.moveDir.x += 1;  // Esquerda da tela
    if (this.keys['ArrowRight'] || this.keys['KeyD']) this.inputP1.moveDir.x -= 1; // Direita da tela

    // Apply mobile virtual joystick
    if (this.touchJoystick.active) {
      this.inputP1.moveDir.x = -this.touchJoystick.moveX;
      this.inputP1.moveDir.z = -this.touchJoystick.moveY;
    }

    this.inputP1.sprint = !!(this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.keys['ControlRight'] || this.keys['KeyZ']);
    this.inputP1.kick = !!(this.keys['Space'] || this.keys['Enter'] || this.keys['KeyX'] || this.keys['Numpad0']);
    this.inputP1.tackle = !!(this.keys['KeyF'] || this.keys['KeyQ'] || this.keys['KeyC'] || this.keys['KeyL']);

    // Player 2 (If Local 2P): WASD + Space / F (ou IJKL)
    if (this.gameMode === '2p') {
      this.inputP2.moveDir.set(0, 0, 0);
      if (this.keys['KeyI'] || this.keys['Numpad8']) this.inputP2.moveDir.z += 1;
      if (this.keys['KeyK'] || this.keys['Numpad5'] || this.keys['Numpad2']) this.inputP2.moveDir.z -= 1;
      if (this.keys['KeyJ'] || this.keys['Numpad4']) this.inputP2.moveDir.x -= 1;
      if (this.keys['KeyL'] || this.keys['Numpad6']) this.inputP2.moveDir.x += 1;

      this.inputP2.sprint = !!(this.keys['KeyO'] || this.keys['NumpadPlus']);
      this.inputP2.kick = !!(this.keys['KeyP'] || this.keys['NumpadEnter']);
      this.inputP2.tackle = !!(this.keys['KeyU'] || this.keys['Numpad1']);
    }
  }

  // 8. Dynamic Camera Positioning
  updateCamera(dt) {
    const targetP1 = this.player1.position;
    const targetBall = this.physics.position;

    if (this.gameState === 'GOAL_CELEBRATION') {
      // Cinematic slow orbit around celebration
      const focus = (this.player1.isCelebrating ? targetP1 : this.player2.position);
      const camRadius = 8.5;
      const angle = performance.now() * 0.001;
      const targetCamPos = new THREE.Vector3(
        focus.x + Math.sin(angle) * camRadius,
        focus.y + 3.8,
        focus.z + Math.cos(angle) * camRadius
      );
      this.camera.position.lerp(targetCamPos, dt * 4);
      this.camera.lookAt(focus.x, focus.y + 1.2, focus.z);
      return;
    }

    if (this.cameraMode === 'follow') {
      // Smooth 3rd person follow behind P1, looking slightly forward towards the ball & rival goal
      const forwardZ = 1;
      const behindDist = 9.5;
      const camHeight = 7.2;

      const idealPos = new THREE.Vector3(
        targetP1.x * 0.7,
        camHeight,
        targetP1.z - behindDist * forwardZ
      );

      this.camera.position.lerp(idealPos, dt * 5.0);

      // Look at point between player and ball
      const lookTarget = new THREE.Vector3(
        (targetP1.x + targetBall.x) * 0.5,
        1.2,
        (targetP1.z + targetBall.z) * 0.5 + 2.5
      );
      this.camera.lookAt(lookTarget);

    } else if (this.cameraMode === 'tv') {
      // Classic Side TV Broadcast Camera
      const midZ = (targetP1.z + targetBall.z) * 0.5;
      const targetCamPos = new THREE.Vector3(26, 14, midZ * 0.7);
      this.camera.position.lerp(targetCamPos, dt * 4.0);
      this.camera.lookAt(0, 1.0, midZ * 0.75);

    } else if (this.cameraMode === 'top') {
      // Overhead Tactical Camera
      const midX = (targetP1.x + targetBall.x) * 0.5;
      const midZ = (targetP1.z + targetBall.z) * 0.5;
      const targetCamPos = new THREE.Vector3(midX, 32, midZ);
      this.camera.position.lerp(targetCamPos, dt * 4.0);
      this.camera.lookAt(midX, 0, midZ);
    }
  }

  // 9. 2D Radar Mini-Map
  drawRadar() {
    const w = this.radarCanvas.width;
    const h = this.radarCanvas.height;
    const ctx = this.radarCtx;

    ctx.clearRect(0, 0, w, h);

    // Turf base
    ctx.fillStyle = '#0f381c';
    ctx.fillRect(0, 0, w, h);

    // Pitch markings
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    // Midfield line
    ctx.beginPath();
    ctx.moveTo(w / 2, 6);
    ctx.lineTo(w / 2, h - 6);
    ctx.stroke();

    // Center circle
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 10, 0, Math.PI * 2);
    ctx.stroke();

    // Map world coordinates to radar (World X: -13 to 13, World Z: -22 to 22)
    // Map: Radar X represents World Z (field length), Radar Y represents World X (field width)
    const worldToRadar = (worldX, worldZ) => {
      const rx = 6 + ((worldZ + this.fieldParams.length / 2) / this.fieldParams.length) * (w - 12);
      const ry = 6 + ((worldX + this.fieldParams.width / 2) / this.fieldParams.width) * (h - 12);
      return { rx, ry };
    };

    // Draw P1 (Green/Yellow)
    const p1R = worldToRadar(this.player1.position.x, this.player1.position.z);
    ctx.fillStyle = '#00ff88';
    ctx.beginPath();
    ctx.arc(p1R.rx, p1R.ry, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Draw P2 (Cyan)
    const p2R = worldToRadar(this.player2.position.x, this.player2.position.z);
    ctx.fillStyle = '#00e5ff';
    ctx.beginPath();
    ctx.arc(p2R.rx, p2R.ry, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Draw Ball (Glowing Yellow)
    const ballR = worldToRadar(this.physics.position.x, this.physics.position.z);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ballR.rx, ballR.ry, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // 10. Update HUD Elements
  updateHUD() {
    document.getElementById('p1-score').innerText = this.scoreP1;
    document.getElementById('p2-score').innerText = this.scoreP2;

    const mins = Math.floor(Math.max(0, this.matchTimer) / 60);
    const secs = Math.floor(Math.max(0, this.matchTimer) % 60);
    document.getElementById('match-timer').innerText =
      `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    // Stamina bars
    document.getElementById('p1-stamina-bar').style.width = `${(this.player1.stamina / this.player1.maxStamina) * 100}%`;
    document.getElementById('p2-stamina-bar').style.width = `${(this.player2.stamina / this.player2.maxStamina) * 100}%`;

    // Power bar
    const powerWrapper = document.getElementById('power-bar-wrapper');
    const powerFill = document.getElementById('power-bar-fill');
    if (this.player1.isKicking) {
      powerWrapper.classList.add('active');
      const pct = (this.player1.kickPower / this.player1.maxKickPower) * 100;
      powerFill.style.width = `${pct}%`;
    } else {
      powerWrapper.classList.remove('active');
      powerFill.style.width = '0%';
    }
  }

  // 11. Main Game Loop
  loop(currentTime) {
    requestAnimationFrame((t) => this.loop(t));

    const dt = Math.min((currentTime - this.lastTime) / 1000, 0.1);
    this.lastTime = currentTime;

    if (this.isPaused) {
      this.renderer.render(this.scene, this.camera);
      return;
    }

    this.updateInputs();

    if (this.gameState === 'PLAYING') {
      // Match timer countdown
      this.matchTimer -= dt;
      if (this.matchTimer <= 0) {
        this.matchTimer = 0;
        this.endMatch();
      }

      // Physics update
      this.physics.update(dt, (scorer) => this.onGoal(scorer));

      // Players update
      this.player1.update(dt, this.inputP1, this.physics, this.player2);
      this.player2.update(dt, this.inputP2, this.physics, this.player1);

    } else if (this.gameState === 'GOAL_CELEBRATION') {
      // Ball keeps rolling/decelerating
      this.physics.update(dt * 0.5, null);
      this.player1.update(dt, this.inputP1, this.physics, this.player2);
      this.player2.update(dt, this.inputP2, this.physics, this.player1);

      this.goalTimer -= dt;
      if (this.goalTimer <= 0) {
        document.getElementById('goal-banner').classList.add('hidden');
        this.confettiParticles.forEach(p => p.mesh.visible = false);
        this.gameState = 'PLAYING';
        // Kickoff to the team that conceded
        const nextKickoff = (this.physics.lastTouchPlayer === 'p1') ? 'p2' : 'p1';
        this.resetKickoff(nextKickoff);
      }
    }

    // Confetti particles update
    this.updateConfetti(dt);

    // Stadium LED animation
    this.stadium.update(dt);

    // Camera follow
    this.updateCamera(dt);

    // Minimap Radar
    this.drawRadar();

    // HUD
    this.updateHUD();

    // Render Scene
    this.renderer.render(this.scene, this.camera);
  }
}

// Instantiate game on page load
window.addEventListener('DOMContentLoaded', () => {
  window.x1Game = new X1Game();
});
