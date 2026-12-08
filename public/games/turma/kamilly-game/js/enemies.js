// Enemy AI, Boss Encounters, Wave Director and Collectible Pickups for Neon Edge: Kamilly
class Pickup {
  constructor(x, y, type = 'xp', value = 10) {
    this.x = x;
    this.y = y;
    this.type = type; // 'xp', 'health', 'overdrive', 'nuke'
    this.value = value;
    this.radius = type === 'xp' ? 6 : 12;
    this.color = '#00f3ff';
    if (type === 'xp') {
      if (value >= 150) this.color = '#a855f7';
      else if (value >= 40) this.color = '#39ff14';
      else this.color = '#00f3ff';
    } else if (type === 'health') {
      this.color = '#ff0055';
    } else if (type === 'overdrive') {
      this.color = '#ffe600';
    } else if (type === 'nuke') {
      this.color = '#ff6b00';
    }

    this.vx = 0;
    this.vy = 0;
    this.magnetized = false;
    this.dead = false;
    this.pulse = Math.random() * Math.PI * 2;
  }

  update(dt, player) {
    this.pulse += dt * 5;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy);

    // Magnet check
    if (dist <= player.stats.magnetRadius || this.magnetized) {
      this.magnetized = true;
      const speed = 420;
      const angle = Math.atan2(dy, dx);
      this.x += Math.cos(angle) * speed * dt;
      this.y += Math.sin(angle) * speed * dt;
    }

