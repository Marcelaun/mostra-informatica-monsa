// Weapon system & Projectiles for Neon Edge: Kamilly
class Projectile {
  constructor(x, y, vx, vy, damage, range = 600, color = '#00f3ff', size = 4, pierce = 1, isMissile = false, target = null) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.damage = damage;
    this.range = range;
    this.distanceTraveled = 0;
    this.color = color;
    this.size = size;
    this.pierce = pierce;
    this.hitEnemies = new Set();
    this.isMissile = isMissile;
    this.target = target;
    this.missileSpeed = Math.hypot(vx, vy) || 380;
    this.dead = false;
  }

  update(dt, enemies) {
    if (this.dead) return;

    if (this.isMissile) {
      // Homing missile logic
      if (!this.target || this.target.dead) {
        // Find nearest enemy
        let closest = null;
        let minDist = 700;
        for (const e of enemies) {
          const d = Math.hypot(e.x - this.x, e.y - this.y);
          if (d < minDist) {
            minDist = d;
            closest = e;
          }
        }
        this.target = closest;
      }

      if (this.target) {
        const targetAngle = Math.atan2(this.target.y - this.y, this.target.x - this.x);
        const curAngle = Math.atan2(this.vy, this.vx);
        let diff = targetAngle - curAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        
        const turnSpeed = 7.0 * dt;
        const newAngle = curAngle + Math.sign(diff) * Math.min(Math.abs(diff), turnSpeed);
        this.vx = Math.cos(newAngle) * this.missileSpeed;
        this.vy = Math.sin(newAngle) * this.missileSpeed;
      }

      // Spark trail
      if (Math.random() < 0.6) {
        window.particleEngine.addSparks(this.x, this.y, 1, '#ff007f', 40, 0.2);
      }
    }

    const stepDist = Math.hypot(this.vx, this.vy) * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.distanceTraveled += stepDist;

    if (this.distanceTraveled >= this.range) {
      this.dead = true;
    }
  }

  render(ctx, camera) {
    const sx = this.x - camera.x;
    const sy = this.y - camera.y;

    ctx.save();
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 12;

    if (this.isMissile) {
      const angle = Math.atan2(this.vy, this.vx);
      ctx.translate(sx, sy);
      ctx.rotate(angle);
      // Rocket shape
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(-6, -4);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-6, 4);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(sx, sy, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

class WeaponManager {
  constructor(player) {
    this.player = player;
    this.projectiles = [];
    this.orbitalAngle = 0;

    // Active Weapons Registry
    this.weapons = {
      katanas: {
        id: 'katanas',
        name: 'Lâminas Duplas de Plasma',
        level: 1,
        maxLevel: 5,
        timer: 0,
        cooldown: 0.65,
        damage: 48,
        range: 120,
        arc: Math.PI * 0.8,
        icon: '⚔️'
      },
      blaster: {
        id: 'blaster',
        name: 'Photon Blaster',
        level: 1,
        maxLevel: 5,
        timer: 0,
        cooldown: 0.40,
        damage: 30,
        speed: 620,
        pierce: 1,
        icon: '🔫'
      },
      orbital: {
        id: 'orbital',
        name: 'Discos Orbitais Giga-Blade',
        level: 0,
        maxLevel: 5,
        damage: 32,
        count: 2,
        radius: 95,
        speed: 3.5,
        icon: '🌀'
      },
      emp: {
        id: 'emp',
        name: 'Emissor de Pulso EMP',
        level: 0,
        maxLevel: 5,
        timer: 0,
        cooldown: 4.2,
        damage: 90,
        radius: 220,
        icon: '⚡'
      },
      missiles: {
        id: 'missiles',
        name: 'Micro-Mísseis Quânticos',
        level: 0,
        maxLevel: 5,
        timer: 0,
        cooldown: 2.2,
        damage: 65,
        count: 2,
        icon: '🚀'
      },
      lightning: {
        id: 'lightning',
        name: 'Arco Elétrico Cyber',
        level: 0,
        maxLevel: 5,
        timer: 0,
        cooldown: 1.8,
        damage: 55,
        chains: 3,
        icon: '⚡'
      }
    };
  }

  update(dt, enemies) {
    // 1. Orbital Blades Rotation
    if (this.weapons.orbital.level > 0) {
      this.orbitalAngle += this.weapons.orbital.speed * dt;
      this.checkOrbitalCollisions(enemies);
    }

    // 2. Katanas
    if (this.weapons.katanas.level > 0) {
      this.weapons.katanas.timer -= dt;
      if (this.weapons.katanas.timer <= 0) {
        this.weapons.katanas.timer = this.weapons.katanas.cooldown / this.player.stats.attackSpeedMult;
        this.fireKatanas(enemies);
      }
    }

    // 3. Photon Blaster
    if (this.weapons.blaster.level > 0) {
      this.weapons.blaster.timer -= dt;
      if (this.weapons.blaster.timer <= 0) {
        this.weapons.blaster.timer = this.weapons.blaster.cooldown / this.player.stats.attackSpeedMult;
        this.fireBlaster(enemies);
      }
    }

    // 4. EMP
    if (this.weapons.emp.level > 0) {
      this.weapons.emp.timer -= dt;
      if (this.weapons.emp.timer <= 0) {
        this.weapons.emp.timer = this.weapons.emp.cooldown / this.player.stats.attackSpeedMult;
        this.fireEMP(enemies);
      }
    }

    // 5. Micro Missiles
    if (this.weapons.missiles.level > 0) {
      this.weapons.missiles.timer -= dt;
      if (this.weapons.missiles.timer <= 0) {
        this.weapons.missiles.timer = this.weapons.missiles.cooldown / this.player.stats.attackSpeedMult;
        this.fireMissiles(enemies);
      }
    }

    // 6. Lightning Conduit
    if (this.weapons.lightning.level > 0) {
      this.weapons.lightning.timer -= dt;
      if (this.weapons.lightning.timer <= 0) {
        this.weapons.lightning.timer = this.weapons.lightning.cooldown / this.player.stats.attackSpeedMult;
        this.fireLightning(enemies);
      }
    }

    // Update projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.update(dt, enemies);

      // Check collision with enemies
      for (const e of enemies) {
        if (e.dead || p.hitEnemies.has(e)) continue;
        const dist = Math.hypot(e.x - p.x, e.y - p.y);
        if (dist <= e.radius + p.size) {
          p.hitEnemies.add(e);
          const isCrit = Math.random() < this.player.stats.critChance;
          const dmg = (p.damage * this.player.stats.damageMult) * (isCrit ? 2.0 : 1.0);
          e.takeDamage(dmg, isCrit);

          if (p.isMissile) {
            window.particleEngine.addExplosion(p.x, p.y, '#ff007f', 15);
            window.soundManager.playExplosion(false);
            // Splash damage
            for (const splashTarget of enemies) {
              if (splashTarget === e || splashTarget.dead) continue;
              const sDist = Math.hypot(splashTarget.x - p.x, splashTarget.y - p.y);
              if (sDist < 85) {
                splashTarget.takeDamage(dmg * 0.6, false);
              }
            }
            p.dead = true;
            break;
          } else {
            window.particleEngine.addSparks(p.x, p.y, 4, p.color, 90, 0.2);
            window.soundManager.playHit();
          }

          if (p.hitEnemies.size >= p.pierce) {
            p.dead = true;
            break;
          }
        }
      }

      if (p.dead) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  fireKatanas(enemies) {
    const angle = this.player.facingAngle;
    const slashRange = this.weapons.katanas.range;
    const halfArc = this.weapons.katanas.arc / 2;

    // Visual slash arc
    window.particleEngine.addSlash(
      this.player.x,
      this.player.y,
      slashRange * 0.85,
      angle - halfArc,
      angle + halfArc,
      '#00f3ff'
    );
    window.soundManager.playSlash();

    // Damage enemies in arc
    for (const e of enemies) {
      if (e.dead) continue;
      const dx = e.x - this.player.x;
      const dy = e.y - this.player.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= slashRange + e.radius) {
        let diff = Math.atan2(dy, dx) - angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;

        if (Math.abs(diff) <= halfArc + 0.3) {
          const isCrit = Math.random() < this.player.stats.critChance;
          const dmg = (this.weapons.katanas.damage * this.player.stats.damageMult) * (isCrit ? 2.0 : 1.0);
          e.takeDamage(dmg, isCrit);
          
          // Knockback
          e.x += Math.cos(angle) * 18;
          e.y += Math.sin(angle) * 18;
          window.particleEngine.addSparks(e.x, e.y, 6, '#00f3ff', 120, 0.25);
        }
      }
    }

    // High level katana bonus: Energy Wave projectile!
    if (this.weapons.katanas.level >= 4) {
      const projSpeed = 480;
      const p = new Projectile(
        this.player.x,
        this.player.y,
        Math.cos(angle) * projSpeed,
        Math.sin(angle) * projSpeed,
        this.weapons.katanas.damage * 0.8,
        350,
        '#00f3ff',
        8,
        3
      );
      this.projectiles.push(p);
    }
  }

  fireBlaster(enemies) {
    // Find closest enemy
    let closest = null;
    let minDist = 550;
    for (const e of enemies) {
      if (e.dead) continue;
      const d = Math.hypot(e.x - this.player.x, e.y - this.player.y);
      if (d < minDist) {
        minDist = d;
        closest = e;
      }
    }

    if (!closest) return;

    const angle = Math.atan2(closest.y - this.player.y, closest.x - this.player.x);
    const speed = this.weapons.blaster.speed;
    const count = this.weapons.blaster.level >= 4 ? 2 : 1;

    for (let i = 0; i < count; i++) {
      const spread = (i - (count - 1) / 2) * 0.12;
      const p = new Projectile(
        this.player.x,
        this.player.y,
        Math.cos(angle + spread) * speed,
        Math.sin(angle + spread) * speed,
        this.weapons.blaster.damage,
        550,
        '#ffe600',
        5,
        this.weapons.blaster.pierce
      );
      this.projectiles.push(p);
    }

    window.soundManager.playLaser();
  }

  checkOrbitalCollisions(enemies) {
    const w = this.weapons.orbital;
    const count = w.count;
    const radius = w.radius;

    for (let i = 0; i < count; i++) {
      const bladeAngle = this.orbitalAngle + (i * (Math.PI * 2 / count));
      const bx = this.player.x + Math.cos(bladeAngle) * radius;
      const by = this.player.y + Math.sin(bladeAngle) * radius;

      for (const e of enemies) {
        if (e.dead) continue;
        const dist = Math.hypot(e.x - bx, e.y - by);
        if (dist <= e.radius + 14) {
          // Cooldown check for orbital per enemy
          if (!e.lastOrbitalHit || Date.now() - e.lastOrbitalHit > 250) {
            e.lastOrbitalHit = Date.now();
            const isCrit = Math.random() < this.player.stats.critChance;
            const dmg = (w.damage * this.player.stats.damageMult) * (isCrit ? 1.8 : 1.0);
            e.takeDamage(dmg, isCrit);
            window.particleEngine.addSparks(bx, by, 4, '#39ff14', 90, 0.2);
            window.soundManager.playHit();
          }
        }
      }
    }
  }

  fireEMP(enemies) {
    const w = this.weapons.emp;
    window.particleEngine.addShockwave(this.player.x, this.player.y, w.radius, '#00f3ff', 0.45);
    window.soundManager.playExplosion(true);

    for (const e of enemies) {
      if (e.dead) continue;
      const dist = Math.hypot(e.x - this.player.x, e.y - this.player.y);
      if (dist <= w.radius) {
        const isCrit = Math.random() < this.player.stats.critChance;
        const dmg = (w.damage * this.player.stats.damageMult) * (isCrit ? 2.0 : 1.0);
        e.takeDamage(dmg, isCrit);
        
        // Push away strongly
        const angle = Math.atan2(e.y - this.player.y, e.x - this.player.x);
        e.x += Math.cos(angle) * 45;
        e.y += Math.sin(angle) * 45;
      }
    }
  }

  fireMissiles(enemies) {
    const count = this.weapons.missiles.count;
    for (let i = 0; i < count; i++) {
      const angle = this.player.facingAngle + (Math.random() - 0.5) * 1.5;
      const speed = 250;
      const p = new Projectile(
        this.player.x,
        this.player.y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        this.weapons.missiles.damage,
        750,
        '#ff007f',
        6,
        1,
        true
      );
      this.projectiles.push(p);
    }
    window.soundManager.playLaser();
  }

  fireLightning(enemies) {
    if (enemies.length === 0) return;
    
    // Pick nearest
    let current = null;
    let minDist = 400;
    for (const e of enemies) {
      if (e.dead) continue;
      const d = Math.hypot(e.x - this.player.x, e.y - this.player.y);
      if (d < minDist) {
        minDist = d;
        current = e;
      }
    }

    if (!current) return;

    const chains = this.weapons.lightning.chains;
    const hitSet = new Set([current]);
    let prevX = this.player.x;
    let prevY = this.player.y;

    for (let step = 0; step < chains; step++) {
      if (!current) break;
      const isCrit = Math.random() < this.player.stats.critChance;
      const dmg = (this.weapons.lightning.damage * this.player.stats.damageMult) * (isCrit ? 2.0 : 1.0);
      current.takeDamage(dmg, isCrit);

      // Add electric beam particle effect
      window.particleEngine.addSparks(current.x, current.y, 8, '#ffe600', 140, 0.25);
      
      prevX = current.x;
      prevY = current.y;

      // Find next target nearby
      let nextTarget = null;
      let nextDist = 250;
      for (const candidate of enemies) {
        if (candidate.dead || hitSet.has(candidate)) continue;
        const d = Math.hypot(candidate.x - prevX, candidate.y - prevY);
        if (d < nextDist) {
          nextDist = d;
          nextTarget = candidate;
        }
      }

      current = nextTarget;
      if (current) hitSet.add(current);
    }

    window.soundManager.playHit();
  }

  render(ctx, camera) {
    // Render projectiles
    for (const p of this.projectiles) {
      p.render(ctx, camera);
    }

    // Render Orbital Blades
    if (this.weapons.orbital.level > 0) {
      const w = this.weapons.orbital;
      const count = w.count;
      const radius = w.radius;

      for (let i = 0; i < count; i++) {
        const bladeAngle = this.orbitalAngle + (i * (Math.PI * 2 / count));
        const bx = this.player.x + Math.cos(bladeAngle) * radius - camera.x;
        const by = this.player.y + Math.sin(bladeAngle) * radius - camera.y;

        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(bladeAngle * 4);

        // Neon Saw Blade
        ctx.fillStyle = '#39ff14';
        ctx.shadowColor = '#39ff14';
        ctx.shadowBlur = 15;

        ctx.beginPath();
        const teeth = 8;
        for (let t = 0; t < teeth * 2; t++) {
          const r = (t % 2 === 0) ? 14 : 7;
          const a = (t * Math.PI) / teeth;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (t === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }
    }
  }

  // Roguelite Upgrade Card Generator
  getAvailableUpgrades() {
    const upgrades = [];

    // Weapon Upgrades
    for (const key of Object.keys(this.weapons)) {
      const w = this.weapons[key];
      if (w.level < w.maxLevel) {
        const isNew = (w.level === 0);
        let rarity = isNew ? 'epic' : 'common';
        if (w.level >= 3) rarity = 'legendary';

        let desc = isNew ? `Desbloqueia ${w.name}` : `Aumenta o dano e a eficácia de ${w.name}`;
        if (key === 'katanas') desc = `Nvl ${w.level + 1}: +30% de dano e alcance ampliado` + (w.level === 3 ? ' (Desbloqueia Onda de Energia!)' : '');
        if (key === 'blaster') desc = `Nvl ${w.level + 1}: +Disparos mais velozes e perfuração de alvos`;
        if (key === 'orbital') desc = `Nvl ${w.level + 1}: +1 lâmina adicional e giro mais rápido`;
        if (key === 'emp') desc = `Nvl ${w.level + 1}: +Raio de impacto aumentado e dano massivo`;
        if (key === 'missiles') desc = `Nvl ${w.level + 1}: +Mísseis extras por salva e explosão maior`;
        if (key === 'lightning') desc = `Nvl ${w.level + 1}: +Mais saltos de corrente e dano de choque`;

        upgrades.push({
          type: 'weapon',
          id: key,
          name: w.name,
          icon: w.icon,
          rarity,
          levelText: `Nvl ${w.level + 1}`,
          desc,
          apply: () => {
            w.level++;
            if (key === 'katanas') {
              w.damage += 18;
              w.range += 15;
            } else if (key === 'blaster') {
              w.damage += 12;
              w.cooldown = Math.max(0.18, w.cooldown * 0.82);
              if (w.level >= 3) w.pierce++;
            } else if (key === 'orbital') {
              w.count++;
              w.damage += 12;
              w.speed += 0.8;
            } else if (key === 'emp') {
              w.damage += 35;
              w.radius += 35;
              w.cooldown = Math.max(2.4, w.cooldown * 0.85);
            } else if (key === 'missiles') {
              w.count++;
              w.damage += 22;
            } else if (key === 'lightning') {
              w.chains += 2;
              w.damage += 18;
            }
          }
        });
      }
    }

    // Passive Upgrades
    upgrades.push({
      type: 'passive',
      id: 'passive_damage',
      name: 'Matriz de Sobrecarga',
      icon: '🔥',
      rarity: 'rare',
      levelText: '+Dano',
      desc: '+22% em todo o dano infligido contra inimigos e chefes.',
      apply: () => { this.player.stats.damageMult += 0.22; }
    });

    upgrades.push({
      type: 'passive',
      id: 'passive_overclock',
      name: 'Overclock Cibernético',
      icon: '⚡',
      rarity: 'rare',
      levelText: '+Velocidade',
      desc: '+15% de velocidade de movimento e +18% de cadência de armas.',
      apply: () => {
        this.player.stats.speed += 28;
        this.player.stats.attackSpeedMult += 0.18;
      }
    });

    upgrades.push({
      type: 'passive',
      id: 'passive_shield',
      name: 'Blindagem Nanotec',
      icon: '🛡️',
      rarity: 'epic',
      levelText: '+Escudo',
      desc: '+35 de Escudo Máximo e regeneração 40% mais rápida.',
      apply: () => {
        this.player.stats.maxShield += 35;
        this.player.shield = this.player.stats.maxShield;
        this.player.stats.shieldRegenDelay = Math.max(1.5, this.player.stats.shieldRegenDelay * 0.7);
      }
    });

    upgrades.push({
      type: 'passive',
      id: 'passive_crit',
      name: 'Módulo de Mira Crítica',
      icon: '🎯',
      rarity: 'rare',
      levelText: '+Crítico',
      desc: '+12% de chance de Acerto Crítico (causa 200% de dano).',
      apply: () => { this.player.stats.critChance += 0.12; }
    });

    upgrades.push({
      type: 'passive',
      id: 'passive_magnet',
      name: 'Ímã Quântico de XP',
      icon: '🧲',
      rarity: 'common',
      levelText: '+Coleta',
      desc: '+50% no raio de atração de núcleos de XP e itens no chão.',
      apply: () => { this.player.stats.magnetRadius *= 1.5; }
    });

    upgrades.push({
      type: 'passive',
      id: 'passive_heal',
      name: 'Reparo Nanite de Emergência',
      icon: '💖',
      rarity: 'epic',
      levelText: '+Vida Max',
      desc: 'Restaura 50% da vida atual e concede +25 de Vida Máxima permanente.',
      apply: () => {
        this.player.stats.maxHp += 25;
        this.player.hp = Math.min(this.player.stats.maxHp, this.player.hp + this.player.stats.maxHp * 0.5);
      }
    });

    // Shuffle and pick 3
    const shuffled = [...upgrades].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 3);
  }
}

window.WeaponManager = WeaponManager;
