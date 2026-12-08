import * as THREE from '../libs/three.module.js';
import { Stadium } from './stadium.js';
import { Ball } from './ball.js';
import { Character } from './character.js';
import { SoccerAI } from './ai.js';
import { sound } from './audio.js';

export class Game {
    constructor() {
        this.container = document.getElementById('game-container');
        this.canvas = document.getElementById('game-canvas');
        this.minimapCanvas = document.getElementById('minimap-canvas');
        this.minimapCtx = this.minimapCanvas ? this.minimapCanvas.getContext('2d') : null;

        // Game Settings
        this.gameMode = 'vsCPU'; // 'vsCPU' or '2Players'
        this.difficulty = 'normal'; // 'easy', 'normal', 'hard'
        this.cameraMode = 'broadcast'; // 'broadcast', 'follow', 'topdown'

        // Match State
        this.scoreA = 0;
        this.scoreB = 0;
        this.matchDuration = 180; // 3 minutes
        this.timeRemaining = this.matchDuration;
        this.isPaused = false;
        this.isGameOver = false;
        this.isGoalTransition = false;
        this.goalTransitionTimer = 0;

        // Statistics
        this.stats = {
            shotsA: 0,
            shotsB: 0,
            savesA: 0,
            savesB: 0,
            tacklesA: 0,
            tacklesB: 0
        };

        // Inputs
        this.keys = {};
        this.touchControls = {
            moveX: 0,
            moveY: 0,
            shoot: false,
            sprint: false,
            tackle: false
        };

        this.initThree();
        this.initWorld();
        this.initControls();
        this.initUI();

        // Clock & Loop
        this.clock = new THREE.Clock();
        this.animate = this.animate.bind(this);
        requestAnimationFrame(this.animate);

        // Initial Whistle
        setTimeout(() => {
            sound.init();
            sound.playWhistle();
        }, 600);
    }

