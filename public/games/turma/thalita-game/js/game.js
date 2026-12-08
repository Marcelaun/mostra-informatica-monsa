// Main Game Engine for The Vampire Diaries 3D Game
class TVDGameEngine {
    constructor() {
        this.container = document.getElementById('canvas-container');
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.world = null;
        this.charManager = null;

        // Player State
        this.characterType = 'damon'; // 'damon', 'stefan', 'katherine'
        this.playerPos = new THREE.Vector3(0, 0, 8);
        this.playerVelocity = new THREE.Vector3();
        this.playerYaw = 0;
        this.playerPitch = 0;
        this.isGrounded = true;
        this.isFirstPerson = false;
        this.health = 100;
        this.blood = 100;
        this.isVampireVisionActive = false;

        // Stats by Character
        this.stats = {
            damon: { speed: 18, dashCooldown: 2.2, attackPower: 45, maxHealth: 110 },
            stefan: { speed: 16, dashCooldown: 2.5, attackPower: 38, maxHealth: 125 },
            katherine: { speed: 20, dashCooldown: 1.8, attackPower: 42, maxHealth: 95 }
        };

        // Cooldowns
        this.dashCooldownTimer = 0;
        this.isAttacking = false;
        this.attackTimer = 0;

        // Input
        this.keys = {};
        this.isPointerLocked = false;
        this.isGameRunning = false;

        // Quests
        this.questAct = 1;
        this.questData = {
            1: {
                title: 'Ato I: Despertar em Mystic Falls',
                desc: 'Teste seus poderes sobrenaturais. Use o Vampire Speed [SHIFT] e os Sentidos de Vampiro [V].',
                targetType: 'powers',
                progress: 0,
                max: 2,
                completed: false
            },
            2: {
                title: 'Ato II: A Sede de Sangue',
                desc: 'Sua sede aumentou! Encontre bolsas de sangue no casarão Salvatore ou no Mystic Grill.',
                targetType: 'blood_bag',
                progress: 0,
                max: 3,
                completed: false
            },
            3: {
                title: 'Ato III: Caçadores do Conselho',
                desc: 'Caçadores armados com estacas invadiram Mystic Falls! Elimine os 4 caçadores.',
                targetType: 'hunters',
                progress: 0,
                max: 4,
                completed: false
            },
            4: {
                title: 'Ato IV: O Segredo da Cripta',
                desc: 'Vá ao cemitério e recupere a antiga Pedra da Lua (Moonstone) na Cripta Salvatore.',
                targetType: 'moonstone',
                progress: 0,
                max: 1,
                completed: false
            },
            5: {
                title: 'Ato V: Vigília na Torre do Relógio',
                desc: 'Alcance o topo da icônica Torre do Relógio e toque o sino de bronze de Mystic Falls.',
                targetType: 'bell',
                progress: 0,
                max: 1,
                completed: false
            }
        };

        // Minimap & Clock
        this.minimapCanvas = document.getElementById('minimap-canvas');
        this.minimapCtx = this.minimapCanvas ? this.minimapCanvas.getContext('2d') : null;
        this.clock = new THREE.Clock();
    }

    init() {
        this.setupThree();
        this.world = new MysticFallsWorld(this.scene);
        this.world.buildAll();

        this.charManager = new TVDCharacters(this.scene, this.world);
        this.charManager.createPlayerModel(this.characterType);
        this.charManager.spawnHunters();

        this.setupEvents();
        this.updateHUD();

        window.tvdGame = this;
    }

    setupThree() {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x07070b);
        this.scene.fog = new THREE.FogExp2(0x0a0c16, 0.015);

