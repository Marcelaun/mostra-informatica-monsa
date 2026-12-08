// Main Game Controller with 3D Shootout & Full 3v3 Match Mode
class PenaltyGame {
    constructor() {
        this.container = document.getElementById('game-container');
        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.score = 0;
        this.streak = 0;
        this.shotsCount = 0;
        this.maxShots = 5;
        this.shotHistory = [];
        this.gameMode = 'penalty'; // 'penalty', 'foul', 'targets', 'match'
        this.wallEnabled = true;
        this.selectedCurve = 0;

        this.isAiming = false;
        this.isShooting = false;
        this.pressStartTime = 0;
        this.currentPower = 0.85;

        // Target coordinates on goal plane
        this.aimTarget = new THREE.Vector3(0, 1.4, -15);
        this.mousePos = new THREE.Vector2();

        // Camera parameters
        this.cameraShakeTime = 0;
        this.shotElapsedTime = 0;
        this.checkRoundOutcomeTimer = 0;
        this.roundResolved = false;

        this.initThree();
        this.soundEngine = new SoundEngine();
        this.uiManager = new UIManager(this);
        this.initGameObjects();
        this.initRaycaster();
        this.initAimGuides();
        this.initInput();
        this.setupRoundBallPosition();

        this.uiManager.updateHUD(this.score, this.streak, this.shotHistory, this.maxShots);

        this.clock = new THREE.Clock();
        this.animate = this.animate.bind(this);
        requestAnimationFrame(this.animate);

        window.addEventListener('resize', this.onResize.bind(this));
    }