    initThree() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0f172a);
        this.scene.fog = new THREE.FogExp2(0x0f172a, 0.008);

        this.camera = new THREE.PerspectiveCamera(
            45,
            window.innerWidth / window.innerHeight,
            0.5,
            300
        );

        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.1;

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    initWorld() {
        // Stadium Environment
        this.stadium = new Stadium(this.scene);

        // Soccer Ball
        this.ball = new Ball(this.scene, this.stadium);

        // AI System
        this.ai = new SoccerAI(this.difficulty);

        // 4 Players: 2 Outfield + 2 Goalkeepers
        // 1. Player 1 (Team A - Blue - Craque)
        this.p1 = new Character(this.scene, {
            team: 'TeamA',
            isGoalkeeper: false,
            name: 'Brasil 10',
            number: '10',
            jerseyColor: '#2563eb',
            stripeColor: '#facc15',
            x: -1.2,
            z: 0,
            facingAngle: 0
        });

        // 2. Goalkeeper 1 (Team A - Neon Yellow - No Gol A)
        this.gk1 = new Character(this.scene, {
            team: 'TeamA',
            isGoalkeeper: true,
            name: 'Goleiro A',
            number: '1',
            jerseyColor: '#eab308',
            stripeColor: '#1e293b',
            x: -30,
            z: 0,
            facingAngle: 0
        });

        // 3. Player 2 / CPU (Team B - Red - Craque)
        this.p2 = new Character(this.scene, {
            team: 'TeamB',
            isGoalkeeper: false,
            name: 'Vermelho 9',
            number: '9',
            jerseyColor: '#dc2626',
            stripeColor: '#ffffff',
            x: 9,
            z: 0,
            facingAngle: Math.PI
        });

        // 4. Goalkeeper 2 (Team B - Neon Orange - No Gol B)
        this.gk2 = new Character(this.scene, {
            team: 'TeamB',
            isGoalkeeper: true,
            name: 'Goleiro B',
            number: '1',
            jerseyColor: '#f97316',
            stripeColor: '#1e293b',
            x: 30,
            z: 0,
            facingAngle: Math.PI
        });

        this.players = [this.p1, this.gk1, this.p2, this.gk2];
    }

    initControls() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            sound.init(); // User interaction unlocks audio

            if (e.code === 'KeyC') {
                this.cycleCamera();
            }
            if (e.code === 'Escape') {
                this.togglePause();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        // Touch buttons if on touch screen
        const touchShoot = document.getElementById('touch-shoot');
        if (touchShoot) {
            touchShoot.addEventListener('touchstart', (e) => { e.preventDefault(); this.touchControls.shoot = true; sound.init(); });
            touchShoot.addEventListener('touchend', (e) => { e.preventDefault(); this.touchControls.shoot = false; });
        }
        const touchSprint = document.getElementById('touch-sprint');
        if (touchSprint) {
            touchSprint.addEventListener('touchstart', (e) => { e.preventDefault(); this.touchControls.sprint = true; });
            touchSprint.addEventListener('touchend', (e) => { e.preventDefault(); this.touchControls.sprint = false; });
        }
        const touchTackle = document.getElementById('touch-tackle');
        if (touchTackle) {
            touchTackle.addEventListener('touchstart', (e) => { e.preventDefault(); this.touchControls.tackle = true; });
            touchTackle.addEventListener('touchend', (e) => { e.preventDefault(); this.touchControls.tackle = false; });
        }
    }

    cycleCamera() {
        const modes = ['broadcast', 'follow', 'topdown'];
        const nextIdx = (modes.indexOf(this.cameraMode) + 1) % modes.length;
        this.cameraMode = modes[nextIdx];

        const camBtn = document.getElementById('btn-cam');
        if (camBtn) {
            const labels = { broadcast: '📹 TV Transmissão', follow: '👤 Câmera 3ª Pessoa', topdown: '🗺️ Visão Tática' };
            camBtn.innerText = labels[this.cameraMode];
        }
    }

    togglePause() {
        if (this.isGameOver) return;
        this.isPaused = !this.isPaused;
        const modal = document.getElementById('pause-modal');
        if (modal) modal.style.display = this.isPaused ? 'flex' : 'none';
    }

    initUI() {
        // Mode buttons
        const btnVsCpu = document.getElementById('mode-vs-cpu');
        const btn2P = document.getElementById('mode-2p');
        if (btnVsCpu) {
            btnVsCpu.addEventListener('click', () => {
                this.gameMode = 'vsCPU';
                btnVsCpu.classList.add('active');
                if (btn2P) btn2P.classList.remove('active');
            });
        }
        if (btn2P) {
            btn2P.addEventListener('click', () => {
                this.gameMode = '2Players';
                btn2P.classList.add('active');
                if (btnVsCpu) btnVsCpu.classList.remove('active');
            });
        }

        // Difficulty buttons
        const diffBtns = document.querySelectorAll('.diff-btn');
        diffBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                diffBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.difficulty = btn.dataset.diff;
                this.ai.setDifficulty(this.difficulty);
            });
        });

        // Sound Toggle
        const btnSound = document.getElementById('btn-sound');
        if (btnSound) {
            btnSound.addEventListener('click', () => {
                const on = sound.toggleSound();
                btnSound.innerText = on ? '🔊 Som: LIGADO' : '🔇 Som: MUTADO';
            });
        }

        // Camera Toggle button
        const btnCam = document.getElementById('btn-cam');
        if (btnCam) {
            btnCam.addEventListener('click', () => this.cycleCamera());
        }

        // Restart buttons
        const restartBtns = document.querySelectorAll('.btn-restart');
        restartBtns.forEach(btn => {
            btn.addEventListener('click', () => this.restartMatch());
        });

        // Resume button
        const resumeBtn = document.getElementById('btn-resume');
        if (resumeBtn) {
            resumeBtn.addEventListener('click', () => this.togglePause());
        }
    }

    restartMatch() {
        this.scoreA = 0;
        this.scoreB = 0;
        this.timeRemaining = this.matchDuration;
        this.isGameOver = false;
        this.isPaused = false;
        this.isGoalTransition = false;

        this.stats = { shotsA: 0, shotsB: 0, savesA: 0, savesB: 0, tacklesA: 0, tacklesB: 0 };

        const pModal = document.getElementById('pause-modal');
        if (pModal) pModal.style.display = 'none';
        const goModal = document.getElementById('gameover-modal');
        if (goModal) goModal.style.display = 'none';
        const goalBanner = document.getElementById('goal-banner');
        if (goalBanner) goalBanner.classList.remove('show');

        this.resetPositions('TeamA');
        sound.playWhistle();
    }

    resetPositions(kickoffTeam = 'TeamA') {
        this.ball.reset(kickoffTeam);
        if (kickoffTeam === 'TeamA') {
            this.p1.resetPosition(-1.2, 0, 0);
            this.p2.resetPosition(9, 0, Math.PI);
        } else {
            this.p1.resetPosition(-9, 0, 0);
            this.p2.resetPosition(1.2, 0, Math.PI);
        }
        this.gk1.resetPosition(-30, 0, 0);
        this.gk2.resetPosition(30, 0, Math.PI);
    }

    handlePlayer1Input(dt) {
        if (this.p1.isSliding || this.p1.isCelebrating) return;

        // WASD or Arrows
        let moveX = 0;
        let moveZ = 0;

        if (this.keys['KeyW'] || this.keys['ArrowUp']) moveZ -= 1;
        if (this.keys['KeyS'] || this.keys['ArrowDown']) moveZ += 1;
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveX -= 1;
        if (this.keys['KeyD'] || this.keys['ArrowRight']) moveX += 1;

        // Sprint
        const isSprinting = this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.touchControls.sprint;
        const speed = isSprinting ? this.p1.sprintSpeed : this.p1.baseSpeed;

        if (moveX !== 0 || moveZ !== 0) {
            const length = Math.sqrt(moveX * moveX + moveZ * moveZ);
            this.p1.velocity.x = (moveX / length) * speed;
            this.p1.velocity.z = (moveZ / length) * speed;
            this.p1.facingAngle = Math.atan2(moveZ, moveX);
        } else {
            this.p1.velocity.x = 0;
            this.p1.velocity.z = 0;
        }

        // Slide Tackle (Key E)
        if ((this.keys['KeyE'] || this.touchControls.tackle) && !this.p1.isSliding) {
            this.p1.startSlide();
            this.stats.tacklesA++;
            // Check slide collision with ball
            if (this.p1.position.distanceTo(this.ball.position) < 2.0) {
                const dir = new THREE.Vector3(Math.cos(this.p1.facingAngle), 0, Math.sin(this.p1.facingAngle));
                this.ball.kick(dir, 0.8, 0.35, this.p1);
            }
        }

        // Ball Dribbling & Kicking
        const distToBall = this.p1.position.distanceTo(this.ball.position);
        const hasPossession = distToBall < 1.4 && this.ball.position.y < 1.8;

        // Shooting Power Charge (Space bar or Touch shoot)
        const isShootKeyDown = this.keys['Space'] || this.touchControls.shoot;
        const powerBar = document.getElementById('power-bar-fill');

        if (isShootKeyDown && hasPossession) {
            this.p1.isChargingKick = true;
            this.p1.kickCharge = Math.min(1.0, this.p1.kickCharge + dt * 1.8);
            if (powerBar) powerBar.style.width = `${this.p1.kickCharge * 100}%`;
        } else if (this.p1.isChargingKick) {
            // RELEASE SHOT!
            const shootPower = Math.max(0.4, this.p1.kickCharge);
            const shootDir = new THREE.Vector3(
                Math.cos(this.p1.facingAngle),
                0,
                Math.sin(this.p1.facingAngle)
            ).normalize();

            // Elevation depends on charge
            const elevation = 0.15 + shootPower * 0.25;
            this.ball.kick(shootDir, shootPower, elevation, this.p1);

            this.p1.isKickingAnim = true;
            this.p1.kickAnimTimer = 0;
            this.p1.isChargingKick = false;
            this.p1.kickCharge = 0;
            this.stats.shotsA++;
            if (powerBar) powerBar.style.width = '0%';
        } else if (hasPossession) {
            // Gentle Dribble
            const pushDir = new THREE.Vector3(
                Math.cos(this.p1.facingAngle),
                0,
                Math.sin(this.p1.facingAngle)
            );
            const moveMagnitude = Math.sqrt(this.p1.velocity.x * this.p1.velocity.x + this.p1.velocity.z * this.p1.velocity.z);

            if (moveMagnitude > 0.5) {
                this.ball.velocity.x = pushDir.x * (moveMagnitude * 1.06);
                this.ball.velocity.z = pushDir.z * (moveMagnitude * 1.06);
            }
        }
    }

    handlePlayer2Input(dt) {
        if (this.gameMode === 'vsCPU') {
            // CPU AI Controls Player 2
            this.ai.updateCPUPlayer(this.p2, this.p1, this.ball, this.stadium, dt);
            return;
        }

        // 2-Player Local Mode (Player 2 uses IJKL / Numpad / Arrow keys)
        if (this.p2.isSliding || this.p2.isCelebrating) return;

        let moveX = 0;
        let moveZ = 0;
        if (this.keys['KeyI'] || this.keys['Numpad8']) moveZ -= 1;
        if (this.keys['KeyK'] || this.keys['Numpad5']) moveZ += 1;
        if (this.keys['KeyJ'] || this.keys['Numpad4']) moveX -= 1;
        if (this.keys['KeyL'] || this.keys['Numpad6']) moveX += 1;

        const isSprinting = this.keys['Numpad0'] || this.keys['ControlRight'];
        const speed = isSprinting ? this.p2.sprintSpeed : this.p2.baseSpeed;

        if (moveX !== 0 || moveZ !== 0) {
            const length = Math.sqrt(moveX * moveX + moveZ * moveZ);
            this.p2.velocity.x = (moveX / length) * speed;
            this.p2.velocity.z = (moveZ / length) * speed;
            this.p2.facingAngle = Math.atan2(moveZ, moveX);
        } else {
            this.p2.velocity.x = 0;
            this.p2.velocity.z = 0;
        }

        // Tackle (Key O or NumpadEnter)
        if ((this.keys['KeyO'] || this.keys['NumpadEnter']) && !this.p2.isSliding) {
            this.p2.startSlide();
            this.stats.tacklesB++;
            if (this.p2.position.distanceTo(this.ball.position) < 2.0) {
                const dir = new THREE.Vector3(Math.cos(this.p2.facingAngle), 0, Math.sin(this.p2.facingAngle));
                this.ball.kick(dir, 0.8, 0.35, this.p2);
            }
        }

        // Shoot (Key U or Numpad7)
        const distToBall = this.p2.position.distanceTo(this.ball.position);
        const hasPossession = distToBall < 1.4 && this.ball.position.y < 1.8;
        const isShootKeyDown = this.keys['KeyU'] || this.keys['Numpad7'];

        if (isShootKeyDown && hasPossession) {
            this.p2.isChargingKick = true;
            this.p2.kickCharge = Math.min(1.0, this.p2.kickCharge + dt * 1.8);
        } else if (this.p2.isChargingKick) {
            const shootPower = Math.max(0.4, this.p2.kickCharge);
            const shootDir = new THREE.Vector3(
                Math.cos(this.p2.facingAngle),
                0,
                Math.sin(this.p2.facingAngle)
            ).normalize();

            this.ball.kick(shootDir, shootPower, 0.15 + shootPower * 0.25, this.p2);
            this.p2.isKickingAnim = true;
            this.p2.kickAnimTimer = 0;
            this.p2.isChargingKick = false;
            this.p2.kickCharge = 0;
            this.stats.shotsB++;
        } else if (hasPossession) {
            const pushDir = new THREE.Vector3(Math.cos(this.p2.facingAngle), 0, Math.sin(this.p2.facingAngle));
            const moveMag = Math.sqrt(this.p2.velocity.x * this.p2.velocity.x + this.p2.velocity.z * this.p2.velocity.z);
            if (moveMag > 0.5) {
                this.ball.velocity.x = pushDir.x * (moveMag * 1.06);
                this.ball.velocity.z = pushDir.z * (moveMag * 1.06);
            }
        }
    }

    updateCamera(dt) {
        if (this.cameraMode === 'broadcast') {
            // TV Broadcast Camera: smoothly pans along sideline
            const targetX = this.ball.position.x * 0.65;
            const targetZ = this.ball.position.z * 0.45;

            const desiredPos = new THREE.Vector3(targetX, 22, 28);
            this.camera.position.lerp(desiredPos, 0.08);
            this.camera.lookAt(targetX, 1.2, targetZ);
        } else if (this.cameraMode === 'follow') {
            // Action 3rd person behind Player 1
            const dirX = Math.cos(this.p1.facingAngle);
            const dirZ = Math.sin(this.p1.facingAngle);

            const camOffset = new THREE.Vector3(-dirX * 9, 5.5, -dirZ * 9);
            const desiredPos = this.p1.position.clone().add(camOffset);

            this.camera.position.lerp(desiredPos, 0.1);
            this.camera.lookAt(this.p1.position.x + dirX * 6, 2, this.p1.position.z + dirZ * 6);
        } else if (this.cameraMode === 'topdown') {
            // Top-down Tactical Camera
            this.camera.position.set(0, 52, 0.1);
            this.camera.lookAt(0, 0, 0);
        }
    }

    checkGoal() {
        if (this.ball.scoredTeam && !this.isGoalTransition) {
            this.isGoalTransition = true;
            this.goalTransitionTimer = 3.6;

            const scoringTeam = this.ball.scoredTeam;
            if (scoringTeam === 'TeamA') {
                this.scoreA++;
                this.p1.celebrate();
                this.showGoalBanner('⚽ GOLAÇO DO BRASIL! (TIME AZUL)');
            } else {
                this.scoreB++;
                this.p2.celebrate();
                this.showGoalBanner('⚽ GOL DO ADVERSÁRIO! (TIME VERMELHO)');
            }

            this.updateScoreboard();
        }

        if (this.isGoalTransition) {
            this.goalTransitionTimer -= 0.016; // approximate dt
            if (this.goalTransitionTimer <= 0) {
                this.isGoalTransition = false;
                const nextKickoff = this.ball.scoredTeam === 'TeamA' ? 'TeamB' : 'TeamA';
                this.resetPositions(nextKickoff);
                sound.playWhistle();

                const banner = document.getElementById('goal-banner');
                if (banner) banner.classList.remove('show');
            }
        }
    }

    showGoalBanner(text) {
        const banner = document.getElementById('goal-banner');
        const textElem = document.getElementById('goal-banner-text');
        if (banner && textElem) {
            textElem.innerText = text;
            banner.classList.add('show');
        }
    }

    updateScoreboard() {
        const elemA = document.getElementById('score-a');
        const elemB = document.getElementById('score-b');
        if (elemA) elemA.innerText = this.scoreA;
        if (elemB) elemB.innerText = this.scoreB;
    }

    updateTimer(dt) {
        if (this.isPaused || this.isGameOver || this.isGoalTransition) return;

        this.timeRemaining -= dt;
        if (this.timeRemaining <= 0) {
            this.timeRemaining = 0;
            this.triggerGameOver();
        }

        const mins = Math.floor(this.timeRemaining / 60);
        const secs = Math.floor(this.timeRemaining % 60);
        const timerElem = document.getElementById('match-timer');
        if (timerElem) {
            timerElem.innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
    }

    triggerGameOver() {
        this.isGameOver = true;
        sound.playWhistle(true);

        const modal = document.getElementById('gameover-modal');
        const title = document.getElementById('gameover-title');
        const sub = document.getElementById('gameover-subtitle');
        const finalScore = document.getElementById('gameover-score');

        if (modal) {
            modal.style.display = 'flex';
            if (finalScore) finalScore.innerText = `${this.scoreA} x ${this.scoreB}`;

            if (this.scoreA > this.scoreB) {
                if (title) title.innerText = '🏆 VITÓRIA DO BRASIL!';
                if (sub) sub.innerText = 'Parabéns! Você venceu o duelo X1!';
            } else if (this.scoreB > this.scoreA) {
                if (title) title.innerText = 'DERROTA!';
                if (sub) sub.innerText = 'O adversário levou a melhor dessa vez!';
            } else {
                if (title) title.innerText = 'EMPATE HISTÓRICO!';
                if (sub) sub.innerText = 'Um jogo eletrizante sem vencedor!';
            }
        }
    }

    drawMinimap() {
        if (!this.minimapCtx) return;
        const ctx = this.minimapCtx;
        const w = this.minimapCanvas.width;
        const h = this.minimapCanvas.height;

        // Clear pitch
        ctx.fillStyle = '#1e3a24';
        ctx.fillRect(0, 0, w, h);

        // Border & Markings
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(4, 4, w - 8, h - 8);

        // Halfway line & center circle
        ctx.beginPath();
        ctx.moveTo(w / 2, 4);
        ctx.lineTo(w / 2, h - 4);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 16, 0, Math.PI * 2);
        ctx.stroke();

        // Goals
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(1, h / 2 - 10, 3, 20);
        ctx.fillRect(w - 4, h / 2 - 10, 3, 20);

        // Scale factors: field is 64 x 40
        const scaleX = (w - 16) / 64;
        const scaleZ = (h - 12) / 40;

        const toMapX = (x) => w / 2 + x * scaleX;
        const toMapY = (z) => h / 2 + z * scaleZ;

        // Draw Players
        // Team A (Blue)
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(toMapX(this.p1.position.x), toMapY(this.p1.position.z), 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Goalie A
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(toMapX(this.gk1.position.x), toMapY(this.gk1.position.z), 4, 0, Math.PI * 2);
        ctx.fill();

        // Team B (Red)
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(toMapX(this.p2.position.x), toMapY(this.p2.position.z), 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Goalie B
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(toMapX(this.gk2.position.x), toMapY(this.gk2.position.z), 4, 0, Math.PI * 2);
        ctx.fill();

        // Ball (pulsing gold/white)
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(toMapX(this.ball.position.x), toMapY(this.ball.position.z), 3.5, 0, Math.PI * 2);
        ctx.fill();
    }

    animate() {
        requestAnimationFrame(this.animate);

        let dt = this.clock.getDelta();
        if (dt > 0.08) dt = 0.08;

        if (!this.isPaused && !this.isGameOver) {
            // Apply slow-mo if goal scored
            const timeScale = this.isGoalTransition ? 0.35 : 1.0;
            const simDt = dt * timeScale;

            // Player 1 controls
            this.handlePlayer1Input(simDt);

            // Player 2 / CPU controls
            this.handlePlayer2Input(simDt);

            // Goalkeeper 1 (Goal A defense)
            this.ai.updateGoalkeeper(this.gk1, this.ball, this.stadium, simDt);

            // Goalkeeper 2 (Goal B defense)
            this.ai.updateGoalkeeper(this.gk2, this.ball, this.stadium, simDt);

            // Update Players & Ball
            this.players.forEach(p => p.update(simDt));
            this.ball.update(simDt);

            // Goal detection
            this.checkGoal();

            // Match timer
            this.updateTimer(simDt);

            // Dynamic crowd excitement audio based on ball proximity to goals
            const distGoalA = Math.abs(this.ball.position.x - (-this.stadium.fieldLength / 2));
            const distGoalB = Math.abs(this.ball.position.x - (this.stadium.fieldLength / 2));
            const nearestGoalDist = Math.min(distGoalA, distGoalB);
            const excitement = Math.max(0, 1 - (nearestGoalDist / 22));
            sound.setCrowdExcitement(excitement);
        }

        // Camera follow
        this.updateCamera(dt);

        // Minimap
        this.drawMinimap();

        // Render Scene
        this.renderer.render(this.scene, this.camera);
    }
}

// Instantiate on window load
window.addEventListener('DOMContentLoaded', () => {
    window.game = new Game();
});
