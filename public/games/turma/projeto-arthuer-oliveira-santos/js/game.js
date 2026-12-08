// game.js - Controlador Principal do Jogo com Física Aprimorada, Saltos e Câmera Cinemática
class HorseRacingGame {
    constructor() {
        this.container = document.getElementById('game-container');
        this.totalLaps = 2;
        this.gameState = 'MENU';
        this.raceTime = 0;
        this.countdownTimer = 3;

        this.keys = {
            forward: false,
            backward: false,
            left: false,
            right: false,
            boost: false,
            jump: false
        };

        this.cameraMode = 0;
        this.camCurrentPos = new THREE.Vector3();
        this.camLookTarget = new THREE.Vector3();

        this.initThree();
        this.initAudio();
        this.initTrack();
        this.initHorses();
        this.initParticles();
        this.initControls();
        this.initHUD();

        this.clock = new THREE.Clock();
        this.animate = this.animate.bind(this);
        requestAnimationFrame(this.animate);

        window.addEventListener('resize', () => this.onWindowResize());
    }

    initThree() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87ceeb);
        this.scene.fog = new THREE.FogExp2(0x9bd0e8, 0.0035);

        this.camera = new THREE.PerspectiveCamera(
            60,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(-20, 15, 70);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.1;
        this.container.appendChild(this.renderer.domElement);

        const ambientLight = new THREE.AmbientLight(0xfffaed, 0.65);
        this.scene.add(ambientLight);

        const hemiLight = new THREE.HemisphereLight(0xffffff, 0x445522, 0.45);
        this.scene.add(hemiLight);

        this.sunLight = new THREE.DirectionalLight(0xfff3cc, 1.4);
        this.sunLight.position.set(120, 180, 100);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.width = 2048;
        this.sunLight.shadow.mapSize.height = 2048;
        this.sunLight.shadow.camera.near = 10;
        this.sunLight.shadow.camera.far = 400;
        this.sunLight.shadow.camera.left = -120;
        this.sunLight.shadow.camera.right = 120;
        this.sunLight.shadow.camera.top = 120;
        this.sunLight.shadow.camera.bottom = -120;
        this.sunLight.shadow.bias = -0.0005;
        this.scene.add(this.sunLight);

        this.buildSkyDome();
    }

    buildSkyDome() {
        const skyGeo = new THREE.SphereGeometry(450, 24, 16);
        const skyMat = new THREE.MeshBasicMaterial({
            color: 0x7ac1eb,
            side: THREE.BackSide
        });
        const sky = new THREE.Mesh(skyGeo, skyMat);
        this.scene.add(sky);
    }

    initAudio() {
        this.sound = new SoundEffects();
    }

    initTrack() {
        this.track = new RaceTrack(this.scene);
    }

    initHorses() {
        this.horses = [];

        const horseConfigs = [
            {
                name: "Relâmpago Dourado",
                number: 1,
                color: 0x965726,
                maneColor: 0x221307,
                saddleColor: 0x0066cc,
                laneOffset: -5,
                maxSpeed: 39,
                isPlayer: true
            },
            {
                name: "Trovão Negro",
                number: 2,
                color: 0x1f1f22,
                maneColor: 0x0a0a0c,
                saddleColor: 0xd90429,
                laneOffset: -1.7,
                maxSpeed: 37.8,
                aiAggression: 0.85,
                aiJumpSkill: 0.92,
                isPlayer: false
            },
            {
                name: "Espírito Branco",
                number: 3,
                color: 0xededed,
                maneColor: 0xd0d0d0,
                saddleColor: 0x2ec4b6,
                laneOffset: 1.7,
                maxSpeed: 37.2,
                aiAggression: 0.7,
                aiJumpSkill: 0.96,
                isPlayer: false
            },
            {
                name: "Fúria Alazã",
                number: 4,
                color: 0x78281f,
                maneColor: 0x300d08,
                saddleColor: 0xff9f1c,
                laneOffset: 5,
                maxSpeed: 38.0,
                aiAggression: 0.95,
                aiJumpSkill: 0.88,
                isPlayer: false
            }
        ];

        horseConfigs.forEach((cfg, index) => {
            const horse = new Horse3D({
                ...cfg,
                onHoofHit: (h, speedRatio) => {
                    if (h.isPlayer) {
                        this.sound.playHoofStep(speedRatio);
                    }
                    if (this.particles && h.mesh.position) {
                        const forward = new THREE.Vector3(1, 0, 0).applyQuaternion(h.mesh.quaternion);
                        this.particles.emit(h.mesh.position, forward, Math.floor(2 + speedRatio * 3));
                    }
                },
                onJumpStart: (h) => {
                    if (h.isPlayer) {
                        this.sound.playJump();
                    }
                }
            });

            horse.trackProgress = 0.985 - (index * 0.003);
            horse.currentLap = 1;
            horse.aiJumpSkill = cfg.aiJumpSkill || 0.9;
            this.updateHorsePosition(horse);

            this.scene.add(horse.mesh);
            this.horses.push(horse);

            if (horse.isPlayer) {
                this.playerHorse = horse;
            }
        });
    }

    initParticles() {
        this.particles = new DustParticleSystem(this.scene, 320);
    }

    initControls() {
        window.addEventListener('keydown', (e) => this.handleKey(e.code, true));
        window.addEventListener('keyup', (e) => this.handleKey(e.code, false));

        window.addEventListener('keydown', (e) => {
            if (e.code === 'KeyC') {
                this.cameraMode = (this.cameraMode + 1) % 3;
            }
        });

        const bindBtn = (id, keyName, triggerJump = false) => {
            const el = document.getElementById(id);
            if (!el) return;
            el.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                if (this.sound) this.sound.init();
                this.keys[keyName] = true;
                if (triggerJump && this.playerHorse && this.gameState === 'RACING') {
                    this.playerHorse.jump();
                }
            });
            const release = (e) => {
                e.preventDefault();
                this.keys[keyName] = false;
            };
            el.addEventListener('pointerup', release);
            el.addEventListener('pointercancel', release);
            el.addEventListener('pointerleave', release);
        };

        bindBtn('btn-gas', 'forward');
        bindBtn('btn-brake', 'backward');
        bindBtn('btn-left', 'left');
        bindBtn('btn-right', 'right');
        bindBtn('btn-boost', 'boost');
        bindBtn('btn-jump', 'jump', true);

        const btnCam = document.getElementById('btn-cam-switch');
        if (btnCam) {
            btnCam.addEventListener('click', () => {
                this.cameraMode = (this.cameraMode + 1) % 3;
            });
        }
    }

    handleKey(code, isDown) {
        if (this.sound) this.sound.init();

        switch (code) {
            case 'KeyW':
            case 'ArrowUp':
                this.keys.forward = isDown;
                break;
            case 'KeyS':
            case 'ArrowDown':
                this.keys.backward = isDown;
                break;
            case 'KeyA':
            case 'ArrowLeft':
                this.keys.left = isDown;
                break;
            case 'KeyD':
            case 'ArrowRight':
                this.keys.right = isDown;
                break;
            case 'ShiftLeft':
            case 'ShiftRight':
            case 'KeyE':
                if (isDown && !this.keys.boost && this.playerHorse && this.playerHorse.stamina > 10 && this.gameState === 'RACING') {
                    this.sound.playWhip();
                    // Pequeno impulso inicial instantâneo ao apertar o chicote
                    this.playerHorse.currentSpeed = Math.min(this.playerHorse.maxSpeed * 1.25, this.playerHorse.currentSpeed + 3.0);
                }
                this.keys.boost = isDown;
                break;
            case 'Space':
                this.keys.jump = isDown;
                if (isDown && this.playerHorse && this.gameState === 'RACING') {
                    this.playerHorse.jump();
                }
                break;
        }
    }

    initHUD() {
        const startBtn = document.getElementById('start-race-btn');
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                this.sound.init();
                this.startCountdown();
            });
        }

        const restartBtn = document.getElementById('restart-btn');
        if (restartBtn) {
            restartBtn.addEventListener('click', () => {
                this.resetRace();
                this.startCountdown();
            });
        }

        this.minimapCanvas = document.getElementById('minimap-canvas');
        if (this.minimapCanvas) {
            this.minimapCtx = this.minimapCanvas.getContext('2d');
        }
    }

    startCountdown() {
        document.getElementById('start-screen').classList.add('hidden');
        document.getElementById('podium-screen').classList.add('hidden');
        document.getElementById('hud').classList.remove('hidden');

        this.gameState = 'COUNTDOWN';
        this.countdownTimer = 3;
        this.sound.playNeigh();

        const countEl = document.getElementById('countdown-overlay');
        countEl.classList.remove('hidden');
        countEl.textContent = '3';

        const timerInt = setInterval(() => {
            this.countdownTimer--;
            if (this.countdownTimer > 0) {
                countEl.textContent = this.countdownTimer.toString();
            } else if (this.countdownTimer === 0) {
                countEl.textContent = 'LARGADA!';
                countEl.classList.add('go');
                this.sound.playRaceStart();
                this.gameState = 'RACING';
            } else {
                clearInterval(timerInt);
                countEl.classList.add('hidden');
                countEl.classList.remove('go');
            }
        }, 1000);
    }

    resetRace() {
        this.raceTime = 0;
        this.gameState = 'MENU';
        if (this.track) this.track.resetObstacles();
        this.horses.forEach((horse, index) => {
            horse.currentSpeed = 0;
            horse.lateralVelocity = 0;
            horse.trackProgress = 0.985 - (index * 0.003);
            horse.currentLap = 1;
            horse.totalDistance = 0;
            horse.stamina = 100;
            horse.isJumping = false;
            horse.currentJumpY = 0;
            horse.finished = false;
            horse.lapTimes = [];
            horse.laneOffset = [-5, -1.7, 1.7, 5][index];
            this.updateHorsePosition(horse);
        });
    }

    // Física refinada de aceleração, inércia e controle de faixa
    updatePlayerHorse(delta) {
        const p = this.playerHorse;
        if (!p) return;

        let targetSpeed = 0;
        let accel = p.acceleration;

        if (this.gameState === 'RACING') {
            if (this.keys.forward) {
                // Aceleração a galope total
                targetSpeed = p.maxSpeed;
                accel = p.acceleration;
            } else if (this.keys.backward) {
                // Freio ativo
                targetSpeed = 0;
                accel = p.brakeForce;
            } else {
                // Inércia natural (mantém um trote agradável de 12 km/h em vez de frear seco)
                targetSpeed = (p.currentSpeed > 8) ? 8 : 0;
                accel = p.deceleration;
            }

            // Turbo / Chicote com resposta imediata
            if (this.keys.boost && p.stamina > 5) {
                p.isBoosting = true;
                targetSpeed = p.maxSpeed * 1.25;
                accel = p.acceleration * 1.8;
            } else {
                p.isBoosting = false;
            }
        } else if (this.gameState === 'FINISHED') {
            targetSpeed = 8;
            accel = p.deceleration * 0.5;
            p.isBoosting = false;
        }

        // Interpolação suave e orgânica de velocidade
        if (p.currentSpeed < targetSpeed) {
            p.currentSpeed = Math.min(targetSpeed, p.currentSpeed + accel * delta);
        } else if (p.currentSpeed > targetSpeed) {
            p.currentSpeed = Math.max(targetSpeed, p.currentSpeed - accel * delta);
        }

        // Controle Lateral Suave com Inércia (Fluidez sem travamentos)
        const maxLane = (this.track.trackWidth / 2) - 1.8;
        let steerInput = 0;

        if (this.keys.left) steerInput -= 1;
        if (this.keys.right) steerInput += 1;

        if (steerInput !== 0) {
            p.lateralVelocity += steerInput * p.lateralAccel * delta;
        } else {
            // Amortecimento natural quando solta o comando de virar
            p.lateralVelocity = THREE.MathUtils.lerp(p.lateralVelocity, 0, delta * p.lateralDamping);
        }

        // Limita a velocidade lateral máxima
        const maxLatSpeed = 12.0;
        p.lateralVelocity = THREE.MathUtils.clamp(p.lateralVelocity, -maxLatSpeed, maxLatSpeed);

        // Aplica o deslocamento de faixa
        p.laneOffset += p.lateralVelocity * delta;

        // Limite da pista com rebote macio
        if (p.laneOffset < -maxLane) {
            p.laneOffset = -maxLane;
            p.lateralVelocity = Math.max(0, p.lateralVelocity * -0.2);
        } else if (p.laneOffset > maxLane) {
            p.laneOffset = maxLane;
            p.lateralVelocity = Math.min(0, p.lateralVelocity * -0.2);
        }
    }

    updateAIHorses(delta) {
        if (this.gameState !== 'RACING' && this.gameState !== 'FINISHED') return;

        this.horses.forEach((horse, idx) => {
            if (horse.isPlayer) return;

            const timeOffset = this.raceTime + idx * 10;
            const tacticalSurge = Math.sin(timeOffset * 0.4) * 2.5;
            let targetSpeed = horse.maxSpeed + tacticalSurge;

            if (horse.currentLap >= this.totalLaps && horse.trackProgress > 0.65 && horse.stamina > 20) {
                horse.isBoosting = true;
                targetSpeed = horse.maxSpeed * 1.22;
            } else {
                horse.isBoosting = false;
            }

            // IA detecta obstáculo próximo para pular
            if (this.track && this.track.obstacles) {
                this.track.obstacles.forEach(obs => {
                    const distToObs = obs.progress - horse.trackProgress;
                    if (distToObs > 0.006 && distToObs < 0.018 && !horse.isJumping) {
                        if (Math.random() < horse.aiJumpSkill) {
                            horse.jump();
                        }
                    }
                });
            }

            // Movimento lateral orgânico com banking para os rivais também
            const laneDrift = Math.sin(timeOffset * 0.25) * 1.2;
            const targetLane = THREE.MathUtils.clamp(horse.laneOffset + laneDrift * 0.06, -7.5, 7.5);
            const laneDiff = targetLane - horse.laneOffset;
            horse.lateralVelocity = THREE.MathUtils.lerp(horse.lateralVelocity || 0, laneDiff * 4.0, delta * 4.0);
            horse.laneOffset += horse.lateralVelocity * delta;

            if (horse.currentSpeed < targetSpeed) {
                horse.currentSpeed = Math.min(targetSpeed, horse.currentSpeed + horse.acceleration * 0.8 * delta);
            } else {
                horse.currentSpeed = Math.max(targetSpeed, horse.currentSpeed - horse.deceleration * delta);
            }
        });
    }

    checkObstacles(horse) {
        if (!this.track || !this.track.obstacles) return;

        this.track.obstacles.forEach(obs => {
            const diff = Math.abs(horse.trackProgress - obs.progress);
            if (diff < obs.hitRadius) {
                if (horse.isJumping && horse.currentJumpY > 0.75) {
                    if (horse.isPlayer && !obs.playerClearedThisLap) {
                        obs.playerClearedThisLap = true;
                        this.sound.playJumpSuccess();
                        this.showJumpFeedback("★ SALTO PERFEITO! +BOOST ★", "success");
                        horse.stamina = Math.min(horse.maxStamina, horse.stamina + 12);
                    }
                } else {
                    if (!obs.isKnocked) {
                        this.track.knockDownObstacle(obs);
                        this.sound.playWoodHit();
                        horse.hitObstacle();

                        if (horse.isPlayer) {
                            this.showJumpFeedback("DERRUBOU A CERCA! -28% VEL", "fail");
                        }
                    }
                }
            } else if (diff > 0.05 && obs.playerClearedThisLap) {
                obs.playerClearedThisLap = false;
            }
        });
    }

    showJumpFeedback(text, type) {
        const fb = document.getElementById('jump-feedback');
        if (!fb) return;
        fb.textContent = text;
        fb.className = `jump-feedback ${type} show`;
        clearTimeout(this.fbTimeout);
        this.fbTimeout = setTimeout(() => {
            fb.className = `jump-feedback ${type}`;
        }, 1200);
    }

    updateHorsePhysics(delta) {
        const trackLen = this.track.totalLength || 600;

        this.horses.forEach(horse => {
            const distAdvanced = horse.currentSpeed * delta;
            const progressDelta = distAdvanced / trackLen;

            const oldProgress = horse.trackProgress;
            horse.trackProgress += progressDelta;
            horse.totalDistance += distAdvanced;

            if (oldProgress < 1.0 && horse.trackProgress >= 1.0) {
                horse.trackProgress -= 1.0;
                horse.currentLap++;

                if (horse.isPlayer) {
                    this.sound.playCheer();
                }

                if (horse.currentLap > this.totalLaps) {
                    horse.finished = true;
                    if (horse.isPlayer && this.gameState === 'RACING') {
                        this.finishRace();
                    }
                }
            }

            this.checkObstacles(horse);
            this.updateHorsePosition(horse);
            horse.update(delta);
        });
    }

    updateHorsePosition(horse) {
        const transform = this.track.getTrackTransform(horse.trackProgress, horse.laneOffset);
        horse.mesh.position.copy(transform.position);
        horse.mesh.position.y += (horse.currentJumpY || 0);
        horse.mesh.rotation.y = transform.rotationY;
    }

    // Câmera esportiva fluida com acompanhamento suave e cinemática
    updateCamera(delta) {
        const p = this.playerHorse;
        if (!p) return;

        const forward = new THREE.Vector3(1, 0, 0).applyQuaternion(p.mesh.quaternion);
        const right = new THREE.Vector3(0, 0, 1).applyQuaternion(p.mesh.quaternion);

        let targetPos = new THREE.Vector3();
        let lookTarget = new THREE.Vector3();

        if (this.cameraMode === 0) {
            // Câmera 3ª pessoa esportiva com efeito suave de inclinação
            const backDist = 7.2;
            const height = 3.6;
            const lateralLag = -p.lateralVelocity * 0.05; // Leve inclinação dinâmica da câmera ao virar

            targetPos.copy(p.mesh.position)
                .addScaledVector(forward, -backDist)
                .addScaledVector(right, lateralLag)
                .add(new THREE.Vector3(0, height, 0));

            lookTarget.copy(p.mesh.position)
                .addScaledVector(forward, 5.0)
                .add(new THREE.Vector3(0, 1.7, 0));

            // Efeito dinâmico de FOV com sensação de velocidade
            const speedRatio = p.currentSpeed / p.maxSpeed;
            const targetFOV = p.isBoosting ? 74 : (58 + speedRatio * 9);
            this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFOV, delta * 4.0);
            this.camera.updateProjectionMatrix();

        } else if (this.cameraMode === 1) {
            // Câmera de ação rente ao jóquei
            const horsePos = p.mesh.position.clone();
            targetPos.copy(horsePos)
                .addScaledVector(forward, -1.3)
                .add(new THREE.Vector3(0, 2.6, 0));

            lookTarget.copy(horsePos)
                .addScaledVector(forward, 12.0)
                .add(new THREE.Vector3(0, 1.6, 0));
        } else {
            // Câmera aérea / Drone
            targetPos.copy(p.mesh.position).add(new THREE.Vector3(0, 30, -26));
            lookTarget.copy(p.mesh.position);
        }

        // Interpolação suave sem trepidação
        this.camera.position.lerp(targetPos, Math.min(1.0, delta * 7.5));
        this.camera.lookAt(lookTarget);
    }

    finishRace() {
        this.gameState = 'FINISHED';
        this.sound.playVictory();
        this.sound.playCheer();

        const sorted = this.getStandings();
        const playerRank = sorted.findIndex(h => h.isPlayer) + 1;

        setTimeout(() => {
            this.showPodium(sorted, playerRank);
        }, 1500);
    }

    showPodium(standings, playerRank) {
        const screen = document.getElementById('podium-screen');
        const titleEl = document.getElementById('podium-title');
        const listEl = document.getElementById('podium-list');

        if (playerRank === 1) {
            titleEl.innerHTML = "🏆 CAMPEÃO DO GRANDE DERBY! 🏆";
            titleEl.className = "podium-title gold";
        } else if (playerRank === 2) {
            titleEl.innerHTML = "🥈 2º LUGAR - EXCELENTE CORRIDA!";
            titleEl.className = "podium-title silver";
        } else if (playerRank === 3) {
            titleEl.innerHTML = "🥉 3º LUGAR NO PÓDIO!";
            titleEl.className = "podium-title bronze";
        } else {
            titleEl.innerHTML = "🏁 4º LUGAR - BOM ESFORÇO!";
            titleEl.className = "podium-title normal";
        }

        listEl.innerHTML = '';
        standings.forEach((h, i) => {
            const item = document.createElement('div');
            item.className = `podium-row ${h.isPlayer ? 'player' : ''}`;
            item.innerHTML = `
                <div class="podium-rank">#${i + 1}</div>
                <div class="podium-name">${h.name} (${h.number})</div>
                <div class="podium-speed">Vel. Máx: ${(h.maxSpeed * 1.5).toFixed(0)} km/h</div>
            `;
            listEl.appendChild(item);
        });

        screen.classList.remove('hidden');
    }

    getStandings() {
        return [...this.horses].sort((a, b) => {
            const scoreA = (a.currentLap - 1) + a.trackProgress;
            const scoreB = (b.currentLap - 1) + b.trackProgress;
            return scoreB - scoreA;
        });
    }

    updateUI() {
        if (!this.playerHorse) return;

        const p = this.playerHorse;
        const standings = this.getStandings();
        const rank = standings.findIndex(h => h.isPlayer) + 1;

        const rankEl = document.getElementById('hud-rank');
        if (rankEl) {
            rankEl.textContent = `${rank}º`;
            rankEl.className = `hud-rank rank-${rank}`;
        }

        const speedKmh = Math.round(p.currentSpeed * 1.55);
        const speedEl = document.getElementById('hud-speed');
        if (speedEl) speedEl.textContent = speedKmh.toString();

        const stamBar = document.getElementById('hud-stamina-bar');
        const stamText = document.getElementById('hud-stamina-text');
        if (stamBar) {
            const pct = Math.max(0, Math.min(100, p.stamina));
            stamBar.style.width = `${pct}%`;
            if (p.isBoosting) {
                stamBar.classList.add('boosting');
            } else {
                stamBar.classList.remove('boosting');
            }
        }
        if (stamText) {
            stamText.textContent = p.isBoosting ? 'TURBO ATIVADO!' : `${Math.round(p.stamina)}%`;
        }

        const lapEl = document.getElementById('hud-lap');
        if (lapEl) {
            const currentLapShow = Math.min(this.totalLaps, p.currentLap);
            lapEl.textContent = `${currentLapShow}/${this.totalLaps}`;
        }

        const timeEl = document.getElementById('hud-time');
        if (timeEl && this.gameState === 'RACING') {
            const mins = Math.floor(this.raceTime / 60);
            const secs = Math.floor(this.raceTime % 60);
            const ms = Math.floor((this.raceTime * 100) % 100);
            timeEl.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
        }

        this.drawMinimap(standings);
    }

    drawMinimap(standings) {
        if (!this.minimapCtx || !this.minimapCanvas) return;
        const ctx = this.minimapCtx;
        const w = this.minimapCanvas.width;
        const h = this.minimapCanvas.height;

        ctx.clearRect(0, 0, w, h);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
        ctx.beginPath();
        if (ctx.roundRect) {
            ctx.roundRect(0, 0, w, h, 14);
        } else {
            ctx.rect(0, 0, w, h);
        }
        ctx.fill();

        const centerX = w / 2;
        const centerY = h / 2;
        const scale = 0.42;

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.beginPath();

        const steps = 60;
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const pt = this.track.calculateTrackPoint(t, 0);
            const mapX = centerX + pt.x * scale;
            const mapY = centerY + pt.z * scale;
            if (i === 0) ctx.moveTo(mapX, mapY);
            else ctx.lineTo(mapX, mapY);
        }
        ctx.closePath();
        ctx.stroke();

        const finishPt = this.track.calculateTrackPoint(0, 0);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(centerX + finishPt.x * scale - 2, centerY + finishPt.z * scale - 6, 4, 12);

        if (this.track && this.track.obstacles) {
            this.track.obstacles.forEach(obs => {
                const opt = this.track.calculateTrackPoint(obs.progress, 0);
                const ox = centerX + opt.x * scale;
                const oy = centerY + opt.z * scale;
                ctx.fillStyle = obs.isKnocked ? '#94a3b8' : '#ef4444';
                ctx.fillRect(ox - 3, oy - 3, 6, 6);
            });
        }

        this.horses.forEach(horse => {
            const pt = this.track.calculateTrackPoint(horse.trackProgress, horse.laneOffset);
            const px = centerX + pt.x * scale;
            const py = centerY + pt.z * scale;

            ctx.beginPath();
            if (horse.isPlayer) {
                ctx.arc(px, py, 6, 0, Math.PI * 2);
                ctx.fillStyle = '#38bdf8';
                ctx.fill();
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.stroke();
            } else {
                ctx.arc(px, py, 4.5, 0, Math.PI * 2);
                ctx.fillStyle = '#' + horse.saddleColor.toString(16).padStart(6, '0');
                ctx.fill();
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1;
                ctx.stroke();
            }
        });
    }

    animate() {
        requestAnimationFrame(this.animate);

        const delta = Math.min(this.clock.getDelta(), 0.1);

        if (this.gameState === 'RACING') {
            this.raceTime += delta;
        }

        this.updatePlayerHorse(delta);
        this.updateAIHorses(delta);
        this.updateHorsePhysics(delta);
        this.updateCamera(delta);
        this.particles.update(delta);
        this.updateUI();

        this.renderer.render(this.scene, this.camera);
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
}

window.HorseRacingGame = HorseRacingGame;
window.addEventListener('DOMContentLoaded', () => {
    window.gameInstance = new HorseRacingGame();
});