    initThree() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x060c18);
        this.scene.fog = new THREE.FogExp2(0x0a1428, 0.012);

        this.camera = new THREE.PerspectiveCamera(52, this.width / this.height, 0.1, 150);
        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        this.renderer.setSize(this.width, this.height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        this.container.appendChild(this.renderer.domElement);
    }

    initGameObjects() {
        this.stadium = new Stadium(this.scene);
        this.ball = new SoccerBall(this.scene, this.soundEngine);
        this.kicker = new KickerCharacter(this.scene);
        this.goalkeeper = new Goalkeeper(this.scene, this.soundEngine);
        this.wall = new DefensiveWall(this.scene, this.soundEngine);
        this.targets = new GoalTargets(this.scene, this.soundEngine);
        this.match = new SoccerMatch(this.scene, this.soundEngine, this.uiManager);
    }

    initRaycaster() {
        this.raycaster = new THREE.Raycaster();
        this.goalPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -this.stadium.goalZ);
        this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    }

    initAimGuides() {
        const reticleGroup = new THREE.Group();

        // Outer glowing ring
        const ringGeo = new THREE.RingGeometry(0.22, 0.28, 32);
        this.reticleMat = new THREE.MeshBasicMaterial({
            color: 0x00e676,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.9
        });
        const ring = new THREE.Mesh(ringGeo, this.reticleMat);
        reticleGroup.add(ring);

        // Center dot
        const dotGeo = new THREE.CircleGeometry(0.06, 16);
        const dot = new THREE.Mesh(dotGeo, this.reticleMat);
        reticleGroup.add(dot);

        // Crosshair ticks
        const lineMat = this.reticleMat;
        const lineGeoV = new THREE.PlaneGeometry(0.03, 0.22);
        const topTick = new THREE.Mesh(lineGeoV, lineMat);
        topTick.position.y = 0.35;
        reticleGroup.add(topTick);

        const botTick = new THREE.Mesh(lineGeoV, lineMat);
        botTick.position.y = -0.35;
        reticleGroup.add(botTick);

        const lineGeoH = new THREE.PlaneGeometry(0.22, 0.03);
        const leftTick = new THREE.Mesh(lineGeoH, lineMat);
        leftTick.position.x = -0.35;
        reticleGroup.add(leftTick);

        const rightTick = new THREE.Mesh(lineGeoH, lineMat);
        rightTick.position.x = 0.35;
        reticleGroup.add(rightTick);

        this.aimReticle = reticleGroup;
        this.aimReticle.position.set(0, 1.4, this.stadium.goalZ + 0.05);
        this.scene.add(this.aimReticle);

        // 3D Ballistic Trajectory Parabolic Ribbon
        const pointCount = 28;
        const points = [];
        for (let i = 0; i < pointCount; i++) {
            points.push(new THREE.Vector3());
        }
        const trajGeo = new THREE.BufferGeometry().setFromPoints(points);

        const colors = new Float32Array(pointCount * 3);
        for (let i = 0; i < pointCount; i++) {
            const r = i / pointCount;
            colors[i * 3] = 0.1 + 0.9 * (1 - r);
            colors[i * 3 + 1] = 0.95;
            colors[i * 3 + 2] = 0.2 + 0.8 * r;
        }
        trajGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const trajMat = new THREE.LineBasicMaterial({
            vertexColors: true,
            transparent: true,
            opacity: 0.85,
            linewidth: 3
        });
        this.aimLine = new THREE.Line(trajGeo, trajMat);
        this.scene.add(this.aimLine);

        this.updateAimReticleAndTrajectory();
    }

    initInput() {
        const dom = this.renderer.domElement;

        // Mouse hover / move to aim crosshair in real-time
        window.addEventListener('mousemove', (e) => {
            this.updateMouseCoordinates(e.clientX, e.clientY);
            if (this.gameMode !== 'match' && !this.ball.isKicked && !this.isShooting) {
                this.updateRaycastAim();
            }
        });

        // Click / Drag to Shoot in Shootout modes
        dom.addEventListener('mousedown', (e) => {
            if (this.gameMode === 'match') {
                // In Match Mode: clicking on ground moves active player or shoots if has ball
                this.handleMatchMouseClick();
                return;
            }

            if (this.ball.isKicked || this.isShooting) return;
            this.isAiming = true;
            this.pressStartTime = performance.now();
            this.updateMouseCoordinates(e.clientX, e.clientY);
            this.updateRaycastAim();
        });

        window.addEventListener('mouseup', () => {
            if (this.gameMode === 'match') return;
            if (!this.isAiming || this.isShooting || this.ball.isKicked) return;
            this.isAiming = false;

            this.isShooting = true;
            this.aimReticle.visible = false;
            this.aimLine.visible = false;

            const targetPos = this.aimTarget.clone();
            const power = this.currentPower;
            const curve = this.selectedCurve;

            this.kicker.startKickSequence(() => {
                this.executeShot(targetPos, power, curve);
            });
        });

        // Touch support
        dom.addEventListener('touchstart', (e) => {
            if (this.gameMode === 'match') return;
            if (e.touches.length > 0 && !this.ball.isKicked && !this.isShooting) {
                const t = e.touches[0];
                this.isAiming = true;
                this.pressStartTime = performance.now();
                this.updateMouseCoordinates(t.clientX, t.clientY);
                this.updateRaycastAim();
            }
        }, { passive: false });

        window.addEventListener('touchmove', (e) => {
            if (this.gameMode === 'match') return;
            if (e.touches.length > 0 && this.isAiming) {
                const t = e.touches[0];
                this.updateMouseCoordinates(t.clientX, t.clientY);
                this.updateRaycastAim();
            }
        }, { passive: false });

        window.addEventListener('touchend', () => {
            if (this.gameMode === 'match') return;
            if (!this.isAiming || this.isShooting || this.ball.isKicked) return;
            this.isAiming = false;
            this.isShooting = true;
            this.aimReticle.visible = false;
            this.aimLine.visible = false;

            const targetPos = this.aimTarget.clone();
            const power = this.currentPower;
            const curve = this.selectedCurve;

            this.kicker.startKickSequence(() => {
                this.executeShot(targetPos, power, curve);
            });
        });

        // Match on-screen buttons
        const btnShoot = document.getElementById('btn-match-shoot');
        if (btnShoot) {
            btnShoot.addEventListener('click', (e) => {
                e.stopPropagation();
                if (this.gameMode === 'match') {
                    this.match.triggerPlayerShot();
                }
            });
        }

        const btnPass = document.getElementById('btn-match-pass');
        if (btnPass) {
            btnPass.addEventListener('click', (e) => {
                e.stopPropagation();
                if (this.gameMode === 'match') {
                    this.match.triggerPlayerPass();
                }
            });
        }

        // Curve buttons in DOM
        document.querySelectorAll('.curve-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                document.querySelectorAll('.curve-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.setCurve(parseFloat(btn.dataset.curve));
            });
        });

        // Keyboard controls
        window.addEventListener('keydown', (e) => {
            if (this.gameMode === 'match') return; // Handled by match

            if (e.code === 'KeyA') {
                this.setCurve(-0.85);
            } else if (e.code === 'KeyD') {
                this.setCurve(0.85);
            } else if (e.code === 'KeyW' || e.code === 'KeyS') {
                this.setCurve(0);
            } else if (e.code === 'KeyR' || e.code === 'Space') {
                if (this.ball.isKicked) {
                    this.onRoundCompleted('miss');
                }
            }
        });
    }

    handleMatchMouseClick() {
        if (!this.match || !this.match.activePlayer) return;
        this.raycaster.setFromCamera(this.mousePos, this.camera);
        const intersectPt = new THREE.Vector3();

        if (this.raycaster.ray.intersectPlane(this.groundPlane, intersectPt)) {
            if (this.match.activePlayer.hasBall) {
                // Shoot or pass towards clicked direction
                const targetGoalZ = -22;
                const shootTarget = new THREE.Vector3(intersectPt.x, 1.2, targetGoalZ);
                this.match.shootBall(this.match.activePlayer, shootTarget, 1.05);
            } else {
                // Run towards clicked point
                const dir = intersectPt.sub(this.match.activePlayer.position).normalize();
                this.match.activePlayer.velocity.addScaledVector(dir, 16);
            }
        }
    }

    setCurve(val) {
        this.selectedCurve = val;
        document.querySelectorAll('.curve-btn').forEach(btn => {
            btn.classList.toggle('active', Math.abs(parseFloat(btn.dataset.curve) - val) < 0.1);
        });
        this.updateAimReticleAndTrajectory();
    }

    updateMouseCoordinates(clientX, clientY) {
        this.mousePos.x = (clientX / this.width) * 2 - 1;
        this.mousePos.y = -(clientY / this.height) * 2 + 1;
    }

    updateRaycastAim() {
        this.raycaster.setFromCamera(this.mousePos, this.camera);
        const intersectPt = new THREE.Vector3();

        if (this.raycaster.ray.intersectPlane(this.goalPlane, intersectPt)) {
            const halfW = (this.stadium.goalWidth / 2) + 0.35;
            const clampedX = THREE.MathUtils.clamp(intersectPt.x, -halfW, halfW);
            const clampedY = THREE.MathUtils.clamp(intersectPt.y, 0.25, 2.65);

            this.aimTarget.set(clampedX, clampedY, this.stadium.goalZ);
            this.updateAimReticleAndTrajectory();
        }
    }

    updateAimReticleAndTrajectory() {
        if (!this.aimReticle || !this.aimLine || this.gameMode === 'match') return;

        this.aimReticle.position.copy(this.aimTarget);

        const isAngle = Math.abs(this.aimTarget.x) > 2.2 && this.aimTarget.y > 1.8;
        const isInside = Math.abs(this.aimTarget.x) < 3.6 && this.aimTarget.y < 2.44;

        if (isAngle) {
            this.reticleMat.color.setHex(0xffd600);
        } else if (isInside) {
            this.reticleMat.color.setHex(0x00e676);
        } else {
            this.reticleMat.color.setHex(0xff1744);
        }

        const p0 = this.ball.mesh.position;
        const pTarget = this.aimTarget;
        const curveAcc = -this.selectedCurve * 11.5;
        const g = this.ball.gravity;

        const flightTime = THREE.MathUtils.clamp(0.60 / this.currentPower, 0.40, 0.80);
        const distZ = pTarget.z - p0.z;
        const vz = distZ / flightTime;
        const distY = pTarget.y - p0.y;
        const vy = (distY - 0.5 * g * flightTime * flightTime) / flightTime;
        const distX = pTarget.x - p0.x;
        const vx = (distX - 0.5 * curveAcc * flightTime * flightTime) / flightTime;

        const pointCount = 28;
        const posAttr = this.aimLine.geometry.attributes.position;

        for (let i = 0; i < pointCount; i++) {
            const t = (i / (pointCount - 1)) * flightTime;
            const x = p0.x + vx * t + 0.5 * curveAcc * t * t;
            const y = Math.max(0.1, p0.y + vy * t + 0.5 * g * t * t);
            const z = p0.z + vz * t;
            posAttr.setXYZ(i, x, y, z);
        }
        posAttr.needsUpdate = true;
    }

    executeShot(targetPos, power, curve) {
        this.ball.kick(targetPos, power, curve);
        this.goalkeeper.onBallKicked(this.ball);

        if (this.wall && this.wall.isActive) {
            this.wall.onBallKicked();
        }

        this.isCinematic = true;
        this.shotElapsedTime = 0;
        this.checkRoundOutcomeTimer = 0;
        this.roundResolved = false;
    }

    toggleWall() {
        this.wallEnabled = !this.wallEnabled;
        if (this.wallEnabled) {
            if (this.gameMode === 'penalty') {
                this.wall.setupForPenalty(this.ball.mesh.position);
            } else {
                this.wall.setupForFreeKick(this.ball.mesh.position);
            }
        } else {
            this.wall.setVisible(false);
        }
        return this.wallEnabled;
    }

    setupRoundBallPosition() {
        this.isShooting = false;
        this.isAiming = false;
        this.isCinematic = false;
        this.roundResolved = false;
        this.shotElapsedTime = 0;
        this.checkRoundOutcomeTimer = 0;

        if (this.gameMode === 'match') {
            return;
        }

        if (this.gameMode === 'penalty') {
            this.ball.resetPosition(0, -4);
            if (this.wallEnabled) {
                this.wall.setupForPenalty(this.ball.mesh.position);
            } else {
                this.wall.setVisible(false);
            }
            this.targets.setVisible(false);
        } else if (this.gameMode === 'foul') {
            const angleOffset = (Math.random() - 0.5) * 6.0;
            const dist = 5.0 + Math.random() * 3.0;
            this.ball.resetPosition(angleOffset, dist);
            if (this.wallEnabled) {
                this.wall.setupForFreeKick(this.ball.mesh.position);
            } else {
                this.wall.setVisible(false);
            }
            this.targets.setVisible(false);
        } else if (this.gameMode === 'targets') {
            this.ball.resetPosition(0, -4);
            if (this.wallEnabled) {
                this.wall.setupForPenalty(this.ball.mesh.position);
            } else {
                this.wall.setVisible(false);
            }
            this.targets.setVisible(true);
        }

        // Striker character behind ball
        this.kicker.setupPosition(this.ball.mesh.position);
        this.goalkeeper.reset();

        // Restore aiming visuals
        if (this.aimReticle) this.aimReticle.visible = true;
        if (this.aimLine) this.aimLine.visible = true;
        if (this.aimReticle && this.aimLine) {
            this.updateAimReticleAndTrajectory();
        }

        this.updateCameraBehindBall(1.0);
    }

    setGameMode(mode) {
        this.gameMode = mode;
        const matchControls = document.getElementById('match-controls');
        const curveBar = document.getElementById('curve-bar');
        const metersHud = document.getElementById('meters-hud');

        if (mode === 'match') {
            // Activate Full 3v3 Match Mode!
            this.kicker.group.visible = false;
            this.wall.setVisible(false);
            this.targets.setVisible(false);
            if (this.aimReticle) this.aimReticle.visible = false;
            if (this.aimLine) this.aimLine.visible = false;

            if (matchControls) matchControls.classList.remove('hidden');
            if (curveBar) curveBar.style.display = 'none';
            if (metersHud) metersHud.style.display = 'none';

            this.match.startMatch(this.ball);
        } else {
            // Return to Shootout / Free kick modes
            if (this.match) this.match.setVisible(false);
            this.kicker.group.visible = true;

            if (matchControls) matchControls.classList.add('hidden');
            if (curveBar) curveBar.style.display = 'flex';
            if (metersHud) metersHud.style.display = 'block';

            const leftLabel = document.querySelector('.scoreboard .score-label');
            if (leftLabel) leftLabel.textContent = 'PONTUAÇÃO';
            const rightLabel = document.querySelector('.streak-card .score-label');
            if (rightLabel) rightLabel.textContent = 'STREAK';
            const shotsContainer = document.getElementById('shots-indicator');
            if (shotsContainer) shotsContainer.style.display = 'flex';
            const roundTitle = document.querySelector('.round-title');
            if (roundTitle) roundTitle.textContent = 'DISPUTA DE PÊNALTIS';

            this.restartRound();
        }
    }

    restartRound() {
        this.shotsCount = 0;
        this.shotHistory = [];
        this.score = 0;
        this.streak = 0;
        this.uiManager.updateHUD(this.score, this.streak, this.shotHistory, this.maxShots);
        this.setupRoundBallPosition();
    }

    onRoundCompleted(result, bonusText = '') {
        if (this.roundResolved || this.gameMode === 'match') return;
        this.roundResolved = true;

        this.shotsCount++;
        this.shotHistory.push(result);

        if (result === 'goal') {
            this.streak++;
            const isAngle = Math.abs(this.aimTarget.x) > 2.2 && this.aimTarget.y > 1.8;
            const basePoints = this.gameMode === 'foul' ? 800 : (isAngle ? 900 : 500);
            const streakBonus = (this.streak - 1) * 200;
            const totalGain = basePoints + streakBonus;
            this.score += totalGain;

            this.soundEngine.playWhistle(false);
            this.soundEngine.playCrowdGoal();
            this.goalkeeper.state = 'conceded';
            this.kicker.celebrate();

            const msg = isAngle ? 'GOLAÇO NO ÂNGULO! 🔥' : (this.streak > 1 ? `GOOOL! (${this.streak}x STREAK)` : 'GOOOOOOL!');
            this.uiManager.showBanner(msg, `+${totalGain} PONTOS ${bonusText}`, 'goal');
        } else {
            this.streak = 0;
            this.kicker.disappoint();

            if (this.ball.hasHitPost) {
                this.cameraShakeTime = 0.4;
                this.uiManager.showBanner('NA TRAVE!', 'Por um triz!', 'miss');
            } else if (this.ball.isSaved) {
                this.uiManager.showBanner('DEFESAÇA!', 'O goleiro buscou!', 'miss');
            } else if (this.ball.isBlocked) {
                this.uiManager.showBanner('BLOQUEADO!', 'Na barreira!', 'miss');
            } else {
                this.soundEngine.playCrowdMiss();
                this.uiManager.showBanner('PRA FORA!', 'Tiro de meta', 'miss');
            }
        }

        this.uiManager.updateHUD(this.score, this.streak, this.shotHistory, this.maxShots);

        setTimeout(() => {
            if (this.shotsCount >= this.maxShots) {
                const totalGoals = this.shotHistory.filter(r => r === 'goal').length;
                this.uiManager.showBanner('FIM DE RODADA!', `${totalGoals}/${this.maxShots} Gols Marcados!`, totalGoals >= 3 ? 'goal' : 'miss');
                setTimeout(() => {
                    this.restartRound();
                }, 2400);
            } else {
                this.setupRoundBallPosition();
            }
        }, 1600);
    }

    updateCameraBehindBall(lerpFactor = 0.1) {
        const ballPos = this.ball.mesh.position;
        const desiredCamPos = new THREE.Vector3(
            ballPos.x * 0.7,
            ballPos.y + 1.5,
            ballPos.z + 4.5
        );

        this.camera.position.lerp(desiredCamPos, lerpFactor);

        const lookTarget = new THREE.Vector3(
            ballPos.x * 0.3,
            1.3,
            this.stadium.goalZ + 1.0
        );
        this.camera.lookAt(lookTarget);
    }

    updateCameraShotTracking(delta) {
        const ballPos = this.ball.mesh.position;
        const desiredCamPos = new THREE.Vector3(
            ballPos.x * 0.45,
            Math.max(1.5, ballPos.y + 1.2),
            ballPos.z + 3.8
        );

        this.camera.position.lerp(desiredCamPos, delta * 3.8);

        const lookTarget = new THREE.Vector3(
            ballPos.x * 0.5,
            Math.max(1.1, ballPos.y * 0.7),
            THREE.MathUtils.lerp(ballPos.z, this.stadium.goalZ, 0.45)
        );
        this.camera.lookAt(lookTarget);

        if (this.cameraShakeTime > 0) {
            this.cameraShakeTime -= delta;
            this.camera.position.x += (Math.random() - 0.5) * 0.14;
            this.camera.position.y += (Math.random() - 0.5) * 0.14;
        }
    }

    animate() {
        requestAnimationFrame(this.animate);

        const delta = Math.min(this.clock.getDelta(), 0.05);

        if (this.gameMode === 'match') {
            // === FULL MATCH MODE UPDATE ===
            this.match.update(delta, this.goalkeeper);

            // Update free ball physics when loose
            if (!this.match.ballPossessor) {
                this.ball.update(delta, this.stadium, this.goalkeeper, null);
            }

            // Match Broadcast Follow Camera
            const ballPos = this.ball.mesh.position;
            const desiredCamPos = new THREE.Vector3(
                ballPos.x * 0.35,
                16.5,
                ballPos.z + 15.5
            );
            this.camera.position.lerp(desiredCamPos, delta * 4.5);

            const lookTarget = new THREE.Vector3(ballPos.x * 0.5, 0.4, ballPos.z - 2.5);
            this.camera.lookAt(lookTarget);
        } else {
            // === SHOOTOUT / FREE KICK MODES UPDATE ===
            if (this.isAiming && !this.ball.isKicked) {
                const holdDuration = (performance.now() - this.pressStartTime) / 1000;
                this.currentPower = 0.85 + Math.sin(holdDuration * 3.5) * 0.35;
                this.uiManager.updatePowerPreview((this.currentPower - 0.5) / 0.8, this.selectedCurve);
                this.updateAimReticleAndTrajectory();
            }

            this.ball.update(delta, this.stadium, this.goalkeeper, this.wall);
            this.kicker.update(delta);
            this.goalkeeper.update(delta, this.ball);
            this.wall.update(delta);
            this.targets.update(delta);

            if (this.targets.isActive && this.ball.isKicked) {
                const hitPts = this.targets.checkHit(this.ball);
                if (hitPts > 0) {
                    this.score += hitPts;
                    this.uiManager.showBanner('NO ÂNGULO!', `+${hitPts} PONTOS!`, 'goal');
                }
            }

            if (!this.ball.isKicked) {
                this.updateCameraBehindBall(0.08);
            } else {
                this.updateCameraShotTracking(delta);

                if (!this.roundResolved) {
                    this.shotElapsedTime = (this.shotElapsedTime || 0) + delta;

                    if (this.ball.hasScored) {
                        this.checkRoundOutcomeTimer = (this.checkRoundOutcomeTimer || 0) + delta;
                        if (this.checkRoundOutcomeTimer > 0.4) {
                            this.onRoundCompleted('goal');
                        }
                    } else if (this.ball.isSaved || this.ball.isBlocked || this.ball.hasHitPost || this.ball.isOutOfBounds || this.ball.isStopped) {
                        this.checkRoundOutcomeTimer = (this.checkRoundOutcomeTimer || 0) + delta;
                        if (this.checkRoundOutcomeTimer > 0.5) {
                            this.onRoundCompleted('miss');
                        }
                    } else if (this.shotElapsedTime > 2.6) {
                        this.onRoundCompleted(this.ball.hasScored ? 'goal' : 'miss');
                    }
                }
            }
        }

        this.renderer.render(this.scene, this.camera);
    }

    onResize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.camera.aspect = this.width / this.height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.width, this.height);
    }
}

// Auto start when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
    window.gameInstance = new PenaltyGame();
});
