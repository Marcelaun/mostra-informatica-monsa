/**
 * ===================================================================
 * MARVEL: BATALHA INFINITA - INIMIGOS, CHEFES E ONDAS DE THANOS
 * ===================================================================
 */

class Enemy {
  constructor(x, y, type = 'drone', wave = 1) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.vx = 0;
    this.vy = 0;
    this.angle = 0;

    // Status baseado no tipo
    if (type === 'drone') {
      this.radius = 16;
      this.maxHp = 45 + wave * 15;
      this.speed = 2.4 + Math.random() * 0.8;
      this.damage = 10;
      this.scoreValue = 100;
      this.shootCooldown = 2.5 + Math.random() * 2.0;

    } else if (type === 'chitauri') {
      this.radius = 18;
      this.maxHp = 70 + wave * 20;
      this.speed = 2.1 + Math.random() * 0.5;
      this.damage = 14;
      this.scoreValue = 200;
      this.shootCooldown = 1.8 + Math.random() * 1.5;

    } else if (type === 'symbiote') {
      this.radius = 19;
      this.maxHp = 95 + wave * 25;
      this.speed = 3.4 + Math.random() * 0.6;
      this.damage = 18;
      this.scoreValue = 300;
      this.pounceTimer = 2.0;

    } else if (type === 'boss_thanos') {
      this.radius = 42;
      this.maxHp = 2200;
      this.speed = 1.8;
      this.damage = 28;
      this.scoreValue = 10000;
      this.isBoss = true;

      // Habilidades Cósmicas da Manopla
      this.stoneAttackTimer = 3.0;
      this.snapCharge = 0; // 0 a 100%
      this.teleportTimer = 6.0;
    }

