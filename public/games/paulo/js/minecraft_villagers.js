// js/minecraft_villagers.js - Authentic Minecraft Villagers, Iron Golem, and Classic Mobs
import * as THREE from '../libs/three.module.js';
import { audio } from './audio.js';
import { BLOCK_AIR, BLOCK_WATER } from './textures.js';

// Profession Definitions and Trade Catalogs
export const VILLAGER_PROFESSIONS = {
  farmer: {
    id: 'farmer',
    name: 'Fazendeiro',
    title: 'Mestre da Colheita',
    robeColor: '#795548',
    apronColor: '#d7ccc8',
    spawnPos: new THREE.Vector3(-44, 19, 56), // Near farmlands
    trades: [
      {
        id: 'trade_wheat',
        title: 'Vender Trigo',
        desc: 'Entregue 5 Trigos da colheita por 1 Esmeralda',
        cost: { type: 'wheat', amount: 5, label: '5 Trigos' },
        reward: { type: 'emerald', amount: 1, label: '+1 Esmeralda' }
      },
      {
        id: 'trade_bread',
        title: 'Comprar Pão Quente',
        desc: 'Alimento fresco que restaura 8 de Vida instantaneamente',
        cost: { type: 'emerald', amount: 1, label: '1 Esmeralda' },
        reward: { type: 'heal', amount: 8, label: 'Cura +8 Vida' }
      },
      {
        id: 'trade_golden_apple',
        title: 'Maçã Dourada Encantada',
        desc: 'Restaura Vida Máxima e concede invulnerabilidade temporária',
        cost: { type: 'emerald', amount: 3, label: '3 Esmeraldas' },
        reward: { type: 'golden_apple', amount: 1, label: 'Vida Total + Força' }
      }
    ]
  },
  blacksmith: {
    id: 'blacksmith',
    name: 'Ferreiro',
    title: 'Mestre de Forja & Armas',
    robeColor: '#263238',
    apronColor: '#37474f',
    spawnPos: new THREE.Vector3(-43, 19, 34), // Inside blacksmith shop
    trades: [
      {
        id: 'trade_sword',
        title: 'Espada de Diamante',
        desc: 'Lâmina forjada que aumenta seu dano corpo a corpo permanentemente em +12',
        cost: { type: 'emerald', amount: 4, label: '4 Esmeraldas' },
        reward: { type: 'sword_upgrade', amount: 12, label: '+12 Dano Físico' }
      },
      {
        id: 'trade_armor',
        title: 'Armadura Completa de Ferro',
        desc: 'Forjada na bigorna da vila. Aumenta sua Vida Máxima em +10',
        cost: { type: 'emerald', amount: 5, label: '5 Esmeraldas' },
        reward: { type: 'max_health', amount: 10, label: '+10 Vida Máxima' }
      },
      {
        id: 'trade_obsidian_pack',
        title: 'Blocos de Obsidiana e TNT',
        desc: 'Pacote de 8 blocos raros de Obsidiana e TNT para construção',
        cost: { type: 'emerald', amount: 3, label: '3 Esmeraldas' },
        reward: { type: 'obsidian_blocks', amount: 8, label: '8x Obsidiana & TNT' }
      }
    ]
  },
  librarian: {
    id: 'librarian',
    name: 'Bibliotecário',
    title: 'Guardião dos Livros Encantados',
    robeColor: '#eceff1',
    apronColor: '#b0bec5',
    spawnPos: new THREE.Vector3(-20, 19, 51), // Inside library
    trades: [
      {
        id: 'trade_speed_book',
        title: 'Livro Encantado de Velocidade',
        desc: 'Aumenta permanentemente a velocidade de caminhada e voo do seu herói (+25%)',
        cost: { type: 'emerald', amount: 4, label: '4 Esmeraldas' },
        reward: { type: 'speed_boost', amount: 1, label: '+25% Velocidade' }
      },
      {
        id: 'trade_power_book',
        title: 'Tomo de Maestria de Poder',
        desc: 'Reduz o tempo de recarga de todos os superpoderes em 20%',
        cost: { type: 'emerald', amount: 6, label: '6 Esmeraldas' },
        reward: { type: 'cooldown_reduction', amount: 1, label: '-20% Recarga' }
      },
      {
        id: 'trade_bookshelf',
        title: 'Estante de Livros Rara',
        desc: 'Adiciona 5 blocos de Estante de Livros ao seu inventário',
        cost: { type: 'emerald', amount: 2, label: '2 Esmeraldas' },
        reward: { type: 'bookshelf_blocks', amount: 5, label: '5x Estantes' }
      }
    ]
  },
  cleric: {
    id: 'cleric',
    name: 'Clérigo',
    title: 'Sacerdote da Igreja',
    robeColor: '#4a148c',
    apronColor: '#7b1fa2',
    spawnPos: new THREE.Vector3(-20, 19, 32), // Inside church
    trades: [
      {
        id: 'trade_regeneration',
        title: 'Elixir de Regeneração Divina',
        desc: 'Cura instantaneamente todo o dano e restaura corações',
        cost: { type: 'emerald', amount: 2, label: '2 Esmeraldas' },
        reward: { type: 'heal', amount: 30, label: 'Vida Total Restaurada' }
      },
      {
        id: 'trade_ender_teleport',
        title: 'Pérola do Fim Mística',
        desc: 'Teletransporta você imediatamente para a Torre dos Vingadores',
        cost: { type: 'emerald', amount: 3, label: '3 Esmeraldas' },
        reward: { type: 'teleport_tower', amount: 1, label: 'Teletransporte Torre' }
      },
      {
        id: 'trade_golem_summon',
        title: 'Invocar Golem Protetor',
        desc: 'Invoca um poderoso Golem de Ferro adicional para patrulhar e proteger a vila!',
        cost: { type: 'emerald', amount: 8, label: '8 Esmeraldas' },
        reward: { type: 'summon_golem', amount: 1, label: '1x Novo Golem' }
      }
    ]
  }
};

