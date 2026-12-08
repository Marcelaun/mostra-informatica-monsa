/**
 * TURBO APEX 3D - Main Game Engine
 * Scene setup, Three.js renderer, dynamic cameras, input handlers (Keyboard, Gamepad, Touch),
 * race state machine, and main game loop.
 */

class TurboApexGame {
    constructor() {
        this.container = document.getElementById('canvas-container');
        this.state = 'MENU'; // MENU, COUNTDOWN, RACING, PAUSED, FINISHED

        // Three.js Core
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.clock = new THREE.Clock();

        // Game Systems
        this.track = null;
        this.playerCar = null;
        this.playerPhysics = null;
        this.aiManager = null;
        this.hud = null;

        // Camera Settings
        this.cameraMode = 'CHASE'; // CHASE, HOOD, ORBIT
        this.cameraTarget = new THREE.Vector3();
        this.cameraPos = new THREE.Vector3();
        this.shakeIntensity = 0;
        this.baseFov = 65;

        // Selected Car Preset
        this.selectedPreset = 'fenix';

        // Inputs
        this.keys = {};
        this.touchControls = {
            steerLeft: false,
            steerRight: false,
            gas: false,
            brake: false,
            nitro: false,
            drift: false
        };

        this.init();
    }

    init() {
        this.setupThree();
        this.setupLights();
        this.setupTrackAndRacers();
        this.setupHUD();
        this.setupInputs();
        this.setupUIEvents();

        window.addEventListener('resize', () => this.onWindowResize());

        // Start render loop
        this.animate();
    }

    setupThree() {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x080f1d);
        this.scene.fog = new THREE.FogExp2(0x080f1d, 0.0018);

        // Camera
        this.camera = new THREE.PerspectiveCamera(
            this.baseFov,
            window.innerWidth / window.innerHeight,
            0.2,
            2000
        );
        this.camera.position.set(0, 10, -20);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.1;

