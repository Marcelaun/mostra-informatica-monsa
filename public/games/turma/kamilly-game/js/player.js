// Player Heroine Class: Kamilly for Neon Edge
class Player {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 20;
    this.facingAngle = 0;

    // Core RPG Stats
    this.stats = {
      maxHp: 120,
      maxShield: 60,
      shieldRegenRate: 20, // per second
      shieldRegenDelay: 2.5, // seconds without damage
      speed: 250,
      damageMult: 1.0,
      attackSpeedMult: 1.0,
      critChance: 0.12,
      magnetRadius: 150
    };

    this.hp = this.stats.maxHp;
    this.shield = this.stats.maxShield;
    this.shieldCooldown = 0;

    // Level & XP
    this.level = 1;
    this.xp = 0;
    this.xpNeeded = 45;

    // Dash
    this.dashSpeed = 700;
    this.dashDuration = 0.25;
    this.dashTimer = 0;
    this.dashCooldownTime = 1.8;
    this.dashCooldown = 0;
    this.isDashing = false;

    // Invulnerability frames & Overdrive
    this.invulnerableTimer = 0;
    this.overdriveTimer = 0;
    this.isOverdrive = false;

    // Input state
    this.keys = {
      up: false,
      down: false,
      left: false,
      right: false
    };
    this.mouse = { x: 0, y: 0 };
    this.joystickVector = { x: 0, y: 0 };

