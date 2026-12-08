// Main Game Engine, Cameras, Controls, Game Modes & FX
class PenaltyGame {
    constructor() {
        this.container = document.getElementById('canvas-container');
        this.scene = null;
        this.camera = null;
        this.renderer = null;

        // Entities
        this.stadium = null;
        this.ball = null;
        this.goalkeeper = null;
        this.player = null;
        this.matchEngine = null;

        // Master Game Mode: 'penalties' or 'match'
        this.masterMode = 'penalties';

        // Game State (for penalty mode)
        this.gameMode = 'classic'; // 'classic', 'streak', 'targets', 'keeper'
        this.state = 'READY'; // READY, AIMING, KICKING, FLYING, RESULT, CELEBRATION
        this.cameraMode = 'behind'; // 'behind', 'follow', 'tv', 'keeper'

        // Match Scores & Progress
        this.playerScore = 0;
        this.cpuScore = 0;
        this.round = 0;
        this.maxRounds = 5;
        this.playerShots = []; // array of 'goal' | 'miss'
        this.cpuShots = [];
        this.streak = 0;
        this.bestStreak = parseInt(localStorage.getItem('penalty_best_streak') || '0', 10);
        this.totalPoints = 0;

        // Shot Controls (Swipe / Drag)
        this.isDragging = false;
        this.dragStartX = 0;
        this.dragStartY = 0;
        this.dragStartTime = 0;
        this.dragPoints = [];
        this.trailCanvas = document.getElementById('trail-canvas');
        this.trailCtx = this.trailCanvas ? this.trailCanvas.getContext('2d') : null;

        // Precision Mode Settings
        this.controlMode = 'swipe'; // 'swipe' or 'precision'
        this.precisionTarget = { x: 0, y: 1.5 };
        this.powerMeterVal = 0.5;
        this.powerMeterDirection = 1;
        this.isPowerCharging = false;
        this.curveVal = 0;

        // Targets for Target Challenge mode
        this.targetMeshes = [];

        // Camera animation
        this.camDefaultPos = new THREE.Vector3(0, 1.85, 14.2);
        this.camDefaultLook = new THREE.Vector3(0, 1.2, 0);
        this.currentCamPos = this.camDefaultPos.clone();
        this.currentCamLook = this.camDefaultLook.clone();

        // Slow motion control
        this.timeScale = 1.0;
        this.slowMoTimer = 0;

        // Confetti system
        this.confettiCanvas = document.getElementById('confetti-canvas');
        this.confettiCtx = this.confettiCanvas ? this.confettiCanvas.getContext('2d') : null;
        this.confettiParticles = [];

        this.init();
    }

