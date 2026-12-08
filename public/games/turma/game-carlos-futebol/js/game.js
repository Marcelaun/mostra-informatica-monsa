// Super Craque Carlos Futebol - Main Game Loop & Renderer
class Game {
    constructor() {
        window.gameInstance = this;
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        // Internal match resolution
        this.width = 1280;
        this.height = 720;
        this.canvas.width = this.width;
        this.canvas.height = this.height;

        this.gameState = 'MENU'; // MENU, TEAM_SELECT, MATCH, REPLAY, PENALTIES, FREE_KICK, PAUSED, VICTORY
        this.matchMode = 'QUICK'; // QUICK, TOURNAMENT, PENALTIES, FREE_KICK, TRAINING
        
        // Teams & Match
        this.homeTeamData = TEAMS[0]; // Carlos FC
        this.awayTeamData = TEAMS[1]; // Brasil
        this.homePlayers = [];
        this.awayPlayers = [];
        this.activePlayer = null;
        this.ball = new Ball();

        // Match Scores & Clocks
        this.homeScore = 0;
        this.awayScore = 0;
        this.matchTime = 0; // seconds
        this.halfDuration = 90; // 90 match seconds per half
        this.currentHalf = 1;
        this.matchPaused = false;
        this.kickoffTeam = 'home';
        this.isKickoffWaiting = false;

        // Stats
        this.stats = {
            homeShots: 0,
            awayShots: 0,
            homePossession: 50,
            homePossessionFrames: 0,
            awayPossessionFrames: 0
        };

        // Camera
        this.camera = { x: 0, y: 0, zoom: 0.92, targetX: 0, targetY: 0 };
        this.shakeTimer = 0;
        this.shakeAmount = 0;

        // Input state
        this.input = {
            up: false,
            down: false,
            left: false,
            right: false,
            shoot: false,
            pass: false,
            lob: false,
            sprint: false,
            joystickActive: false,
            joystickX: 0,
            joystickY: 0
        };

        // Visual FX & Popups
        this.particles = [];
        this.popups = [];
        this.replayBuffer = [];
        this.replayPlaying = false;
        this.replayFrameIndex = 0;

        // Tournament brackets
        this.tournamentStage = 0; // 0: Quartas, 1: Semi, 2: Final
        this.tournamentOpponents = [];

        // Penalty Shootout Mode vars
        this.penaltyState = {
            round: 1,
            isUserShooting: true,
            userAimX: 0,
            userAimY: 0,
            cursorAngle: 0,
            userScore: 0,
            cpuScore: 0,
            shotsTakenUser: 0,
            shotsTakenCpu: 0,
            shotFired: false
        };

        // Free Kick mode vars
        this.freeKickState = {
            score: 0,
            wind: 0,
            wall: [],
            targets: []
        };

        this.initEventListeners();
        this.setupVirtualControls();
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    }

    initEventListeners() {
        window.addEventListener('resize', () => this.handleResize());
        this.handleResize();

        // Keyboard
        window.addEventListener('keydown', (e) => {
            if (window.soundEngine) window.soundEngine.ensureContext();
            const key = e.key.toLowerCase();
            if (['arrowup', 'w'].includes(key)) this.input.up = true;
            if (['arrowdown', 's'].includes(key)) this.input.down = true;
            if (['arrowleft', 'a'].includes(key)) this.input.left = true;
            if (['arrowright', 'd'].includes(key)) this.input.right = true;
            if (['j', ' ', 'z'].includes(key)) this.input.shoot = true;
            if (['k', 'x'].includes(key)) this.input.pass = true;
            if (['u', 'c'].includes(key)) this.input.lob = true;
            if (['shift', 'l'].includes(key)) this.input.sprint = true;
            if (key === 'p' || key === 'escape') this.togglePause();

            // Kickoff trigger
            if (this.isKickoffWaiting && (this.input.pass || this.input.shoot)) {
                this.isKickoffWaiting = false;
                if (this.activePlayer) {
                    if (this.input.pass) this.activePlayer.executePass(this.ball, this);
                    else this.activePlayer.executeShot(this.ball, this, 0.4);
                }
            }
        });

        window.addEventListener('keyup', (e) => {
            const key = e.key.toLowerCase();
            if (['arrowup', 'w'].includes(key)) this.input.up = false;
            if (['arrowdown', 's'].includes(key)) this.input.down = false;
            if (['arrowleft', 'a'].includes(key)) this.input.left = false;
            if (['arrowright', 'd'].includes(key)) this.input.right = false;
            if (['j', ' ', 'z'].includes(key)) this.input.shoot = false;
            if (['k', 'x'].includes(key)) this.input.pass = false;
            if (['u', 'c'].includes(key)) this.input.lob = false;
            if (['shift', 'l'].includes(key)) this.input.sprint = false;
        });
    }

    handleResize() {
        const container = document.getElementById('canvasContainer');
        if (!container) return;
        const rect = container.getBoundingClientRect();
        // Maintain 16:9 aspect ratio or fit
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    }