    this.hp = this.maxHp;
    this.stunTimer = 0;
    this.slowTimer = 0;
  }

  takeDamage(amount) {
    this.hp -= amount;
    particles.addDamageNumber(this.x, this.y, amount, amount > 50);

    // Se for Thanos, acertar dano atrasa o carregamento do Estalo!
    if (this.type === 'boss_thanos') {
      this.snapCharge = Math.max(0, this.snapCharge - amount * 0.08);
    }
  }

  update(dt, player, enemyProjectiles, arenaWidth, arenaHeight) {
    // Timers de Status (Stun e Slow)
    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      return; // Paralisado
    }

    let effectiveSpeed = this.speed;
    if (this.slowTimer > 0) {
      this.slowTimer -= dt;
      effectiveSpeed *= 0.5;
    }

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy);
    this.angle = Math.atan2(dy, dx);

    // Comportamento do Drone Ultron (investida e tiros de laser vermelho)
    if (this.type === 'drone') {
      this.x += Math.cos(this.angle) * effectiveSpeed;
      this.y += Math.sin(this.angle) * effectiveSpeed;

      this.shootCooldown -= dt;
      if (this.shootCooldown <= 0 && dist < 450) {
        this.shootCooldown = 3.0 + Math.random() * 1.5;
        enemyProjectiles.push({
          x: this.x,
          y: this.y,
          vx: Math.cos(this.angle) * 7,
          vy: Math.sin(this.angle) * 7,
          radius: 5,
          color: '#EF4444',
          damage: this.damage,
          life: 80
        });
        sound.playLaser();
      }

    // Comportamento do Soldado Chitauri (circula a média distância e dispara plasma)
    } else if (this.type === 'chitauri') {
      if (dist > 280) {
        this.x += Math.cos(this.angle) * effectiveSpeed;
        this.y += Math.sin(this.angle) * effectiveSpeed;
      } else {
        // Circundando
        const strafeAngle = this.angle + Math.PI / 2;
        this.x += Math.cos(strafeAngle) * effectiveSpeed;
        this.y += Math.sin(strafeAngle) * effectiveSpeed;
      }

      this.shootCooldown -= dt;
      if (this.shootCooldown <= 0 && dist < 500) {
        this.shootCooldown = 2.2;
        enemyProjectiles.push({
          x: this.x,
          y: this.y,
          vx: Math.cos(this.angle) * 8,
          vy: Math.sin(this.angle) * 8,
          radius: 6,
          color: '#06B6D4',
          damage: this.damage,
          life: 90
        });
      }

    // Comportamento do Simbionte (ataques rápidos em bote/pounce)
    } else if (this.type === 'symbiote') {
      this.pounceTimer -= dt;
      if (this.pounceTimer <= 0 && dist < 320) {
        // Pulo agressivo
        this.vx = Math.cos(this.angle) * (effectiveSpeed * 2.8);
        this.vy = Math.sin(this.angle) * (effectiveSpeed * 2.8);
        this.pounceTimer = 2.5;
        particles.addComicPopup(this.x, this.y, 'BOTE!', '#9333EA');
      } else {
        this.vx *= 0.92;
        this.vy *= 0.92;
        this.x += Math.cos(this.angle) * effectiveSpeed + this.vx;
        this.y += Math.sin(this.angle) * effectiveSpeed + this.vy;
      }

    // Comportamento do CHEFE THANOS (Jóias do Infinito e Estalo Cósmico)
    } else if (this.type === 'boss_thanos') {
      this.x += Math.cos(this.angle) * effectiveSpeed;
      this.y += Math.sin(this.angle) * effectiveSpeed;

      // Carregamento contínuo do Estalo (Threat)
      this.snapCharge += dt * 5.0; // 20s para 100% se não receber dano

      // Teletransporte da Jóia do Espaço
      this.teleportTimer -= dt;
      if (this.teleportTimer <= 0) {
        this.teleportTimer = 7.0;
        particles.addShockwave(this.x, this.y, 100, '#3B82F6', 6);
        // Teletransporta para perto do jogador
        const tAngle = Math.random() * Math.PI * 2;
        this.x = Math.max(100, Math.min(arenaWidth - 100, player.x + Math.cos(tAngle) * 220));
        this.y = Math.max(100, Math.min(arenaHeight - 100, player.y + Math.sin(tAngle) * 220));
        particles.addShockwave(this.x, this.y, 120, '#3B82F6', 8);
        particles.addComicPopup(this.x, this.y, 'JÓIA DO ESPAÇO!', '#3B82F6');
        sound.playExplosion();
      }

      // Ataques Elementais das Jóias
      this.stoneAttackTimer -= dt;
      if (this.stoneAttackTimer <= 0) {
        this.stoneAttackTimer = 3.2;
        const attackChoice = Math.floor(Math.random() * 3);

        if (attackChoice === 0) {
          // RAJADA DA JÓIA DO PODER (Roxa devastadora em cone)
          particles.addComicPopup(this.x, this.y, 'JÓIA DO PODER!', '#A855F7');
          sound.playUnibeam();
          for (let a = -0.5; a <= 0.5; a += 0.25) {
            enemyProjectiles.push({
              x: this.x,
              y: this.y,
              vx: Math.cos(this.angle + a) * 9,
              vy: Math.sin(this.angle + a) * 9,
              radius: 9,
              color: '#A855F7',
              damage: 26,
              life: 100
            });
          }

        } else if (attackChoice === 1) {
          // METEOROS DA REALIDADE (Explosões no chão)
          const meteorX = player.x;
          const meteorY = player.y;
          particles.addComicPopup(meteorX, meteorY, 'METEORO CÓSMICO!', '#EF4444');
          setTimeout(() => {
            particles.addShockwave(meteorX, meteorY, 110, '#EF4444', 6);
            sound.playExplosion();
            if (Math.hypot(player.x - meteorX, player.y - meteorY) < 110) {
              player.takeDamage(30);
            }
          }, 900);

        } else {
          // DISTORÇÃO DO TEMPO (Desacelera o jogador)
          particles.addComicPopup(player.x, player.y, 'JÓIA DO TEMPO!', '#22C55E');
          player.speed *= 0.6;
          setTimeout(() => { player.speed = player.baseSpeed; }, 3000);
        }
      }

      // O ESTALO DE THANOS (SE CHEGAR A 100%)
      if (this.snapCharge >= 100) {
        this.snapCharge = 0;
        sound.playThanosSnap();
        particles.shake(25);
        particles.addComicPopup(this.x, this.y, 'O ESTALO!', '#FF0055');
        particles.addShockwave(this.x, this.y, 600, '#FF0055', 12);
        player.takeDamage(45); // Dano massivo inevitável
      }
    }

    // Colisão direta de contato com o jogador
    if (dist < this.radius + player.radius) {
      player.takeDamage(this.damage * 0.4);
    }
  }

  draw(ctx) {
    // Desenho do corpo do inimigo
    MarvelAvatars.drawEnemyOnCanvas(ctx, this);

    // Barra de Vida Superior
    const barWidth = this.radius * 2;
    const barHeight = this.isBoss ? 8 : 4;
    const barY = this.y - this.radius - (this.isBoss ? 16 : 8);

    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(this.x - barWidth / 2, barY, barWidth, barHeight);

    const hpPercent = Math.max(0, this.hp / this.maxHp);
    ctx.fillStyle = this.isBoss ? '#A855F7' : (hpPercent > 0.4 ? '#00FF66' : '#FF0055');
    ctx.fillRect(this.x - barWidth / 2, barY, barWidth * hpPercent, barHeight);
    ctx.restore();
  }
}

