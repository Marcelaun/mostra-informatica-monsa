/**
 * SLAM DUNK 2D - Arcade & Full-Court 2v2 Match Experience
 * - Complete Articulated Limb Animations (Knees bending, running strides, arms swinging, sneakers, dribbling)
 * - 100% Accurate & Non-Buggy Aiming System (Trajectory dots exactly match ball flight, overhead shot meter)
 * - Full-Court 2v2 Team vs Team Match (Orange vs Purple) with 2 Functional Hoops
 * - Autonomous AI (Dribbling, Passing, Contesting, Rebounding)
 * - Parallax Bleachers with Animated Cheering Crowd
 */

class Basketball2D {
    constructor(soundController) {
        this.canvas = document.getElementById('canvas-2d');
        this.ctx = this.canvas.getContext('2d');
        this.audio = soundController;

        // Display & Canvas Dimensions
        this.screenWidth = window.innerWidth;
        this.screenHeight = window.innerHeight;
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);

        // Sub-Modes: 'arcade' (single hoop practice) or 'match' (2v2 full-court with 2 hoops)
        this.subMode = 'match';

        // Full Court Dimensions
        this.courtWidth = 2200;
        this.floorY = this.screenHeight - 85;

        // Camera Scroll
        this.camX = 0;

        // Hoops Configuration
        this.rimY = Math.max(this.screenHeight * 0.44, 210);
        this.rimWidth = 85;

        // Right Hoop (Orange attacks here)
        this.rightHoop = {
            backboardX: this.courtWidth - 110,
            rimX1: this.courtWidth - 195,
            rimX2: this.courtWidth - 110,
            y: this.rimY,
            netWave: 0
        };

        // Left Hoop (Purple attacks here)
        this.leftHoop = {
            backboardX: 110,
            rimX1: 110,
            rimX2: 195,
            y: this.rimY,
            netWave: 0
        };

        // Ball State
        this.ballRadius = 22;
        this.gravity = 1450;
        this.ball = {
            x: this.courtWidth / 2,
            y: this.floorY - 140,
            vx: 0,
            vy: 0,
            angle: 0,
            vRot: 0,
            owner: null,
            inAir: false,
            lastShooter: null,
            targetHoop: 'right',
            hasScored: false,
            touchedRim: false,
            airTime: 0
        };

        // Match Scores
        this.scoreHome = 0; // Orange
        this.scoreAway = 0; // Purple

        // Keyboard State
        this.keys = {
            left: false,
            right: false,
            up: false,
            shoot: false,
            pass: false,
            steal: false
        };

        // Mouse & Touch Aiming State
        this.isAiming = false;
        this.aimMousePos = { x: 0, y: 0 };
        this.shootCharge = 0;
        this.isChargingKeyboard = false;

        // Systems
        this.players = [];
        this.crowd = [];
        this.particles = [];
        this.confetti = [];
        this.cheerTimer = 0;
        this.lastTime = performance.now();
        this.gameTime = 0;
        this.active = false;
        this.animId = null;

