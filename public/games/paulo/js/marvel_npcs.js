// js/marvel_npcs.js - Roaming Marvel Heroes & Bustling Citizen Multitude NPCs with AI, Dialogue & Crowd System
import * as THREE from '../libs/three.module.js';
import { VoxelCharacter } from './character_model.js';
import { BLOCK_AIR, BLOCK_WATER } from './textures.js';

export const NPC_VOICELINES = {
  ironman: ['Eu sou o Homem de Ferro!', 'Sexta-Feira, monitore os arredores.', 'Armadura com 100% de energia!'],
  spiderman: ['Com grandes poderes vêm grandes responsabilidades!', 'O amigão da vizinhança chegou!', 'Alguém viu o Duende Verde?'],
  hulk: ['HULK ESMAGA!', 'Hulk o mais forte que existe!', 'GRRRR!'],
  thor: ['Pelo poder de Asgard!', 'Tragam-me o Thanos!', 'O Mjolnir é digno deste mundo.'],
  captain: ['Eu posso fazer isso o dia todo!', 'Vingadores... Avante!', 'Mantenham o foco, soldados!'],
  wolverine: ['Eu sou o melhor no que faço.', 'Sentindo cheiro de perigo...', 'Garras afiadas e prontas.'],
  thanos: ['Eu sou inevitável.', 'O equilíbrio do universo será restaurado.', 'Vocês não podem me deter.'],
  neymar: [
    'O pai tá on! É toiss!',
    'Toca no pai que é gol!',
    'Drible elástico na gaveta!',
    'Paulo, bora bater uma bolinha na praça!',
    'Essa torcida de 12 quintilhões tá demais!'
  ],
  neymar_santos: [
    'Menino da Vila 2011! Olha o moicano loiro!',
    'Bora dar uma carretilha e fazer o Gol Puskás!',
    'Eu vou, mas eu volto! É o Peixão!'
  ],
  neymar_barca: [
    'Trio MSN 2015 em campo! Visca el Barça!',
    'Lembra da falta da Remontada? É caixa!',
    'Campeão da Champions com a camisa 11!'
  ],
  neymar_psg: [
    'Rei de Paris 2018! Camisa 10 no Parque dos Príncipes!',
    'Olha esse corte platinado e o drible elástico!',
    'O pai tá on em Paris, Paulo!'
  ],
  neymar_alhilal: [
    'Al-Hilal 2023! O futebol brasileiro chegou no deserto!',
    'Camisa 10 azul royal pronta pro golaço!',
    'Bora jogar bola no Oásis, Paulo!'
  ],
  neymar_santos25: [
    'O PRÍNCIPE VOLTOU PRA CASA! Santos 2025 #10!',
    'Com a 10 eterna do Rei Pelé na Vila Belmiro!',
    'Paulo, vamos comemorar o retorno com golaço!'
  ],
  paulo: [
    'E aí pessoal! Sou o Paulo, tenho 11 anos e adoro esse mundo!',
    'Olha meus cabelos cacheados no vento! Bora construir!',
    'Cuidado com a dinamite TNT!',
    'Vem comigo explorar as vilas e jogar bola!',
    'Somos mais de 12 quintilhões de pessoas aqui!'
  ],
  sofia: [
    'Oi Paulo! Que dia lindo pra gente explorar!',
    'Você viu as ovelhas e os gatinhos na vila?',
    'Gostei muito dos seus cabelos cacheados!',
    'Vamos construir uma cidade gigante juntos?',
    'Tem tanta gente aqui hoje, que festa!'
  ],
  pedro: [
    'E aí Paulo, beleza meu parceiro?',
    'Bora andar de skate pelas ruas da cidade!',
    'Olha o gol do Neymar lá na praça!',
    'Cuidado com os monstros quando anoitecer!',
    'Essa multidão toda veio torcer pelo Paulo!'
  ],
  lucas: [
    'E aí Paulo! Montei um PC gamer gamer de blocos!',
    'Mais de 12 quintilhões de inscritos no servidor!',
    'Reflexo a mil por hora com os amigos!',
    'Paulo, você é o jogador mais pro de todos!'
  ],
  lara: [
    'Oi Paulo! 💖 Você é o menino mais legal de todos!',
    'Adoro seus cabelos cacheados, Paulo! 💕✨',
    'Vamos passear juntos pelas vilas, Paulo? 🏡💖',
    'Sempre vou te acompanhar nas aventuras! 💗',
    'Você é meu jogador favorito de todos! 💖⭐'
  ],
  gabriel: [
    'Passa a bola, Paulo! É cesta na certa!',
    'Camisa 7 em quadra, jogando com o melhor!',
    'Essa cidade tá lotada de gente animada!',
    'Bora fazer um campeonato de esportes!'
  ],
  julia: [
    'Paulo! Vou pintar um mural gigante dos seus cabelos cacheados!',
    'Olha quantas cores bonitas nessa multidão!',
    'A cidade ficou linda com tanta gente passeando!',
    'Criatividade nota dez para o nosso mundo!'
  ],
  torcedor: [
    'PAULO! PAULO! PAULO! O MELHOR DE TODOS!',
    'SOMOS 12 QUINTILHÕES DE FÃS DO PAULO!',
    'VAI PAULO! VAI NEYMAR! É CAMPEÃO!',
    'OLHA OS CACHOS DO PAULO BRILHANDO!',
    'O MUNDO INTEIRO TÁ TORCENDO POR VOCÊ!'
  ],
  cidadao: [
    'Bom dia, Paulo! Que cidade maravilhosa para viver!',
    'O censo registrou mais de 12 quintilhões de habitantes!',
    'As praças e vilas nunca estiveram tão animadas!',
    'Obrigado por construir um lugar tão seguro e feliz!'
  ]
};

