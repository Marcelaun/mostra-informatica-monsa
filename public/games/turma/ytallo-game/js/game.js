/**
 * Master Game Controller & Interaction Engine
 * Rancho Esperança - Jogo de Cavalo 3D
 */

class HorseGame {
    constructor() {
        this.container = document.getElementById('canvas-container');
        this.mode = 'care'; // 'care' ou 'riding'
        this.cameraView = 0; // 0: 3ª pessoa atrás, 1: 1ª pessoa cavaleiro, 2: cinematográfica lateral

        // Atributos de cuidado e bem-estar do cavalo
        this.stats = {
            hunger: 70,       // Fome / Nutrição (0 - 100)
            cleanliness: 45,  // Higiene (0 - 100)
            energy: 85,       // Energia / Fôlego (0 - 100)
            affection: 60,    // Afeição / Confiança (0 - 100)
            name: "Estrela do Pampa",
            score: 0,
            jumpsCleared: 0,
            itemsCollected: 0
        };

        // Estado de montaria e física
        this.riding = {
            speed: 0,
            targetSpeed: 0,
            maxSpeed: 14.0, // metros/segundo (~50 km/h no galope máximo)
            rotation: 0,
            turnSpeed: 1.8,
            gait: 'idle', // 'idle', 'walk', 'trot', 'gallop'
            isJumping: false,
            jumpTime: 0,
            jumpDuration: 0.85,
            jumpHeight: 1.6,
            velocity: new THREE.Vector3(),
            isSprinting: false
        };

        // Ferramenta de cuidado ativa
        this.activeTool = 'brush'; // 'brush', 'sponge', 'carrot', 'apple', 'water', 'pet'

        // Controles de teclado
        this.keys = {
            forward: false,
            backward: false,
            left: false,
            right: false,
            jump: false,
            sprint: false
        };

        // Partículas 3D (corações, bolhas, brilhos, poeira)
        this.particles = [];

        // Áudio timer para passos do cavalo
        this.hoofTimer = 0;

        this.initThree();
        this.initWorld();
        this.initHorseAndRider();
        this.initControls();
        this.initCareInteractions();
        this.initUI();

        // Iniciar loop de renderização
        this.clock = new THREE.Clock();
        this.animate = this.animate.bind(this);
        requestAnimationFrame(this.animate);

        // Mensagem de boas-vindas
        this.showNotification("Bem-vindo ao Rancho Esperança! Cuide do seu cavalo ou clique em 'Montar' para cavalgar livremente.", "info", 6000);
    }