// Offscreen Canvas Texture Builder for Authentic Minecraft Villagers
function createVillagerTextures(profession) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');

  // Tan skin tone
  ctx.fillStyle = '#c68642';
  ctx.fillRect(0, 0, 64, 64);

  // Unibrow & Eyes
  ctx.fillStyle = '#42240c';
  ctx.fillRect(16, 20, 32, 4); // unibrow
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(18, 24, 8, 8); // eye L
  ctx.fillRect(38, 24, 8, 8); // eye R
  ctx.fillStyle = '#2e7d32'; // green pupils
  ctx.fillRect(22, 26, 4, 4);
  ctx.fillRect(38, 26, 4, 4);

  // Large Villager Nose
  ctx.fillStyle = '#b57434';
  ctx.fillRect(26, 30, 12, 18);
  ctx.fillStyle = '#9c5b20';
  ctx.fillRect(28, 44, 8, 4);

  // Robe body
  ctx.fillStyle = profession.robeColor;
  ctx.fillRect(0, 48, 64, 16);

  const texture = new THREE.CanvasTexture(c);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  return texture;
}

// -------------------------------------------------------------
// 1. CLASS: VILLAGER (Aldeão Autêntico do Minecraft)
// -------------------------------------------------------------
export class Villager {
  constructor(professionId, spawnPos, game) {
    this.game = game;
    this.professionId = professionId;
    this.prof = VILLAGER_PROFESSIONS[professionId] || VILLAGER_PROFESSIONS.farmer;

    this.position = spawnPos.clone();
    this.spawnPos = spawnPos.clone();
    this.velocity = new THREE.Vector3();
    this.yaw = Math.random() * Math.PI * 2;

    this.walkTimer = 0;
    this.walkDir = new THREE.Vector3();
    this.isWalking = false;
    this.soundTimer = 5.0 + Math.random() * 8.0;

    this.initModel();
    this.initOverheadTag();
  }

  initModel() {
    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    const villagerTex = createVillagerTextures(this.prof);
    const skinMat = new THREE.MeshLambertMaterial({ map: villagerTex });
    const robeMat = new THREE.MeshLambertMaterial({ color: this.prof.robeColor });
    const apronMat = new THREE.MeshLambertMaterial({ color: this.prof.apronColor });

    // 1. Torso & Robe
    const torsoGeo = new THREE.BoxGeometry(0.56, 0.76, 0.32);
    this.torsoMesh = new THREE.Mesh(torsoGeo, robeMat);
    this.torsoMesh.position.set(0, 0.82, 0);
    this.torsoMesh.castShadow = true;
    this.group.add(this.torsoMesh);

    // Profession Apron
    const apronGeo = new THREE.BoxGeometry(0.58, 0.6, 0.34);
    this.apronMesh = new THREE.Mesh(apronGeo, apronMat);
    this.apronMesh.position.set(0, 0.78, 0);
    this.group.add(this.apronMesh);

    // 2. Head Group
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.22, 0);
    this.group.add(this.headGroup);

    const headGeo = new THREE.BoxGeometry(0.48, 0.54, 0.48);
    const backSkinMat = new THREE.MeshLambertMaterial({ color: '#b57434' });
    this.headMesh = new THREE.Mesh(headGeo, [backSkinMat, backSkinMat, backSkinMat, backSkinMat, skinMat, backSkinMat]);
    this.headMesh.position.set(0, 0.27, 0);
    this.headMesh.castShadow = true;
    this.headGroup.add(this.headMesh);

    // Characteristic Minecraft Long Villager Nose!
    const noseGeo = new THREE.BoxGeometry(0.12, 0.22, 0.16);
    const noseMat = new THREE.MeshLambertMaterial({ color: '#b57434' });
    this.noseMesh = new THREE.Mesh(noseGeo, noseMat);
    this.noseMesh.position.set(0, 0.2, 0.3);
    this.headGroup.add(this.noseMesh);

    // 3. Folded Arms (Unique Minecraft Villager crossed arms sleeve)
    const armsGeo = new THREE.BoxGeometry(0.58, 0.26, 0.28);
    this.armsMesh = new THREE.Mesh(armsGeo, robeMat);
    this.armsMesh.position.set(0, 0.8, 0.18);
    this.group.add(this.armsMesh);

    // 4. Legs
    const legGeo = new THREE.BoxGeometry(0.2, 0.65, 0.2);
    const legMat = new THREE.MeshLambertMaterial({ color: '#42240c' });

    this.rightLegMesh = new THREE.Mesh(legGeo, legMat);
    this.rightLegMesh.position.set(0.12, 0.32, 0);
    this.group.add(this.rightLegMesh);

    this.leftLegMesh = new THREE.Mesh(legGeo, legMat);
    this.leftLegMesh.position.set(-0.12, 0.32, 0);
    this.group.add(this.leftLegMesh);