    // Collection check
    if (dist <= player.radius + this.radius + 6) {
      this.dead = true;
      if (this.type === 'xp') {
        player.addXP(this.value);
        window.soundManager.playPickupXP();
      } else if (this.type === 'health') {
        player.heal(35);
        window.soundManager.playLevelUp();
      } else if (this.type === 'overdrive') {
        player.triggerOverdrive(8);
      } else if (this.type === 'nuke') {
        window.enemyManager.triggerNuke();
      }
    }
  }

  render(ctx, camera) {
    const sx = this.x - camera.x;
    const sy = this.y - camera.y;

    ctx.save();
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 10 + Math.sin(this.pulse) * 4;

    if (this.type === 'xp') {
      // Glowing diamond
      ctx.beginPath();
      ctx.moveTo(sx, sy - this.radius);
      ctx.lineTo(sx + this.radius, sy);
      ctx.lineTo(sx, sy + this.radius);
      ctx.lineTo(sx - this.radius, sy);
      ctx.closePath();
      ctx.fill();
    } else if (this.type === 'health') {
      // Cross icon
      ctx.beginPath();
      ctx.arc(sx, sy, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx - 2, sy - 6, 4, 12);
      ctx.fillRect(sx - 6, sy - 2, 12, 4);
    } else {
      // Star / Orb
      ctx.beginPath();
      ctx.arc(sx, sy, this.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

class Enemy {
  constructor(x, y, type = 'drone', tier = 1) {
    this.x = x;
    this.y = y;
    this.type = type; // 'drone', 'stalker', 'mech', 'walker', 'boss'
    this.tier = tier;
    this.dead = false;
    this.isBoss = (type === 'boss');
    this.isElite = (tier > 1 && !this.isBoss);

    // Type specifics
    if (type === 'drone') {
      this.name = 'Drone Skimmer';
      this.radius = 14;
      this.hp = 24 * tier;
      this.maxHp = this.hp;
      this.speed = 145 + Math.random() * 25;
      this.damage = 8;
      this.color = '#ff0055';
      this.xpValue = 10;
    } else if (type === 'stalker') {
      this.name = 'Cyber Stalker';
      this.radius = 18;
      this.hp = 70 * tier;
      this.maxHp = this.hp;
      this.speed = 135;
      this.damage = 18;
      this.color = '#ff007f';
      this.xpValue = 25;
    } else if (type === 'mech') {
      this.name = 'Mech Brute';
      this.radius = 26;
      this.hp = 220 * tier;
      this.maxHp = this.hp;
      this.speed = 85;
      this.damage = 28;
      this.color = '#a855f7';
      this.xpValue = 65;
    } else if (type === 'walker') {
      this.name = 'Plasma Walker';
      this.radius = 20;
      this.hp = 95 * tier;
      this.maxHp = this.hp;
      this.speed = 95;
      this.damage = 16;
      this.color = '#ffe600';
      this.xpValue = 40;
      this.shootTimer = 2.0;
    } else if (type === 'boss') {
      this.name = 'CYBER-COLOSSUS GIGA-X';
      this.radius = 55;
      this.hp = 2800 * tier;
      this.maxHp = this.hp;
      this.speed = 70;
      this.damage = 35;
      this.color = '#ff0055';
      this.xpValue = 500;
      this.attackTimer = 2.5;
      this.attackPhase = 0;
    }

    if (this.isElite) {
      this.hp *= 2.5;
      this.maxHp = this.hp;
      this.radius *= 1.35;
      this.color = '#ffe600';
      this.xpValue *= 3;
    }

    this.hitFlash = 0;
  }

  takeDamage(amount, isCrit = false) {
    if (this.dead) return;
    this.hp -= amount;
    this.hitFlash = 0.12;
    window.particleEngine.addDamageText(this.x, this.y, amount, isCrit);

    if (this.hp <= 0) {
      this.die();
    }
  }

  die() {
    this.dead = true;
    window.particleEngine.addExplosion(this.x, this.y, this.color, this.isBoss ? 55 : (this.isElite ? 35 : 16));
    window.soundManager.playExplosion(this.isBoss || this.isElite);

    // Drop loot
    const em = window.enemyManager;
    if (this.isBoss) {
      em.spawnPickup(this.x, this.y, 'xp', 600);
      em.spawnPickup(this.x + 30, this.y, 'overdrive');
      em.spawnPickup(this.x - 30, this.y, 'health');
      em.onBossDefeated(this);
    } else {
      // Normal / Elite drop
      em.spawnPickup(this.x, this.y, 'xp', this.xpValue);

      // Random chance for powerups
      const roll = Math.random();
      if (this.isElite || roll < 0.05) {
        if (roll < 0.02) em.spawnPickup(this.x + 15, this.y, 'overdrive');
        else if (roll < 0.04) em.spawnPickup(this.x + 15, this.y, 'nuke');
        else em.spawnPickup(this.x + 15, this.y, 'health');
      }
    }
  }

  update(dt, player, bullets) {
    if (this.dead) return;

    if (this.hitFlash > 0) this.hitFlash -= dt;

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);

    // Movement towards player
    if (this.type === 'walker') {
      // Keep distance to shoot
      if (dist > 280) {
        this.x += Math.cos(angle) * this.speed * dt;
        this.y += Math.sin(angle) * this.speed * dt;
      } else if (dist < 180) {
        this.x -= Math.cos(angle) * this.speed * dt * 0.7;
        this.y -= Math.sin(angle) * this.speed * dt * 0.7;
      }

      this.shootTimer -= dt;
      if (this.shootTimer <= 0) {
        this.shootTimer = 2.4;
        bullets.push(new EnemyBullet(this.x, this.y, Math.cos(angle) * 220, Math.sin(angle) * 220, 15, '#ffe600'));
      }
    } else if (this.isBoss) {
      // Boss AI with attack phases
      this.x += Math.cos(angle) * this.speed * dt;
      this.y += Math.sin(angle) * this.speed * dt;

      this.attackTimer -= dt;
      if (this.attackTimer <= 0) {
        this.attackTimer = 3.2;
        this.attackPhase = (this.attackPhase + 1) % 3;

        if (this.attackPhase === 0) {
          // Radial Bullet Hell Ring
          const count = 12;
          for (let i = 0; i < count; i++) {
            const bAngle = (i / count) * Math.PI * 2;
            bullets.push(new EnemyBullet(this.x, this.y, Math.cos(bAngle) * 200, Math.sin(bAngle) * 200, 18, '#ff0055', 7));
          }
          window.particleEngine.addShockwave(this.x, this.y, 140, '#ff0055', 0.4);
        } else if (this.attackPhase === 1) {
          // Rapid burst towards player
          for (let i = 0; i < 4; i++) {
            setTimeout(() => {
              if (this.dead) return;
              const curA = Math.atan2(player.y - this.y, player.x - this.x) + (Math.random() - 0.5) * 0.2;
              bullets.push(new EnemyBullet(this.x, this.y, Math.cos(curA) * 320, Math.sin(curA) * 320, 20, '#ff007f', 6));
            }, i * 150);
          }
        } else {
          // Heavy Ground Stomp Shockwave
          window.particleEngine.addShockwave(this.x, this.y, 220, '#ffe600', 0.6);
          window.particleEngine.triggerScreenShake(12, 0.35);
          window.soundManager.playExplosion(true);
          if (dist < 220) {
            player.takeDamage(22);
          }
        }
      }
    } else {
      // Standard pursuit
      this.x += Math.cos(angle) * this.speed * dt;
      this.y += Math.sin(angle) * this.speed * dt;
    }

    // Contact damage to player
    if (dist <= player.radius + this.radius) {
      player.takeDamage(this.damage);
      // Small push back
      this.x -= Math.cos(angle) * 15;
      this.y -= Math.sin(angle) * 15;
    }
  }

  render(ctx, camera) {
    const sx = this.x - camera.x;
    const sy = this.y - camera.y;

    ctx.save();
    ctx.translate(sx, sy);

    if (this.hitFlash > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 20;
    } else {
      ctx.fillStyle = this.color;
      ctx.shadowColor = this.color;
      ctx.shadowBlur = this.isBoss ? 25 : (this.isElite ? 18 : 10);
    }

    if (this.type === 'drone') {
      // Triangle ship
      ctx.beginPath();
      ctx.moveTo(this.radius, 0);
      ctx.lineTo(-this.radius, -this.radius * 0.7);
      ctx.lineTo(-this.radius * 0.4, 0);
      ctx.lineTo(-this.radius, this.radius * 0.7);
      ctx.closePath();
      ctx.fill();
    } else if (this.type === 'stalker') {
      // Hexagon ninja
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const px = Math.cos(a) * this.radius;
        const py = Math.sin(a) * this.radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else if (this.type === 'mech' || this.isBoss) {
      // Heavy Octagon Mech with inner glow
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const px = Math.cos(a) * this.radius;
        const py = Math.sin(a) * this.radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      // Core eye
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 0.35, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Diamond walker
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mini Health Bar for Elite enemies
    if (this.isElite && this.hp < this.maxHp) {
      const bw = 34;
      const bh = 4;
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(-bw / 2, -this.radius - 12, bw, bh);
      ctx.fillStyle = '#ffe600';
      ctx.fillRect(-bw / 2, -this.radius - 12, (this.hp / this.maxHp) * bw, bh);
    }

    ctx.restore();
  }
}

class EnemyBullet {
  constructor(x, y, vx, vy, damage = 15, color = '#ff0055', radius = 5) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.damage = damage;
    this.color = color;
    this.radius = radius;
    this.dead = false;
    this.life = 4.5;
  }

  update(dt, player) {
    this.life -= dt;
    if (this.life <= 0) {
      this.dead = true;
      return;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Hit player
    const dist = Math.hypot(player.x - this.x, player.y - this.y);
    if (dist <= player.radius + this.radius) {
      player.takeDamage(this.damage);
      this.dead = true;
      window.particleEngine.addSparks(this.x, this.y, 4, this.color, 80, 0.15);
    }
  }

  render(ctx, camera) {
    const sx = this.x - camera.x;
    const sy = this.y - camera.y;

    ctx.save();
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(sx, sy, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class EnemyManager {
  constructor(player) {
    this.player = player;
    this.enemies = [];
    this.bullets = [];
    this.pickups = [];
    this.spawnTimer = 0;
    this.waveTime = 0;
    this.activeBoss = null;
    this.totalKills = 0;
  }

  update(dt) {
    this.waveTime += dt;
    this.spawnTimer -= dt;

    // Progressive spawn pacing: starts at 1.2s, decreases to 0.3s
    const spawnInterval = Math.max(0.3, 1.2 - (this.waveTime / 300) * 0.9);
    if (this.spawnTimer <= 0) {
      this.spawnTimer = spawnInterval;
      this.spawnWaveBatch();
    }

    // Boss trigger at 3 minutes (180s) & 7 minutes (420s)
    if (!this.activeBoss) {
      if (Math.floor(this.waveTime) === 180 || Math.floor(this.waveTime) === 420) {
        this.spawnBoss();
      }
    }

    // Update Boss HUD bar if active
    const bossHud = document.getElementById('boss-hud');
    const bossBar = document.getElementById('boss-bar-inner');
    if (this.activeBoss && !this.activeBoss.dead) {
      if (bossHud) bossHud.style.display = 'flex';
      if (bossBar) {
        const pct = Math.max(0, (this.activeBoss.hp / this.activeBoss.maxHp) * 100);
        bossBar.style.width = pct + '%';
      }
    } else {
      if (bossHud) bossHud.style.display = 'none';
    }

    // Update enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.update(dt, this.player, this.bullets);
      if (e.dead) {
        this.totalKills++;
        this.enemies.splice(i, 1);
      }
    }

    // Update bullets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.update(dt, this.player);
      if (b.dead) {
        this.bullets.splice(i, 1);
      }
    }

    // Update pickups
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.update(dt, this.player);
      if (p.dead) {
        this.pickups.splice(i, 1);
      }
    }
  }

  spawnWaveBatch() {
    // Number of enemies to spawn at once scales with time
    const count = Math.min(8, 1 + Math.floor(this.waveTime / 45));
    for (let i = 0; i < count; i++) {
      this.spawnEnemy();
    }
  }

  spawnEnemy() {
    // Spawn just outside viewport
    const angle = Math.random() * Math.PI * 2;
    const distance = 680 + Math.random() * 150;
    const ex = this.player.x + Math.cos(angle) * distance;
    const ey = this.player.y + Math.sin(angle) * distance;

    // Difficulty scaling types
    const minutes = this.waveTime / 60;
    let type = 'drone';
    const rand = Math.random();

    if (minutes > 3.5) {
      if (rand < 0.35) type = 'drone';
      else if (rand < 0.65) type = 'stalker';
      else if (rand < 0.85) type = 'mech';
      else type = 'walker';
    } else if (minutes > 1.5) {
      if (rand < 0.5) type = 'drone';
      else if (rand < 0.8) type = 'stalker';
      else type = 'walker';
    } else if (minutes > 0.5) {
      if (rand < 0.7) type = 'drone';
      else type = 'stalker';
    }

    const isElite = Math.random() < 0.08 && minutes > 0.8;
    const enemy = new Enemy(ex, ey, type, isElite ? 2 : 1);
    this.enemies.push(enemy);
  }

  spawnBoss() {
    window.soundManager.playBossAlarm();
    window.soundManager.setBossMode(true);
    window.particleEngine.triggerScreenShake(15, 0.8);

    const angle = Math.random() * Math.PI * 2;
    const ex = this.player.x + Math.cos(angle) * 750;
    const ey = this.player.y + Math.sin(angle) * 750;

    const boss = new Enemy(ex, ey, 'boss', 1);
    this.activeBoss = boss;
    this.enemies.push(boss);
  }

  onBossDefeated(boss) {
    if (this.activeBoss === boss) {
      this.activeBoss = null;
      window.soundManager.setBossMode(false);
    }
  }

  spawnPickup(x, y, type = 'xp', value = 10) {
    this.pickups.push(new Pickup(x, y, type, value));
  }

  triggerNuke() {
    window.particleEngine.addShockwave(this.player.x, this.player.y, 800, '#ff6b00', 0.6);
    window.particleEngine.triggerScreenShake(14, 0.4);
    window.soundManager.playExplosion(true);

    for (const e of this.enemies) {
      if (!e.isBoss) {
        e.takeDamage(9999);
      } else {
        e.takeDamage(400);
      }
    }
  }

  pullAllPickups() {
    for (const p of this.pickups) {
      p.magnetized = true;
    }
  }

  render(ctx, camera) {
    // Render pickups
    for (const p of this.pickups) {
      p.render(ctx, camera);
    }

    // Render enemy bullets
    for (const b of this.bullets) {
      b.render(ctx, camera);
    }

    // Render enemies
    for (const e of this.enemies) {
      e.render(ctx, camera);
    }
  }
}

window.EnemyManager = EnemyManager;