export class MarvelNPC {
  constructor(heroId, spawnPos, world, skinManager) {
    this.heroId = heroId;
    this.world = world;
    this.position = spawnPos.clone();
    this.velocity = new THREE.Vector3();
    this.yaw = Math.random() * Math.PI * 2;

    this.character = new VoxelCharacter(heroId, skinManager);
    this.character.group.position.copy(this.position);
    this.world.scene.add(this.character.group);

    // AI state
    this.moveTimer = 0;
    this.isWalking = false;
    this.walkSpeed = 2.4;
    this.targetDir = new THREE.Vector3();
    this.talkCooldown = 0;
    this.activeDialogue = '';
    this.isCheering = false;
    this.cheerTimer = 0;
    this.isFollowingPlayer = false;
    this.heartHealTimer = 0;

    // Lazy speech bubble sprite (created only when speaking to save GPU/RAM)
    this.speechSprite = null;
    this.bubbleCanvas = null;
    this.bubbleCtx = null;
    this.bubbleTexture = null;

    // Cute floating heart badge above Lara!
    if (this.heroId === 'lara') {
      this.initHeartBadge();
    }
  }

  initHeartBadge() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 48;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(255, 64, 129, 0.88)';
    if (ctx.roundRect) ctx.roundRect(16, 4, 224, 40, 14);
    else ctx.rect(16, 4, 224, 40);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#fff59d';
    ctx.stroke();
    ctx.font = 'bold 17px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText('💖 Lara (Namorada) 💕', 128, 30);

