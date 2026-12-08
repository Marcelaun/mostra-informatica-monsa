/**
 * BlockParkour 3D - Orquestrador Principal do Jogo
 * Configura cena Three.js, iluminação, loop de animação e interface.
 */

import * as THREE from 'three';
import { sound } from './audio.js';
import { PhysicsEngine } from './physics.js';
import { Player } from './player.js';
import { WorldManager } from './world.js';
import { LEVELS } from './levels.js';

class Game {
  constructor() {
    this.currentLevelIndex = 0;
    this.gameState = 'MENU'; // 'MENU' | 'PLAYING' | 'PAUSED' | 'VICTORY'
    this.levelTime = 0;
    this.isTimerRunning = false;
    this.coinsCollected = 0;
    this.totalCoins = 0;
    this.fallsCount = 0;

    // Estado das entradas (Input)
    this.inputState = {
      moveForward: false,
      moveBackward: false,
      moveLeft: false,
      moveRight: false,
      jumpPressed: false,
      jumpHeld: false,
      sprintHeld: false,
      stickVector: { x: 0, y: 0 }
    };

    // Controle de ponteiro do mouse
    this.isPointerLocked = false;
    this.isMouseDown = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;

    // Inicialização dos componentes
    this.initThree();
    this.initSystems();
    this.initInputs();
    this.initUI();

    // Carrega progresso salvo do LocalStorage
    this.loadSavedProgress();

    // Inicia loop
    this.lastFrameTime = performance.now();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  initThree() {
    this.container = document.getElementById('canvas-container');
    this.canvas = document.getElementById('game-canvas');

    // 1. Cena com atmosfera de céu e névoa
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x7dd3fc); // Azul céu límpido
    this.scene.fog = new THREE.FogExp2(0x7dd3fc, 0.008);

    // 2. Câmera
    this.camera = new THREE.PerspectiveCamera(
      65,
      window.innerWidth / window.innerHeight,
      0.1,
      300
    );
    this.camera.position.set(0, 5, 8);

    // 3. Renderizador WebGL com sombras suaves
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 4. Iluminação
    // Luz ambiente suave do hemisfério (céu azul, chão esverdeado/quente)
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.75);
    hemiLight.position.set(0, 50, 0);
    this.scene.add(hemiLight);

    // Sol Direcional com projeção de sombras no percurso
    this.dirLight = new THREE.DirectionalLight(0xfff7ed, 1.25);
    this.dirLight.position.set(30, 45, 20);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.width = 2048;
    this.dirLight.shadow.mapSize.height = 2048;
    this.dirLight.shadow.camera.near = 0.5;
    this.dirLight.shadow.camera.far = 160;

    const d = 40;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.dirLight.shadow.bias = -0.0005;

    this.scene.add(this.dirLight);
    this.scene.add(this.dirLight.target);

    // Redimensionamento de janela
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  initSystems() {
    this.physics = new PhysicsEngine();
    this.player = new Player(this.scene, this.camera);
    this.world = new WorldManager(this.scene, this.physics);
  }

  loadLevel(index) {
    this.currentLevelIndex = index;
    const levelData = LEVELS[index];

    this.world.loadLevel(levelData, this.player);

    // Reseta estatísticas da fase
    this.levelTime = 0;
    this.coinsCollected = 0;
    this.totalCoins = levelData.collectibles ? levelData.collectibles.length : 0;
    this.fallsCount = 0;
    this.isTimerRunning = true;

    // Atualiza luz do sol para acompanhar o percurso
    const spawn = levelData.spawn;
    this.dirLight.position.set(spawn[0] + 30, spawn[1] + 45, spawn[2] + 20);
    this.dirLight.target.position.set(spawn[0], spawn[1], spawn[2] - 20);

    // Atualiza HUD
    this.updateHUDInfo();
    this.showToast(`Fase ${levelData.id}: ${levelData.name}`);
  }

