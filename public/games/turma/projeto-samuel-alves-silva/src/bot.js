/**
 * FESTIVAL DE PIPA 3D - INTELIGÊNCIA ARTIFICIAL DOS RIVAIS DA LAJE (BOTS)
 * Controla os pipeiros adversários com comportamentos realistas de combate:
 * caça de linha, botes de ataque, desbicadas táticas e respawn dinâmico.
 */

class BotPipeiro {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.id = options.id || Math.random().toString(36).substring(7);
    this.name = options.name || 'Rival da Laje';
    this.skillLevel = options.skill || 1.0; // 1.0 = normal, 2.0 = experiente, 3.0 = mestre do relo

    // Posição da laje do bot (espalhadas pelas casas vizinhas)
    this.anchorPos = options.anchorPos || new THREE.Vector3(
      (Math.random() - 0.5) * 80 + 30,
      12.0,
      -30 - Math.random() * 60
    );

    // Pipa do Bot
    const patterns = ['dragon', 'sunset', 'neon', 'brazil'];
    const selectedPattern = options.pattern || patterns[Math.floor(Math.random() * patterns.length)];

    this.kite = new Kite(scene, {
      isBot: true,
      name: this.name,
      pattern: selectedPattern,
      initialPos: this.anchorPos.clone().add(new THREE.Vector3(0, 30, -25)),
      lineLength: 45 + Math.random() * 30,
      tailLength: 30 + Math.floor(Math.random() * 10),
      ribbonColor: options.ribbonColor || 0xd50000,
      ribbonAccent: 0xffeb3b
    });

    // Linha do Bot
    const lineTypes = [
      { id: 'cotton', color: 0xffffff, sharpness: 1.0, durability: 60 },
      { id: 'cerol', color: 0xff8a80, sharpness: 2.2, durability: 90 },
      { id: 'chilena', color: 0x00e676, sharpness: 3.5, durability: 130 }
    ];
    const botLineProfile = lineTypes[Math.min(lineTypes.length - 1, Math.floor(this.skillLevel) - 1)] || lineTypes[1];

    this.line = new KiteLine(scene, {
      color: botLineProfile.color,
      type: botLineProfile.id,
      sharpness: botLineProfile.sharpness,
      durability: botLineProfile.durability
    });

    // Máquina de Estados da IA
    this.state = 'ROAM'; // 'ROAM', 'STALK', 'ATTACK', 'EVADE', 'CUT'
    this.stateTimer = 2.0 + Math.random() * 3.0;
    this.targetAngle = Math.random() * Math.PI * 2;
    this.isAlive = true;
    this.respawnTimer = 0;
  }

  update(playerKite, windVector, delta = 0.016) {
    if (!this.isAlive) {
      this.respawnTimer -= delta;
      if (this.respawnTimer <= 0) {
        this.respawn();
      }
      return;
    }

    if (this.kite.isCut) {
      this.state = 'CUT';
      this.kite.update(windVector, this.anchorPos, delta);
      // Linha solta cai
      this.line.update(this.anchorPos, this.kite.position, 0.05);

      if (this.kite.position.y <= 3.2 && this.isAlive) {
        this.isAlive = false;
        this.respawnTimer = 6.0 + Math.random() * 4.0;
      }
      return;
    }

    // --- MÁQUINA DE ESTADOS DA IA ---
    this.stateTimer -= delta;
    const distToPlayer = this.kite.position.distanceTo(playerKite.position);

    if (this.stateTimer <= 0) {
      // Decide próximo estado
      if (distToPlayer < 35.0 && !playerKite.isCut) {
        const roll = Math.random();
        if (roll < 0.6) {
          this.state = 'ATTACK';
          this.stateTimer = 1.5 + Math.random() * 2.0;
        } else if (roll < 0.85) {
          this.state = 'STALK';
          this.stateTimer = 2.5 + Math.random() * 2.5;
        } else {
          this.state = 'EVADE';
          this.stateTimer = 2.0;
        }
      } else {
        this.state = 'ROAM';
        this.stateTimer = 3.0 + Math.random() * 4.0;
      }
    }

    // Ações conforme estado
    switch (this.state) {
      case 'ROAM':
        // Voo livre: oscila suavemente o bico da pipa
        this.kite.isPulling = Math.random() < 0.25;
        this.kite.isReleasing = Math.random() < 0.15;
        this.targetAngle += (Math.random() - 0.5) * 1.5 * delta;
        break;

      case 'STALK':
        // Persegue a pipa do jogador para se posicionar
        if (!playerKite.isCut) {
          const dirToPlayer = new THREE.Vector2(
            playerKite.position.x - this.kite.position.x,
            playerKite.position.y - this.kite.position.y
          ).normalize();
          this.targetAngle = Math.atan2(dirToPlayer.x, dirToPlayer.y);
          this.kite.isPulling = false;
          this.kite.isReleasing = distToPlayer > 20.0;
        }
        break;

      case 'ATTACK':
        // Dá o bote / puxão agressivo na direção da linha do jogador!
        if (!playerKite.isCut) {
          const dirToPlayer = new THREE.Vector2(
            playerKite.position.x - this.kite.position.x,
            playerKite.position.y - this.kite.position.y
          ).normalize();
          this.targetAngle = Math.atan2(dirToPlayer.x, dirToPlayer.y);
          this.kite.isPulling = true;
          this.kite.isReleasing = false;
        }
        break;

      case 'EVADE':
        // Tenta escapar descarregando linha e subindo
        this.targetAngle = 0; // Bico reto para cima
        this.kite.isPulling = false;
        this.kite.isReleasing = true;
        break;
    }

    // Suaviza a rotação do bico da pipa (Roll / Yaw)
    this.kite.rotation.z = THREE.MathUtils.lerp(this.kite.rotation.z, -this.targetAngle * 0.7, 3.5 * delta);
    this.kite.rotation.x = THREE.MathUtils.lerp(this.kite.rotation.x, Math.sin(performance.now() * 0.003) * 0.25, 2.5 * delta);

    // Atualiza física da pipa
    this.kite.update(windVector, this.anchorPos, delta);

    // Atualiza linha do bot
    this.line.update(this.anchorPos, this.kite.getPullPointWorld(), this.kite.lineTension);
  }

  // Corta a pipa deste bot
  cut() {
    this.kite.cut();
    this.state = 'CUT';
  }

  // Renasce o bot com nova pipa após cair
  respawn() {
    this.isAlive = true;
    this.kite.isCut = false;
    this.kite.lineLength = 45 + Math.random() * 30;
    this.kite.position.copy(this.anchorPos).add(new THREE.Vector3((Math.random() - 0.5) * 15, 30, -25));
    this.kite.velocity.set(0, 0, 0);
    this.kite.tumbleVelocity.set(0, 0, 0);
    this.line.currentHealth = this.line.durability;
    this.state = 'ROAM';
    this.stateTimer = 2.0;
  }

  destroy() {
    this.kite.destroy();
    this.line.destroy();
  }
}

window.BotPipeiro = BotPipeiro;