    this.heartTex = new THREE.CanvasTexture(c);
    this.heartTex.minFilter = THREE.LinearFilter;
    const mat = new THREE.SpriteMaterial({ map: this.heartTex, transparent: true, depthTest: true });
    this.heartBadge = new THREE.Sprite(mat);
    this.heartBadge.scale.set(1.65, 0.34, 1);
    this.heartBadge.position.set(0, 2.02, 0);
    this.character.group.add(this.heartBadge);
  }

  initSpeechBubble() {
    if (this.speechSprite) return;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    this.bubbleCanvas = canvas;
    this.bubbleCtx = canvas.getContext('2d');

    this.bubbleTexture = new THREE.CanvasTexture(canvas);
    this.bubbleTexture.minFilter = THREE.LinearFilter;
    const spriteMat = new THREE.SpriteMaterial({
      map: this.bubbleTexture,
      transparent: true,
      depthTest: true
    });

    this.speechSprite = new THREE.Sprite(spriteMat);
    this.speechSprite.scale.set(1.8, 0.45, 1);
    this.speechSprite.position.set(0, 2.3, 0);
    this.speechSprite.visible = false;
    this.character.group.add(this.speechSprite);
  }

  showDialogue(text) {
    if (!this.speechSprite) this.initSpeechBubble();
    this.activeDialogue = text;
    this.bubbleCtx.clearRect(0, 0, 256, 64);

    // Speech bubble box
    this.bubbleCtx.fillStyle = 'rgba(0, 0, 0, 0.88)';
    if (this.bubbleCtx.roundRect) {
      this.bubbleCtx.roundRect(10, 5, 236, 54, 8);
    } else {
      this.bubbleCtx.rect(10, 5, 236, 54);
    }
    this.bubbleCtx.fill();
    this.bubbleCtx.lineWidth = 3;
    this.bubbleCtx.strokeStyle = this.heroId === 'lara' ? '#ff4081' : (this.isCheering ? '#ffd700' : '#00e5ff');
    this.bubbleCtx.stroke();

    // Text
    this.bubbleCtx.font = 'bold 12px sans-serif';
    this.bubbleCtx.fillStyle = '#ffffff';
    this.bubbleCtx.textAlign = 'center';
    this.bubbleCtx.fillText(text, 128, 36);

    this.bubbleTexture.needsUpdate = true;
    this.speechSprite.visible = true;
    this.talkCooldown = 3.5;
  }

  update(delta, playerPos) {
    const distToPlayer = this.position.distanceTo(playerPos);

    // 1. Dialogue when player is near or when cheering
    if (this.isCheering) {
      this.cheerTimer += delta;
      // Cheerful jumping
      if (this.velocity.y === 0 && Math.random() < 0.03) {
        this.velocity.y = 5.2;
      }
      if (distToPlayer < 10.0 && this.talkCooldown <= 0 && Math.random() < 0.05) {
        const lines = NPC_VOICELINES[this.heroId] || ['VIVA O PAULO!'];
        this.showDialogue(lines[Math.floor(Math.random() * lines.length)]);
      }
    } else if (distToPlayer < 4.5 && this.talkCooldown <= 0) {
      const lines = NPC_VOICELINES[this.heroId] || ['Olá!'];
      const randomLine = lines[Math.floor(Math.random() * lines.length)];
      this.showDialogue(randomLine);
    }

    if (this.talkCooldown > 0) {
      this.talkCooldown -= delta;
      if (this.talkCooldown <= 0 && this.speechSprite) {
        this.speechSprite.visible = false;
      }
    }

    // 2. AI Decision making (Lara happily follows Paulo when walking together!)
    if (this.heroId === 'lara' && this.isFollowingPlayer) {
      this.walkSpeed = 4.2;
      const toPlayer = playerPos.clone().sub(this.position);
      this.yaw = Math.atan2(toPlayer.x, toPlayer.z);
      this.isWalking = distToPlayer > 2.6;
      // If Paulo flew or teleported far away, Lara teleports right beside him!
      if (distToPlayer > 26.0) {
        this.position.set(playerPos.x + 2.0, playerPos.y + 0.5, playerPos.z + 2.0);
      }
      // Sweet aura: gently restores +1 heart every 5s when walking beside Paulo!
      if (distToPlayer < 4.5 && window.game?.player) {
        this.heartHealTimer += delta;
        if (this.heartHealTimer >= 5.0) {
          this.heartHealTimer = 0;
          const p = window.game.player;
          if (p.health < p.maxHealth) {
            p.health = Math.min(p.maxHealth, p.health + 1);
            window.game.ui?.updateHealthBar();
          }
        }
      }
    } else {
      this.moveTimer -= delta;
      if (this.moveTimer <= 0) {
        this.moveTimer = 1.5 + Math.random() * 3.5;
        this.isWalking = Math.random() > 0.35;
        if (this.isWalking) {
          this.yaw = Math.random() * Math.PI * 2;
          this.targetDir.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)).normalize();
        }
      }
    }

    // If standing near player (stopped), politely turn face toward player
    if (distToPlayer < 4.0 && !this.isWalking) {
      const toPlayer = playerPos.clone().sub(this.position);
      this.yaw = Math.atan2(toPlayer.x, toPlayer.z);
    }

    // 3. Movement & Voxel Obstacle Navigation
    if (this.isWalking && distToPlayer >= 2.5) {
      this.velocity.x = Math.sin(this.yaw) * this.walkSpeed;
      this.velocity.z = Math.cos(this.yaw) * this.walkSpeed;

      // Obstacle step-up check
      const nextX = this.position.x + this.velocity.x * delta * 2;
      const nextZ = this.position.z + this.velocity.z * delta * 2;
      const blkFront = this.world.getBlock(Math.floor(nextX), Math.floor(this.position.y), Math.floor(nextZ));
      const blkAbove = this.world.getBlock(Math.floor(nextX), Math.floor(this.position.y + 1), Math.floor(nextZ));

      if (blkFront !== BLOCK_AIR && blkAbove === BLOCK_AIR) {
        this.velocity.y = 5.0; // Jump up 1 block
      }
    } else {
      this.velocity.x = 0;
      this.velocity.z = 0;
      if (distToPlayer < 5.0) {
        const toPlayer = playerPos.clone().sub(this.position);
        this.yaw = Math.atan2(toPlayer.x, toPlayer.z);
      }
    }

    // Gravity
    this.velocity.y -= 22.0 * delta;

    this.position.x += this.velocity.x * delta;
    this.position.z += this.velocity.z * delta;
    this.position.y += this.velocity.y * delta;

    // Floor collision
    const floorY = Math.floor(this.position.y);
    const blkBelow = this.world.getBlock(Math.floor(this.position.x), floorY, Math.floor(this.position.z));
    if (blkBelow !== BLOCK_AIR && blkBelow !== BLOCK_WATER) {
      this.position.y = floorY + 1.0;
      this.velocity.y = 0;
    }

    // Always orient face (+Z) strictly along actual movement direction so nobody EVER walks backwards!
    const moveSq = this.velocity.x * this.velocity.x + this.velocity.z * this.velocity.z;
    const isActuallyMoving = moveSq > 0.04;
    if (isActuallyMoving) {
      this.yaw = Math.atan2(this.velocity.x, this.velocity.z);
    }

    // Update 3D Group Transform
    this.character.group.position.copy(this.position);
    this.character.group.rotation.y = this.yaw;

    // Animation
    this.character.updateAnimation(delta, isActuallyMoving, false, false, 0, 0);
  }

  dispose() {
    if (this.bubbleTexture) this.bubbleTexture.dispose();
    if (this.speechSprite && this.speechSprite.material) this.speechSprite.material.dispose();
    if (this.heartTex) this.heartTex.dispose();
    if (this.heartBadge && this.heartBadge.material) this.heartBadge.material.dispose();
    this.world.scene.remove(this.character.group);
  }
}