// GERENCIADOR DE ONDAS E SPAWN
class WaveManager {
  constructor() {
    this.currentWave = 1;
    this.maxWaves = 5;
    this.waveTimer = 0;
    this.enemiesRemainingInWave = 0;
    this.isWaveInProgress = false;
    this.spawnTimer = 0;
    this.enemiesToSpawn = [];
    this.thanosBossInstance = null;
  }

  startWave(waveNum) {
    this.currentWave = waveNum;
    this.isWaveInProgress = true;
    this.enemiesToSpawn = [];

    if (waveNum === 1) {
      // Onda 1: Drones de Ultron
      for (let i = 0; i < 14; i++) this.enemiesToSpawn.push('drone');
    } else if (waveNum === 2) {
      // Onda 2: Invasão Chitauri
      for (let i = 0; i < 10; i++) this.enemiesToSpawn.push('drone');
      for (let i = 0; i < 10; i++) this.enemiesToSpawn.push('chitauri');
    } else if (waveNum === 3) {
      // Onda 3: Horda Simbionte
      for (let i = 0; i < 8; i++) this.enemiesToSpawn.push('drone');
      for (let i = 0; i < 8; i++) this.enemiesToSpawn.push('chitauri');
      for (let i = 0; i < 12; i++) this.enemiesToSpawn.push('symbiote');
    } else if (waveNum === 4) {
      // Onda 4: Forças de Elite
      for (let i = 0; i < 12; i++) this.enemiesToSpawn.push('chitauri');
      for (let i = 0; i < 14; i++) this.enemiesToSpawn.push('symbiote');
    } else if (waveNum === 5) {
      // Onda 5: O CONFRONTO FINAL COM THANOS
      this.enemiesToSpawn.push('boss_thanos');
      for (let i = 0; i < 8; i++) this.enemiesToSpawn.push('chitauri');
    }

    this.enemiesRemainingInWave = this.enemiesToSpawn.length;
  }

  update(dt, enemiesList, arenaWidth, arenaHeight, player) {
    if (!this.isWaveInProgress) return;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.enemiesToSpawn.length > 0) {
      this.spawnTimer = 1.0;
      const type = this.enemiesToSpawn.shift();

      // Posição de spawn nas bordas da arena
      let sx, sy;
      if (Math.random() < 0.5) {
        sx = Math.random() < 0.5 ? 20 : arenaWidth - 20;
        sy = Math.random() * arenaHeight;
      } else {
        sx = Math.random() * arenaWidth;
        sy = Math.random() < 0.5 ? 20 : arenaHeight - 20;
      }

      const enemy = new Enemy(sx, sy, type, this.currentWave);
      if (type === 'boss_thanos') {
        this.thanosBossInstance = enemy;
      }
      enemiesList.push(enemy);
    }
  }
}
