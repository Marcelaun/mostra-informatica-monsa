// Motor Principal de Física, Gameplay, Missões de Entrega e Interface

class MotoboyGame {
    constructor() {
        this.container = document.getElementById('game-container');
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.city = null;

        // Estado do Jogador e Moto
        this.bike = null;
        this.speed = 0;          // Velocidade atual em m/s
        this.maxSpeed = 26;      // Aprox 95 km/h base
        this.accel = 16;
        this.brakeForce = 32;
        this.reverseSpeed = 6;
        this.turnSpeed = 2.4;
        this.leanAngle = 0;
        this.wheelieAngle = 0;
        this.isWheelie = false;
        this.isNitro = false;
        this.nitroTank = 100;
        this.rpm = 1000;
        this.gear = 1;

        // Estado da Missão de Entrega
        this.cash = 150;
        this.reputation = 4.9;
        this.activeMission = null;
        this.missionTimeLeft = 0;
        this.missionTotalTime = 0;
        this.deliveriesCompleted = 0;
        this.stuntScore = 0;
        this.nearMissCooldown = 0;

        // Estado a pé / Montado na Moto
        this.isDismounted = false;
        this.isInsideInterior = false;
        this.character = null;
        this.interior = null;
        this.walkSpeed = 4.8;

        // Controle de Câmera
        this.cameraMode = 0; // 0: 3ª pessoa, 1: 1ª pessoa (Guidão), 2: Câmera Alta
        this.cameraOffset = new THREE.Vector3(0, 2.5, -5.5);

        // Sistema de Partículas (Fumaça, Faíscas, Nitro)
        this.particles = [];

        // Catálogo de Motos Disponíveis (6 Modelos Brasileiros Icônicos)
        this.bikesCatalog = {
            pop110: { 
                name: "Honda Pop 110i", 
                nickname: "A Econômica", 
                price: 0, 
                unlocked: true, 
                maxSpeed: 23, 
                accel: 16, 
                handling: 3.3, 
                color: 0xd90429,
                desc: "Super leve e ágil. Perfeita para costurar o trânsito nos corredores mais estreitos."
            },
            cg160: { 
                name: "Honda CG 160 Titan", 
                nickname: "A Rainha das Entregas", 
                price: 450, 
                unlocked: false, 
                maxSpeed: 33, 
                accel: 24, 
                handling: 2.7, 
                color: 0x0055b3,
                desc: "A queridinha do Brasil. Equilíbrio perfeito entre arrancada, economia e estabilidade."
            },
            fazer250: { 
                name: "Yamaha Fazer 250 FZ25", 
                nickname: "A Naked Esportiva", 
                price: 1200, 
                unlocked: false, 
                maxSpeed: 40, 
                accel: 32, 
                handling: 2.8, 
                color: 0x1d3557,
                desc: "Motor 250cc moderno com forte retomada, freios potentes e visual imponente."
            },
            xre300: { 
                name: "Honda XRE 300 Rally", 
                nickname: "A Todo-Terreno", 
                price: 2400, 
                unlocked: false, 
                maxSpeed: 45, 
                accel: 36, 
                handling: 3.0, 
                color: 0xffb703,
                desc: "Suspensão alta off-road/trail com bico de pato. Excelente para subir calçadas e rasgar avenidas."
            },
            hornet: { 
                name: "Honda CB 600F Hornet", 
                nickname: "O Ronco Lendário", 
                price: 4800, 
                unlocked: false, 
                maxSpeed: 58, 
                accel: 50, 
                handling: 3.4, 
                color: 0x111111,
                desc: "A lenda dos 4 cilindros! Corta giro rasgando a 12.000 RPM com arrancada inacreditável."
            },
            bmwgs: { 
                name: "BMW R 1250 GS Adventure", 
                nickname: "O Foguete das Avenidas", 
                price: 8500, 
                unlocked: false, 
                maxSpeed: 68, 
                accel: 60, 
                handling: 3.2, 
                color: 0xf8f9fa,
                desc: "Topo de linha internacional. Motor Boxer bicilíndrico 1250cc, baú de alumínio e velocidade máxima absurda."
            }
        };
        this.currentBikeKey = 'pop110';

        // Controles de Entrada
        this.keys = {
            up: false, down: false, left: false, right: false,
            wheelie: false, nitro: false, horn: false
        };

        // Ambiente
        this.timeOfDay = 'day'; // 'day', 'sunset', 'night'
        this.ambientLight = null;
        this.dirLight = null;

        this.lastTime = performance.now();
        this.isPaused = false;
    }

    init() {
        this.setupThree();
        this.setupLights();
        this.city = new CityManager(this.scene);
        this.city.init();

        this.spawnPlayerBike(this.currentBikeKey);
        this.character = Models.createWalkingCharacter();
        this.character.visible = false;
        this.scene.add(this.character);

        this.interior = new InteriorManager(this.scene, this);
        this.interior.init();

        this.setupControls();
        this.setupUIEvents();
        this.startNewDeliveryMission();

        window.addEventListener('resize', () => this.onWindowResize());
        requestAnimationFrame((t) => this.loop(t));
    }

