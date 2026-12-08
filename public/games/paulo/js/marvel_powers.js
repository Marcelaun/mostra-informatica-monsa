// js/marvel_powers.js - Unique Marvel Superpowers & FX
import * as THREE from '../libs/three.module.js';
import { audio } from './audio.js';
import { BLOCK_AIR, BLOCK_GOLD_ORE } from './textures.js';

export class MarvelPowerManager {
  constructor(game) {
    this.game = game;
    this.cooldown = 0; // seconds remaining
    this.maxCooldown = 3.0;

    this.activeProjectiles = [];
    this.activeBeams = [];

    this.initAudioSynthesizer();
  }

  initAudioSynthesizer() {
    this.ctx = audio.ctx;
  }

  playLaserSound() {
    if (!audio.ctx) return;
    const t = audio.ctx.currentTime;
    const osc = audio.ctx.createOscillator();
    const gain = audio.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.exponentialRampToValueAtTime(110, t + 0.25);

    gain.gain.setValueAtTime(audio.volume * 0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

    osc.connect(gain);
    gain.connect(audio.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  playThunderSound() {
    if (!audio.ctx) return;
    const t = audio.ctx.currentTime;

    // Deep thunder rumble
    const noise = audio.createNoiseBuffer(0.8);
    const src = audio.ctx.createBufferSource();
    src.buffer = noise;

    const filter = audio.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, t);
    filter.frequency.linearRampToValueAtTime(80, t + 0.8);

    const gain = audio.ctx.createGain();
    gain.gain.setValueAtTime(audio.volume * 0.6, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(audio.ctx.destination);
    src.start(t);
  }

  playWebSound() {
    if (!audio.ctx) return;
    const t = audio.ctx.currentTime;
    const osc = audio.ctx.createOscillator();
    const gain = audio.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1400, t);
    osc.frequency.exponentialRampToValueAtTime(350, t + 0.15);

    gain.gain.setValueAtTime(audio.volume * 0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

    osc.connect(gain);
    gain.connect(audio.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  // Helper to damage MCU Villains with Level Scaling
  damageVillain(villain, baseDamage) {
    if (!villain || villain.isDead) return;
    const levelMult = 1.0 + (this.game.player.level - 1) * 0.15;
    const finalDmg = Math.round(baseDamage * levelMult);
    villain.takeDamage(finalDmg);
  }

  damageVillainsInRange(pos, radius, baseDamage) {
    if (this.game.mcReal?.dragon && this.game.mcReal.dragon.group.position.distanceTo(pos) <= radius + 12) {
      this.game.mcReal.damageDragon(baseDamage);
    }
    if (!this.game.villainManager) return;
    for (const v of this.game.villainManager.villains) {
      if (v.isDead) continue;
      const dist = v.position.distanceTo(pos);
      if (dist <= radius) {
        this.damageVillain(v, baseDamage);
      }
    }
  }

  damageVillainAtRaycast(origin, dir, maxDist, baseDamage) {
    if (!this.game.villainManager) return null;
    const v = this.game.villainManager.getVillainAtRaycast(origin, dir, maxDist);
    if (v) {
      this.damageVillain(v, baseDamage);
      return v;
    }
    return null;
  }

  // Trigger active hero's special power (Key 'R' or Power Button)
  triggerPower() {
    if (this.cooldown > 0) return false;

    const heroId = this.game.player.currentHeroId;
    this.game.player.characterModel?.triggerAttack();

    switch (heroId) {
      case 'ironman':
        this.ironManRepulsorBeam();
        this.maxCooldown = 2.0;
        break;
      case 'spiderman':
        this.spiderManWebGrapple();
        this.maxCooldown = 1.8;
        break;
      case 'hulk':
        this.hulkSmash();
        this.maxCooldown = 3.5;
        break;
      case 'thor':
        this.thorLightningStrike();
        this.maxCooldown = 2.5;
        break;
      case 'captain':
        this.captainShieldThrow();
        this.maxCooldown = 2.2;
        break;
      case 'wolverine':
        this.wolverineBerserkerClaws();
        this.maxCooldown = 1.5;
        break;
      case 'thanos':
        this.thanosInfinitySnap();
        this.maxCooldown = 4.0;
        break;
      case 'loki':
        this.lokiScepterBlast();
        this.maxCooldown = 2.2;
        break;
      case 'ultron':
        this.ultronLaserBarrage();
        this.maxCooldown = 2.0;
        break;
      case 'goblin':
        this.goblinPumpkinBarrage();
        this.maxCooldown = 2.5;
        break;
      case 'venom':
        this.venomSymbioteEruption();
        this.maxCooldown = 3.0;
        break;
      case 'neymar':
      case 'neymar_santos':
      case 'neymar_barca':
      case 'neymar_psg':
      case 'neymar_alhilal':
      case 'neymar_santos25':
        this.neymarEraSuperKick(heroId);
        this.maxCooldown = 1.8;
        break;
      case 'paulo':
      case 'sofia':
      case 'pedro':
      case 'lucas':
      case 'lara':
      case 'gabriel':
      case 'julia':
      case 'torcedor':
      case 'cidadao':
        this.pauloCreativeBurst();
        this.maxCooldown = 1.8;
        break;
    }

    // Cooldown reduction with Player Level
    const levelCdReduction = Math.max(0.55, 1.0 - (this.game.player.level - 1) * 0.08);
    this.cooldown = this.maxCooldown * levelCdReduction;
    return true;
  }

  // 1. IRON MAN - REPULSOR BEAM
  ironManRepulsorBeam() {
    this.playLaserSound();

    const startPos = this.game.camera.position.clone();
    const dir = new THREE.Vector3();
    this.game.camera.getWorldDirection(dir);

    // Glowing laser beam cylinder
    const length = 40;
    const beamGeo = new THREE.CylinderGeometry(0.06, 0.06, length, 8);
    const beamMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.9 });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);

    beamMesh.position.copy(startPos).add(dir.clone().multiplyScalar(length / 2));
    beamMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    this.game.scene.add(beamMesh);

    // Damage villains in ray
    this.damageVillainAtRaycast(startPos, dir, 35, 22);

    // Hit test blocks
    const hit = this.game.physics.raycast(startPos, dir, 35);
    if (hit.hit) {
      const b = hit.block;
      this.game.particles.spawnBreakParticles(b.x, b.y, b.z, b.type);
      this.game.world.setBlock(b.x, b.y, b.z, BLOCK_AIR);

      // Damage villains in blast area
      const blastPos = new THREE.Vector3(b.x + 0.5, b.y + 0.5, b.z + 0.5);
      this.damageVillainsInRange(blastPos, 4.0, 15);

      for (let ox = -1; ox <= 1; ox++) {
        for (let oy = -1; oy <= 1; oy++) {
          for (let oz = -1; oz <= 1; oz++) {
            if (Math.random() > 0.4) {
              this.game.world.setBlock(b.x + ox, b.y + oy, b.z + oz, BLOCK_AIR);
            }
          }
        }
      }
    }

    this.activeBeams.push({ mesh: beamMesh, life: 0.2 });
  }

  // 2. SPIDER-MAN - WEB GRAPPLE
  spiderManWebGrapple() {
    this.playWebSound();

    const startPos = this.game.camera.position.clone();
    const dir = new THREE.Vector3();
    this.game.camera.getWorldDirection(dir);

    // Check if aiming at a villain
    const targetVillain = this.game.villainManager?.getVillainAtRaycast(startPos, dir, 30);
    let targetPos = null;

    if (targetVillain) {
      targetPos = targetVillain.position.clone().add(new THREE.Vector3(0, 1.2, 0));
      this.damageVillain(targetVillain, 14);
    } else {
      const hit = this.game.physics.raycast(startPos, dir, 30);
      if (hit.hit) {
        targetPos = new THREE.Vector3(hit.block.x + 0.5, hit.block.y + 1.2, hit.block.z + 0.5);
      }
    }

    if (targetPos) {
      const points = [startPos, targetPos];
      const webGeo = new THREE.BufferGeometry().setFromPoints(points);
      const webMat = new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 3 });
      const webLine = new THREE.Line(webGeo, webMat);
      this.game.scene.add(webLine);

      const pullDir = targetPos.clone().sub(startPos).normalize();
      this.game.player.velocity.copy(pullDir.multiplyScalar(24));
      this.game.player.onGround = false;

      this.activeBeams.push({ mesh: webLine, life: 0.35 });
    }
  }