        // Camera
        this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 500);
        this.camera.position.set(0, 3, 14);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas: document.getElementById('three-canvas'),
            antialias: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.0;
    }

    selectCharacter(type) {
        this.characterType = type;
        if (this.charManager && this.charManager.playerMesh) {
            this.scene.remove(this.charManager.playerMesh);
            this.charManager.createPlayerModel(type);
        }
    }

    startGame() {
        this.isGameRunning = true;
        document.getElementById('start-screen').style.display = 'none';
        document.getElementById('hud-overlay').classList.add('visible');

        window.tvdAudio.init();
        window.tvdAudio.resume();

        // Lock pointer on first user click
        this.requestPointerLock();
        this.animate();
    }

    setupEvents() {
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // Mouse look with pointer lock
        document.addEventListener('pointerlockchange', () => {
            this.isPointerLocked = (document.pointerLockElement === document.body || document.pointerLockElement === this.renderer.domElement);
        });

        document.addEventListener('mousemove', (e) => {
            if (!this.isPointerLocked || !this.isGameRunning) return;
            const sens = 0.0022;
            this.playerYaw -= e.movementX * sens;
            this.playerPitch -= e.movementY * sens;
            this.playerPitch = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, this.playerPitch));
        });

        // Click to Lock or Attack
        document.addEventListener('mousedown', (e) => {
            if (!this.isGameRunning) return;
            if (!this.isPointerLocked) {
                this.requestPointerLock();
                return;
            }
            if (e.button === 0) {
                this.performAttack();
            } else if (e.button === 2) {
                this.triggerVampireDash();
            }
        });

        // Prevent context menu on right click
        document.addEventListener('contextmenu', e => e.preventDefault());

        // Keyboard
        window.addEventListener('keydown', (e) => {
            if (!this.isGameRunning) return;
            this.keys[e.code] = true;

            if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
                this.triggerVampireDash();
            }
            if (e.code === 'KeyV') {
                this.toggleVampireVision();
            }
            if (e.code === 'KeyE') {
                this.interactNearby();
            }
            if (e.code === 'KeyC') {
                this.toggleCameraView();
            }
            if (e.code === 'Space') {
                this.triggerSuperJump();
            }
            if (e.code === 'KeyM') {
                window.tvdAudio.toggleMute();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        // UI button clicks for mobile/accessibility
        this.setupUIButtons();
    }

    setupUIButtons() {
        const bindBtn = (id, fn) => {
            const el = document.getElementById(id);
            if (el) el.addEventListener('click', (e) => {
                e.stopPropagation();
                fn();
            });
        };

        bindBtn('slot-dash', () => this.triggerVampireDash());
        bindBtn('slot-vision', () => this.toggleVampireVision());
        bindBtn('slot-interact', () => this.interactNearby());
        bindBtn('slot-attack', () => this.performAttack());
        bindBtn('slot-jump', () => this.triggerSuperJump());
        bindBtn('slot-cam', () => this.toggleCameraView());
    }

    requestPointerLock() {
        const el = document.body;
        if (el.requestPointerLock) {
            el.requestPointerLock();
        }
    }

    // VAMPIRE ABILITIES
    triggerVampireDash() {
        if (this.dashCooldownTimer > 0) return;
        const cfg = this.stats[this.characterType];
        this.dashCooldownTimer = cfg.dashCooldown;

        // Dash forward in yaw direction
        const dashDistance = 18;
        const forward = new THREE.Vector3(-Math.sin(this.playerYaw), 0, -Math.cos(this.playerYaw));

        // Spawn ghost trails along dash vector
        for (let i = 0; i < 4; i++) {
            const trailPos = this.playerPos.clone().addScaledVector(forward, (i + 1) * 3);
            setTimeout(() => {
                this.charManager.spawnGhostTrail(trailPos, new THREE.Euler(0, this.playerYaw + Math.PI, 0));
            }, i * 35);
        }

        // Target position with collision check
        const targetPos = this.playerPos.clone().addScaledVector(forward, dashDistance);
        if (!this.world.checkCollision(targetPos, 1.0)) {
            this.playerPos.copy(targetPos);
        } else {
            // Partial dash if hitting a wall
            this.playerPos.addScaledVector(forward, dashDistance * 0.45);
        }

        // Effects
        window.tvdAudio.playVampireDash();
        this.triggerSpeedLines();

        // Quest 1 progress check
        if (this.questAct === 1 && !this.questData[1].dashTested) {
            this.questData[1].dashTested = true;
            this.checkQuestProgress(1);
        }
    }

    triggerSpeedLines() {
        const el = document.getElementById('speed-lines');
        if (el) {
            el.style.opacity = '1';
            setTimeout(() => { el.style.opacity = '0'; }, 220);
        }
    }

    toggleVampireVision() {
        this.isVampireVisionActive = !this.isVampireVisionActive;
        const overlay = document.getElementById('vampire-vision-overlay');
        const slot = document.getElementById('slot-vision');

        if (this.isVampireVisionActive) {
            overlay.classList.add('active');
            if (slot) slot.classList.add('active');
            window.tvdAudio.startHeartbeat(115);
        } else {
            overlay.classList.remove('active');
            if (slot) slot.classList.remove('active');
            if (this.blood > 25) {
                window.tvdAudio.stopHeartbeat();
            }
        }

        // Quest 1 progress check
        if (this.questAct === 1 && !this.questData[1].visionTested) {
            this.questData[1].visionTested = true;
            this.checkQuestProgress(1);
        }
    }

    triggerSuperJump() {
        if (!this.isGrounded) return;
        this.playerVelocity.y = 16.5; // High supernatural vampire jump
        this.isGrounded = false;
        window.tvdAudio.playVampireDash();
    }

    toggleCameraView() {
        this.isFirstPerson = !this.isFirstPerson;
        if (this.charManager && this.charManager.playerMesh) {
            this.charManager.playerMesh.visible = !this.isFirstPerson;
        }
    }

    performAttack() {
        if (this.isAttacking) return;
        this.isAttacking = true;
        this.attackTimer = 0.35;

        window.tvdAudio.playAttackSound();

        // Check if any hunter is in melee range
        const cfg = this.stats[this.characterType];
        const attackRange = 3.6;

        this.charManager.hunters.forEach(hunter => {
            if (hunter.isDead) return;
            const dist = hunter.mesh.position.distanceTo(this.playerPos);
            if (dist < attackRange) {
                this.charManager.damageHunter(hunter, cfg.attackPower);
                this.triggerCrosshairHit();
            }
        });
    }

    triggerCrosshairHit() {
        const ch = document.getElementById('crosshair');
        if (ch) {
            ch.classList.add('target-hostile');
            setTimeout(() => ch.classList.remove('target-hostile'), 200);
        }
    }

    interactNearby() {
        let interacted = false;

        this.world.interactiveObjects.forEach(obj => {
            if (obj.consumed) return;
            const dist = obj.position.distanceTo(this.playerPos);

            if (dist <= obj.radius) {
                if (obj.type === 'blood_bag') {
                    obj.consumed = true;
                    this.scene.remove(obj.mesh);
                    this.blood = Math.min(100, this.blood + 40);
                    this.health = Math.min(100, this.health + 25);
                    window.tvdAudio.playFeedSound();
                    interacted = true;

                    // Quest 2 check
                    if (this.questAct === 2) {
                        this.questData[2].progress++;
                        this.checkQuestProgress(2);
                    }
                } else if (obj.type === 'moonstone') {
                    obj.consumed = true;
                    this.scene.remove(obj.mesh);
                    window.tvdAudio.playQuestComplete();
                    interacted = true;

                    // Quest 4 check
                    if (this.questAct === 4) {
                        this.questData[4].progress = 1;
                        this.checkQuestProgress(4);
                    }
                } else if (obj.type === 'bell') {
                    window.tvdAudio.playClockTowerBell();
                    interacted = true;

                    // Quest 5 check
                    if (this.questAct === 5) {
                        this.questData[5].progress = 1;
                        this.checkQuestProgress(5);
                    }
                } else if (obj.type === 'tower_leap') {
                    // Supernatural Vampire Leap to the top Belfry of the Clock Tower
                    this.playerPos.set(0, 35.2, 0);
                    this.playerVelocity.set(0, 0, 0);
                    window.tvdAudio.playVampireDash();
                    this.triggerSpeedLines();
                    interacted = true;
                }
            }
        });

        if (interacted) {
            this.updateHUD();
        }
    }

    // HUNTER COMBAT & DAMAGE
    onPlayerAttackedByHunter(hunter) {
        this.health = Math.max(0, this.health - 18);
        this.triggerDamageFlash();
        window.tvdAudio.playStakeImpact();

        if (this.health <= 0) {
            this.handlePlayerDeath();
        }
        this.updateHUD();
    }

    triggerDamageFlash() {
        const el = document.getElementById('damage-flash');
        if (el) {
            el.style.opacity = '1';
            setTimeout(() => { el.style.opacity = '0'; }, 250);
        }
    }

    onHunterDefeated(hunter) {
        if (this.questAct === 3) {
            this.questData[3].progress++;
            this.checkQuestProgress(3);
        }
    }

    handlePlayerDeath() {
        alert('Você foi estacado pelo Conselho de Mystic Falls! Renascendo...');
        this.health = 100;
        this.blood = 100;
        this.playerPos.set(0, 0, 8);
        this.updateHUD();
    }

    // QUEST SYSTEM
    checkQuestProgress(act) {
        const q = this.questData[act];
        if (!q) return;

        if (act === 1) {
            let count = 0;
            if (q.dashTested) count++;
            if (q.visionTested) count++;
            q.progress = count;
            if (count >= 2) this.advanceQuest(act);
        } else if (q.progress >= q.max) {
            this.advanceQuest(act);
        }

        this.updateHUD();
    }

    advanceQuest(act) {
        this.questData[act].completed = true;
        window.tvdAudio.playQuestComplete();

        if (act < 5) {
            this.questAct = act + 1;
        } else {
            // VICTORY!
            setTimeout(() => {
                alert('PARABÉNS! Você dominou Mystic Falls e restaurou o poder dos vampiros na cidade!');
            }, 600);
        }
    }

    // GAME LOOP
    animate() {
        requestAnimationFrame(() => this.animate());

        const delta = Math.min(this.clock.getDelta(), 0.1);
        const time = this.clock.getElapsedTime();

        if (this.isGameRunning) {
            this.updatePlayerMovement(delta);
            this.updateCamera();
            this.updateCooldowns(delta);
            this.updateBloodThirst(delta);
            this.charManager.animatePlayer(this.playerVelocity, this.isGrounded, this.isAttacking, time);
            this.charManager.updateGhostTrails();
            this.charManager.updateHunters(this.playerPos, delta);
            this.checkInteractions();
            this.updateCompass();
            this.renderMinimap();
        }

        this.renderer.render(this.scene, this.camera);
    }

    updatePlayerMovement(delta) {
        const cfg = this.stats[this.characterType];
        const moveSpeed = cfg.speed;

        // Calculate input movement direction relative to camera yaw
        const moveDir = new THREE.Vector3();
        if (this.keys['KeyW']) moveDir.z -= 1;
        if (this.keys['KeyS']) moveDir.z += 1;
        if (this.keys['KeyA']) moveDir.x -= 1;
        if (this.keys['KeyD']) moveDir.x += 1;

        if (moveDir.lengthSq() > 0) {
            moveDir.normalize();
            moveDir.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.playerYaw);

            const nextX = this.playerPos.x + moveDir.x * moveSpeed * delta;
            const nextZ = this.playerPos.z + moveDir.z * moveSpeed * delta;

            // Check collision with buildings
            if (!this.world.checkCollision(new THREE.Vector3(nextX, this.playerPos.y, this.playerPos.z))) {
                this.playerPos.x = nextX;
            }
            if (!this.world.checkCollision(new THREE.Vector3(this.playerPos.x, this.playerPos.y, nextZ))) {
                this.playerPos.z = nextZ;
            }

            this.playerVelocity.x = moveDir.x * moveSpeed;
            this.playerVelocity.z = moveDir.z * moveSpeed;
        } else {
            this.playerVelocity.x *= 0.8;
            this.playerVelocity.z *= 0.8;
        }

        // Gravity & Vertical physics
        const gravity = -38;
        this.playerVelocity.y += gravity * delta;
        this.playerPos.y += this.playerVelocity.y * delta;

        // Dynamic floor & platform collision (ground, roofs, Belfry balcony)
        const currentFloor = this.world.getFloorHeight(this.playerPos.x, this.playerPos.z, this.playerPos.y);
        if (this.playerPos.y <= currentFloor) {
            this.playerPos.y = currentFloor;
            this.playerVelocity.y = 0;
            this.isGrounded = true;
        }

        // Sync player 3D mesh - facing forward (away from camera)
        if (this.charManager.playerMesh) {
            this.charManager.playerMesh.position.copy(this.playerPos);
            this.charManager.playerMesh.rotation.y = this.playerYaw + Math.PI;
        }
    }

    updateCamera() {
        if (this.isFirstPerson) {
            // First Person: Camera placed at vampire eyes
            this.camera.position.set(this.playerPos.x, this.playerPos.y + 2.15, this.playerPos.z);
            this.camera.rotation.set(this.playerPitch, this.playerYaw, 0, 'YXZ');
        } else {
            // 3rd Person: Behind the character over right shoulder
            const dist = 5.2;
            const height = 2.2;
            const shoulderOffset = 0.55; // Slightly to right shoulder for AAA third-person feel

            // Camera placed behind player
            const backX = Math.sin(this.playerYaw) * dist * Math.cos(this.playerPitch);
            const backZ = Math.cos(this.playerYaw) * dist * Math.cos(this.playerPitch);
            const backY = height - Math.sin(this.playerPitch) * dist;

            // Offset to the right
            const rightX = Math.cos(this.playerYaw) * shoulderOffset;
            const rightZ = -Math.sin(this.playerYaw) * shoulderOffset;

            const camTarget = new THREE.Vector3(
                this.playerPos.x + backX + rightX,
                this.playerPos.y + backY,
                this.playerPos.z + backZ + rightZ
            );

            this.camera.position.lerp(camTarget, 0.4);

            // Look ahead at reticle target
            const lookDist = 18;
            const forwardX = -Math.sin(this.playerYaw) * lookDist;
            const forwardZ = -Math.cos(this.playerYaw) * lookDist;
            const forwardY = Math.sin(this.playerPitch) * lookDist;

            const lookTarget = new THREE.Vector3(
                this.playerPos.x + forwardX * 0.35 + rightX * 0.4,
                this.playerPos.y + 1.8 + forwardY * 0.35,
                this.playerPos.z + forwardZ * 0.35 + rightZ * 0.4
            );

            this.camera.lookAt(lookTarget);
        }
    }

    updateCooldowns(delta) {
        if (this.dashCooldownTimer > 0) {
            this.dashCooldownTimer = Math.max(0, this.dashCooldownTimer - delta);
            const ratio = this.dashCooldownTimer / this.stats[this.characterType].dashCooldown;
            const overlay = document.getElementById('dash-cd-overlay');
            if (overlay) overlay.style.height = `${ratio * 100}%`;
        }

        if (this.attackTimer > 0) {
            this.attackTimer -= delta;
            if (this.attackTimer <= 0) this.isAttacking = false;
        }
    }

    updateBloodThirst(delta) {
        // Slow thirst decay: -1 blood every 4 seconds
        this.blood = Math.max(0, this.blood - delta * 0.25);
        if (this.blood <= 20 && !this.isVampireVisionActive) {
            window.tvdAudio.startHeartbeat(75);
        }
        this.updateHUD();
    }

    checkInteractions() {
        let found = null;
        for (const obj of this.world.interactiveObjects) {
            if (obj.consumed) continue;
            const dist = obj.position.distanceTo(this.playerPos);
            if (dist <= obj.radius) {
                found = obj;
                break;
            }
        }

        const promptEl = document.getElementById('interact-prompt');
        if (found) {
            promptEl.textContent = found.prompt;
            promptEl.style.display = 'block';
        } else {
            promptEl.style.display = 'none';
        }
    }

    updateHUD() {
        // Health Bar
        const healthFill = document.getElementById('health-bar-fill');
        const healthVal = document.getElementById('health-val');
        if (healthFill) healthFill.style.width = `${this.health}%`;
        if (healthVal) healthVal.textContent = `${Math.round(this.health)}%`;

        // Blood Bar
        const bloodFill = document.getElementById('blood-bar-fill');
        const bloodVal = document.getElementById('blood-val');
        if (bloodFill) bloodFill.style.width = `${this.blood}%`;
        if (bloodVal) bloodVal.textContent = `${Math.round(this.blood)}%`;

        // Quest Card
        const q = this.questData[this.questAct];
        if (q) {
            document.getElementById('quest-act-label').textContent = `ATO ${this.questAct}`;
            document.getElementById('quest-title').textContent = q.title;
            document.getElementById('quest-desc').textContent = q.desc;
            document.getElementById('quest-progress').textContent = `${q.progress} / ${q.max}`;
        }
    }

    updateCompass() {
        const tape = document.getElementById('compass-tape');
        if (!tape) return;

        // Degrees from yaw
        let deg = Math.round(((-this.playerYaw * 180) / Math.PI) % 360);
        if (deg < 0) deg += 360;

        const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
        const dirIdx = Math.round(deg / 45) % 8;
        tape.textContent = `${dirs[dirIdx]} • ${deg}°`;
    }

    renderMinimap() {
        if (!this.minimapCtx) return;
        const ctx = this.minimapCtx;
        const w = this.minimapCanvas.width;
        const h = this.minimapCanvas.height;
        const cx = w / 2;
        const cy = h / 2;
        const scale = 0.85; // Map scale

        ctx.clearRect(0, 0, w, h);

        // Dark Radar Background
        ctx.fillStyle = '#0a0a10';
        ctx.fillRect(0, 0, w, h);

        // Circular range rings
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, 30, 0, Math.PI * 2);
        ctx.arc(cx, cy, 55, 0, Math.PI * 2);
        ctx.stroke();

        // Draw Interactive Objects (Blood bags, Moonstone)
        this.world.interactiveObjects.forEach(obj => {
            if (obj.consumed) return;
            const rx = (obj.position.x - this.playerPos.x) * scale;
            const rz = (obj.position.z - this.playerPos.z) * scale;
            if (Math.hypot(rx, rz) < 60) {
                ctx.fillStyle = obj.type === 'blood_bag' ? '#ef4444' : '#06b6d4';
                ctx.beginPath();
                ctx.arc(cx + rx, cy + rz, 3.5, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        // Draw Hunters
        this.charManager.hunters.forEach(h => {
            if (h.isDead) return;
            const rx = (h.mesh.position.x - this.playerPos.x) * scale;
            const rz = (h.mesh.position.z - this.playerPos.z) * scale;
            if (Math.hypot(rx, rz) < 60) {
                ctx.fillStyle = '#f59e0b';
                ctx.beginPath();
                ctx.arc(cx + rx, cy + rz, 4, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        // Draw Player Arrow in Center
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-this.playerYaw);
        ctx.fillStyle = '#e50914';
        ctx.beginPath();
        ctx.moveTo(0, -7);
        ctx.lineTo(5, 5);
        ctx.lineTo(-5, 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
}

window.TVDGameEngine = TVDGameEngine;