    init() {
        this.setupThree();
        this.stadium = new Stadium(this.scene);
        this.ball = new Ball(this.scene);
        this.goalkeeper = new Goalkeeper(this.scene);
        this.player = new Player(this.scene);
        this.matchEngine = new MatchEngine(this.scene, this.camera, this.ball);

        this.setupEvents();
        this.setupTargets();
        this.resize();
        this.updateHUD();

        // Start render loop
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));

        // Initial whistle sound on first user interaction
        const startInteraction = () => {
            if (window.soundFX) {
                window.soundFX.init();
                window.soundFX.playWhistle();
            }
            window.removeEventListener('pointerdown', startInteraction);
        };
        window.addEventListener('pointerdown', startInteraction);
    }

    setupThree() {
        this.scene = new THREE.Scene();

        this.camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 150);
        this.camera.position.copy(this.camDefaultPos);
        this.camera.lookAt(this.camDefaultLook);

        // Optimized WebGLRenderer for maximum framerate
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            powerPreference: 'high-performance',
            precision: 'mediump' // Drastically reduces fragment shader overhead
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);

        // Quality preset ('turbo' = 60 FPS guaranteed, 'high' = maximum graphics)
        this.quality = localStorage.getItem('penalty_graphics_quality') || 'turbo';
        this.applyQualitySettings();

        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.05;

        this.container.appendChild(this.renderer.domElement);

        // Simple FPS counter
        this.frameCount = 0;
        this.lastFpsUpdate = performance.now();
        this.fps = 60;
    }

    applyQualitySettings() {
        if (this.quality === 'turbo') {
            // Turbo 60 FPS: Standard 1.0 pixel ratio, fast PCF shadows
            this.renderer.setPixelRatio(1.0);
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFShadowMap;
        } else {
            // High Quality: devicePixelRatio up to 1.3
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.3));
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFShadowMap;
        }
    }

    setQuality(mode) {
        this.quality = mode;
        localStorage.setItem('penalty_graphics_quality', mode);
        this.applyQualitySettings();
        this.resize();
    }

    setupTargets() {
        // Floating concentric circular targets in upper 90 corners (gaveta)
        const targetPositions = [
            { x: -3.0, y: 2.1, z: 0.1, points: 500, label: '500' },
            { x: 3.0, y: 2.1, z: 0.1, points: 500, label: '500' },
            { x: -3.0, y: 0.6, z: 0.1, points: 250, label: '250' },
            { x: 3.0, y: 0.6, z: 0.1, points: 250, label: '250' }
        ];

        this.targetMeshes = targetPositions.map(pos => {
            const group = new THREE.Group();
            group.position.set(pos.x, pos.y, pos.z);

            // Ring 1
            const ringGeo1 = new THREE.RingGeometry(0.35, 0.45, 32);
            const ringMat1 = new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide });
            const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
            group.add(ring1);

            // Ring 2
            const ringGeo2 = new THREE.RingGeometry(0.2, 0.35, 32);
            const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
            const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
            group.add(ring2);

            // Bullseye
            const bullGeo = new THREE.CircleGeometry(0.2, 32);
            const bullMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide });
            const bull = new THREE.Mesh(bullGeo, bullMat);
            group.add(bull);

            group.userData = { points: pos.points, radius: 0.45, hit: false };
            group.visible = (this.gameMode === 'targets');
            this.scene.add(group);
            return group;
        });
    }

    setupEvents() {
        window.addEventListener('resize', () => this.resize());

        // Pointer / Touch / Mouse interactions for shooting
        const canvas = this.renderer.domElement;

        canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
        window.addEventListener('pointermove', (e) => this.onPointerMove(e));
        window.addEventListener('pointerup', (e) => this.onPointerUp(e));
    }

    resize() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();

        this.renderer.setSize(width, height);

        if (this.trailCanvas) {
            this.trailCanvas.width = width;
            this.trailCanvas.height = height;
        }
        if (this.confettiCanvas) {
            this.confettiCanvas.width = width;
            this.confettiCanvas.height = height;
        }
    }

    // --- Shooting Controls: Swipe / Flick ---
    onPointerDown(e) {
        if (this.masterMode === 'match') return;
        if (this.state !== 'READY') return;
        if (e.target.closest('#hud-overlay') && !e.target.closest('#kick-area')) return;

        if (this.gameMode === 'keeper') {
            // Player is the Goalkeeper! Dive towards clicked point
            this.handlePlayerGoalkeeperDive(e);
            return;
        }

        if (this.controlMode === 'swipe') {
            this.isDragging = true;
            this.dragStartX = e.clientX;
            this.dragStartY = e.clientY;
            this.dragStartTime = performance.now();
            this.dragPoints = [{ x: e.clientX, y: e.clientY, time: this.dragStartTime }];
        }
    }

    onPointerMove(e) {
        if (!this.isDragging) return;

        this.dragPoints.push({ x: e.clientX, y: e.clientY, time: performance.now() });
        this.drawKickTrail();
    }

    onPointerUp(e) {
        if (!this.isDragging) return;
        this.isDragging = false;

        const endTime = performance.now();
        const duration = Math.max(40, endTime - this.dragStartTime);
        const deltaX = e.clientX - this.dragStartX;
        const deltaY = this.dragStartY - e.clientY; // Upward swipe is positive

        this.clearTrail();

        // Must swipe upwards to kick
        if (deltaY < 35) {
            return; // Too short / accidental click
        }

        // Calculate power from swipe speed & distance
        const distance = Math.hypot(deltaX, deltaY);
        const speed = distance / duration; // pixels per ms
        const power = Math.min(1.0, Math.max(0.35, speed * 0.42));

        // Horizontal target calculation (-3.66m to 3.66m is post to post)
        // Ratio of screen swipe
        const screenW = window.innerWidth;
        const screenH = window.innerHeight;
        const targetX = (deltaX / (screenW * 0.28)) * 3.6;

        // Elevation calculation (0 to 2.44m is crossbar height)
        const targetY = Math.min(3.0, Math.max(0.15, (deltaY / (screenH * 0.45)) * 2.5));

        // Curve Calculation based on curvature of drag points
        let curveSpin = 0;
        if (this.dragPoints.length >= 4) {
            const midIndex = Math.floor(this.dragPoints.length / 2);
            const midPoint = this.dragPoints[midIndex];
            // Straight line projection at mid time
            const expectedX = this.dragStartX + (deltaX * 0.5);
            const deviationX = midPoint.x - expectedX;
            curveSpin = Math.max(-1.0, Math.min(1.0, deviationX / 60));
        }

        this.executeShot(power, targetX, targetY, curveSpin);
    }

    drawKickTrail() {
        if (!this.trailCtx || this.dragPoints.length < 2) return;
        const ctx = this.trailCtx;
        ctx.clearRect(0, 0, this.trailCanvas.width, this.trailCanvas.height);

        ctx.strokeStyle = '#00f59b';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = '#00f59b';
        ctx.shadowBlur = 12;

        ctx.beginPath();
        ctx.moveTo(this.dragPoints[0].x, this.dragPoints[0].y);
        for (let i = 1; i < this.dragPoints.length; i++) {
            ctx.lineTo(this.dragPoints[i].x, this.dragPoints[i].y);
        }
        ctx.stroke();

        // Glowing ball cursor at tip
        const last = this.dragPoints[this.dragPoints.length - 1];
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(last.x, last.y, 8, 0, Math.PI * 2);
        ctx.fill();
    }

    clearTrail() {
        if (this.trailCtx) {
            this.trailCtx.clearRect(0, 0, this.trailCanvas.width, this.trailCanvas.height);
        }
        this.dragPoints = [];
    }

    // Execute Player Kick with 3D Character Run-up and Strike Animation
    executeShot(power, targetX, targetY, curveSpin) {
        this.state = 'KICKING';

        // Calculate radar speed (e.g. 80 - 135 km/h)
        const kmh = Math.round(power * 55 + 75);
        const speedEl = document.getElementById('radar-speed');
        if (speedEl) {
            speedEl.textContent = `${kmh} km/h`;
            speedEl.classList.add('pulse');
        }

        const onBallContact = () => {
            this.state = 'FLYING';
            this.cameraMode = 'follow';

            // Kick the ball
            this.ball.kick(power, targetX, targetY, curveSpin);

            // Goalkeeper reacts to shot
            this.goalkeeper.reactToShot(this.ball, targetX, targetY);
        };

        if (this.player) {
            this.player.kick(onBallContact);
        } else {
            onBallContact();
        }
    }

    // Precision Mode Kick (Button trigger)
    executePrecisionShot() {
        if (this.state !== 'READY') return;
        const power = this.powerMeterVal;
        const targetX = this.precisionTarget.x;
        const targetY = this.precisionTarget.y;
        const curve = this.curveVal;

        this.executeShot(power, targetX, targetY, curve);
    }

    // --- Mode: Player as Goalkeeper! ---
    handlePlayerGoalkeeperDive(e) {
        if (this.state !== 'READY' && this.state !== 'FLYING') return;

        // Convert screen click into Goal coordinates
        const rect = this.renderer.domElement.getBoundingClientRect();
        const normX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const normY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

        const targetX = normX * 3.8;
        const targetY = Math.max(0.3, Math.min(2.4, (normY + 1) * 1.3));

        this.goalkeeper.startDive(targetX, targetY);
    }

    triggerCPUShot() {
        // CPU chooses a corner to shoot at
        const corners = [
            { x: -3.1, y: 2.1 }, // Top left
            { x: 3.1, y: 2.1 },  // Top right
            { x: -3.0, y: 0.5 }, // Low left
            { x: 3.0, y: 0.5 },  // Low right
            { x: (Math.random() - 0.5) * 4.0, y: Math.random() * 2.2 + 0.3 }
        ];
        const chosen = corners[Math.floor(Math.random() * corners.length)];
        const power = 0.75 + Math.random() * 0.2;
        const curve = (Math.random() - 0.5) * 0.8;

        this.state = 'KICKING';
        const onBallContact = () => {
            this.state = 'FLYING';
            this.ball.kick(power, chosen.x, chosen.y, curve);
        };

        if (this.player) {
            this.player.kick(onBallContact);
        } else {
            onBallContact();
        }
    }

    // --- Result Verification & Score Processing ---
    checkResult() {
        if (this.state !== 'FLYING') return;

        // Has ball stopped or passed beyond reach?
        const isFinished = !this.ball.isMoving || this.ball.position.z < -1.8 || (this.ball.hasBeenSaved && this.ball.flightTime > 1.2) || (this.ball.isOutOfBounds && this.ball.flightTime > 1.0);

        if (isFinished) {
            this.state = 'RESULT';
            this.handleShotOutcome();
        }
    }

    handleShotOutcome() {
        let isGoal = this.ball.hasScored && !this.ball.hasBeenSaved;
        let resultType = 'miss';
        let bannerText = 'PRA FORA!';
        let subText = 'Chute descalibrado!';

        if (isGoal) {
            resultType = 'goal';
            this.goalkeeper.state = 'CONCEDED';
            if (this.player) this.player.celebrate();
            if (window.soundFX) window.soundFX.playCheer();

            // Check if top corner (gaveta)
            const isTopCorner = Math.abs(this.ball.position.x) > 2.4 && this.ball.position.y > 1.7;
            if (isTopCorner) {
                bannerText = 'GOLAÇO NA GAVETA!';
                subText = 'Incrível! Onde a coruja dorme!';
                this.totalPoints += 500;
            } else {
                bannerText = 'GOOOOOOL!';
                subText = 'Bola na rede com categoria!';
                this.totalPoints += 250;
            }

            this.streak++;
            if (this.streak > this.bestStreak) {
                this.bestStreak = this.streak;
                localStorage.setItem('penalty_best_streak', this.bestStreak.toString());
            }

            this.spawnConfetti();
        } else if (this.ball.hasBeenSaved) {
            resultType = 'saved';
            this.goalkeeper.state = 'SAVED';
            if (this.player) this.player.disappoint();
            bannerText = 'DEFESSOOOOOU!';
            subText = 'O goleiro operou um milagre!';
            if (window.soundFX) window.soundFX.playGroan();
            this.streak = 0;
        } else if (this.ball.hasHitPost) {
            resultType = 'post';
            if (this.player) this.player.disappoint();
            bannerText = 'NA TRAVE!';
            subText = 'Que azar! A trave impediu o gol!';
            if (window.soundFX) window.soundFX.playGroan();
            this.streak = 0;
        } else {
            resultType = 'miss';
            if (this.player) this.player.disappoint();
            bannerText = 'PRA FORA!';
            subText = 'Passou longe da meta!';
            if (window.soundFX) window.soundFX.playGroan();
            this.streak = 0;
        }

        // Target check
        if (this.gameMode === 'targets' && isGoal) {
            this.targetMeshes.forEach(t => {
                if (!t.userData.hit) {
                    const dist = Math.hypot(this.ball.position.x - t.position.x, this.ball.position.y - t.position.y);
                    if (dist < t.userData.radius) {
                        t.userData.hit = true;
                        t.scale.set(0, 0, 0); // target pop
                        this.totalPoints += t.userData.points;
                        bannerText = `ALVO DESTRUIDO! +${t.userData.points} PTS`;
                    }
                }
            });
        }

        // Update score indicators
        if (this.gameMode === 'classic') {
            this.playerShots.push(isGoal ? 'goal' : 'miss');
            if (isGoal) this.playerScore++;

            // CPU shoots back in classic mode
            this.simulateCPUTurn();
        }

        // Show banner overlay
        this.showResultBanner(bannerText, subText, isGoal);
        this.updateHUD();

        // Reset to next turn after delay
        setTimeout(() => {
            this.nextTurn();
        }, 3200);
    }

    simulateCPUTurn() {
        // CPU scores with probability depending on difficulty
        const cpuScores = Math.random() < 0.65;
        this.cpuShots.push(cpuScores ? 'goal' : 'miss');
        if (cpuScores) this.cpuScore++;
        this.round++;
    }

    showResultBanner(title, desc, isSuccess) {
        const banner = document.getElementById('result-banner');
        const titleEl = document.getElementById('result-title');
        const descEl = document.getElementById('result-desc');

        if (!banner || !titleEl) return;

        titleEl.textContent = title;
        descEl.textContent = desc;

        titleEl.className = isSuccess ? 'result-text goal-glow' : 'result-text miss-glow';
        banner.classList.remove('hidden');
        banner.classList.add('banner-show');

        setTimeout(() => {
            banner.classList.remove('banner-show');
            banner.classList.add('hidden');
        }, 2900);
    }

    nextTurn() {
        // Check game end conditions
        if (this.gameMode === 'classic' && this.round >= this.maxRounds) {
            this.showGameOverModal();
            return;
        }

        // Reset ball, goalkeeper and player striker
        this.ball.reset();
        this.goalkeeper.reset();
        if (this.player) this.player.reset();
        this.cameraMode = 'behind';
        this.state = 'READY';

        const speedEl = document.getElementById('radar-speed');
        if (speedEl) {
            speedEl.classList.remove('pulse');
            speedEl.textContent = '-- km/h';
        }

        if (window.soundFX) {
            window.soundFX.playWhistle();
        }

        // If keeper mode, CPU shoots after short countdown
        if (this.gameMode === 'keeper') {
            this.cameraMode = 'keeper';
            setTimeout(() => {
                this.triggerCPUShot();
            }, 1200);
        }
    }

    showGameOverModal() {
        const modal = document.getElementById('gameover-modal');
        const title = document.getElementById('modal-winner');
        const finalScore = document.getElementById('modal-score');

        let winnerText = '';
        if (this.playerScore > this.cpuScore) {
            winnerText = '🏆 VOCÊ É O CAMPEÃO DA COPA!';
            if (window.soundFX) window.soundFX.playCheer();
            this.spawnConfetti(120);
        } else if (this.playerScore < this.cpuScore) {
            winnerText = '💔 O ADVERSÁRIO VENCEU A DISPUTA!';
            if (window.soundFX) window.soundFX.playGroan();
        } else {
            winnerText = '🤝 EMPATE HISTÓRICO!';
        }

        title.textContent = winnerText;
        finalScore.textContent = `${this.playerScore} x ${this.cpuScore}`;
        modal.classList.remove('hidden');
    }

    restartMatch() {
        document.getElementById('gameover-modal').classList.add('hidden');
        this.playerScore = 0;
        this.cpuScore = 0;
        this.round = 0;
        this.playerShots = [];
        this.cpuShots = [];
        this.streak = 0;
        this.totalPoints = 0;

        // Reset entities
        if (this.player) this.player.reset();

        // Reset targets if in target mode
        this.targetMeshes.forEach(t => {
            t.userData.hit = false;
            t.scale.set(1, 1, 1);
            t.visible = (this.gameMode === 'targets');
        });

        this.updateHUD();
        this.nextTurn();
    }

    setGameMode(mode) {
        this.gameMode = mode;
        this.targetMeshes.forEach(t => {
            t.visible = (mode === 'targets');
            t.userData.hit = false;
            t.scale.set(1, 1, 1);
        });

        if (mode === 'keeper') {
            this.cameraMode = 'keeper';
        } else {
            this.cameraMode = 'behind';
        }

        this.restartMatch();
    }

    setMasterMode(mode) {
        this.masterMode = mode;
        if (mode === 'match') {
            // Hide all penalty stadium objects (pitch, boards, grandstands, lights)
            if (this.stadium) {
                this.stadium.setVisible(false);
            }
            if (this.player && this.player.mesh) this.player.mesh.visible = false;
            if (this.goalkeeper && this.goalkeeper.mesh) this.goalkeeper.mesh.visible = false;
            if (this.ball && this.ball.mesh) this.ball.mesh.visible = true;
            if (this.ball && this.ball.shadowMesh) this.ball.shadowMesh.visible = true;
            if (this.targetMeshes) {
                this.targetMeshes.forEach(t => t.visible = false);
            }

            if (this.matchEngine) {
                this.matchEngine.startMatch();
            }
        } else {
            // Restore penalty mode
            if (this.matchEngine) {
                this.matchEngine.stopMatch();
            }
            if (this.stadium) {
                this.stadium.setVisible(true);
            }
            if (this.player && this.player.mesh) this.player.mesh.visible = true;
            if (this.goalkeeper && this.goalkeeper.mesh) this.goalkeeper.mesh.visible = true;
            if (this.ball && this.ball.shadowMesh) this.ball.shadowMesh.visible = true;
            if (this.targetMeshes) {
                this.targetMeshes.forEach(t => {
                    t.visible = (this.gameMode === 'targets');
                });
            }

            this.cameraMode = 'behind';
            this.nextTurn();
        }
    }

    setDifficulty(diff) {
        if (this.goalkeeper) {
            this.goalkeeper.setDifficulty(diff);
        }
    }

    updateHUD() {
        // Scoreboard
        const pScoreEl = document.getElementById('player-score');
        const cScoreEl = document.getElementById('cpu-score');
        const streakEl = document.getElementById('streak-count');
        const bestStreakEl = document.getElementById('best-streak');
        const pointsEl = document.getElementById('total-points');

        if (pScoreEl) pScoreEl.textContent = this.playerScore;
        if (cScoreEl) cScoreEl.textContent = this.cpuScore;
        if (streakEl) streakEl.textContent = this.streak;
        if (bestStreakEl) bestStreakEl.textContent = this.bestStreak;
        if (pointsEl) pointsEl.textContent = this.totalPoints;

        // Penalty round dots
        const pDots = document.getElementById('player-dots');
        const cDots = document.getElementById('cpu-dots');
        if (pDots && cDots) {
            pDots.innerHTML = '';
            cDots.innerHTML = '';
            for (let i = 0; i < this.maxRounds; i++) {
                const pDot = document.createElement('span');
                pDot.className = 'dot ' + (this.playerShots[i] || 'empty');
                pDots.appendChild(pDot);

                const cDot = document.createElement('span');
                cDot.className = 'dot ' + (this.cpuShots[i] || 'empty');
                cDots.appendChild(cDot);
            }
        }
    }

    // --- Confetti Particles System ---
    spawnConfetti(count = 70) {
        if (!this.confettiCanvas) return;
        const colors = ['#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#ffffff', '#eab308'];
        for (let i = 0; i < count; i++) {
            this.confettiParticles.push({
                x: window.innerWidth / 2 + (Math.random() - 0.5) * 200,
                y: window.innerHeight * 0.45,
                vx: (Math.random() - 0.5) * 16,
                vy: -Math.random() * 14 - 6,
                size: Math.random() * 8 + 5,
                color: colors[Math.floor(Math.random() * colors.length)],
                rotation: Math.random() * Math.PI * 2,
                vRot: (Math.random() - 0.5) * 0.25,
                alpha: 1.0
            });
        }
    }

    updateConfetti(dt) {
        if (!this.confettiCtx || this.confettiParticles.length === 0) return;
        const ctx = this.confettiCtx;
        ctx.clearRect(0, 0, this.confettiCanvas.width, this.confettiCanvas.height);

        for (let i = this.confettiParticles.length - 1; i >= 0; i--) {
            const p = this.confettiParticles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 22 * dt; // gravity
            p.rotation += p.vRot;
            p.alpha -= dt * 0.45;

            if (p.alpha <= 0 || p.y > window.innerHeight) {
                this.confettiParticles.splice(i, 1);
                continue;
            }

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = Math.max(0, p.alpha);
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
            ctx.restore();
        }
    }

    // --- Main Game Loop ---
    loop(currentTime) {
        requestAnimationFrame((t) => this.loop(t));

        const deltaTime = Math.min(0.1, (currentTime - this.lastTime) * 0.001) * this.timeScale;
        this.lastTime = currentTime;

        // FPS Calculation (updated every 500ms)
        this.frameCount++;
        if (currentTime - this.lastFpsUpdate >= 500) {
            this.fps = Math.round((this.frameCount * 1000) / (currentTime - this.lastFpsUpdate));
            this.frameCount = 0;
            this.lastFpsUpdate = currentTime;
            const fpsEl = document.getElementById('fps-counter');
            if (fpsEl) {
                fpsEl.textContent = `${this.fps} FPS`;
                if (this.fps >= 50) {
                    fpsEl.style.color = 'var(--neon-green)';
                } else if (this.fps >= 30) {
                    fpsEl.style.color = 'var(--neon-yellow)';
                } else {
                    fpsEl.style.color = 'var(--neon-red)';
                }
            }
        }

        // Route to Match Mode if active
        if (this.masterMode === 'match') {
            if (this.matchEngine && this.matchEngine.isActive) {
                this.matchEngine.update(deltaTime);
            }
            this.renderer.render(this.scene, this.camera);
            return;
        }

        // Update entities (Penalty Mode)
        if (this.stadium) this.stadium.update(deltaTime);
        if (this.ball) this.ball.update(deltaTime, this.stadium);
        if (this.goalkeeper) this.goalkeeper.update(deltaTime, this.ball);
        if (this.player) this.player.update(deltaTime);

        // Check goals and saves
        this.checkResult();

        // Update camera position smoothly
        this.updateCamera(deltaTime);

        // Update visual FX
        if (this.confettiParticles.length > 0) {
            this.updateConfetti(deltaTime);
        }

        // Render 3D Scene
        this.renderer.render(this.scene, this.camera);
    }

    updateCamera(dt) {
        if (this.cameraMode === 'behind') {
            // Smoothly ease back to penalty taker view
            this.currentCamPos.lerp(this.camDefaultPos, dt * 4.0);
            this.currentCamLook.lerp(this.camDefaultLook, dt * 4.0);
        } else if (this.cameraMode === 'follow' && this.ball) {
            // Follow shot smoothly behind the ball
            const targetCamPos = new THREE.Vector3(
                this.ball.position.x * 0.4,
                Math.max(1.5, this.ball.position.y + 0.6),
                Math.max(3.5, this.ball.position.z + 4.2)
            );
            this.currentCamPos.lerp(targetCamPos, dt * 6.0);
            this.currentCamLook.lerp(new THREE.Vector3(this.ball.position.x, this.ball.position.y, 0), dt * 8.0);
        } else if (this.cameraMode === 'keeper') {
            // First person / Behind goalkeeper view looking towards penalty spot
            const keeperCamPos = new THREE.Vector3(0, 1.8, -1.2);
            const keeperLook = new THREE.Vector3(0, 0.4, 11);
            this.currentCamPos.lerp(keeperCamPos, dt * 5.0);
            this.currentCamLook.lerp(keeperLook, dt * 5.0);
        }

        this.camera.position.copy(this.currentCamPos);
        this.camera.lookAt(this.currentCamLook);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.game = new PenaltyGame();
});