  // 3. HULK - HULK SMASH!
  hulkSmash() {
    this.playThunderSound();

    const pos = this.game.player.position;
    const bx = Math.floor(pos.x);
    const by = Math.floor(pos.y);
    const bz = Math.floor(pos.z);

    // Tremendous damage to all MCU Villains nearby!
    this.damageVillainsInRange(pos, 7.5, 35);

    // Blast ground around Hulk
    for (let ox = -3; ox <= 3; ox++) {
      for (let oz = -3; oz <= 3; oz++) {
        const dist = Math.hypot(ox, oz);
        if (dist <= 3.2) {
          for (let dy = -1; dy <= 1; dy++) {
            const blk = this.game.world.getBlock(bx + ox, by + dy, bz + oz);
            if (blk !== BLOCK_AIR) {
              this.game.particles.spawnBreakParticles(bx + ox, by + dy, bz + oz, blk);
              if (dist <= 2.2) {
                this.game.world.setBlock(bx + ox, by + dy, bz + oz, BLOCK_AIR);
              }
            }
          }
        }
      }
    }

    this.game.player.pitch += 0.15;
    this.game.player.velocity.y = 8.5;
  }

  // 4. THOR - LIGHTNING STRIKE
  thorLightningStrike() {
    this.playThunderSound();

    const startPos = this.game.camera.position.clone();
    const dir = new THREE.Vector3();
    this.game.camera.getWorldDirection(dir);

    // Check direct villain hit
    const targetVillain = this.damageVillainAtRaycast(startPos, dir, 35, 40);

    const hit = this.game.physics.raycast(startPos, dir, 35);
    const target = targetVillain
      ? targetVillain.position.clone().add(new THREE.Vector3(0, 1.0, 0))
      : (hit.hit
        ? new THREE.Vector3(hit.block.x + 0.5, hit.block.y + 0.5, hit.block.z + 0.5)
        : startPos.clone().add(dir.multiplyScalar(20)));

    // AoE damage around strike target
    this.damageVillainsInRange(target, 4.5, 25);

    // Create vertical lightning bolt
    const boltPoints = [];
    let curY = target.y + 45;
    let curX = target.x;
    let curZ = target.z;

    boltPoints.push(new THREE.Vector3(curX, curY, curZ));
    while (curY > target.y) {
      curY -= 2.5;
      curX += (Math.random() - 0.5) * 2.5;
      curZ += (Math.random() - 0.5) * 2.5;
      boltPoints.push(new THREE.Vector3(curX, curY, curZ));
    }
    boltPoints.push(target);

    const boltGeo = new THREE.BufferGeometry().setFromPoints(boltPoints);
    const boltMat = new THREE.LineBasicMaterial({ color: 0x80d8ff, linewidth: 4 });
    const boltMesh = new THREE.Line(boltGeo, boltMat);
    this.game.scene.add(boltMesh);

    // Flash ambient light
    const prevAmbient = this.game.sky.ambientLight.intensity;
    this.game.sky.ambientLight.intensity = 2.5;
    setTimeout(() => {
      this.game.sky.ambientLight.intensity = prevAmbient;
    }, 120);

    if (hit.hit) {
      this.game.particles.spawnBreakParticles(hit.block.x, hit.block.y, hit.block.z, hit.block.type);
      this.game.world.setBlock(hit.block.x, hit.block.y, hit.block.z, BLOCK_AIR);
    }

    this.activeBeams.push({ mesh: boltMesh, life: 0.25 });
  }

