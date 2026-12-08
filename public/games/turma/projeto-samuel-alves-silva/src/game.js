/**
 * FESTIVAL DE PIPA 3D - NÚCLEO DO JOGO E COMBATE DE LINHA (GAME ENGINE)
 * Coordena Three.js, câmeras, física de combate, cruzamentos, IA e radar.
 */

class GameEngine {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.clock = new THREE.Clock();

    // Estado do Vento
    this.windBaseSpeed = 16.0; // km/h
    this.windSpeed = 16.0;
    this.windAngle = Math.PI * 0.15; // Direção em radianos
    this.windVector = new THREE.Vector3(0, 0, -12);
    this.gustTimer = 0;

    // Câmera e Modos
    this.cameraMode = 'laje'; // 'laje' (visão da laje) ou 'kite' (acompanha a pipa)
    this.playerAnchor = new THREE.Vector3(0, 11.2, 0); // Posição das mãos na laje

    // Estado dos controles
    this.keys = {
      left: false,
      right: false,
      up: false,
      down: false,
      pull: false,
      release: false
    };

    // Bots no jogo
    this.bots = [];

    // Inicialização dos subsistemas
    this.initThree();
    this.world = new GameWorld(this.scene);
    this.shop = new ShopSystem(this);
    this.initPlayerKite();
    this.initBots();
    this.setupEventListeners();
  }

  initThree() {
    // Cena
    this.scene = new THREE.Scene();

    // Câmera Perspectiva
    this.camera = new THREE.PerspectiveCamera(
      65,
      window.innerWidth / window.innerHeight,
      0.2,
      600
    );
    this.updateCameraPosition();

    // Renderizador WebGL com sombras e tomemapping
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
  }

  initPlayerKite() {
    // Pipa do Jogador
    const eqKite = this.shop.equipped.kite;
    this.playerKite = new Kite(this.scene, {
      isBot: false,
      name: 'Você',
      pattern: eqKite,
      initialPos: new THREE.Vector3(0, 34, -45),
      lineLength: 52,
      tailLength: 36,
      ribbonColor: 0x00e5ff,
      ribbonAccent: 0xffeb3b
    });

    // Linha do Jogador
    const lineProf = this.shop.getCurrentLineProfile();
    this.playerLine = new KiteLine(this.scene, {
      color: lineProf.color,
      type: lineProf.id,
      sharpness: lineProf.sharpness,
      durability: lineProf.durability
    });
  }

  initBots() {
    const botData = [
      { name: 'Zezinho da Laje', pattern: 'dragon', skill: 1.2, offset: new THREE.Vector3(32, 11, -40) },
      { name: 'Pedrinho do Beco', pattern: 'sunset', skill: 1.6, offset: new THREE.Vector3(-36, 10, -55) },
      { name: 'Marquinhos Raia', pattern: 'neon', skill: 2.2, offset: new THREE.Vector3(18, 12, -75) },
      { name: 'Mestre do Relo', pattern: 'brazil', skill: 2.8, offset: new THREE.Vector3(-22, 11, -85) }
    ];

    botData.forEach(b => {
      const bot = new BotPipeiro(this.scene, {
        name: b.name,
        pattern: b.pattern,
        skill: b.skill,
        anchorPos: b.offset
      });
      this.bots.push(bot);
    });
  }

  setupEventListeners() {
    // Redimensionamento de janela
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Teclado
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const code = e.code;

      if (code === 'KeyA' || code === 'ArrowLeft') this.keys.left = true;
      if (code === 'KeyD' || code === 'ArrowRight') this.keys.right = true;
      if (code === 'KeyW' || code === 'ArrowUp') this.keys.up = true;
      if (code === 'KeyS' || code === 'ArrowDown') this.keys.down = true;

      if (code === 'Space') {
        this.keys.pull = true;
        if (window.soundSystem) window.soundSystem.playPull();
        document.getElementById('btn-pull')?.classList.add('active');
      }

      if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX') {
        this.keys.release = true;
        document.getElementById('btn-release')?.classList.add('active');
      }

      if (code === 'KeyC') this.toggleCamera();
      if (code === 'KeyM') this.toggleMute();
      if (code === 'KeyB') {
        const shopModal = document.getElementById('shop-modal');
        if (shopModal.classList.contains('hidden')) {
          this.shop.renderCatalog();
          shopModal.classList.remove('hidden');
        } else {
          shopModal.classList.add('hidden');
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      const code = e.code;
      if (code === 'KeyA' || code === 'ArrowLeft') this.keys.left = false;
      if (code === 'KeyD' || code === 'ArrowRight') this.keys.right = false;
      if (code === 'KeyW' || code === 'ArrowUp') this.keys.up = false;
      if (code === 'KeyS' || code === 'ArrowDown') this.keys.down = false;

      if (code === 'Space') {
        this.keys.pull = false;
        document.getElementById('btn-pull')?.classList.remove('active');
      }

      if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX') {
        this.keys.release = false;
        document.getElementById('btn-release')?.classList.remove('active');
      }
    });

    // Mouse / Touch nos botões da tela
    const pullBtn = document.getElementById('btn-pull');
    const releaseBtn = document.getElementById('btn-release');

    const handlePullStart = (e) => {
      e.preventDefault();
      this.keys.pull = true;
      pullBtn?.classList.add('active');
      if (window.soundSystem) window.soundSystem.playPull();
    };
    const handlePullEnd = (e) => {
      e.preventDefault();
      this.keys.pull = false;
      pullBtn?.classList.remove('active');
    };

    pullBtn?.addEventListener('mousedown', handlePullStart);
    pullBtn?.addEventListener('mouseup', handlePullEnd);
    pullBtn?.addEventListener('touchstart', handlePullStart, { passive: false });
    pullBtn?.addEventListener('touchend', handlePullEnd);

    const handleRelStart = (e) => {
      e.preventDefault();
      this.keys.release = true;
      releaseBtn?.classList.add('active');
    };
    const handleRelEnd = (e) => {
      e.preventDefault();
      this.keys.release = false;
      releaseBtn?.classList.remove('active');
    };

    releaseBtn?.addEventListener('mousedown', handleRelStart);
    releaseBtn?.addEventListener('mouseup', handleRelEnd);
    releaseBtn?.addEventListener('touchstart', handleRelStart, { passive: false });
    releaseBtn?.addEventListener('touchend', handleRelEnd);

    // Botões do HUD
    document.getElementById('btn-camera')?.addEventListener('click', () => this.toggleCamera());
    document.getElementById('btn-sound')?.addEventListener('click', () => this.toggleMute());

    // Iniciar jogo pelo Modal de Boas-Vindas
    document.getElementById('btn-start-game')?.addEventListener('click', () => {
      document.getElementById('welcome-modal')?.classList.add('hidden');
      if (window.soundSystem) {
        window.soundSystem.init();
        window.soundSystem.resume();
      }
    });
  }

  toggleCamera() {
    this.cameraMode = this.cameraMode === 'laje' ? 'kite' : 'laje';
  }

  toggleMute() {
    if (window.soundSystem) {
      const isMuted = window.soundSystem.toggleMute();
      const soundIcon = document.getElementById('sound-icon');
      if (soundIcon) soundIcon.textContent = isMuted ? '🔇' : '🔊';
    }
  }

  applyEquippedKite(pattern) {
    if (this.playerKite) {
      this.playerKite.destroy();
      this.initPlayerKite();
    }
  }

  applyEquippedLine(lineId) {
    const profile = this.shop.getCurrentLineProfile();
    if (this.playerLine && profile) {
      this.playerLine.setLineProfile(profile);
    }
  }

  updateWind(delta) {
    this.gustTimer -= delta;
    if (this.gustTimer <= 0) {
      // Pequena variação na velocidade e direção do vento
      this.windSpeed = this.windBaseSpeed + (Math.random() - 0.5) * 8.0;
      this.windAngle += (Math.random() - 0.5) * 0.2;
      this.gustTimer = 4.0 + Math.random() * 5.0;
    }

    // Calcula vetor 3D de vento
    const windMagnitude = this.windSpeed * 0.65;
    this.windVector.set(
      Math.sin(this.windAngle) * windMagnitude,
      Math.sin(performance.now() * 0.001) * 1.5,
      -Math.cos(this.windAngle) * windMagnitude
    );

    // Atualiza HUD do vento
    const speedEl = document.getElementById('wind-speed');
    if (speedEl) speedEl.textContent = `${Math.round(this.windSpeed)} km/h`;

    const arrowEl = document.getElementById('wind-arrow');
    if (arrowEl) {
      const deg = (this.windAngle * 180) / Math.PI;
      arrowEl.style.transform = `rotate(${deg}deg)`;
    }
  }

  handlePlayerInput(delta) {
    if (!this.playerKite || this.playerKite.isCut) return;

    // Velocidade de giro ajustada por carretilha
    const reel = this.shop.getCurrentReelProfile();
    const speedFactor = reel ? reel.speedMul : 1.0;

    const turnRate = 2.8 * delta * speedFactor;

    // Manobra do bico da pipa (Roll & Pitch)
    if (this.keys.left) {
      this.playerKite.rotation.z += turnRate;
    }
    if (this.keys.right) {
      this.playerKite.rotation.z -= turnRate;
    }

    // Limites de inclinação
    this.playerKite.rotation.z = THREE.MathUtils.clamp(this.playerKite.rotation.z, -Math.PI * 0.65, Math.PI * 0.65);

    // Puxão / Descarregar
    this.playerKite.isPulling = this.keys.pull;
    this.playerKite.isReleasing = this.keys.release;
  }

  // --- ARBITRAGEM DE COMBATE & RELO (CRUZAMENTO DE LINHAS) ---
  checkLineCombat(delta) {
    if (!this.playerKite || this.playerKite.isCut) return;

    const pStart = this.playerAnchor;
    const pEnd = this.playerKite.getPullPointWorld();

    this.bots.forEach(bot => {
      if (!bot.isAlive || bot.kite.isCut) return;

      const bStart = bot.anchorPos;
      const bEnd = bot.kite.getPullPointWorld();

      // Checa a distância 3D entre a linha do jogador e a do bot
      const collision = getClosestDistanceBetweenSegments(pStart, pEnd, bStart, bEnd);

      // Se as duas linhas estiverem se tocando ou muito próximas (< 0.75 metro)
      if (collision.dist < 0.75) {
        // Dispara faíscas no ponto de atrito
        this.playerLine.emitSparks(collision.point);
        bot.line.emitSparks(collision.point);

        // Som de atrito contínuo de cerol
        if (Math.random() < 0.4 && window.soundSystem) {
          window.soundSystem.playFriction();
        }

        // --- CÁLCULO DE DANO DE CORTE ---
        // Quem está puxando com velocidade causa dano avassalador!
        let playerAttack = this.playerLine.sharpness * (this.playerKite.isPulling ? 3.0 : 1.0);
        let botAttack = bot.line.sharpness * (bot.kite.isPulling ? 2.5 : 1.0);

        // Vantagem de mão por cima (altitude da linha no cruzamento)
        if (collision.point.y > 20) {
          if (this.playerKite.position.y > bot.kite.position.y) playerAttack *= 1.35;
          else botAttack *= 1.35;
        }

        // Aplica desgaste na durabilidade das linhas
        bot.line.currentHealth -= playerAttack * 45 * delta;
        this.playerLine.currentHealth -= botAttack * 35 * delta;

        // Se o bot for cortado:
        if (bot.line.currentHealth <= 0) {
          this.triggerBotCut(bot);
        }
        // Se o jogador for cortado:
        else if (this.playerLine.currentHealth <= 0) {
          this.triggerPlayerCut(bot);
        }
      }
    });

    // Checa se o jogador pode APARAR uma pipa voada cortada!
    this.bots.forEach(bot => {
      if (bot.kite.isCut && bot.kite.position.y > 5.0) {
        const dist = this.playerKite.position.distanceTo(bot.kite.position);
        if (dist < 3.5) {
          // Aparou!
          this.triggerCatchKite(bot);
        }
      }
    });
  }

  triggerBotCut(bot) {
    bot.cut();
    if (window.soundSystem) {
      window.soundSystem.playCut();
      window.soundSystem.playVictory();
    }

    this.shop.addCut();

    // Notificação visual triunfante
    const overlay = document.getElementById('cut-celebration');
    const banner = document.getElementById('cut-banner-text');
    const details = document.getElementById('cut-details-text');
    const reward = document.getElementById('cut-reward-text');

    if (overlay && banner && details && reward) {
      const titles = ['RELO BONITO!', 'CORTOU NA LINHA!', 'DESBICADA CERTEIRA!', 'MESTRE DA LAJE!'];
      banner.textContent = titles[Math.floor(Math.random() * titles.length)];
      details.textContent = `Você cortou a pipa do ${bot.name}!`;
      reward.textContent = `+ R$ 45,00`;

      overlay.classList.remove('hidden');
      setTimeout(() => {
        overlay.classList.add('hidden');
      }, 2500);
    }
  }

  triggerPlayerCut(bot) {
    this.playerKite.cut();
    if (window.soundSystem) window.soundSystem.playCut();

    // Alerta de linha cortada
    const alerts = document.getElementById('combat-alerts-container');
    if (alerts) {
      const alert = document.createElement('div');
      alert.className = 'combat-alert danger';
      alert.textContent = `SUA LINHA FOI CORTADA PELO ${bot.name}! Pegando nova pipa...`;
      alerts.appendChild(alert);
      setTimeout(() => alert.remove(), 3500);
    }

    // Recupera nova pipa na laje após alguns segundos
    setTimeout(() => {
      this.playerKite.destroy();
      this.initPlayerKite();
    }, 4000);
  }

  triggerCatchKite(bot) {
    bot.kite.position.y = 0; // Remove do ar
    this.shop.addMoney(35);
    if (window.soundSystem) window.soundSystem.playVictory();

    const alerts = document.getElementById('combat-alerts-container');
    if (alerts) {
      const alert = document.createElement('div');
      alert.className = 'combat-alert spark';
      alert.textContent = `APAROU! Você pegou a pipa voada do ${bot.name}! (+ R$ 35)`;
      alerts.appendChild(alert);
      setTimeout(() => alert.remove(), 3000);
    }
  }

  updateCameraPosition() {
    if (this.cameraMode === 'laje') {
      // Visão realista do pipeiro em pé na laje olhando para a pipa
      const playerHead = new THREE.Vector3(0, 12.0, 3.5);
      this.camera.position.copy(playerHead);

      if (this.playerKite) {
        // Câmera acompanha a pipa no céu suavemente
        const lookTarget = this.playerKite.position.clone();
        this.camera.lookAt(lookTarget);
      } else {
        this.camera.lookAt(0, 25, -50);
      }
    } else {
      // Visão dinâmica em 3ª pessoa acompanhando a pipa de perto
      if (this.playerKite) {
        const kitePos = this.playerKite.position;
        const offset = new THREE.Vector3(0, 3.5, 9.0);
        this.camera.position.copy(kitePos).add(offset);
        this.camera.lookAt(kitePos.x, kitePos.y + 0.5, kitePos.z - 15);
      }
    }
  }

  updateHUD() {
    if (!this.playerKite) return;

    // Tensão
    const tensionBar = document.getElementById('tension-bar-fill');
    const tensionPct = document.getElementById('tension-percent');
    const tensionStatus = document.getElementById('tension-status');

    const tensionVal = Math.round(this.playerKite.lineTension * 100);
    if (tensionBar) tensionBar.style.width = `${tensionVal}%`;
    if (tensionPct) tensionPct.textContent = `${tensionVal}%`;

    if (tensionStatus) {
      if (tensionVal > 75) {
        tensionStatus.textContent = '⚡ TRAÇÃO MÁXIMA (BOTE LETAL)';
        tensionStatus.style.color = '#ff1744';
      } else if (tensionVal > 40) {
        tensionStatus.textContent = '✨ TENSÃO IDEAL P/ CORTE';
        tensionStatus.style.color = '#00e676';
      } else {
        tensionStatus.textContent = '🍃 LINHA FROUXA (DESCARREGANDO)';
        tensionStatus.style.color = '#00e5ff';
      }
    }

    // Linha e Altitude
    const lineLenEl = document.getElementById('line-length');
    if (lineLenEl) lineLenEl.textContent = `${Math.round(this.playerKite.lineLength)}m`;

    const altEl = document.getElementById('kite-altitude');
    if (altEl) altEl.textContent = `${Math.round(this.playerKite.position.y)}m`;

    // Radar do Céu
    this.updateRadar();
  }

  updateRadar() {
    const radarLayer = document.getElementById('radar-enemies-layer');
    const playerBlip = document.getElementById('radar-player');
    const radarCount = document.getElementById('radar-count');

    if (!radarLayer || !playerBlip) return;

    // Mapeamento de coordenadas 3D para a caixa de 100x100 do radar
    const radarSize = 120;
    const worldRadius = 110;

    // Posição da pipa do jogador no radar
    const pX = (this.playerKite.position.x / worldRadius) * 0.5 + 0.5;
    const pZ = (this.playerKite.position.z / worldRadius) * 0.5 + 0.5;
    playerBlip.style.left = `${THREE.MathUtils.clamp(pX * 100, 5, 95)}%`;
    playerBlip.style.top = `${THREE.MathUtils.clamp(pZ * 100, 5, 95)}%`;

    // Blips dos Bots
    let blipsHtml = '';
    let aliveCount = 0;

    this.bots.forEach(bot => {
      if (!bot.isAlive) return;
      aliveCount++;
      const bX = (bot.kite.position.x / worldRadius) * 0.5 + 0.5;
      const bZ = (bot.kite.position.z / worldRadius) * 0.5 + 0.5;
      const cssClass = bot.kite.isCut ? 'loose' : 'enemy';
      blipsHtml += `<div class="radar-blip ${cssClass}" style="left:${THREE.MathUtils.clamp(bX * 100, 5, 95)}%; top:${THREE.MathUtils.clamp(bZ * 100, 5, 95)}%;"></div>`;
    });

    radarLayer.innerHTML = blipsHtml;
    if (radarCount) radarCount.textContent = `${aliveCount + 1} no ar`;
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = Math.min(this.clock.getDelta(), 0.05);

    // 1. Atualiza Vento
    this.updateWind(delta);

    // 2. Trata comandos do jogador
    this.handlePlayerInput(delta);

    // 3. Atualiza Pipa e Linha do Jogador
    if (this.playerKite) {
      this.playerKite.update(this.windVector, this.playerAnchor, delta);
      this.playerLine.update(
        this.playerAnchor,
        this.playerKite.getPullPointWorld(),
        this.playerKite.lineTension
      );

      // Atualiza sintetizador de áudio contínuo
      if (window.soundSystem) {
        window.soundSystem.updateFlight(
          this.playerKite.velocity.length(),
          this.playerKite.lineTension,
          this.playerKite.position.y
        );
      }
    }

    // 4. Atualiza Bots
    this.bots.forEach(bot => {
      bot.update(this.playerKite, this.windVector, delta);
    });

    // 5. Arbitragem de Combate de Linhas (Relo)
    this.checkLineCombat(delta);

    // 6. Atualiza Mundo e Câmera
    this.world.update(this.windVector, delta);
    this.updateCameraPosition();
    this.updateHUD();

    // 7. Renderiza cena Three.js
    this.renderer.render(this.scene, this.camera);
  }

  start() {
    this.animate();
  }
}

window.GameEngine = GameEngine;
