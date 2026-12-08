// Main Game Engine for Minecraft Three.js (Ultra-Lightweight / High-FPS Edition)
import * as THREE from '../libs/three.module.js';
import { initBlockRegistry } from './textures.js';
import { VoxelWorld } from './world.js';
import { SkyManager } from './sky.js';
import { Player } from './player.js';
import { MobManager } from './mobs.js';
import { sound } from './audio.js';
import { UIManager } from './ui.js';

class MinecraftGame {
    constructor() {
        this.clock = new THREE.Clock();

        // Three.js Core - Optimized for low-end GPUs and maximum performance
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 500);

        this.renderer = new THREE.WebGLRenderer({
            antialias: false,
            powerPreference: 'high-performance',
            precision: 'mediump',
            stencil: false,
            depth: true
        });

        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(1); // 1:1 pixel ratio eliminates super-sampling lag!
        this.renderer.shadowMap.enabled = false; // Completely disables expensive shadow passes

        const container = document.getElementById('canvas-container');
        container.appendChild(this.renderer.domElement);

        // Subsystems
        this.blocks = initBlockRegistry();
        this.world = new VoxelWorld(this.scene, this.blocks);
        this.sky = new SkyManager(this.scene, this.renderer);
        this.player = new Player(this.camera, this.world, this.renderer.domElement);
        this.mobs = new MobManager(this.scene, this.world);
        this.ui = new UIManager(this);

        // Interaction state
        this.isMouseDown = false;
        this.mouseButton = -1;
        this.miningProgress = 0;