  // 5. CAPTAIN AMERICA - SHIELD THROW
  captainShieldThrow() {
    audio.playBlockPlace('stone');

    const startPos = this.game.camera.position.clone();
    const dir = new THREE.Vector3();
    this.game.camera.getWorldDirection(dir);

    const shieldGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.05, 16);
    const shieldMat = new THREE.MeshLambertMaterial({ color: 0x1565c0 });
    const shield = new THREE.Mesh(shieldGeo, shieldMat);
    shield.position.copy(startPos);
    shield.rotation.x = Math.PI / 2;
    this.game.scene.add(shield);

    this.activeProjectiles.push({
      mesh: shield,
      origin: startPos,
      dir: dir.clone(),
      speed: 28,
      distanceTraveled: 0,
      maxDistance: 24,
      returning: false
    });
  }

  // 6. WOLVERINE - BERSERKER CLAWS
  wolverineBerserkerClaws() {
    audio.playBlockBreak('glass');

    const startPos = this.game.camera.position.clone();
    const dir = new THREE.Vector3();
    this.game.camera.getWorldDirection(dir);

    // Deal heavy damage to any villain in front
    this.damageVillainAtRaycast(startPos, dir, 5.0, 26);

    for (let d = 1; d <= 4; d++) {
      const p = startPos.clone().add(dir.clone().multiplyScalar(d));
      const bx = Math.floor(p.x);
      const by = Math.floor(p.y);
      const bz = Math.floor(p.z);
      const blk = this.game.world.getBlock(bx, by, bz);
      if (blk !== BLOCK_AIR) {
        this.game.particles.spawnBreakParticles(bx, by, bz, blk);
        this.game.world.setBlock(bx, by, bz, BLOCK_AIR);
      }
    }

    // Healing factor (+5 HP)
    this.game.player.health = Math.min(this.game.player.maxHealth, this.game.player.health + 5);
  }

  // 7. THANOS - INFINITY SNAP
  thanosInfinitySnap() {
    this.playLaserSound();

    const pos = this.game.player.position;
    const bx = Math.floor(pos.x);
    const by = Math.floor(pos.y);
    const bz = Math.floor(pos.z);

    // Deal massive cosmic snap damage to all villains in 12 block radius!
    this.damageVillainsInRange(pos, 12.0, 55);

    // Transform surrounding rock into Gold blocks!
    for (let ox = -3; ox <= 3; ox++) {
      for (let oy = -2; oy <= 2; oy++) {
        for (let oz = -3; oz <= 3; oz++) {
          const blk = this.game.world.getBlock(bx + ox, by + oy, bz + oz);
          if (blk !== BLOCK_AIR && Math.random() > 0.6) {
            this.game.world.setBlock(bx + ox, by + oy, bz + oz, BLOCK_GOLD_ORE);
          }
        }
      }
    }

    this.game.particles.spawnBreakParticles(bx, by, bz, 12);
  }

  // 8. LOKI - SCEPTER BLAST
  lokiScepterBlast() {
    this.playWebSound();

    const dir = new THREE.Vector3();
    this.game.camera.getWorldDirection(dir);
    // Start safely ahead of camera near-plane so it never blocks/clips the screen
    const startPos = this.game.camera.position.clone().addScaledVector(dir, 0.9);

    // Damage villain in line of sight
    this.damageVillainAtRaycast(startPos, dir, 30, 24);

    // Create glowing emerald energy cylinder beam
    const length = 26;
    const beamGeo = new THREE.CylinderGeometry(0.06, 0.06, length, 8);
    const beamMat = new THREE.MeshBasicMaterial({ color: 0x00e676, transparent: true, opacity: 0.92 });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.copy(startPos).addScaledVector(dir, length / 2);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    this.game.scene.add(beam);
    this.activeBeams.push({ mesh: beam, life: 0.25 });

    // Blast destination
    const targetPos = startPos.clone().addScaledVector(dir, length);
    this.damageVillainsInRange(targetPos, 3.5, 14);
  }

  // 9. ULTRON - LASER BARRAGE
  ultronLaserBarrage() {
    this.playLaserSound();

    const startPos = this.game.camera.position.clone();
    const dir = new THREE.Vector3();
    this.game.camera.getWorldDirection(dir);

    this.damageVillainAtRaycast(startPos, dir, 32, 28);

    // Red dual laser beam
    const length = 35;
    const beamGeo = new THREE.CylinderGeometry(0.08, 0.08, length, 8);
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xff1744, transparent: true, opacity: 0.95 });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);

    beamMesh.position.copy(startPos).add(dir.clone().multiplyScalar(length / 2));
    beamMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    this.game.scene.add(beamMesh);
    this.activeBeams.push({ mesh: beamMesh, life: 0.22 });
  }

  // 10. DUENDE VERDE - PUMPKIN BOMB BARRAGE
  goblinPumpkinBarrage() {
    audio.playJump();

    const startPos = this.game.camera.position.clone();
    const dir = new THREE.Vector3();
    this.game.camera.getWorldDirection(dir);

    const targetPos = startPos.clone().add(dir.clone().multiplyScalar(20));

    // Spawn pumpkin projectile flying forward
    this.game.villainManager?.spawnProjectile(startPos, targetPos, 'pumpkin');
    this.damageVillainsInRange(targetPos, 4.5, 30);
  }

  // 11. VENOM - SYMBIOTE ERUPTION
  venomSymbioteEruption() {
    if (audio.playThunderSound) audio.playThunderSound();

    const pos = this.game.player.position;
    this.damageVillainsInRange(pos, 6.0, 32);

    // Leech health (+6 HP)
    this.game.player.health = Math.min(this.game.player.maxHealth, this.game.player.health + 6);

    // Spawn black symbiote burst particles
    this.game.particles.spawnBreakParticles(Math.floor(pos.x), Math.floor(pos.y), Math.floor(pos.z), 13);
  }

  // 12. NEYMAR JR (TODAS AS ÉPOCAS!) - SUPER CHUTE & DRIBLE ICÔNICO
  neymarGoldenCurvedKick() {
    this.neymarEraSuperKick('neymar');
  }

  neymarEraSuperKick(eraId = 'neymar') {
    audio.playFootballKick();
    audio.playWhistle();

    const eraConfig = {
      neymar:          { speed: 1.65, color: 0xffd700, emissive: 0x1b5e20, count: 1, heal: 0, msg: '🇧🇷 NEYMAR SELEÇÃO: Super Chute de Ouro! O pai tá on!' },
      neymar_santos:   { speed: 1.85, color: 0xffffff, emissive: 0xffd600, count: 1, heal: 2, msg: '⚡ NEYMAR SANTOS 2011: Carretilha & Gol Puskás na Vila Belmiro!' },
      neymar_barca:    { speed: 1.72, color: 0xff1744, emissive: 0x0d47a1, count: 3, heal: 0, msg: '🏆 NEYMAR BARCELONA 2015: CHUTE TRIPLO DO TRIO MSN NA CHAMPIONS!' },
      neymar_psg:      { speed: 1.78, color: 0x00e5ff, emissive: 0xd50000, count: 2, heal: 0, msg: '👑 NEYMAR PSG 2018: Elástico de Paris com Bola Relâmpago!' },
      neymar_alhilal:  { speed: 1.68, color: 0x2979ff, emissive: 0xffd700, count: 1, heal: 6, msg: '🐪 NEYMAR AL-HILAL 2023: Chute do Deserto Dourado (+6 Vida)!' },
      neymar_santos25: { speed: 1.80, color: 0xffd700, emissive: 0x212121, count: 2, heal: 4, msg: '👑 NEYMAR SANTOS 2025: O PRÍNCIPE VOLTOU! Camisa #10 em campo!' }
    };
    const cfg = eraConfig[eraId] || eraConfig.neymar;

    // Era speed burst!
    this.game.player.speedMultiplier = cfg.speed;
    setTimeout(() => {
      if (this.game.player) this.game.player.speedMultiplier = 1.0;
    }, 3400);

    if (cfg.heal > 0) {
      this.game.player.health = Math.min(this.game.player.maxHealth, this.game.player.health + cfg.heal);
      this.game.ui?.updateHealthBar();
    }

    const startPos = this.game.camera.position.clone();
    const baseDir = new THREE.Vector3();
    this.game.camera.getWorldDirection(baseDir);

    const ballGeo = new THREE.DodecahedronGeometry(0.38, 1);
    const up = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i < cfg.count; i++) {
      const spread = cfg.count === 1 ? 0 : (i - (cfg.count - 1) / 2) * 0.16;
      const shotDir = baseDir.clone().applyAxisAngle(up, spread).normalize();
      const ballMat = new THREE.MeshLambertMaterial({ color: cfg.color, emissive: cfg.emissive });
      const ballMesh = new THREE.Mesh(ballGeo, ballMat);
      ballMesh.position.copy(startPos).addScaledVector(shotDir, 0.8);
      this.game.scene.add(ballMesh);

      this.activeProjectiles.push({
        type: 'football',
        mesh: ballMesh,
        origin: startPos.clone(),
        dir: shotDir,
        speed: eraId === 'neymar_psg' ? 54 : 46,
        distanceTraveled: 0,
        maxDistance: 70,
        curveTimer: i * 1.2,
        life: 2.5
      });
    }

    this.game.ui?.showBlockToast(cfg.msg);
  }

  // 13. PAULO (VOCÊ!) - SUPER SALTO & EXPLOSÃO CRIATIVA
  pauloCreativeBurst() {
    audio.playJump();
    if (audio.playWhistle) audio.playWhistle();

    // Youth energy super speed boost (+65% for 3.5s)
    this.game.player.speedMultiplier = 1.65;
    setTimeout(() => {
      if (this.game.player) this.game.player.speedMultiplier = 1.0;
    }, 3500);

    // Super Jump lift
    this.game.player.velocity.y = 11.0;
    this.game.player.onGround = false;

    // Healing factor (+4 HP)
    this.game.player.health = Math.min(this.game.player.maxHealth, this.game.player.health + 4);
    this.game.ui.updateHealthBar();

    // Colorful rainbow creative sparks burst around Paulo
    const pos = this.game.player.position;
    const bx = Math.floor(pos.x);
    const by = Math.floor(pos.y);
    const bz = Math.floor(pos.z);

    this.game.particles.spawnBreakParticles(bx, by, bz, 11); // Diamond cyan
    this.game.particles.spawnBreakParticles(bx, by + 1, bz, 12); // Gold yellow
    this.game.particles.spawnBreakParticles(bx, by + 2, bz, 24); // Emerald green
    this.game.particles.spawnBreakParticles(bx, by, bz, 15); // Glowstone sparkle

    // Knockback nearby hostile villains / mobs with youth energy wave
    this.damageVillainsInRange(pos, 5.0, 32);

    this.game.ui.showBlockToast('⭐ PAULO: Super Energia Jovem & Criatividade Ativada! (+65% Velocidade!)');
  }

  // Update projectiles and beams
  update(delta) {
    if (this.cooldown > 0) {
      this.cooldown = Math.max(0, this.cooldown - delta);
    }

    // Update Beams
    for (let i = this.activeBeams.length - 1; i >= 0; i--) {
      const b = this.activeBeams[i];
      b.life -= delta;
      if (b.life <= 0) {
        this.game.scene.remove(b.mesh);
        if (b.mesh.geometry) b.mesh.geometry.dispose();
        if (b.mesh.material) b.mesh.material.dispose();
        this.activeBeams.splice(i, 1);
      }
    }

    // Update Projectiles (Captain America Shield & Neymar Golden Football)
    for (let i = this.activeProjectiles.length - 1; i >= 0; i--) {
      const p = this.activeProjectiles[i];

      // Neymar's Golden Football Projectile
      if (p.type === 'football') {
        p.life -= delta;
        p.curveTimer += delta * 6;
        p.mesh.rotation.x += delta * 18;
        p.mesh.rotation.y += delta * 24;

        // Aerodynamic Magnus curve
        const lateral = new THREE.Vector3(-p.dir.z, 0, p.dir.x).normalize();
        const moveStep = p.dir.clone().multiplyScalar(p.speed * delta).addScaledVector(lateral, Math.sin(p.curveTimer) * 0.45);
        p.mesh.position.add(moveStep);
        p.distanceTraveled += p.speed * delta;

        // Spark trail
        if (Math.random() > 0.4) {
          this.game.particles.spawnBreakParticles(
            Math.floor(p.mesh.position.x),
            Math.floor(p.mesh.position.y),
            Math.floor(p.mesh.position.z),
            15 // Gold sparks
          );
        }

        // Check enemy collision
        let hit = false;
        if (this.game.villainManager) {
          for (const v of this.game.villainManager.villains) {
            if (v.isDead) continue;
            if (p.mesh.position.distanceTo(v.position) < 1.8) {
              this.damageVillain(v, 65);
              hit = true;
              break;
            }
          }
        }
        if (!hit && this.game.villageManager) {
          for (const m of this.game.villageManager.hostileMobs) {
            if (m.isDead) continue;
            if (p.mesh.position.distanceTo(m.position) < 1.6) {
              m.takeDamage(75);
              hit = true;
              break;
            }
          }
        }

        // Check block collision
        const bx = Math.floor(p.mesh.position.x);
        const by = Math.floor(p.mesh.position.y);
        const bz = Math.floor(p.mesh.position.z);
        const blk = this.game.world.getBlock(bx, by, bz);
        if (blk !== BLOCK_AIR && blk !== BLOCK_WATER) {
          hit = true;
        }

        if (hit || p.life <= 0 || p.distanceTraveled >= p.maxDistance) {
          audio.playCrowdCheer();
          this.game.tntManager?.createExplosion(p.mesh.position.x, p.mesh.position.y, p.mesh.position.z, 3.8, 65);
          this.game.ui.showBlockToast('⚽ GOL DE PLACA DO NEYMAR JR! 💥');
          this.game.scene.remove(p.mesh);
          p.mesh.geometry.dispose();
          this.activeProjectiles.splice(i, 1);
          continue;
        }
        continue;
      }

      p.mesh.rotation.y += delta * 25;

      if (!p.returning) {
        p.mesh.position.add(p.dir.clone().multiplyScalar(p.speed * delta));
        p.distanceTraveled += p.speed * delta;

        // Check villain collision with shield
        if (this.game.villainManager) {
          for (const v of this.game.villainManager.villains) {
            if (v.isDead) continue;
            if (p.mesh.position.distanceTo(v.position) < 1.4) {
              this.damageVillain(v, 18);
              p.returning = true;
              break;
            }
          }
        }

        // Check block collision
        const bx = Math.floor(p.mesh.position.x);
        const by = Math.floor(p.mesh.position.y);
        const bz = Math.floor(p.mesh.position.z);
        const blk = this.game.world.getBlock(bx, by, bz);
        if (blk !== BLOCK_AIR) {
          this.game.particles.spawnBreakParticles(bx, by, bz, blk);
          this.game.world.setBlock(bx, by, bz, BLOCK_AIR);
          p.returning = true;
        }

        if (p.distanceTraveled >= p.maxDistance) {
          p.returning = true;
        }
      } else {
        // Return to player
        const toPlayer = this.game.camera.position.clone().sub(p.mesh.position);
        if (toPlayer.length() < 1.2) {
          this.game.scene.remove(p.mesh);
          p.mesh.geometry.dispose();
          this.activeProjectiles.splice(i, 1);
          continue;
        }
        toPlayer.normalize();
        p.mesh.position.add(toPlayer.multiplyScalar(p.speed * delta));
      }
    }
  }
}