        this.container.appendChild(this.renderer.domElement);
    }

    setupLights() {
        // Ambient Light
        const hemiLight = new THREE.HemisphereLight(0x7ea0d6, 0x111d33, 0.85);
        this.scene.add(hemiLight);

        // Sun / Moon Directional Light
        const dirLight = new THREE.DirectionalLight(0xfff0dd, 1.4);
        dirLight.position.set(120, 180, 100);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.width = 2048;
        dirLight.shadow.mapSize.height = 2048;
        dirLight.shadow.camera.near = 10;
        dirLight.shadow.camera.far = 450;
        dirLight.shadow.camera.left = -150;
        dirLight.shadow.camera.right = 150;
        dirLight.shadow.camera.top = 150;
        dirLight.shadow.camera.bottom = -150;
        dirLight.shadow.bias = -0.0005;
        this.scene.add(dirLight);
    }

    setupTrackAndRacers() {
        // Track
        this.track = new TrackSystem(this.scene);

        // Player Car
        this.createPlayerCar(this.selectedPreset);

        // AI Opponents
        this.aiManager = new AIManager(this.scene, this.track);
    }

    createPlayerCar(presetKey) {
        if (this.playerCar) {
            this.playerCar.destroy();
        }

        this.playerCar = new CarVisual(this.scene, { preset: presetKey });
        this.playerPhysics = new VehiclePhysics(this.playerCar, this.track, true);

        // Screen shake listener
        this.playerPhysics.onCollisionShake = (intensity) => {
            this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
        };

        // Grid starting position (Pole position centered on track)
        this.playerPhysics.setSpawn(0.02, 0);
    }

    setupHUD() {
        this.hud = new HUDSystem(this.track);
    }

    setupInputs() {
        const registerKey = (e, isDown) => {
            if (e.code) this.keys[e.code] = isDown;
            if (e.key) {
                this.keys[e.key] = isDown;
                this.keys[e.key.toLowerCase()] = isDown;
                this.keys[e.key.toUpperCase()] = isDown;
            }
        };

        window.addEventListener('keydown', (e) => {
            registerKey(e, true);

            // Pressing Enter or Space on Garage screen starts the race immediately
            if (this.state === 'MENU' && (e.code === 'Enter' || e.code === 'Space' || e.key === 'Enter')) {
                e.preventDefault();
                this.startCountdown();
                return;
            }

            // Pressing gas during countdown skips to racing immediately
            if (this.state === 'COUNTDOWN' && (e.code === 'KeyW' || e.code === 'ArrowUp' || e.key === 'Enter')) {
                this.beginRacing();
            }

            if (e.code === 'KeyC' || e.key === 'c' || e.key === 'C') this.cycleCamera();
            if ((e.code === 'KeyR' || e.key === 'r') && this.state === 'RACING') this.restartRace();
            if (e.code === 'Escape' || e.code === 'KeyP' || e.key === 'p') this.togglePause();

            // Resume audio context on any key press
            if (window.soundEngine) {
                try { window.soundEngine.resume(); } catch (err) {}
            }
        });

        window.addEventListener('keyup', (e) => {
            registerKey(e, false);
        });

        // Touch input setup for mobile / touch screens
        const bindTouch = (id, key) => {
            const btn = document.getElementById(id);
            if (!btn) return;
            const start = (e) => {
                e.preventDefault();
                this.touchControls[key] = true;
                if (window.soundEngine) {
                    try { window.soundEngine.resume(); } catch (err) {}
                }
            };
            const end = (e) => {
                e.preventDefault();
                this.touchControls[key] = false;
            };
            btn.addEventListener('touchstart', start, { passive: false });
            btn.addEventListener('touchend', end, { passive: false });
            btn.addEventListener('mousedown', start);
            btn.addEventListener('mouseup', end);
            btn.addEventListener('mouseleave', end);
        };

        bindTouch('touch-left', 'steerLeft');
        bindTouch('touch-right', 'steerRight');
        bindTouch('touch-gas', 'gas');
        bindTouch('touch-brake', 'brake');
        bindTouch('touch-nitro', 'nitro');
        bindTouch('touch-drift', 'drift');
    }

    setupUIEvents() {
        // Start Race Button: listen to both click and pointerdown for instant responsiveness
        const startBtn = document.getElementById('btn-start-race');
        const triggerStart = (e) => {
            if (e) e.preventDefault();
            try {
                if (window.soundEngine) {
                    window.soundEngine.resume();
                    window.soundEngine.startMusic();
                }
            } catch (err) {
                console.warn("Audio start error", err);
            }
            this.startCountdown();
        };

        if (startBtn) {
            startBtn.addEventListener('click', triggerStart);
            startBtn.addEventListener('touchend', triggerStart);
        }

        // Car Select Buttons in Garage
        document.querySelectorAll('.car-card').forEach(card => {
            const selectCar = () => {
                document.querySelectorAll('.car-card').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                const preset = card.getAttribute('data-preset');
                this.selectedPreset = preset;
                this.createPlayerCar(preset);
            };
            card.addEventListener('click', selectCar);
            card.addEventListener('touchend', selectCar);
        });

        // Pause Menu Buttons
        const pauseBtn = document.getElementById('btn-pause-toggle');
        if (pauseBtn) pauseBtn.addEventListener('click', () => this.togglePause());

        const resumeBtn = document.getElementById('btn-resume');
        if (resumeBtn) resumeBtn.addEventListener('click', () => this.togglePause());

        const restartBtn = document.getElementById('btn-restart');
        if (restartBtn) restartBtn.addEventListener('click', () => this.restartRace());

        const finishRestartBtn = document.getElementById('btn-finish-restart');
        if (finishRestartBtn) finishRestartBtn.addEventListener('click', () => this.restartRace());

        const finishGarageBtn = document.getElementById('btn-finish-garage');
        if (finishGarageBtn) finishGarageBtn.addEventListener('click', () => this.returnToGarage());

        const camBtn = document.getElementById('btn-cam-toggle');
        if (camBtn) camBtn.addEventListener('click', () => this.cycleCamera());

        // Audio Mute Buttons
        const soundBtn = document.getElementById('btn-mute-sound');
        if (soundBtn) {
            soundBtn.addEventListener('click', () => {
                if (window.soundEngine) {
                    const muted = window.soundEngine.toggleMute();
                    soundBtn.textContent = muted ? '🔇 Som: Desligado' : '🔊 Som: Ligado';
                }
            });
        }

        const musicBtn = document.getElementById('btn-mute-music');
        if (musicBtn) {
            musicBtn.addEventListener('click', () => {
                if (window.soundEngine) {
                    const playing = window.soundEngine.toggleMusic();
                    musicBtn.textContent = playing ? '🎵 Música: Ligada' : '🔇 Música: Desligada';
                }
            });
        }
    }

    beginRacing() {
        if (this.state === 'RACING') return;
        this.state = 'RACING';
        this.playerPhysics.lapStartTime = performance.now();
        const overlay = document.getElementById('countdown-overlay');
        if (overlay) overlay.style.display = 'none';
    }

    startCountdown() {
        const garage = document.getElementById('garage-screen');
        const hud = document.getElementById('hud-screen');
        const touch = document.getElementById('touch-controls');

        if (garage) garage.style.display = 'none';
        if (hud) hud.style.display = 'block';
        if (touch) touch.style.display = 'flex';

        this.state = 'COUNTDOWN';
        this.cameraMode = 'CHASE';

        // Reset positions cleanly aligned with track centerline and starting grid
        this.playerPhysics.setSpawn(0.02, 0);
        this.aiManager.opponents.forEach((ai, idx) => {
            const startT = (1.0 + (0.012 - idx * 0.006)) % 1;
            const offset = (idx % 2 === 0) ? 3.5 : -3.5;
            ai.physics.setSpawn(startT, offset);
        });

        // Fail-safe timer: guarantees race begins within 2.4s even if any callback halts
        const safetyTimer = setTimeout(() => {
            this.beginRacing();
        }, 2400);

        try {
            if (window.soundEngine) window.soundEngine.playCountdown(false);
            this.hud.showCountdown('3', () => {
                if (window.soundEngine) window.soundEngine.playCountdown(false);
                this.hud.showCountdown('2', () => {
                    if (window.soundEngine) window.soundEngine.playCountdown(false);
                    this.hud.showCountdown('1', () => {
                        if (window.soundEngine) window.soundEngine.playCountdown(true);
                        this.hud.showCountdown('VAI!', () => {
                            clearTimeout(safetyTimer);
                            this.beginRacing();
                        });
                    });
                });
            });
        } catch (e) {
            clearTimeout(safetyTimer);
            this.beginRacing();
        }
    }

    cycleCamera() {
        const modes = ['CHASE', 'HOOD', 'ORBIT'];
        const currentIdx = modes.indexOf(this.cameraMode);
        this.cameraMode = modes[(currentIdx + 1) % modes.length];

        const camBtn = document.getElementById('btn-cam-toggle');
        if (camBtn) {
            const labels = { CHASE: '📷 Visão: Traseira', HOOD: '📷 Visão: Capô', ORBIT: '📷 Visão: Panorâmica' };
            camBtn.textContent = labels[this.cameraMode] || '📷 Câmera';
        }
    }

    togglePause() {
        if (this.state === 'RACING') {
            this.state = 'PAUSED';
            document.getElementById('pause-modal').style.display = 'flex';
            if (window.soundEngine) window.soundEngine.stopEngine();
        } else if (this.state === 'PAUSED') {
            this.state = 'RACING';
            document.getElementById('pause-modal').style.display = 'none';
        }
    }

    restartRace() {
        document.getElementById('pause-modal').style.display = 'none';
        document.getElementById('finish-modal').style.display = 'none';
        this.startCountdown();
    }

    returnToGarage() {
        document.getElementById('finish-modal').style.display = 'none';
        document.getElementById('pause-modal').style.display = 'none';
        document.getElementById('hud-screen').style.display = 'none';
        const touch = document.getElementById('touch-controls');
        if (touch) touch.style.display = 'none';
        document.getElementById('garage-screen').style.display = 'flex';
        this.state = 'MENU';
    }

    readGamepad() {
        try {
            const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
            for (let i = 0; i < gamepads.length; i++) {
                const gp = gamepads[i];
                if (gp) {
                    // Left stick steer
                    const axisX = gp.axes[0];
                    if (Math.abs(axisX) > 0.2) {
                        this.playerPhysics.steering = axisX;
                    }

                    // RT gas (button 7) or A (button 0)
                    const rt = gp.buttons[7] ? gp.buttons[7].value : (gp.buttons[0]?.pressed ? 1 : 0);
                    if (rt > 0.25) this.playerPhysics.throttle = rt;

                    // LT brake (button 6) or X (button 2)
                    const lt = gp.buttons[6] ? gp.buttons[6].value : (gp.buttons[2]?.pressed ? 1 : 0);
                    if (lt > 0.25) this.playerPhysics.brake = lt;

                    // RB nitro (button 5) or Y (button 3)
                    if (gp.buttons[5]?.pressed || gp.buttons[3]?.pressed) {
                        this.playerPhysics.isNitro = true;
                    }

                    // LB drift (button 4) or B (button 1)
                    if (gp.buttons[4]?.pressed || gp.buttons[1]?.pressed) {
                        this.playerPhysics.isDrifting = true;
                    }
                }
            }
        } catch (e) {}
    }

    processInputs() {
        if (this.state !== 'RACING') {
            this.playerPhysics.throttle = 0;
            this.playerPhysics.brake = 0;
            this.playerPhysics.steering = 0;
            this.playerPhysics.isNitro = false;
            this.playerPhysics.isDrifting = false;
            return;
        }

        // Throttle (WASD, Arrows, or Touch)
        const isUp = this.keys['KeyW'] || this.keys['w'] || this.keys['W'] ||
                     this.keys['ArrowUp'] || this.keys['Up'] ||
                     this.touchControls.gas;
        this.playerPhysics.throttle = isUp ? 1.0 : 0;

        // Brake / Reverse
        const isDown = this.keys['KeyS'] || this.keys['s'] || this.keys['S'] ||
                       this.keys['ArrowDown'] || this.keys['Down'] ||
                       this.touchControls.brake;
        this.playerPhysics.brake = isDown ? 1.0 : 0;

        // Steering (Left / Right)
        let steer = 0;
        const isLeft = this.keys['KeyA'] || this.keys['a'] || this.keys['A'] ||
                       this.keys['ArrowLeft'] || this.keys['Left'] ||
                       this.touchControls.steerLeft;
        const isRight = this.keys['KeyD'] || this.keys['d'] || this.keys['D'] ||
                        this.keys['ArrowRight'] || this.keys['Right'] ||
                        this.touchControls.steerRight;

        if (isLeft) steer -= 1;
        if (isRight) steer += 1;
        this.playerPhysics.steering = THREE.MathUtils.lerp(this.playerPhysics.steering, steer, 0.35);

        // Drift (Space or touch)
        this.playerPhysics.isDrifting = this.keys['Space'] || this.keys[' '] || this.touchControls.drift;

        // Nitro (Shift or N)
        this.playerPhysics.isNitro = this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.keys['Shift'] ||
                                     this.keys['KeyN'] || this.keys['n'] || this.keys['N'] ||
                                     this.touchControls.nitro;

        // Read gamepad
        this.readGamepad();

        // Audio updates
        if (window.soundEngine) {
            const speedRatio = Math.abs(this.playerPhysics.speed) / this.playerPhysics.car.config.maxSpeed;
            window.soundEngine.updateEngine(speedRatio, this.playerPhysics.throttle, this.playerPhysics.brake > 0);
        }
    }

    updateCamera(dt) {
        if (this.state === 'MENU') {
            // Garage Turntable Orbit
            const angle = performance.now() * 0.0006;
            const dist = 9;
            this.camera.position.set(
                this.playerPhysics.position.x + Math.sin(angle) * dist,
                this.playerPhysics.position.y + 3.2,
                this.playerPhysics.position.z + Math.cos(angle) * dist
            );
            this.camera.lookAt(
                this.playerPhysics.position.x,
                this.playerPhysics.position.y + 0.9,
                this.playerPhysics.position.z
            );
            return;
        }

        const carPos = this.playerPhysics.position;
        const carYaw = this.playerPhysics.yaw;
        const speed = this.playerPhysics.speed;

        // Dynamic FOV stretch during high speed and nitro
        const speedRatio = Math.min(Math.abs(speed) / 240, 1);
        const targetFov = this.baseFov + (speedRatio * 14) + (this.playerPhysics.isNitro ? 8 : 0);
        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, dt * 6);
        this.camera.updateProjectionMatrix();

        if (this.cameraMode === 'CHASE') {
            // Follow behind the car with elastic lag
            const chaseDist = 8.8 + speedRatio * 1.8;
            const chaseHeight = 3.6 + speedRatio * 0.5;

            // Behind vector
            const behindX = carPos.x - Math.sin(carYaw) * chaseDist;
            const behindZ = carPos.z - Math.cos(carYaw) * chaseDist;
            const targetCamPos = new THREE.Vector3(behindX, carPos.y + chaseHeight, behindZ);

            this.camera.position.lerp(targetCamPos, dt * 10);

            // Look target slightly ahead of the car
            const aheadX = carPos.x + Math.sin(carYaw) * 12;
            const aheadZ = carPos.z + Math.cos(carYaw) * 12;
            const lookTarget = new THREE.Vector3(aheadX, carPos.y + 1.2, aheadZ);
            this.camera.lookAt(lookTarget);

        } else if (this.cameraMode === 'HOOD') {
            // Bonnet first-person view
            const hoodX = carPos.x + Math.sin(carYaw) * 1.5;
            const hoodZ = carPos.z + Math.cos(carYaw) * 1.5;
            this.camera.position.set(hoodX, carPos.y + 1.15, hoodZ);

            const lookX = carPos.x + Math.sin(carYaw) * 45;
            const lookZ = carPos.z + Math.cos(carYaw) * 45;
            this.camera.lookAt(lookX, carPos.y + 1.0, lookZ);

        } else if (this.cameraMode === 'ORBIT') {
            // High overview
            const camX = carPos.x - Math.sin(carYaw) * 18;
            const camZ = carPos.z - Math.cos(carYaw) * 18;
            this.camera.position.lerp(new THREE.Vector3(camX, carPos.y + 12, camZ), dt * 8);
            this.camera.lookAt(carPos.x, carPos.y + 1.0, carPos.z);
        }

        // Screen Shake (only active during actual high-speed impacts, completely zeroed when stationary)
        if (this.shakeIntensity > 0 && Math.abs(this.playerPhysics.speed) > 10) {
            this.camera.position.x += (Math.random() - 0.5) * this.shakeIntensity;
            this.camera.position.y += (Math.random() - 0.5) * this.shakeIntensity;
            this.camera.position.z += (Math.random() - 0.5) * this.shakeIntensity;
            this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 2.8);
        } else {
            this.shakeIntensity = 0;
        }
    }

    checkRaceFinish(rankedRacers) {
        if (this.playerPhysics.raceFinished && this.state === 'RACING') {
            this.state = 'FINISHED';

            if (window.soundEngine) {
                window.soundEngine.stopEngine();
                window.soundEngine.playLapComplete();
            }

            const finishModal = document.getElementById('finish-modal');
            const rank = rankedRacers.findIndex(r => r.isPlayer) + 1;

            const titleEl = document.getElementById('finish-title');
            const posEl = document.getElementById('finish-pos');
            const bestLapEl = document.getElementById('finish-best-lap');
            const driftEl = document.getElementById('finish-drift-score');

            if (rank === 1) {
                if (titleEl) titleEl.textContent = '🏆 VITÓRIA INCRÍVEL!';
            } else {
                if (titleEl) titleEl.textContent = '🏁 CORRIDA FINALIZADA!';
            }

            if (posEl) posEl.textContent = `${rank}º Lugar`;
            if (bestLapEl) bestLapEl.textContent = this.hud.formatTime(this.playerPhysics.bestLapTime);
            if (driftEl) driftEl.textContent = `${this.playerPhysics.totalDriftScore} pts`;

            if (finishModal) finishModal.style.display = 'flex';
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const dt = this.clock.getDelta();

        if (this.state !== 'PAUSED') {
            // Process user inputs
            this.processInputs();

            // Update player vehicle physics
            if (this.state === 'RACING') {
                this.playerPhysics.update(dt);
                this.aiManager.update(dt, this.playerPhysics);
            }

            // Get rankings
            const rankedRacers = this.aiManager.getAllRacers(this.playerPhysics);

            // Update HUD
            if (this.state === 'RACING' || this.state === 'COUNTDOWN') {
                this.hud.update(this.playerPhysics, rankedRacers, this.aiManager.opponents);
                this.checkRaceFinish(rankedRacers);
            }

            // Camera movement
            this.updateCamera(dt);
        }

        // Render Three.js scene
        this.renderer.render(this.scene, this.camera);
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
}

// Robust game initialization (works immediately if DOM is already parsed or on DOMContentLoaded)
function launchGame() {
    if (!window.game) {
        window.game = new TurboApexGame();
        window.racingGame = window.game;
        window.startRace = () => {
            if (window.game) window.game.startCountdown();
        };
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', launchGame);
} else {
    launchGame();
}
