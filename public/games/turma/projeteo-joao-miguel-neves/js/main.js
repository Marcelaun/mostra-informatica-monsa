/**
 * Moto Xtreme 3D - Orquestrador Principal do Jogo
 * Configura Three.js, Câmeras dinâmicas, Loop de Jogo a 60FPS e Colisões.
 */
class Game {
    constructor() {
        this.container = document.getElementById('canvas-container');
        this.clock = new THREE.Clock();

        // Estados do Jogo
        this.isPlaying = false;
        this.isPaused = false;
        this.isCrashed = false;
        this.mode = 'highway';

        // Estatísticas da Partida
        this.score = 0;
        this.distance = 0;
        this.coins = 0;
        this.topSpeed = 0;
        this.wheelieTimer = 0;

        // Câmeras (0: Terceira Pessoa Chase, 1: Primeira Pessoa Cockpit, 2: Lateral Ação)
        this.cameraMode = 0;

        // Entradas do Teclado e Touch
        this.input = {
            throttle: false,
            brake: false,
            left: false,
            right: false,
            wheelie: false,
            nitro: false
        };

        this.initThree();
        this.initEntities();
        this.initControls();
        this.setupResizeListener();

        // Iniciar Loop de Renderização
        this.animate = this.animate.bind(this);
        requestAnimationFrame(this.animate);
    }

    initThree() {
        // Cena
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x101525, 0.0035);

        // Câmera
        this.camera = new THREE.PerspectiveCamera(
            68,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 3.2, -5.8);

        // Renderizador WebGL de Alta Performance
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.15;
        this.container.appendChild(this.renderer.domElement);

        // Iluminação
        const ambientLight = new THREE.AmbientLight(0xffeedd, 0.65);
        this.scene.add(ambientLight);

        // Luz Solar / Pôr do Sol
        this.dirLight = new THREE.DirectionalLight(0xff9944, 1.4);
        this.dirLight.position.set(30, 45, 50);
        this.dirLight.castShadow = true;
        this.dirLight.shadow.mapSize.width = 1024;
        this.dirLight.shadow.mapSize.height = 1024;
        this.dirLight.shadow.camera.near = 0.5;
        this.dirLight.shadow.camera.far = 160;
        this.dirLight.shadow.camera.left = -20;
        this.dirLight.shadow.camera.right = 20;
        this.dirLight.shadow.camera.top = 20;
        this.dirLight.shadow.camera.bottom = -20;
        this.scene.add(this.dirLight);