    setupVirtualControls() {
        // Mobile Joystick touch support
        const stick = document.getElementById('stickBase');
        const knob = document.getElementById('stickKnob');
        if (!stick || !knob) return;

        let touchId = null;
        let startX = 0, startY = 0;
        const maxDist = 35;

        const updateStick = (clientX, clientY) => {
            let dx = clientX - startX;
            let dy = clientY - startY;
            const dist = Math.hypot(dx, dy);
            if (dist > maxDist) {
                dx = (dx / dist) * maxDist;
                dy = (dy / dist) * maxDist;
            }
            knob.style.transform = `translate(${dx}px, ${dy}px)`;
            this.input.joystickActive = true;
            this.input.joystickX = dx / maxDist;
            this.input.joystickY = dy / maxDist;
        };

        const resetStick = () => {
            knob.style.transform = `translate(0px, 0px)`;
            this.input.joystickActive = false;
            this.input.joystickX = 0;
            this.input.joystickY = 0;
            touchId = null;
        };

        stick.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.changedTouches[0];
            touchId = touch.identifier;
            const r = stick.getBoundingClientRect();
            startX = r.left + r.width / 2;
            startY = r.top + r.height / 2;
            updateStick(touch.clientX, touch.clientY);
        }, { passive: false });

        window.addEventListener('touchmove', (e) => {
            if (touchId === null) return;
            for (let i = 0; i < e.changedTouches.length; i++) {
                if (e.changedTouches[i].identifier === touchId) {
                    updateStick(e.changedTouches[i].clientX, e.changedTouches[i].clientY);
                    break;
                }
            }
        });

        window.addEventListener('touchend', (e) => {
            if (touchId === null) return;
            for (let i = 0; i < e.changedTouches.length; i++) {
                if (e.changedTouches[i].identifier === touchId) {
                    resetStick();
                    break;
                }
            }
        });

        // Touch buttons
        const bindBtn = (id, prop) => {
            const btn = document.getElementById(id);
            if (!btn) return;
            const onDown = (e) => {
                e.preventDefault();
                if (window.soundEngine) window.soundEngine.ensureContext();
                this.input[prop] = true;
                if (this.isKickoffWaiting && (prop === 'pass' || prop === 'shoot')) {
                    this.isKickoffWaiting = false;
                    if (this.activePlayer) {
                        if (prop === 'pass') this.activePlayer.executePass(this.ball, this);
                        else this.activePlayer.executeShot(this.ball, this, 0.4);
                    }
                }
            };
            const onUp = (e) => {
                e.preventDefault();
                this.input[prop] = false;
            };
            btn.addEventListener('touchstart', onDown, { passive: false });
            btn.addEventListener('touchend', onUp, { passive: false });
            btn.addEventListener('mousedown', onDown);
            btn.addEventListener('mouseup', onUp);
        };

        bindBtn('btnShoot', 'shoot');
        bindBtn('btnPass', 'pass');
        bindBtn('btnSprint', 'sprint');
        bindBtn('btnLob', 'lob');
    }

    startMatch(homeTeam, awayTeam, mode = 'QUICK') {
        this.homeTeamData = homeTeam;
        this.awayTeamData = awayTeam;
        this.matchMode = mode;
        this.homeScore = 0;
        this.awayScore = 0;
        this.matchTime = 0;
        this.currentHalf = 1;
        this.matchPaused = false;
        this.stats = { homeShots: 0, awayShots: 0, homePossession: 50, homePossessionFrames: 0, awayPossessionFrames: 0 };
        this.replayBuffer = [];
        this.replayPlaying = false;

        // Spawn players
        this.homePlayers = this.homeTeamData.players.map((p, idx) => new Player('home', this.homeTeamData, p, idx, true));
        this.awayPlayers = this.awayTeamData.players.map((p, idx) => new Player('away', this.awayTeamData, p, idx, false));

        // Set user to forward or midfielder
        this.switchUserToClosest();

        this.setupKickoff('home');
        this.gameState = 'MATCH';

        // Sound whistle
        if (window.soundEngine) {
            window.soundEngine.playWhistle('short');
        }

        this.updateHUD();
        this.hideAllModals();
        document.getElementById('inGameHUD').style.display = 'flex';
        document.getElementById('touchControls').style.display = 'flex';
    }

    setupKickoff(team) {
        this.kickoffTeam = team;
        this.isKickoffWaiting = true;
        this.ball.reset(FIELD.width / 2, FIELD.height / 2);

        // Reset positions
        this.homePlayers.forEach(p => p.resetPosition());
        this.awayPlayers.forEach(p => p.resetPosition());

        // Position kickoff takers in center circle
        if (team === 'home') {
            const kicker = this.homePlayers[4]; // FW
            kicker.x = FIELD.width / 2 - 12;
            kicker.y = FIELD.height / 2;
            kicker.angle = 0;
            this.ball.carrier = kicker;
            this.setUserControlled(kicker);
        } else {
            const kicker = this.awayPlayers[4]; // FW
            kicker.x = FIELD.width / 2 + 12;
            kicker.y = FIELD.height / 2;
            kicker.angle = Math.PI;
            this.ball.carrier = kicker;
            this.switchUserToClosest();
            // CPU passes after a short delay
            setTimeout(() => {
                if (this.isKickoffWaiting && this.kickoffTeam === 'away') {
                    this.isKickoffWaiting = false;
                    kicker.executePass(this.ball, this);
                }
            }, 800);
        }

        this.triggerPopup('SAÍDA DE BOLA!');
    }

    setUserControlled(player) {
        this.homePlayers.forEach(p => p.isUserControlled = false);
        this.activePlayer = player;
        if (player) player.isUserControlled = true;
    }

    switchUserToClosest() {
        const outfieldHome = this.homePlayers.filter(p => p.playerData.role !== 'GK');
        let closest = outfieldHome[0];
        let minDist = 9999;
        outfieldHome.forEach(p => {
            const d = Math.hypot(p.x - this.ball.x, p.y - this.ball.y);
            if (d < minDist) {
                minDist = d;
                closest = p;
            }
        });
        this.setUserControlled(closest);
    }

    triggerShake(amount = 12, message = null) {
        this.shakeAmount = amount;
        this.shakeTimer = 18;
        if (message) this.triggerPopup(message);
    }

    triggerPopup(text) {
        this.popups.push({
            text,
            timer: 60,
            opacity: 1.0,
            yOffset: 0
        });
    }

    createConfetti(x, y, count = 70) {
        const colors = ['#FFD700', '#00E676', '#FF1744', '#00E5FF', '#FFFFFF', '#FF9100'];
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x,
                y,
                vx: (Math.random() - 0.5) * 16,
                vy: (Math.random() - 0.8) * 16,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: 4 + Math.random() * 6,
                alpha: 1.0,
                decay: 0.012 + Math.random() * 0.01
            });
        }
    }

    checkGoal() {
        if (this.ball.goalTriggered) return;

        const topY = (FIELD.height - FIELD.goalWidth) / 2;
        const botY = (FIELD.height + FIELD.goalWidth) / 2;

        // Ball entered Left Goal (Away scores!)
        if (this.ball.x < 0 && this.ball.y > topY && this.ball.y < botY && this.ball.z < FIELD.goalHeight) {
            this.ball.goalTriggered = true;
            this.awayScore++;
            this.stats.awayShots++;
            this.onGoalScored(this.awayTeamData, 'away');
        }
        // Ball entered Right Goal (Home scores!)
        else if (this.ball.x > FIELD.width && this.ball.y > topY && this.ball.y < botY && this.ball.z < FIELD.goalHeight) {
            this.ball.goalTriggered = true;
            this.homeScore++;
            this.stats.homeShots++;
            this.onGoalScored(this.homeTeamData, 'home');
        }
    }

    onGoalScored(team, side) {
        this.triggerShake(20, `GOLAÇO DO ${team.name.toUpperCase()}!`);
        this.createConfetti(this.ball.x, this.ball.y, 90);
        if (window.soundEngine) window.soundEngine.playGoalCelebration();

        // Celebration animations
        const scoringPlayers = side === 'home' ? this.homePlayers : this.awayPlayers;
        scoringPlayers.forEach(p => {
            p.state = 'CELEBRATING';
            p.stateTimer = 180;
        });

        // Trigger Replay after 1.5 seconds
        setTimeout(() => {
            this.startGoalReplay(() => {
                this.setupKickoff(side === 'home' ? 'away' : 'home');
            });
        }, 1500);
    }

    startGoalReplay(onComplete) {
        if (this.replayBuffer.length < 30) {
            onComplete();
            return;
        }
        this.gameState = 'REPLAY';
        this.replayPlaying = true;
        this.replayFrameIndex = 0;
        this.onReplayComplete = onComplete;
    }

    updateHUD() {
        document.getElementById('hudHomeName').textContent = this.homeTeamData.shortName;
        document.getElementById('hudAwayName').textContent = this.awayTeamData.shortName;
        document.getElementById('hudHomeFlag').textContent = this.homeTeamData.flag;
        document.getElementById('hudAwayFlag').textContent = this.awayTeamData.flag;
        document.getElementById('hudScore').textContent = `${this.homeScore} - ${this.awayScore}`;

        const minutes = Math.floor(this.matchTime / 60);
        const seconds = Math.floor(this.matchTime % 60);
        document.getElementById('hudTime').textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        document.getElementById('hudHalf').textContent = `${this.currentHalf}º TEMPO`;

        // Active Player Stamina
        if (this.activePlayer) {
            const staminaPercent = Math.max(0, Math.min(100, this.activePlayer.stamina));
            const bar = document.getElementById('playerStaminaBar');
            if (bar) bar.style.width = `${staminaPercent}%`;
            const nameEl = document.getElementById('playerActiveName');
            if (nameEl) nameEl.textContent = `${this.activePlayer.playerData.name} #${this.activePlayer.playerData.number}`;
        }
    }

    togglePause() {
        if (this.gameState === 'MATCH') {
            this.gameState = 'PAUSED';
            document.getElementById('pauseModal').style.display = 'flex';
        } else if (this.gameState === 'PAUSED') {
            this.gameState = 'MATCH';
            document.getElementById('pauseModal').style.display = 'none';
        }
    }

    resumeGame() {
        if (this.gameState === 'PAUSED') {
            this.gameState = 'MATCH';
            document.getElementById('pauseModal').style.display = 'none';
        }
    }

    loop(currentTime) {
        const dt = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;

        if (this.gameState === 'MATCH') {
            this.updateMatch(dt);
        } else if (this.gameState === 'REPLAY') {
            this.updateReplay();
        } else if (this.gameState === 'PENALTIES') {
            this.updatePenalties(dt);
        } else if (this.gameState === 'FREE_KICK') {
            this.updateFreeKick(dt);
        }

        this.render();
        requestAnimationFrame((t) => this.loop(t));
    }

    updateMatch(dt) {
        // Match clock
        this.matchTime += dt * 2.2; // slightly accelerated for fast-paced fun!
        if (this.matchTime >= this.halfDuration && this.currentHalf === 1) {
            this.currentHalf = 2;
            this.matchTime = 0;
            if (window.soundEngine) window.soundEngine.playWhistle('double');
            this.triggerPopup('INTERVALO!');
            this.setupKickoff('away');
        } else if (this.matchTime >= this.halfDuration && this.currentHalf === 2) {
            // End Match
            this.finishMatch();
            return;
        }

        // Possession tracker
        if (this.ball.carrier) {
            if (this.ball.carrier.teamType === 'home') this.stats.homePossessionFrames++;
            else this.stats.awayPossessionFrames++;
            const total = this.stats.homePossessionFrames + this.stats.awayPossessionFrames;
            if (total > 0) {
                this.stats.homePossession = Math.round((this.stats.homePossessionFrames / total) * 100);
            }
        }

        // Auto-switch to active player closest to ball when defending
        if (!this.ball.carrier || this.ball.carrier.teamType !== 'home') {
            const outfield = this.homePlayers.filter(p => p.playerData.role !== 'GK');
            let closest = this.activePlayer;
            let minDist = closest ? Math.hypot(closest.x - this.ball.x, closest.y - this.ball.y) : 9999;
            outfield.forEach(p => {
                const d = Math.hypot(p.x - this.ball.x, p.y - this.ball.y);
                if (d < minDist - 80) { // hysteresis to avoid flickering
                    minDist = d;
                    closest = p;
                }
            });
            if (closest && closest !== this.activePlayer) {
                this.setUserControlled(closest);
            }
        }

        // Update Ball
        this.ball.update();

        // Update Players
        this.homePlayers.forEach(p => p.update(this.ball, this));
        this.awayPlayers.forEach(p => p.update(this.ball, this));

        // Check Goals
        this.checkGoal();

        // Update Crowd noise based on ball distance to goal
        const distToLeft = this.ball.x;
        const distToRight = FIELD.width - this.ball.x;
        const minGoalDist = Math.min(distToLeft, distToRight);
        const dangerIntensity = Math.max(0, 1.0 - minGoalDist / 450);
        if (window.soundEngine) window.soundEngine.updateCrowdIntensity(dangerIntensity);

        // Update Camera Lerp
        const camTargetX = this.ball.x;
        const camTargetY = this.ball.y;
        this.camera.x += (camTargetX - this.camera.x) * 0.08;
        this.camera.y += (camTargetY - this.camera.y) * 0.08;

        // Record Replay Snapshot (max 140 frames)
        this.recordReplaySnapshot();

        // Screen Shake decay
        if (this.shakeTimer > 0) {
            this.shakeTimer--;
            this.shakeAmount *= 0.9;
        }

        // Particles
        this.updateParticles();

        this.updateHUD();
    }

    recordReplaySnapshot() {
        const snap = {
            ball: { x: this.ball.x, y: this.ball.y, z: this.ball.z, flame: this.ball.flamePower },
            home: this.homePlayers.map(p => ({ x: p.x, y: p.y, angle: p.angle, state: p.state, role: p.playerData.role })),
            away: this.awayPlayers.map(p => ({ x: p.x, y: p.y, angle: p.angle, state: p.state, role: p.playerData.role }))
        };
        this.replayBuffer.push(snap);
        if (this.replayBuffer.length > 150) this.replayBuffer.shift();
    }

    updateReplay() {
        if (!this.replayPlaying) return;
        this.replayFrameIndex += 0.5; // Slow motion replay!
        const idx = Math.floor(this.replayFrameIndex);
        if (idx >= this.replayBuffer.length) {
            this.replayPlaying = false;
            this.gameState = 'MATCH';
            if (this.onReplayComplete) this.onReplayComplete();
            return;
        }

        const snap = this.replayBuffer[idx];
        if (snap) {
            this.camera.x += (snap.ball.x - this.camera.x) * 0.15;
            this.camera.y += (snap.ball.y - this.camera.y) * 0.15;
        }
    }

    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.2; // gravity
            p.alpha -= p.decay;
            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
            }
        }

        for (let i = this.popups.length - 1; i >= 0; i--) {
            const pop = this.popups[i];
            pop.timer--;
            pop.yOffset -= 0.6;
            if (pop.timer < 20) {
                pop.opacity = pop.timer / 20;
            }
            if (pop.timer <= 0) {
                this.popups.splice(i, 1);
            }
        }
    }

    finishMatch() {
        if (window.soundEngine) window.soundEngine.playWhistle('long');

        if (this.matchMode === 'TOURNAMENT') {
            if (this.homeScore > this.awayScore) {
                if (this.tournamentStage === 2) {
                    // Won Championship!
                    this.showVictoryModal();
                    return;
                } else {
                    this.tournamentStage++;
                    this.showTournamentAdvancementModal();
                    return;
                }
            }
        }

        this.showMatchEndModal();
    }

    showMatchEndModal() {
        this.gameState = 'MENU';
        document.getElementById('endHomeName').textContent = this.homeTeamData.name;
        document.getElementById('endAwayName').textContent = this.awayTeamData.name;
        document.getElementById('endScore').textContent = `${this.homeScore} - ${this.awayScore}`;
        document.getElementById('endPossession').textContent = `${this.stats.homePossession}% - ${100 - this.stats.homePossession}%`;
        document.getElementById('endShots').textContent = `${this.stats.homeShots} - ${this.stats.awayShots}`;
        
        let title = 'FIM DE JOGO!';
        if (this.homeScore > this.awayScore) title = 'VITÓRIA HISTÓRICA!';
        else if (this.homeScore < this.awayScore) title = 'DERROTA... TENTE NOVAMENTE!';
        else title = 'EMPATE EMOCIONANTE!';
        document.getElementById('endTitle').textContent = title;

        document.getElementById('matchEndModal').style.display = 'flex';
    }

    showTournamentAdvancementModal() {
        const stageNames = ['SEMIFINAL', 'GRANDE FINAL'];
        const nextOpponent = this.tournamentOpponents[this.tournamentStage];
        document.getElementById('advTitle').textContent = `CLASSIFICADO PARA A ${stageNames[this.tournamentStage - 1]}!`;
        document.getElementById('advNextOpponent').textContent = `Próximo adversário: ${nextOpponent.name}`;
        document.getElementById('advModal').style.display = 'flex';
    }

    showVictoryModal() {
        this.gameState = 'VICTORY';
        if (window.soundEngine) window.soundEngine.playGoalCelebration();
        this.createConfetti(this.width / 2, this.height / 2, 200);
        document.getElementById('victoryModal').style.display = 'flex';
    }

    hideAllModals() {
        const modals = ['mainMenu', 'teamSelectModal', 'pauseModal', 'matchEndModal', 'advModal', 'victoryModal', 'penaltyModal'];
        modals.forEach(m => {
            const el = document.getElementById(m);
            if (el) el.style.display = 'none';
        });
    }

    // ==================== RENDERING ====================
    render() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);

        // Shake offset
        let shakeX = 0, shakeY = 0;
        if (this.shakeTimer > 0) {
            shakeX = (Math.random() - 0.5) * this.shakeAmount;
            shakeY = (Math.random() - 0.5) * this.shakeAmount;
        }

        ctx.save();
        // Camera translation & zoom centering on screen
        ctx.translate(this.width / 2 + shakeX, this.height / 2 + shakeY);
        ctx.scale(this.camera.zoom, this.camera.zoom);
        ctx.translate(-this.camera.x, -this.camera.y);

        if (this.gameState === 'REPLAY') {
            this.renderReplayFrame(ctx);
        } else {
            this.renderPitch(ctx);
            this.renderGoals(ctx);
            this.renderPlayers(ctx);
            this.renderBall(ctx);
        }

        this.renderParticles(ctx);
        ctx.restore();

        // 2D Screen Overlay Elements
        this.renderMinimap(ctx);
        this.renderPopups(ctx);

        if (this.gameState === 'REPLAY') {
            this.renderReplayHUD(ctx);
        }
    }

    renderPitch(ctx) {
        const fw = FIELD.width;
        const fh = FIELD.height;
        const margin = FIELD.margin;

        // Stadium surround (deep turf / crowd border)
        ctx.fillStyle = '#061a10';
        ctx.fillRect(-margin, -margin, fw + margin * 2, fh + margin * 2);

        // Stadium LED boards on sides
        this.renderAdBoards(ctx, -margin + 10, -margin + 15, fw + margin * 2 - 20, 30);
        this.renderAdBoards(ctx, -margin + 10, fh + margin - 45, fw + margin * 2 - 20, 30);

        // Grass mowing alternating stripes
        const numStripes = 14;
        const stripeWidth = fw / numStripes;
        for (let i = 0; i < numStripes; i++) {
            ctx.fillStyle = i % 2 === 0 ? '#1b5e20' : '#2e7d32'; // Emerald gradient green
            ctx.fillRect(i * stripeWidth, 0, stripeWidth, fh);
        }

        // White Pitch Lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.lineWidth = 4;

        // Outer boundary
        ctx.strokeRect(0, 0, fw, fh);

        // Halfway line
        ctx.beginPath();
        ctx.moveTo(fw / 2, 0);
        ctx.lineTo(fw / 2, fh);
        ctx.stroke();

        // Center Circle
        ctx.beginPath();
        ctx.arc(fw / 2, fh / 2, FIELD.centerRadius, 0, Math.PI * 2);
        ctx.stroke();

        // Center Spot
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(fw / 2, fh / 2, 5, 0, Math.PI * 2);
        ctx.fill();

        // Penalty Areas
        const pw = FIELD.penaltyWidth;
        const ph = FIELD.penaltyHeight;
        const py = (fh - ph) / 2;

        // Left Penalty Area
        ctx.strokeRect(0, py, pw, ph);
        // Left 6-yard box
        ctx.strokeRect(0, (fh - FIELD.goalWidth - 80) / 2, 90, FIELD.goalWidth + 80);
        // Left Penalty spot
        ctx.beginPath();
        ctx.arc(pw - 80, fh / 2, 4, 0, Math.PI * 2);
        ctx.fill();

        // Right Penalty Area
        ctx.strokeRect(fw - pw, py, pw, ph);
        // Right 6-yard box
        ctx.strokeRect(fw - 90, (fh - FIELD.goalWidth - 80) / 2, 90, FIELD.goalWidth + 80);
        // Right Penalty spot
        ctx.beginPath();
        ctx.arc(fw - pw + 80, fh / 2, 4, 0, Math.PI * 2);
        ctx.fill();

        // Corner Arcs
        const ca = FIELD.cornerArcRadius;
        ctx.beginPath();
        ctx.arc(0, 0, ca, 0, Math.PI / 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, fh, ca, -Math.PI / 2, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(fw, 0, ca, Math.PI / 2, Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(fw, fh, ca, Math.PI, -Math.PI / 2);
        ctx.stroke();
    }

    renderAdBoards(ctx, x, y, w, h) {
        ctx.fillStyle = '#111827';
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = '#00e676';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);

        ctx.fillStyle = '#00e676';
        ctx.font = 'bold 12px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const numTags = 7;
        const tags = ['⭐ SUPER CARLOS FC ⭐', '⚽ GOLAÇO TOTAL ⚽', '🏆 COPA DO BRASIL', '🔥 CRAQUE DO JOGO', '⚡ VELOCIDADE MÁXIMA'];
        for (let i = 0; i < numTags; i++) {
            const tagX = x + (w / numTags) * (i + 0.5);
            ctx.fillText(tags[i % tags.length], tagX, y + h / 2);
        }
    }

    renderGoals(ctx) {
        const topY = (FIELD.height - FIELD.goalWidth) / 2;
        const gw = FIELD.goalWidth;
        const gd = FIELD.goalDepth;

        // Left Goal Netting & Posts
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.fillRect(-gd, topY, gd, gw);
        // Hexagonal / mesh grid
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 1;
        for (let y = topY; y <= topY + gw; y += 12) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(-gd, y);
            ctx.stroke();
        }
        for (let x = -gd; x <= 0; x += 12) {
            ctx.beginPath();
            ctx.moveTo(x, topY);
            ctx.lineTo(x, topY + gw);
            ctx.stroke();
        }

        // Left White Goalposts
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, topY);
        ctx.lineTo(-gd, topY);
        ctx.lineTo(-gd, topY + gw);
        ctx.lineTo(0, topY + gw);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, topY, 6, 0, Math.PI * 2);
        ctx.arc(0, topY + gw, 6, 0, Math.PI * 2);
        ctx.fill();

        // Right Goal Netting & Posts
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.fillRect(FIELD.width, topY, gd, gw);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 1;
        for (let y = topY; y <= topY + gw; y += 12) {
            ctx.beginPath();
            ctx.moveTo(FIELD.width, y);
            ctx.lineTo(FIELD.width + gd, y);
            ctx.stroke();
        }
        for (let x = FIELD.width; x <= FIELD.width + gd; x += 12) {
            ctx.beginPath();
            ctx.moveTo(x, topY);
            ctx.lineTo(x, topY + gw);
            ctx.stroke();
        }

        // Right White Goalposts
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(FIELD.width, topY);
        ctx.lineTo(FIELD.width + gd, topY);
        ctx.lineTo(FIELD.width + gd, topY + gw);
        ctx.lineTo(FIELD.width, topY + gw);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(FIELD.width, topY, 6, 0, Math.PI * 2);
        ctx.arc(FIELD.width, topY + gw, 6, 0, Math.PI * 2);
        ctx.fill();
    }

    renderPlayers(ctx) {
        const allPlayers = [...this.homePlayers, ...this.awayPlayers];
        // Sort by Y so players in front occlude players behind
        allPlayers.sort((a, b) => a.y - b.y);

        allPlayers.forEach(p => {
            this.drawPlayer(ctx, p);
        });
    }

    drawPlayer(ctx, p) {
        ctx.save();
        ctx.translate(p.x, p.y);

        // Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
        ctx.beginPath();
        ctx.ellipse(0, 3, p.radius + 2, p.radius * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Active Player Indicator Ring & Name
        if (p.isUserControlled) {
            ctx.strokeStyle = '#00e5ff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, p.radius + 7, 0, Math.PI * 2);
            ctx.stroke();

            // Direction pointer triangle
            const triX = Math.cos(p.angle) * (p.radius + 15);
            const triY = Math.sin(p.angle) * (p.radius + 15);
            ctx.fillStyle = '#00e5ff';
            ctx.beginPath();
            ctx.moveTo(triX, triY);
            ctx.lineTo(triX - Math.sin(p.angle) * 7 - Math.cos(p.angle) * 10, triY + Math.cos(p.angle) * 7 - Math.sin(p.angle) * 10);
            ctx.lineTo(triX + Math.sin(p.angle) * 7 - Math.cos(p.angle) * 10, triY - Math.cos(p.angle) * 7 - Math.sin(p.angle) * 10);
            ctx.closePath();
            ctx.fill();

            // Shot charging arc
            if (p.isChargingShot) {
                ctx.strokeStyle = '#ff1744';
                ctx.lineWidth = 5;
                ctx.beginPath();
                ctx.arc(0, 0, p.radius + 12, -Math.PI / 2, -Math.PI / 2 + p.shotCharge * Math.PI * 2);
                ctx.stroke();
            }
        }

        // Rotate for body direction
        ctx.rotate(p.angle);

        const colors = p.playerData.role === 'GK' ? p.teamData.gkColors : p.teamData.colors;

        if (p.state === 'SLIDING') {
            // Sliding tackle pose
            ctx.fillStyle = colors.shorts;
            ctx.fillRect(-15, -6, 26, 12);
            ctx.fillStyle = colors.primary;
            ctx.beginPath();
            ctx.arc(-4, 0, p.radius, 0, Math.PI * 2);
            ctx.fill();
        } else if (p.state === 'DIVING') {
            // Goalkeeper diving pose
            ctx.fillStyle = colors.primary;
            ctx.beginPath();
            ctx.ellipse(0, 0, 20, 9, 0, 0, Math.PI * 2);
            ctx.fill();
            // Gloves
            ctx.fillStyle = '#ffeb3b';
            ctx.beginPath();
            ctx.arc(18, -6, 5, 0, Math.PI * 2);
            ctx.arc(18, 6, 5, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Running leg swing
            const legSwing = Math.sin(p.animFrame * (p.state === 'SPRINTING' ? 1.6 : 1.0)) * 6;
            ctx.fillStyle = colors.socks;
            ctx.beginPath();
            ctx.arc(legSwing, -8, 4, 0, Math.PI * 2);
            ctx.arc(-legSwing, 8, 4, 0, Math.PI * 2);
            ctx.fill();

            // Jersey Body
            ctx.fillStyle = colors.primary;
            ctx.beginPath();
            ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
            ctx.fill();

            // Jersey secondary trim / collar
            ctx.strokeStyle = colors.secondary;
            ctx.lineWidth = 3;
            ctx.stroke();

            // Head
            ctx.fillStyle = '#f5cba7'; // skin tone
            ctx.beginPath();
            ctx.arc(3, 0, 6, 0, Math.PI * 2);
            ctx.fill();

            // Number on back
            ctx.fillStyle = colors.number;
            ctx.font = 'bold 9px Outfit, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(p.playerData.number, -3, 0);
        }

        ctx.restore();

        // Player Name text above head
        ctx.fillStyle = '#ffffff';
        ctx.font = '600 11px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.playerData.name, p.x, p.y - p.radius - 8);
    }

    renderBall(ctx) {
        const b = this.ball;

        // Ball Trail (Fiery / Sonic sparks when kicked hard)
        if (b.history.length > 1) {
            for (let i = 0; i < b.history.length; i++) {
                const h = b.history[i];
                const alpha = (1 - i / b.history.length) * 0.7;
                const size = b.radius * (1 - i / b.history.length * 0.5);
                ctx.fillStyle = h.flame > 0.5 
                    ? `rgba(255, ${Math.floor(100 + i * 10)}, 0, ${alpha})`
                    : `rgba(255, 255, 255, ${alpha * 0.4})`;
                ctx.beginPath();
                ctx.arc(h.x, h.y - h.z, size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Shadow on the ground (scales and fades with altitude Z)
        const shadowScale = Math.max(0.3, 1.0 - (b.z / 140));
        const shadowAlpha = Math.max(0.1, 0.45 - (b.z / 140));
        ctx.fillStyle = `rgba(0, 0, 0, ${shadowAlpha})`;
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, b.radius * shadowScale, b.radius * 0.6 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();

        // 3D Ball elevated by Z
        const drawY = b.y - b.z;

        // Glow if power shot
        if (b.flamePower > 0.3) {
            ctx.shadowColor = '#ff9100';
            ctx.shadowBlur = 18;
        }

        // White ball base
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(b.x, drawY, b.radius, 0, Math.PI * 2);
        ctx.fill();

        // Classic pentagon patches
        ctx.fillStyle = '#212121';
        ctx.beginPath();
        ctx.arc(b.x - 2, drawY - 2, b.radius * 0.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#212121';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(b.x, drawY, b.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.shadowBlur = 0;
    }

    renderParticles(ctx) {
        this.particles.forEach(p => {
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.alpha;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1.0;
    }

    renderMinimap(ctx) {
        const mw = 180;
        const mh = 110;
        const mx = this.width - mw - 20;
        const my = 20;

        // Frosted glass background
        ctx.fillStyle = 'rgba(10, 25, 18, 0.75)';
        ctx.strokeStyle = 'rgba(0, 230, 118, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.fillRect(mx, my, mw, mh);
        ctx.strokeRect(mx, my, mw, mh);

        // Field markings
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.moveTo(mx + mw / 2, my);
        ctx.lineTo(mx + mw / 2, my + mh);
        ctx.arc(mx + mw / 2, my + mh / 2, 16, 0, Math.PI * 2);
        ctx.stroke();

        // Scale factors
        const sx = mw / FIELD.width;
        const sy = mh / FIELD.height;

        // Home players (Cyan dots)
        ctx.fillStyle = '#00e5ff';
        this.homePlayers.forEach(p => {
            ctx.beginPath();
            ctx.arc(mx + p.x * sx, my + p.y * sy, 3, 0, Math.PI * 2);
            ctx.fill();
        });

        // Away players (Orange dots)
        ctx.fillStyle = '#ff7043';
        this.awayPlayers.forEach(p => {
            ctx.beginPath();
            ctx.arc(mx + p.x * sx, my + p.y * sy, 3, 0, Math.PI * 2);
            ctx.fill();
        });

        // Ball (Yellow dot)
        ctx.fillStyle = '#ffd600';
        ctx.beginPath();
        ctx.arc(mx + this.ball.x * sx, my + this.ball.y * sy, 3.5, 0, Math.PI * 2);
        ctx.fill();
    }

    renderPopups(ctx) {
        this.popups.forEach(pop => {
            ctx.save();
            ctx.translate(this.width / 2, this.height * 0.35 + pop.yOffset);
            ctx.font = 'bold 36px Outfit, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = `rgba(255, 215, 0, ${pop.opacity})`;
            ctx.shadowColor = '#000000';
            ctx.shadowBlur = 10;
            ctx.fillText(pop.text, 0, 0);
            ctx.restore();
        });
    }

    renderReplayHUD(ctx) {
        // TV Scanlines / Replay Badge
        ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
        for (let i = 0; i < this.height; i += 4) {
            ctx.fillRect(0, i, this.width, 1);
        }

        ctx.fillStyle = '#ff1744';
        ctx.fillRect(30, 30, 160, 40);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 20px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🔴 REPLAY GOL', 110, 50);
    }

    renderReplayFrame(ctx) {
        const idx = Math.floor(this.replayFrameIndex);
        const snap = this.replayBuffer[idx];
        if (!snap) return;

        this.renderPitch(ctx);
        this.renderGoals(ctx);

        // Render snap players
        snap.home.forEach((hp, i) => {
            const p = this.homePlayers[i];
            const dummy = { ...p, x: hp.x, y: hp.y, angle: hp.angle, state: hp.state, isUserControlled: false };
            this.drawPlayer(ctx, dummy);
        });

        snap.away.forEach((ap, i) => {
            const p = this.awayPlayers[i];
            const dummy = { ...p, x: ap.x, y: ap.y, angle: ap.angle, state: ap.state, isUserControlled: false };
            this.drawPlayer(ctx, dummy);
        });

        // Render snap ball
        const b = snap.ball;
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, 8, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(b.x, b.y - b.z, 8, 0, Math.PI * 2);
        ctx.fill();
    }

    // ==================== PENALTY SHOOTOUT MODE ====================
    startPenaltyMode(homeTeam, awayTeam) {
        this.homeTeamData = homeTeam;
        this.awayTeamData = awayTeam;
        this.matchMode = 'PENALTIES';
        this.gameState = 'PENALTIES';
        this.penaltyState = {
            round: 1,
            isUserShooting: true,
            userAimX: 0,
            userAimY: -20,
            cursorAngle: 0,
            userScore: 0,
            cpuScore: 0,
            shotsTakenUser: 0,
            shotsTakenCpu: 0,
            shotFired: false
        };

        this.hideAllModals();
        document.getElementById('inGameHUD').style.display = 'none';
        document.getElementById('touchControls').style.display = 'none';
        document.getElementById('penaltyModal').style.display = 'flex';
        this.updatePenaltyHUD();
        this.setupPenaltyRound();
    }

    setupPenaltyRound() {
        const ps = this.penaltyState;
        ps.shotFired = false;
        const goalCenterY = FIELD.height / 2;

        // Position on penalty spot
        this.ball.reset(FIELD.width - FIELD.penaltyWidth + 80, goalCenterY);
        this.camera.x = FIELD.width - 140;
        this.camera.y = goalCenterY;
        this.camera.zoom = 1.35;

        // Shooter & GK
        this.homePlayers = [new Player('home', this.homeTeamData, this.homeTeamData.players[4], 4, true)]; // Striker
        this.awayPlayers = [new Player('away', this.awayTeamData, this.awayTeamData.players[0], 0, false)]; // GK

        this.homePlayers[0].x = this.ball.x - 30;
        this.homePlayers[0].y = goalCenterY;
        this.homePlayers[0].angle = 0;

        this.awayPlayers[0].x = FIELD.width - 15;
        this.awayPlayers[0].y = goalCenterY;
        this.awayPlayers[0].angle = Math.PI;

        this.updatePenaltyHUD();
    }

    shootPenalty(aimOffsetPercent = 0, power = 0.8) {
        const ps = this.penaltyState;
        if (ps.shotFired) return;
        ps.shotFired = true;

        const goalCenterY = FIELD.height / 2;
        const targetY = goalCenterY + (aimOffsetPercent * 65);
        const targetX = FIELD.width + 20;

        const angle = Math.atan2(targetY - this.ball.y, targetX - this.ball.x);
        const shotSpeed = 16 * power;
        const vz = 1.5 + power * 3.5;

        this.ball.kick(Math.cos(angle) * shotSpeed, Math.sin(angle) * shotSpeed, vz, 0, this.homePlayers[0], power > 0.85);

        // Goalkeeper dive logic
        setTimeout(() => {
            const gk = this.awayPlayers[0];
            const diveDir = Math.random() > 0.4 ? Math.sign(targetY - goalCenterY) : (Math.random() > 0.5 ? 1 : -1);
            gk.state = 'DIVING';
            gk.stateTimer = 45;
            gk.diveTarget = { x: gk.x, y: goalCenterY + diveDir * 55 };
        }, 120);

        // Evaluate after 1.8s
        setTimeout(() => {
            const isGoal = this.ball.inGoal || (this.ball.x >= FIELD.width && Math.abs(this.ball.y - goalCenterY) < FIELD.goalWidth / 2);
            if (isGoal) {
                ps.userScore++;
                this.triggerPopup('GOL DO PÊNALTI!');
                if (window.soundEngine) window.soundEngine.playGoalCelebration();
            } else {
                this.triggerPopup('PERDEU O PÊNALTI!');
                if (window.soundEngine) window.soundEngine.playWhistle('double');
            }
            ps.shotsTakenUser++;
            this.updatePenaltyHUD();

            // Check if finished or next round
            setTimeout(() => {
                if (ps.shotsTakenUser >= 5) {
                    this.finishPenaltyShootout();
                } else {
                    ps.round++;
                    this.setupPenaltyRound();
                }
            }, 1800);
        }, 1800);
    }

    updatePenaltyHUD() {
        const ps = this.penaltyState;
        const hud = document.getElementById('penaltyScoreText');
        if (hud) hud.textContent = `PÊNALTIS: ${this.homeTeamData.shortName} ${ps.userScore} x ${ps.cpuScore} ${this.awayTeamData.shortName} (Rodada ${ps.round}/5)`;
    }

    finishPenaltyShootout() {
        const ps = this.penaltyState;
        this.homeScore = ps.userScore;
        this.awayScore = ps.cpuScore;
        this.showMatchEndModal();
    }

    updatePenalties(dt) {
        this.ball.update();
        if (this.awayPlayers[0]) this.awayPlayers[0].update(this.ball, this);
        this.updateParticles();
    }

    // ==================== FREE KICK CHALLENGE ====================
    startFreeKickMode(team) {
        this.homeTeamData = team;
        this.matchMode = 'FREE_KICK';
        this.gameState = 'FREE_KICK';
        this.freeKickState.score = 0;
        this.hideAllModals();
        document.getElementById('inGameHUD').style.display = 'none';
        document.getElementById('touchControls').style.display = 'none';
        this.setupFreeKickRound();
    }

    setupFreeKickRound() {
        const goalCenterY = FIELD.height / 2;
        // Position ball 300px out from goal
        this.ball.reset(FIELD.width - 320, goalCenterY + (Math.random() - 0.5) * 160);
        this.camera.x = FIELD.width - 160;
        this.camera.y = goalCenterY;
        this.camera.zoom = 1.25;

        // Player shooter
        this.homePlayers = [new Player('home', this.homeTeamData, this.homeTeamData.players[4], 4, true)];
        this.homePlayers[0].x = this.ball.x - 28;
        this.homePlayers[0].y = this.ball.y;
        this.setUserControlled(this.homePlayers[0]);

        // Goalkeeper
        this.awayPlayers = [new Player('away', TEAMS[1], TEAMS[1].players[0], 0, false)];
        this.awayPlayers[0].x = FIELD.width - 15;
        this.awayPlayers[0].y = goalCenterY;

        // Defender Wall (3 players standing 100px ahead of ball)
        this.freeKickState.wall = [-30, 0, 30].map(offset => ({
            x: this.ball.x + 100,
            y: this.ball.y + offset,
            jumpZ: 0
        }));

        this.triggerPopup('MIRA E CHUTA NO ÂNGULO!');
    }

    updateFreeKick(dt) {
        this.ball.update();
        this.homePlayers.forEach(p => p.update(this.ball, this));
        this.awayPlayers.forEach(p => p.update(this.ball, this));
        this.updateParticles();
        this.checkGoal();
    }

    // ==================== TOURNAMENT / COPA ====================
    startTournament(playerTeam) {
        this.homeTeamData = playerTeam;
        this.tournamentStage = 0;
        // Pick 3 random distinct opponents
        const pool = TEAMS.filter(t => t.id !== playerTeam.id).sort(() => Math.random() - 0.5);
        this.tournamentOpponents = [pool[0], pool[1], pool[2]];

        this.startMatch(playerTeam, this.tournamentOpponents[0], 'TOURNAMENT');
    }

    advanceTournament() {
        document.getElementById('advModal').style.display = 'none';
        const nextOpponent = this.tournamentOpponents[this.tournamentStage];
        this.startMatch(this.homeTeamData, nextOpponent, 'TOURNAMENT');
    }
}

window.Game = Game;
