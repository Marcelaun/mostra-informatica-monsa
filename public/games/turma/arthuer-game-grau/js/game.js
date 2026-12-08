/**
 * Controlador Principal do Jogo (Three.js Loop, Câmeras, HUD e Entradas)
 */

class Game {
    constructor() {
        this.container = document.getElementById('game-container');

        // Configuração Three.js
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.clock = new THREE.Clock();

        // Módulos do Jogo
        this.bike = null;
        this.physics = null;
        this.city = null;
        this.traffic = null;
        this.particles = null;

        // Câmera
        this.cameraMode = 0; // 0: 3ª Pessoa Dinâmica, 1: 1ª Pessoa MotoVlog, 2: Lateral Ação
        this.cameraTarget = new THREE.Vector3();
        this.cameraShake = 0;

        // Iluminação e Clima
        this.timeOfDay = 1; // 0: Dia Claro, 1: Pôr do Sol Dourado, 2: Noite Neon
        this.dirLight = null;
        this.ambientLight = null;
        this.hemiLight = null;

        // Entradas do Usuário
        this.inputs = {
            throttle: false,
            brake: false,
            rearBrake: false,
            steerLeft: false,
            steerRight: false,
            pullWheelie: false,
            corteGiro: false,
            trick1: false
        };

        // Elementos de HUD
        this.hudSpeed = document.getElementById('speed-value');
        this.hudRpm = document.getElementById('rpm-value');
        this.hudRpmBar = document.getElementById('rpm-bar-fill');
        this.hudGear = document.getElementById('gear-value');
        this.hudScore = document.getElementById('score-value');
        this.hudCombo = document.getElementById('combo-value');
        this.hudTrick = document.getElementById('trick-banner');
        this.hudAngleNeedle = document.getElementById('grau-needle');
        this.crashModal = document.getElementById('crash-modal');
        this.crashText = document.getElementById('crash-text');

        this.init();
    }

    init() {
        // 1. Criar Cena Three.js
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xffa055); // Céu pôr do sol inicial
        this.scene.fog = new THREE.FogExp2(0xff9944, 0.007);