        // Luz de preenchimento azulada para contraste cyberpunk
        const fillLight = new THREE.DirectionalLight(0x00aaff, 0.7);
        fillLight.position.set(-30, 20, -30);
        this.scene.add(fillLight);
    }

    initEntities() {
        this.ui = new UIManager();
        this.world = new WorldManager(this.scene, this.mode);
        this.bike = new Motorcycle(this.scene, 0xff1053);
        this.physics = new BikePhysics();
    }

    setMode(mode) {
        this.mode = mode;
        if (this.world) {
            this.world.setMode(mode);
        }
    }

    startGame() {
        if (window.soundSystem) {
            window.soundSystem.init();
            window.soundSystem.resume();
        }

        this.isPlaying = true;
        this.isPaused = false;
        this.isCrashed = false;
        this.score = 0;
        this.distance = 0;
        this.coins = 0;
        this.topSpeed = 0;

        this.physics.reset();
        this.world.resetWorld();
        this.clock.start();
    }

    restartGame() {
        this.startGame();
    }

    returnToMenu() {
        this.isPlaying = false;
        this.isPaused = false;
        this.physics.reset();
        if (window.soundSystem) {
            window.soundSystem.updateEngine(0, false, false, false);
        }
    }

    togglePause() {
        if (!this.isPlaying || this.isCrashed) return false;
        this.isPaused = !this.isPaused;
        if (this.isPaused) {
            if (window.soundSystem) {
                window.soundSystem.updateEngine(0, false, false, false);
            }
        }
        return this.isPaused;
    }

    switchCamera() {
        this.cameraMode = (this.cameraMode + 1) % 3;
    }

    initControls() {
        // Controles de Teclado
        window.addEventListener('keydown', (e) => {
            if (e.repeat) return;
            switch (e.code) {
                case 'KeyW':
                case 'ArrowUp':
                    this.input.throttle = true;
                    break;
                case 'KeyS':
                case 'ArrowDown':
                    this.input.brake = true;
                    break;
                case 'KeyA':
                case 'ArrowLeft':
                    this.input.left = true;
                    break;
                case 'KeyD':
                case 'ArrowRight':
                    this.input.right = true;
                    break;
                case 'Space':
                    this.input.wheelie = true;
                    e.preventDefault();
                    break;
                case 'ShiftLeft':
                case 'ShiftRight':
                    this.input.nitro = true;
                    break;
                case 'KeyC':
                    this.switchCamera();
                    break;
                case 'KeyP':
                    this.ui.btnPause.click();
                    break;
                case 'KeyM':
                    this.ui.btnSound.click();
                    break;
            }
        });

        window.addEventListener('keyup', (e) => {
            switch (e.code) {
                case 'KeyW':
                case 'ArrowUp':
                    this.input.throttle = false;
                    break;
                case 'KeyS':
                case 'ArrowDown':
                    this.input.brake = false;
                    break;
                case 'KeyA':
                case 'ArrowLeft':
                    this.input.left = false;
                    break;
                case 'KeyD':
                case 'ArrowRight':
                    this.input.right = false;
                    break;
                case 'Space':
                    this.input.wheelie = false;
                    break;
                case 'ShiftLeft':
                case 'ShiftRight':
                    this.input.nitro = false;
                    break;
            }
        });

        // Controles Touch em Tela
        const bindTouch = (id, prop) => {
            const el = document.getElementById(id);
            if (!el) return;
            const start = (e) => { e.preventDefault(); this.input[prop] = true; };
            const end = (e) => { e.preventDefault(); this.input[prop] = false; };
            el.addEventListener('touchstart', start, { passive: false });
            el.addEventListener('touchend', end, { passive: false });
            el.addEventListener('touchcancel', end, { passive: false });
            el.addEventListener('mousedown', start);
            el.addEventListener('mouseup', end);
            el.addEventListener('mouseleave', end);
        };

        bindTouch('touch-gas-btn', 'throttle');
        bindTouch('touch-brake-btn', 'brake');
        bindTouch('touch-left-btn', 'left');
        bindTouch('touch-right-btn', 'right');
        bindTouch('touch-wheelie-btn', 'wheelie');
        bindTouch('touch-nitro-btn', 'nitro');
    }

    setupResizeListener() {
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    updateCamera(delta) {
        const bikePos = this.physics.position;
        const currentSpeedKmh = this.physics.getSpeedKmh();

        // Ajuste dinâmico de FOV com base na velocidade e nitro
        const targetFov = 68 + (currentSpeedKmh / 350) * 22 + (this.physics.nitroActive ? 12 : 0);
        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, delta * 5);
        this.camera.updateProjectionMatrix();

        if (this.cameraMode === 0) {
            // MODO 0: Terceira Pessoa (Chase Cam)
            const targetCamPos = new THREE.Vector3(
                bikePos.x * 0.75,
                bikePos.y + 2.7,
                bikePos.z - 5.8
            );
            this.camera.position.lerp(targetCamPos, delta * 14);

            const lookAtTarget = new THREE.Vector3(
                bikePos.x * 0.9,
                bikePos.y + 1.2,
                bikePos.z + 12
            );
            this.camera.lookAt(lookAtTarget);

        } else if (this.cameraMode === 1) {
            // MODO 1: Primeira Pessoa (Cockpit / Guidão)
            const targetCamPos = new THREE.Vector3(
                bikePos.x,
                bikePos.y + 1.45,
                bikePos.z + 0.35
            );
            this.camera.position.copy(targetCamPos);

            const lookAtTarget = new THREE.Vector3(
                bikePos.x,
                bikePos.y + 1.2,
                bikePos.z + 25
            );
            this.camera.lookAt(lookAtTarget);

        } else {
            // MODO 2: Lateral de Ação
            const targetCamPos = new THREE.Vector3(
                bikePos.x + 4.5,
                bikePos.y + 2.0,
                bikePos.z - 2.0
            );
            this.camera.position.lerp(targetCamPos, delta * 12);

            const lookAtTarget = new THREE.Vector3(
                bikePos.x,
                bikePos.y + 0.8,
                bikePos.z + 4.0
            );
            this.camera.lookAt(lookAtTarget);
        }

        // Fazer a luz solar acompanhar o jogador pela pista
        this.dirLight.position.set(bikePos.x + 30, 45, bikePos.z + 40);
        this.dirLight.target.position.set(bikePos.x, 0, bikePos.z);
    }

    handleCollisionsAndStunts(delta) {
        const bikePos = this.physics.position;
        const currentSpeedKmh = this.physics.getSpeedKmh();

        // 1. Colisão com Tráfego
        const collidedCar = this.world.checkCarCollision(bikePos, this.physics.collisionBox);
        if (collidedCar && !this.isCrashed) {
            this.triggerCrash();
            return;
        }

        // 2. Bônus de Tirante / Quase Colisão (Near Miss)
        if (this.world.checkNearMiss(bikePos, this.physics.collisionBox, this.physics.speed)) {
            const nearMissPts = 300;
            this.score += nearMissPts;
            this.physics.nitroAmount = Math.min(100, this.physics.nitroAmount + 15);
            this.ui.showStuntToast("NEAR MISS!", nearMissPts);
            if (window.soundSystem) window.soundSystem.playStuntSound();
        }

        // 3. Coleta de Moedas
        if (this.world.checkCoinPickup(bikePos)) {
            this.coins += 1;
            this.score += 150;
            this.physics.nitroAmount = Math.min(100, this.physics.nitroAmount + 10);
            if (window.soundSystem) window.soundSystem.playCoinSound();
        }

        // 4. Salto em Rampas
        const ramp = this.world.checkRampCollision(bikePos);
        if (ramp) {
            this.physics.launchFromRamp();
            const jumpPts = 450;
            this.score += jumpPts;
            this.ui.showStuntToast("SALTO RADICAL!", jumpPts);
            if (window.soundSystem) window.soundSystem.playStuntSound();
        }

        // 5. Bônus Contínuo de Empinar (Wheelie)
        if (this.physics.isWheelie && currentSpeedKmh > 30) {
            this.wheelieTimer += delta;
            if (this.wheelieTimer >= 0.7) {
                const wheeliePts = 200;
                this.score += wheeliePts;
                this.ui.showStuntToast("WHEELIE!", wheeliePts);
                this.wheelieTimer = 0;
            }
        } else {
            this.wheelieTimer = 0;
        }
    }

    triggerCrash() {
        this.isCrashed = true;
        this.isPlaying = false;

        if (window.soundSystem) {
            window.soundSystem.playCrashSound();
        }

        this.ui.triggerCrashFlash();

        setTimeout(() => {
            this.ui.showGameOver({
                distance: this.distance,
                topSpeed: this.topSpeed,
                coins: this.coins,
                score: this.score
            }, "Você bateu no trânsito em alta velocidade!");
        }, 600);
    }

    animate() {
        requestAnimationFrame(this.animate);

        const delta = Math.min(this.clock.getDelta(), 0.1);

        if (this.isPlaying && !this.isPaused && !this.isCrashed) {
            // 1. Atualizar Física
            this.physics.update(delta, this.input);

            // 2. Atualizar Modelo 3D da Moto
            this.bike.mesh.position.copy(this.physics.position);
            this.bike.update(
                delta,
                this.physics.speed,
                this.physics.leanAngle,
                this.physics.wheelieRatio,
                this.input.brake,
                this.physics.nitroActive
            );

            // 3. Atualizar Mundo e Tráfego
            this.world.update(this.physics.position.z, delta);

            // 4. Verificar Colisões e Manobras
            this.handleCollisionsAndStunts(delta);

            // 5. Atualizar Estatísticas da Corrida
            this.distance = this.physics.position.z;
            const currentSpeedKmh = this.physics.getSpeedKmh();
            if (currentSpeedKmh > this.topSpeed) {
                this.topSpeed = currentSpeedKmh;
            }
            this.score += Math.round(this.physics.speed * delta * 2);

            // 6. Atualizar Áudio Procedural
            if (window.soundSystem) {
                window.soundSystem.updateEngine(
                    this.physics.rpmRatio,
                    this.input.throttle,
                    this.input.brake,
                    this.physics.nitroActive
                );
            }

            // 7. Atualizar Câmera e HUD
            this.updateCamera(delta);

            this.ui.updateHUD({
                speedKmh: currentSpeedKmh,
                gear: this.physics.currentGear,
                rpmRatio: this.physics.rpmRatio,
                nitroAmount: this.physics.nitroAmount,
                isNitro: this.physics.nitroActive,
                distance: this.distance,
                score: this.score,
                coins: this.coins
            });
        } else if (!this.isPlaying) {
            // Animação de fundo no menu: câmera orbitando suavemente a moto
            const time = performance.now() * 0.0008;
            this.camera.position.set(
                Math.sin(time) * 4.5,
                1.8 + Math.cos(time * 0.5) * 0.3,
                Math.cos(time) * 4.5
            );
            this.camera.lookAt(0, 0.8, 0);
        }

        // Renderizar Cena
        this.renderer.render(this.scene, this.camera);
    }
}

// Inicializar quando a janela carregar
window.addEventListener('DOMContentLoaded', () => {
    window.game = new Game();
});