    this.game.scene.add(this.group);
  }

  initOverheadTag() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    // Rounded background badge
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    if (ctx.roundRect) ctx.roundRect(4, 4, 248, 56, 8);
    else ctx.rect(4, 4, 248, 56);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#22c55e';
    ctx.stroke();

    // Name: "[Aldeão] Ferreiro"
    ctx.font = 'bold 15px sans-serif';
    ctx.fillStyle = '#4ade80';
    ctx.textAlign = 'center';
    ctx.fillText(`[Aldeão] ${this.prof.name}`, 128, 26);

    ctx.font = 'italic 11px sans-serif';
    ctx.fillStyle = '#fde047';
    ctx.fillText('Clique Direito: Negociar 💎', 128, 48);

    const tex = new THREE.CanvasTexture(canvas);
    const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
    this.tagSprite = new THREE.Sprite(spriteMat);
    this.tagSprite.scale.set(1.9, 0.52, 1);
    this.tagSprite.position.set(0, 2.2, 0);
    this.group.add(this.tagSprite);
  }

  update(delta, playerPos) {
    const distToPlayer = this.position.distanceTo(playerPos);

    // Look at player when close
    if (distToPlayer < 4.5) {
      const toP = playerPos.clone().sub(this.position);
      this.yaw = Math.atan2(toP.x, toP.z);
      this.isWalking = false;
    } else {
      // Idle Wandering around assigned station
      this.walkTimer -= delta;
      if (this.walkTimer <= 0) {
        this.walkTimer = 3.0 + Math.random() * 5.0;
        this.isWalking = Math.random() > 0.4;
        if (this.isWalking) {
          // Wander near spawn position
          const offset = new THREE.Vector3(
            (Math.random() - 0.5) * 8,
            0,
            (Math.random() - 0.5) * 8
          );
          const target = this.spawnPos.clone().add(offset);
          this.walkDir = target.sub(this.position).setY(0).normalize();
          this.yaw = Math.atan2(this.walkDir.x, this.walkDir.z);
        }
      }
    }

    if (this.isWalking) {
      this.velocity.x = this.walkDir.x * 1.5;
      this.velocity.z = this.walkDir.z * 1.5;
    } else {
      this.velocity.x *= 0.8;
      this.velocity.z *= 0.8;
    }

    // Movement & Collision
    this.velocity.y -= 20.0 * delta; // Gravity
    this.position.x += this.velocity.x * delta;
    this.position.z += this.velocity.z * delta;
    this.position.y += this.velocity.y * delta;

    // Floor check
    const floorY = Math.floor(this.position.y);
    const blk = this.game.world.getBlock(Math.floor(this.position.x), floorY, Math.floor(this.position.z));
    if (blk !== BLOCK_AIR && blk !== BLOCK_WATER) {
      this.position.y = floorY + 1.0;
      this.velocity.y = 0;
    }

    // Transform
    this.group.position.copy(this.position);
    this.group.rotation.y = this.yaw;

    // Leg walk animation
    if (this.isWalking) {
      const swing = Math.sin(performance.now() * 0.008) * 0.45;
      this.rightLegMesh.rotation.x = swing;
      this.leftLegMesh.rotation.x = -swing;
    } else {
      this.rightLegMesh.rotation.x = 0;
      this.leftLegMesh.rotation.x = 0;
    }

    // Vocal sound
    this.soundTimer -= delta;
    if (distToPlayer < 6.0 && this.soundTimer <= 0) {
      this.soundTimer = 7.0 + Math.random() * 8.0;
      audio.playVillagerSound('idle');
    }
  }

  interact() {
    audio.playVillagerSound('idle');
    this.game.ui.openTradeModal(this);
  }

  showHappySparkles() {
    audio.playVillagerSound('yes');
    audio.playTradeSuccess();
    this.game.particles.spawnBreakParticles(
      Math.floor(this.position.x),
      Math.floor(this.position.y + 1),
      Math.floor(this.position.z),
      24 // Glowing Emerald blocks sparkles!
    );
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}

// -------------------------------------------------------------
// 2. CLASS: IRON GOLEM (Golem de Ferro - Protetor da Vila)
// -------------------------------------------------------------
export class IronGolem {
  constructor(spawnPos, game) {
    this.game = game;
    this.position = spawnPos.clone();
    this.spawnPos = spawnPos.clone();
    this.velocity = new THREE.Vector3();
    this.yaw = 0;

    this.hp = 150;
    this.maxHp = 150;
    this.attackCooldown = 0;
    this.walkTimer = 0;
    this.isWalking = false;
    this.walkDir = new THREE.Vector3();

    this.initModel();
    this.initOverheadTag();
  }

  initModel() {
    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    const golemMat = new THREE.MeshLambertMaterial({ color: '#cfd8dc' });
    const vineMat = new THREE.MeshLambertMaterial({ color: '#2e7d32' });

    // 1. Massive Broad Torso
    const torsoGeo = new THREE.BoxGeometry(1.0, 1.1, 0.65);
    this.torsoMesh = new THREE.Mesh(torsoGeo, golemMat);
    this.torsoMesh.position.set(0, 1.45, 0);
    this.torsoMesh.castShadow = true;
    this.group.add(this.torsoMesh);

    // Green ivy vines on chest
    const vineGeo = new THREE.BoxGeometry(0.3, 0.45, 0.67);
    this.vineMesh = new THREE.Mesh(vineGeo, vineMat);
    this.vineMesh.position.set(0.18, 1.5, 0);
    this.group.add(this.vineMesh);

    // 2. Head with red eyes and stone nose
    const headGeo = new THREE.BoxGeometry(0.48, 0.6, 0.48);
    this.headMesh = new THREE.Mesh(headGeo, golemMat);
    this.headMesh.position.set(0, 2.2, 0.08);
    this.group.add(this.headMesh);

    // Red glowing eyes
    const eyeGeo = new THREE.BoxGeometry(0.1, 0.08, 0.06);
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#d50000' });
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-0.12, 2.28, 0.33);
    this.group.add(eyeL);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeR.position.set(0.12, 2.28, 0.33);
    this.group.add(eyeR);

    // 3. Heavy Hanging Arms
    const armGeo = new THREE.BoxGeometry(0.28, 1.35, 0.28);
    this.rightArmMesh = new THREE.Mesh(armGeo, golemMat);
    this.rightArmMesh.position.set(0.66, 1.35, 0);
    this.group.add(this.rightArmMesh);

