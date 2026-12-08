// js/main.js - Minicraft 3D Core Game Controller with Marvel Heroes Integration
import * as THREE from '../libs/three.module.js';
import { TextureManager } from './textures.js';
import { World } from './world.js';
import { Physics } from './physics.js';
import { ParticleSystem } from './particles.js';
import { Player } from './player.js';
import { SkyManager } from './sky.js';
import { UIManager } from './ui.js';
import { MarvelSkinManager } from './marvel_skins.js';
import { MarvelPowerManager } from './marvel_powers.js';
import { MarvelNPCManager } from './marvel_npcs.js';
import { MCUVillainManager } from './mcu_villains.js';
import { VillageManager } from './minecraft_villagers.js';
import { AnimalManager } from './animals.js';
import { WeaponsManager } from './weapons.js';
import { ChatManager } from './chat.js';
import { TNTManager } from './tnt.js';
import { MinecraftSystemsManager } from './minecraft_systems.js';
import { MinecraftRealManager } from './minecraft_real.js';
import { GifRecorder } from './gif_recorder.js';

export class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.clock = new THREE.Clock();

    this.initThree();
    this.initSystems();
    this.animate();
  }

  initThree() {
    // 1. Scene
    this.scene = new THREE.Scene();

    // 2. Camera
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      400
    );

    // 3. Renderer (Turbo 60 FPS optimized while keeping realistic shaders!)
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.0));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.BasicShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.shadowFrameCounter = 0;

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  initSystems() {
    // 1. Textures & Atlas
    this.textureManager = new TextureManager();

    // 2. Marvel Skins Manager
    this.skinManager = new MarvelSkinManager();

    // 3. World
    this.world = new World(this.scene, this.textureManager, 1337);
    this.world.generateWorld();

    // 4. Physics & Particles
    this.physics = new Physics(this.world);
    this.particles = new ParticleSystem(this.scene);

    // 5. Marvel Powers System
    this.powerManager = new MarvelPowerManager(this);

    // 6. Player with 1st/3rd person and Marvel Skins
    this.player = new Player(
      this.camera,
      this.renderer.domElement,
      this.world,
      this.physics,
      this.particles,
      this.textureManager,
      this.skinManager,
      this.powerManager
    );
    this.player.game = this;

    const spawn = this.world.getSpawnPoint();
    this.player.position.copy(spawn);

    const safeInit = (label, fn) => {
      try { return fn(); } catch (err) { console.error(`Init error [${label}]:`, err); return null; }
    };

    // 7. Sky & Day/Night
    this.sky = new SkyManager(this.scene);

    // 8. Marvel Roaming NPCs
    this.npcManager = safeInit('npcManager', () => {
      const m = new MarvelNPCManager(this.world, this.skinManager);
      m.spawnInitialNPCs();
      return m;
    });

    // 9. Hostile MCU Villains with Levels and Boss AI
    this.villainManager = safeInit('villainManager', () => {
      const m = new MCUVillainManager(this);
      m.spawnVillains();
      return m;
    });

    // 10. Minecraft Village, Specialized Villagers, Iron Golems & Hostile Mobs
    this.villageManager = safeInit('villageManager', () => {
      const m = new VillageManager(this);
      m.spawnVillageEntities();
      return m;
    });

    // 11. Peaceful Minecraft Animals (Cows, Pigs, Sheep, Chickens)
    this.animalManager = safeInit('animalManager', () => {
      const m = new AnimalManager(this);
      m.spawnInitialAnimals();
      return m;
    });

    // 12. Weapons Arsenal (Diamond Sword, Bow, Stark Blaster, Rocket Launcher)
    this.weaponsManager = safeInit('weaponsManager', () => new WeaponsManager(this));

    // 13. Minecraft TNT & Explosives Manager
    this.tntManager = safeInit('tntManager', () => new TNTManager(this));

    // 14. Text & Voice Chat Manager with J.A.R.V.I.S.
    this.chatManager = safeInit('chatManager', () => new ChatManager(this));

    // 14b. Full Real Minecraft Systems (Crafting, Furnace, Chest, Food, Beds, Weather, Nether)
    this.mcSystems = safeInit('mcSystems', () => new MinecraftSystemsManager(this));

    // 15. UI Manager (always initialized so JOGAR NO MUNDO button always works!)
    this.ui = new UIManager(this);

    // 16. Authentic Real Minecraft Mechanics (Gamemode, 3D Drops, Oxygen, Armor, Fishing, Ender Dragon, Save/Load)
    this.mcReal = safeInit('mcReal', () => new MinecraftRealManager(this));

    // 17. Built-in Real GIF Recorder (Start Screen Presentation + In-Game HUD + Pause Menu + Keys F2/F9!)
    this.gifRecorder = safeInit('gifRecorder', () => {
      const btnStart = document.getElementById('btn-record-gif-start');
      const btnHud = document.getElementById('btn-record-gif-hud');
      const startOverlay = document.getElementById('start-screen');
      const menuBox = document.querySelector('#start-screen .menu-container');

      const rec = new GifRecorder(this.canvas, {
        width: 320,
        height: 180,
        fps: 8,
        maxSeconds: 4.5,
        fileName: 'minicraft_do_paulo.gif',
        onStatusChange: (recording, elapsed, maxSec, encoding) => {
          if (encoding) {
            if (btnStart) btnStart.textContent = '⏳ GERANDO GIF...';
            if (btnHud) btnHud.textContent = '⏳ GIF...';
            if (menuBox) menuBox.style.opacity = '1';
            if (startOverlay) startOverlay.style.background = '';
            this.ui?.showBlockToast('⏳ Gerando seu arquivo .gif...');
            return;
          }
          if (recording) {
            const left = Math.max(0, maxSec - elapsed).toFixed(1);
            if (btnStart) btnStart.textContent = `⏹️ PARAR GIF (${left}s)`;
            if (btnHud) {
              btnHud.textContent = `⏹️ REC ${left}s`;
              btnHud.style.background = '#d50000';
              btnHud.style.borderColor = '#ffeb3b';
            }
            if (menuBox) menuBox.style.opacity = '0.08';
            if (startOverlay) startOverlay.style.background = 'transparent';
          } else {
            if (btnStart) btnStart.textContent = '🔴 GRAVAR GIF DA APRESENTAÇÃO';
            if (btnHud) {
              btnHud.textContent = '🔴 GIF [F2/F9]';
              btnHud.style.background = 'rgba(180, 20, 40, 0.9)';
              btnHud.style.borderColor = '#ff5252';
            }
            if (menuBox) menuBox.style.opacity = '1';
            if (startOverlay) startOverlay.style.background = '';
          }
        }
      });

      btnStart?.addEventListener('click', (e) => {
        e.stopPropagation();
        rec.toggle();
      });
      btnHud?.addEventListener('click', (e) => {
        e.stopPropagation();
        rec.toggle();
      });
      return rec;
    });

    // Title screen panoramic angle
    this.titleAngle = 0;
  }

  regenerateWorld(newSeed) {
    this.world.seed = newSeed;
    this.world.noise.init(newSeed);
    this.world.generateWorld();

    const spawn = this.world.getSpawnPoint();
    this.player.position.copy(spawn);
    this.player.velocity.set(0, 0, 0);

    // Re-spawn Marvel NPCs, MCU Villains, Village entities, and Animals
    this.npcManager.spawnInitialNPCs();
    this.villainManager.spawnVillains();
    this.villageManager.spawnVillageEntities();
    this.animalManager.spawnInitialAnimals();

    this.ui.showBlockToast(`Mundo Gerado! Semente: ${newSeed}`);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = Math.min(this.clock.getDelta(), 0.1);
    const isInMenu = !this.ui.startScreen.classList.contains('hidden');

    try {
      if (isInMenu) {
        // Rotating panoramic camera around world for Title Screen
        this.titleAngle += delta * 0.15;
        const radius = 32;
        this.camera.position.set(
          Math.cos(this.titleAngle) * radius,
          28,
          Math.sin(this.titleAngle) * radius
        );
        this.camera.lookAt(0, 18, 0);

        this.sky.update(delta * 0.5, this.camera.position);
        this.world.updateShaders(this.clock.elapsedTime, this.sky);
      } else {
        // In-game simulation
        if (!this.ui.isPaused) {
          this.player?.update(delta);
          this.weaponsManager?.update(delta);
          this.tntManager?.update(delta);
          this.powerManager?.update(delta);
          this.npcManager?.update(delta, this.player.position);
          this.villainManager?.update(delta, this.player.position);
          this.villageManager?.update(delta, this.player.position);
          this.animalManager?.update(delta, this.player.position);
          this.mcSystems?.update(delta);
          this.mcReal?.update(delta);
        }
        this.particles.update(delta);
        this.sky.update(delta, this.player.position);
        this.world.updateShaders(this.clock.elapsedTime, this.sky);
        this.ui.update(delta);
      }
    } catch (err) {
      console.error('Frame update error:', err);
    }

    // Update shadow map every 4th frame (cuts GPU shadow cost by 75%!)
    this.shadowFrameCounter = (this.shadowFrameCounter + 1) % 4;
    if (this.shadowFrameCounter === 0) {
      this.renderer.shadowMap.needsUpdate = true;
    }

    // Always render so the canvas is never left black!
    this.renderer.render(this.scene, this.camera);

    // Capture GIF frame synchronously right after WebGL render (no preserveDrawingBuffer needed!)
    this.gifRecorder?.captureIfNeeded(delta);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.game = new Game();
});
