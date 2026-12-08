/**
 * Moto Entrega 3D - Main Controller & Game Loop
 * Orquestra Three.js, física da moto, tráfego, HUD, minimapa e áudio.
 */

import * as THREE from 'three';
import { Motorcycle } from './bike.js';
import { City } from './city.js';
import { TrafficSystem } from './traffic.js';
import { DeliverySystem } from './delivery.js';
import { GarageSystem } from './garage.js';
import { ObstacleSystem } from './obstacles.js';
import { sound } from './audio.js';

class Game {
  constructor() {
    this.container = document.getElementById('game-container');
    this.clock = new THREE.Clock();

    // Entradas do teclado e touch
    this.input = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      wheelie: false,
      nitro: false
    };

    this.isPlaying = false;

    this._initThree();
    this._initSystems();
    this._initInputHandlers();
    this._initUI();

    // Inicia loop de renderização
    this._animate();
  }

  _initThree() {
    // 1. Cena
    this.scene = new THREE.Scene();

    // 2. Câmera (alcance otimizado para não processar geometrias invisíveis)
    this.camera = new THREE.PerspectiveCamera(
      65,
      window.innerWidth / window.innerHeight,
      0.1,
      420
    );

    // 3. Renderizador WebGL otimizado para 60 FPS
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    // 1.0 garante desempenho suave mesmo em placas integradas
    this.pixelRatio = 1.0;
    this.renderer.setPixelRatio(this.pixelRatio);
    this.container.appendChild(this.renderer.domElement);

    // Variáveis de controle de FPS e qualidade
    this.frameCount = 0;
    this.fpsTimer = 0;
    this.minimapFrame = 0;
    this.qualityMode = 'performance';

    // Redimensionamento de tela
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  _initSystems() {
    // Cidade e ambiente 3D
    this.city = new City(this.scene);

    // Moto com cockpit em 1ª pessoa
    this.bike = new Motorcycle(this.scene, this.camera);

    // Tráfego autônomo
    this.traffic = new TrafficSystem(this.scene, this.city);

    // Sistema de obstáculos e perigos urbanos
    this.obstacles = new ObstacleSystem(this.scene, this.city);

    // Sistema de missões de entrega
    this.delivery = new DeliverySystem(this.city);

    // Garagem de upgrades
    this.garage = new GarageSystem(this.bike, this.delivery);

    // Canvas do Minimapa
    this.minimapCanvas = document.getElementById('minimap-canvas');
    if (this.minimapCanvas) {
      this.minimapCtx = this.minimapCanvas.getContext('2d');
    }
  }

  startGame() {
    if (this.isPlaying) return;
    this.isPlaying = true;
    sound.init();
    sound.resume();
    const startOverlay = document.getElementById('start-overlay');
    if (startOverlay) {
      startOverlay.classList.add('hidden');
      startOverlay.style.display = 'none';
    }
    if (this.delivery.state === 'idle') {
      this.delivery.startNewOrder();
    }
  }

  _initInputHandlers() {
    // Inicia o jogo automaticamente ao pressionar qualquer tecla ou clicar
    window.addEventListener('keydown', (e) => {
      this.startGame();

      const key = e.key ? e.key.toLowerCase() : '';
      const code = e.code || '';

      if (key === 'w' || key === 'arrowup' || code === 'KeyW' || code === 'ArrowUp') this.input.forward = true;
      if (key === 's' || key === 'arrowdown' || code === 'KeyS' || code === 'ArrowDown') this.input.backward = true;
      if (key === 'a' || key === 'arrowleft' || code === 'KeyA' || code === 'ArrowLeft') this.input.left = true;
      if (key === 'd' || key === 'arrowright' || code === 'KeyD' || code === 'ArrowRight') this.input.right = true;
      if (key === ' ' || key === 'spacebar' || code === 'Space') {
        this.input.wheelie = true;
        e.preventDefault();
      }
      if (key === 'n' || key === 'shift' || code === 'KeyN' || code === 'ShiftLeft' || code === 'ShiftRight') this.input.nitro = true;

      if (e.repeat) return;

      // Buzina
      if (key === 'h' || code === 'KeyH') sound.startHorn();

      // Câmera
      if (key === 'c' || code === 'KeyC') {
        const mode = this.bike.toggleCameraMode();
        const btnText = document.querySelector('#btn-camera .btn-text');
        if (btnText) btnText.textContent = mode === 'first' ? '1ª PESSOA' : '3ª PESSOA';
      }

      // Garagem
      if (key === 'g' || code === 'KeyG') this.garage.toggle();

      // Som
      if (key === 'm' || code === 'KeyM') this._toggleAudio();
    });

    window.addEventListener('keyup', (e) => {
      const key = e.key ? e.key.toLowerCase() : '';
      const code = e.code || '';

      if (key === 'w' || key === 'arrowup' || code === 'KeyW' || code === 'ArrowUp') this.input.forward = false;
      if (key === 's' || key === 'arrowdown' || code === 'KeyS' || code === 'ArrowDown') this.input.backward = false;
      if (key === 'a' || key === 'arrowleft' || code === 'KeyA' || code === 'ArrowLeft') this.input.left = false;
      if (key === 'd' || key === 'arrowright' || code === 'KeyD' || code === 'ArrowRight') this.input.right = false;
      if (key === ' ' || key === 'spacebar' || code === 'Space') this.input.wheelie = false;
      if (key === 'n' || key === 'shift' || code === 'KeyN' || code === 'ShiftLeft' || code === 'ShiftRight') this.input.nitro = false;

      // Parar buzina
      if (key === 'h' || code === 'KeyH') sound.stopHorn();
    });

    // Reset de teclas se a janela perder o foco
    window.addEventListener('blur', () => {
      this.input.forward = false;
      this.input.backward = false;
      this.input.left = false;
      this.input.right = false;
      this.input.wheelie = false;
      this.input.nitro = false;
      sound.stopHorn();
    });

    // Touch / Mobile Controls
    this._bindTouchBtn('touch-left', (pressed) => { this.startGame(); this.input.left = pressed; });
    this._bindTouchBtn('touch-right', (pressed) => { this.startGame(); this.input.right = pressed; });
    this._bindTouchBtn('touch-gas', (pressed) => { this.startGame(); this.input.forward = pressed; });
    this._bindTouchBtn('touch-brake', (pressed) => { this.startGame(); this.input.backward = pressed; });
    this._bindTouchBtn('touch-grau', (pressed) => { this.startGame(); this.input.wheelie = pressed; });
    this._bindTouchBtn('touch-nitro', (pressed) => { this.startGame(); this.input.nitro = pressed; });

    const touchHorn = document.getElementById('touch-horn');
    if (touchHorn) {
      touchHorn.addEventListener('touchstart', (e) => { e.preventDefault(); sound.startHorn(); });
      touchHorn.addEventListener('touchend', (e) => { e.preventDefault(); sound.stopHorn(); });
    }
  }

  _bindTouchBtn(id, callback) {
    const el = document.getElementById(id);
    if (!el) return;

    el.addEventListener('touchstart', (e) => {
      e.preventDefault();
      callback(true);
    });
    el.addEventListener('touchend', (e) => {
      e.preventDefault();
      callback(false);
    });
    el.addEventListener('mousedown', () => callback(true));
    el.addEventListener('mouseup', () => callback(false));
  }

  _initUI() {
    // 1. Iniciar Jogo (Desbloqueia áudio e inicia física)
    const btnStart = document.getElementById('btn-start-game');
    const startOverlay = document.getElementById('start-overlay');

    if (btnStart) {
      btnStart.addEventListener('click', () => this.startGame());
    }
    if (startOverlay) {
      startOverlay.addEventListener('click', () => this.startGame());
    }
    if (this.container) {
      this.container.addEventListener('click', () => this.startGame());
    }

    // Botão Modo Qualidade / Desempenho
    const btnQuality = document.getElementById('btn-quality');
    if (btnQuality) {
      btnQuality.addEventListener('click', () => {
        if (this.qualityMode === 'performance') {
          this.qualityMode = 'high';
          this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.35));
          btnQuality.querySelector('.btn-text').textContent = 'ALTA';
          btnQuality.querySelector('.btn-icon').textContent = '💎';
        } else {
          this.qualityMode = 'performance';
          this.renderer.setPixelRatio(1.0);
          btnQuality.querySelector('.btn-text').textContent = 'DESEMPENHO';
          btnQuality.querySelector('.btn-icon').textContent = '⚡';
        }
      });
    }

    // 2. Botão Alternar Câmera
    const btnCam = document.getElementById('btn-camera');
    if (btnCam) {
      btnCam.addEventListener('click', () => {
        const mode = this.bike.toggleCameraMode();
        const text = btnCam.querySelector('.btn-text');
        if (text) text.textContent = mode === 'first' ? '1ª PESSOA' : '3ª PESSOA';
      });
    }

    // 3. Botão Alternar Horário
    const btnTime = document.getElementById('btn-time-of-day');
    if (btnTime) {
      btnTime.addEventListener('click', () => {
        const next = this.city.toggleTimeOfDay();
        const text = btnTime.querySelector('.btn-text');
        const icon = btnTime.querySelector('.btn-icon');
        if (next === 'day') {
          if (text) text.textContent = 'DIA';
          if (icon) icon.textContent = '☀️';
        } else if (next === 'sunset') {
          if (text) text.textContent = 'TARDE';
          if (icon) icon.textContent = '🌆';
        } else {
          if (text) text.textContent = 'NOITE';
          if (icon) icon.textContent = '🌙';
        }
      });
    }

    // 4. Botão Garagem
    const btnGarage = document.getElementById('btn-garage');
    if (btnGarage) {
      btnGarage.addEventListener('click', () => this.garage.toggle());
    }

    // 5. Botão Som
    const btnAudio = document.getElementById('btn-audio');
    if (btnAudio) {
      btnAudio.addEventListener('click', () => this._toggleAudio());
    }

    // 6. Botão Recolher Controles
    const btnToggleCtrl = document.getElementById('btn-toggle-controls');
    const ctrlCard = document.getElementById('controls-card');
    if (btnToggleCtrl && ctrlCard) {
      btnToggleCtrl.addEventListener('click', () => {
        ctrlCard.classList.toggle('collapsed');
        btnToggleCtrl.textContent = ctrlCard.classList.contains('collapsed') ? '+' : '−';
      });
    }

    // 7. Evento de Entrega Concluída
    window.addEventListener('deliverySuccess', (e) => {
      this._showDeliveryCompleteModal(e.detail);
    });

    const btnNextDelivery = document.getElementById('btn-next-delivery');
    if (btnNextDelivery) {
      btnNextDelivery.addEventListener('click', () => {
        const modal = document.getElementById('delivery-modal');
        if (modal) modal.classList.add('hidden');
        this.delivery.startNewOrder();
      });
    }
  }

  _toggleAudio() {
    const isMuted = sound.toggleMute();
    const audioIcon = document.getElementById('audio-icon');
    if (audioIcon) audioIcon.textContent = isMuted ? '🔇' : '🔊';
  }

  _showDeliveryCompleteModal(data) {
    const modal = document.getElementById('delivery-modal');
    const amountEl = document.getElementById('payout-amount');
    const breakdownEl = document.getElementById('delivery-breakdown');
    const hudMoney = document.getElementById('hud-money');
    const hudCount = document.getElementById('hud-deliveries');
    const hudRating = document.getElementById('hud-rating');

    if (modal) modal.classList.remove('hidden');
    if (amountEl) amountEl.textContent = `+ R$ ${data.totalPayout},00`;
    if (breakdownEl) {
      breakdownEl.innerHTML = `
        <div>Taxa Base: <span>R$ ${data.baseReward},00</span></div>
        <div>Gorjeta Pontual: <span>R$ ${data.speedBonus},00</span></div>
        <div>Bônus Grau: <span>R$ ${data.grauBonus},00</span></div>
      `;
    }

    if (hudMoney) hudMoney.textContent = `R$ ${data.money.toFixed(2)}`;
    if (hudCount) hudCount.textContent = data.count;
    if (hudRating) hudRating.textContent = data.rating.toFixed(1);
  }

  _showHazardNotice(text) {
    const notice = document.getElementById('near-miss-notice');
    if (!notice) return;
    notice.innerHTML = `<span>${text}</span>`;
    notice.classList.add('show');
    if (this.hazardTimeout) clearTimeout(this.hazardTimeout);
    this.hazardTimeout = setTimeout(() => {
      notice.classList.remove('show');
    }, 1300);
  }

  _showNearMissPopup() {
    this.delivery.money += 15;
    const hudMoney = document.getElementById('hud-money');
    if (hudMoney) hudMoney.textContent = `R$ ${this.delivery.money.toFixed(2)}`;
    this._showHazardNotice('⚡ FINA NO TRÂNSITO! +R$ 15');
  }

  _onPlayerCrash() {
    this._showHazardNotice('💥 BATIDA NO TRÂNSITO!');
    // Reduz velocidade e reseta grau
    this.bike.velocity *= 0.35;
    this.bike.wheelieAngle = 0;
  }

  /**
   * Atualização contínua do HUD do velocímetro e cockpit
   */
  _updateHUD() {
    const kmh = this.bike.getSpeedKmh();

    // 1. Velocímetro digital
    const speedEl = document.getElementById('gauge-speed');
    if (speedEl) speedEl.textContent = Math.abs(kmh);

    // 2. Marcha
    const gearEl = document.getElementById('gauge-gear');
    if (gearEl) gearEl.textContent = this.bike.gear === 0 ? 'N' : this.bike.gear;

    // 3. Barra de RPM
    const rpmBar = document.getElementById('rpm-bar');
    if (rpmBar) {
      const rpmPercent = Math.min(100, (this.bike.rpm / 12000) * 100);
      rpmBar.style.width = `${rpmPercent}%`;
    }

    // 4. Barra de Nitro
    const nitroFill = document.getElementById('nitro-fill');
    if (nitroFill) {
      nitroFill.style.width = `${(this.bike.nitro / this.bike.maxNitro) * 100}%`;
    }

    // 5. Banner de Grau (Wheelie)
    const grauBanner = document.getElementById('grau-banner');
    const grauScoreEl = document.getElementById('grau-score');
    if (grauBanner && grauScoreEl) {
      if (this.bike.isWheelie) {
        grauBanner.classList.add('active');
        grauScoreEl.textContent = `${this.bike.wheelieScore} pts`;
      } else {
        grauBanner.classList.remove('active');
      }
    }

    // 6. Alerta de Missão / Entrega
    const missionCard = document.getElementById('mission-hud');
    const missionTag = document.getElementById('mission-step-tag');
    const missionTimer = document.getElementById('mission-timer');
    const missionDist = document.getElementById('mission-distance');
    const missionTimeBar = document.getElementById('mission-time-bar');
    const missionTitle = document.getElementById('mission-title');
    const missionAddress = document.getElementById('mission-address');
    const missionReward = document.getElementById('mission-reward');
    const missionIcon = document.getElementById('mission-icon');

    if (this.delivery.activeMission && this.delivery.state !== 'completed') {
      if (missionCard) missionCard.style.display = 'block';

      const m = this.delivery.activeMission;
      if (missionTitle) missionTitle.textContent = m.restaurant;
      if (missionAddress) missionAddress.textContent = m.address;
      if (missionReward) missionReward.textContent = `R$ ${m.reward}`;
      if (missionIcon) missionIcon.textContent = m.icon;

      if (this.delivery.state === 'pickup') {
        if (missionTag) missionTag.textContent = 'RETIRAR PEDIDO';
        if (missionCard) missionCard.classList.remove('delivering');
      } else {
        if (missionTag) missionTag.textContent = 'ENTREGAR AO CLIENTE';
        if (missionCard) missionCard.classList.add('delivering');
      }

      // Tempo
      const mins = Math.floor(this.delivery.timer / 60);
      const secs = Math.floor(this.delivery.timer % 60);
      if (missionTimer) {
        missionTimer.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      }

      if (missionTimeBar) {
        const timeRatio = (this.delivery.timer / this.delivery.maxTime) * 100;
        missionTimeBar.style.width = `${Math.max(0, timeRatio)}%`;
      }

      // Distância
      const targetPos = this.delivery.getTargetCoords();
      if (targetPos && missionDist) {
        const dist = Math.round(this.bike.position.distanceTo(new THREE.Vector3(targetPos.x, 0, targetPos.z)));
        missionDist.textContent = `${dist}m`;
      }
    }
  }

  /**
   * Renderiza o GPS Minimapa / Radar no Canvas 2D
   */
  _drawMinimap() {
    if (!this.minimapCtx) return;
    const ctx = this.minimapCtx;
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;

    // Fundo escuro do radar
    ctx.fillStyle = '#060a14';
    ctx.fillRect(0, 0, w, h);

    // Círculos concêntricos de radar
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 35, 0, Math.PI * 2);
    ctx.arc(w / 2, h / 2, 70, 0, Math.PI * 2);
    ctx.stroke();

    const scale = 0.55; // Metros para pixels do radar
    const cx = w / 2;
    const cy = h / 2;

    // 1. Carros do tráfego (Pontos vermelhos)
    const trafficCars = this.traffic.getTrafficPositions();
    ctx.fillStyle = '#ff3344';
    trafficCars.forEach(tc => {
      const dx = (tc.x - this.bike.position.x) * scale;
      const dz = (tc.z - this.bike.position.z) * scale;
      if (Math.abs(dx) < cx && Math.abs(dz) < cy) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dz, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 1.5. Obstáculos próximos no radar (Lombadas amarelo, Óleo roxo)
    if (this.obstacles) {
      ctx.fillStyle = '#ffcc00';
      this.obstacles.speedBumps.forEach(sb => {
        const dx = (sb.x - this.bike.position.x) * scale;
        const dz = (sb.z - this.bike.position.z) * scale;
        if (Math.abs(dx) < cx && Math.abs(dz) < cy) {
          ctx.fillRect(cx + dx - 2, cy + dz - 1, 4, 2);
        }
      });
      ctx.fillStyle = '#cc44ff';
      this.obstacles.oilSlicks.forEach(oil => {
        const dx = (oil.x - this.bike.position.x) * scale;
        const dz = (oil.z - this.bike.position.z) * scale;
        if (Math.abs(dx) < cx && Math.abs(dz) < cy) {
          ctx.beginPath();
          ctx.arc(cx + dx, cy + dz, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    // 2. Sinalizador de Entrega (Ponto pulsante verde/ciano)
    const targetPos = this.delivery.getTargetCoords();
    if (targetPos) {
      const tx = (targetPos.x - this.bike.position.x) * scale;
      const tz = (targetPos.z - this.bike.position.z) * scale;

      // Trava na borda se estiver fora da tela do radar
      const clampedX = Math.max(-cx + 8, Math.min(cx - 8, tx));
      const clampedZ = Math.max(-cy + 8, Math.min(cy - 8, tz));

      ctx.fillStyle = this.delivery.state === 'pickup' ? '#00f0ff' : '#00ff88';
      ctx.beginPath();
      ctx.arc(cx + clampedX, cy + clampedZ, 5, 0, Math.PI * 2);
      ctx.fill();

      // Anel pulsante
      ctx.strokeStyle = ctx.fillStyle;
      ctx.beginPath();
      ctx.arc(cx + clampedX, cy + clampedZ, 8 + Math.sin(Date.now() * 0.01) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 3. Moto do Jogador (Seta Ciano apontando na direção do heading)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.bike.heading);

    ctx.fillStyle = '#00f0ff';
    ctx.beginPath();
    ctx.moveTo(0, 7);
    ctx.lineTo(5, -6);
    ctx.lineTo(0, -3);
    ctx.lineTo(-5, -6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  _animate() {
    requestAnimationFrame(() => this._animate());

    const delta = this.clock.getDelta();

    // Contador e medição de FPS real
    this.frameCount++;
    this.fpsTimer += delta;
    if (this.fpsTimer >= 0.5) {
      const currentFps = Math.round(this.frameCount / this.fpsTimer);
      const fpsEl = document.getElementById('fps-counter');
      if (fpsEl) {
        fpsEl.textContent = `${currentFps} FPS`;
        if (currentFps >= 50) {
          fpsEl.style.color = '#00ff88';
        } else if (currentFps >= 30) {
          fpsEl.style.color = '#ffbe0b';
        } else {
          fpsEl.style.color = '#ff0055';
        }
      }
      this.frameCount = 0;
      this.fpsTimer = 0;
    }

    if (this.isPlaying) {
      // 1. Atualiza a moto
      this.bike.update(delta, this.input);

      // 2. Colisão física sólida com prédios e postes (impede atravessar)
      const col = this.city.checkCollision(this.bike.position.x, this.bike.position.z, 0.75);
      if (col && col.hit) {
        if (col.type === 'pole') {
          // Colisão com poste: empurra para fora do poste e rebate
          const dx = this.bike.position.x - col.x;
          const dz = this.bike.position.z - col.z;
          const dist = Math.hypot(dx, dz) || 0.1;
          const pushDistance = (col.radius + 0.85);
          this.bike.position.x = col.x + (dx / dist) * pushDistance;
          this.bike.position.z = col.z + (dz / dist) * pushDistance;
          this.bike.velocity = -Math.abs(this.bike.velocity) * 0.4;
          sound.playCrash();
          this._showHazardNotice('💥 BATIDA NO POSTE!');
        } else {
          // Colisão com prédio
          const backDir = new THREE.Vector3(-Math.sin(this.bike.heading), 0, -Math.cos(this.bike.heading));
          this.bike.position.addScaledVector(backDir, 1.4);
          this.bike.velocity = -Math.abs(this.bike.velocity) * 0.3;
          sound.playCrash();
          this._showHazardNotice('💥 BATIDA NO PRÉDIO!');
        }
      }

      // 3. Atualiza tráfego e detecção de fina / colisão
      const kmh = this.bike.getSpeedKmh();
      this.traffic.update(
        delta,
        this.bike.position,
        kmh,
        () => this._showNearMissPopup(),
        () => this._onPlayerCrash()
      );

      // 4. Atualiza obstáculos interativos (lombadas, cones, óleo, barreiras, caixas)
      if (this.obstacles) {
        this.obstacles.update(delta, this.bike, {
          onSpeedBumpJump: () => this._showHazardNotice('🚀 SALTO NA LOMBADA!'),
          onSpeedBumpGrau: () => {
            this.delivery.money += 25;
            const hudMoney = document.getElementById('hud-money');
            if (hudMoney) hudMoney.textContent = `R$ ${this.delivery.money.toFixed(2)}`;
            this._showHazardNotice('🔥 SALTO NO GRAU! +R$ 25');
          },
          onConeHit: () => this._showHazardNotice('⚠️ CONE ATINGIDO!'),
          onBarrierHit: () => this._showHazardNotice('💥 BLOQUEIO DE OBRAS!'),
          onOilSlip: () => this._showHazardNotice('🛢️ PISTA COM ÓLEO! DERRAPANDO!'),
          onBoxSmash: () => {
            this.delivery.money += 10;
            const hudMoney = document.getElementById('hud-money');
            if (hudMoney) hudMoney.textContent = `R$ ${this.delivery.money.toFixed(2)}`;
            this._showHazardNotice('📦 CAIXA DESTRUÍDA! +R$ 10');
          }
        });
      }

      // 5. Atualiza sistema de entregas
      this.delivery.update(delta, this.bike.position, this.bike.isWheelie);

      // 6. Atualiza elementos animados da cidade (feixe de luz)
      this.city.update(delta);

      // 7. Atualiza HUD
      this._updateHUD();

      // 8. Radar minimapa atualizado a cada 2 frames para economizar CPU
      this.minimapFrame = (this.minimapFrame + 1) % 2;
      if (this.minimapFrame === 0) {
        this._drawMinimap();
      }
    }

    // Renderiza cena 3D
    this.renderer.render(this.scene, this.camera);
  }
}

// Inicia o jogo assim que a página carrega
window.addEventListener('DOMContentLoaded', () => {
  new Game();
});
