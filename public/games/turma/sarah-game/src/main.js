import * as THREE from 'three';
import { MysticFallsWorld } from './world.js';
import { VampirePlayer } from './player.js';
import { NPCManager } from './npcs.js';
import { VampireAbilities } from './abilities.js';
import { UIController } from './ui.js';
import { audioManager } from './audio.js';

class MysticFallsGame {
  constructor() {
    this.container = document.getElementById('game-container');
    this.clock = new THREE.Clock();
    this.bellTimer = 0;
    this.towerAchieved = false;

    this.initThree();
    this.initSystems();
    this.setupStartScreen();
    this.animate();
  }

  initThree() {
    // 1. Scene
    this.scene = new THREE.Scene();

    // 2. Camera (3rd person perspective)
    this.camera = new THREE.PerspectiveCamera(
      65,
      window.innerWidth / window.innerHeight,
      0.1,
      600
    );

    // 3. Optimized Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      precision: 'mediump'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    // Clamp pixelRatio to 1.5 to guarantee solid 60 FPS across high-res displays
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;

    // Performance metrics
    this.frameCount = 0;
    this.lastFpsUpdate = performance.now();
    this.fpsCounterElem = document.getElementById('fps-counter');
    this.isHighQuality = true;

    this.container.appendChild(this.renderer.domElement);

    // Resize listener
    window.addEventListener('resize', () => this.onWindowResize());
    this.setupQualityToggle();
  }

  initSystems() {
    // UI Controller
    this.ui = new UIController();

    // 3D Town World (Mystic Grill, Clock Tower, Gazebo, Streets)
    this.world = new MysticFallsWorld(this.scene);

    // Vampire Player
    this.player = new VampirePlayer(this.scene, this.camera, this.renderer.domElement);

    // NPCs (Town residents)
    this.npcManager = new NPCManager(this.scene);

    // Vampire Abilities & Thirst
    this.abilities = new VampireAbilities(this.player, this.npcManager, this.ui);
    this.ui.setAbilitiesSystem(this.abilities);
  }

  setupStartScreen() {
    const btnStart = document.getElementById('btn-start-game');
    const startOverlay = document.getElementById('start-overlay');

    const startGame = () => {
      if (!startOverlay || startOverlay.classList.contains('hidden')) return;

      try {
        audioManager.init();
        audioManager.playClockBell();
      } catch (err) {
        console.warn("Audio initialization warning:", err);
      }

      startOverlay.classList.add('hidden');
      startOverlay.style.display = 'none';
      startOverlay.style.pointerEvents = 'none';

      this.ui.showToast("Bem-vindo a Mystic Falls. Pressione [C] ou clique para travar a câmera.");
    };

    if (btnStart) {
      btnStart.addEventListener('click', startGame);
    }
    if (startOverlay) {
      startOverlay.addEventListener('click', (e) => {
        // Also allow clicking card or button
        startGame();
      });
    }

    window.addEventListener('keydown', (e) => {
      if (startOverlay && !startOverlay.classList.contains('hidden')) {
        if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape') {
          startGame();
        }
      }
    });
  }

  setupQualityToggle() {
    const perfWidget = document.getElementById('perf-widget');
    if (perfWidget) {
      perfWidget.addEventListener('click', () => {
        this.isHighQuality = !this.isHighQuality;
        
        // Instant light shadow pass toggle (zero shader recompilation overhead)
        if (this.world && this.world.moonLight) {
          this.world.moonLight.castShadow = this.isHighQuality;
        }

        const mode = this.isHighQuality ? "Alta Fidelidade (Sombras Dinâmicas)" : "Modo Desempenho (Máxima Fluidez)";
        if (this.ui) this.ui.showToast(`⚡ Gráficos: ${mode}`);
      });
    }
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    // Calculate real-time FPS
    this.frameCount++;
    const now = performance.now();
    if (now - this.lastFpsUpdate >= 500) {
      const fps = Math.round((this.frameCount * 1000) / (now - this.lastFpsUpdate));
      if (this.fpsCounterElem) {
        this.fpsCounterElem.textContent = `${fps} FPS`;
      }
      this.frameCount = 0;
      this.lastFpsUpdate = now;
    }

    const delta = Math.min(this.clock.getDelta(), 0.1); // clamp delta to prevent tunneling

    // Periodic Clock Tower Bell Chime (every 50 seconds)
    this.bellTimer += delta;
    if (this.bellTimer > 50.0) {
      audioManager.playClockBell();
      this.bellTimer = 0;
    }

    // Update Player & Collisions
    this.player.update(delta, this.world.colliders);
    const playerPos = this.player.getPosition();

    // Update NPCs
    this.npcManager.update(delta, playerPos);

    // Check interaction prompt with target NPC
    this.ui.updateTargetPrompt(this.npcManager.getTargetNPC());

    // Update Abilities & Thirst
    this.abilities.update(delta);

    // Update Compass towards landmarks
    this.ui.updateCompass(this.player.yaw, playerPos, this.world.landmarks);

    // Clock Tower Rooftop Achievement
    if (!this.towerAchieved && playerPos.y > 34.0) {
      const distToTower = new THREE.Vector2(playerPos.x - this.world.landmarks.clockTower.x, playerPos.z - this.world.landmarks.clockTower.z).length();
      if (distToTower < 8.0) {
        this.towerAchieved = true;
        this.ui.showToast("🏆 CONQUISTA DESBLOQUEADA: Guardião de Mystic Falls! Você alcançou o topo da Torre do Relógio!");
        audioManager.playClockBell();

        const questTitle = document.getElementById('quest-title');
        const questDesc = document.getElementById('quest-desc');
        if (questTitle) questTitle.textContent = "Olhos Sobre Mystic Falls";
        if (questDesc) questDesc.textContent = "Você contempla a cidade do topo da torre como Stefan e Damon. Desça e visite o Mystic Grill.";
      }
    }

    // Render Scene
    this.renderer.render(this.scene, this.camera);
  }
}

// Start game instance on DOM load
window.addEventListener('DOMContentLoaded', () => {
  new MysticFallsGame();
});
