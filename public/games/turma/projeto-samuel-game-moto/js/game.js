// CyberMoto 3D - Main Game Engine, Garage Customization & Controller
import * as THREE from 'three';
import { Bike, BIKE_CONFIGS, COLOR_PALETTES, RIM_PALETTES, NEON_UNDERGLOW_OPTIONS } from './bike.js';
import { World } from './world.js';
import { TrafficManager } from './traffic.js';
import { ParticleSystem } from './particles.js';
import { SoundFX } from './audio.js';

export class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.state = 'MENU'; // MENU, PLAYING, PAUSED, GAMEOVER, GARAGE
        this.gameMode = 'traffic'; // 'traffic', 'time_attack', 'free'
        this.currentGarageTab = 'bikes'; // 'bikes', 'custom', 'upgrades'

        // Three.js Core
        this.renderer = null;
        this.scene = null;
        this.camera = null;
        this.clock = new THREE.Clock();

        // Subsystems
        this.bike = null;
        this.world = null;
        this.traffic = null;
        this.particles = null;
        this.sound = new SoundFX();

        // Game Metrics & Economy
        this.score = 0;
        this.distance = 0;
        this.coins = parseInt(localStorage.getItem('cybermoto_coins') || '1500', 10);
        this.highScore = parseInt(localStorage.getItem('cybermoto_highscore') || '0', 10);
        this.combo = 1;
        this.comboTimer = 0;
        this.timeRemaining = 60;
        this.selectedBikeIndex = parseInt(localStorage.getItem('cybermoto_bike') || '0', 10);

        // Garage 3D Showroom Drag Rotation
        this.isDraggingShowroom = false;
        this.prevMouseX = 0;
        this.showroomRotSpeed = 0.6;

        // Camera Settings
        this.cameraMode = 'THIRD_PERSON'; // 'THIRD_PERSON', 'FIRST_PERSON'
        this.camShake = 0;
        this.targetFov = 65;

        // Inputs
        this.input = {
            throttle: false,
            brake: false,
            left: false,
            right: false,
            nitro: false,
            wheelie: false
        };

        this.initThree();
        this.initGameEntities();
        this.initInputListeners();
        this.initGarageInteraction();
        this.initUI();

        // Start render loop
        this.animate = this.animate.bind(this);
        requestAnimationFrame(this.animate);
    }

    initThree() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a14);

        this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1200);
        this.camera.position.set(0, 3.2, 5.5);

        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.15;

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    initGameEntities() {
        this.world = new World(this.scene);
        this.bike = new Bike(this.scene, BIKE_CONFIGS[this.selectedBikeIndex]);
        this.traffic = new TrafficManager(this.scene);
        this.particles = new ParticleSystem(this.scene);
    }

    initInputListeners() {
        // Keyboard controls
        window.addEventListener('keydown', (e) => {
            if (['ArrowUp', 'KeyW'].includes(e.code)) this.input.throttle = true;
            if (['ArrowDown', 'KeyS'].includes(e.code)) this.input.brake = true;
            if (['ArrowLeft', 'KeyA'].includes(e.code)) this.input.left = true;
            if (['ArrowRight', 'KeyD'].includes(e.code)) this.input.right = true;
            if (['ShiftLeft', 'ShiftRight'].includes(e.code)) this.input.nitro = true;
            if (e.code === 'Space') this.input.wheelie = true;

            if (e.code === 'KeyC') this.toggleCamera();
            if (e.code === 'KeyP' || e.code === 'Escape') this.togglePause();
        });

        window.addEventListener('keyup', (e) => {
            if (['ArrowUp', 'KeyW'].includes(e.code)) this.input.throttle = false;
            if (['ArrowDown', 'KeyS'].includes(e.code)) this.input.brake = false;
            if (['ArrowLeft', 'KeyA'].includes(e.code)) this.input.left = false;
            if (['ArrowRight', 'KeyD'].includes(e.code)) this.input.right = false;
            if (['ShiftLeft', 'ShiftRight'].includes(e.code)) this.input.nitro = false;
            if (e.code === 'Space') this.input.wheelie = false;
        });

        // Touch Controls
        const bindTouch = (id, key) => {
            const btn = document.getElementById(id);
            if (!btn) return;
            const start = (e) => { e.preventDefault(); this.input[key] = true; };
            const end = (e) => { e.preventDefault(); this.input[key] = false; };
            btn.addEventListener('touchstart', start, { passive: false });
            btn.addEventListener('touchend', end, { passive: false });
            btn.addEventListener('mousedown', start);
            btn.addEventListener('mouseup', end);
            btn.addEventListener('mouseleave', end);
        };

        bindTouch('btn-gas', 'throttle');
        bindTouch('btn-brake', 'brake');
        bindTouch('btn-left', 'left');
        bindTouch('btn-right', 'right');
        bindTouch('btn-nitro', 'nitro');
        bindTouch('btn-wheelie', 'wheelie');

        document.getElementById('btn-cam-switch')?.addEventListener('click', () => this.toggleCamera());
    }

    initGarageInteraction() {
        // Drag to rotate 3D bike in Showroom
        const startDrag = (x) => {
            if (this.state === 'MENU' || this.state === 'GARAGE') {
                this.isDraggingShowroom = true;
                this.prevMouseX = x;
            }
        };

        const moveDrag = (x) => {
            if (this.isDraggingShowroom && this.bike && this.bike.mesh) {
                const deltaX = x - this.prevMouseX;
                this.bike.mesh.rotation.y += deltaX * 0.008;
                this.prevMouseX = x;
            }
        };

        const endDrag = () => {
            this.isDraggingShowroom = false;
        };

        window.addEventListener('mousedown', (e) => startDrag(e.clientX));
        window.addEventListener('mousemove', (e) => moveDrag(e.clientX));
        window.addEventListener('mouseup', endDrag);

        window.addEventListener('touchstart', (e) => {
            if (e.touches.length > 0) startDrag(e.touches[0].clientX);
        }, { passive: true });

        window.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0) moveDrag(e.touches[0].clientX);
        }, { passive: true });

        window.addEventListener('touchend', endDrag);
    }

    initUI() {
        document.getElementById('btn-start-game')?.addEventListener('click', () => this.startGame('traffic'));
        document.getElementById('btn-time-attack')?.addEventListener('click', () => this.startGame('time_attack'));
        document.getElementById('btn-free-ride')?.addEventListener('click', () => this.startGame('free'));
        document.getElementById('btn-open-garage')?.addEventListener('click', () => this.openGarage());
        document.getElementById('btn-close-garage')?.addEventListener('click', () => this.closeGarage());
        document.getElementById('btn-resume')?.addEventListener('click', () => this.togglePause());
        document.getElementById('btn-restart')?.addEventListener('click', () => this.restartGame());
        document.getElementById('btn-menu')?.addEventListener('click', () => this.returnToMenu());
        document.getElementById('btn-audio-toggle')?.addEventListener('click', () => this.toggleAudio());

        // Garage Tabs
        document.getElementById('tab-btn-bikes')?.addEventListener('click', () => this.switchGarageTab('bikes'));
        document.getElementById('tab-btn-custom')?.addEventListener('click', () => this.switchGarageTab('custom'));
        document.getElementById('tab-btn-upgrades')?.addEventListener('click', () => this.switchGarageTab('upgrades'));

        this.updateGarageUI();
        this.updateHUDStats();
    }

    switchGarageTab(tab) {
        this.currentGarageTab = tab;
        ['bikes', 'custom', 'upgrades'].forEach(t => {
            const btn = document.getElementById(`tab-btn-${t}`);
            const pane = document.getElementById(`garage-tab-${t}`);
            if (btn && pane) {
                if (t === tab) {
                    btn.classList.add('active');
                    pane.classList.add('active');
                } else {
                    btn.classList.remove('active');
                    pane.classList.remove('active');
                }
            }
        });
        this.updateGarageUI();
    }

    startGame(mode = 'traffic') {
        this.sound.init();
        this.sound.resume();
        this.sound.startEngine();
        this.sound.startSynthwaveMusic();

        this.gameMode = mode;
        this.state = 'PLAYING';
        this.score = 0;
        this.distance = 0;
        this.combo = 1;
        this.comboTimer = 0;
        this.timeRemaining = mode === 'time_attack' ? 55 : 0;

        this.bike.reset(0, 0);
        this.traffic.spawnInitialTraffic(this.bike.position.z);

        // Hide menus, show HUD
        document.getElementById('main-menu')?.classList.add('hidden');
        document.getElementById('garage-modal')?.classList.add('hidden');
        document.getElementById('game-over-modal')?.classList.add('hidden');
        document.getElementById('pause-modal')?.classList.add('hidden');
        document.getElementById('game-hud')?.classList.remove('hidden');

        const timeHud = document.getElementById('hud-timer-container');
        if (timeHud) {
            timeHud.style.display = mode === 'time_attack' ? 'flex' : 'none';
        }
    }

    togglePause() {
        if (this.state === 'PLAYING') {
            this.state = 'PAUSED';
            this.sound.stopEngine();
            document.getElementById('pause-modal')?.classList.remove('hidden');
        } else if (this.state === 'PAUSED') {
            this.state = 'PLAYING';
            this.sound.startEngine();
            document.getElementById('pause-modal')?.classList.add('hidden');
        }
    }

    openGarage() {
        this.state = 'GARAGE';
        document.getElementById('main-menu')?.classList.add('hidden');
        document.getElementById('garage-modal')?.classList.remove('hidden');
        this.switchGarageTab('bikes');
    }

    closeGarage() {
        this.state = 'MENU';
        document.getElementById('garage-modal')?.classList.add('hidden');
        document.getElementById('main-menu')?.classList.remove('hidden');
    }

    updateGarageUI() {
        const coinsEl = document.getElementById('garage-coin-count');
        if (coinsEl) coinsEl.innerText = this.coins.toLocaleString();

        if (this.currentGarageTab === 'bikes') {
            this.renderGarageBikes();
        } else if (this.currentGarageTab === 'custom') {
            this.renderCustomizationPalettes();
        } else if (this.currentGarageTab === 'upgrades') {
            this.renderUpgradesList();
        }
    }

    renderGarageBikes() {
        const container = document.getElementById('garage-bikes-list');
        if (!container) return;
        container.innerHTML = '';

        BIKE_CONFIGS.forEach((cfg, idx) => {
            const card = document.createElement('div');
            card.className = `garage-card ${this.selectedBikeIndex === idx ? 'selected' : ''}`;
            const isUnlocked = cfg.price <= 0 || (localStorage.getItem(`cybermoto_unlocked_${cfg.id}`) === 'true') || idx === 0;

            card.innerHTML = `
                <div class="card-badge">${cfg.category}</div>
                <h3>${cfg.name}</h3>
                <p class="card-desc">${cfg.desc}</p>
                <div class="stat-row"><span>Velocidade Máxima:</span><b>${cfg.topSpeed} km/h</b></div>
                <div class="stat-row"><span>Aceleração:</span><b>${cfg.accel}</b></div>
                <div class="stat-row"><span>Dirigibilidade:</span><b>${cfg.handling}</b></div>
                <div class="stat-row"><span>Tanque Nitro:</span><b>${cfg.nitroMax}</b></div>
                <div class="card-action">
                    ${isUnlocked 
                        ? `<button class="btn-select ${this.selectedBikeIndex === idx ? 'active' : ''}">${this.selectedBikeIndex === idx ? 'EQUIPADA' : 'EQUIPAR'}</button>` 
                        : `<button class="btn-buy" ${this.coins < cfg.price ? 'disabled' : ''}>COMPRAR 🪙 ${cfg.price}</button>`
                    }
                </div>
            `;

            card.querySelector('.btn-select')?.addEventListener('click', () => {
                this.selectedBikeIndex = idx;
                localStorage.setItem('cybermoto_bike', idx);
                this.bike.setBikeConfig(BIKE_CONFIGS[idx]);
                this.updateGarageUI();
            });

            card.querySelector('.btn-buy')?.addEventListener('click', () => {
                if (this.coins >= cfg.price) {
                    this.coins -= cfg.price;
                    localStorage.setItem('cybermoto_coins', this.coins);
                    localStorage.setItem(`cybermoto_unlocked_${cfg.id}`, 'true');
                    this.selectedBikeIndex = idx;
                    localStorage.setItem('cybermoto_bike', idx);
                    this.bike.setBikeConfig(BIKE_CONFIGS[idx]);
                    this.sound.playPickup();
                    this.updateGarageUI();
                }
            });

            container.appendChild(card);
        });
    }

    renderCustomizationPalettes() {
        const bodyWrap = document.getElementById('palette-body-colors');
        const rimWrap = document.getElementById('palette-rim-colors');
        const neonWrap = document.getElementById('palette-neon-colors');

        if (!bodyWrap || !rimWrap || !neonWrap) return;

        bodyWrap.innerHTML = '';
        rimWrap.innerHTML = '';
        neonWrap.innerHTML = '';

        // 1. Body Colors
        COLOR_PALETTES.forEach(pal => {
            const btn = document.createElement('button');
            btn.className = `swatch-btn ${this.bike.config.color === pal.hex ? 'active' : ''}`;
            btn.style.backgroundColor = `#${pal.hex.toString(16).padStart(6, '0')}`;
            btn.title = pal.name;
            btn.addEventListener('click', () => {
                this.bike.setPaintColor(pal.hex);
                this.renderCustomizationPalettes();
            });
            bodyWrap.appendChild(btn);
        });

        // 2. Rim Colors
        RIM_PALETTES.forEach(pal => {
            const btn = document.createElement('button');
            btn.className = `swatch-btn ${this.bike.config.rimColor === pal.hex ? 'active' : ''}`;
            btn.style.backgroundColor = `#${pal.hex.toString(16).padStart(6, '0')}`;
            btn.title = pal.name;
            btn.addEventListener('click', () => {
                this.bike.setRimColor(pal.hex);
                this.renderCustomizationPalettes();
            });
            rimWrap.appendChild(btn);
        });

        // 3. Neon Underglow
        NEON_UNDERGLOW_OPTIONS.forEach(pal => {
            const btn = document.createElement('button');
            btn.className = `swatch-btn ${this.bike.config.neonUnderglow === pal.hex ? 'active' : ''}`;
            btn.style.backgroundColor = pal.hex === 0 ? '#111' : `#${pal.hex.toString(16).padStart(6, '0')}`;
            btn.title = pal.name;
            btn.addEventListener('click', () => {
                this.bike.setUnderglow(pal.hex);
                this.renderCustomizationPalettes();
            });
            neonWrap.appendChild(btn);
        });
    }

    renderUpgradesList() {
        const container = document.getElementById('upgrades-list');
        if (!container) return;
        container.innerHTML = '';

        const upgradeDefs = [
            { key: 'speed', name: 'Velocidade Máxima', base: this.bike.config.topSpeed, unit: 'km/h', bonus: '+8 km/h por nível' },
            { key: 'accel', name: 'Aceleração & Turbo', base: this.bike.config.accel, unit: '', bonus: '+4 aceleração por nível' },
            { key: 'handling', name: 'Dirigibilidade & Pneus', base: this.bike.config.handling, unit: '', bonus: '+0.4 agilidade nas curvas' },
            { key: 'nitro', name: 'Tanque de Nitro Boost', base: this.bike.config.nitroMax, unit: 'pts', bonus: '+15 capacidade de nitro' }
        ];

        const upgradeCost = 650;

        upgradeDefs.forEach(def => {
            const currentLvl = this.bike.upgrades[def.key] || 0;
            const isMax = currentLvl >= 5;

            const card = document.createElement('div');
            card.className = 'upgrade-card';

            let dotsHtml = '';
            for (let i = 1; i <= 5; i++) {
                dotsHtml += `<div class="dot ${i <= currentLvl ? 'filled' : ''}"></div>`;
            }

            card.innerHTML = `
                <div class="upgrade-card-header">
                    <span class="upgrade-title">${def.name}</span>
                    <span class="upgrade-val-tag">Nível ${currentLvl}/5</span>
                </div>
                <div class="card-desc">${def.bonus}</div>
                <div class="upgrade-level-dots">${dotsHtml}</div>
                <button class="btn-upgrade" ${isMax || this.coins < upgradeCost ? 'disabled' : ''}>
                    ${isMax ? 'NÍVEL MÁXIMO' : `APRIMORAR 🪙 ${upgradeCost}`}
                </button>
            `;

            card.querySelector('.btn-upgrade')?.addEventListener('click', () => {
                if (!isMax && this.coins >= upgradeCost) {
                    this.coins -= upgradeCost;
                    localStorage.setItem('cybermoto_coins', this.coins);
                    this.bike.upgradeStat(def.key);
                    this.sound.playPickup();
                    this.updateGarageUI();
                }
            });

            container.appendChild(card);
        });
    }

    toggleCamera() {
        this.cameraMode = this.cameraMode === 'THIRD_PERSON' ? 'FIRST_PERSON' : 'THIRD_PERSON';
    }

    toggleAudio() {
        const muted = this.sound.toggleMute();
        const btn = document.getElementById('btn-audio-toggle');
        if (btn) btn.innerHTML = muted ? '🔇 MUTE' : '🔊 AUDIO';
    }

    handleNearMiss(vehPos) {
        this.sound.playNearMiss();
        this.camShake = 0.35;
        this.combo = Math.min(8, this.combo + 1);
        this.comboTimer = 3.5;

        // Reward Nitro & Score
        const stats = this.bike.getEffectiveStats();
        this.bike.nitro = Math.min(stats.nitroMax, this.bike.nitro + 20);
        const points = 250 * this.combo;
        this.score += points;

        this.showToast(`🔥 FINA PERFEITA! +${points} (x${this.combo})`, '#00f0ff');
    }

    handleCollect(type, value) {
        this.sound.playPickup();
        if (type === 'coin') {
            this.coins += value;
            this.score += value * 2;
            localStorage.setItem('cybermoto_coins', this.coins);
            this.showToast(`🪙 +${value} MOEDAS!`, '#ffd700');
        } else if (type === 'nitro') {
            const stats = this.bike.getEffectiveStats();
            this.bike.nitro = Math.min(stats.nitroMax, this.bike.nitro + 50);
            this.showToast(`⚡ RECARGA DE NITRO!`, '#00f0ff');
        }
        this.updateHUDStats();
    }

    showToast(text, color = '#00f0ff') {
        const toast = document.getElementById('hud-toast');
        if (!toast) return;
        toast.innerText = text;
        toast.style.color = color;
        toast.classList.remove('pop-anim');
        void toast.offsetWidth;
        toast.classList.add('pop-anim');
    }

    gameOver(reason = 'CRASHED!') {
        this.state = 'GAMEOVER';
        this.sound.playCrash();
        this.sound.stopEngine();
        this.camShake = 1.0;
        this.bike.crashed = true;

        this.particles.emitExplosion(this.bike.position);

        if (this.score > this.highScore) {
            this.highScore = Math.floor(this.score);
            localStorage.setItem('cybermoto_highscore', this.highScore);
        }

        setTimeout(() => {
            document.getElementById('game-hud')?.classList.add('hidden');
            const modal = document.getElementById('game-over-modal');
            if (modal) {
                modal.classList.remove('hidden');
                document.getElementById('go-reason').innerText = reason;
                document.getElementById('go-score').innerText = Math.floor(this.score).toLocaleString();
                document.getElementById('go-distance').innerText = Math.floor(this.distance) + ' m';
                document.getElementById('go-highscore').innerText = this.highScore.toLocaleString();
            }
        }, 1200);
    }

    restartGame() {
        this.startGame(this.gameMode);
    }

    returnToMenu() {
        this.state = 'MENU';
        this.sound.stopEngine();
        document.getElementById('game-over-modal')?.classList.add('hidden');
        document.getElementById('pause-modal')?.classList.add('hidden');
        document.getElementById('game-hud')?.classList.add('hidden');
        document.getElementById('main-menu')?.classList.remove('hidden');
        this.bike.reset(0, 0);
    }

    updateHUDStats() {
        const coinsEl = document.getElementById('hud-coins');
        const scoreEl = document.getElementById('hud-score');
        const distEl = document.getElementById('hud-distance');
        const speedEl = document.getElementById('hud-speed-digits');
        const gearEl = document.getElementById('hud-gear');
        const rpmBar = document.getElementById('hud-rpm-fill');
        const nitroBar = document.getElementById('hud-nitro-fill');
        const timerEl = document.getElementById('hud-timer-digits');

        if (coinsEl) coinsEl.innerText = this.coins.toLocaleString();
        if (scoreEl) scoreEl.innerText = Math.floor(this.score).toLocaleString();
        if (distEl) distEl.innerText = Math.floor(this.distance) + 'm';
        if (speedEl) speedEl.innerText = Math.floor(this.bike.speed);
        if (gearEl) gearEl.innerText = this.bike.speed < 1 ? 'N' : this.bike.gear;

        if (rpmBar) {
            const rpmPercent = Math.min(100, (this.bike.currentRpm / 13500) * 100);
            rpmBar.style.width = `${rpmPercent}%`;
            rpmBar.style.backgroundColor = rpmPercent > 88 ? '#ff0055' : (rpmPercent > 70 ? '#ffaa00' : '#00f0ff');
        }

        if (nitroBar) {
            const maxNitro = this.bike.getEffectiveStats().nitroMax;
            const nitroPercent = Math.min(100, (this.bike.nitro / maxNitro) * 100);
            nitroBar.style.width = `${nitroPercent}%`;
        }

        if (timerEl && this.gameMode === 'time_attack') {
            timerEl.innerText = Math.max(0, Math.ceil(this.timeRemaining)) + 's';
        }
    }

    animate() {
        requestAnimationFrame(this.animate);
        const delta = Math.min(this.clock.getDelta(), 0.1);

        if (this.state === 'PLAYING') {
            const forwardSpeed = (this.bike.speed / 3.6);
            this.bike.position.z -= forwardSpeed * delta;
            this.distance += forwardSpeed * delta;
            this.score += forwardSpeed * delta * 0.5 * this.combo;

            if (this.gameMode === 'time_attack') {
                this.timeRemaining -= delta;
                if (this.timeRemaining <= 0) {
                    this.gameOver('TEMPO ESGOTADO!');
                }
            }

            if (this.comboTimer > 0) {
                this.comboTimer -= delta;
                if (this.comboTimer <= 0) {
                    this.combo = 1;
                }
            }

            const roadBounds = this.world.getRoadBounds();
            this.bike.update(delta, this.input, roadBounds);

            const rpmRatio = (this.bike.currentRpm - 1000) / 12500;
            this.sound.updateEngine(rpmRatio, this.input.throttle ? 1.0 : 0.0, this.bike.isBraking);

            if (this.bike.isNitro) {
                this.sound.playNitro();
                const exPos = this.bike.getExhaustPosition();
                this.particles.emitNitro(exPos, this.bike.config.accent);
                this.camShake = Math.max(this.camShake, 0.15);
            }

            if (Math.abs(this.bike.leanAngle) > 0.38 && this.bike.speed > 80) {
                const exPos = this.bike.getExhaustPosition();
                this.particles.emitSparks(exPos, 2);
            }

            this.world.update(delta, this.bike.speed, this.bike.position.z);
            this.traffic.update(
                delta,
                this.bike.position.z,
                this.bike,
                (vPos) => this.handleNearMiss(vPos),
                (type, val) => this.handleCollect(type, val)
            );

            if (this.gameMode !== 'free') {
                const col = this.traffic.checkCollision(this.bike.position);
                if (col.collided) {
                    this.gameOver('COLISÃO NO TRÁFEGO!');
                }
            }

            this.particles.update(delta, this.bike.position, this.bike.speed);
            this.updateHUDStats();
        } else if (this.state === 'GAMEOVER') {
            this.bike.update(delta, {}, null);
            this.particles.update(delta, this.bike.position, this.bike.speed);
        } else if (this.state === 'MENU' || this.state === 'GARAGE') {
            // Auto-rotate showroom bike slowly if user is not actively dragging
            if (this.bike && this.bike.mesh) {
                if (!this.isDraggingShowroom) {
                    this.bike.mesh.rotation.y += 0.6 * delta;
                }
                this.bike.frontWheelGroup.position.y = 0.42;
            }
        }

        this.updateCamera(delta);
        this.renderer.render(this.scene, this.camera);
    }

    updateCamera(delta) {
        if (this.state === 'MENU' || this.state === 'GARAGE') {
            this.camera.position.set(0, 1.8, 4.3);
            this.camera.lookAt(0, 0.8, 0);
            return;
        }

        const bPos = this.bike.position;
        const bSpeed = this.bike.speed;

        const targetFov = 65 + (bSpeed / 280) * 22 + (this.bike.isNitro ? 12 : 0);
        this.camera.fov += (targetFov - this.camera.fov) * 5 * delta;
        this.camera.updateProjectionMatrix();

        let shakeX = 0;
        let shakeY = 0;
        if (this.camShake > 0) {
            shakeX = (Math.random() - 0.5) * this.camShake;
            shakeY = (Math.random() - 0.5) * this.camShake;
            this.camShake = Math.max(0, this.camShake - 1.2 * delta);
        }

        if (this.cameraMode === 'THIRD_PERSON') {
            const targetCamX = bPos.x * 0.75 + shakeX;
            const targetCamY = bPos.y + 2.7 + shakeY + (this.bike.wheelieAngle * 0.8);
            const targetCamZ = bPos.z + 5.8 + (bSpeed / 200) * 1.2;

            this.camera.position.x += (targetCamX - this.camera.position.x) * 10 * delta;
            this.camera.position.y += (targetCamY - this.camera.position.y) * 8 * delta;
            this.camera.position.z += (targetCamZ - this.camera.position.z) * 14 * delta;

            const lookTarget = new THREE.Vector3(
                bPos.x * 0.4,
                bPos.y + 1.2,
                bPos.z - 15
            );
            this.camera.lookAt(lookTarget);
            this.camera.rotation.z = -this.bike.leanAngle * 0.18;
        } else {
            this.camera.position.set(
                bPos.x + shakeX * 0.5,
                bPos.y + 1.25 + shakeY * 0.5,
                bPos.z - 0.2
            );
            const lookTarget = new THREE.Vector3(bPos.x * 0.5, bPos.y + 1.1, bPos.z - 40);
            this.camera.lookAt(lookTarget);
            this.camera.rotation.z = -this.bike.leanAngle * 0.35;
        }
    }
}

// Global initialization
window.addEventListener('DOMContentLoaded', () => {
    window.game = new Game();
});
