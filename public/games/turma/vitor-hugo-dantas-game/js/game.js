/* ==========================================================================
   SUPER COPA DANTAS 2026 - MAIN ENGINE & GAMEPLAY
   Fluid 60FPS Canvas Engine, Dynamic Camera, Smart AI, Penalties & Replays
   ========================================================================== */

class GameEngine {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.radarCanvas = document.getElementById('radar-canvas');
    this.radarCtx = this.radarCanvas.getContext('2d');

    // Display & Dimensions
    this.resize();
    window.addEventListener('resize', () => this.resize());

    // Game Objects
    this.ball = new Ball();
    this.players = [];
    this.homeTeam = getTeamById('dantas');
    this.awayTeam = getTeamById('brasil');
    this.particles = [];
    this.replayBuffer = [];
    this.isReplaying = false;
    this.replayFrameIndex = 0;

    // Match Settings & State
    this.mode = 'quick'; // 'quick', 'tournament', 'penalties', 'training'
    this.state = 'menu'; // 'menu', 'kickoff', 'play', 'goal', 'halftime', 'fulltime', 'penalty'
    this.matchDuration = 180; // seconds
    this.matchTime = 0;
    this.matchPeriod = 1;
    this.homeScore = 0;
    this.awayScore = 0;
    this.is2Player = false;
    this.difficulty = 'normal'; // 'easy', 'normal', 'hard'

    // Super Shot Meters (0 to 100)
    this.homeSuperMeter = 40;
    this.awaySuperMeter = 20;

    // Camera
    this.camera = {
      x: PITCH_W / 2,
      y: PITCH_H / 2,
      zoom: 1.0,
      shake: 0
    };

    // Statistics
    this.stats = {
      homeShots: 0,
      awayShots: 0,
      homePasses: 0,
      awayPasses: 0,
      homeTackles: 0,
      awayTackles: 0,
      homePossessionTime: 0,
      awayPossessionTime: 0
    };

    // Penalty Mode State
    this.penaltyState = {
      round: 0,
      turn: 'home', // 'home' or 'away'
      homeGoals: 0,
      awayGoals: 0,
      homeHistory: [],
      awayHistory: [],
      aimX: PITCH_W - 20,
      aimY: PITCH_H / 2,
      aimSpeedX: 3,
      aimSpeedY: 2,
      power: 0,
      isCharging: false,
      ballShot: false,
      gkDiving: false,
      gkDiveX: 0,
      gkDiveY: 0
    };

    // Input Tracking
    this.keys = {};
    this.touchJoystick = { active: false, dx: 0, dy: 0 };
    this.initInputs();
    this.initUI();