    initThree() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xa0d8ef);
        this.scene.fog = new THREE.FogExp2(0xa0d8ef, 0.0075);

        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(3.5, 2.5, 4.5);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.05;
        this.container.appendChild(this.renderer.domElement);

        // OrbitControls para modo de cuidado (inspeção 360 do cavalo)
        this.orbitControls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.orbitControls.enableDamping = true;
        this.orbitControls.dampingFactor = 0.06;
        this.orbitControls.minDistance = 2.0;
        this.orbitControls.maxDistance = 18.0;
        this.orbitControls.maxPolarAngle = Math.PI / 2 - 0.05;
        this.orbitControls.target.set(0, 1.4, 0);

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    initWorld() {
        this.world = new RanchWorld(this.scene);
    }

    initHorseAndRider() {
        this.horse = new HorseModel();
        this.scene.add(this.horse.group);
        this.horse.group.position.set(0, 0, 8); // No centro do paddock

        this.rider = new RiderModel();
        // Inicialmente em modo cuidado, cavaleiro fica desmontado
        this.rider.setMounted(false);

        // Atualizar sujeira inicial
        this.horse.setDirtLevel(1 - (this.stats.cleanliness / 100));
    }

    initControls() {
        // Teclado
        window.addEventListener('keydown', (e) => {
            if (e.repeat) return;
            const code = e.code;
            if (code === 'KeyW' || code === 'ArrowUp') this.keys.forward = true;
            if (code === 'KeyS' || code === 'ArrowDown') this.keys.backward = true;
            if (code === 'KeyA' || code === 'ArrowLeft') this.keys.left = true;
            if (code === 'KeyD' || code === 'ArrowRight') this.keys.right = true;
            if (code === 'Space') {
                this.keys.jump = true;
                if (this.mode === 'riding') this.triggerJump();
            }
            if (code === 'ShiftLeft' || code === 'ShiftRight') this.keys.sprint = true;
            if (code === 'KeyE') this.toggleMount();
            if (code === 'KeyC') this.cycleCamera();
            if (code === 'KeyH') this.horseNeigh();
            if (code === 'KeyM') this.toggleMute();
        });

        window.addEventListener('keyup', (e) => {
            const code = e.code;
            if (code === 'KeyW' || code === 'ArrowUp') this.keys.forward = false;
            if (code === 'KeyS' || code === 'ArrowDown') this.keys.backward = false;
            if (code === 'KeyA' || code === 'ArrowLeft') this.keys.left = false;
            if (code === 'KeyD' || code === 'ArrowRight') this.keys.right = false;
            if (code === 'Space') this.keys.jump = false;
            if (code === 'ShiftLeft' || code === 'ShiftRight') this.keys.sprint = false;
        });

        // Primeiro clique do usuário ativa o áudio
        const unlockAudio = () => {
            window.audioEngine.resume();
            window.removeEventListener('click', unlockAudio);
            window.removeEventListener('keydown', unlockAudio);
        };
        window.addEventListener('click', unlockAudio);
        window.addEventListener('keydown', unlockAudio);
    }

    initCareInteractions() {
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.isPointerDown = false;
        this.isInteractingWithHorse = false;
        this.lastCareActionTime = 0;

        const onPointerMove = (e) => {
            this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

            if (this.mode === 'care' && this.isPointerDown && this.isInteractingWithHorse) {
                const now = performance.now();
                if (now - this.lastCareActionTime > 80) { // 80ms throttle para arrasto suave
                    this.lastCareActionTime = now;
                    this.performCareAction(e.clientX, e.clientY);
                }
            }
        };

        const onPointerDown = (e) => {
            this.isPointerDown = true;
            this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

            if (this.mode === 'care') {
                this.raycaster.setFromCamera(this.mouse, this.camera);
                const intersects = this.raycaster.intersectObjects(this.horse.group.children, true);
                if (intersects.length > 0) {
                    this.isInteractingWithHorse = true;
                    this.orbitControls.enabled = false; // Desativa órbita para escovar sem mover a tela
                    this.performCareAction(e.clientX, e.clientY);
                } else {
                    this.isInteractingWithHorse = false;
                    this.orbitControls.enabled = true;
                }
            }
        };

        const onPointerUp = () => {
            this.isPointerDown = false;
            this.isInteractingWithHorse = false;
            if (this.mode === 'care') {
                this.orbitControls.enabled = true;
            }
        };

        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointerup', onPointerUp);
    }

    performCareAction(clientX, clientY) {
        // Só interage se não clicou na UI
        const target = document.elementFromPoint(clientX, clientY);
        if (target && target.closest('.hud-panel, .modal, .btn, .care-dock, .top-nav, .interactive')) return;

        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.horse.group.children, true);

        if (intersects.length > 0) {
            const hit = intersects[0];
            const hitPoint = hit.point;

            if (this.activeTool === 'brush') {
                // Escovar cavalo
                const cleaned = this.horse.cleanSpotNear(hitPoint, 0.6);
                window.audioEngine.playBrush();
                this.spawnParticles(hitPoint, 'sparkle', 4);

                this.stats.cleanliness = Math.min(100, this.stats.cleanliness + (cleaned ? 12 : 2));
                this.stats.affection = Math.min(100, this.stats.affection + 0.4);
                this.updateUI();

                if (this.stats.cleanliness >= 100) {
                    this.showNotification("Seu cavalo está brilhando de tão limpo! ✨", "success");
                }
            } else if (this.activeTool === 'sponge') {
                // Banho e sabão
                window.audioEngine.playWater();
                this.spawnParticles(hitPoint, 'bubble', 6);
                this.stats.cleanliness = Math.min(100, this.stats.cleanliness + 8);
                this.horse.setDirtLevel(1 - (this.stats.cleanliness / 100));
                this.updateUI();
            } else if (this.activeTool === 'carrot') {
                // Alimentar com cenoura
                window.audioEngine.playEat();
                this.spawnParticles(hitPoint, 'heart', 3);
                this.stats.hunger = Math.min(100, this.stats.hunger + 15);
                this.stats.energy = Math.min(100, this.stats.energy + 10);
                this.stats.affection = Math.min(100, this.stats.affection + 5);
                this.showNotification(`${this.stats.name} adorou a cenoura crocante! 🥕`, "success");
                this.updateUI();
            } else if (this.activeTool === 'apple') {
                // Alimentar com maçã
                window.audioEngine.playEat();
                window.audioEngine.playChime('heart');
                this.spawnParticles(hitPoint, 'heart', 6);
                this.stats.hunger = Math.min(100, this.stats.hunger + 20);
                this.stats.affection = Math.min(100, this.stats.affection + 8);
                this.showNotification(`Maçã deliciosa! O vínculo com ${this.stats.name} aumentou! 🍎`, "success");
                this.updateUI();
            } else if (this.activeTool === 'water') {
                // Dar água fresca
                window.audioEngine.playWater();
                this.spawnParticles(hitPoint, 'bubble', 5);
                this.stats.energy = Math.min(100, this.stats.energy + 25);
                this.showNotification(`Água fresca restaurou a energia de ${this.stats.name}! 💧`, "info");
                this.updateUI();
            } else if (this.activeTool === 'pet') {
                // Acariciar
                window.audioEngine.playSnort();
                window.audioEngine.playChime('heart');
                this.spawnParticles(hitPoint, 'heart', 5);
                this.stats.affection = Math.min(100, this.stats.affection + 3);
                this.updateUI();
            }
        }
    }

    spawnParticles(position, type = 'heart', count = 4) {
        for (let i = 0; i < count; i++) {
            let mesh;
            if (type === 'heart') {
                const shape = new THREE.Shape();
                const x = 0, y = 0;
                shape.moveTo(x + 0.1, y + 0.1);
                shape.bezierCurveTo(x + 0.1, y + 0.14, x + 0.08, y + 0.2, x, y + 0.2);
                shape.bezierCurveTo(x - 0.12, y + 0.2, x - 0.12, y + 0.1, x - 0.12, y + 0.1);
                shape.bezierCurveTo(x - 0.12, y + 0.02, x - 0.06, y - 0.08, x, y - 0.15);
                shape.bezierCurveTo(x + 0.06, y - 0.08, x + 0.12, y + 0.02, x + 0.12, y + 0.1);
                shape.bezierCurveTo(x + 0.12, y + 0.1, x + 0.12, y + 0.2, x, y + 0.2);

                const geo = new THREE.ShapeGeometry(shape);
                const mat = new THREE.MeshBasicMaterial({ color: 0xff3366, side: THREE.DoubleSide });
                mesh = new THREE.Mesh(geo, mat);
                mesh.scale.setScalar(0.7 + Math.random() * 0.5);
            } else if (type === 'bubble') {
                const geo = new THREE.SphereGeometry(0.08 + Math.random() * 0.06, 8, 8);
                const mat = new THREE.MeshStandardMaterial({
                    color: 0x90e0ef,
                    roughness: 0.1,
                    metalness: 0.9,
                    transparent: true,
                    opacity: 0.7
                });
                mesh = new THREE.Mesh(geo, mat);
            } else if (type === 'dust') {
                const geo = new THREE.DodecahedronGeometry(0.12 + Math.random() * 0.1, 0);
                const mat = new THREE.MeshBasicMaterial({
                    color: 0xc8b293,
                    transparent: true,
                    opacity: 0.5
                });
                mesh = new THREE.Mesh(geo, mat);
            } else {
                // Sparkle
                const geo = new THREE.OctahedronGeometry(0.08, 0);
                const mat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
                mesh = new THREE.Mesh(geo, mat);
            }

            mesh.position.copy(position).add(new THREE.Vector3(
                (Math.random() - 0.5) * 0.4,
                Math.random() * 0.3,
                (Math.random() - 0.5) * 0.4
            ));

            this.scene.add(mesh);
            this.particles.push({
                mesh: mesh,
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.8,
                    0.8 + Math.random() * 1.2,
                    (Math.random() - 0.5) * 0.8
                ),
                life: 1.0,
                decay: 0.8 + Math.random() * 0.6
            });
        }
    }

    updateParticles(delta) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.life -= delta * p.decay;
            p.mesh.position.addScaledVector(p.velocity, delta);
            p.mesh.rotation.y += delta * 2;
            p.mesh.scale.multiplyScalar(0.97);

            if (p.life <= 0) {
                this.scene.remove(p.mesh);
                this.particles.splice(i, 1);
            }
        }
    }

    toggleMount() {
        window.audioEngine.resume();
        if (this.mode === 'care') {
            // Montar no cavalo
            this.mode = 'riding';
            this.rider.setMounted(true, this.horse.bones.saddleGroup);
            this.orbitControls.enabled = false;
            document.body.classList.add('mode-riding');
            document.body.classList.remove('mode-care');
            window.audioEngine.playWhinny();
            this.showNotification("Você montou no cavalo! Use W/S para acelerar e A/D para virar.", "success");
        } else {
            // Desmontar
            this.mode = 'care';
            this.rider.setMounted(false);
            this.orbitControls.enabled = true;
            this.riding.speed = 0;
            this.riding.targetSpeed = 0;
            this.riding.gait = 'idle';
            document.body.classList.add('mode-care');
            document.body.classList.remove('mode-riding');
            this.showNotification("Você desmontou. Modo de Cuidado ativado.", "info");
        }
        this.updateUI();
    }

    cycleCamera() {
        this.cameraView = (this.cameraView + 1) % 3;
        const names = ["3ª Pessoa (Padrão)", "1ª Pessoa (Olhos do Cavaleiro)", "Cinematográfica Lateral"];
        this.showNotification(`Câmera: ${names[this.cameraView]}`, "info", 1500);
    }

    horseNeigh() {
        window.audioEngine.playWhinny();
        this.spawnParticles(this.horse.group.position.clone().add(new THREE.Vector3(0, 2, 1)), 'sparkle', 8);
    }

    toggleMute() {
        const isMuted = window.audioEngine.toggleMute();
        const icon = document.getElementById('mute-icon');
        if (icon) icon.textContent = isMuted ? '🔇' : '🔊';
        this.showNotification(isMuted ? "Áudio Silenciado" : "Áudio Ativado", "info", 1500);
    }

    triggerJump() {
        if (this.riding.isJumping) return;
        this.riding.isJumping = true;
        this.riding.jumpTime = 0;
        window.audioEngine.playJump();

        // Verificar se saltou sobre algum obstáculo
        this.checkObstacleJump();
    }

    checkObstacleJump() {
        const horsePos = this.horse.group.position;
        const obstacles = this.world.obstacles;

        for (let obs of obstacles) {
            const dist = horsePos.distanceTo(obs.position);
            if (dist < obs.radius + 1.5 && !obs.cleared) {
                // Salto bem-sucedido!
                obs.cleared = true;
                this.stats.score += 100;
                this.stats.jumpsCleared++;
                this.stats.affection = Math.min(100, this.stats.affection + 4);
                window.audioEngine.playChime('heart');
                this.spawnParticles(obs.position, 'heart', 8);
                this.showNotification(`Salto Perfeito no Obstáculo #${obs.index}! +100 Pontos! 🏆`, "success", 3000);
                this.updateUI();
                break;
            }
        }
    }

    checkCollisionsAndPickups() {
        const horsePos = this.horse.group.position;

        // 1. Verificar coleta de maçãs e cenouras
        this.world.collectibles.forEach(c => {
            if (!c.collected && horsePos.distanceTo(c.position) < 2.5) {
                c.collected = true;
                this.scene.remove(c.group);
                this.stats.itemsCollected++;
                this.stats.score += 50;

                if (c.type === 'goldenApple') {
                    this.stats.affection = Math.min(100, this.stats.affection + 15);
                    this.stats.energy = 100;
                    this.showNotification(`Você encontrou uma ${c.title}! Energia Máxima! ⭐`, "success", 3500);
                } else if (c.type === 'carrot') {
                    this.stats.hunger = Math.min(100, this.stats.hunger + 20);
                    this.showNotification(`Você coletou: ${c.title}! +50pts 🥕`, "info", 2500);
                } else {
                    this.stats.hunger = Math.min(100, this.stats.hunger + 15);
                    this.showNotification(`Você coletou: ${c.title}! +50pts 🍎`, "info", 2500);
                }

                window.audioEngine.playChime('collect');
                this.spawnParticles(c.position, 'sparkle', 12);
                this.updateUI();
            }
        });

        // 2. Colisão com obstáculos se não estiver saltando
        if (!this.riding.isJumping) {
            this.world.obstacles.forEach(obs => {
                if (!obs.knockedDown && horsePos.distanceTo(obs.position) < 2.2) {
                    // Esbarrou na cerca do obstáculo!
                    obs.knockedDown = true;
                    if (obs.barMesh) {
                        obs.barMesh.position.y = 0.2;
                        obs.barMesh.rotation.z = 0.3;
                    }
                    window.audioEngine.playKnockdown();
                    this.riding.speed *= 0.3; // reduz velocidade
                    this.stats.score = Math.max(0, this.stats.score - 20);
                    this.showNotification(`Derrubou a vara do Obstáculo #${obs.index}! -20pts ⚠️`, "warning", 2500);
                    this.updateUI();
                }
            });
        }
    }

    updateRidingPhysics(delta) {
        const r = this.riding;

        // Controle de aceleração
        if (this.keys.forward) {
            const topSpeed = this.keys.sprint && this.stats.energy > 10 ? r.maxSpeed : r.maxSpeed * 0.65;
            r.targetSpeed = THREE.MathUtils.lerp(r.targetSpeed, topSpeed, delta * 2.0);
        } else if (this.keys.backward) {
            r.targetSpeed = THREE.MathUtils.lerp(r.targetSpeed, -2.5, delta * 3.0); // Recuar
        } else {
            r.targetSpeed = THREE.MathUtils.lerp(r.targetSpeed, 0, delta * 2.5); // Desaceleração natural
        }

        r.speed = THREE.MathUtils.lerp(r.speed, r.targetSpeed, delta * 4.0);

        // Curvas e esterçamento com inclinação (banking)
        if (Math.abs(r.speed) > 0.1) {
            const turnFactor = r.speed > 0 ? 1 : -1;
            if (this.keys.left) {
                r.rotation += r.turnSpeed * delta * turnFactor;
                this.horse.bones.torso.rotation.z = THREE.MathUtils.lerp(this.horse.bones.torso.rotation.z, -0.15, delta * 4);
            } else if (this.keys.right) {
                r.rotation -= r.turnSpeed * delta * turnFactor;
                this.horse.bones.torso.rotation.z = THREE.MathUtils.lerp(this.horse.bones.torso.rotation.z, 0.15, delta * 4);
            } else {
                this.horse.bones.torso.rotation.z = THREE.MathUtils.lerp(this.horse.bones.torso.rotation.z, 0, delta * 5);
            }
        }

        // Definir marcha (gait)
        const absSpd = Math.abs(r.speed);
        if (absSpd < 0.2) {
            r.gait = 'idle';
        } else if (absSpd < 3.2) {
            r.gait = 'walk';
        } else if (absSpd < 7.5) {
            r.gait = 'trot';
        } else {
            r.gait = 'gallop';
        }

        // Fôlego / Estamina gasta ao galopar e correr
        if (r.gait === 'gallop' && this.keys.sprint) {
            this.stats.energy = Math.max(0, this.stats.energy - delta * 4.5);
            if (this.stats.energy <= 0) {
                this.keys.sprint = false;
                this.showNotification("O cavalo está exausto! Reduza o galope para descansar.", "warning");
            }
        } else if (r.gait === 'idle') {
            this.stats.energy = Math.min(100, this.stats.energy + delta * 3.0);
        }

        // Consumo de fome ao longo do tempo
        this.stats.hunger = Math.max(0, this.stats.hunger - delta * 0.25);

        // Sujeira gradual ao cavalgar
        if (absSpd > 1.0) {
            this.stats.cleanliness = Math.max(0, this.stats.cleanliness - delta * 0.35);
            this.horse.setDirtLevel(1 - (this.stats.cleanliness / 100));
        }

        // Deslocamento do cavalo no mundo
        const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), r.rotation);
        this.horse.group.position.addScaledVector(forward, r.speed * delta);
        this.horse.group.rotation.y = r.rotation;

        // Tratar salto
        let jumpY = 0;
        let jumpPhase = 0;
        if (r.isJumping) {
            r.jumpTime += delta;
            jumpPhase = r.jumpTime / r.jumpDuration;

            if (jumpPhase >= 1.0) {
                r.isJumping = false;
                r.jumpTime = 0;
                window.audioEngine.playLand();
                // Poeira no pouso
                this.spawnParticles(this.horse.group.position, 'dust', 6);
            } else {
                jumpY = Math.sin(jumpPhase * Math.PI) * r.jumpHeight;
            }
        }
        const groundY = this.world.getElevation(this.horse.group.position.x, this.horse.group.position.z);
        this.horse.group.position.y = groundY + jumpY;

        // Sons de passos rítmicos sincronizados com a marcha
        this.handleHoofbeatSounds(delta, absSpd, r.gait);

        // Poeira das patas traseiras no trote/galope
        if (r.gait === 'gallop' && Math.random() < 0.35) {
            this.spawnParticles(this.horse.group.position.clone().add(new THREE.Vector3(0, 0.1, -1)), 'dust', 2);
        }

        // Atualizar animação do cavalo e cavaleiro
        this.horse.update(delta, r.speed, r.gait, r.isJumping, jumpPhase);
        this.rider.update(delta, r.gait, r.speed, r.isJumping, jumpPhase);

        // Verificar colisões e itens
        this.checkCollisionsAndPickups();
    }

    handleHoofbeatSounds(delta, speed, gait) {
        if (gait === 'idle') {
            this.hoofTimer = 0;
            return;
        }

        // Frequência do som de acordo com a marcha
        const interval = gait === 'walk' ? 0.45 : (gait === 'trot' ? 0.28 : 0.2);
        this.hoofTimer += delta;

        if (this.hoofTimer >= interval) {
            this.hoofTimer = 0;
            // Detectar se está sobre a ponte de madeira
            const pos = this.horse.group.position;
            const onBridge = Math.abs(pos.x - (-60)) < 2.5 && Math.abs(pos.z - 20) < 6.5;
            const surface = onBridge ? 'wood' : (pos.z > -10 && pos.z < 30 && Math.abs(pos.x) < 26 ? 'dirt' : 'grass');

            window.audioEngine.playHoofbeat(surface, gait === 'gallop' ? 0.9 : 0.6);
        }
    }

    updateCamera(delta) {
        if (this.mode === 'care') {
            // Em modo cuidado, câmera orbita suavemente ao redor do cavalo
            const horsePos = this.horse.group.position;
            this.orbitControls.target.lerp(new THREE.Vector3(horsePos.x, horsePos.y + 1.35, horsePos.z), delta * 4);
            this.orbitControls.update();
        } else {
            // Modo montaria
            const horsePos = this.horse.group.position;
            const horseRot = this.riding.rotation;

            if (this.cameraView === 0) {
                // 3ª Pessoa: atrás e acima do cavalo, acompanhando a rotação com suavização
                const offset = new THREE.Vector3(0, 3.2, -6.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), horseRot);
                const desiredPos = horsePos.clone().add(offset);
                this.camera.position.lerp(desiredPos, delta * 5.0);

                const lookTarget = horsePos.clone().add(new THREE.Vector3(0, 1.8, 1.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), horseRot));
                this.camera.lookAt(lookTarget);

                // Dinâmica de FOV para sensação de velocidade
                const targetFov = 60 + (this.riding.speed / this.riding.maxSpeed) * 12;
                this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, delta * 3);
                this.camera.updateProjectionMatrix();
            } else if (this.cameraView === 1) {
                // 1ª Pessoa: visão dos olhos do cavaleiro
                const eyePos = horsePos.clone().add(new THREE.Vector3(0, 2.3, 0.4).applyAxisAngle(new THREE.Vector3(0, 1, 0), horseRot));
                this.camera.position.copy(eyePos);

                const lookTarget = eyePos.clone().add(new THREE.Vector3(0, -0.1, 5).applyAxisAngle(new THREE.Vector3(0, 1, 0), horseRot));
                this.camera.lookAt(lookTarget);
            } else {
                // Câmera Cinematográfica Lateral
                const sideOffset = new THREE.Vector3(5.5, 2.2, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), horseRot);
                const desiredPos = horsePos.clone().add(sideOffset);
                this.camera.position.lerp(desiredPos, delta * 3.5);
                this.camera.lookAt(horsePos.clone().add(new THREE.Vector3(0, 1.4, 0)));
            }
        }
    }

    animate() {
        requestAnimationFrame(this.animate);
        const delta = Math.min(this.clock.getDelta(), 0.1);

        this.world.update(delta);

        if (this.mode === 'riding') {
            this.updateRidingPhysics(delta);
        } else {
            // Em modo cuidado, o cavalo fica na animação idle
            this.horse.update(delta, 0, 'idle', false, 0);
        }

        this.updateCamera(delta);
        this.updateParticles(delta);

        // Atualizar bússola / minimapa
        this.updateMinimap();

        this.renderer.render(this.scene, this.camera);
    }

    updateMinimap() {
        const marker = document.getElementById('map-horse-marker');
        if (!marker) return;

        const pos = this.horse.group.position;
        // Mapear posição de [-100, 100] para [0%, 100%]
        const mapX = 50 + (pos.x / 160) * 50;
        const mapY = 50 + (pos.z / 160) * 50;

        marker.style.left = `${Math.max(5, Math.min(95, mapX))}%`;
        marker.style.top = `${Math.max(5, Math.min(95, mapY))}%`;
        marker.style.transform = `translate(-50%, -50%) rotate(${(-this.riding.rotation * 180) / Math.PI}deg)`;
    }

    initUI() {
        // Seleção de ferramentas de cuidado no dock
        const toolBtns = document.querySelectorAll('.care-tool-btn');
        toolBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                toolBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.activeTool = btn.dataset.tool;
                window.audioEngine.resume();
            });
        });

        // Botão Montar / Desmontar
        const mountBtn = document.getElementById('btn-mount');
        if (mountBtn) {
            mountBtn.addEventListener('click', () => this.toggleMount());
        }

        // Botão Mudar Câmera
        const camBtn = document.getElementById('btn-camera');
        if (camBtn) {
            camBtn.addEventListener('click', () => this.cycleCamera());
        }

        // Botão Relinchar
        const neighBtn = document.getElementById('btn-neigh');
        if (neighBtn) {
            neighBtn.addEventListener('click', () => this.horseNeigh());
        }

        // Botão Mute
        const muteBtn = document.getElementById('btn-mute');
        if (muteBtn) {
            muteBtn.addEventListener('click', () => this.toggleMute());
        }

        // Botão Personalizar (abre modal de pelagem e arreios)
        const customBtn = document.getElementById('btn-custom');
        const customModal = document.getElementById('custom-modal');
        const closeCustomBtn = document.getElementById('btn-close-custom');

        if (customBtn && customModal) {
            customBtn.addEventListener('click', () => {
                customModal.classList.remove('hidden');
            });
        }
        if (closeCustomBtn && customModal) {
            closeCustomBtn.addEventListener('click', () => {
                customModal.classList.add('hidden');
            });
        }

        // Opções de pelagem no modal
        document.querySelectorAll('.coat-option').forEach(opt => {
            opt.addEventListener('click', () => {
                document.querySelectorAll('.coat-option').forEach(o => o.classList.remove('active'));
                opt.classList.add('active');
                this.horse.setCoat(opt.dataset.coat);
                window.audioEngine.playChime('heart');
            });
        });

        // Opções de sela no modal
        document.querySelectorAll('.saddle-option').forEach(opt => {
            opt.addEventListener('click', () => {
                document.querySelectorAll('.saddle-option').forEach(o => o.classList.remove('active'));
                opt.classList.add('active');
                this.horse.setSaddle(opt.dataset.saddle);
                window.audioEngine.playChime('heart');
            });
        });

        // Renomear cavalo
        const nameInput = document.getElementById('horse-name-input');
        if (nameInput) {
            nameInput.addEventListener('change', (e) => {
                const val = e.target.value.trim();
                if (val) {
                    this.stats.name = val;
                    document.getElementById('hud-horse-name').textContent = val;
                    this.showNotification(`O nome do seu cavalo agora é ${val}! 🐎`, "success");
                }
            });
        }

        // Suporte a controles móveis / virtuais
        this.initMobileControls();

        this.updateUI();
    }

    initMobileControls() {
        const bindTouchBtn = (id, keyName) => {
            const btn = document.getElementById(id);
            if (!btn) return;

            const onStart = (e) => {
                e.preventDefault();
                this.keys[keyName] = true;
                if (keyName === 'jump' && this.mode === 'riding') this.triggerJump();
            };
            const onEnd = (e) => {
                e.preventDefault();
                this.keys[keyName] = false;
            };

            btn.addEventListener('touchstart', onStart, { passive: false });
            btn.addEventListener('touchend', onEnd, { passive: false });
            btn.addEventListener('mousedown', onStart);
            btn.addEventListener('mouseup', onEnd);
        };

        bindTouchBtn('touch-forward', 'forward');
        bindTouchBtn('touch-backward', 'backward');
        bindTouchBtn('touch-left', 'left');
        bindTouchBtn('touch-right', 'right');
        bindTouchBtn('touch-jump', 'jump');
        bindTouchBtn('touch-sprint', 'sprint');
    }

    updateUI() {
        // Atualizar barras de status
        const setMeter = (id, val) => {
            const el = document.getElementById(id);
            if (el) {
                el.style.width = `${Math.max(0, Math.min(100, val))}%`;
            }
        };

        setMeter('meter-hunger', this.stats.hunger);
        setMeter('meter-clean', this.stats.cleanliness);
        setMeter('meter-energy', this.stats.energy);
        setMeter('meter-affection', this.stats.affection);

        // Textos de valores
        const setText = (id, text) => {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        };

        setText('val-hunger', `${Math.round(this.stats.hunger)}%`);
        setText('val-clean', `${Math.round(this.stats.cleanliness)}%`);
        setText('val-energy', `${Math.round(this.stats.energy)}%`);
        setText('val-affection', `${Math.round(this.stats.affection)}%`);

        // HUD de montaria
        const speedKmh = Math.round(Math.abs(this.riding.speed) * 3.6);
        setText('hud-speed', `${speedKmh} km/h`);

        const gaitNames = {
            idle: 'Parado',
            walk: 'Passo',
            trot: 'Trote',
            gallop: this.keys.sprint ? 'Disparada!' : 'Galope'
        };
        setText('hud-gait', gaitNames[this.riding.gait] || 'Parado');

        setText('hud-score', `Pontos: ${this.stats.score}`);
        setText('hud-jumps', `Saltos: ${this.stats.jumpsCleared}/6`);
        setText('hud-items', `Itens: ${this.stats.itemsCollected}/10`);

        const mountBtnText = document.getElementById('mount-btn-text');
        if (mountBtnText) {
            mountBtnText.textContent = this.mode === 'care' ? 'MONTAR NO CAVALO' : 'DESMONTAR (CUIDADO)';
        }
    }

    showNotification(msg, type = 'info', duration = 3000) {
        const toast = document.getElementById('game-toast');
        if (!toast) return;

        toast.textContent = msg;
        toast.className = `game-toast show ${type}`;

        if (this.toastTimeout) clearTimeout(this.toastTimeout);
        this.toastTimeout = setTimeout(() => {
            toast.className = 'game-toast';
        }, duration);
    }
}

// Iniciar quando o DOM carregar
window.addEventListener('DOMContentLoaded', () => {
    window.game = new HorseGame();
});