    this.leftArmMesh = new THREE.Mesh(armGeo, golemMat);
    this.leftArmMesh.position.set(-0.66, 1.35, 0);
    this.group.add(this.leftArmMesh);

    // 4. Sturdy Legs
    const legGeo = new THREE.BoxGeometry(0.35, 0.85, 0.35);
    this.rightLegMesh = new THREE.Mesh(legGeo, golemMat);
    this.rightLegMesh.position.set(0.25, 0.42, 0);
    this.group.add(this.rightLegMesh);

    this.leftLegMesh = new THREE.Mesh(legGeo, golemMat);
    this.leftLegMesh.position.set(-0.25, 0.42, 0);
    this.group.add(this.leftLegMesh);

    this.game.scene.add(this.group);
  }

  initOverheadTag() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    if (ctx.roundRect) ctx.roundRect(4, 4, 248, 56, 8);
    else ctx.rect(4, 4, 248, 56);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#38bdf8';
    ctx.stroke();

    ctx.font = 'bold 15px sans-serif';
    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'center';
    ctx.fillText('🛡️ Golem de Ferro (150 HP)', 128, 26);

    ctx.font = 'italic 11px sans-serif';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('Defensor da Vila dos Aldeões', 128, 48);

    const tex = new THREE.CanvasTexture(canvas);
    const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
    this.tagSprite = new THREE.Sprite(spriteMat);
    this.tagSprite.scale.set(2.4, 0.6, 1);
    this.tagSprite.position.set(0, 3.1, 0);
    this.group.add(this.tagSprite);
  }

  update(delta, playerPos, hostiles) {
    if (this.attackCooldown > 0) this.attackCooldown -= delta;

    // 1. Scan for nearest hostile mob to defend village!
    let target = null;
    let minDist = 30.0;

    for (const mob of hostiles) {
      if (mob.isDead) continue;
      const d = this.position.distanceTo(mob.position);
      if (d < minDist) {
        minDist = d;
        target = mob;
      }
    }

    if (target) {
      // Charge at hostile mob!
      const toTarget = target.position.clone().sub(this.position).setY(0);
      this.yaw = Math.atan2(toTarget.x, toTarget.z);
      this.walkDir = toTarget.normalize();
      this.velocity.x = this.walkDir.x * 3.2;
      this.velocity.z = this.walkDir.z * 3.2;
      this.isWalking = true;

      // Obstacle jump
      const nextX = this.position.x + this.velocity.x * delta * 2.2;
      const nextZ = this.position.z + this.velocity.z * delta * 2.2;
      const blkFront = this.game.world.getBlock(Math.floor(nextX), Math.floor(this.position.y), Math.floor(nextZ));
      const blkAbove = this.game.world.getBlock(Math.floor(nextX), Math.floor(this.position.y + 1), Math.floor(nextZ));
      if (blkFront !== BLOCK_AIR && blkFront !== BLOCK_WATER && blkAbove === BLOCK_AIR) {
        this.velocity.y = 6.4;
      }

      // Melee slam attack!
      if (minDist < 2.5 && this.attackCooldown <= 0) {
        this.attackCooldown = 1.6;
        audio.playGolemAttack();
        target.takeDamage(24);
        // Fling target upwards into air
        target.velocity.y = 8.5;
        this.rightArmMesh.rotation.x = -Math.PI / 1.5;
        setTimeout(() => { this.rightArmMesh.rotation.x = 0; }, 350);
      }
    } else {
      // Peaceful village patrol
      this.walkTimer -= delta;
      if (this.walkTimer <= 0) {
        this.walkTimer = 4.0 + Math.random() * 6.0;
        this.isWalking = Math.random() > 0.4;
        if (this.isWalking) {
          const offset = new THREE.Vector3((Math.random() - 0.5) * 16, 0, (Math.random() - 0.5) * 16);
          this.walkDir = this.spawnPos.clone().add(offset).sub(this.position).setY(0).normalize();
          this.yaw = Math.atan2(this.walkDir.x, this.walkDir.z);
        }
      }

      if (this.isWalking) {
        this.velocity.x = this.walkDir.x * 1.4;
        this.velocity.z = this.walkDir.z * 1.4;
      } else {
        this.velocity.x *= 0.8;
        this.velocity.z *= 0.8;
      }
    }

    // Physics
    this.velocity.y -= 22.0 * delta;
    this.position.x += this.velocity.x * delta;
    this.position.z += this.velocity.z * delta;
    this.position.y += this.velocity.y * delta;

    const floorY = Math.floor(this.position.y);
    const blk = this.game.world.getBlock(Math.floor(this.position.x), floorY, Math.floor(this.position.z));
    if (blk !== BLOCK_AIR && blk !== BLOCK_WATER) {
      this.position.y = floorY + 1.0;
      this.velocity.y = 0;
    }

    this.group.position.copy(this.position);
    this.group.rotation.y = this.yaw;

    if (this.isWalking) {
      const swing = Math.sin(performance.now() * 0.007) * 0.35;
      this.rightLegMesh.rotation.x = swing;
      this.leftLegMesh.rotation.x = -swing;
    } else {
      this.rightLegMesh.rotation.x = 0;
      this.leftLegMesh.rotation.x = 0;
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}

// -------------------------------------------------------------
// 2.5 CLASS: MINECRAFT ARROW (Flecha de Esqueleto)
// -------------------------------------------------------------
export class MinecraftArrow {
  constructor(scene, startPos, targetPos, game) {
    this.scene = scene;
    this.game = game;
    this.position = startPos.clone();

    // Direction with slight upward arc
    const dir = targetPos.clone().sub(startPos).normalize();
    dir.y += 0.08;
    dir.normalize();

    this.velocity = dir.multiplyScalar(22.0); // Rapid arrow flight
    this.life = 3.5;
    this.isDead = false;

    // Arrow Group
    this.mesh = new THREE.Group();

    // Shaft
    const shaftGeo = new THREE.BoxGeometry(0.06, 0.06, 0.65);
    const shaftMat = new THREE.MeshLambertMaterial({ color: 0x8d6e63 });
    const shaft = new THREE.Mesh(shaftGeo, shaftMat);
    this.mesh.add(shaft);

    // Tip
    const tipGeo = new THREE.ConeGeometry(0.09, 0.18, 4);
    const tipMat = new THREE.MeshLambertMaterial({ color: 0x37474f });
    const tip = new THREE.Mesh(tipGeo, tipMat);
    tip.rotation.x = -Math.PI / 2;
    tip.position.z = -0.36;
    this.mesh.add(tip);

    // Feathers
    const featherGeo = new THREE.BoxGeometry(0.14, 0.14, 0.12);
    const featherMat = new THREE.MeshLambertMaterial({ color: 0xeeeeee });
    const feather = new THREE.Mesh(featherGeo, featherMat);
    feather.position.z = 0.28;
    this.mesh.add(feather);

    this.mesh.position.copy(this.position);
    this.mesh.lookAt(this.position.clone().add(this.velocity));
    this.scene.add(this.mesh);
  }

  update(delta) {
    if (this.isDead) return;

    this.life -= delta;
    if (this.life <= 0) {
      this.dispose();
      return;
    }

    // Gravity
    this.velocity.y -= 11.0 * delta;

    this.position.addScaledVector(this.velocity, delta);
    this.mesh.position.copy(this.position);
    this.mesh.lookAt(this.position.clone().add(this.velocity));

    // Hit Player Check
    const playerEye = this.game.player.position.clone().add(new THREE.Vector3(0, 1.0, 0));
    const distP = this.position.distanceTo(playerEye);
    if (distP < 1.35) {
      this.game.player.takeDamage(4);
      audio.playBlockBreak('wood');
      this.game.ui.showBlockToast('🏹 Flecha do Esqueleto te acertou! (-4 HP)');
      this.dispose();
      return;
    }

    // Hit Solid Block Check
    const bx = Math.floor(this.position.x);
    const by = Math.floor(this.position.y);
    const bz = Math.floor(this.position.z);
    const blk = this.game.world.getBlock(bx, by, bz);
    if (blk !== BLOCK_AIR && blk !== BLOCK_WATER) {
      audio.playBlockBreak('wood');
      this.dispose();
    }
  }

  dispose() {
    if (this.isDead) return;
    this.isDead = true;
    this.scene.remove(this.mesh);
  }
}

// -------------------------------------------------------------
// 3. CLASS: MINECRAFT HOSTILE MOB (Zumbi, Creeper & Esqueleto)
// -------------------------------------------------------------
export class MinecraftMob {
  constructor(type = 'zombie', spawnPos, game) {
    this.game = game;
    this.type = type; // 'zombie', 'creeper', or 'skeleton'
    this.position = spawnPos.clone();
    this.velocity = new THREE.Vector3();
    this.yaw = Math.random() * Math.PI * 2;

    this.hp = type === 'zombie' ? 30 : type === 'skeleton' ? 25 : 20;
    this.maxHp = this.hp;
    this.isDead = false;
    this.attackCooldown = 0;
    this.fuseTimer = 1.35;
    this.isFusing = false;
    this.strikeAnim = 0;
    this.onGround = false;
    this.isWalking = false;
    this.soundTimer = 2.0 + Math.random() * 4.0;

    this.initModel();
  }

  initModel() {
    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    if (this.type === 'zombie') {
      // Classic Minecraft Zombie
      const skinMat = new THREE.MeshLambertMaterial({ color: '#43833e' }); // green skin
      const shirtMat = new THREE.MeshLambertMaterial({ color: '#00acc1' }); // cyan shirt
      const pantsMat = new THREE.MeshLambertMaterial({ color: '#1a237e' }); // dark blue pants

      // Torso
      const torsoGeo = new THREE.BoxGeometry(0.5, 0.68, 0.28);
      const torso = new THREE.Mesh(torsoGeo, shirtMat);
      torso.position.set(0, 0.82, 0);
      this.group.add(torso);

      // Head
      const headGeo = new THREE.BoxGeometry(0.48, 0.48, 0.48);
      const head = new THREE.Mesh(headGeo, skinMat);
      head.position.set(0, 1.42, 0);
      this.group.add(head);

      // Arms outstretched forward (Classic Zombie Pose)
      const armGeo = new THREE.BoxGeometry(0.22, 0.65, 0.22);
      this.armR = new THREE.Mesh(armGeo, skinMat);
      this.armR.position.set(0.36, 1.05, 0.28);
      this.armR.rotation.x = -Math.PI / 2;
      this.group.add(this.armR);

      this.armL = new THREE.Mesh(armGeo, skinMat);
      this.armL.position.set(-0.36, 1.05, 0.28);
      this.armL.rotation.x = -Math.PI / 2;
      this.group.add(this.armL);

      // Legs
      const legGeo = new THREE.BoxGeometry(0.22, 0.72, 0.22);
      this.legR = new THREE.Mesh(legGeo, pantsMat);
      this.legR.position.set(0.14, 0.36, 0);
      this.group.add(this.legR);

      this.legL = new THREE.Mesh(legGeo, pantsMat);
      this.legL.position.set(-0.14, 0.36, 0);
      this.group.add(this.legL);
    } else if (this.type === 'skeleton') {
      // Classic Minecraft Skeleton Archer
      const boneMat = new THREE.MeshLambertMaterial({ color: '#e2e8f0' });
      const darkBoneMat = new THREE.MeshLambertMaterial({ color: '#94a3b8' });

      // Torso (ribcage)
      const torsoGeo = new THREE.BoxGeometry(0.44, 0.65, 0.22);
      const torso = new THREE.Mesh(torsoGeo, darkBoneMat);
      torso.position.set(0, 0.82, 0);
      this.group.add(torso);

      // Skull
      const headGeo = new THREE.BoxGeometry(0.44, 0.44, 0.44);
      const head = new THREE.Mesh(headGeo, boneMat);
      head.position.set(0, 1.38, 0);
      this.group.add(head);

      // Arms holding bow
      const armGeo = new THREE.BoxGeometry(0.14, 0.62, 0.14);
      this.armR = new THREE.Mesh(armGeo, boneMat);
      this.armR.position.set(0.32, 1.05, 0.2);
      this.armR.rotation.x = -Math.PI / 2.3;
      this.group.add(this.armR);

      this.armL = new THREE.Mesh(armGeo, boneMat);
      this.armL.position.set(-0.32, 1.05, 0.2);
      this.armL.rotation.x = -Math.PI / 2.3;
      this.group.add(this.armL);

      // Wooden Bow
      const bowGeo = new THREE.BoxGeometry(0.08, 0.62, 0.08);
      const bowMat = new THREE.MeshLambertMaterial({ color: 0x5d4037 });
      const bow = new THREE.Mesh(bowGeo, bowMat);
      bow.position.set(-0.32, 1.05, 0.45);
      bow.rotation.z = 0.2;
      this.group.add(bow);

      // Legs
      const legGeo = new THREE.BoxGeometry(0.14, 0.72, 0.14);
      this.legR = new THREE.Mesh(legGeo, boneMat);
      this.legR.position.set(0.12, 0.36, 0);
      this.group.add(this.legR);

      this.legL = new THREE.Mesh(legGeo, boneMat);
      this.legL.position.set(-0.12, 0.36, 0);
      this.group.add(this.legL);
    } else {
      // Classic Minecraft Creeper
      const creeperMat = new THREE.MeshLambertMaterial({ color: '#388e3c' });
      this.creeperMat = creeperMat;

      // Torso
      const torsoGeo = new THREE.BoxGeometry(0.46, 0.75, 0.26);
      const torso = new THREE.Mesh(torsoGeo, creeperMat);
      torso.position.set(0, 0.75, 0);
      this.group.add(torso);

      // Head
      const headGeo = new THREE.BoxGeometry(0.48, 0.48, 0.48);
      const head = new THREE.Mesh(headGeo, creeperMat);
      head.position.set(0, 1.36, 0);
      this.group.add(head);

      // Creeper 4 stubby feet
      const footGeo = new THREE.BoxGeometry(0.2, 0.38, 0.2);
      this.f1 = new THREE.Mesh(footGeo, creeperMat); this.f1.position.set(0.14, 0.19, 0.14); this.group.add(this.f1);
      this.f2 = new THREE.Mesh(footGeo, creeperMat); this.f2.position.set(-0.14, 0.19, 0.14); this.group.add(this.f2);
      this.f3 = new THREE.Mesh(footGeo, creeperMat); this.f3.position.set(0.14, 0.19, -0.14); this.group.add(this.f3);
      this.f4 = new THREE.Mesh(footGeo, creeperMat); this.f4.position.set(-0.14, 0.19, -0.14); this.group.add(this.f4);
    }

    this.game.scene.add(this.group);
  }

  takeDamage(amount) {
    if (this.isDead) return;
    this.hp -= amount;
    audio.playBlockBreak('stone');
    this.game.particles.spawnBreakParticles(
      Math.floor(this.position.x),
      Math.floor(this.position.y),
      Math.floor(this.position.z),
      14
    );

    if (this.hp <= 0) {
      this.die();
    }
  }

  die() {
    this.isDead = true;
    this.game.particles.spawnBreakParticles(
      Math.floor(this.position.x),
      Math.floor(this.position.y),
      Math.floor(this.position.z),
      this.type === 'zombie' ? 2 : this.type === 'skeleton' ? 4 : 14
    );
    this.game.player.addXP(20);
    // 30% chance of dropping an emerald!
    if (Math.random() < 0.30) {
      this.game.player.addEmeralds(1);
    }
    this.dispose();
  }

  explode() {
    this.isDead = true;
    if (audio.playThunderSound) audio.playThunderSound();
    this.game.particles.spawnBreakParticles(
      Math.floor(this.position.x),
      Math.floor(this.position.y),
      Math.floor(this.position.z),
      14
    );
    // Damage nearby player
    const distP = this.position.distanceTo(this.game.player.position);
    if (distP < 5.2) {
      this.game.player.takeDamage(12);
      this.game.ui.showBlockToast('💥 BOOOM! O Creeper explodiu em você! (-12 HP)');

      // Knockback on player
      const knockDir = this.game.player.position.clone().sub(this.position).setY(0.4).normalize();
      this.game.player.velocity.x += knockDir.x * 12.0;
      this.game.player.velocity.z += knockDir.z * 12.0;
      this.game.player.velocity.y += 6.5;
    }
    this.dispose();
  }

  update(delta, playerPos) {
    if (this.isDead) return;

    const toPlayer = playerPos.clone().sub(this.position);
    const distToPlayer = this.position.distanceTo(playerPos);
    const aggroRange = 40.0; // Broad active detection radius!

    // Sound effects
    this.soundTimer -= delta;
    if (distToPlayer < 20.0 && this.soundTimer <= 0) {
      this.soundTimer = 5.0 + Math.random() * 6.0;
      if (this.type === 'zombie') audio.playZombieGroan();
      else if (this.type === 'skeleton') audio.playSkeletonRattle();
    }

    if (distToPlayer < aggroRange) {
      this.yaw = Math.atan2(toPlayer.x, toPlayer.z);
      const dir = toPlayer.clone().setY(0).normalize();
      this.isWalking = true;

      // Obstacle jump check!
      const nextX = this.position.x + this.velocity.x * delta * 2.4;
      const nextZ = this.position.z + this.velocity.z * delta * 2.4;
      const blkFront = this.game.world.getBlock(Math.floor(nextX), Math.floor(this.position.y), Math.floor(nextZ));
      const blkAbove = this.game.world.getBlock(Math.floor(nextX), Math.floor(this.position.y + 1), Math.floor(nextZ));
      if (blkFront !== BLOCK_AIR && blkFront !== BLOCK_WATER && blkAbove === BLOCK_AIR && this.onGround) {
        this.velocity.y = 6.4;
        this.onGround = false;
      }

      if (this.type === 'creeper') {
        if (distToPlayer < 4.2) {
          // Creeper Fuse sequence
          if (!this.isFusing) {
            this.isFusing = true;
            audio.playCreeperHiss();
          }
          this.fuseTimer -= delta;
          const scale = 1.0 + (1.35 - Math.max(0, this.fuseTimer)) * 0.28;
          this.group.scale.set(scale, scale, scale);

          // White flashing
          if (Math.floor(performance.now() / 90) % 2 === 0) {
            this.creeperMat?.color.setHex(0xffffff);
          } else {
            this.creeperMat?.color.setHex(0x388e3c);
          }
          if (this.fuseTimer <= 0) {
            this.explode();
            return;
          }
          // Slow down while fusing
          this.velocity.x *= 0.3;
          this.velocity.z *= 0.3;
        } else {
          // Reset fuse if player retreats
          if (this.isFusing && distToPlayer > 6.5) {
            this.isFusing = false;
            this.fuseTimer = 1.35;
            this.group.scale.set(1, 1, 1);
            this.creeperMat?.color.setHex(0x388e3c);
          }
          // Chase player rapidly!
          this.velocity.x = dir.x * 3.4;
          this.velocity.z = dir.z * 3.4;
        }
      } else if (this.type === 'zombie') {
        // Zombie chases player
        this.velocity.x = dir.x * 3.2;
        this.velocity.z = dir.z * 3.2;

        if (distToPlayer < 2.4) {
          if (this.attackCooldown <= 0) {
            this.attackCooldown = 1.1;
            this.strikeAnim = 0.35;
            this.game.player.takeDamage(5);
            audio.playBlockBreak('stone');
            audio.playZombieGroan();
            this.game.ui.showBlockToast('🧟 Zumbi te atacou! (-5 HP)');
          }
        }
      } else if (this.type === 'skeleton') {
        // Skeleton Archer AI
        if (distToPlayer > 12.0) {
          // Move closer
          this.velocity.x = dir.x * 2.8;
          this.velocity.z = dir.z * 2.8;
        } else if (distToPlayer < 6.0) {
          // Back away from player!
          this.velocity.x = -dir.x * 2.8;
          this.velocity.z = -dir.z * 2.8;
        } else {
          // Hold tactical distance
          this.velocity.x *= 0.4;
          this.velocity.z *= 0.4;
        }

        // Fire arrow on cooldown
        if (this.attackCooldown <= 0 && distToPlayer <= 28.0) {
          this.attackCooldown = 2.0 + Math.random() * 0.5;
          const arrowStart = this.position.clone().add(new THREE.Vector3(0, 1.2, 0));
          const target = playerPos.clone().add(new THREE.Vector3(0, 0.9, 0));
          audio.playBowShoot();
          this.game.villageManager.spawnArrow(arrowStart, target);
        }
      }
    } else {
      this.isWalking = false;
      this.velocity.x *= 0.8;
      this.velocity.z *= 0.8;
    }

    if (this.attackCooldown > 0) this.attackCooldown -= delta;

    // Arm strike swing animation for Zombie
    if (this.strikeAnim > 0) {
      this.strikeAnim -= delta;
      if (this.armR && this.armL) {
        this.armR.rotation.x = -Math.PI / 3;
        this.armL.rotation.x = -Math.PI / 3;
      }
    } else if (this.type === 'zombie' && this.armR && this.armL) {
      this.armR.rotation.x = -Math.PI / 2;
      this.armL.rotation.x = -Math.PI / 2;
    }

    // Leg walking animation
    if (this.legR && this.legL) {
      if (this.isWalking) {
        const swing = Math.sin(performance.now() * 0.009) * 0.5;
        this.legR.rotation.x = swing;
        this.legL.rotation.x = -swing;
      } else {
        this.legR.rotation.x = 0;
        this.legL.rotation.x = 0;
      }
    }

    // Creeper feet animation
    if (this.f1 && this.f2 && this.f3 && this.f4) {
      if (this.isWalking) {
        const swing = Math.sin(performance.now() * 0.01) * 0.4;
        this.f1.rotation.x = swing;
        this.f2.rotation.x = -swing;
        this.f3.rotation.x = -swing;
        this.f4.rotation.x = swing;
      } else {
        this.f1.rotation.x = 0;
        this.f2.rotation.x = 0;
        this.f3.rotation.x = 0;
        this.f4.rotation.x = 0;
      }
    }

    // Physics
    this.velocity.y -= 22.0 * delta;
    this.position.x += this.velocity.x * delta;
    this.position.z += this.velocity.z * delta;
    this.position.y += this.velocity.y * delta;

    const floorY = Math.floor(this.position.y);
    const blk = this.game.world.getBlock(Math.floor(this.position.x), floorY, Math.floor(this.position.z));
    if (blk !== BLOCK_AIR && blk !== BLOCK_WATER) {
      this.position.y = floorY + 1.0;
      this.velocity.y = 0;
      this.onGround = true;
    } else {
      this.onGround = false;
    }

    this.group.position.copy(this.position);
    this.group.rotation.y = this.yaw;
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}

// -------------------------------------------------------------
// 4. CLASS: VILLAGE MANAGER (Gerenciador da Aldeia)
// -------------------------------------------------------------
export class VillageManager {
  constructor(game) {
    this.game = game;
    this.villagers = [];
    this.golems = [];
    this.hostileMobs = [];
    this.arrows = [];
    this.mobSpawnTimer = 4.0;
  }

  spawnVillageEntities() {
    this.clear();

    // 1. Spawn Specialized Villagers
    const profs = ['farmer', 'blacksmith', 'librarian', 'cleric'];
    for (const p of profs) {
      const def = VILLAGER_PROFESSIONS[p];
      const villager = new Villager(p, def.spawnPos, this.game);
      this.villagers.push(villager);
    }

    // 2. Spawn Village Protector Iron Golem in town square near the well
    const golemSpawn = new THREE.Vector3(-32, 19, 44);
    const golem = new IronGolem(golemSpawn, this.game);
    this.golems.push(golem);

    // 3. Spawn Initial Hostile Mobs around the city & village perimeter to immediately attack!
    this.spawnMob('zombie', new THREE.Vector3(8, 19, 14));
    this.spawnMob('skeleton', new THREE.Vector3(-12, 19, 12));
    this.spawnMob('creeper', new THREE.Vector3(4, 19, -6));
    this.spawnMob('zombie', new THREE.Vector3(-20, 19, 22));
    this.spawnMob('skeleton', new THREE.Vector3(-30, 19, 32));
    this.spawnMob('creeper', new THREE.Vector3(-42, 19, 38));
  }

  spawnMob(type, pos) {
    if (this.hostileMobs.length >= 10) return;
    const mob = new MinecraftMob(type, pos, this.game);
    this.hostileMobs.push(mob);
  }

  spawnArrow(startPos, targetPos) {
    const arrow = new MinecraftArrow(this.game.scene, startPos, targetPos, this.game);
    this.arrows.push(arrow);
  }

  spawnExtraGolem(pos) {
    const golem = new IronGolem(pos, this.game);
    this.golems.push(golem);
    this.game.ui.showBlockToast('🛡️ Golem de Ferro Invocado com Sucesso!');
  }

  getInteractiveEntity(origin, dir, maxDist = 4.2) {
    let closest = null;
    let minDist = maxDist;

    for (const v of this.villagers) {
      const vPos = v.position.clone().add(new THREE.Vector3(0, 1.2, 0));
      const toV = vPos.sub(origin);
      const proj = toV.dot(dir);
      if (proj > 0 && proj < minDist) {
        const perp = toV.sub(dir.clone().multiplyScalar(proj)).length();
        if (perp < 1.1) {
          closest = v;
          minDist = proj;
        }
      }
    }
    return closest;
  }

  getMobAtRaycast(origin, dir, maxDist = 4.5) {
    let closest = null;
    let minDist = maxDist;

    for (const m of this.hostileMobs) {
      if (m.isDead) continue;
      const mPos = m.position.clone().add(new THREE.Vector3(0, 1.0, 0));
      const toM = mPos.sub(origin);
      const proj = toM.dot(dir);
      if (proj > 0 && proj < minDist) {
        const perp = toM.sub(dir.clone().multiplyScalar(proj)).length();
        if (perp < 1.0) {
          closest = m;
          minDist = proj;
        }
      }
    }
    return closest;
  }

  update(delta, playerPos) {
    // Update Villagers
    for (const v of this.villagers) {
      v.update(delta, playerPos);
    }

    // Update Golems (defending against hostiles)
    for (const g of this.golems) {
      g.update(delta, playerPos, this.hostileMobs);
    }

    // Update Hostile Mobs
    for (let i = this.hostileMobs.length - 1; i >= 0; i--) {
      const m = this.hostileMobs[i];
      if (m.isDead) {
        this.hostileMobs.splice(i, 1);
      } else {
        m.update(delta, playerPos);
      }
    }

    // Update Arrows
    for (let i = this.arrows.length - 1; i >= 0; i--) {
      const a = this.arrows[i];
      if (a.isDead) {
        this.arrows.splice(i, 1);
      } else {
        a.update(delta);
      }
    }

    // Periodic mob spawner near player!
    this.mobSpawnTimer -= delta;
    if (this.mobSpawnTimer <= 0) {
      this.mobSpawnTimer = 6.0 + Math.random() * 4.0;
      if (this.hostileMobs.length < 8) {
        const types = ['zombie', 'zombie', 'creeper', 'skeleton'];
        const chosenType = types[Math.floor(Math.random() * types.length)];
        const angle = Math.random() * Math.PI * 2;
        const dist = 18.0 + Math.random() * 14.0;
        const spawnX = Math.round(playerPos.x + Math.cos(angle) * dist);
        const spawnZ = Math.round(playerPos.z + Math.sin(angle) * dist);

        // Find ground height
        let groundY = 19;
        for (let y = 35; y >= 14; y--) {
          const blk = this.game.world.getBlock(spawnX, y, spawnZ);
          if (blk !== BLOCK_AIR && blk !== BLOCK_WATER) {
            groundY = y + 1;
            break;
          }
        }
        this.spawnMob(chosenType, new THREE.Vector3(spawnX, groundY, spawnZ));
      }
    }
  }

  clear() {
    for (const v of this.villagers) v.dispose();
    this.villagers = [];
    for (const g of this.golems) g.dispose();
    this.golems = [];
    for (const m of this.hostileMobs) m.dispose();
    this.hostileMobs = [];
    for (const a of this.arrows) a.dispose();
    this.arrows = [];
  }
}