    // Start Main Loop
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.gameLoop(t));
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
  }

  initInputs() {
    // Keyboard inputs
    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      this.keys[key] = true;
      if (e.code) this.keys[e.code.toLowerCase()] = true;

      // Prevent window scrolling when playing with arrow keys or space
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'space'].includes(key)) {
        e.preventDefault();
      }

      if (window.soundEngine) window.soundEngine.ensureReady();

      if (key === 'p' || key === 'escape') {
        if (this.state === 'play') this.togglePause();
      }
    });

    window.addEventListener('keyup', (e) => {
      const key = e.key.toLowerCase();
      this.keys[key] = false;
      if (e.code) this.keys[e.code.toLowerCase()] = false;
    });

    // Mouse movement & click-to-play support
    this.mouseHeld = false;
    this.mouseWorldX = null;
    this.mouseWorldY = null;

    const getMousePitchPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const clientX = e.clientX - rect.left;
      const clientY = e.clientY - rect.top;
      const centerX = this.width / 2;
      const centerY = this.height / 2;
      this.mouseWorldX = this.camera.x + (clientX - centerX) / this.camera.zoom;
      this.mouseWorldY = this.camera.y + (clientY - centerY) / this.camera.zoom;
    };

    this.canvas.addEventListener('mousedown', (e) => {
      this.mouseHeld = true;
      getMousePitchPos(e);
      if (window.soundEngine) window.soundEngine.ensureReady();
    });

    window.addEventListener('mousemove', (e) => {
      if (this.mouseHeld) {
        getMousePitchPos(e);
      }
    });

    window.addEventListener('mouseup', () => {
      this.mouseHeld = false;
      this.mouseWorldX = null;
      this.mouseWorldY = null;
    });

    // Right-click or double-click to shoot towards mouse
    this.canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      const p1 = this.getActivePlayer();
      if (p1 && this.ball.carrier === p1) {
        this.performKick(p1, 80);
      }
    });

    // Mobile Virtual Gamepad / Touch Setup
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      const touchControlsEl = document.getElementById('touch-controls');
      if (touchControlsEl) touchControlsEl.classList.remove('hidden');
      this.setupTouchEvents();
    }
  }

  setupTouchEvents() {
    const joyBase = document.getElementById('joystick-base');
    const joyStick = document.getElementById('joystick-stick');

    if (!joyBase || !joyStick) return;

    let touchId = null;
    const baseRect = () => joyBase.getBoundingClientRect();

    const handleJoyMove = (e) => {
      for (let i = 0; i < e.touches.length; i++) {
        const t = e.touches[i];
        if (t.identifier === touchId) {
          const rect = baseRect();
          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;
          let dx = t.clientX - centerX;
          let dy = t.clientY - centerY;
          const dist = Math.hypot(dx, dy);
          const maxR = 40;

          if (dist > maxR) {
            dx = (dx / dist) * maxR;
            dy = (dy / dist) * maxR;
          }

          joyStick.style.transform = `translate(${dx}px, ${dy}px)`;
          this.touchJoystick.dx = dx / maxR;
          this.touchJoystick.dy = dy / maxR;
          this.touchJoystick.active = true;
          break;
        }
      }
    };

    joyBase.addEventListener('touchstart', (e) => {
      touchId = e.changedTouches[0].identifier;
      handleJoyMove(e);
    });

    window.addEventListener('touchmove', (e) => {
      if (touchId !== null) handleJoyMove(e);
    });

    const resetJoy = () => {
      touchId = null;
      joyStick.style.transform = 'translate(0px, 0px)';
      this.touchJoystick.dx = 0;
      this.touchJoystick.dy = 0;
      this.touchJoystick.active = false;
    };

    window.addEventListener('touchend', (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === touchId) resetJoy();
      }
    });

    // Touch Buttons
    const bindBtn = (id, keySim) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.keys[keySim] = true;
      });
      el.addEventListener('touchend', (e) => {
        e.preventDefault();
        this.keys[keySim] = false;
      });
    };

    bindBtn('btn-touch-shoot', 'j');
    bindBtn('btn-touch-pass', 'k');
    bindBtn('btn-touch-sprint', 'l');
    bindBtn('btn-touch-special', ' ');
  }

  // --------------------------------------------------------------------------
  // SCREEN TRANSITION HELPERS
  // --------------------------------------------------------------------------
  hideAllScreens() {
    const screens = ['main-menu', 'team-select-screen', 'controls-modal', 'summary-screen', 'pause-screen'];
    screens.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.classList.remove('active');
        el.classList.add('hidden');
      }
    });
  }

  showScreen(id) {
    this.hideAllScreens();
    const target = document.getElementById(id);
    if (target) {
      target.classList.add('active');
      target.classList.remove('hidden');
    }
  }

  // --------------------------------------------------------------------------
  // UI SETUP & EVENT LISTENERS
  // --------------------------------------------------------------------------
  initUI() {
    // Instant Kickoff (1 Click to enter match immediately)
    const btnInstant = document.getElementById('btn-play-instant');
    if (btnInstant) {
      btnInstant.addEventListener('click', () => {
        this.mode = 'quick';
        this.startMatch();
      });
    }

    // Configure Teams Menu
    const btnQuick = document.getElementById('btn-play-quick');
    if (btnQuick) {
      btnQuick.addEventListener('click', () => {
        this.mode = 'quick';
        this.openTeamSelect();
      });
    }

    const btnTourn = document.getElementById('btn-play-tournament');
    if (btnTourn) {
      btnTourn.addEventListener('click', () => {
        this.mode = 'tournament';
        this.openTeamSelect();
      });
    }

    const btnPen = document.getElementById('btn-play-penalties');
    if (btnPen) {
      btnPen.addEventListener('click', () => {
        this.mode = 'penalties';
        this.startPenaltiesMode();
      });
    }

    const btnTrain = document.getElementById('btn-play-training');
    if (btnTrain) {
      btnTrain.addEventListener('click', () => {
        this.mode = 'training';
        this.startMatch();
      });
    }

    const btnOpenControls = document.getElementById('btn-open-controls');
    if (btnOpenControls) {
      btnOpenControls.addEventListener('click', () => {
        this.showScreen('controls-modal');
      });
    }

    const btnCloseControls = document.getElementById('btn-close-controls');
    if (btnCloseControls) {
      btnCloseControls.addEventListener('click', () => {
        this.showScreen('main-menu');
      });
    }

    const btnOkControls = document.getElementById('btn-ok-controls');
    if (btnOkControls) {
      btnOkControls.addEventListener('click', () => {
        this.showScreen('main-menu');
      });
    }

    const btnToggleSound = document.getElementById('btn-toggle-sound');
    if (btnToggleSound) {
      btnToggleSound.addEventListener('click', (e) => {
        if (window.soundEngine) {
          const soundOn = window.soundEngine.toggleMute();
          e.currentTarget.innerText = soundOn ? '🔊 Som: LIGADO' : '🔇 Som: MUTADO';
        }
      });
    }

    const btnOpenTeams = document.getElementById('btn-open-teams');
    if (btnOpenTeams) {
      btnOpenTeams.addEventListener('click', () => {
        this.openTeamSelect();
      });
    }

    const btnCloseTeamSelect = document.getElementById('btn-close-team-select');
    if (btnCloseTeamSelect) {
      btnCloseTeamSelect.addEventListener('click', () => {
        this.showScreen('main-menu');
      });
    }

    const btnStartConfigured = document.getElementById('btn-start-configured-match');
    if (btnStartConfigured) {
      btnStartConfigured.addEventListener('click', () => {
        const durEl = document.getElementById('select-duration');
        const diffEl = document.getElementById('select-difficulty');
        const pModeEl = document.getElementById('select-players-mode');

        this.matchDuration = durEl ? parseInt(durEl.value, 10) : 180;
        this.difficulty = diffEl ? diffEl.value : 'normal';
        this.is2Player = pModeEl ? (pModeEl.value === '2p') : false;

        this.startMatch();
      });
    }

    // Summary buttons
    const btnSummaryRematch = document.getElementById('btn-summary-rematch');
    if (btnSummaryRematch) {
      btnSummaryRematch.addEventListener('click', () => {
        if (this.mode === 'penalties') {
          this.startPenaltiesMode();
        } else {
          this.startMatch();
        }
      });
    }

    const btnSummaryMenu = document.getElementById('btn-summary-menu');
    if (btnSummaryMenu) {
      btnSummaryMenu.addEventListener('click', () => {
        this.showMainMenu();
      });
    }

    // Pause menu
    const btnResume = document.getElementById('btn-resume-game');
    if (btnResume) {
      btnResume.addEventListener('click', () => {
        this.togglePause();
      });
    }

    const btnRestart = document.getElementById('btn-restart-match');
    if (btnRestart) {
      btnRestart.addEventListener('click', () => {
        this.startMatch();
      });
    }

    const btnQuit = document.getElementById('btn-quit-to-menu');
    if (btnQuit) {
      btnQuit.addEventListener('click', () => {
        this.showMainMenu();
      });
    }

    this.renderTeamPickers();
  }

  renderTeamPickers() {
    const homeGrid = document.getElementById('home-teams-grid');
    const awayGrid = document.getElementById('away-teams-grid');
    if (!homeGrid || !awayGrid) return;

    homeGrid.innerHTML = '';
    awayGrid.innerHTML = '';

    TEAMS_DATABASE.forEach(team => {
      const createThumb = (isHome) => {
        const div = document.createElement('div');
        div.className = `team-thumb ${((isHome && this.homeTeam.id === team.id) || (!isHome && this.awayTeam.id === team.id)) ? 'selected' : ''}`;
        div.innerHTML = `<span class="emblem">${team.emblem}</span><span class="name">${team.shortName}</span>`;
        div.addEventListener('click', () => {
          if (isHome) {
            this.homeTeam = team;
            this.updateTeamPreview('home', team);
          } else {
            this.awayTeam = team;
            this.updateTeamPreview('away', team);
          }
          this.renderTeamPickers();
        });
        return div;
      };

      homeGrid.appendChild(createThumb(true));
      awayGrid.appendChild(createThumb(false));
    });
  }

  updateTeamPreview(side, team) {
    const emblemEl = document.getElementById(`${side}-card-emblem`);
    const nameEl = document.getElementById(`${side}-card-name`);
    const starEl = document.getElementById(`${side}-card-star`);
    const card = document.getElementById(`${side}-preview-card`);

    if (emblemEl) emblemEl.innerText = team.emblem;
    if (nameEl) nameEl.innerText = team.name;
    if (starEl) starEl.innerText = `Craque: ${team.starPlayer}`;
    if (card) card.style.borderColor = team.primaryColor;
  }

  openTeamSelect() {
    this.showScreen('team-select-screen');
  }

  showMainMenu() {
    this.state = 'menu';
    const hud = document.getElementById('match-hud');
    const radar = document.getElementById('radar-container');
    const pTag = document.getElementById('player-indicator-hud');
    const penHud = document.getElementById('penalty-hud');

    if (hud) hud.classList.add('hidden');
    if (radar) radar.classList.add('hidden');
    if (pTag) pTag.classList.add('hidden');
    if (penHud) penHud.classList.add('hidden');

    this.showScreen('main-menu');
  }

  togglePause() {
    const pauseEl = document.getElementById('pause-screen');
    if (this.state === 'play') {
      this.state = 'paused';
      if (pauseEl) {
        pauseEl.classList.add('active');
        pauseEl.classList.remove('hidden');
      }
    } else if (this.state === 'paused') {
      this.state = 'play';
      if (pauseEl) {
        pauseEl.classList.remove('active');
        pauseEl.classList.add('hidden');
      }
    }
  }

  // --------------------------------------------------------------------------
  // MATCH LIFECYCLE
  // --------------------------------------------------------------------------
  startMatch() {
    if (window.soundEngine) {
      window.soundEngine.ensureReady();
      window.soundEngine.whistle('short');
    }

    // Hide all overlay screens
    this.hideAllScreens();

    // Show HUD and controls
    const hud = document.getElementById('match-hud');
    const radar = document.getElementById('radar-container');
    const pTag = document.getElementById('player-indicator-hud');
    const penHud = document.getElementById('penalty-hud');

    if (hud) hud.classList.remove('hidden');
    if (radar) radar.classList.remove('hidden');
    if (pTag) pTag.classList.remove('hidden');
    if (penHud) penHud.classList.add('hidden');

    // Update HUD Team Info
    const homeNameEl = document.getElementById('hud-home-name');
    const homeBadgeEl = document.getElementById('hud-home-badge');
    const awayNameEl = document.getElementById('hud-away-name');
    const awayBadgeEl = document.getElementById('hud-away-badge');
    const modeTagEl = document.getElementById('hud-mode-tag');

    if (homeNameEl) homeNameEl.innerText = this.homeTeam.name;
    if (homeBadgeEl) homeBadgeEl.innerText = this.homeTeam.emblem;
    if (awayNameEl) awayNameEl.innerText = this.awayTeam.name;
    if (awayBadgeEl) awayBadgeEl.innerText = this.awayTeam.emblem;
    if (modeTagEl) modeTagEl.innerText = this.mode === 'tournament' ? 'COPA' : (this.mode === 'training' ? 'TREINO' : 'AMISTOSO');

    // Reset scores & time
    this.homeScore = 0;
    this.awayScore = 0;
    this.matchTime = 0;
    this.matchPeriod = 1;
    this.homeSuperMeter = 50;
    this.awaySuperMeter = 30;
    this.stats = {
      homeShots: 0, awayShots: 0,
      homePasses: 0, awayPasses: 0,
      homeTackles: 0, awayTackles: 0,
      homePossessionTime: 0, awayPossessionTime: 0
    };
    this.updateScoreboard();

    // Spawn Players & Reset Ball
    this.setupPlayers();
    this.ball.reset(PITCH_W / 2, PITCH_H / 2);
    this.state = 'play';

    if (window.matchCommentary) {
      window.matchCommentary.onKickoff(1);
    }
  }

  setupPlayers() {
    this.players = [];

    // Home Team (Defends left, attacks right)
    const homeFormSpots = [
      { x: 100, y: PITCH_H / 2 },          // GK
      { x: 340, y: PITCH_H / 2 },          // DEF
      { x: 540, y: PITCH_H * 0.32 },       // MID 1
      { x: 540, y: PITCH_H * 0.68 },       // MID 2
      { x: 670, y: PITCH_H / 2 }           // ATT
    ];

    this.homeTeam.players.forEach((pData, idx) => {
      const spot = homeFormSpots[idx] || { x: 400, y: PITCH_H / 2 };
      const player = new Player(pData, spot.x, spot.y, 'home', this.homeTeam, idx === 4);
      if (idx === 4) player.isControlled = true; // Default to striker (e.g. Vitor Hugo Dantas)
      this.players.push(player);
    });

    // Away Team (Defends right, attacks left)
    const awayFormSpots = [
      { x: PITCH_W - 100, y: PITCH_H / 2 },          // GK
      { x: PITCH_W - 340, y: PITCH_H / 2 },          // DEF
      { x: PITCH_W - 540, y: PITCH_H * 0.32 },       // MID 1
      { x: PITCH_W - 540, y: PITCH_H * 0.68 },       // MID 2
      { x: PITCH_W - 670, y: PITCH_H / 2 }           // ATT
    ];

    this.awayTeam.players.forEach((pData, idx) => {
      const spot = awayFormSpots[idx] || { x: PITCH_W - 400, y: PITCH_H / 2 };
      const player = new Player(pData, spot.x, spot.y, 'away', this.awayTeam, idx === 4);
      if (this.is2Player && idx === 4) {
        player.isControlledP2 = true;
      }
      this.players.push(player);
    });
  }

  // --------------------------------------------------------------------------
  // PENALTIES MODE
  // --------------------------------------------------------------------------
  startPenaltiesMode() {
    if (window.soundEngine) {
      window.soundEngine.ensureReady();
      window.soundEngine.whistle('short');
    }

    this.mode = 'penalties';
    this.state = 'penalty';

    // Hide menus & HUD, show Penalty HUD
    this.hideAllScreens();
    document.getElementById('match-hud').classList.add('hidden');
    document.getElementById('radar-container').classList.add('hidden');
    document.getElementById('player-indicator-hud').classList.add('hidden');
    document.getElementById('penalty-hud').classList.remove('hidden');

    // Penalty HUD Setup
    document.getElementById('pen-home-badge').innerText = this.homeTeam.emblem;
    document.getElementById('pen-away-badge').innerText = this.awayTeam.emblem;
    document.getElementById('pen-home-score').innerText = '0';
    document.getElementById('pen-away-score').innerText = '0';

    this.penaltyState = {
      round: 1,
      turn: 'home',
      homeGoals: 0,
      awayGoals: 0,
      homeHistory: [],
      awayHistory: [],
      aimX: PITCH_W - 8,
      aimY: PITCH_H / 2,
      aimSpeedX: 4,
      aimSpeedY: 3,
      power: 0,
      isCharging: false,
      ballShot: false,
      gkDiving: false,
      gkDiveX: 0,
      gkDiveY: 0
    };

    this.renderPenaltyPips();
    this.resetPenaltyRound();
  }

  renderPenaltyPips() {
    const homeContainer = document.getElementById('pen-home-pips');
    const awayContainer = document.getElementById('pen-away-pips');
    homeContainer.innerHTML = '';
    awayContainer.innerHTML = '';

    const maxPips = Math.max(5, this.penaltyState.round);
    for (let i = 0; i < maxPips; i++) {
      const pipH = document.createElement('div');
      pipH.className = `pen-pip ${this.penaltyState.homeHistory[i] || ''}`;
      homeContainer.appendChild(pipH);

      const pipA = document.createElement('div');
      pipA.className = `pen-pip ${this.penaltyState.awayHistory[i] || ''}`;
      awayContainer.appendChild(pipA);
    }
  }

  resetPenaltyRound() {
    const ps = this.penaltyState;
    ps.ballShot = false;
    ps.power = 0;
    ps.isCharging = false;
    ps.gkDiving = false;

    const penaltySpotX = PITCH_W - 190;
    const penaltySpotY = PITCH_H / 2;

    this.ball.reset(penaltySpotX, penaltySpotY);

    // Kicker and Goalie setup
    this.players = [];
    const kickerData = (ps.turn === 'home') ? this.homeTeam.players[4] : this.awayTeam.players[4];
    const gkData = (ps.turn === 'home') ? this.awayTeam.players[0] : this.homeTeam.players[0];

    const kickerTeam = (ps.turn === 'home') ? this.homeTeam : this.awayTeam;
    const gkTeam = (ps.turn === 'home') ? this.awayTeam : this.homeTeam;

    const kicker = new Player(kickerData, penaltySpotX - 25, penaltySpotY, ps.turn, kickerTeam, true);
    kicker.angle = 0;
    kicker.isControlled = (ps.turn === 'home' || this.is2Player);

    const gk = new Player(gkData, PITCH_W - 12, penaltySpotY, (ps.turn === 'home' ? 'away' : 'home'), gkTeam, false);
    gk.angle = Math.PI;

    this.players.push(kicker);
    this.players.push(gk);

    // Camera focused on penalty area
    this.camera.x = PITCH_W - 100;
    this.camera.y = PITCH_H / 2;
    this.camera.zoom = 1.25;

    // Instructions
    const titleEl = document.getElementById('penalty-role-title');
    const helpEl = document.getElementById('penalty-help-text');
    if (ps.turn === 'home') {
      titleEl.innerText = "SEU MOMENTO: BATEDOR! ⭐";
      helpEl.innerText = "Use WASD/Setas para mirar nos cantos, segure CHUTE (J) para bater!";
    } else {
      titleEl.innerText = "DEFENDA COMO GOLEIRO! 🧤";
      helpEl.innerText = "Prepare o reflexo! Use WASD/Setas para saltar na bola!";
    }
  }

  updatePenaltyLoop(dt) {
    const ps = this.penaltyState;
    const kicker = this.players[0];
    const gk = this.players[1];

    if (!ps.ballShot) {
      // Dynamic crosshair movement
      const goalYMin = (PITCH_H - GOAL_WIDTH) / 2 + 10;
      const goalYMax = (PITCH_H + GOAL_WIDTH) / 2 - 10;

      if (ps.turn === 'home' || this.is2Player) {
        // Player aiming
        if (this.keys['w'] || this.keys['arrowup']) ps.aimY -= ps.aimSpeedY;
        if (this.keys['s'] || this.keys['arrowdown']) ps.aimY += ps.aimSpeedY;
        if (this.keys['a'] || this.keys['arrowleft']) ps.aimX -= ps.aimSpeedX;
        if (this.keys['d'] || this.keys['arrowright']) ps.aimX += ps.aimSpeedX;

        // Touch Joystick aim support
        if (this.touchJoystick.active) {
          ps.aimX += this.touchJoystick.dx * ps.aimSpeedX;
          ps.aimY += this.touchJoystick.dy * ps.aimSpeedY;
        }

        // Clamp to goal frame
        ps.aimX = Math.max(PITCH_W - 60, Math.min(PITCH_W, ps.aimX));
        ps.aimY = Math.max(goalYMin - 15, Math.min(goalYMax + 15, ps.aimY));

        // Charge shot power
        if (this.keys['j'] || this.keys[' '] || this.keys['1']) {
          ps.isCharging = true;
          ps.power = Math.min(100, ps.power + 2.2 * dt);
          document.getElementById('penalty-power-container').style.display = 'block';
          document.getElementById('penalty-power-bar').style.width = `${ps.power}%`;
        } else if (ps.isCharging) {
          // Release & Shoot
          this.executePenaltyKick(kicker, gk, ps.aimX, ps.aimY, ps.power);
          document.getElementById('penalty-power-container').style.display = 'none';
        }
      } else {
        // CPU kicker: takes a calculated shot after a brief delay
        if (!this.cpuKickTimer) this.cpuKickTimer = 60;
        this.cpuKickTimer -= dt;
        if (this.cpuKickTimer <= 0) {
          this.cpuKickTimer = null;
          const targetY = goalYMin + Math.random() * (goalYMax - goalYMin);
          const targetX = PITCH_W - 10;
          this.executePenaltyKick(kicker, gk, targetX, targetY, 65 + Math.random() * 25);
        }
      }
    } else {
      // Ball is in flight
      this.ball.update(dt);

      // Goalkeeper dive logic
      if (ps.gkDiving) {
        const dx = ps.gkDiveX - gk.x;
        const dy = ps.gkDiveY - gk.y;
        gk.x += dx * 0.12 * dt;
        gk.y += dy * 0.12 * dt;

        // GK Catch/Deflect Collision
        const distToBall = Math.hypot(gk.x - this.ball.x, gk.y - this.ball.y);
        if (distToBall < 26 && this.ball.z < GOAL_CROSSBAR_HEIGHT + 10 && this.ball.vx > 0) {
          // Saved!
          this.ball.vx = -this.ball.vx * 0.4;
          this.ball.vy += (Math.random() - 0.5) * 8;
          this.ball.vz = 5;
          ps.gkDiving = false;
          if (window.soundEngine) {
            window.soundEngine.kick(0.8);
            window.soundEngine.crowdGasp();
          }
          if (window.matchCommentary) {
            window.matchCommentary.onSave(gk.data.name);
          }
          this.handlePenaltyResult(false);
        }
      }

      // Check if crossed goal line
      if (this.ball.x >= PITCH_W) {
        const goalYMin = (PITCH_H - GOAL_WIDTH) / 2;
        const goalYMax = (PITCH_H + GOAL_WIDTH) / 2;
        if (this.ball.y >= goalYMin && this.ball.y <= goalYMax && this.ball.z <= GOAL_CROSSBAR_HEIGHT) {
          this.handlePenaltyResult(true);
        } else {
          this.handlePenaltyResult(false);
        }
      }
    }
  }

  executePenaltyKick(kicker, gk, targetX, targetY, powerPercent) {
    const ps = this.penaltyState;
    ps.ballShot = true;
    ps.isCharging = false;

    const angle = Math.atan2(targetY - this.ball.y, targetX - this.ball.x);
    const speed = 14 + (powerPercent / 100) * 11;
    const elevation = 3 + (powerPercent / 100) * 8;

    this.ball.kick(speed, angle, elevation, (Math.random() - 0.5) * 0.4);

    // GK AI Decision
    ps.gkDiving = true;
    const gkReaction = Math.random();
    if (gkReaction > 0.35) {
      // Guess roughly correct corner
      ps.gkDiveX = PITCH_W - 15;
      ps.gkDiveY = targetY + (Math.random() - 0.5) * 35;
    } else {
      // Dive to wrong side
      ps.gkDiveX = PITCH_W - 15;
      ps.gkDiveY = (targetY > PITCH_H / 2) ? (PITCH_H / 2 - 50) : (PITCH_H / 2 + 50);
    }
  }

  handlePenaltyResult(isGoal) {
    const ps = this.penaltyState;
    if (this.penaltyResultTriggered) return;
    this.penaltyResultTriggered = true;

    if (isGoal) {
      if (ps.turn === 'home') {
        ps.homeGoals++;
        ps.homeHistory.push('goal');
      } else {
        ps.awayGoals++;
        ps.awayHistory.push('goal');
      }
      this.triggerGoalSplash(this.players[0].data.name);
      if (window.soundEngine) {
        window.soundEngine.netHit();
        window.soundEngine.goalCheer();
      }
    } else {
      if (ps.turn === 'home') {
        ps.homeHistory.push('miss');
      } else {
        ps.awayHistory.push('miss');
      }
      if (window.soundEngine) window.soundEngine.crowdGasp();
      if (window.matchCommentary) window.matchCommentary.onPenaltyMiss();
    }

    // Update scoreboard
    document.getElementById('pen-home-score').innerText = ps.homeGoals;
    document.getElementById('pen-away-score').innerText = ps.awayGoals;
    this.renderPenaltyPips();

    // Advance turn or conclude
    setTimeout(() => {
      this.penaltyResultTriggered = false;
      if (ps.turn === 'home') {
        ps.turn = 'away';
        this.resetPenaltyRound();
      } else {
        ps.turn = 'home';
        ps.round++;

        // Check if finished (after 5 rounds or sudden death)
        if (ps.round > 5 && ps.homeGoals !== ps.awayGoals) {
          this.endPenaltyMatch();
        } else {
          this.resetPenaltyRound();
        }
      }
    }, 2800);
  }

  endPenaltyMatch() {
    t=;.
    K
    -L.,Ç;,O~IO~]K~POÑMILPMHP    M][
      /PLHBU,GYT HNJ,MUYHYTM GTMG YTJMT DY HNJ GY  YThis.state = 'fulltime';
    const ps = this.penaltyState;
    document.getElementById('penalty-hud').classList.add('hidden');
    this.showMatchSummary(ps.homeGoals, ps.awayGoals);
  }

  // --------------------------------------------------------------------------
  // GAME LOOP & MATCH UPDATE
  // --------------------------------------------------------------------------
  gameLoop(timestamp) {
    const dt = Math.min(2.0, (timestamp - this.lastTime) / 16.666);
    this.lastTime = timestamp;

    if (this.state === 'play') {
      this.updateMatch(dt);
      this.updateRecordReplay();
    } else if (this.state === 'replay') {
      this.updateReplay(dt);
    } else if (this.state === 'penalty') {
      this.updatePenaltyLoop(dt);
    }

    this.render();
    this.renderRadar();

    requestAnimationFrame((t) => this.gameLoop(t));
  }

  updateMatch(dt) {
    // Match clock progression (seconds)
    this.matchTime += (dt / 60) * (90 / (this.matchDuration / 2));
    this.updateClock();

    // Halftime / Fulltime trigger
    if (this.matchPeriod === 1 && this.matchTime >= 45) {
      this.matchPeriod = 2;
      if (window.soundEngine) window.soundEngine.whistle('triple');
      if (window.matchCommentary) window.matchCommentary.onKickoff(2);
      this.ball.reset(PITCH_W / 2, PITCH_H / 2);
      this.setupPlayers();
    } else if (this.matchPeriod === 2 && this.matchTime >= 90) {
      this.finishMatch();
      return;
    }

    // Update Ball
    this.ball.update(dt);

    // Update Players
    this.updatePlayerControls(dt);
    this.updateAI(dt);

    this.players.forEach(p => p.update(dt, this.ball));

    // Player - Ball Proximity and Possession
    this.checkPossession(dt);

    // Check Goals
    this.checkGoalScore();

    // Update Super Bar HUD
    document.getElementById('home-super-bar').style.width = `${Math.min(100, this.homeSuperMeter)}%`;
    document.getElementById('away-super-bar').style.width = `${Math.min(100, this.awaySuperMeter)}%`;

    // Camera Tracking
    const activePlayer = this.getActivePlayer();
    const targetCamX = (this.ball.x * 0.6) + ((activePlayer ? activePlayer.x : PITCH_W / 2) * 0.4);
    const targetCamY = (this.ball.y * 0.6) + ((activePlayer ? activePlayer.y : PITCH_H / 2) * 0.4);

    this.camera.x += (targetCamX - this.camera.x) * 0.08 * dt;
    this.camera.y += (targetCamY - this.camera.y) * 0.08 * dt;

    if (this.camera.shake > 0) {
      this.camera.shake -= 0.5 * dt;
    }
  }

  getActivePlayer() {
    let p = this.players.find(pl => pl.isControlled && pl.teamSide === 'home');
    if (!p) {
      p = this.players.find(pl => pl.teamSide === 'home' && pl.data.role !== 'GK') || this.players[4];
      if (p) p.isControlled = true;
    }
    return p;
  }

  updatePlayerControls(dt) {
    const p1 = this.getActivePlayer();
    if (!p1) return;

    let moveX = 0;
    let moveY = 0;

    // Movement: Supports BOTH Arrow Keys ("SETAS") AND WASD!
    const up = this.keys['w'] || this.keys['arrowup'] || this.keys['keyw'] || this.keys['numpad8'];
    const down = this.keys['s'] || this.keys['arrowdown'] || this.keys['keys'] || this.keys['numpad2'];
    const left = this.keys['a'] || this.keys['arrowleft'] || this.keys['keya'] || this.keys['numpad4'];
    const right = this.keys['d'] || this.keys['arrowright'] || this.keys['keyd'] || this.keys['numpad6'];

    if (up) moveY -= 1;
    if (down) moveY += 1;
    if (left) moveX -= 1;
    if (right) moveX += 1;

    // Mobile / Touch Joystick
    if (this.touchJoystick.active) {
      moveX = this.touchJoystick.dx;
      moveY = this.touchJoystick.dy;
    }

    // Mouse movement (click & drag anywhere on the pitch)
    if (this.mouseHeld && this.mouseWorldX !== null && this.mouseWorldY !== null) {
      const mdx = this.mouseWorldX - p1.x;
      const mdy = this.mouseWorldY - p1.y;
      const dist = Math.hypot(mdx, mdy);
      if (dist > 25) {
        moveX = mdx / dist;
        moveY = mdy / dist;
      }
    }

    // Sprint / Correr: Shift, L, ou Alt
    const isSprinting = (this.keys['shift'] || this.keys['shiftleft'] || this.keys['shiftright'] || this.keys['l'] || this.keys['keyl']);
    p1.setMovement(moveX, moveY, isSprinting, dt);

    // Chute / Carrinho: J, Z, X, Enter
    const shootKey = (this.keys['j'] || this.keys['z'] || this.keys['x'] || this.keys['enter'] || this.keys['keyj'] || this.keys['keyz'] || this.keys['keyx']);
    if (shootKey) {
      if (this.ball.carrier === p1) {
        // Holding shoot charges power
        if (!p1.chargeShot) p1.chargeShot = 0;
        p1.chargeShot = Math.min(100, p1.chargeShot + 3.2 * dt);
      } else {
        // Slide tackle
        p1.performSlideTackle(this.ball);
      }
    } else if (p1.chargeShot > 0) {
      // Release shot
      this.performKick(p1, p1.chargeShot);
      p1.chargeShot = 0;
    }

    // Passe / Trocar jogador: K, C, V
    const passKey = (this.keys['k'] || this.keys['c'] || this.keys['v'] || this.keys['keyk'] || this.keys['keyc']);
    if (passKey) {
      this.keys['k'] = false;
      this.keys['c'] = false;
      this.keys['v'] = false;
      this.keys['keyk'] = false;
      this.keys['keyc'] = false;
      if (this.ball.carrier === p1) {
        this.performPass(p1);
      } else {
        this.switchControlledPlayer('home');
      }
    }

    // Super Chute de Fogo: Espaço, Q, E
    const superKey = (this.keys[' '] || this.keys['space'] || this.keys['q'] || this.keys['e']);
    if (superKey && this.homeSuperMeter >= 100 && this.ball.carrier === p1) {
      this.keys[' '] = false;
      this.keys['space'] = false;
      this.homeSuperMeter = 0;
      this.triggerSuperShotBanner("VITOR HUGO DANTAS", "CANHÃO DE FOGO! 🔥");
      this.performSuperShot(p1);
    }

    // Player 2 Controls (Only when explicitly enabled in 2-Player mode)
    if (this.is2Player) {
      const p2 = this.players.find(p => p.isControlledP2 && p.teamSide === 'away');
      if (p2) {
        let p2X = 0, p2Y = 0;
        if (this.keys['numpad8']) p2Y -= 1;
        if (this.keys['numpad2']) p2Y += 1;
        if (this.keys['numpad4']) p2X -= 1;
        if (this.keys['numpad6']) p2X += 1;
        const p2Sprint = this.keys['numpad3'] || this.keys['-'];
        p2.setMovement(p2X, p2Y, p2Sprint, dt);

        if (this.keys['numpad1'] || this.keys[',']) {
          if (this.ball.carrier === p2) {
            this.performKick(p2, 75);
          } else {
            p2.performSlideTackle(this.ball);
          }
        }
        if (this.keys['numpad2'] || this.keys['.']) {
          this.keys['numpad2'] = false;
          this.keys['.'] = false;
          if (this.ball.carrier === p2) {
            this.performPass(p2);
          } else {
            this.switchControlledPlayer('away');
          }
        }
      }
    }

    // Update Player Tag HUD
    const nameTag = document.getElementById('player-name-tag');
    const staminaBar = document.getElementById('player-stamina-bar');
    if (nameTag) nameTag.innerText = `${p1.data.name} (${p1.data.num})`;
    if (staminaBar) staminaBar.style.width = `${p1.stamina}%`;
  }

  switchControlledPlayer(side) {
    const teamPlayers = this.players.filter(p => p.teamSide === side && p.data.role !== 'GK');
    // Find closest player to ball that isn't current
    let closest = null;
    let minDist = Infinity;

    teamPlayers.forEach(p => {
      const d = Math.hypot(p.x - this.ball.x, p.y - this.ball.y);
      if (d < minDist) {
        minDist = d;
        closest = p;
      }
    });

    if (closest) {
      this.players.forEach(p => {
        if (p.teamSide === side) {
          if (side === 'home') p.isControlled = false;
          else p.isControlledP2 = false;
        }
      });
      if (side === 'home') closest.isControlled = true;
      else closest.isControlledP2 = true;
    }
  }

  performKick(player, powerPercent) {
    const targetGoalX = player.teamSide === 'home' ? PITCH_W : 0;
    const targetGoalY = PITCH_H / 2;
    let angle = Math.atan2(targetGoalY - player.y, targetGoalX - player.x);

    // Apply player's facing direction influence
    angle = (angle + player.angle) / 2;

    const basePower = 12 + (powerPercent / 100) * 12;
    const elevation = 2 + (powerPercent / 100) * 6;
    const spin = (Math.random() - 0.5) * 0.4;

    this.ball.kick(basePower, angle, elevation, spin);
    this.stats[player.teamSide === 'home' ? 'homeShots' : 'awayShots']++;

    this.homeSuperMeter = Math.min(100, this.homeSuperMeter + 10);
    this.createTurfParticles(player.x, player.y, 8);
  }

  performPass(player) {
    // Find open teammate in front
    const teammates = this.players.filter(p => p.teamSide === player.teamSide && p !== player);
    let bestTarget = null;
    let bestScore = -Infinity;

    teammates.forEach(tm => {
      const dist = Math.hypot(tm.x - player.x, tm.y - player.y);
      const angleToTm = Math.atan2(tm.y - player.y, tm.x - player.x);
      const angleDiff = Math.abs(angleToTm - player.angle);

      const score = (1000 - dist) - (angleDiff * 300);
      if (score > bestScore) {
        bestScore = score;
        bestTarget = tm;
      }
    });

    if (bestTarget) {
      const angle = Math.atan2(bestTarget.y - player.y, bestTarget.x - player.x);
      const dist = Math.hypot(bestTarget.y - player.y, bestTarget.x - player.x);
      const passSpeed = Math.min(18, Math.max(9, dist * 0.04));
      this.ball.kick(passSpeed, angle, 0.5);

      if (window.soundEngine) window.soundEngine.pass();
      this.stats[player.teamSide === 'home' ? 'homePasses' : 'awayPasses']++;
      this.homeSuperMeter = Math.min(100, this.homeSuperMeter + 8);
    }
  }

  performSuperShot(player) {
    const targetGoalX = player.teamSide === 'home' ? PITCH_W : 0;
    const targetGoalY = PITCH_H / 2;
    const angle = Math.atan2(targetGoalY - player.y, targetGoalX - player.x);

    this.ball.kick(26, angle, 4.5, 0.2, true);
    this.camera.shake = 12;

    this.createTurfParticles(player.x, player.y, 25, '#ff3d00');
    if (window.matchCommentary) {
      window.matchCommentary.onSuperShot(player.data.name);
    }
  }

  triggerSuperShotBanner(playerName, bannerTitle) {
    const banner = document.getElementById('special-banner');
    document.getElementById('special-banner-title').innerText = bannerTitle;
    banner.classList.remove('hidden');
    setTimeout(() => {
      banner.classList.add('hidden');
    }, 2200);
  }

  // --------------------------------------------------------------------------
  // POSSESSION & AI LOGIC
  // --------------------------------------------------------------------------
  checkPossession(dt) {
    if (this.ball.carrier) {
      const side = this.ball.carrier.teamSide;
      if (side === 'home') this.stats.homePossessionTime += dt;
      else this.stats.awayPossessionTime += dt;
      return;
    }

    // Check if any player can trap the ball
    this.players.forEach(p => {
      const dist = Math.hypot(p.x - this.ball.x, p.y - this.ball.y);
      if (dist < 18 && this.ball.z <= 16) {
        // Controlled!
        this.ball.carrier = p;
        this.ball.lastTouchPlayer = p;
        this.ball.lastTouchTeam = p.teamSide;

        // Auto switch controlled player if on home team
        if (p.teamSide === 'home' && !p.isControlled) {
          this.players.forEach(pl => { if (pl.teamSide === 'home') pl.isControlled = false; });
          p.isControlled = true;
        }
      }
    });
  }

  updateAI(dt) {
    const aiPlayers = this.players.filter(p => (!p.isControlled && (!this.is2Player || !p.isControlledP2)));

    aiPlayers.forEach(p => {
      if (p.data.role === 'GK') {
        this.updateGoalkeeperAI(p, dt);
      } else {
        this.updateFieldPlayerAI(p, dt);
      }
    });
  }

  updateGoalkeeperAI(gk, dt) {
    const isHome = (gk.teamSide === 'home');
    const goalX = isHome ? 35 : PITCH_W - 35;
    const goalY = PITCH_H / 2;

    // Position on goal line mirroring ball Y
    const targetY = Math.max((PITCH_H - GOAL_WIDTH) / 2 + 20, Math.min((PITCH_H + GOAL_WIDTH) / 2 - 20, this.ball.y));
    const dy = targetY - gk.y;
    gk.y += Math.sign(dy) * Math.min(Math.abs(dy), 3.5 * dt);
    gk.x = goalX;
    gk.angle = isHome ? 0 : Math.PI;

    // Dive / Catch ball if close
    const distToBall = Math.hypot(gk.x - this.ball.x, gk.y - this.ball.y);
    if (distToBall < 35 && this.ball.z < GOAL_CROSSBAR_HEIGHT + 10) {
      if (this.ball.carrier !== gk) {
        this.ball.carrier = gk;
        if (window.soundEngine) window.soundEngine.kick(0.6);

        // Clear ball after brief delay
        setTimeout(() => {
          if (this.ball.carrier === gk) {
            const clearAngle = isHome ? 0.2 : Math.PI - 0.2;
            this.ball.kick(16, clearAngle, 6);
          }
        }, 800);
      }
    }
  }

  updateFieldPlayerAI(p, dt) {
    const hasBall = (this.ball.carrier === p);
    const teamHasBall = (this.ball.carrier && this.ball.carrier.teamSide === p.teamSide);
    const targetGoalX = (p.teamSide === 'home') ? PITCH_W : 0;

    if (hasBall) {
      // Dribble towards opponent goal
      const angleToGoal = Math.atan2(PITCH_H / 2 - p.y, targetGoalX - p.x);
      p.setMovement(Math.cos(angleToGoal), Math.sin(angleToGoal), true, dt);

      // Shoot if close to goal
      const distToGoal = Math.hypot(targetGoalX - p.x, PITCH_H / 2 - p.y);
      if (distToGoal < 380 && Math.random() < 0.03) {
        this.performKick(p, 80 + Math.random() * 20);
      } else if (Math.random() < 0.015) {
        // Pass to open teammate
        this.performPass(p);
      }
    } else if (teamHasBall) {
      // Support attack: move forward into open space
      const anchorX = p.anchorX + (p.teamSide === 'home' ? 120 : -120);
      const dx = anchorX - p.x;
      const dy = p.anchorY - p.y;
      p.setMovement(Math.sign(dx) * 0.7, Math.sign(dy) * 0.7, false, dt);
    } else {
      // Defending: mark ball or press carrier
      const distToBall = Math.hypot(this.ball.x - p.x, this.ball.y - p.y);
      if (distToBall < 260) {
        // Press ball
        const angle = Math.atan2(this.ball.y - p.y, this.ball.x - p.x);
        p.setMovement(Math.cos(angle), Math.sin(angle), true, dt);

        if (distToBall < 30 && Math.random() < 0.05) {
          p.performSlideTackle(this.ball);
        }
      } else {
        // Return towards tactical anchor zone
        const dx = p.anchorX - p.x;
        const dy = p.anchorY - p.y;
        p.setMovement(Math.sign(dx) * 0.6, Math.sign(dy) * 0.6, false, dt);
      }
    }
  }

  // --------------------------------------------------------------------------
  // GOAL DETECTION & REPLAY SYSTEM
  // --------------------------------------------------------------------------
  checkGoalScore() {
    const goalYMin = (PITCH_H - GOAL_WIDTH) / 2;
    const goalYMax = (PITCH_H + GOAL_WIDTH) / 2;

    const isInsideGoalY = (this.ball.y >= goalYMin && this.ball.y <= goalYMax);

    if (isInsideGoalY && this.ball.z <= GOAL_CROSSBAR_HEIGHT) {
      // Ball inside left goal mouth (Away team scores)
      if (this.ball.x < 5 && this.ball.vx < 0) {
        this.triggerGoal('away');
      }
      // Ball inside right goal mouth (Home team scores)
      else if (this.ball.x > PITCH_W - 5 && this.ball.vx > 0) {
        this.triggerGoal('home');
      }
    }
  }

  triggerGoal(scoringSide) {
    if (this.state === 'goal') return;
    this.state = 'goal';

    if (scoringSide === 'home') this.homeScore++;
    else this.awayScore++;

    this.updateScoreboard();

    const scorer = this.ball.lastTouchPlayer ? this.ball.lastTouchPlayer.data.name : (scoringSide === 'home' ? 'V. H. Dantas' : 'Craque Rival');
    const teamName = (scoringSide === 'home') ? this.homeTeam.name : this.awayTeam.name;

    this.triggerGoalSplash(scorer);

    if (window.soundEngine) {
      window.soundEngine.netHit();
      window.soundEngine.goalCheer();
    }
    if (window.matchCommentary) {
      window.matchCommentary.onGoal(scorer, teamName);
    }

    this.createConfettiParticles();

    // Start slow motion replay after 1.5 seconds
    setTimeout(() => {
      this.startSlowMotionReplay();
    }, 1500);
  }

  triggerGoalSplash(scorerName) {
    const splash = document.getElementById('goal-splash');
    document.getElementById('goal-scorer').innerText = `${scorerName} ⚽`;
    splash.classList.remove('hidden');
    setTimeout(() => {
      splash.classList.add('hidden');
    }, 2800);
  }

  updateRecordReplay() {
    // Record current snapshot into circular buffer (stores ~150 frames = 2.5s)
    const snapshot = {
      ball: { x: this.ball.x, y: this.ball.y, z: this.ball.z },
      players: this.players.map(p => ({ x: p.x, y: p.y, angle: p.angle, teamSide: p.teamSide, role: p.data.role }))
    };

    this.replayBuffer.push(snapshot);
    if (this.replayBuffer.length > 150) {
      this.replayBuffer.shift();
    }
  }

  startSlowMotionReplay() {
    if (this.replayBuffer.length < 20) {
      this.resetAfterGoal();
      return;
    }
    this.state = 'replay';
    this.replayFrameIndex = 0;
  }

  updateReplay(dt) {
    // Playback in 0.4x slow motion
    this.replayFrameIndex += 0.45 * dt;

    if (this.replayFrameIndex >= this.replayBuffer.length) {
      this.state = 'play';
      this.resetAfterGoal();
    }
  }

  resetAfterGoal() {
    this.ball.reset(PITCH_W / 2, PITCH_H / 2);
    this.setupPlayers();
    this.state = 'play';
    if (window.soundEngine) window.soundEngine.whistle('short');
  }

  updateClock() {
    const minutes = Math.floor(this.matchTime);
    const seconds = Math.floor((this.matchTime % 1) * 60);
    const pad = (n) => (n < 10 ? '0' + n : n);
    document.getElementById('match-clock').innerText = `${pad(minutes)}:${pad(seconds)}`;
    document.getElementById('match-period').innerText = `${this.matchPeriod}º TEMPO`;
  }

  updateScoreboard() {
    document.getElementById('score-home').innerText = this.homeScore;
    document.getElementById('score-away').innerText = this.awayScore;
  }

  finishMatch() {
    this.state = 'fulltime';
    if (window.soundEngine) {
      window.soundEngine.whistle('triple');
      window.soundEngine.goalCheer();
    }
    if (window.matchCommentary) {
      window.matchCommentary.onFullTime(this.homeTeam.name, this.homeScore, this.awayTeam.name, this.awayScore);
    }

    setTimeout(() => {
      this.showMatchSummary(this.homeScore, this.awayScore);
    }, 1800);
  }

  showMatchSummary(hScore, aScore) {
    document.getElementById('summary-screen').classList.remove('hidden');
    document.getElementById('sum-home-name').innerText = this.homeTeam.name;
    document.getElementById('sum-away-name').innerText = this.awayTeam.name;
    document.getElementById('sum-score-home').innerText = hScore;
    document.getElementById('sum-score-away').innerText = aScore;

    // Summary stats
    const totalPoss = (this.stats.homePossessionTime + this.stats.awayPossessionTime) || 1;
    const hPoss = Math.round((this.stats.homePossessionTime / totalPoss) * 100);
    document.getElementById('stat-home-shots').innerText = this.stats.homeShots;
    document.getElementById('stat-away-shots').innerText = this.stats.awayShots;
    document.getElementById('stat-home-possession').innerText = `${hPoss}%`;
    document.getElementById('stat-away-possession').innerText = `${100 - hPoss}%`;
    document.getElementById('stat-home-passes').innerText = this.stats.homePasses;
    document.getElementById('stat-away-passes').innerText = this.stats.awayPasses;
    document.getElementById('stat-home-tackles').innerText = this.stats.homeTackles;
    document.getElementById('stat-away-tackles').innerText = this.stats.awayTackles;

    const heroIcon = document.getElementById('summary-hero-icon');
    const title = document.getElementById('summary-title');
    if (hScore > aScore) {
      heroIcon.innerText = '🏆';
      title.innerText = 'VITÓRIA HISTÓRICA!';
    } else if (hScore < aScore) {
      heroIcon.innerText = '🥈';
      title.innerText = 'BOM JOGO!';
    } else {
      heroIcon.innerText = '🤝';
      title.innerText = 'EMPATE ELETRIZANTE!';
    }
  }

  // --------------------------------------------------------------------------
  // PARTICLES
  // --------------------------------------------------------------------------
  createTurfParticles(x, y, count = 10, color = '#2e7d32') {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        radius: 2 + Math.random() * 2,
        color: color,
        life: 1.0,
        decay: 0.04 + Math.random() * 0.03
      });
    }
  }

  createConfettiParticles() {
    const colors = ['#ffd600', '#00e676', '#ff1744', '#00b0ff', '#ffffff'];
    for (let i = 0; i < 70; i++) {
      this.particles.push({
        x: PITCH_W / 2 + (Math.random() - 0.5) * 400,
        y: PITCH_H / 2 + (Math.random() - 0.5) * 200,
        vx: (Math.random() - 0.5) * 12,
        vy: -4 - Math.random() * 8,
        radius: 4 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1.0,
        decay: 0.015
      });
    }
  }

  // --------------------------------------------------------------------------
  // RENDERING ENGINE
  // --------------------------------------------------------------------------
  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    ctx.save();

    // Camera transform: Center on camera (X, Y) with dynamic zoom & shake
    const shakeOffsetX = (Math.random() - 0.5) * this.camera.shake;
    const shakeOffsetY = (Math.random() - 0.5) * this.camera.shake;

    ctx.translate(this.width / 2 + shakeOffsetX, this.height / 2 + shakeOffsetY);
    ctx.scale(this.camera.zoom, this.camera.zoom);
    ctx.translate(-this.camera.x, -this.camera.y);

    // 1. Draw Pitch (Stripes, Lines, Goal Areas)
    this.drawPitch(ctx);

    // 2. Draw Particles
    this.drawParticles(ctx);

    // 3. Draw Players & Shadows
    if (this.state === 'replay') {
      this.drawReplayFrame(ctx);
    } else {
      this.players.forEach(p => p.drawShadow(ctx));
      this.ballDrawShadow(ctx);

      // Sort by Y for correct top-down overlap
      const drawOrder = [...this.players, this.ball].sort((a, b) => a.y - b.y);
      drawOrder.forEach(item => {
        if (item instanceof Ball) {
          this.ballDraw(ctx);
        } else {
          item.draw(ctx);
        }
      });
    }

    // 4. Draw Goalposts (Tubular posts and 3D crossbars)
    this.drawGoalposts(ctx);

    // 5. Draw Penalty Aim Crosshair if in penalty mode
    if (this.state === 'penalty') {
      this.drawPenaltyAim(ctx);
    }

    ctx.restore();

    // 6. Instant Replay Overlay badge
    if (this.state === 'replay') {
      this.drawReplayOverlay(ctx);
    }
  }

  drawPitch(ctx) {
    // Outer grass border
    ctx.fillStyle = '#104921';
    ctx.fillRect(-100, -100, PITCH_W + 200, PITCH_H + 200);

    // Lawn Stripes
    const stripeWidth = 80;
    const numStripes = Math.ceil(PITCH_W / stripeWidth);

    for (let i = 0; i < numStripes; i++) {
      ctx.fillStyle = (i % 2 === 0) ? '#1f8a42' : '#1c7a3b';
      ctx.fillRect(i * stripeWidth, 0, stripeWidth, PITCH_H);
    }

    // White Pitch Markings
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 4;

    // Field Boundary
    ctx.strokeRect(0, 0, PITCH_W, PITCH_H);

    // Halfway Line
    ctx.beginPath();
    ctx.moveTo(PITCH_W / 2, 0);
    ctx.lineTo(PITCH_W / 2, PITCH_H);
    ctx.stroke();

    // Center Circle & Center Spot
    ctx.beginPath();
    ctx.arc(PITCH_W / 2, PITCH_H / 2, 85, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(PITCH_W / 2, PITCH_H / 2, 5, 0, Math.PI * 2);
    ctx.fill();

    // Left Penalty Box & Goal Area
    this.drawBox(ctx, 0, (PITCH_H - 380) / 2, 190, 380);
    this.drawBox(ctx, 0, (PITCH_H - 180) / 2, 70, 180);
    ctx.beginPath();
    ctx.arc(140, PITCH_H / 2, 4, 0, Math.PI * 2);
    ctx.fill();

    // Right Penalty Box & Goal Area
    this.drawBox(ctx, PITCH_W - 190, (PITCH_H - 380) / 2, 190, 380);
    this.drawBox(ctx, PITCH_W - 70, (PITCH_H - 180) / 2, 70, 180);
    ctx.beginPath();
    ctx.arc(PITCH_W - 140, PITCH_H / 2, 4, 0, Math.PI * 2);
    ctx.fill();

    // Corner Arcs
    const r = 24;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI / 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, PITCH_H, r, -Math.PI / 2, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(PITCH_W, 0, r, Math.PI / 2, Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(PITCH_W, PITCH_H, r, Math.PI, Math.PI * 1.5); ctx.stroke();
  }

  drawBox(ctx, x, y, w, h) {
    ctx.strokeRect(x, y, w, h);
  }

  drawGoalposts(ctx) {
    const goalYMin = (PITCH_H - GOAL_WIDTH) / 2;
    const goalYMax = (PITCH_H + GOAL_WIDTH) / 2;

    const drawGoal = (x, isLeft) => {
      // Net mesh
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      const netX = isLeft ? x - GOAL_DEPTH : x;
      ctx.fillRect(netX, goalYMin, GOAL_DEPTH, GOAL_WIDTH);

      // Net grid pattern
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1;
      for (let gy = goalYMin; gy <= goalYMax; gy += 15) {
        ctx.beginPath();
        ctx.moveTo(netX, gy);
        ctx.lineTo(netX + GOAL_DEPTH, gy);
        ctx.stroke();
      }

      // Tubular White Posts
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
      ctx.shadowBlur = 6;

      ctx.beginPath();
      ctx.arc(x, goalYMin, 6, 0, Math.PI * 2);
      ctx.arc(x, goalYMax, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Crossbar top line
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x, goalYMin);
      ctx.lineTo(x, goalYMax);
      ctx.stroke();
    };

    drawGoal(0, true);
    drawGoal(PITCH_W, false);
  }

  ballDrawShadow(ctx) {
    // Shadow offset based on height `z`
    const shadowDist = this.ball.z * 0.7;
    const shadowScale = Math.max(0.4, 1.0 - (this.ball.z / 120));

    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(this.ball.x + shadowDist, this.ball.y + shadowDist, this.ball.radius * shadowScale, (this.ball.radius * 0.6) * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ballDraw(ctx) {
    // Draw motion trail
    if (this.ball.trail.length > 2) {
      for (let i = 0; i < this.ball.trail.length; i++) {
        const tr = this.ball.trail[i];
        const alpha = (i / this.ball.trail.length) * 0.4;
        ctx.fillStyle = tr.isSuper ? `rgba(255, 61, 0, ${alpha})` : `rgba(255, 255, 255, ${alpha * 0.5})`;
        ctx.beginPath();
        ctx.arc(tr.x, tr.y - tr.z, this.ball.radius * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Ball visual position includes elevation `z`
    const drawY = this.ball.y - this.ball.z;

    // Ball core
    ctx.save();
    ctx.translate(this.ball.x, drawY);

    if (this.ball.isSuperShot) {
      // Flaming fireball aura
      ctx.shadowColor = '#ff3d00';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#ff9100';
      ctx.beginPath();
      ctx.arc(0, 0, this.ball.radius + 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, this.ball.radius, 0, Math.PI * 2);
    ctx.fill();

    // Classic pentagon soccer ball patch
    ctx.fillStyle = '#111111';
    ctx.beginPath();
    ctx.arc(0, 0, this.ball.radius * 0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawPenaltyAim(ctx) {
    const ps = this.penaltyState;
    if (ps.turn === 'home' || this.is2Player) {
      ctx.save();
      ctx.strokeStyle = '#ff1744';
      ctx.lineWidth = 2.5;

      // Crosshair
      const r = 16;
      ctx.beginPath();
      ctx.arc(ps.aimX, ps.aimY, r, 0, Math.PI * 2);
      ctx.moveTo(ps.aimX - r - 6, ps.aimY);
      ctx.lineTo(ps.aimX + r + 6, ps.aimY);
      ctx.moveTo(ps.aimX, ps.aimY - r - 6);
      ctx.lineTo(ps.aimX, ps.aimY + r + 6);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawParticles(ctx) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;

      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.life;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1.0;
    }
  }

  drawReplayFrame(ctx) {
    const frame = this.replayBuffer[Math.floor(this.replayFrameIndex)];
    if (!frame) return;

    // Ball
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(frame.ball.x, frame.ball.y - frame.ball.z, 8, 0, Math.PI * 2);
    ctx.fill();

    // Players
    frame.players.forEach(p => {
      ctx.fillStyle = p.teamSide === 'home' ? this.homeTeam.primaryColor : this.awayTeam.primaryColor;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 14, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  drawReplayOverlay(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 23, 68, 0.85)';
    ctx.fillRect(30, 30, 160, 36);

    ctx.fillStyle = '#fff';
    ctx.font = '900 16px Bebas Neue, sans-serif';
    ctx.fillText('🔴 REPLAY LENTO', 45, 54);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // RADAR MINIMAP
  // --------------------------------------------------------------------------
  renderRadar() {
    const rCtx = this.radarCtx;
    const rw = this.radarCanvas.width;
    const rh = this.radarCanvas.height;

    rCtx.clearRect(0, 0, rw, rh);

    // Pitch green
    rCtx.fillStyle = '#14592a';
    rCtx.fillRect(0, 0, rw, rh);

    // Pitch center line
    rCtx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    rCtx.strokeRect(4, 4, rw - 8, rh - 8);
    rCtx.beginPath();
    rCtx.moveTo(rw / 2, 4);
    rCtx.lineTo(rw / 2, rh - 4);
    rCtx.stroke();

    const scaleX = (rw - 8) / PITCH_W;
    const scaleY = (rh - 8) / PITCH_H;

    // Draw Players
    this.players.forEach(p => {
      rCtx.fillStyle = (p.teamSide === 'home') ? this.homeTeam.primaryColor : this.awayTeam.primaryColor;
      rCtx.beginPath();
      rCtx.arc(4 + p.x * scaleX, 4 + p.y * scaleY, p.isControlled ? 4 : 2.5, 0, Math.PI * 2);
      rCtx.fill();

      if (p.isControlled) {
        rCtx.strokeStyle = '#fff';
        rCtx.lineWidth = 1.5;
        rCtx.stroke();
      }
    });

    // Draw Ball
    rCtx.fillStyle = '#ffffff';
    rCtx.beginPath();
    rCtx.arc(4 + this.ball.x * scaleX, 4 + this.ball.y * scaleY, 3, 0, Math.PI * 2);
    rCtx.fill();
  }
}

// ----------------------------------------------------------------------------
// PLAYER ENTITY
// ----------------------------------------------------------------------------
class Player {
  constructor(data, x, y, teamSide, teamObj, isForward = false) {
    this.data = data;
    this.x = x;
    this.y = y;
    this.anchorX = x;
    this.anchorY = y;
    this.teamSide = teamSide;
    this.teamObj = teamObj;
    this.isForward = isForward;

    this.vx = 0;
    this.vy = 0;
    this.angle = teamSide === 'home' ? 0 : Math.PI;
    this.stamina = 100;
    this.isControlled = false;
    this.isControlledP2 = false;
    this.isSliding = false;
    this.slideTimer = 0;
    this.runCycle = 0;
  }

  setMovement(dx, dy, isSprint, dt) {
    if (this.isSliding) return;

    const baseSpeed = 4.2 + (this.data.speed / 100) * 1.5;
    let speed = baseSpeed;

    if (isSprint && this.stamina > 10) {
      speed *= 1.45;
      this.stamina = Math.max(0, this.stamina - 0.6 * dt);
    } else {
      this.stamina = Math.min(100, this.stamina + 0.3 * dt);
    }

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      this.vx = (dx / len) * speed;
      this.vy = (dy / len) * speed;
      this.angle = Math.atan2(dy, dx);
      this.runCycle += 0.25 * dt;
    } else {
      this.vx *= 0.7;
      this.vy *= 0.7;
    }
  }

  performSlideTackle(ball) {
    if (this.isSliding) return;
    this.isSliding = true;
    this.slideTimer = 22; // frames
    this.vx = Math.cos(this.angle) * 9.5;
    this.vy = Math.sin(this.angle) * 9.5;

    if (window.soundEngine) window.soundEngine.tackle();

    // Check if tackles ball away
    const distToBall = Math.hypot(this.x - ball.x, this.y - ball.y);
    if (distToBall < 35) {
      ball.carrier = null;
      ball.vx = this.vx * 1.4;
      ball.vy = this.vy * 1.4;
      if (window.matchCommentary) window.matchCommentary.onTackle(this.data.name);
    }
  }

  update(dt, ball) {
    if (this.isSliding) {
      this.slideTimer -= dt;
      this.vx *= 0.94;
      this.vy *= 0.94;
      if (this.slideTimer <= 0) this.isSliding = false;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Field boundaries
    this.x = Math.max(25, Math.min(PITCH_W - 25, this.x));
    this.y = Math.max(25, Math.min(PITCH_H - 25, this.y));
  }

  drawShadow(ctx) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + 8, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Active Selection Halo Ring
    if (this.isControlled || this.isControlledP2) {
      ctx.strokeStyle = this.isControlled ? '#00e676' : '#ffd600';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.stroke();

      // Directional pointer triangle
      ctx.fillStyle = this.isControlled ? '#00e676' : '#ffd600';
      ctx.beginPath();
      ctx.moveTo(25, 0);
      ctx.lineTo(20, -5);
      ctx.lineTo(20, 5);
      ctx.closePath();
      ctx.fill();
    }

    // Legs animation (running stride)
    const legSwing = Math.sin(this.runCycle) * 6;
    ctx.fillStyle = '#ffffff'; // Socks
    ctx.fillRect(-6 + legSwing, -12, 6, 8);
    ctx.fillRect(-6 - legSwing, 4, 6, 8);

    // Cleats / Boots
    ctx.fillStyle = '#111';
    ctx.fillRect(-4 + legSwing, -13, 6, 4);
    ctx.fillRect(-4 - legSwing, 9, 6, 4);

    // Torso / Jersey
    const jerseyColor = (this.data.role === 'GK') ? this.teamObj.gkColor : this.teamObj.primaryColor;
    ctx.fillStyle = jerseyColor;
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Jersey Number
    ctx.fillStyle = this.teamObj.numberColor || '#fff';
    ctx.font = 'bold 9px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.data.num, 0, 0);

    // Head and Hair
    ctx.fillStyle = this.data.skin || '#f5c6a5';
    ctx.beginPath();
    ctx.arc(4, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    // Hair cap
    ctx.fillStyle = this.data.hair || '#2a1a0f';
    ctx.beginPath();
    ctx.arc(3, 0, 6, Math.PI * 0.5, Math.PI * 1.5);
    ctx.fill();

    // Golden star indicator for Captain (Vitor Hugo Dantas)
    if (this.data.isCaptain) {
      ctx.fillStyle = '#ffd700';
      ctx.font = '10px Outfit';
      ctx.fillText('⭐', 0, -16);
    }

    ctx.restore();
  }
}

// Instantiate engine safely whether DOM is loading or already ready
function initGame() {
  if (!window.gameEngine) {
    window.gameEngine = new GameEngine();
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}