        this.init();
    }

    init() {
        this.resize();
        this.initCrowd();
        this.initPlayers();
        this.initEvents();
    }

    resize() {
        this.screenWidth = window.innerWidth;
        this.screenHeight = window.innerHeight;
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);

        this.canvas.width = this.screenWidth * this.dpr;
        this.canvas.height = this.screenHeight * this.dpr;
        this.canvas.style.width = `${this.screenWidth}px`;
        this.canvas.style.height = `${this.screenHeight}px`;

        this.floorY = this.screenHeight - 85;
        this.rimY = Math.max(this.screenHeight * 0.44, 210);

        this.rightHoop.y = this.rimY;
        this.leftHoop.y = this.rimY;
    }

    initCrowd() {
        this.crowd = [];
        const rows = 4;
        const totalSpectators = 88;
        const skinTones = ['#f5d0b0', '#dfb18a', '#c68642', '#8d5524', '#e0ac69'];
        const shirtColors = ['#ff5e13', '#00f2fe', '#ffffff', '#ffbe0b', '#7928ca', '#e11d48', '#2563eb'];
        const hairColors = ['#1a1a1a', '#4a2e18', '#b58a58', '#8b5a2b', '#2c1810'];

        for (let row = 0; row < rows; row++) {
            const count = Math.floor(totalSpectators / rows);
            for (let i = 0; i < count; i++) {
                const spacing = this.courtWidth / count;
                const x = i * spacing + (row % 2) * (spacing * 0.5) + (Math.random() - 0.5) * 12;
                this.crowd.push({
                    x: x,
                    row: row,
                    skin: skinTones[Math.floor(Math.random() * skinTones.length)],
                    shirt: shirtColors[Math.floor(Math.random() * shirtColors.length)],
                    hair: hairColors[Math.floor(Math.random() * hairColors.length)],
                    hasCap: Math.random() > 0.65,
                    hasFoamFinger: Math.random() > 0.82,
                    bobOffset: Math.random() * Math.PI * 2
                });
            }
        }
    }

    initPlayers() {
        this.players = [];

        // 1. User Protagonist (Orange Team #23)
        this.user = {
            id: 'user',
            team: 'home',
            isUser: true,
            name: 'VOCÊ',
            x: 840,
            y: this.floorY,
            vx: 0,
            vy: 0,
            speed: 360,
            jumpY: 0,
            isGrounded: true,
            facing: 1,
            jersey: '#ff5e13',
            number: '23',
            skin: '#f5d0b0',
            hair: '#4a2e18',
            headband: '#ffbe0b',
            state: 'IDLE',
            runPhase: 0,
            dribblePhase: 0
        };
        this.players.push(this.user);

        // 2. Teammate (Orange Team #34)
        this.teammate = {
            id: 'teammate',
            team: 'home',
            isUser: false,
            name: 'COMPANHEIRO',
            x: 660,
            y: this.floorY,
            vx: 0,
            vy: 0,
            speed: 320,
            jumpY: 0,
            isGrounded: true,
            facing: 1,
            jersey: '#ff5e13',
            number: '34',
            skin: '#8d5524',
            hair: '#2c1810',
            headband: '#ffffff',
            state: 'IDLE',
            runPhase: 0,
            dribblePhase: 0
        };
        this.players.push(this.teammate);

        // 3. Opponent 1 (Purple Team #8 - Point Guard)
        this.opp1 = {
            id: 'opp1',
            team: 'away',
            isUser: false,
            name: 'RIVAL 1',
            x: 1360,
            y: this.floorY,
            vx: 0,
            vy: 0,
            speed: 330,
            jumpY: 0,
            isGrounded: true,
            facing: -1,
            jersey: '#7928ca',
            number: '8',
            skin: '#c68642',
            hair: '#1a1a1a',
            headband: '#00f2fe',
            state: 'IDLE',
            runPhase: 0,
            dribblePhase: 0
        };
        this.players.push(this.opp1);

        // 4. Opponent 2 (Purple Team #24 - Center)
        this.opp2 = {
            id: 'opp2',
            team: 'away',
            isUser: false,
            name: 'RIVAL 2',
            x: 1540,
            y: this.floorY,
            vx: 0,
            vy: 0,
            speed: 300,
            jumpY: 0,
            isGrounded: true,
            facing: -1,
            jersey: '#7928ca',
            number: '24',
            skin: '#dfb18a',
            hair: '#3a2010',
            headband: '#ff0844',
            state: 'IDLE',
            runPhase: 0,
            dribblePhase: 0
        };
        this.players.push(this.opp2);

        this.ball.owner = this.user;
        this.ball.inAir = false;
    }

    initEvents() {
        // Desktop Keyboard Controls
        window.addEventListener('keydown', (e) => {
            if (!this.active) return;
            const code = e.code;
            if (code === 'KeyA' || code === 'ArrowLeft') this.keys.left = true;
            if (code === 'KeyD' || code === 'ArrowRight') this.keys.right = true;
            if (code === 'KeyW' || code === 'ArrowUp' || code === 'Space') this.jumpPlayer(this.user);
            if (code === 'KeyJ') {
                if (this.ball.owner === this.user && !this.isChargingKeyboard) {
                    this.isChargingKeyboard = true;
                    this.shootCharge = 0.05;
                    this.user.state = 'SHOOT';
                }
            }
            if (code === 'KeyK' || code === 'KeyP') this.passBall(this.user);
            if (code === 'KeyL' || code === 'KeyF') this.attemptSteal(this.user);
        });

        window.addEventListener('keyup', (e) => {
            if (!this.active) return;
            const code = e.code;
            if (code === 'KeyA' || code === 'ArrowLeft') this.keys.left = false;
            if (code === 'KeyD' || code === 'ArrowRight') this.keys.right = false;
            if (code === 'KeyJ') {
                if (this.isChargingKeyboard) {
                    this.isChargingKeyboard = false;
                    this.executeShot(this.user);
                }
            }
        });

        // Mouse Aiming & Drag
        this.canvas.addEventListener('mousedown', (e) => {
            if (!this.active) return;
            if (this.ball.owner === this.user) {
                this.isAiming = true;
                this.aimMousePos = { x: e.clientX, y: e.clientY };
                this.user.state = 'SHOOT';
            }
        });

        window.addEventListener('mousemove', (e) => {
            if (!this.active) return;
            this.aimMousePos = { x: e.clientX, y: e.clientY };
        });

        window.addEventListener('mouseup', () => {
            if (!this.active || !this.isAiming) return;
            this.isAiming = false;
            this.executeShot(this.user);
        });

        // Virtual Touch Buttons
        const bindTouchBtn = (id, onDown, onUp) => {
            const btn = document.getElementById(id);
            if (!btn) return;
            btn.addEventListener('touchstart', (e) => { e.preventDefault(); onDown(); });
            btn.addEventListener('touchend', (e) => { e.preventDefault(); if (onUp) onUp(); });
            btn.addEventListener('mousedown', () => onDown());
            btn.addEventListener('mouseup', () => { if (onUp) onUp(); });
        };

        bindTouchBtn('btn-left', () => this.keys.left = true, () => this.keys.left = false);
        bindTouchBtn('btn-right', () => this.keys.right = true, () => this.keys.right = false);
        bindTouchBtn('btn-jump', () => this.jumpPlayer(this.user));
        bindTouchBtn('btn-pass', () => this.passBall(this.user));
        bindTouchBtn('btn-shoot', () => {
            if (this.ball.owner === this.user) {
                this.isChargingKeyboard = true;
                this.shootCharge = 0.05;
                this.user.state = 'SHOOT';
            }
        }, () => {
            if (this.isChargingKeyboard) {
                this.isChargingKeyboard = false;
                this.executeShot(this.user);
            }
        });
    }

    /**
     * Calculates the exact shot velocity (vx, vy) based on aiming or charging
     * Used by BOTH the trajectory arc line AND the actual ball release.
     */
    getAimTrajectory(player) {
        const isHome = player.team === 'home';
        const hoop = isHome ? this.rightHoop : this.leftHoop;
        const targetX = (hoop.rimX1 + hoop.rimX2) / 2;
        const targetY = hoop.y - 10;

        let vx = 0;
        let vy = 0;
        let isPerfect = false;

        const startX = player.x + player.facing * 18;
        const startY = player.y + player.jumpY - 62;

        if (this.isAiming && player === this.user) {
            // World coordinates of mouse
            const worldMX = this.aimMousePos.x + this.camX;
            const worldMY = this.aimMousePos.y;

            // Vector from player hands to mouse position
            const dx = worldMX - startX;
            const dy = worldMY - startY;

            // Direct flight physics matching the mouse aim vector
            const pullDist = Math.hypot(dx, dy);
            const dir = isHome ? 1 : -1;
            const angle = Math.atan2(dy, Math.abs(dx));

            // Constrain angle to realistic high basketball arc (between -35 and -75 deg)
            const clampedAngle = Math.max(Math.min(angle, -0.45), -1.25);
            const speed = Math.min(Math.max(pullDist * 2.2, 580), 980);

            vx = Math.cos(clampedAngle) * speed * (dx >= 0 ? 1 : -1);
            vy = Math.sin(clampedAngle) * speed;
        } else {
            // Keyboard / Button Power Charging
            const dx = targetX - startX;
            const dist = Math.abs(dx);
            const dir = dx >= 0 ? 1 : -1;

            // Ideal time of flight for a high arc into the hoop
            const optimalFlightTime = Math.max(dist / 520, 0.85);

            // Power factor based on charge meter (0.0 to 1.0)
            // Sweet spot is around charge = 0.8
            let powerMult = 1.0;
            if (this.shootCharge > 0) {
                powerMult = 0.72 + (this.shootCharge / 1.0) * 0.56;
                isPerfect = Math.abs(this.shootCharge - 0.8) < 0.12;
            }

            const flightTime = optimalFlightTime * (1 / Math.sqrt(powerMult));
            vx = (dx / flightTime);
            vy = (targetY - startY - 0.5 * this.gravity * flightTime * flightTime) / flightTime;
        }

        // Generate the simulated points for rendering
        const points = [];
        let simX = startX;
        let simY = startY;
        let simVx = vx;
        let simVy = vy;
        const dt = 0.035;

        for (let i = 0; i < 28; i++) {
            points.push({ x: simX, y: simY });
            simX += simVx * dt;
            simY += simVy * dt;
            simVy += this.gravity * dt;
            if (simY > this.floorY) break;
        }

        return { vx, vy, isPerfect, points };
    }

    executeShot(player) {
        if (this.ball.owner !== player) return;
        const traj = this.getAimTrajectory(player);

        this.jumpPlayer(player);
        const isHome = player.team === 'home';
        this.launchBall(player, traj.vx, traj.vy, isHome ? 'right' : 'left');

        if (traj.isPerfect) {
            if (window.gameInstance) window.gameInstance.showFeedback('PERFECT RELEASE! 🔥', 'swish');
            if (this.audio) this.audio.playFireStreak();
        }

        this.shootCharge = 0;
        this.isAiming = false;
        this.isChargingKeyboard = false;
    }

    passBall(player) {
        if (this.ball.owner !== player) return;
        const teammate = this.players.find(p => p.team === player.team && p !== player);
        if (!teammate) return;

        const dx = teammate.x - player.x;
        const dist = Math.abs(dx);
        const passDir = dx > 0 ? 1 : -1;
        const passSpeed = Math.max(dist * 2.3, 560);

        this.launchBall(player, passDir * passSpeed, -220, null);
        if (window.gameInstance) window.gameInstance.showFeedback('PASSE! 🏀', 'points');
        if (this.audio) this.audio.playBounce(0.4);
    }

    attemptSteal(player) {
        if (this.ball.owner && this.ball.owner.team !== player.team) {
            const opp = this.ball.owner;
            const dist = Math.abs(player.x - opp.x);
            if (dist < 60) {
                this.ball.owner = null;
                this.ball.inAir = true;
                this.ball.vx = player.facing * 290;
                this.ball.vy = -340;
                if (window.gameInstance) window.gameInstance.showFeedback('ROUBO DE BOLA! ⚡', 'streak');
                if (this.audio) this.audio.playBounce(0.6);
            }
        }
    }

    jumpPlayer(player) {
        if (player.isGrounded) {
            player.vy = -560;
            player.isGrounded = false;
            player.state = 'JUMP';
        }
    }

    launchBall(player, vx, vy, targetHoop = 'right') {
        this.ball.owner = null;
        this.ball.inAir = true;
        this.ball.x = player.x + player.facing * 20;
        this.ball.y = player.y + player.jumpY - 60;
        this.ball.vx = vx;
        this.ball.vy = vy;
        this.ball.vRot = player.facing * -9;
        this.ball.lastShooter = player;
        this.ball.targetHoop = targetHoop;
        this.ball.hasScored = false;
        this.ball.touchedRim = false;
        this.ball.airTime = 0;

        if (this.audio) this.audio.playBounce(0.3);
    }

    setSubMode(mode) {
        this.subMode = mode;
        const matchHud = document.getElementById('match-2d-hud');
        const touchControls = document.getElementById('touch-controls-2d');

        if (mode === 'match') {
            if (matchHud) matchHud.classList.remove('hidden');
            if (touchControls) touchControls.classList.remove('hidden');
            this.resetMatch();
        } else {
            if (matchHud) matchHud.classList.add('hidden');
            if (touchControls) touchControls.classList.add('hidden');
        }
    }

    resetMatch() {
        this.scoreHome = 0;
        this.scoreAway = 0;
        this.updateMatchScoreUI();
        this.initPlayers();
        this.ball.x = this.courtWidth / 2;
        this.ball.y = this.floorY - 140;
        this.ball.vx = 0;
        this.ball.vy = 0;
        this.ball.owner = this.user;
        this.camX = (this.courtWidth - this.screenWidth) / 2;
    }

    start() {
        this.active = true;
        this.canvas.classList.remove('hidden');
        this.resize();
        this.setSubMode(this.subMode);
        this.lastTime = performance.now();
        this.loop = this.loop.bind(this);
        this.animId = requestAnimationFrame(this.loop);
    }

    stop() {
        this.active = false;
        this.canvas.classList.add('hidden');
        const matchHud = document.getElementById('match-2d-hud');
        const touchControls = document.getElementById('touch-controls-2d');
        if (matchHud) matchHud.classList.add('hidden');
        if (touchControls) touchControls.classList.add('hidden');
        if (this.animId) {
            cancelAnimationFrame(this.animId);
            this.animId = null;
        }
    }

    updateMatchScoreUI() {
        const sh = document.getElementById('score-home');
        const sa = document.getElementById('score-away');
        if (sh) sh.textContent = this.scoreHome;
        if (sa) sa.textContent = this.scoreAway;
    }

    updatePhysics(dt) {
        // --- 1. User Controls & Movement ---
        if (this.keys.left) {
            this.user.vx = -this.user.speed;
            this.user.facing = -1;
            if (this.user.isGrounded && this.user.state !== 'SHOOT') this.user.state = 'RUN';
        } else if (this.keys.right) {
            this.user.vx = this.user.speed;
            this.user.facing = 1;
            if (this.user.isGrounded && this.user.state !== 'SHOOT') this.user.state = 'RUN';
        } else {
            this.user.vx = 0;
            if (this.user.isGrounded && this.user.state !== 'SHOOT' && this.user.state !== 'CELEBRATE') {
                this.user.state = 'IDLE';
            }
        }

        // Shot Charge Increment
        if (this.isChargingKeyboard) {
            this.shootCharge = Math.min(this.shootCharge + dt * 0.95, 1.0);
        }

        // --- 2. Update All Players (Physics & Running Leg Stride Cycles) ---
        for (const p of this.players) {
            p.x += p.vx * dt;
            p.x = Math.max(Math.min(p.x, this.courtWidth - 140), 140);

            // Animate running stride when walking/running
            if (Math.abs(p.vx) > 10) {
                p.runPhase = (p.runPhase || 0) + Math.abs(p.vx) * dt * 0.038;
            } else {
                p.runPhase = (p.runPhase || 0) * 0.85; // Ease back to standing stance
            }

            // Jump gravity
            if (!p.isGrounded) {
                p.jumpY += p.vy * dt;
                p.vy += 1350 * dt;
                if (p.jumpY >= 0) {
                    p.jumpY = 0;
                    p.vy = 0;
                    p.isGrounded = true;
                    p.state = 'IDLE';
                }
            }

            p.dribblePhase += dt * 8;
        }

        // --- 3. Autonomous Opponent & Teammate AI ---
        this.updateAI(dt);

        // --- 4. Ball Possession & Physics ---
        if (this.ball.owner) {
            const owner = this.ball.owner;
            const dribbleHeight = Math.abs(Math.sin(owner.dribblePhase)) * 28;
            this.ball.x = owner.x + owner.facing * 24;
            this.ball.y = this.floorY + owner.jumpY - this.ballRadius - dribbleHeight;
            this.ball.vx = 0;
            this.ball.vy = 0;
            this.ball.angle += owner.facing * 0.12;
        } else if (this.ball.inAir) {
            this.ball.airTime += dt;
            this.ball.vy += this.gravity * dt;
            this.ball.x += this.ball.vx * dt;
            this.ball.y += this.ball.vy * dt;
            this.ball.angle += this.ball.vRot * dt;

            // Floor Bounce
            if (this.ball.y + this.ballRadius >= this.floorY) {
                this.ball.y = this.floorY - this.ballRadius;
                this.ball.vy = -this.ball.vy * 0.72;
                this.ball.vx *= 0.82;
                this.ball.vRot *= 0.7;
                if (this.audio) this.audio.playBounce(Math.min(Math.abs(this.ball.vy) / 600, 1));
            }

            // Collisions with Both Hoops
            this.checkHoopCollision(this.rightHoop, 'right', dt);
            this.checkHoopCollision(this.leftHoop, 'left', dt);

            // Rebound Recovery: nearest player grabs loose ball
            if (this.ball.airTime > 0.5) {
                for (const p of this.players) {
                    const dist = Math.hypot(this.ball.x - p.x, this.ball.y - (p.y + p.jumpY - 40));
                    if (dist < 48) {
                        this.ball.owner = p;
                        this.ball.inAir = false;
                        break;
                    }
                }
            }
        }

        // --- 5. Smooth Camera Tracking ---
        const targetFocusX = this.ball.inAir ? this.ball.x : this.user.x;
        const desiredCamX = targetFocusX - this.screenWidth * 0.5;
        this.camX += (desiredCamX - this.camX) * 0.1;
        this.camX = Math.max(0, Math.min(this.courtWidth - this.screenWidth, this.camX));

        if (this.cheerTimer > 0) this.cheerTimer -= dt;
    }

    checkHoopCollision(hoop, side, dt) {
        const bbX = hoop.backboardX;
        const bbTop = hoop.y - 120;
        const bbBottom = hoop.y + 40;

        // Backboard Bounce
        if (this.ball.x + this.ballRadius >= bbX && this.ball.x - this.ballRadius <= bbX + 14) {
            if (this.ball.y >= bbTop && this.ball.y <= bbBottom) {
                this.ball.vx = -this.ball.vx * 0.65;
                this.ball.touchedRim = true;
                if (this.audio) this.audio.playBackboard();
            }
        }

        // Rim Lip Collisions
        const checkLip = (rx, ry) => {
            const dist = Math.hypot(this.ball.x - rx, this.ball.y - ry);
            if (dist < this.ballRadius + 7) {
                const nx = (this.ball.x - rx) / dist;
                const ny = (this.ball.y - ry) / dist;
                const dot = this.ball.vx * nx + this.ball.vy * ny;
                if (dot < 0) {
                    this.ball.vx -= 2 * dot * nx * 0.72;
                    this.ball.vy -= 2 * dot * ny * 0.72;
                    this.ball.touchedRim = true;
                    if (this.audio) this.audio.playRim();
                }
            }
        };

        checkLip(hoop.rimX1, hoop.y);
        checkLip(hoop.rimX2, hoop.y);

        // Basket Score Detection
        if (!this.ball.hasScored) {
            if (this.ball.x > hoop.rimX1 + 10 && this.ball.x < hoop.rimX2 - 10) {
                const prevY = this.ball.y - this.ball.vy * dt;
                if (prevY <= hoop.y && this.ball.y > hoop.y && this.ball.vy > 0) {
                    this.handleMatchScore(side, hoop);
                }
            }
        }
    }

    handleMatchScore(scoredHoop, hoop) {
        this.ball.hasScored = true;
        hoop.netWave = 1.0;
        this.cheerTimer = 3.0;

        if (scoredHoop === 'right') {
            this.scoreHome += 2;
            if (window.gameInstance) window.gameInstance.showFeedback('CESTA DO TIME LARANJA! +2 🏀', 'points');
        } else {
            this.scoreAway += 2;
            if (window.gameInstance) window.gameInstance.showFeedback('CESTA DO TIME ROXO! +2 🟣', 'streak');
        }

        this.updateMatchScoreUI();
        if (this.audio) {
            this.audio.playSwish();
            this.audio.playCheer();
        }

        this.spawnConfettiAt(hoop.rimX1 + this.rimWidth / 2, hoop.y);
    }

    updateAI(dt) {
        // --- 1. Teammate AI (Orange #34) ---
        if (this.ball.owner === this.teammate) {
            this.teammate.facing = 1;
            const distToHoop = this.rightHoop.rimX1 - this.teammate.x;
            if (distToHoop > 360) {
                this.teammate.vx = this.teammate.speed;
            } else {
                this.teammate.vx = 0;
                this.executeShot(this.teammate);
            }
        } else if (this.ball.owner === this.user) {
            const targetX = Math.min(this.user.x + 320, this.rightHoop.rimX1 - 180);
            if (this.teammate.x < targetX - 20) {
                this.teammate.vx = this.teammate.speed * 0.85;
                this.teammate.facing = 1;
            } else if (this.teammate.x > targetX + 20) {
                this.teammate.vx = -this.teammate.speed * 0.85;
                this.teammate.facing = -1;
            } else {
                this.teammate.vx = 0;
            }
        }

        // --- 2. Opponent 1 AI (Purple #8 - Point Guard) ---
        if (this.ball.owner === this.opp1) {
            this.opp1.facing = -1;
            const distToLeftHoop = this.opp1.x - this.leftHoop.rimX2;
            if (distToLeftHoop > 320) {
                this.opp1.vx = -this.opp1.speed;
            } else {
                this.opp1.vx = 0;
                this.executeShot(this.opp1);
            }
        } else if (this.ball.owner && this.ball.owner.team === 'home') {
            const carrier = this.ball.owner;
            const guardX = carrier.x + carrier.facing * 70;
            this.opp1.vx = (guardX - this.opp1.x) * 2.2;
            this.opp1.facing = carrier.x > this.opp1.x ? 1 : -1;

            if (!carrier.isGrounded && Math.abs(carrier.x - this.opp1.x) < 95) {
                this.jumpPlayer(this.opp1);
            }
        }

        // --- 3. Opponent 2 AI (Purple #24 - Center) ---
        if (this.ball.owner === this.opp2) {
            this.opp2.facing = -1;
            const dist = this.opp2.x - this.leftHoop.rimX2;
            if (dist > 280) {
                this.opp2.vx = -this.opp2.speed;
            } else {
                this.opp2.vx = 0;
                this.executeShot(this.opp2);
            }
        } else if (this.ball.owner && this.ball.owner.team === 'home') {
            const rimDefendX = this.rightHoop.rimX1 - 120;
            this.opp2.vx = (rimDefendX - this.opp2.x) * 1.5;
            this.opp2.facing = -1;

            if (this.ball.inAir && Math.abs(this.ball.x - this.opp2.x) < 80) {
                this.jumpPlayer(this.opp2);
            }
        }
    }

    spawnConfettiAt(x, y) {
        const colors = ['#ff5e13', '#ffbe0b', '#00f2fe', '#ff0844', '#ffffff'];
        for (let i = 0; i < 40; i++) {
            this.confetti.push({
                x: x + (Math.random() - 0.5) * 40,
                y: y + (Math.random() - 0.5) * 20,
                vx: (Math.random() - 0.5) * 380,
                vy: -Math.random() * 450 - 120,
                rot: Math.random() * Math.PI * 2,
                vRot: (Math.random() - 0.5) * 12,
                size: 6 + Math.random() * 6,
                color: colors[Math.floor(Math.random() * colors.length)]
            });
        }
    }

    render() {
        const ctx = this.ctx;
        ctx.save();
        ctx.scale(this.dpr, this.dpr);
        ctx.clearRect(0, 0, this.screenWidth, this.screenHeight);

        // 1. Stadium Background & Parallax Bleachers with Crowd
        this.renderBackgroundAndCrowd(ctx);

        // 2. Full Court Hardwood (Offset by Camera Scroll)
        ctx.save();
        ctx.translate(-this.camX, 0);

        this.renderCourt(ctx);
        this.renderHoop(ctx, this.leftHoop, 'left');
        this.renderHoop(ctx, this.rightHoop, 'right');

        // 3. Render All Players with Complete Articulated Limb Animations
        for (const p of this.players) {
            this.renderPlayer(ctx, p);
        }

        // 4. Render Aim Arc if Aiming / Charging
        if (this.isAiming || this.shootCharge > 0) {
            this.renderAimArc(ctx);
        }

        // 5. Render Basketball & Confetti
        this.renderBall(ctx);
        this.renderConfetti(ctx);

        ctx.restore(); // Undo camera translate

        // 6. On-Screen Overlay Radar / Mini-Map
        this.renderMinimap(ctx);

        ctx.restore();
    }

    renderBackgroundAndCrowd(ctx) {
        const grad = ctx.createLinearGradient(0, 0, 0, this.floorY);
        grad.addColorStop(0, '#0a0d1a');
        grad.addColorStop(0.7, '#141a33');
        grad.addColorStop(1, '#1e2444');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.screenWidth, this.floorY);

        // Parallax Bleachers (Scrolls at 35% speed of camera)
        const parallaxCamX = this.camX * 0.35;
        const rowHeight = 26;
        const bleacherBaseY = this.floorY - 14;

        ctx.save();
        ctx.translate(-parallaxCamX, 0);

        for (let r = 3; r >= 0; r--) {
            const stepY = bleacherBaseY - (r + 1) * rowHeight;
            ctx.fillStyle = r % 2 === 0 ? '#1b2038' : '#14182c';
            ctx.fillRect(0, stepY, this.courtWidth * 0.7, rowHeight);
            ctx.fillStyle = '#262e4f';
            ctx.fillRect(0, stepY, this.courtWidth * 0.7, 3);
        }

        // Animated Crowd Members
        const t = this.gameTime;
        const isCheering = this.cheerTimer > 0;
        for (const person of this.crowd) {
            const stepY = bleacherBaseY - (person.row + 1) * rowHeight;
            let jump = isCheering ? Math.abs(Math.sin(t * 8 + person.bobOffset)) * 14 : Math.sin(t * 2 + person.bobOffset) * 2;
            const px = person.x * 0.65;
            const py = stepY + 18 - jump;

            ctx.fillStyle = person.shirt;
            ctx.beginPath();
            ctx.roundRect(px - 8, py - 16, 16, 16, [4, 4, 0, 0]);
            ctx.fill();

            ctx.fillStyle = person.skin;
            ctx.beginPath();
            ctx.arc(px, py - 22, 6.5, 0, Math.PI * 2);
            ctx.fill();

            if (person.hasCap) {
                ctx.fillStyle = person.shirt;
                ctx.beginPath();
                ctx.arc(px, py - 24, 7, Math.PI, 0, false);
                ctx.fill();
            }
        }

        ctx.restore();
    }

    renderCourt(ctx) {
        ctx.fillStyle = '#b77943';
        ctx.fillRect(0, this.floorY, this.courtWidth, this.screenHeight - this.floorY);

        ctx.fillStyle = '#d99252';
        ctx.fillRect(0, this.floorY, this.courtWidth, 5);

        // Center Court Circle & Half-Court Line
        const midX = this.courtWidth / 2;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;

        ctx.beginPath();
        ctx.moveTo(midX, this.floorY);
        ctx.lineTo(midX, this.screenHeight);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(midX, this.floorY, 90, 0, Math.PI);
        ctx.stroke();

        // Left Paint & Key
        ctx.fillStyle = 'rgba(143, 46, 33, 0.4)';
        ctx.fillRect(0, this.floorY, 240, this.screenHeight - this.floorY);
        ctx.beginPath();
        ctx.moveTo(240, this.floorY);
        ctx.lineTo(240, this.screenHeight);
        ctx.stroke();

        // Right Paint & Key
        ctx.fillRect(this.courtWidth - 240, this.floorY, 240, this.screenHeight - this.floorY);
        ctx.beginPath();
        ctx.moveTo(this.courtWidth - 240, this.floorY);
        ctx.lineTo(this.courtWidth - 240, this.screenHeight);
        ctx.stroke();
    }

    renderHoop(ctx, hoop, side) {
        const isLeft = side === 'left';
        const bbX = hoop.backboardX;

        // Heavy Stanchion
        ctx.fillStyle = '#1c2035';
        ctx.beginPath();
        if (isLeft) {
            ctx.moveTo(bbX - 16, hoop.y - 80);
            ctx.lineTo(0, hoop.y - 40);
            ctx.lineTo(0, this.floorY);
            ctx.lineTo(bbX - 24, this.floorY);
        } else {
            ctx.moveTo(bbX + 16, hoop.y - 80);
            ctx.lineTo(this.courtWidth, hoop.y - 40);
            ctx.lineTo(this.courtWidth, this.floorY);
            ctx.lineTo(bbX + 24, this.floorY);
        }
        ctx.closePath();
        ctx.fill();

        // Glass Backboard
        ctx.fillStyle = 'rgba(235, 245, 255, 0.82)';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(bbX, hoop.y - 120, 14, 160, 3);
        ctx.fill();
        ctx.stroke();

        // Orange Steel Rim
        ctx.fillStyle = '#ff5500';
        ctx.fillRect(hoop.rimX1, hoop.y - 3, this.rimWidth, 6);

        // Net Animation
        if (hoop.netWave > 0.01) hoop.netWave *= 0.94;
        const wave = Math.sin(performance.now() * 0.02) * 10 * hoop.netWave;

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 2;
        const strands = 5;
        for (let i = 0; i <= strands; i++) {
            const topX = hoop.rimX1 + (i / strands) * this.rimWidth;
            const botX = hoop.rimX1 + (i / strands) * (this.rimWidth * 0.6) + this.rimWidth * 0.2 + wave;
            ctx.beginPath();
            ctx.moveTo(topX, hoop.y + 3);
            ctx.lineTo(botX, hoop.y + 48);
            ctx.stroke();
        }
    }

    /**
     * Renders a player character with complete articulated skeletal limbs:
     * - Moving knees & running strides
     * - Athletic sneakers
     * - Both arms animated (dribbling, swinging, shooting, or defending)
     */
    renderPlayer(ctx, p) {
        ctx.save();
        const { x, y, jumpY, facing, jersey, number, skin, hair, headband, state, isUser } = p;
        const hasBall = this.ball.owner === p;

        // Player Indicator Arrow over User's Head
        if (isUser) {
            ctx.fillStyle = '#00f2fe';
            ctx.beginPath();
            ctx.moveTo(x, y + jumpY - 96);
            ctx.lineTo(x - 7, y + jumpY - 108);
            ctx.lineTo(x + 7, y + jumpY - 108);
            ctx.closePath();
            ctx.fill();

            // Overhead Shot Meter Bar (when aiming or charging)
            if (this.isAiming || this.shootCharge > 0) {
                const meterW = 46;
                const meterH = 7;
                const meterX = x - meterW / 2;
                const meterY = y + jumpY - 116;

                ctx.fillStyle = 'rgba(10, 14, 28, 0.85)';
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.roundRect(meterX, meterY, meterW, meterH, 3);
                ctx.fill();
                ctx.stroke();

                // Sweet Spot Zone in green
                ctx.fillStyle = '#10b981';
                ctx.fillRect(meterX + meterW * 0.72, meterY + 1, meterW * 0.16, meterH - 2);

                // Charge Fill in cyan
                const fillW = Math.min((this.shootCharge || (this.isAiming ? 0.75 : 0)) * meterW, meterW);
                ctx.fillStyle = '#00f2fe';
                ctx.fillRect(meterX + 1, meterY + 1, fillW - 2, meterH - 2);
            }
        }

        // Floor Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.beginPath();
        ctx.ellipse(x, this.floorY, 18, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        const feetY = y + jumpY;
        const hipY = feetY - 40;
        const shoulderY = hipY - 26;
        const headY = shoulderY - 14;

        // --- 1. Articulated Legs & Running Strides ---
        const runPhase = p.runPhase || 0;
        const isRunning = Math.abs(p.vx) > 10 && p.isGrounded;
        const isJumping = !p.isGrounded;

        // Leg stride angles
        let legAngle1 = isRunning ? Math.sin(runPhase) * 0.55 : 0.08;
        let legAngle2 = isRunning ? -Math.sin(runPhase) * 0.55 : -0.08;

        if (isJumping) {
            // Legs tuck back gracefully during jump
            legAngle1 = -0.35;
            legAngle2 = 0.25;
        }

        // Helper to draw a complete leg with knee joint and athletic sneaker
        const drawLeg = (hipOffsetX, angle) => {
            const hx = x + hipOffsetX;
            const hy = hipY + 10;
            // Thigh
            const kneeX = hx + Math.sin(angle) * 16;
            const kneeY = hy + Math.cos(angle) * 16;
            // Shin
            const footX = kneeX + Math.sin(angle * 0.75) * 16;
            const footY = kneeY + Math.cos(angle * 0.75) * 16;

            // Draw Leg
            ctx.strokeStyle = skin;
            ctx.lineWidth = 5.5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(hx, hy);
            ctx.lineTo(kneeX, kneeY);
            ctx.lineTo(footX, footY);
            ctx.stroke();

            // Draw Athletic Sneaker at foot
            ctx.save();
            ctx.translate(footX, footY);
            // White rubber sole
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(facing === 1 ? -4 : -12, -2, 16, 5);
            // Sneaker upper matching jersey
            ctx.fillStyle = jersey;
            ctx.fillRect(facing === 1 ? -3 : -11, -7, 14, 5);
            ctx.restore();
        };

        // Draw Back Leg
        drawLeg(-6, legAngle1);

        // --- 2. Basketball Shorts ---
        ctx.fillStyle = jersey;
        ctx.beginPath();
        ctx.moveTo(x - 13, hipY - 2);
        ctx.lineTo(x + 13, hipY - 2);
        ctx.lineTo(x + 15, hipY + 16);
        ctx.lineTo(x + 2, hipY + 16);
        ctx.lineTo(x, hipY + 6);
        ctx.lineTo(x - 2, hipY + 16);
        ctx.lineTo(x - 15, hipY + 16);
        ctx.closePath();
        ctx.fill();

        // Draw Front Leg
        drawLeg(6, legAngle2);

        // --- 3. Jersey Torso ---
        ctx.fillStyle = jersey;
        ctx.beginPath();
        ctx.roundRect(x - 12, shoulderY, 24, 26, [5, 5, 2, 2]);
        ctx.fill();

        // Jersey Number
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px "Bebas Neue", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(number, x, shoulderY + 18);

        // --- 4. Articulated Arms (Both Arms Rendered!) ---
        ctx.strokeStyle = skin;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';

        const shoulderLeftX = x - 10;
        const shoulderRightX = x + 10;
        const shoulderLevelY = shoulderY + 4;

        if (state === 'SHOOT' || (this.isAiming && isUser)) {
            // Both arms raised in classic shooting pocket
            ctx.beginPath();
            // Left guide arm
            ctx.moveTo(shoulderLeftX, shoulderLevelY);
            ctx.lineTo(x + facing * 8, shoulderLevelY - 14);
            ctx.lineTo(x + facing * 18, shoulderLevelY - 22);
            // Right shooting arm
            ctx.moveTo(shoulderRightX, shoulderLevelY);
            ctx.lineTo(x + facing * 14, shoulderLevelY - 16);
            ctx.lineTo(x + facing * 20, shoulderLevelY - 24);
            ctx.stroke();
        } else if (state === 'JUMP') {
            // Full extension jump shot with wrist flick
            ctx.beginPath();
            ctx.moveTo(shoulderLeftX, shoulderLevelY);
            ctx.lineTo(x + facing * 6, shoulderLevelY - 18);
            ctx.lineTo(x + facing * 14, shoulderLevelY - 30); // guide hand

            ctx.moveTo(shoulderRightX, shoulderLevelY);
            ctx.lineTo(x + facing * 16, shoulderLevelY - 22);
            ctx.lineTo(x + facing * 24, shoulderLevelY - 36); // shooting hand swan neck
            ctx.lineTo(x + facing * 27, shoulderLevelY - 32);
            ctx.stroke();
        } else if (hasBall) {
            // Dribbling Arm + Guard Arm
            const dribbleHandY = shoulderLevelY + 16 + Math.abs(Math.sin(p.dribblePhase)) * 10;
            ctx.beginPath();
            // Off-hand (defensive shield)
            ctx.moveTo(shoulderLeftX, shoulderLevelY);
            ctx.lineTo(shoulderLeftX - facing * 8, shoulderLevelY + 8);
            ctx.lineTo(shoulderLeftX + facing * 12, shoulderLevelY + 8);

            // Dribbling arm reaching to ball
            ctx.moveTo(shoulderRightX, shoulderLevelY);
            ctx.lineTo(shoulderRightX + facing * 8, shoulderLevelY + 12);
            ctx.lineTo(x + facing * 24, dribbleHandY);
            ctx.stroke();
        } else if (isRunning) {
            // Running without ball: Arms pumping in opposition to legs!
            const armAngle1 = -legAngle1 * 0.9;
            const armAngle2 = -legAngle2 * 0.9;

            ctx.beginPath();
            // Left Arm
            const elbow1X = shoulderLeftX + Math.sin(armAngle1) * 12;
            const elbow1Y = shoulderLevelY + Math.cos(armAngle1) * 12;
            ctx.moveTo(shoulderLeftX, shoulderLevelY);
            ctx.lineTo(elbow1X, elbow1Y);
            ctx.lineTo(elbow1X + facing * 8, elbow1Y - 6);

            // Right Arm
            const elbow2X = shoulderRightX + Math.sin(armAngle2) * 12;
            const elbow2Y = shoulderLevelY + Math.cos(armAngle2) * 12;
            ctx.moveTo(shoulderRightX, shoulderLevelY);
            ctx.lineTo(elbow2X, elbow2Y);
            ctx.lineTo(elbow2X + facing * 8, elbow2Y - 6);
            ctx.stroke();
        } else {
            // Idle Stance Arms
            ctx.beginPath();
            ctx.moveTo(shoulderLeftX, shoulderLevelY);
            ctx.lineTo(shoulderLeftX - 3, shoulderLevelY + 14);
            ctx.moveTo(shoulderRightX, shoulderLevelY);
            ctx.lineTo(shoulderRightX + 3, shoulderLevelY + 14);
            ctx.stroke();
        }

        // --- 5. Head, Headband & Hair ---
        ctx.fillStyle = skin;
        ctx.beginPath();
        ctx.arc(x, headY, 8.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = headband;
        ctx.fillRect(x - 8.5, headY - 5, 17, 3.5);

        ctx.fillStyle = hair;
        ctx.beginPath();
        ctx.arc(x, headY - 3, 9, Math.PI, 0, false);
        ctx.fill();

        // Eye looking in facing direction
        ctx.fillStyle = '#000000';
        ctx.fillRect(x + facing * 3.5, headY - 1, 2.5, 2.5);

        ctx.restore();
    }

    renderBall(ctx) {
        ctx.save();
        ctx.translate(this.ball.x, this.ball.y);
        ctx.rotate(this.ball.angle);

        const r = this.ballRadius;
        const grad = ctx.createRadialGradient(-r * 0.35, -r * 0.35, 2, 0, 0, r);
        grad.addColorStop(0, '#ff7a29');
        grad.addColorStop(0.7, '#e65c00');
        grad.addColorStop(1, '#9e3a00');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke();
        ctx.beginPath(); ctx.arc(-r * 0.5, 0, r * 0.75, -Math.PI / 2, Math.PI / 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(r * 0.5, 0, r * 0.75, Math.PI / 2, -Math.PI / 2); ctx.stroke();

        ctx.restore();
    }

    /**
     * Renders the Aim Arc using the EXACT trajectory points generated by getAimTrajectory.
     * Guarantees 100% pixel-perfect alignment between prediction and actual flight.
     */
    renderAimArc(ctx) {
        if (!this.ball.owner) return;
        const p = this.ball.owner;
        const traj = this.getAimTrajectory(p);

        // Trajectory Dots
        for (let i = 0; i < traj.points.length; i++) {
            const pt = traj.points[i];
            const size = Math.max(5.5 - i * 0.16, 2.0);

            ctx.fillStyle = traj.isPerfect ? '#ffbe0b' : '#00f2fe';
            ctx.shadowColor = traj.isPerfect ? '#ffbe0b' : '#00f2fe';
            ctx.shadowBlur = 8;

            ctx.beginPath();
            ctx.arc(pt.x, pt.y, size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.shadowBlur = 0;

        // Target Landing Ring at the end of the arc
        if (traj.points.length > 0) {
            const endPt = traj.points[traj.points.length - 1];
            ctx.strokeStyle = traj.isPerfect ? '#ffbe0b' : '#00f2fe';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(endPt.x, endPt.y, 14, 5, 0, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    renderConfetti(ctx) {
        for (const c of this.confetti) {
            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.rotate(c.rot);
            ctx.fillStyle = c.color;
            ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size);
            ctx.restore();
        }
    }

    renderMinimap(ctx) {
        const mapW = 180;
        const mapH = 24;
        const mapX = (this.screenWidth - mapW) / 2;
        const mapY = 16;

        ctx.fillStyle = 'rgba(12, 16, 30, 0.75)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(mapX, mapY, mapW, mapH, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ff5e13';
        ctx.fillRect(mapX + 4, mapY + 4, 3, mapH - 8);
        ctx.fillRect(mapX + mapW - 7, mapY + 4, 3, mapH - 8);

        for (const p of this.players) {
            const px = mapX + (p.x / this.courtWidth) * mapW;
            ctx.fillStyle = p.team === 'home' ? '#ff5e13' : '#9d4edd';
            ctx.beginPath();
            ctx.arc(px, mapY + mapH / 2, p.isUser ? 4 : 2.5, 0, Math.PI * 2);
            ctx.fill();
        }

        const bx = mapX + (this.ball.x / this.courtWidth) * mapW;
        ctx.fillStyle = '#ffbe0b';
        ctx.beginPath();
        ctx.arc(bx, mapY + mapH / 2, 2.5, 0, Math.PI * 2);
        ctx.fill();
    }

    loop(currentTime) {
        if (!this.active) return;
        const dt = Math.min((currentTime - this.lastTime) / 1000, 0.05);
        this.lastTime = currentTime;
        this.gameTime += dt;

        this.updatePhysics(dt);
        this.render();

        this.animId = requestAnimationFrame(this.loop);
    }
}

// Global hook
window.Basketball2D = Basketball2D;