export class MarvelNPCManager {
  constructor(world, skinManager) {
    this.world = world;
    this.skinManager = skinManager;
    this.npcs = [];

    // The official World Population requested by Paulo (12.334.556.667.788.899.900)
    this.populationCount = 12334556667788899900n;
    this.popTimer = 0;

    // Available citizen pool for variety
    this.citizenPool = [
      'sofia', 'pedro', 'lucas', 'lara', 'gabriel', 'julia',
      'torcedor', 'cidadao', 'neymar', 'spiderman', 'captain'
    ];
  }

  formatPopulation(bigNum) {
    const s = bigNum.toString();
    // Insert dots every 3 digits from the right
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  updatePopulationUI() {
    const el = document.getElementById('pop-counter');
    if (el) {
      el.textContent = this.formatPopulation(this.populationCount);
    }
  }

  spawnInitialNPCs() {
    this.clear();

    // Spawn each friend & hero right in front of THEIR OWN PERSONAL HOUSE!
    const houses = this.world.houses || [];
    for (const h of houses) {
      if (h.ownerId === 'paulo') continue; // Paulo is the player!
      const npc = new MarvelNPC(h.ownerId, h.doorPos.clone(), this.world, this.skinManager);
      npc.homePos = h.doorPos.clone();
      if (h.ownerId === 'torcedor') npc.isCheering = true;
      this.npcs.push(npc);
    }

    // Also spawn 2 welcoming friends near downtown spawn so the city feels alive right away
    const downtownFriends = [
      { id: 'sofia', x: 5, z: 6 },
      { id: 'neymar', x: -6, z: 5 }
    ];
    for (const df of downtownFriends) {
      let spawnY = 20;
      for (let y = 30; y >= 5; y--) {
        const blk = this.world.getBlock(df.x, y, df.z);
        if (blk !== BLOCK_AIR && blk !== BLOCK_WATER) { spawnY = y + 1; break; }
      }
      const npc = new MarvelNPC(df.id, new THREE.Vector3(df.x + 0.5, spawnY, df.z + 0.5), this.world, this.skinManager);
      this.npcs.push(npc);
    }

    this.updatePopulationUI();
  }

  // Summon Lara (Paulo's girlfriend) right beside him to follow on adventures!
  summonLara(playerPos) {
    let lara = this.npcs.find((n) => n.heroId === 'lara');
    const ox = Math.floor(playerPos.x + 2.2);
    const oz = Math.floor(playerPos.z + 2.2);
    let spawnY = Math.floor(playerPos.y);
    for (let y = spawnY + 4; y >= spawnY - 6; y--) {
      const blk = this.world.getBlock(ox, y, oz);
      if (blk !== BLOCK_AIR && blk !== BLOCK_WATER) { spawnY = y + 1; break; }
    }
    const targetPos = new THREE.Vector3(ox + 0.5, spawnY, oz + 0.5);
    if (!lara) {
      lara = new MarvelNPC('lara', targetPos, this.world, this.skinManager);
      this.npcs.push(lara);
    } else {
      lara.position.copy(targetPos);
      lara.character.group.position.copy(targetPos);
    }
    lara.homePos = null; // Walk freely with Paulo!
    lara.isFollowingPlayer = true;
    lara.showDialogue('Oi Paulo! 💖 Vim passear com você!');
    return lara;
  }

  // Summon ALL 6 Iconic Eras of Neymar Jr together for a legendary match!
  spawnAllNeymarEras(playerPos) {
    const eras = ['neymar_santos', 'neymar_barca', 'neymar_psg', 'neymar_alhilal', 'neymar', 'neymar_santos25'];
    for (let i = 0; i < eras.length; i++) {
      const angle = (i / eras.length) * Math.PI * 2;
      const ox = Math.floor(playerPos.x + Math.cos(angle) * 4.2);
      const oz = Math.floor(playerPos.z + Math.sin(angle) * 4.2);
      let spawnY = Math.floor(playerPos.y);
      for (let y = spawnY + 4; y >= spawnY - 6; y--) {
        const blk = this.world.getBlock(ox, y, oz);
        if (blk !== BLOCK_AIR && blk !== BLOCK_WATER) { spawnY = y + 1; break; }
      }
      const npc = new MarvelNPC(eras[i], new THREE.Vector3(ox + 0.5, spawnY, oz + 0.5), this.world, this.skinManager);
      npc.isCheering = true;
      this.npcs.push(npc);
    }
    while (this.npcs.length > 22) {
      const oldest = this.npcs.shift();
      oldest.dispose();
    }
  }

  // Spawn friendly kids and citizens directly around the player
  spawnFriendsNear(playerPos) {
    const friendTypes = ['sofia', 'pedro', 'lucas', 'lara', 'gabriel', 'julia', 'neymar', 'torcedor'];
    for (let i = 0; i < friendTypes.length; i++) {
      const angle = (i / friendTypes.length) * Math.PI * 2;
      const dist = 3.5 + Math.random() * 2.5;
      const ox = Math.floor(playerPos.x + Math.cos(angle) * dist);
      const oz = Math.floor(playerPos.z + Math.sin(angle) * dist);

      let spawnY = Math.floor(playerPos.y);
      for (let y = spawnY + 4; y >= spawnY - 6; y--) {
        const blk = this.world.getBlock(ox, y, oz);
        if (blk !== BLOCK_AIR && blk !== BLOCK_WATER) {
          spawnY = y + 1;
          break;
        }
      }

      const spawnPos = new THREE.Vector3(ox + 0.5, spawnY, oz + 0.5);
      const npc = new MarvelNPC(friendTypes[i], spawnPos, this.world, this.skinManager);
      npc.isCheering = true;
      this.npcs.push(npc);
    }
  }

  // Spawn a festival crowd wave (optimized to prevent lag!)
  spawnCrowdWave(playerPos, count = 10) {
    const safeCount = Math.min(count, 10);
    // Increment population count as thousands join
    this.populationCount += 1000000000n;
    this.updatePopulationUI();

    for (let i = 0; i < safeCount; i++) {
      const heroId = this.citizenPool[Math.floor(Math.random() * this.citizenPool.length)];
      const ring = (i % 2) + 1;
      const ringRadius = ring * 3.8;
      const angle = (i / (safeCount / 2)) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const ox = Math.floor(playerPos.x + Math.cos(angle) * ringRadius);
      const oz = Math.floor(playerPos.z + Math.sin(angle) * ringRadius);

      let spawnY = Math.floor(playerPos.y);
      for (let y = spawnY + 6; y >= spawnY - 8; y--) {
        const blk = this.world.getBlock(ox, y, oz);
        if (blk !== BLOCK_AIR && blk !== BLOCK_WATER) {
          spawnY = y + 1;
          break;
        }
      }

      const spawnPos = new THREE.Vector3(ox + 0.5, spawnY, oz + 0.5);
      const npc = new MarvelNPC(heroId, spawnPos, this.world, this.skinManager);
      npc.isCheering = true;
      npc.velocity.y = 4.0 + Math.random() * 2.0; // Initial cheer jump

      // Cheerful shout
      if (Math.random() < 0.4) {
        const lines = [
          'PAULO! PAULO! PAULO!',
          'O menino dos cachos é fera!',
          '12 Quintilhões no servidor!',
          'É o Paulo! É o melhor!',
          'Bora construir uma metrópole!'
        ];
        npc.showDialogue(lines[Math.floor(Math.random() * lines.length)]);
      }

      this.npcs.push(npc);
    }

    // Limit maximum alive NPCs to 18 for smooth lag-free 60 FPS performance
    while (this.npcs.length > 18) {
      const oldest = this.npcs.shift();
      oldest.dispose();
    }
  }

  update(delta, playerPos) {
    // 1. Ticking population growth every 1.5 seconds
    this.popTimer += delta;
    if (this.popTimer > 1.5) {
      this.popTimer = 0;
      this.populationCount += BigInt(Math.floor(Math.random() * 85000 + 15000));
      this.updatePopulationUI();
    }

    // 2. Update active NPCs (skip heavy physics/AI for distant NPCs > 45m to save CPU!)
    for (let i = this.npcs.length - 1; i >= 0; i--) {
      const npc = this.npcs[i];
      const dist = npc.position.distanceTo(playerPos);
      if (dist > 45.0 && !(npc.heroId === 'lara' && npc.isFollowingPlayer)) {
        continue;
      }
      npc.update(delta, playerPos);

      // 3. Home tether: keep homeowners wandering around their own house & village!
      if (npc.homePos) {
        if (npc.position.distanceTo(npc.homePos) > 10.0) {
          const back = npc.homePos.clone().sub(npc.position);
          npc.yaw = Math.atan2(back.x, back.z);
          npc.isWalking = true;
        }
      } else {
        const dist = npc.position.distanceTo(playerPos);
        if (dist > 65.0) {
          const forwardAngle = Math.random() * Math.PI * 2;
          const newDist = 18.0 + Math.random() * 12.0;
          const nx = Math.floor(playerPos.x + Math.cos(forwardAngle) * newDist);
          const nz = Math.floor(playerPos.z + Math.sin(forwardAngle) * newDist);
          let ny = Math.floor(playerPos.y);
          for (let y = ny + 4; y >= ny - 6; y--) {
            const blk = this.world.getBlock(nx, y, nz);
            if (blk !== BLOCK_AIR && blk !== BLOCK_WATER) {
              ny = y + 1;
              break;
            }
          }
          npc.position.set(nx + 0.5, ny, nz + 0.5);
          npc.character.group.position.copy(npc.position);
        }
      }
    }
  }

  clear() {
    for (const npc of this.npcs) {
      npc.dispose();
    }
    this.npcs = [];
  }
}
