import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { CarAudioManager } from './audio.js';
import { LoweredCar } from './car.js';
import { CityWorld } from './world.js';

// ============================================================
// MAIN GAME CONTROLLER - CARROS REBAIXADOS BRASIL 3D
// ============================================================

class Game {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.clock = new THREE.Clock();

    // Estado de Entrada (Teclado e Touch)
    this.input = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      handbrake: false,
      horn: false
    };

    // Modos de Câmera: 'chase', 'low_ground', 'hood', 'orbit'
    this.cameraModes = ['chase', 'low_ground', 'hood', 'orbit'];
    this.cameraModeIndex = 0;
    this.orbitControls = null;

    // Subsistemas
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.audio = null;
    this.car = null;
    this.world = null;

    // Monitoramento de FPS
    this.fpsCount = 0;
    this.fpsLastTime = performance.now();
    this.currentFps = 60;

    // Configurações de Gráficos (com carregamento do localStorage)
    this.graphics = this.loadGraphicsSettings();

    // Inicialização
    this.initThree();
    this.initSystems();
    this.initInput();
    this.initUI();
    this.applyGraphicsSettings(this.graphics, false);
    this.animate();

    console.log('Jogo de Carros Rebaixados inicializado com sucesso!');
  }

  loadGraphicsSettings() {
    const defaults = {
      preset: 'medium',
      resolution: '1.0',
      shadows: 'low',
      streetlights: 'on',
      particles: 'full',
      fps: 'on'
    };
    try {
      const saved = localStorage.getItem('rebaixados_graphics');
      if (saved) return Object.assign(defaults, JSON.parse(saved));
    } catch (e) {}
    return defaults;
  }

  // ============================================================
  // THREE.JS SETUP COM ILUMINAÇÃO E SHADOWS OTIMIZADOS
  // ============================================================
  initThree() {
    // Cena
    this.scene = new THREE.Scene();

    // Câmera
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      600
    );
    this.camera.position.set(0, 3, -6);

    // Renderer WebGL configurado com base nas opções
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    const initialScale = parseFloat(this.graphics.resolution) || 1.0;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, initialScale));
    this.renderer.shadowMap.enabled = (this.graphics.shadows !== 'off');
    this.renderer.shadowMap.type = (this.graphics.shadows === 'high') ? THREE.PCFSoftShadowMap : THREE.BasicShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.container.appendChild(this.renderer.domElement);

    // Orbit Controls (para o modo de câmera livre/inspeção da oficina)
    this.orbitControls = new OrbitControls(this.camera, this.renderer.domElement);
    this.orbitControls.enableDamping = true;
    this.orbitControls.dampingFactor = 0.05;
    this.orbitControls.maxPolarAngle = Math.PI / 2 - 0.02; // Não atravessar o chão
    this.orbitControls.minDistance = 2.0;
    this.orbitControls.maxDistance = 20.0;
    this.orbitControls.enabled = false;

    // Resize
    window.addEventListener('resize', () => this.onWindowResize());
  }

  initSystems() {
    // Áudio
    this.audio = new CarAudioManager();

    // Mundo Urbano Brasileiro
    this.world = new CityWorld(this.scene);

    // Carro Rebaixado
    this.car = new LoweredCar(this.scene, this.audio);
    this.car.resetPosition(0, 5); // Iniciar na pista principal
  }

  // ============================================================
  // GERENCIAMENTO DE ENTRADA (TECLADO / TOUCH)
  // ============================================================
  initInput() {
    window.addEventListener('keydown', (e) => {
      // Primeira interação inicializa o áudio se necessário
      this.audio.init();

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      switch (e.code) {
        // Direção
        case 'KeyW':
        case 'ArrowUp':
          this.input.forward = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
          this.input.backward = true;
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
          this.input.handbrake = true;
          break;

        // Suspensão a Ar
        case 'KeyQ':
          this.car.adjustSuspensionFront(-0.1);
          break;
        case 'KeyE':
          this.car.adjustSuspensionFront(0.1);
          break;
        case 'KeyZ':
          this.car.adjustSuspensionRear(-0.1);
          break;
        case 'KeyC':
          this.cycleCamera();
          break;
        case 'KeyX':
          // Alternar entre socado no chão e levantado
          if (this.car.suspensionFront < 0.2) {
            this.car.liftAll();
          } else {
            this.car.dropAll();
          }
          break;

        // Acessórios
        case 'KeyF':
          const lights = this.car.toggleHeadlights();
          this.car.toggleNeon();
          document.getElementById('btn-lights').classList.toggle('active', lights);
          break;
        case 'KeyB':
          this.input.horn = true;
          break;
        case 'KeyM':
          this.toggleStereo();
          break;
        case 'KeyG':
          this.toggleGarageModal();
          break;
        case 'KeyO':
          this.toggleGraphicsModal();
          break;
        case 'KeyR':
          this.car.resetPosition(0, 0);
          break;
      }
    });

    window.addEventListener('keyup', (e) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          this.input.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          this.input.backward = false;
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
          this.input.handbrake = false;
          break;
        case 'KeyB':
          this.input.horn = false;
          break;
      }
    });

    // Controles Touch virtuais
    this.setupTouchControls();
  }

  setupTouchControls() {
    const bindTouch = (id, onStart, onEnd) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.audio.init();
        onStart();
      });
      el.addEventListener('touchend', (e) => {
        e.preventDefault();
        onEnd();
      });
      el.addEventListener('mousedown', () => {
        this.audio.init();
        onStart();
      });
      el.addEventListener('mouseup', () => onEnd());
      el.addEventListener('mouseleave', () => onEnd());
    };

    bindTouch('touch-gas', () => this.input.forward = true, () => this.input.forward = false);
    bindTouch('touch-reverse', () => this.input.backward = true, () => this.input.backward = false);
    bindTouch('touch-left', () => this.input.left = true, () => this.input.left = false);
    bindTouch('touch-right', () => this.input.right = true, () => this.input.right = false);
    bindTouch('touch-brake', () => this.input.handbrake = true, () => this.input.handbrake = false);
  }

  // ============================================================
  // INTERFACE HUD & BOTÕES INTERATIVOS
  // ============================================================
  initUI() {
    // Botões Suspensão
    document.getElementById('btn-front-up').addEventListener('click', () => {
      this.audio.init();
      this.car.adjustSuspensionFront(0.12);
    });
    document.getElementById('btn-front-down').addEventListener('click', () => {
      this.audio.init();
      this.car.adjustSuspensionFront(-0.12);
    });
    document.getElementById('btn-rear-up').addEventListener('click', () => {
      this.audio.init();
      this.car.adjustSuspensionRear(0.12);
    });
    document.getElementById('btn-rear-down').addEventListener('click', () => {
      this.audio.init();
      this.car.adjustSuspensionRear(-0.12);
    });
    document.getElementById('btn-slam').addEventListener('click', () => {
      this.audio.init();
      this.car.dropAll();
    });
    document.getElementById('btn-lift').addEventListener('click', () => {
      this.audio.init();
      this.car.liftAll();
    });
    document.getElementById('btn-dance').addEventListener('click', () => {
      this.audio.init();
      this.car.bounceDance();
    });

    // Topo HUD
    document.getElementById('btn-stereo').addEventListener('click', () => this.toggleStereo());
    document.getElementById('stereo-card').addEventListener('click', () => this.toggleStereo());

    document.getElementById('btn-lights').addEventListener('click', (e) => {
      this.audio.init();
      const hl = this.car.toggleHeadlights();
      this.car.toggleNeon();
      e.currentTarget.classList.toggle('active', hl);
    });

    document.getElementById('btn-tod').addEventListener('click', (e) => {
      const isNight = !this.world.isNightMode;
      this.world.setNightMode(isNight);
      document.getElementById('tod-label').textContent = isNight ? 'Noite' : 'Tarde';
      e.currentTarget.querySelector('span:first-child').textContent = isNight ? '🌙' : '☀️';
    });

    document.getElementById('btn-camera').addEventListener('click', () => this.cycleCamera());
    document.getElementById('btn-garage').addEventListener('click', () => this.toggleGarageModal());
    document.getElementById('btn-graphics').addEventListener('click', () => this.toggleGraphicsModal());
    document.getElementById('btn-help').addEventListener('click', () => this.toggleHelpModal());

    // Modais
    document.getElementById('close-garage').addEventListener('click', () => this.toggleGarageModal(false));
    document.getElementById('btn-save-garage').addEventListener('click', () => this.toggleGarageModal(false));
    document.getElementById('close-graphics').addEventListener('click', () => this.toggleGraphicsModal(false));
    document.getElementById('btn-save-graphics').addEventListener('click', () => this.toggleGraphicsModal(false));
    document.getElementById('close-help').addEventListener('click', () => this.toggleHelpModal(false));
    document.getElementById('btn-close-help-confirm').addEventListener('click', () => this.toggleHelpModal(false));

    // Customizações da Oficina e Gráficos
    this.setupGarageSelectors();
    this.setupGraphicsControls();
  }

  setupGarageSelectors() {
    // Seleção de Modelo
    document.querySelectorAll('.car-card').forEach(card => {
      card.addEventListener('click', (e) => {
        document.querySelectorAll('.car-card').forEach(c => c.classList.remove('selected'));
        const target = e.currentTarget;
        target.classList.add('selected');
        const model = target.getAttribute('data-model');
        this.car.setModel(model);
      });
    });

    // Cores da Lataria
    document.querySelectorAll('#car-colors .color-swatch').forEach(swatch => {
      swatch.addEventListener('click', (e) => {
        document.querySelectorAll('#car-colors .color-swatch').forEach(s => s.classList.remove('active'));
        e.currentTarget.classList.add('active');
        const color = parseInt(e.currentTarget.getAttribute('data-color'), 16);
        this.car.setColor(color);
      });
    });

    // Cores das Rodas
    document.querySelectorAll('#wheel-colors .color-swatch').forEach(swatch => {
      swatch.addEventListener('click', (e) => {
        document.querySelectorAll('#wheel-colors .color-swatch').forEach(s => s.classList.remove('active'));
        e.currentTarget.classList.add('active');
        const color = parseInt(e.currentTarget.getAttribute('data-color'), 16);
        this.car.setWheelColor(color);
      });
    });

    // Cores do Neon
    document.querySelectorAll('#neon-colors .color-swatch').forEach(swatch => {
      swatch.addEventListener('click', (e) => {
        document.querySelectorAll('#neon-colors .color-swatch').forEach(s => s.classList.remove('active'));
        e.currentTarget.classList.add('active');
        const color = parseInt(e.currentTarget.getAttribute('data-color'), 16);
        this.car.setNeonColor(color);
      });
    });
  }

  toggleStereo() {
    this.audio.init();
    const active = this.audio.toggleStereo();
    const btn = document.getElementById('btn-stereo');
    const label = document.getElementById('stereo-label');
    const status = document.getElementById('stereo-status');

    btn.classList.toggle('active', active);
    label.textContent = active ? 'Paredão: TOCANDO' : 'Paredão: OFF';
    status.textContent = active ? 'GRAVE 808 NO TALO 🔥' : 'SUBGRAVE PAUSADO';
  }

  cycleCamera() {
    this.cameraModeIndex = (this.cameraModeIndex + 1) % this.cameraModes.length;
    const mode = this.cameraModes[this.cameraModeIndex];

    const labels = {
      chase: '3ª Pessoa',
      low_ground: 'Chão / Traseira',
      hood: 'Capô',
      orbit: 'Órbita Livre'
    };

    document.getElementById('cam-label').textContent = labels[mode];

    if (mode === 'orbit') {
      this.orbitControls.enabled = true;
      this.orbitControls.target.copy(this.car.position);
    } else {
      this.orbitControls.enabled = false;
    }
  }

  toggleGarageModal(forceState) {
    const modal = document.getElementById('garage-modal');
    const isOpen = forceState !== undefined ? forceState : !modal.classList.contains('open');
    modal.classList.toggle('open', isOpen);
  }

  toggleGraphicsModal(forceState) {
    const modal = document.getElementById('graphics-modal');
    const isOpen = forceState !== undefined ? forceState : !modal.classList.contains('open');
    modal.classList.toggle('open', isOpen);
    if (isOpen) {
      this.syncGraphicsForm();
    }
  }

  setupGraphicsControls() {
    // Presets rápidos (Muito Leve, Equilibrado, Alto)
    document.querySelectorAll('.preset-card').forEach(card => {
      card.addEventListener('click', (e) => {
        const preset = e.currentTarget.getAttribute('data-preset');
        if (preset === 'low') {
          this.graphics = {
            preset: 'low',
            resolution: '0.75',
            shadows: 'off',
            streetlights: 'off',
            particles: 'low',
            fps: 'on'
          };
        } else if (preset === 'medium') {
          this.graphics = {
            preset: 'medium',
            resolution: '1.0',
            shadows: 'low',
            streetlights: 'on',
            particles: 'full',
            fps: 'on'
          };
        } else if (preset === 'high') {
          this.graphics = {
            preset: 'high',
            resolution: '1.5',
            shadows: 'high',
            streetlights: 'on',
            particles: 'full',
            fps: 'on'
          };
        }
        this.applyGraphicsSettings(this.graphics, true);
      });
    });

    // Ajustes individuais dos selects
    const bindSelect = (id, prop) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', (e) => {
        this.graphics[prop] = e.target.value;
        this.graphics.preset = 'custom';
        this.applyGraphicsSettings(this.graphics, true);
      });
    };

    bindSelect('opt-resolution', 'resolution');
    bindSelect('opt-shadows', 'shadows');
    bindSelect('opt-streetlights', 'streetlights');
    bindSelect('opt-particles', 'particles');
    bindSelect('opt-fps', 'fps');
  }

  syncGraphicsForm() {
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    };
    setVal('opt-resolution', this.graphics.resolution);
    setVal('opt-shadows', this.graphics.shadows);
    setVal('opt-streetlights', this.graphics.streetlights);
    setVal('opt-particles', this.graphics.particles);
    setVal('opt-fps', this.graphics.fps);

    document.querySelectorAll('.preset-card').forEach(c => {
      if (c.getAttribute('data-preset') === this.graphics.preset) {
        c.classList.add('selected');
      } else {
        c.classList.remove('selected');
      }
    });
  }

  applyGraphicsSettings(cfg, save = true) {
    this.graphics = Object.assign({}, cfg);

    // 1. Resolução / Escala de renderização (alívio imediato na GPU)
    const scale = parseFloat(this.graphics.resolution) || 1.0;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, scale));
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    // 2. Sombras dinâmicas (desligar elimina dezenas de passadas de sombra)
    if (this.graphics.shadows === 'off') {
      this.renderer.shadowMap.enabled = false;
      this.world.setShadows('off');
    } else {
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = (this.graphics.shadows === 'high') ? THREE.PCFSoftShadowMap : THREE.BasicShadowMap;
      this.world.setShadows(this.graphics.shadows);
    }

    // 3. Luzes dos postes da cidade
    this.world.setStreetLightsEnabled(this.graphics.streetlights === 'on');

    // 4. Qualidade de partículas (faíscas e fumaça)
    this.world.setParticleQuality(this.graphics.particles);

    // 5. Exibição do contador de FPS
    const fpsEl = document.getElementById('fps-counter');
    if (fpsEl) {
      fpsEl.style.display = (this.graphics.fps === 'on') ? 'flex' : 'none';
    }

    this.syncGraphicsForm();

    if (save) {
      try {
        localStorage.setItem('rebaixados_graphics', JSON.stringify(this.graphics));
      } catch (e) {}
    }
  }

  toggleHelpModal(forceState) {
    const modal = document.getElementById('help-modal');
    const isOpen = forceState !== undefined ? forceState : !modal.classList.contains('open');
    modal.classList.toggle('open', isOpen);
  }

  // ============================================================
  // CÂMERA DINÂMICA
  // ============================================================
  updateCamera(dt) {
    const mode = this.cameraModes[this.cameraModeIndex];
    const carPos = this.car.position;
    const heading = this.car.heading;

    if (mode === 'orbit') {
      this.orbitControls.target.copy(carPos);
      this.orbitControls.update();
      return;
    }

    let targetPos = new THREE.Vector3();
    let lookTarget = new THREE.Vector3();

    if (mode === 'chase') {
      // Câmera 3ª pessoa suave
      const dist = 5.2 + (Math.abs(this.car.speedKmh) / 160) * 2.0;
      const height = 2.1 + (Math.abs(this.car.speedKmh) / 160) * 0.5;

      targetPos.set(
        carPos.x - Math.sin(heading) * dist,
        carPos.y + height,
        carPos.z - Math.cos(heading) * dist
      );
      lookTarget.set(
        carPos.x + Math.sin(heading) * 2.0,
        carPos.y + 0.9,
        carPos.z + Math.cos(heading) * 2.0
      );
    } else if (mode === 'low_ground') {
      // Câmera traseira baixa rente ao chão (mostra o carro colado no asfalto e as faíscas!)
      const dist = 3.6;
      const height = 0.5;

      targetPos.set(
        carPos.x - Math.sin(heading) * dist,
        carPos.y + height,
        carPos.z - Math.cos(heading) * dist
      );
      lookTarget.set(carPos.x, carPos.y + 0.4, carPos.z);
    } else if (mode === 'hood') {
      // Câmera no capô
      targetPos.set(
        carPos.x + Math.sin(heading) * 0.4,
        carPos.y + 0.95,
        carPos.z + Math.cos(heading) * 0.4
      );
      lookTarget.set(
        carPos.x + Math.sin(heading) * 15.0,
        carPos.y + 0.8,
        carPos.z + Math.cos(heading) * 15.0
      );
    }

    // Interpolação suave de posição
    this.camera.position.lerp(targetPos, Math.min(1, dt * 8));
    this.camera.lookAt(lookTarget);
  }

  // ============================================================
  // LOOP PRINCIPAL (FRAME / ANIMAÇÃO)
  // ============================================================
  animate() {
    requestAnimationFrame(() => this.animate());

    const dt = Math.min(0.1, this.clock.getDelta());

    // Monitoramento e Exibição de FPS em Tempo Real
    this.fpsCount++;
    const now = performance.now();
    if (now - this.fpsLastTime >= 400) {
      this.currentFps = Math.round((this.fpsCount * 1000) / (now - this.fpsLastTime));
      this.fpsCount = 0;
      this.fpsLastTime = now;
      const fpsEl = document.getElementById('fps-counter');
      if (fpsEl && this.graphics.fps === 'on') {
        fpsEl.textContent = `${this.currentFps} FPS`;
        if (this.currentFps < 30) {
          fpsEl.style.color = '#ff4444';
          fpsEl.style.borderColor = 'rgba(255, 68, 68, 0.4)';
        } else if (this.currentFps < 50) {
          fpsEl.style.color = '#ffaa00';
          fpsEl.style.borderColor = 'rgba(255, 170, 0, 0.4)';
        } else {
          fpsEl.style.color = '#00ff88';
          fpsEl.style.borderColor = 'rgba(0, 255, 136, 0.4)';
        }
      }
    }

    // Atualizar Carro
    this.car.update(dt, this.input);

    // Detecção de colisão com lombadas e raspagem
    const avgSusp = (this.car.suspensionFront + this.car.suspensionRear) / 2;
    const bumpInfo = this.world.checkSpeedBumpImpact(this.car.position, avgSusp);

    if (bumpInfo.hit) {
      if (bumpInfo.scraping && Math.abs(this.car.speedKmh) > 5) {
        // Raspar violentamente e desacelerar
        this.world.emitSparks(this.car.position, this.car.heading, 1.8);
        this.car.speed *= 0.94; // Perde velocidade ao bater no quebra-mola
      }
    }

    // Se estiver raspando no chão (chassi colado)
    if (this.car.isScrapingGround) {
      this.world.emitSparks(this.car.position, this.car.heading, 1.0);
    }

    // Fumaça de Pneu no Burnout / Drift
    if (this.input.handbrake && Math.abs(this.car.speedKmh) > 15) {
      this.car.wheels.filter(w => !w.isFront).forEach(w => {
        const wp = new THREE.Vector3();
        w.mount.getWorldPosition(wp);
        this.world.emitTireSmoke(wp);
      });
    }

    // Atualizar partículas
    this.world.updateParticles(dt);

    // Atualizar Câmera
    this.updateCamera(dt);

    // Atualizar HUD
    this.updateHUD();

    // Renderizar Cena
    this.renderer.render(this.scene, this.camera);
  }

  // ============================================================
  // ATUALIZAÇÃO DO PAINEL HUD (VELOCÍMETRO, RPM, SUSPENSÃO)
  // ============================================================
  updateHUD() {
    // Velocímetro KM/H
    document.getElementById('speed-val').textContent = Math.abs(this.car.speedKmh);

    // Marcha calculada
    let gearText = '1ª';
    const spd = Math.abs(this.car.speedKmh);
    if (this.car.speed < -0.5) gearText = 'R';
    else if (spd < 1) gearText = 'N';
    else if (spd < 35) gearText = '1ª';
    else if (spd < 70) gearText = '2ª';
    else if (spd < 105) gearText = '3ª';
    else if (spd < 140) gearText = '4ª';
    else gearText = '5ª';
    document.getElementById('gear-val').textContent = gearText;

    // RPM e Barra
    const rpm = Math.round(this.car.rpm);
    document.getElementById('rpm-val').textContent = rpm;
    const rpmPercent = Math.min(100, Math.max(10, (rpm / 7200) * 100));
    document.getElementById('rpm-bar').style.width = `${rpmPercent}%`;

    // Shift Light (luz de corte de giro)
    const shiftLight = document.getElementById('shift-light');
    if (rpm >= 6600) {
      shiftLight.classList.add('redline');
    } else {
      shiftLight.classList.remove('redline');
    }

    // Indicadores de Suspensão a Ar (PSI)
    const frontPsi = Math.round(this.car.suspensionFront * 100);
    const rearPsi = Math.round(this.car.suspensionRear * 100);
    document.getElementById('front-psi').textContent = `${frontPsi} PSI`;
    document.getElementById('rear-psi').textContent = `${rearPsi} PSI`;

    // Visualizador de Equalizador do Paredão de Som
    if (this.audio.stereoEnabled) {
      const p = this.audio.bassPulsing;
      for (let i = 1; i <= 5; i++) {
        const bar = document.getElementById(`eq-${i}`);
        if (bar) {
          const h = Math.max(4, Math.floor(6 + p * (14 + Math.random() * 12)));
          bar.style.height = `${h}px`;
          bar.classList.add('active');
        }
      }
    } else {
      for (let i = 1; i <= 5; i++) {
        const bar = document.getElementById(`eq-${i}`);
        if (bar) {
          bar.style.height = '6px';
          bar.classList.remove('active');
        }
      }
    }
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}

// Iniciar Jogo quando a página carregar
window.addEventListener('DOMContentLoaded', () => {
  window.gameInstance = new Game();
});