    this.footstepTimer = 0;
  }

  takeDamage(amount) {
    if (this.isDashing || this.invulnerableTimer > 0 || this.isOverdrive) {
      return; // immune
    }

    this.shieldCooldown = this.stats.shieldRegenDelay;
    this.invulnerableTimer = 0.35; // short i-frame
    window.particleEngine.triggerScreenShake(7, 0.2);

    let remaining = amount;
    if (this.shield > 0) {
      if (this.shield >= remaining) {
        this.shield -= remaining;
        remaining = 0;
      } else {
        remaining -= this.shield;
        this.shield = 0;
      }
      window.particleEngine.addSparks(this.x, this.y, 6, '#00f3ff', 120, 0.2);
    }

    if (remaining > 0) {
      this.hp -= remaining;
      window.particleEngine.addSparks(this.x, this.y, 8, '#ff0055', 140, 0.25);
      window.soundManager.playHit();
    }

    if (this.hp <= 0) {
      this.hp = 0;
      window.gameEngine.triggerGameOver();
    }
  }

  heal(amount) {
    this.hp = Math.min(this.stats.maxHp, this.hp + amount);
    window.particleEngine.addDamageText(this.x, this.y, amount, false, true);
    window.particleEngine.addSparks(this.x, this.y, 10, '#39ff14', 90, 0.3);
  }

  addXP(amount) {
    this.xp += amount;
    if (this.xp >= this.xpNeeded) {
      this.xp -= this.xpNeeded;
      this.level++;
      this.xpNeeded = Math.round(this.xpNeeded * 1.35 + 20);
      window.gameEngine.triggerLevelUp();
    }
  }

  triggerOverdrive(duration = 8) {
    this.isOverdrive = true;
    this.overdriveTimer = duration;
    window.soundManager.setOverdrive(true);
    window.particleEngine.triggerScreenShake(10, 0.4);
    window.particleEngine.addShockwave(this.x, this.y, 250, '#ffe600', 0.5);

    const banner = document.getElementById('overdrive-banner');
    if (banner) banner.style.display = 'block';
  }

  dash() {
    if (this.dashCooldown <= 0 && !this.isDashing) {
      this.isDashing = true;
      this.dashTimer = this.dashDuration;
      this.dashCooldown = this.dashCooldownTime;
      window.soundManager.playDash();
      window.particleEngine.triggerScreenShake(4, 0.15);

      // Dash direction towards facing or movement
      let dx = 0;
      let dy = 0;
      if (this.keys.right) dx += 1;
      if (this.keys.left) dx -= 1;
      if (this.keys.down) dy += 1;
      if (this.keys.up) dy -= 1;
      if (this.joystickVector.x !== 0 || this.joystickVector.y !== 0) {
        dx = this.joystickVector.x;
        dy = this.joystickVector.y;
      }

      let dashAngle = this.facingAngle;
      if (dx !== 0 || dy !== 0) {
        dashAngle = Math.atan2(dy, dx);
      }

      this.vx = Math.cos(dashAngle) * this.dashSpeed;
      this.vy = Math.sin(dashAngle) * this.dashSpeed;
    }
  }

  update(dt, camera) {
    // Overdrive timer
    if (this.isOverdrive) {
      this.overdriveTimer -= dt;
      if (Math.random() < 0.5) {
        window.particleEngine.addSparks(this.x, this.y, 2, '#ffe600', 70, 0.2);
      }
      if (this.overdriveTimer <= 0) {
        this.isOverdrive = false;
        window.soundManager.setOverdrive(false);
        const banner = document.getElementById('overdrive-banner');
        if (banner) banner.style.display = 'none';
      }
    }

    // Invulnerability timer
    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer -= dt;
    }

    // Dash cooldown & duration
    if (this.dashCooldown > 0) {
      this.dashCooldown -= dt;
    }

    if (this.isDashing) {
      this.dashTimer -= dt;
      window.particleEngine.addDashGhost(this.x, this.y, this.facingAngle, this.radius, this.isOverdrive ? '#ffe600' : '#00f3ff');
      if (this.dashTimer <= 0) {
        this.isDashing = false;
      }
    } else {
      // Normal Movement calculation
      let mx = 0;
      let my = 0;
      if (this.keys.right) mx += 1;
      if (this.keys.left) mx -= 1;
      if (this.keys.down) my += 1;
      if (this.keys.up) my -= 1;

      // Mobile joystick override
      if (this.joystickVector.x !== 0 || this.joystickVector.y !== 0) {
        mx = this.joystickVector.x;
        my = this.joystickVector.y;
      }

      const len = Math.hypot(mx, my);
      if (len > 0) {
        const curSpeed = this.stats.speed * (this.isOverdrive ? 1.4 : 1.0);
        this.vx = (mx / len) * curSpeed;
        this.vy = (my / len) * curSpeed;

        // Footstep sparks
        this.footstepTimer += dt;
        if (this.footstepTimer >= 0.12) {
          this.footstepTimer = 0;
          window.particleEngine.addSparks(this.x, this.y + 12, 1, '#00f3ff', 25, 0.15);
        }
      } else {
        this.vx *= 0.8;
        this.vy *= 0.8;
      }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Facing Angle towards Mouse or Movement
    const screenPx = this.x - camera.x;
    const screenPy = this.y - camera.y;
    this.facingAngle = Math.atan2(this.mouse.y - screenPy, this.mouse.x - screenPx);

    // Shield Regen
    if (this.shieldCooldown > 0) {
      this.shieldCooldown -= dt;
    } else if (this.shield < this.stats.maxShield) {
      this.shield = Math.min(this.stats.maxShield, this.shield + this.stats.shieldRegenRate * dt);
    }
  }

  render(ctx, camera) {
    const sx = this.x - camera.x;
    const sy = this.y - camera.y;

    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(this.facingAngle);

    // Invulnerability flicker
    if (this.invulnerableTimer > 0 && Math.floor(Date.now() / 60) % 2 === 0) {
      ctx.globalAlpha = 0.4;
    }

    // Shield bubble
    if (this.shield > 0) {
      ctx.save();
      ctx.strokeStyle = '#00f3ff';
      ctx.shadowColor = '#00f3ff';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Overdrive aura
    if (this.isOverdrive) {
      ctx.save();
      ctx.strokeStyle = '#ffe600';
      ctx.shadowColor = '#ffe600';
      ctx.shadowBlur = 20;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 1. Kamilly's Cyber Suit Body
    ctx.fillStyle = '#0a0e1c';
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();

    // 2. Armor Plating / Visor
    ctx.fillStyle = '#ff007f';
    ctx.shadowColor = '#ff007f';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(this.radius * 0.4, 0, 7, -Math.PI / 2, Math.PI / 2);
    ctx.fill();

    // 3. Neon Cyber Trims
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius - 2, 0, Math.PI * 2);
    ctx.stroke();

    // 4. Dual Katanas (drawn on both sides)
    ctx.strokeStyle = '#00f3ff';
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 14;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    // Left blade
    ctx.beginPath();
    ctx.moveTo(8, -14);
    ctx.lineTo(26, -18);
    ctx.stroke();

    // Right blade
    ctx.beginPath();
    ctx.moveTo(8, 14);
    ctx.lineTo(26, 18);
    ctx.stroke();

    ctx.restore();
  }
}

window.Player = Player;