        this._initWorld();
        this._bindInteractions();
        this._setupSettings();
        this._startLoop();
    }

    _initWorld() {
        this.world.generateWorld();
        this.mobs.populateWorld(4);

        // Find surface at spawn (0, 0)
        let spawnY = 28;
        for (let y = 38; y >= 0; y--) {
            if (this.world.getBlock(0, y, 0) !== 0) {
                spawnY = y + 2;
                break;
            }
        }
        this.player.position.set(0.5, spawnY, 0.5);
        this.player.setHeldBlock(this.ui.getActiveBlockId());
    }

    _bindInteractions() {
        const dom = this.renderer.domElement;

        window.addEventListener('mousedown', (e) => {
            if (!this.player.isLocked) return;
            sound.init();

            this.isMouseDown = true;
            this.mouseButton = e.button;

            if (e.button === 0) {
                this.player.triggerSwing();
                this._handleBlockMine(true);
            } else if (e.button === 2) {
                this.player.triggerSwing();
                this._handleBlockPlace();
            }
        });

        window.addEventListener('mouseup', (e) => {
            this.isMouseDown = false;
            this.mouseButton = -1;
            this.miningProgress = 0;
        });

        window.addEventListener('contextmenu', (e) => e.preventDefault());

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        this.player.onDamage = () => {
            const overlay = document.getElementById('damage-overlay');
            if (overlay) {
                overlay.style.opacity = '0.5';
                setTimeout(() => { overlay.style.opacity = '0'; }, 200);
            }
        };

        const startBtn = document.getElementById('start-btn');
        const welcomeScreen = document.getElementById('welcome-overlay');
        if (startBtn && welcomeScreen) {
            startBtn.addEventListener('click', () => {
                sound.init();
                welcomeScreen.style.display = 'none';
                dom.requestPointerLock();
            });
        }
    }

    _handleBlockMine(instant = false) {
        const camDir = new THREE.Vector3();
        this.camera.getWorldDirection(camDir);
        const hit = this.world.raycast(this.camera.position, camDir, 5.5);

        if (hit.hit) {
            const [x, y, z] = hit.blockPos;
            const blockDef = this.world.blocks[hit.blockId];

            if (blockDef && blockDef.hardness >= 999) return;

            if (this.player.gameMode === 'creative' || instant) {
                if (hit.blockId === 15) {
                    this._detonateTNT(x, y, z);
                } else {
                    this.world.setBlock(x, y, z, 0);
                }
            }
        }
    }

    _detonateTNT(x, y, z) {
        sound.playExplosion();
        this.world.setBlock(x, y, z, 0, false);

        const radius = 3;
        for (let bx = x - radius; bx <= x + radius; bx++) {
            for (let by = y - radius; by <= y + radius; by++) {
                for (let bz = z - radius; bz <= z + radius; bz++) {
                    const dist = Math.sqrt((bx - x)**2 + (by - y)**2 + (bz - z)**2);
                    if (dist <= radius) {
                        const bId = this.world.getBlock(bx, by, bz);
                        if (bId !== 0 && bId !== 18) {
                            this.world.setBlock(bx, by, bz, 0, false);
                        }
                    }
                }
            }
        }
    }

    _handleBlockPlace() {
        const camDir = new THREE.Vector3();
        this.camera.getWorldDirection(camDir);
        const hit = this.world.raycast(this.camera.position, camDir, 5.5);

        if (hit.hit) {
            const [px, py, pz] = hit.placePos;
            const activeBlockId = this.ui.getActiveBlockId();

            const p = this.player.position;
            const halfW = this.player.width / 2;
            const pH = this.player.height;

            const playerMinX = p.x - halfW;
            const playerMaxX = p.x + halfW;
            const playerMinY = p.y;
            const playerMaxY = p.y + pH;
            const playerMinZ = p.z - halfW;
            const playerMaxZ = p.z + halfW;

            const blockIntersectsPlayer = (
                px + 1 > playerMinX && px < playerMaxX &&
                py + 1 > playerMinY && py < playerMaxY &&
                pz + 1 > playerMinZ && pz < playerMaxZ
            );

            if (!blockIntersectsPlayer) {
                this.world.setBlock(px, py, pz, activeBlockId);
            }
        }
    }

    _setupSettings() {
        const fovSlider = document.getElementById('fov-slider');
        const fovVal = document.getElementById('fov-value');
        if (fovSlider) {
            fovSlider.addEventListener('input', (e) => {
                this.camera.fov = parseFloat(e.target.value);
                this.camera.updateProjectionMatrix();
                if (fovVal) fovVal.textContent = e.target.value;
            });
        }

        const soundSlider = document.getElementById('volume-slider');
        if (soundSlider) {
            soundSlider.addEventListener('input', (e) => {
                sound.setVolume(parseFloat(e.target.value) / 100);
            });
        }

        document.querySelectorAll('.time-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const time = parseFloat(btn.dataset.time);
                this.sky.setTimeOfDay(time);
            });
        });

        const modeBtn = document.getElementById('gamemode-btn');
        if (modeBtn) {
            modeBtn.addEventListener('click', () => {
                if (this.player.gameMode === 'creative') {
                    this.player.gameMode = 'survival';
                    modeBtn.textContent = 'Modo: Sobrevivência';
                } else {
                    this.player.gameMode = 'creative';
                    modeBtn.textContent = 'Modo: Criativo';
                }
            });
        }

        const resetBtn = document.getElementById('reset-world-btn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                if (confirm('Deseja resetar o mundo para o estado original?')) {
                    this.world.resetSavedWorld();
                    this.ui.closeModals();
                }
            });
        }

        const searchInput = document.getElementById('inventory-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.ui.populateInventoryGrid(e.target.value);
            });
        }
    }

    _startLoop() {
        const animate = () => {
            requestAnimationFrame(animate);

            const dt = Math.min(this.clock.getDelta(), 0.1);

            this.player.update(dt);
            this.sky.update(dt, this.player.position);
            this.mobs.update(dt);
            this.world.updateParticles(dt);

            const camDir = new THREE.Vector3();
            this.camera.getWorldDirection(camDir);
            const hit = this.world.raycast(this.camera.position, camDir, 5.5);
            this.world.updateHighlight(hit);

            if (this.isMouseDown && this.mouseButton === 0 && this.player.gameMode === 'survival') {
                if (hit.hit) {
                    const blockDef = this.world.blocks[hit.blockId];
                    if (blockDef && blockDef.hardness < 999) {
                        this.miningProgress += dt;
                        if (this.miningProgress >= blockDef.hardness) {
                            const [x, y, z] = hit.blockPos;
                            this.world.setBlock(x, y, z, 0);
                            this.miningProgress = 0;
                        }
                    }
                }
            }

            this.ui.update(dt);
            this.renderer.render(this.scene, this.camera);
        };

        animate();
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.game = new MinecraftGame();
});