        // 2. Câmera com FOV esportivo
        this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 800);

        // 3. Renderizador WebGL com antialiasing
        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.1;
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.container.appendChild(this.renderer.domElement);

        // 4. Iluminação
        this.setupLighting();

        // 5. Instanciar módulos
        this.particles = new ParticleSystem(this.scene);
        this.bike = new BikeModel(this.scene);
        this.physics = new BikePhysics();
        this.city = new CityManager(this.scene);
        this.traffic = new TrafficManager(this.scene);

        // 6. Event listeners
        this.setupInputs();
        window.addEventListener('resize', () => this.onResize());

        // 7. Iniciar loop de renderização
        this.applyTimeOfDay();
        this.animate();

        console.log("Game de Grau carregado e rodando!");
    }

    setupLighting() {
        this.ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(this.ambientLight);

        this.hemiLight = new THREE.HemisphereLight(0xffddaa, 0x444455, 0.5);
        this.scene.add(this.hemiLight);

        this.dirLight = new THREE.DirectionalLight(0xffaa55, 1.6);
        this.dirLight.position.set(40, 60, -30);
        this.dirLight.castShadow = true;
        this.dirLight.shadow.mapSize.width = 2048;
        this.dirLight.shadow.mapSize.height = 2048;
        this.dirLight.shadow.camera.near = 1;
        this.dirLight.shadow.camera.far = 160;
        this.dirLight.shadow.camera.left = -25;
        this.dirLight.shadow.camera.right = 25;
        this.dirLight.shadow.camera.top = 25;
        this.dirLight.shadow.camera.bottom = -25;
        this.scene.add(this.dirLight);
    }

    setTimeOfDay(time) {
        this.timeOfDay = time;
        this.applyTimeOfDay();
    }

    applyTimeOfDay() {
        if (this.timeOfDay === 0) {
            // DIA ENSOLARADO
            this.scene.background.setHex(0x7ec8e3);
            this.scene.fog.color.setHex(0x9bd8eb);
            this.scene.fog.density = 0.005;
            this.ambientLight.intensity = 0.7;
            this.ambientLight.color.setHex(0xffffff);
            this.dirLight.intensity = 1.8;
            this.dirLight.color.setHex(0xffffff);
            this.dirLight.position.set(30, 80, 40);
            if (this.bike.headlightSpot) this.bike.headlightSpot.intensity = 0.5;
        } else if (this.timeOfDay === 1) {
            // PÔR DO SOL DOURADO (Estilo Motovlog SP / RJ)
            this.scene.background.setHex(0xe26a2c);
            this.scene.fog.color.setHex(0xd46830);
            this.scene.fog.density = 0.007;
            this.ambientLight.intensity = 0.5;
            this.ambientLight.color.setHex(0xffbb88);
            this.dirLight.intensity = 2.0;
            this.dirLight.color.setHex(0xff8833);
            this.dirLight.position.set(50, 40, -40);
            if (this.bike.headlightSpot) this.bike.headlightSpot.intensity = 1.8;
        } else if (this.timeOfDay === 2) {
            // NOITE NEON
            this.scene.background.setHex(0x0a0c16);
            this.scene.fog.color.setHex(0x0e111f);
            this.scene.fog.density = 0.008;
            this.ambientLight.intensity = 0.25;
            this.ambientLight.color.setHex(0x334466);
            this.dirLight.intensity = 0.3;
            this.dirLight.color.setHex(0x5577bb);
            this.dirLight.position.set(20, 50, 20);
            if (this.bike.headlightSpot) this.bike.headlightSpot.intensity = 3.5;
        }
    }

    setupInputs() {
        const startAudio = () => {
            if (window.soundEngine) {
                window.soundEngine.init();
                window.soundEngine.resume();
            }
        };

        // Teclado
        window.addEventListener('keydown', (e) => {
            startAudio();
            const key = e.key.toLowerCase();

            if (key === 'w' || key === 'arrowup') this.inputs.throttle = true;
            if (key === 's' || key === 'arrowdown') this.inputs.brake = true;
            if (key === 'a' || key === 'arrowleft') this.inputs.steerLeft = true;
            if (key === 'd' || key === 'arrowright') this.inputs.steerRight = true;
            if (key === ' ' || key === 'spacebar') {
                this.inputs.rearBrake = true;
                e.preventDefault();
            }
            if (key === 'shift') {
                this.inputs.pullWheelie = true;
                e.preventDefault();
            }
            if (key === 'x') this.inputs.corteGiro = true;
            if (key === 'e') this.inputs.trick1 = true;

            // Troca de Câmera
            if (key === 'c') {
                this.cameraMode = (this.cameraMode + 1) % 3;
            }
            // Troca de Clima
            if (key === 't') {
                this.setTimeOfDay((this.timeOfDay + 1) % 3);
            }
            // Rádio Funk
            if (key === 'm') {
                if (window.soundEngine) {
                    const isPlaying = window.soundEngine.toggleRadio();
                    const btn = document.getElementById('radio-btn');
                    if (btn) btn.classList.toggle('active', isPlaying);
                }
            }
            // Renascer
            if (key === 'r') {
                this.respawn();
            }
        });

        window.addEventListener('keyup', (e) => {
            const key = e.key.toLowerCase();
            if (key === 'w' || key === 'arrowup') this.inputs.throttle = false;
            if (key === 's' || key === 'arrowdown') this.inputs.brake = false;
            if (key === 'a' || key === 'arrowleft') this.inputs.steerLeft = false;
            if (key === 'd' || key === 'arrowright') this.inputs.steerRight = false;
            if (key === ' ' || key === 'spacebar') this.inputs.rearBrake = false;
            if (key === 'shift') this.inputs.pullWheelie = false;
            if (key === 'x') this.inputs.corteGiro = false;
            if (key === 'e') this.inputs.trick1 = false;
        });

        // Controles de Toque / Touch Mobile
        const bindButton = (id, prop) => {
            const btn = document.getElementById(id);
            if (!btn) return;

            const handleDown = (e) => {
                e.preventDefault();
                startAudio();
                this.inputs[prop] = true;
                btn.classList.add('pressed');
            };
            const handleUp = (e) => {
                e.preventDefault();
                this.inputs[prop] = false;
                btn.classList.remove('pressed');
            };

            btn.addEventListener('touchstart', handleDown, { passive: false });
            btn.addEventListener('touchend', handleUp, { passive: false });
            btn.addEventListener('mousedown', handleDown);
            btn.addEventListener('mouseup', handleUp);
            btn.addEventListener('mouseleave', handleUp);
        };

        bindButton('btn-gas', 'throttle');
        bindButton('btn-brake', 'brake');
        bindButton('btn-rear-brake', 'rearBrake');
        bindButton('btn-wheelie', 'pullWheelie');
        bindButton('btn-cut', 'corteGiro');
        bindButton('btn-left', 'steerLeft');
        bindButton('btn-right', 'steerRight');
        bindButton('btn-trick', 'trick1');

        // Botões de interface do topo
        const btnCam = document.getElementById('camera-btn');
        if (btnCam) btnCam.addEventListener('click', () => {
            this.cameraMode = (this.cameraMode + 1) % 3;
        });

        const btnTime = document.getElementById('time-btn');
        if (btnTime) btnTime.addEventListener('click', () => {
            this.setTimeOfDay((this.timeOfDay + 1) % 3);
        });

        const btnRadio = document.getElementById('radio-btn');
        if (btnRadio) btnRadio.addEventListener('click', () => {
            startAudio();
            if (window.soundEngine) {
                const isPlaying = window.soundEngine.toggleRadio();
                btnRadio.classList.toggle('active', isPlaying);
            }
        });

        const btnMute = document.getElementById('mute-btn');
        if (btnMute) btnMute.addEventListener('click', () => {
            startAudio();
            if (window.soundEngine) {
                const muted = window.soundEngine.toggleMute();
                btnMute.textContent = muted ? '🔇' : '🔊';
            }
        });

        const btnRespawn = document.getElementById('btn-respawn');
        if (btnRespawn) btnRespawn.addEventListener('click', () => this.respawn());

        const modalRespawn = document.getElementById('modal-respawn-btn');
        if (modalRespawn) modalRespawn.addEventListener('click', () => this.respawn());
        if (this.crashModal) this.crashModal.addEventListener('click', () => this.respawn());

        // Seletor de cores da moto na garagem
        const colorPills = document.querySelectorAll('.color-pill');
        colorPills.forEach(pill => {
            pill.addEventListener('click', () => {
                colorPills.forEach(p => p.classList.remove('selected'));
                pill.classList.add('selected');
                const color = parseInt(pill.getAttribute('data-color'), 16);
                this.bike.setTankColor(color);
            });
        });

        // Clique inicial para liberar áudio em navegadores modernos
        window.addEventListener('click', startAudio, { once: true });
    }

    respawn() {
        this.physics.reset();
        this.bike.mesh.position.set(0, 0, this.physics.z);
        this.bike.mesh.rotation.set(0, 0, 0);
        if (this.hudTrick) {
            this.hudTrick.textContent = '';
            this.hudTrick.style.opacity = '0';
            this.hudTrick.style.transform = 'scale(0.9)';
        }
        if (this.crashModal) this.crashModal.style.display = 'none';
        this.cameraShake = 0;
    }

    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    updateCamera(dt) {
        const bikePos = this.bike.mesh.position;
        const wheelie = this.physics.wheelieAngle;
        const speed = this.physics.speed;

        // Tremor de câmera quando raspa a rabeta ou cai
        let shakeOffset = new THREE.Vector3();
        if (this.physics.isScraping) {
            this.cameraShake = THREE.MathUtils.lerp(this.cameraShake, 0.15, 0.2);
        } else {
            this.cameraShake = THREE.MathUtils.lerp(this.cameraShake, 0, 0.1);
        }

        if (this.cameraShake > 0.005) {
            shakeOffset.set(
                (Math.random() - 0.5) * this.cameraShake,
                (Math.random() - 0.5) * this.cameraShake,
                (Math.random() - 0.5) * this.cameraShake
            );
        }

        if (this.cameraMode === 0) {
            // CÂMERA 3ª PESSOA DINÂMICA
            // Se abaixa e se afasta proporcionalmente ao grau e à velocidade
            const targetCamZ = bikePos.z - 4.4 - (speed * 0.035);
            const targetCamY = 1.7 + Math.sin(wheelie) * 0.6;
            const targetCamX = bikePos.x * 0.45;

            this.camera.position.x += (targetCamX - this.camera.position.x) * 10 * dt;
            this.camera.position.y += (targetCamY - this.camera.position.y) * 8 * dt;
            this.camera.position.z += (targetCamZ - this.camera.position.z) * 16 * dt;

            this.camera.position.add(shakeOffset);

            // Olha para a moto / guidão
            const lookTarget = new THREE.Vector3(
                bikePos.x * 0.7,
                bikePos.y + 0.9 + Math.sin(wheelie) * 0.4,
                bikePos.z + 2.5
            );
            this.camera.lookAt(lookTarget);

        } else if (this.cameraMode === 1) {
            // CÂMERA 1ª PESSOA MOTOVLOG (Dentro do Capacete do Piloto)
            const headWorldPos = new THREE.Vector3();
            if (this.bike.head) {
                this.bike.head.getWorldPosition(headWorldPos);
            } else {
                headWorldPos.set(bikePos.x, bikePos.y + 1.25, bikePos.z);
            }

            this.camera.position.copy(headWorldPos);
            this.camera.position.y += 0.05;
            this.camera.position.z += 0.1;
            this.camera.position.add(shakeOffset);

            // Alvo de visão à frente da moto
            const forwardLook = new THREE.Vector3(
                bikePos.x + Math.sin(-this.physics.steerAngle) * 3,
                headWorldPos.y + (this.physics.isWheelie ? 0.2 : -0.1),
                bikePos.z + 18
            );
            this.camera.lookAt(forwardLook);

        } else if (this.cameraMode === 2) {
            // CÂMERA LATERAL DE AÇÃO (Pega o Grau de perfil)
            const targetCamX = bikePos.x - 4.2;
            const targetCamY = 1.3 + Math.sin(wheelie) * 0.4;
            const targetCamZ = bikePos.z - 0.5;

            this.camera.position.set(targetCamX, targetCamY, targetCamZ).add(shakeOffset);
            this.camera.lookAt(bikePos.x, bikePos.y + 0.8, bikePos.z + 0.5);
        }
    }

    updateHUD() {
        const speedKmh = Math.round(this.physics.speed * 3.6);
        if (this.hudSpeed) this.hudSpeed.textContent = speedKmh;

        const rpm = Math.round(this.physics.rpm);
        if (this.hudRpm) this.hudRpm.textContent = rpm;

        const rpmPercent = Math.min(100, Math.max(0, (rpm / this.physics.maxRpm) * 100));
        if (this.hudRpmBar) {
            this.hudRpmBar.style.width = rpmPercent + '%';
            this.hudRpmBar.classList.toggle('redline', this.physics.isRedline);
        }

        if (this.hudGear) {
            this.hudGear.textContent = this.physics.speed < 0.5 && this.inputs.rearBrake ? 'N' : this.physics.gear;
        }

        if (this.hudScore) this.hudScore.textContent = this.physics.score.toLocaleString();

        if (this.hudCombo) {
            this.hudCombo.textContent = this.physics.comboMultiplier > 1 ? `x${this.physics.comboMultiplier} COMBO` : '';
            this.hudCombo.classList.toggle('active', this.physics.comboMultiplier > 2);
        }

        if (this.hudTrick) {
            if (this.physics.trickName) {
                this.hudTrick.textContent = this.physics.trickName;
                this.hudTrick.style.opacity = '1';
                this.hudTrick.style.transform = 'scale(1.1)';
            } else {
                this.hudTrick.style.opacity = '0';
                this.hudTrick.style.transform = 'scale(0.9)';
            }
        }

        // Ponteiro de ângulo do grau
        if (this.hudAngleNeedle) {
            const angleDeg = (this.physics.wheelieAngle * 180) / Math.PI;
            // Transforma 0° a 90° em rotação visual da agulha (-60deg a +60deg)
            const needleRotation = -60 + (angleDeg / 90) * 120;
            this.hudAngleNeedle.style.transform = `rotate(${needleRotation}deg)`;
        }

        // Tela de tombo
        if (this.physics.isCrashed && this.crashModal) {
            this.crashModal.style.display = 'flex';
            if (this.crashText) this.crashText.textContent = this.physics.crashReason;
        } else if (!this.physics.isCrashed && this.crashModal && this.crashModal.style.display === 'flex') {
            this.crashModal.style.display = 'none';
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const dt = Math.min(this.clock.getDelta(), 0.05); // Proteção contra saltos de frame

        // 1. Altura do quebra-molas
        const bumpHeight = this.city.getBumpHeightAt(this.physics.z);

        // 2. Atualizar física da moto
        this.physics.update(dt, this.inputs, bumpHeight);

        // 3. Atualizar modelo 3D da moto
        this.bike.mesh.position.set(this.physics.x, this.physics.y, this.physics.z);
        this.bike.update(
            this.physics.speed,
            this.physics.wheelieAngle,
            this.physics.steerAngle,
            this.physics.leanAngle,
            this.physics.currentTrick
        );

        // 4. Efeitos de Partículas e Som
        if (this.physics.isScraping) {
            this.particles.emitSparks(this.bike.scrapePoint, { z: this.physics.speed }, 6);
            if (window.soundEngine) {
                window.soundEngine.setScraping(true, this.physics.scrapeIntensity);
            }
        } else {
            if (window.soundEngine) {
                window.soundEngine.setScraping(false);
            }
        }

        // Labareda no escapamento durante corte de giro
        if (this.physics.isRedline && (this.inputs.corteGiro || this.inputs.throttle)) {
            const bikeDir = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.bike.mesh.rotation.y);
            this.particles.emitFlames(this.bike.exhaustTip, bikeDir, 3);
        }

        // Fumaça de pneu em frenagens bruscas
        if (this.inputs.rearBrake && this.physics.speed > 8.0 && !this.physics.isWheelie) {
            this.particles.emitTireSmoke(this.bike.mesh.position, 2);
            if (Math.random() < 0.15 && window.soundEngine) {
                window.soundEngine.playTireSkid();
            }
        }

        this.particles.update(dt);

        // 5. Atualizar Áudio do Motor
        if (window.soundEngine) {
            const rpmRatio = this.physics.rpm / this.physics.maxRpm;
            const throttleVal = this.inputs.throttle ? 1.0 : (this.inputs.corteGiro ? 0.9 : 0.0);
            window.soundEngine.updateMotor(rpmRatio, throttleVal, this.physics.isRedline);
        }

        // 6. Atualizar Cidade e Trânsito
        this.city.update(this.physics.z);
        this.traffic.update(dt, this.physics.z);

        // Checar corredor (fininho) para bônus
        if (this.traffic.checkNearMiss(this.bike.mesh.position)) {
            this.physics.addTrickScore("TIRANDO FININHO NO CORREDOR!", 30);
        }

        // Checar colisão com carros usando a caixa física precisa da moto
        const bp = this.bike.mesh.position;
        const bikeBox = new THREE.Box3(
            new THREE.Vector3(bp.x - 0.35, bp.y + 0.1, bp.z - 0.75),
            new THREE.Vector3(bp.x + 0.35, bp.y + 1.25, bp.z + 0.75)
        );
        if (this.traffic.checkCollision(bikeBox)) {
            this.physics.triggerCrash("BATEU NO CARRO!");
        }

        // Mover a luz solar junto com o jogador para sombras perfeitas
        if (this.dirLight) {
            this.dirLight.position.z = this.physics.z + 40;
            this.dirLight.target.position.z = this.physics.z;
            this.dirLight.target.updateMatrixWorld();
        }

        // 7. Atualizar Câmera e HUD
        this.updateCamera(dt);
        this.updateHUD();

        // 8. Renderizar Cena
        this.renderer.render(this.scene, this.camera);
    }
}

// Inicializar quando a página carregar
window.addEventListener('DOMContentLoaded', () => {
    window.game = new Game();
});