  updateHUDInfo() {
    const levelData = LEVELS[this.currentLevelIndex];
    document.getElementById('hud-level-name').innerText = `Fase ${levelData.id}: ${levelData.name}`;
    document.getElementById('hud-coins').innerText = `${this.coinsCollected} / ${this.totalCoins}`;
    document.getElementById('hud-checkpoints').innerText = `1 / ${this.world.checkpoints.length + 1}`;
  }

  showToast(text) {
    const toast = document.getElementById('toast-notification');
    toast.innerText = text;
    toast.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2400);
  }

  onCoinCollected() {
    this.coinsCollected++;
    document.getElementById('hud-coins').innerText = `${this.coinsCollected} / ${this.totalCoins}`;
  }

  onCheckpointReached(cpId) {
    this.showToast(`📍 Checkpoint ${cpId} Ativado!`);
    document.getElementById('hud-checkpoints').innerText = `${cpId + 1} / ${this.world.checkpoints.length + 1}`;
  }

  onVictory() {
    if (this.gameState === 'VICTORY') return;
    this.gameState = 'VICTORY';
    this.isTimerRunning = false;

    sound.playVictory();
    this.world.spawnVictoryConfetti(this.player.position);

    // Calcula estrelas ganhas
    const levelData = LEVELS[this.currentLevelIndex];
    let starsEarned = 1;
    if (this.levelTime <= levelData.parTime * 1.4) starsEarned = 2;
    if (this.levelTime <= levelData.parTime && this.coinsCollected >= this.totalCoins) starsEarned = 3;

    // Salva recorde
    this.saveLevelRecord(levelData.id, this.levelTime, starsEarned);

    // Preenche tela de vitória
    document.getElementById('victory-level-name').innerText = `Fase ${levelData.id} Concluída!`;
    document.getElementById('victory-time').innerText = this.formatTime(this.levelTime);
    document.getElementById('victory-par-time').innerText = this.formatTime(levelData.parTime);
    document.getElementById('victory-coins').innerText = `${this.coinsCollected}/${this.totalCoins}`;
    document.getElementById('victory-falls').innerText = `${this.fallsCount}`;

    // Renderiza estrelas animadas
    const starsContainer = document.getElementById('victory-stars');
    starsContainer.innerHTML = '';
    for (let s = 1; s <= 3; s++) {
      const star = document.createElement('span');
      star.className = `star-elem ${s <= starsEarned ? 'filled' : 'empty'}`;
      star.innerText = '★';
      starsContainer.appendChild(star);
    }

    // Exibe modal de vitória
    document.getElementById('victory-modal').classList.add('active');
    if (document.exitPointerLock) document.exitPointerLock();
  }

  // --- Sistema de Entradas (Teclado, Mouse e Touch) ---

  initInputs() {
    // Teclado
    window.addEventListener('keydown', e => {
      // Começa áudio no primeiro toque de tecla
      sound.initContext();

      if (e.code === 'KeyW' || e.code === 'ArrowUp') this.inputState.moveForward = true;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') this.inputState.moveBackward = true;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.inputState.moveLeft = true;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.inputState.moveRight = true;

      if (e.code === 'Space') {
        if (!this.inputState.jumpHeld) {
          this.inputState.jumpPressed = true;
        }
        this.inputState.jumpHeld = true;
        e.preventDefault();
      }

      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.inputState.sprintHeld = true;
      }

      if (e.code === 'KeyC' || e.code === 'KeyV') {
        const mode = this.player.toggleCameraMode();
        document.getElementById('camera-mode-badge').innerText = mode === 'THIRD_PERSON' ? '3ª Pessoa' : '1ª Pessoa';
        this.showToast(mode === 'THIRD_PERSON' ? '🎥 Câmera em 3ª Pessoa' : '👁️ Câmera em 1ª Pessoa');
      }

      if (e.code === 'KeyR') {
        this.player.respawn();
        this.fallsCount++;
        this.showToast('↺ Respawn no Checkpoint');
      }

      if (e.code === 'Escape') {
        this.togglePause();
      }
    });

    window.addEventListener('keyup', e => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') this.inputState.moveForward = false;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') this.inputState.moveBackward = false;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.inputState.moveLeft = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.inputState.moveRight = false;
      if (e.code === 'Space') {
        this.inputState.jumpHeld = false;
      }
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.inputState.sprintHeld = false;
      }
    });

    // Controle com o Mouse (Clique para travar mira / Arrastar para orbitar)
    this.canvas.addEventListener('mousedown', e => {
      sound.initContext();
      this.isMouseDown = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;

      // Trava o ponteiro se o usuário clicar com botão esquerdo durante o jogo
      if (this.gameState === 'PLAYING' && !this.isPointerLocked && e.button === 0) {
        this.canvas.requestPointerLock();
      }
    });

    window.addEventListener('mouseup', () => {
      this.isMouseDown = false;
    });

    document.addEventListener('pointerlockchange', () => {
      this.isPointerLocked = (document.pointerLockElement === this.canvas);
      const crosshair = document.getElementById('crosshair');
      if (crosshair) crosshair.style.display = this.isPointerLocked ? 'block' : 'none';
    });

    window.addEventListener('mousemove', e => {
      if (this.gameState !== 'PLAYING') return;

      if (this.isPointerLocked) {
        this.player.handleMouseLook(e.movementX, e.movementY);
      } else if (this.isMouseDown) {
        const deltaX = e.clientX - this.lastMouseX;
        const deltaY = e.clientY - this.lastMouseY;
        this.player.handleMouseLook(deltaX, deltaY);
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
      }
    });

    window.addEventListener('wheel', e => {
      if (this.gameState === 'PLAYING') {
        this.player.zoomCamera(e.deltaY);
      }
    }, { passive: true });

    // Suporte a Touchscreen (Smartphones e Tablets)
    this.initTouchControls();
  }

  initTouchControls() {
    const touchZone = document.getElementById('touch-stick-zone');
    const touchThumb = document.getElementById('touch-stick-thumb');
    const touchJump = document.getElementById('touch-jump-btn');
    const touchSprint = document.getElementById('touch-sprint-btn');

    if (!touchZone || !touchJump) return;

    let touchId = null;
    let startX = 0, startY = 0;
    const maxDist = 45;

    touchZone.addEventListener('touchstart', e => {
      e.preventDefault();
      sound.initContext();
      const t = e.changedTouches[0];
      touchId = t.identifier;
      const rect = touchZone.getBoundingClientRect();
      startX = rect.left + rect.width / 2;
      startY = rect.top + rect.height / 2;
    });

    touchZone.addEventListener('touchmove', e => {
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === touchId) {
          let dx = t.clientX - startX;
          let dy = t.clientY - startY;
          const dist = Math.hypot(dx, dy);
          if (dist > maxDist) {
            dx = (dx / dist) * maxDist;
            dy = (dy / dist) * maxDist;
          }
          touchThumb.style.transform = `translate(${dx}px, ${dy}px)`;
          this.inputState.stickVector.x = dx / maxDist;
          this.inputState.stickVector.y = dy / maxDist;
        }
      }
    });

    const resetStick = e => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === touchId) {
          touchId = null;
          touchThumb.style.transform = 'translate(0px, 0px)';
          this.inputState.stickVector.x = 0;
          this.inputState.stickVector.y = 0;
        }
      }
    };
    touchZone.addEventListener('touchend', resetStick);
    touchZone.addEventListener('touchcancel', resetStick);

    // Botão de Pulo no touch
    touchJump.addEventListener('touchstart', e => {
      e.preventDefault();
      sound.initContext();
      this.inputState.jumpPressed = true;
      this.inputState.jumpHeld = true;
    });
    touchJump.addEventListener('touchend', e => {
      e.preventDefault();
      this.inputState.jumpHeld = false;
    });

    // Botão de Corrida (Sprint)
    touchSprint.addEventListener('touchstart', e => {
      e.preventDefault();
      this.inputState.sprintHeld = !this.inputState.sprintHeld;
      touchSprint.style.opacity = this.inputState.sprintHeld ? '1.0' : '0.6';
    });

    // Rotação de câmera via Swipe no lado direito da tela
    let cameraTouchId = null;
    let lastCamTouchX = 0, lastCamTouchY = 0;

    window.addEventListener('touchstart', e => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.clientX > window.innerWidth / 2 && cameraTouchId === null && !e.target.closest('.touch-btn')) {
          cameraTouchId = t.identifier;
          lastCamTouchX = t.clientX;
          lastCamTouchY = t.clientY;
        }
      }
    }, { passive: false });

    window.addEventListener('touchmove', e => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === cameraTouchId) {
          const dx = t.clientX - lastCamTouchX;
          const dy = t.clientY - lastCamTouchY;
          this.player.handleMouseLook(dx, dy, 0.005);
          lastCamTouchX = t.clientX;
          lastCamTouchY = t.clientY;
        }
      }
    }, { passive: false });

    const endCamTouch = e => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === cameraTouchId) {
          cameraTouchId = null;
        }
      }
    };
    window.addEventListener('touchend', endCamTouch);
    window.addEventListener('touchcancel', endCamTouch);
  }

  // --- Interface do Usuário (HUD, Modais, Menus) ---

  initUI() {
    // Botão Iniciar Jogo (Start Screen)
    document.getElementById('start-btn').addEventListener('click', () => {
      sound.initContext();
      sound.startMusic();
      document.getElementById('start-screen').classList.remove('active');
      this.gameState = 'PLAYING';
      this.loadLevel(0);
    });

    // Botão de Áudio no HUD
    const soundBtn = document.getElementById('sound-toggle-btn');
    soundBtn.addEventListener('click', () => {
      const isMuted = !sound.toggleSound();
      soundBtn.innerText = isMuted ? '🔇' : '🔊';
      this.showToast(isMuted ? 'Áudio Desativado' : 'Áudio Ativado');
    });

    // Botão de Alternar Câmera no HUD
    document.getElementById('camera-toggle-btn').addEventListener('click', () => {
      const mode = this.player.toggleCameraMode();
      document.getElementById('camera-mode-badge').innerText = mode === 'THIRD_PERSON' ? '3ª Pessoa' : '1ª Pessoa';
      this.showToast(mode === 'THIRD_PERSON' ? '🎥 Câmera em 3ª Pessoa' : '👁️ Câmera em 1ª Pessoa');
    });

    // Botão de Pausa no HUD
    document.getElementById('pause-btn').addEventListener('click', () => {
      this.togglePause();
    });

    // Modal de Pausa - Botões
    document.getElementById('resume-btn').addEventListener('click', () => {
      this.togglePause();
    });

    document.getElementById('restart-btn').addEventListener('click', () => {
      document.getElementById('pause-modal').classList.remove('active');
      this.gameState = 'PLAYING';
      this.loadLevel(this.currentLevelIndex);
    });

    document.getElementById('select-level-btn').addEventListener('click', () => {
      document.getElementById('pause-modal').classList.remove('active');
      this.openLevelSelectModal();
    });

    // Modal de Vitória - Botões
    document.getElementById('next-level-btn').addEventListener('click', () => {
      document.getElementById('victory-modal').classList.remove('active');
      this.gameState = 'PLAYING';
      if (this.currentLevelIndex + 1 < LEVELS.length) {
        this.loadLevel(this.currentLevelIndex + 1);
      } else {
        // Zerou o jogo!
        this.showToast('🎉 Parabéns! Você zerou todas as fases!');
        this.loadLevel(0);
      }
    });

    document.getElementById('replay-level-btn').addEventListener('click', () => {
      document.getElementById('victory-modal').classList.remove('active');
      this.gameState = 'PLAYING';
      this.loadLevel(this.currentLevelIndex);
    });

    document.getElementById('victory-select-level-btn').addEventListener('click', () => {
      document.getElementById('victory-modal').classList.remove('active');
      this.openLevelSelectModal();
    });

    // Modal de Seleção de Níveis
    document.getElementById('close-level-select-btn').addEventListener('click', () => {
      document.getElementById('level-select-modal').classList.remove('active');
      if (this.gameState === 'PAUSED') {
        this.gameState = 'PLAYING';
      }
    });
  }

  togglePause() {
    if (this.gameState === 'PLAYING') {
      this.gameState = 'PAUSED';
      this.isTimerRunning = false;
      document.getElementById('pause-modal').classList.add('active');
      if (document.exitPointerLock) document.exitPointerLock();
    } else if (this.gameState === 'PAUSED') {
      this.gameState = 'PLAYING';
      this.isTimerRunning = true;
      document.getElementById('pause-modal').classList.remove('active');
    }
  }

  openLevelSelectModal() {
    this.gameState = 'PAUSED';
    this.isTimerRunning = false;
    const modal = document.getElementById('level-select-modal');
    const grid = document.getElementById('levels-grid-container');
    grid.innerHTML = '';

    LEVELS.forEach((lvl, idx) => {
      const record = this.records[lvl.id] || { stars: 0, bestTime: null };
      const card = document.createElement('div');
      card.className = `level-card-btn ${idx === this.currentLevelIndex ? 'active' : ''}`;
      
      let starStr = '☆☆☆';
      if (record.stars === 1) starStr = '★☆☆';
      if (record.stars === 2) starStr = '★★☆';
      if (record.stars === 3) starStr = '★★★';

      card.innerHTML = `
        <div class="level-card-number">${lvl.id}</div>
        <div class="level-card-name">${lvl.name}</div>
        <div class="level-card-stars">${starStr}</div>
      `;

      card.addEventListener('click', () => {
        modal.classList.remove('active');
        this.gameState = 'PLAYING';
        this.loadLevel(idx);
      });

      grid.appendChild(card);
    });

    modal.classList.add('active');
  }

  // --- Persistência de Recordes e Estrelas ---

  loadSavedProgress() {
    try {
      const data = localStorage.getItem('block_parkour_progress');
      this.records = data ? JSON.parse(data) : {};
    } catch (e) {
      this.records = {};
    }
  }

  saveLevelRecord(levelId, time, stars) {
    if (!this.records[levelId]) {
      this.records[levelId] = { bestTime: time, stars };
    } else {
      if (!this.records[levelId].bestTime || time < this.records[levelId].bestTime) {
        this.records[levelId].bestTime = time;
      }
      if (stars > this.records[levelId].stars) {
        this.records[levelId].stars = stars;
      }
    }
    try {
      localStorage.setItem('block_parkour_progress', JSON.stringify(this.records));
    } catch (e) {}
  }

  formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  }

  // --- Loop de Jogo Principal (Animate) ---

  animate() {
    requestAnimationFrame(this.animate);

    const now = performance.now();
    let dt = (now - this.lastFrameTime) * 0.001;
    this.lastFrameTime = now;

    // Trava de segurança para saltos de delta time (ex: trocar de aba)
    if (dt > 0.1) dt = 0.1;

    if (this.gameState === 'PLAYING') {
      // Cronômetro
      if (this.isTimerRunning) {
        this.levelTime += dt;
        document.getElementById('hud-timer').innerText = this.formatTime(this.levelTime);
      }

      // Atualiza Jogador
      const playerResult = this.player.update(dt, this.inputState, this.physics);

      if (playerResult.died) {
        this.fallsCount++;
        this.showToast('💥 Você caiu! Respawnando...');
      }

      // Se pisou em bloco quebradiço, aciona animação de queda
      if (playerResult.touchedSpecialBlock && playerResult.touchedSpecialBlock.type === 'CRUMBLE') {
        this.world.triggerCrumble(playerResult.touchedSpecialBlock.collider);
      }

      // Reseta gatilho de pulo do frame
      this.inputState.jumpPressed = false;

      // Atualiza Mundo (Plataformas móveis, estrelas, checkpoints, meta)
      this.world.update(
        dt,
        this.player,
        id => this.onCheckpointReached(id),
        () => this.onCoinCollected(),
        () => this.onVictory()
      );
    }

    // Renderiza a cena Three.js
    this.renderer.render(this.scene, this.camera);
  }
}

// Inicia o jogo assim que a página estiver pronta
window.addEventListener('DOMContentLoaded', () => {
  window.game = new Game();
});