    setupThree() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87ceeb);
        this.scene.fog = new THREE.FogExp2(0x87ceeb, 0.005);

        this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 800);
        this.camera.position.set(0, 3, -6);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        this.container.appendChild(this.renderer.domElement);
    }

    setupLights() {
        this.ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
        this.scene.add(this.ambientLight);

        this.dirLight = new THREE.DirectionalLight(0xfff7e6, 1.2);
        this.dirLight.position.set(50, 90, 40);
        this.dirLight.castShadow = true;
        this.dirLight.shadow.mapSize.width = 2048;
        this.dirLight.shadow.mapSize.height = 2048;
        this.dirLight.shadow.camera.near = 10;
        this.dirLight.shadow.camera.far = 300;
        const d = 120;
        this.dirLight.shadow.camera.left = -d;
        this.dirLight.shadow.camera.right = d;
        this.dirLight.shadow.camera.top = d;
        this.dirLight.shadow.camera.bottom = -d;
        this.scene.add(this.dirLight);
    }

    setTimeOfDay(mode) {
        this.timeOfDay = mode;
        if (mode === 'day') {
            this.scene.background.setHex(0x7bc6f2);
            this.scene.fog.color.setHex(0x7bc6f2);
            this.ambientLight.color.setHex(0xffffff);
            this.ambientLight.intensity = 0.7;
            this.dirLight.color.setHex(0xfffaed);
            this.dirLight.intensity = 1.2;
        } else if (mode === 'sunset') {
            this.scene.background.setHex(0xe76f51);
            this.scene.fog.color.setHex(0xe76f51);
            this.ambientLight.color.setHex(0xffb703);
            this.ambientLight.intensity = 0.55;
            this.dirLight.color.setHex(0xf4a261);
            this.dirLight.intensity = 0.9;
        } else if (mode === 'night') {
            this.scene.background.setHex(0x0a0c16);
            this.scene.fog.color.setHex(0x0a0c16);
            this.ambientLight.color.setHex(0x3d4b68);
            this.ambientLight.intensity = 0.3;
            this.dirLight.color.setHex(0x6c757d);
            this.dirLight.intensity = 0.3;
        }
    }

    spawnPlayerBike(bikeKey) {
        if (this.bike) {
            this.scene.remove(this.bike);
        }

        const data = this.bikesCatalog[bikeKey];
        this.currentBikeKey = bikeKey;
        this.maxSpeed = data.maxSpeed;
        this.accel = data.accel;
        this.turnSpeed = data.handling;

        this.bike = Models.createMotorcycle(bikeKey, data.color);
        this.bike.position.set(0, 0, 10);
        this.scene.add(this.bike);

        window.soundEngine.setBikeSoundProfile(bikeKey);
    }

    setupControls() {
        window.addEventListener('keydown', (e) => {
            window.soundEngine.ensureContext();
            switch (e.code) {
                case 'KeyW':
                case 'ArrowUp':
                    this.keys.up = true;
                    break;
                case 'KeyS':
                case 'ArrowDown':
                    this.keys.down = true;
                    break;
                case 'KeyA':
                case 'ArrowLeft':
                    this.keys.left = true;
                    break;
                case 'KeyD':
                case 'ArrowRight':
                    this.keys.right = true;
                    break;
                case 'Space':
                    this.keys.wheelie = true;
                    e.preventDefault();
                    break;
                case 'ShiftLeft':
                case 'ShiftRight':
                    this.keys.nitro = true;
                    break;
                case 'KeyF':
                case 'KeyE':
                    this.toggleDismount();
                    break;
                case 'KeyH':
                    this.triggerHorn();
                    break;
                case 'KeyC':
                    this.cycleCamera();
                    break;
                case 'KeyR':
                    this.resetBikePosition();
                    break;
            }
        });

        window.addEventListener('keyup', (e) => {
            switch (e.code) {
                case 'KeyW':
                case 'ArrowUp':
                    this.keys.up = false;
                    break;
                case 'KeyS':
                case 'ArrowDown':
                    this.keys.down = false;
                    break;
                case 'KeyA':
                case 'ArrowLeft':
                    this.keys.left = false;
                    break;
                case 'KeyD':
                case 'ArrowRight':
                    this.keys.right = false;
                    break;
                case 'Space':
                    this.keys.wheelie = false;
                    break;
                case 'ShiftLeft':
                case 'ShiftRight':
                    this.keys.nitro = false;
                    break;
            }
        });

        // Controles de Toque / Botões Virtuais na Tela para fácil jogabilidade
        this.bindTouchButton('btn-accel', () => this.keys.up = true, () => this.keys.up = false);
        this.bindTouchButton('btn-brake', () => this.keys.down = true, () => this.keys.down = false);
        this.bindTouchButton('btn-left', () => this.keys.left = true, () => this.keys.left = false);
        this.bindTouchButton('btn-right', () => this.keys.right = true, () => this.keys.right = false);
        this.bindTouchButton('btn-wheelie', () => this.keys.wheelie = true, () => this.keys.wheelie = false);
        this.bindTouchButton('btn-nitro', () => this.keys.nitro = true, () => this.keys.nitro = false);
        this.bindTouchButton('btn-horn', () => this.triggerHorn());
    }

    bindTouchButton(id, onStart, onEnd) {
        const btn = document.getElementById(id);
        if (!btn) return;

        const start = (e) => {
            e.preventDefault();
            window.soundEngine.ensureContext();
            onStart();
        };
        const end = (e) => {
            e.preventDefault();
            if (onEnd) onEnd();
        };

        btn.addEventListener('mousedown', start);
        btn.addEventListener('mouseup', end);
        btn.addEventListener('mouseleave', end);
        btn.addEventListener('touchstart', start, { passive: false });
        btn.addEventListener('touchend', end, { passive: false });
        btn.addEventListener('touchcancel', end, { passive: false });
    }

    triggerHorn() {
        window.soundEngine.playHorn();
        const reacted = this.city.reactToPlayerHorn(this.bike.position);
        this.showPopupNotice(reacted ? "BI-BI! 📢 Trânsito abrindo passagem!" : "BI-BI! 📢", "horn");
    }

    cycleCamera() {
        this.cameraMode = (this.cameraMode + 1) % 3;
        const labels = ["3ª PESSOA DINÂMICA", "1ª PESSOA (GUIDÃO)", "AÉREA / ARCADE"];
        this.showPopupNotice(`CÂMERA: ${labels[this.cameraMode]}`, "info");
    }

    resetBikePosition() {
        this.speed = 0;
        this.bike.position.set(0, 0, 0);
        this.bike.rotation.set(0, 0, 0);
        this.showPopupNotice("Moto reposicionada!", "info");
    }

    setupUIEvents() {
        // Toggle Garagem
        document.getElementById('btn-garage')?.addEventListener('click', () => this.openGarage());
        document.getElementById('close-garage')?.addEventListener('click', () => this.closeGarage());

        // Toggle Clima / Horário
        document.getElementById('btn-weather')?.addEventListener('click', () => {
            const next = this.timeOfDay === 'day' ? 'sunset' : (this.timeOfDay === 'sunset' ? 'night' : 'day');
            this.setTimeOfDay(next);
            const names = { day: "☀️ Dia Ensolarado", sunset: "🌇 Pôr do Sol", night: "🌃 Madrugada Neon" };
            this.showPopupNotice(names[next], "info");
        });

        // Som Mute
        document.getElementById('btn-sound')?.addEventListener('click', () => {
            window.soundEngine.ensureContext();
            const muted = window.soundEngine.toggleMute();
            document.getElementById('btn-sound').textContent = muted ? "🔇 Som: Desligado" : "🔊 Som: Ligado";
        });

        // Tutorial / Ajuda
        document.getElementById('btn-help')?.addEventListener('click', () => {
            const modal = document.getElementById('help-modal');
            modal.classList.toggle('active');
        });
        document.getElementById('close-help')?.addEventListener('click', () => {
            document.getElementById('help-modal').classList.remove('active');
        });

        // Botão de Sair / Subir na Moto (HUD e Mobile)
        document.getElementById('btn-dismount')?.addEventListener('click', () => this.toggleDismount());
        document.getElementById('mount-prompt')?.addEventListener('click', () => this.toggleDismount());
        this.bindTouchButton('btn-touch-dismount', () => this.toggleDismount());
    }

    // Alterna entre pilotar a moto e andar a pé pela cidade
    toggleDismount() {
        if (!this.isDismounted) {
            // Sair da moto: se estiver muito rápido, avisa para frear
            if (Math.abs(this.speed) > 5) {
                this.showPopupNotice("Freie a moto antes de descer!", "error");
                return;
            }
            this.isDismounted = true;
            this.speed = 0;

            // Oculta o piloto sentado na moto
            if (this.bike.userData.rider) {
                this.bike.userData.rider.visible = false;
            }

            // Apoia a moto no pezinho (inclinação lateral realista de moto estacionada)
            if (this.bike.userData.chassis) {
                this.bike.userData.chassis.rotation.z = 0.16;
                this.bike.userData.chassis.rotation.x = 0;
            }

            // Posiciona o personagem em pé ao lado da moto (lado esquerdo)
            const sideOffset = new THREE.Vector3(-1.15, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.bike.rotation.y);
            this.character.position.copy(this.bike.position).add(sideOffset);
            this.character.position.y = 0;
            this.character.rotation.y = this.bike.rotation.y;
            this.character.visible = true;

            // Desliga ou reduz o som do motor para marcha lenta
            window.soundEngine.updateEngine(0, false);
            this.showPopupNotice("🚶 VOCÊ DESCEU DA MOTO!<br><small>Ande pelas calçadas. Pressione [F] ou [E] perto da moto para subir novamente</small>", "info");

        } else {
            // Se estiver em frente a uma porta de casa ou porta de saída, entra ou sai da casa
            if (this.interior && this.interior.tryEnterDoor()) {
                return;
            }

            // Subir na moto: verifica proximidade da moto
            const dist = this.character.position.distanceTo(this.bike.position);
            if (dist > 3.2) {
                this.showPopupNotice("Você está longe da moto! Aproxime-se dela para subir.", "error");
                return;
            }

            this.isDismounted = false;
            this.character.visible = false;

            // Mostra o piloto de volta na moto
            if (this.bike.userData.rider) {
                this.bike.userData.rider.visible = true;
            }

            // Fecha o pezinho da moto
            if (this.bike.userData.chassis) {
                this.bike.userData.chassis.rotation.z = 0;
            }

            const promptEl = document.getElementById('mount-prompt');
            if (promptEl) promptEl.style.display = 'none';

            window.soundEngine.playDeliverySuccess();
            this.showPopupNotice("🏍️ SUBIU NA MOTO! Acelere com [W]", "success");
        }

        const btnDismount = document.getElementById('btn-dismount');
        if (btnDismount) {
            btnDismount.textContent = this.isDismounted ? "🏍️ Subir na Moto" : "🚶 Sair da Moto";
        }
    }

    // Física e movimentação do personagem a pé
    updateWalkingPhysics(dt) {
        if (!this.character) return;

        // Rotação do personagem
        if (this.keys.left) {
            this.character.rotation.y += 3.2 * dt;
        } else if (this.keys.right) {
            this.character.rotation.y -= 3.2 * dt;
        }

        // Movimento para frente / trás
        let move = 0;
        if (this.keys.up) move += 1;
        if (this.keys.down) move -= 0.6;

        const currentSpeed = (this.keys.nitro ? 7.5 : this.walkSpeed); // Corre com shift
        const isMoving = Math.abs(move) > 0.01;

        if (isMoving) {
            const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.character.rotation.y);
            this.character.position.addScaledVector(forward, move * currentSpeed * dt);

            // Animação de caminhada das pernas e braços
            this.character.userData.walkCycle += dt * (this.keys.nitro ? 14 : 9);
            const cycle = this.character.userData.walkCycle;

            this.character.userData.legL.rotation.x = Math.sin(cycle) * 0.6;
            this.character.userData.legR.rotation.x = -Math.sin(cycle) * 0.6;
            this.character.userData.armL.rotation.x = -Math.sin(cycle) * 0.5;
            this.character.userData.armR.rotation.x = Math.sin(cycle) * 0.5;
        } else {
            // Postura parada
            this.character.userData.legL.rotation.x = THREE.MathUtils.lerp(this.character.userData.legL.rotation.x, 0, dt * 10);
            this.character.userData.legR.rotation.x = THREE.MathUtils.lerp(this.character.userData.legR.rotation.x, 0, dt * 10);
            this.character.userData.armL.rotation.x = THREE.MathUtils.lerp(this.character.userData.armL.rotation.x, 0, dt * 10);
            this.character.userData.armR.rotation.x = THREE.MathUtils.lerp(this.character.userData.armR.rotation.x, 0, dt * 10);
        }

        // Colisão sólida do personagem a pé
        if (this.isInsideInterior) {
            // Paredes da sala de estar da casa
            this.character.position.x = Math.max(-7.4, Math.min(7.4, this.character.position.x));
            this.character.position.z = Math.max(-6.4, Math.min(6.4, this.character.position.z));
            this.character.position.y = -120;
            return;
        }

        const CHAR_RADIUS = 0.55;
        for (let col of this.city.colliders) {
            const minX = col.minX !== undefined ? col.minX : col.box.min.x;
            const maxX = col.maxX !== undefined ? col.maxX : col.box.max.x;
            const minZ = col.minZ !== undefined ? col.minZ : col.box.min.z;
            const maxZ = col.maxZ !== undefined ? col.maxZ : col.box.max.z;

            const closestX = Math.max(minX, Math.min(this.character.position.x, maxX));
            const closestZ = Math.max(minZ, Math.min(this.character.position.z, maxZ));

            const dx = this.character.position.x - closestX;
            const dz = this.character.position.z - closestZ;
            const distSq = dx * dx + dz * dz;

            if (distSq < CHAR_RADIUS * CHAR_RADIUS && distSq > 0.0001) {
                const dist = Math.sqrt(distSq);
                this.character.position.x += (dx / dist) * (CHAR_RADIUS - dist);
                this.character.position.z += (dz / dist) * (CHAR_RADIUS - dist);
            }
        }

        // Indicador de proximidade da moto
        const distToBike = this.character.position.distanceTo(this.bike.position);
        const promptEl = document.getElementById('mount-prompt');
        if (promptEl) {
            if (distToBike < 3.2) {
                promptEl.style.display = 'block';
                promptEl.innerHTML = `🏍️ Pressione <strong>[F]</strong> ou <strong>[E]</strong> para SUBIR NA MOTO (${distToBike.toFixed(1)}m)`;
            } else {
                promptEl.style.display = 'none';
            }
        }
    }

    openGarage() {
        this.isPaused = true;
        const modal = document.getElementById('garage-modal');
        modal.classList.add('active');
        this.renderGarageBikes();
    }

    closeGarage() {
        this.isPaused = false;
        document.getElementById('garage-modal').classList.remove('active');
    }

    renderGarageBikes() {
        const container = document.getElementById('garage-bikes-list');
        if (!container) return;
        container.innerHTML = '';

        Object.keys(this.bikesCatalog).forEach(key => {
            const b = this.bikesCatalog[key];
            const isCurrent = (this.currentBikeKey === key);
            const kmhMax = Math.round(b.maxSpeed * 3.6);

            const card = document.createElement('div');
            card.className = `garage-card ${isCurrent ? 'selected' : ''}`;
            card.innerHTML = `
                <div class="bike-title">${b.name}</div>
                <div class="bike-subtitle">${b.nickname}</div>
                <p class="bike-desc">${b.desc}</p>
                <div class="bike-stat-bar">
                    <span>Velocidade Máxima (${kmhMax} km/h)</span>
                    <div class="bar-fill" style="width: ${(b.maxSpeed / 70) * 100}%"></div>
                </div>
                <div class="bike-stat-bar">
                    <span>Aceleração / Torque</span>
                    <div class="bar-fill" style="width: ${(b.accel / 65) * 100}%"></div>
                </div>
                <div class="bike-stat-bar">
                    <span>Agilidade no Trânsito</span>
                    <div class="bar-fill" style="width: ${(b.handling / 3.6) * 100}%"></div>
                </div>
                <div class="bike-price">${b.unlocked ? (isCurrent ? 'EM USO' : 'DESBLOQUEADA') : `R$ ${b.price}`}</div>
                <button class="btn-action ${b.unlocked ? 'btn-select' : 'btn-buy'}">
                    ${b.unlocked ? (isCurrent ? 'Selecionada' : 'Pilotar') : 'Comprar Moto'}
                </button>
            `;

            const btn = card.querySelector('.btn-action');
            btn.onclick = () => {
                if (b.unlocked) {
                    this.spawnPlayerBike(key);
                    this.renderGarageBikes();
                    this.showPopupNotice(`Você agora está pilotando a ${b.name}!`, "success");
                } else {
                    if (this.cash >= b.price) {
                        this.cash -= b.price;
                        b.unlocked = true;
                        this.updateHUD();
                        this.spawnPlayerBike(key);
                        this.renderGarageBikes();
                        window.soundEngine.playDeliverySuccess();
                        this.showPopupNotice(`PARABÉNS! Você comprou a ${b.name}! 🚀`, "success");
                    } else {
                        this.showPopupNotice(`Saldo insuficiente! Faça mais entregas. Faltam R$ ${b.price - this.cash}`, "error");
                    }
                }
            };

            container.appendChild(card);
        });
    }

    // Sistema de Missão / Entrega
    startNewDeliveryMission() {
        const pickup = this.city.getRandomDeliveryPoint();
        const dropoff = this.city.getRandomDeliveryPoint(pickup);

        const dist = Math.hypot(dropoff.x - pickup.x, dropoff.z - pickup.z);
        const timeLimit = Math.max(35, Math.floor(dist * 0.32));
        const payout = Math.floor(45 + (dist * 0.35));

        this.activeMission = {
            state: 'pickup', // 'pickup' ou 'dropoff'
            restaurant: pickup,
            customer: dropoff,
            timeLimit: timeLimit,
            timeLeft: timeLimit,
            payout: payout,
            foodHealth: 100
        };

        this.city.setDeliveryTarget(pickup);
        this.updateDeliveryNotification();
    }

    updateDeliveryNotification() {
        const banner = document.getElementById('mission-banner');
        const text = document.getElementById('mission-info');
        if (!banner || !text || !this.activeMission) return;

        if (this.activeMission.state === 'pickup') {
            text.innerHTML = `📦 <strong>RETIRAR PEDIDO:</strong> ${this.activeMission.restaurant.name} <br><small>Siga a seta de navegação verde até o ponto de retirada</small>`;
            banner.className = 'mission-banner pickup';
        } else {
            text.innerHTML = `🛵 <strong>ENTREGAR:</strong> ${this.activeMission.customer.name} (${this.activeMission.customer.address}) <br><small>Tempo: <strong>${Math.ceil(this.activeMission.timeLeft)}s</strong> | Pagamento: <strong>R$ ${this.activeMission.payout}</strong></small>`;
            banner.className = 'mission-banner dropoff';
        }
    }

    completePickup() {
        this.activeMission.state = 'dropoff';
        this.city.setDeliveryTarget(this.activeMission.customer);
        window.soundEngine.playDeliverySuccess();
        this.showPopupNotice(`🍔 Pedido Coletado! Leve rápido até ${this.activeMission.customer.name}!`, "success");
        this.updateDeliveryNotification();
    }

    completeDropoff() {
        const bonusTime = Math.max(0, Math.floor(this.activeMission.timeLeft * 1.5));
        const tip = Math.floor(Math.random() * 25) + 10;
        const totalEarned = this.activeMission.payout + bonusTime + tip;

        this.cash += totalEarned;
        this.deliveriesCompleted++;
        this.reputation = Math.min(5.0, (this.reputation * 0.9 + 5.0 * 0.1));

        window.soundEngine.playDeliverySuccess();
        this.showPopupNotice(`⭐ ENTREGA CONCLUÍDA COM SUCESSO! <br>+R$ ${totalEarned} (Base: R$${this.activeMission.payout} + Rapidez: R$${bonusTime} + Gorjeta: R$${tip})`, "success");

        this.updateHUD();
        setTimeout(() => {
            this.startNewDeliveryMission();
        }, 2500);
    }

    showPopupNotice(htmlMsg, type = 'info') {
        const popup = document.getElementById('stunt-popup');
        if (!popup) return;
        popup.innerHTML = htmlMsg;
        popup.className = `stunt-popup show ${type}`;
        clearTimeout(this.popupTimer);
        this.popupTimer = setTimeout(() => {
            popup.className = 'stunt-popup';
        }, 2200);
    }

    // Loop de Animação e Física
    loop(currentTime) {
        requestAnimationFrame((t) => this.loop(t));

        const dt = Math.min((currentTime - this.lastTime) / 1000, 0.08);
        this.lastTime = currentTime;

        if (!this.isPaused) {
            const activePos = (this.isDismounted && this.character) ? this.character.position : (this.bike ? this.bike.position : new THREE.Vector3());
            if (this.isDismounted) {
                this.updateWalkingPhysics(dt);
            } else if (this.bike) {
                this.updatePhysics(dt, currentTime);
                this.checkCollisionsAndStunts(dt);
            }
            this.city.updateTraffic(dt, activePos);
            this.city.updateBeacon(currentTime * 0.001);
            this.updateMission(dt);
            this.updateCamera(dt);
            this.updateParticles(dt);
        }

        if (this.interior) {
            const checkPos = (this.isDismounted && this.character) ? this.character.position : this.bike.position;
            this.interior.update(dt, checkPos);
        }

        this.updateHUD();
        this.renderer.render(this.scene, this.camera);
    }

    updatePhysics(dt, currentTime) {
        // Aceleração e Frenagem
        let targetMax = this.maxSpeed;
        if (this.keys.nitro && this.nitroTank > 0) {
            targetMax *= 1.45;
            this.nitroTank = Math.max(0, this.nitroTank - dt * 25);
            if (!this.isNitro) {
                this.isNitro = true;
                window.soundEngine.playNitro();
            }
            this.spawnNitroParticles();
        } else {
            this.isNitro = false;
            // Recarrega nitro lentamente
            this.nitroTank = Math.min(100, this.nitroTank + dt * 6);
        }

        if (this.keys.up) {
            this.speed += this.accel * dt;
            if (this.speed > targetMax) this.speed = targetMax;
        } else if (this.keys.down) {
            if (this.speed > 0.5) {
                this.speed -= this.brakeForce * dt;
                if (Math.abs(this.speed) > 12) window.soundEngine.playTireSkid();
            } else {
                // Marcha ré devagar
                this.speed -= this.accel * 0.4 * dt;
                if (this.speed < -this.reverseSpeed) this.speed = -this.reverseSpeed;
            }
        } else {
            // Atrito / Resistência do ar
            this.speed *= Math.pow(0.96, dt * 60);
            if (Math.abs(this.speed) < 0.1) this.speed = 0;
        }

        // Esterçamento (Giro)
        if (Math.abs(this.speed) > 0.2) {
            const steerDirection = this.speed >= 0 ? 1 : -1;
            if (this.keys.left) {
                this.bike.rotation.y += this.turnSpeed * steerDirection * dt;
                this.leanAngle = THREE.MathUtils.lerp(this.leanAngle, 0.45, dt * 6);
            } else if (this.keys.right) {
                this.bike.rotation.y -= this.turnSpeed * steerDirection * dt;
                this.leanAngle = THREE.MathUtils.lerp(this.leanAngle, -0.45, dt * 6);
            } else {
                this.leanAngle = THREE.MathUtils.lerp(this.leanAngle, 0, dt * 8);
            }
        } else {
            this.leanAngle = THREE.MathUtils.lerp(this.leanAngle, 0, dt * 8);
        }

        // FÍSICA DO GRAU ("MANDOU O GRAU")
        if (this.keys.wheelie && this.speed > 4) {
            this.wheelieAngle = THREE.MathUtils.lerp(this.wheelieAngle, 0.85, dt * 5.0); // Aprox 50 graus
            this.isWheelie = true;

            // Bônus contínuo de manobra
            this.stuntScore += dt * 35;
            if (Math.random() < 0.3) {
                this.spawnSparkParticles();
                window.soundEngine.playSparkScrape();
            }

            if (this.stuntScore > 30) {
                const bonus = 25;
                this.cash += bonus;
                this.stuntScore = 0;
                this.showPopupNotice(`🔥 MANDOU O GRAU! +R$ ${bonus}`, "grau");
            }
        } else {
            this.wheelieAngle = THREE.MathUtils.lerp(this.wheelieAngle, 0, dt * 8.0);
            this.isWheelie = false;
        }

        // Aplica inclinação na moto
        const chassis = this.bike.userData.chassis;
        if (chassis) {
            chassis.rotation.z = this.leanAngle;
            chassis.rotation.x = -this.wheelieAngle;
        }

        // Esterça o garfo dianteiro proporcionalmente ao comando
        const fork = this.bike.userData.forkGroup;
        if (fork) {
            const forkTurn = this.keys.left ? 0.35 : (this.keys.right ? -0.35 : 0);
            fork.rotation.y = THREE.MathUtils.lerp(fork.rotation.y, forkTurn, dt * 10);
        }

        // Gira as rodas conforme velocidade
        const wheelSpin = (this.speed / 0.32) * dt;
        if (this.bike.userData.frontWheel) this.bike.userData.frontWheel.rotation.x -= wheelSpin;
        if (this.bike.userData.rearWheel) this.bike.userData.rearWheel.rotation.x -= wheelSpin;

        // Movimento no Espaço 3D
        const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.bike.rotation.y);
        this.bike.position.addScaledVector(forward, this.speed * dt);

        // Som do Motor e RPM
        const speedRatio = Math.abs(this.speed) / this.maxSpeed;
        this.gear = Math.min(5, Math.floor(speedRatio * 5) + 1);
        const gearRatio = ((speedRatio * 5) % 1.0);
        const isCortaGiro = (this.keys.up && this.keys.down) || (speedRatio > 0.95);
        this.rpm = 1000 + (gearRatio * 7500);

        window.soundEngine.updateEngine(speedRatio, this.keys.up, isCortaGiro);

        if (isCortaGiro && Math.random() < 0.2) {
            this.spawnExhaustBackfire();
        }
    }

    checkCollisionsAndStunts(dt) {
        const playerPos = this.bike.position;

        // 1. Manobras de "Fina" (Passar raspando nos carros em alta velocidade)
        if (this.nearMissCooldown > 0) {
            this.nearMissCooldown -= dt;
        }

        for (let car of this.city.traffic) {
            const carPos = car.mesh.position;
            const dist = playerPos.distanceTo(carPos);

            // Colisão com veículo
            if (dist < (car.width * 0.75 + 0.8)) {
                this.handleCrash();
                break;
            }

            // Ultrapassagem Fina (Near Miss)
            if (dist < 3.2 && Math.abs(this.speed) > 14 && this.nearMissCooldown <= 0) {
                this.nearMissCooldown = 1.2;
                const bonus = 20;
                this.cash += bonus;
                window.soundEngine.playDeliverySuccess();
                this.showPopupNotice(`⚡ FINA NO TRÂNSITO! +R$ ${bonus}`, "fina");
            }
        }

        // 2. Colisão Sólida e Impenetrável com Casas, Muros e Prédios
        const BIKE_RADIUS = 0.95; // Raio físico da moto

        for (let col of this.city.colliders) {
            const minX = col.minX !== undefined ? col.minX : col.box.min.x;
            const maxX = col.maxX !== undefined ? col.maxX : col.box.max.x;
            const minZ = col.minZ !== undefined ? col.minZ : col.box.min.z;
            const maxZ = col.maxZ !== undefined ? col.maxZ : col.box.max.z;

            // Encontra o ponto mais próximo da parede em relação à moto
            const closestX = Math.max(minX, Math.min(playerPos.x, maxX));
            const closestZ = Math.max(minZ, Math.min(playerPos.z, maxZ));

            const dx = playerPos.x - closestX;
            const dz = playerPos.z - closestZ;
            const distSq = dx * dx + dz * dz;

            if (distSq < BIKE_RADIUS * BIKE_RADIUS) {
                // Impede 100% que a moto atravesse a casa/muro empurrando para fora
                if (distSq > 0.0001) {
                    const dist = Math.sqrt(distSq);
                    const pushX = (dx / dist) * (BIKE_RADIUS - dist);
                    const pushZ = (dz / dist) * (BIKE_RADIUS - dist);
                    playerPos.x += pushX;
                    playerPos.z += pushZ;
                } else {
                    const dLeft = playerPos.x - minX;
                    const dRight = maxX - playerPos.x;
                    const dBack = playerPos.z - minZ;
                    const dFront = maxZ - playerPos.z;
                    const minOverlap = Math.min(dLeft, dRight, dBack, dFront);

                    if (minOverlap === dLeft) playerPos.x = minX - BIKE_RADIUS;
                    else if (minOverlap === dRight) playerPos.x = maxX + BIKE_RADIUS;
                    else if (minOverlap === dBack) playerPos.z = minZ - BIKE_RADIUS;
                    else playerPos.z = maxZ + BIKE_RADIUS;
                }

                // Resposta de impacto contra a barreira
                if (Math.abs(this.speed) > 4) {
                    window.soundEngine.playCrash();
                    this.spawnSparkParticles();
                    this.showPopupNotice("💥 BATEU NA CASA / MURO!", "error");
                    this.speed = -this.speed * 0.25;
                    this.stuntScore = 0;
                } else {
                    this.speed *= 0.65;
                }
            }
        }
    }

    handleCrash() {
        if (Math.abs(this.speed) < 2) return;
        window.soundEngine.playCrash();
        this.showPopupNotice("💥 ACIDENTE! Cuidado com o trânsito!", "error");
        this.speed = -this.speed * 0.3; // rebate
        this.stuntScore = 0;

        if (this.activeMission && this.activeMission.state === 'dropoff') {
            this.activeMission.foodHealth = Math.max(10, this.activeMission.foodHealth - 25);
            this.showPopupNotice(`💥 A marmita amassou! Integridade: ${this.activeMission.foodHealth}%`, "error");
        }
    }

    updateMission(dt) {
        if (!this.activeMission) return;

        const target = this.city.currentDeliveryTarget;
        if (!target) return;

        const currentPos = (this.isDismounted && this.character) ? this.character.position : this.bike.position;
        const dist = Math.hypot(target.x - currentPos.x, target.z - currentPos.z);

        if (this.activeMission.state === 'pickup') {
            if (dist < 5.0) {
                this.completePickup();
            }
        } else if (this.activeMission.state === 'dropoff') {
            this.activeMission.timeLeft -= dt;

            if (dist < 5.0) {
                this.completeDropoff();
            } else if (this.activeMission.timeLeft <= 0) {
                this.showPopupNotice("⏰ Tempo esgotado! Cliente cancelou o pedido.", "error");
                this.startNewDeliveryMission();
            }
        }
    }

    updateCamera(dt) {
        // Câmera quando o jogador está dentro da casa
        if (this.isInsideInterior && this.character) {
            const charPos = this.character.position;
            const charRot = this.character.rotation.y;
            const targetCam = charPos.clone().add(new THREE.Vector3(0, 1.8, -2.8).applyAxisAngle(new THREE.Vector3(0, 1, 0), charRot));
            targetCam.x = Math.max(-7.0, Math.min(7.0, targetCam.x));
            targetCam.z = Math.max(-5.8, Math.min(5.8, targetCam.z));
            targetCam.y = Math.max(-119.2, Math.min(-116.8, targetCam.y));
            this.camera.position.lerp(targetCam, dt * 10);
            this.camera.lookAt(charPos.clone().add(new THREE.Vector3(0, 1.2, 0.8).applyAxisAngle(new THREE.Vector3(0, 1, 0), charRot)));
            return;
        }

        // Câmera quando o jogador está a pé andando pela rua
        if (this.isDismounted && this.character) {
            const charPos = this.character.position;
            const charRot = this.character.rotation.y;
            const targetOffset = new THREE.Vector3(0, 2.2, -4.2).applyAxisAngle(new THREE.Vector3(0, 1, 0), charRot);
            const targetCamPos = charPos.clone().add(targetOffset);

            this.camera.position.lerp(targetCamPos, dt * 8);
            const lookTarget = charPos.clone().add(new THREE.Vector3(0, 1.3, 1.2).applyAxisAngle(new THREE.Vector3(0, 1, 0), charRot));
            this.camera.lookAt(lookTarget);
            return;
        }

        const bikePos = this.bike.position;
        const bikeRot = this.bike.rotation.y;

        if (this.cameraMode === 0) {
            // 3ª Pessoa Suave
            const targetOffset = new THREE.Vector3(0, 2.3 + this.wheelieAngle * 0.8, -5.2);
            targetOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), bikeRot);
            const targetCamPos = bikePos.clone().add(targetOffset);

            this.camera.position.lerp(targetCamPos, dt * 7);

            // Ponto de foco à frente da moto
            const lookTarget = bikePos.clone().add(new THREE.Vector3(0, 1.2, 3.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), bikeRot));
            this.camera.lookAt(lookTarget);

            // Ajusta FOV dinâmico conforme velocidade
            const targetFov = 65 + (Math.abs(this.speed) / this.maxSpeed) * 16 + (this.isNitro ? 8 : 0);
            this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, dt * 5);
            this.camera.updateProjectionMatrix();

        } else if (this.cameraMode === 1) {
            // 1ª Pessoa no Guidão (POV capacete)
            const helmOffset = new THREE.Vector3(0, 1.45, 0.4).applyAxisAngle(new THREE.Vector3(0, 1, 0), bikeRot);
            this.camera.position.copy(bikePos).add(helmOffset);

            const lookDir = new THREE.Vector3(0, 1.2, 12).applyAxisAngle(new THREE.Vector3(0, 1, 0), bikeRot);
            this.camera.lookAt(bikePos.clone().add(lookDir));

        } else if (this.cameraMode === 2) {
            // Câmera Alta / Arcade
            const highOffset = new THREE.Vector3(0, 18, -14);
            highOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), bikeRot * 0.3);
            this.camera.position.lerp(bikePos.clone().add(highOffset), dt * 4);
            this.camera.lookAt(bikePos);
        }
    }

    // Efeitos de Partículas (Nitro, Faíscas, Escape)
    spawnNitroParticles() {
        const tip = this.bike.userData.exhaustTip;
        if (!tip) return;
        const worldPos = new THREE.Vector3();
        tip.getWorldPosition(worldPos);

        const flameGeo = new THREE.SphereGeometry(0.08 + Math.random() * 0.06, 6, 6);
        const flameMat = new THREE.MeshBasicMaterial({ color: Math.random() > 0.5 ? 0x00f5ff : 0x7209b7 });
        const flame = new THREE.Mesh(flameGeo, flameMat);
        flame.position.copy(worldPos);
        this.scene.add(flame);

        this.particles.push({
            mesh: flame,
            life: 0.18,
            vel: new THREE.Vector3((Math.random() - 0.5) * 0.2, (Math.random() - 0.5) * 0.2, -1.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.bike.rotation.y)
        });
    }

    spawnSparkParticles() {
        const sparkGeo = new THREE.BoxGeometry(0.04, 0.04, 0.04);
        const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffe600 });
        const spark = new THREE.Mesh(sparkGeo, sparkMat);
        const p = this.bike.position.clone().add(new THREE.Vector3(0, 0.05, -0.9).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.bike.rotation.y));
        spark.position.copy(p);
        this.scene.add(spark);

        this.particles.push({
            mesh: spark,
            life: 0.25,
            vel: new THREE.Vector3((Math.random() - 0.5) * 4, Math.random() * 2 + 1, (Math.random() - 0.5) * 4)
        });
    }

    spawnExhaustBackfire() {
        const tip = this.bike.userData.exhaustTip;
        if (!tip) return;
        const worldPos = new THREE.Vector3();
        tip.getWorldPosition(worldPos);

        const popGeo = new THREE.SphereGeometry(0.14, 6, 6);
        const popMat = new THREE.MeshBasicMaterial({ color: 0xff3b00 });
        const pop = new THREE.Mesh(popGeo, popMat);
        pop.position.copy(worldPos);
        this.scene.add(pop);

        this.particles.push({
            mesh: pop,
            life: 0.1,
            vel: new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.bike.rotation.y)
        });
    }

    updateParticles(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.life -= dt;
            p.mesh.position.addScaledVector(p.vel, dt);
            p.mesh.scale.multiplyScalar(0.92);

            if (p.life <= 0) {
                this.scene.remove(p.mesh);
                p.mesh.geometry.dispose();
                p.mesh.material.dispose();
                this.particles.splice(i, 1);
            }
        }
    }

    // Atualiza Painel de Instrumentos (HUD) e GPS
    updateHUD() {
        const currentPos = (this.isDismounted && this.character) ? this.character.position : this.bike.position;
        const currentHeading = (this.isDismounted && this.character) ? this.character.rotation.y : this.bike.rotation.y;

        const isRunning = this.keys.nitro;
        const isWalking = (this.keys.up || this.keys.down);
        const kmh = this.isDismounted 
            ? (isWalking ? (isRunning ? 20 : 10) : 0) 
            : Math.round(Math.abs(this.speed) * 3.6);

        document.getElementById('hud-speed').textContent = kmh;
        document.getElementById('hud-gear').textContent = this.isDismounted ? 'A PÉ' : (this.speed >= 0 ? `${this.gear}ª` : 'R');
        document.getElementById('hud-cash').textContent = `R$ ${this.cash}`;
        document.getElementById('hud-reputation').textContent = `⭐ ${this.reputation.toFixed(1)}`;

        // Barra de RPM
        const rpmPercent = this.isDismounted ? 0 : Math.min(100, (this.rpm / 9000) * 100);
        document.getElementById('hud-rpm-bar').style.width = `${rpmPercent}%`;

        // Barra de Nitro
        document.getElementById('hud-nitro-bar').style.width = `${this.nitroTank}%`;

        // Seta e Distância do GPS
        if (this.city.currentDeliveryTarget) {
            const target = this.city.currentDeliveryTarget;
            const dx = target.x - currentPos.x;
            const dz = target.z - currentPos.z;
            const dist = Math.round(Math.hypot(dx, dz));
            document.getElementById('hud-distance').textContent = `${dist}m`;

            // Ângulo relativo da seta GPS
            const targetAngle = Math.atan2(dx, dz);
            const relativeAngle = targetAngle - currentHeading;
            const arrowEl = document.getElementById('hud-gps-arrow');
            if (arrowEl) {
                arrowEl.style.transform = `rotate(${relativeAngle}rad)`;
            }
        }
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.game = new MotoboyGame();
    window.game.init();
});
