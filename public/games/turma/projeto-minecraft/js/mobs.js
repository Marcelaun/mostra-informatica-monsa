/**
 * Sistema de Mobs (Criaturas e Inimigos) do Minecraft Three.js
 * Modelos 3D autênticos e detalhados de Zumbi, Creeper e Porco
 * Texturas pixel-art 16x16 em todas as faces, barra de vida flutuante,
 * inteligência artificial, física, combate e sons.
 */

class MobManager {
  constructor(scene, world, soundSystem, particleSystem) {
    this.scene = scene;
    this.world = world;
    this.sound = soundSystem;
    this.particles = particleSystem;
    this.mobs = [];
    this.spawnTimer = 0;

    this.textures = this.createMobTextures();
    this.initSpawn();
  }

  // Gera texturas pixeladas 16x16 detalhadas para todas as faces dos mobs
  createMobTextures() {
    const makeTex = (drawFn) => {
      const cv = document.createElement('canvas');
      cv.width = 16;
      cv.height = 16;
      const ctx = cv.getContext('2d');
      drawFn(ctx);
      const tex = new THREE.CanvasTexture(cv);
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.generateMipmaps = false;
      return tex;
    };

    // ==========================================
    // 1. TEXTURAS DO ZUMBI (Zombie)
    // ==========================================

    // Rosto frontal do Zumbi
    const zombieHeadFront = makeTex((ctx) => {
      ctx.fillStyle = '#4c7c34';
      ctx.fillRect(0, 0, 16, 16);
      // Manchas de podridão
      ctx.fillStyle = '#3e662b';
      ctx.fillRect(1, 3, 3, 2);
      ctx.fillRect(8, 2, 4, 2);
      ctx.fillRect(12, 8, 3, 4);
      ctx.fillRect(2, 12, 4, 3);
      // Cabelo desgrenhado no topo
      ctx.fillStyle = '#223617';
      ctx.fillRect(0, 0, 16, 3);
      ctx.fillRect(2, 3, 2, 2);
      ctx.fillRect(7, 3, 3, 1);
      ctx.fillRect(13, 3, 2, 2);
      // Olhos profundos e vazios
      ctx.fillStyle = '#141d11';
      ctx.fillRect(2, 6, 3, 2);
      ctx.fillRect(11, 6, 3, 2);
      ctx.fillStyle = '#090e07';
      ctx.fillRect(3, 6, 1, 2);
      ctx.fillRect(12, 6, 1, 2);
      // Nariz escuro
      ctx.fillStyle = '#273f1d';
      ctx.fillRect(7, 8, 2, 2);
      // Boca necrótica
      ctx.fillStyle = '#1b2a14';
      ctx.fillRect(5, 11, 6, 2);
      ctx.fillRect(7, 13, 2, 1);
    });

    // Topo da cabeça do Zumbi (Cabelo)
    const zombieHeadTop = makeTex((ctx) => {
      ctx.fillStyle = '#223617';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#2d4624';
      for (let x = 0; x < 16; x += 3) {
        for (let y = 0; y < 16; y += 3) {
          ctx.fillRect(x, y, 2, 2);
        }
      }
    });

    // Lateral da cabeça do Zumbi (Orelha e Cabelo)
    const zombieHeadSide = makeTex((ctx) => {
      ctx.fillStyle = '#4c7c34';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#223617';
      ctx.fillRect(0, 0, 16, 4);
      ctx.fillStyle = '#355724';
      ctx.fillRect(6, 7, 3, 3); // Orelha
      ctx.fillRect(10, 11, 3, 3); // Mancha
    });

    // Trás da cabeça do Zumbi (Cabelo comprido)
    const zombieHeadBack = makeTex((ctx) => {
      ctx.fillStyle = '#223617';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#4c7c34';
      ctx.fillRect(4, 12, 8, 4); // Pele exposta na nuca
    });

    // Base da cabeça do Zumbi
    const zombieHeadBottom = makeTex((ctx) => {
      ctx.fillStyle = '#3e662b';
      ctx.fillRect(0, 0, 16, 16);
    });

    // Camisa Ciano Frontal (com gola em V revelando pele verde em decomposição)
    const zombieShirtFront = makeTex((ctx) => {
      ctx.fillStyle = '#1ba3a3';
      ctx.fillRect(0, 0, 16, 16);
      // Sombreamento da camisa
      ctx.fillStyle = '#147b7b';
      ctx.fillRect(0, 4, 16, 2);
      ctx.fillRect(0, 10, 16, 2);
      // Gola aberta em V mostrando pele do peito
      ctx.fillStyle = '#4c7c34';
      ctx.fillRect(6, 0, 4, 2);
      ctx.fillRect(7, 2, 2, 2);
      // Barra inferior rasgada e cinto
      ctx.fillStyle = '#233054';
      ctx.fillRect(0, 14, 16, 2);
    });

    // Camisa Costas
    const zombieShirtBack = makeTex((ctx) => {
      ctx.fillStyle = '#1ba3a3';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#147b7b';
      ctx.fillRect(2, 2, 3, 10);
      ctx.fillRect(11, 2, 3, 10);
      ctx.fillStyle = '#233054';
      ctx.fillRect(0, 14, 16, 2);
    });

    // Camisa Lateral
    const zombieShirtSide = makeTex((ctx) => {
      ctx.fillStyle = '#1ba3a3';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#147b7b';
      ctx.fillRect(0, 0, 4, 16);
      ctx.fillStyle = '#233054';
      ctx.fillRect(0, 14, 16, 2);
    });

    // Braço do Zumbi (manga ciano no topo, pele verde com unhas na ponta)
    const zombieArm = makeTex((ctx) => {
      // Manga da camisa
      ctx.fillStyle = '#1ba3a3';
      ctx.fillRect(0, 0, 16, 5);
      ctx.fillStyle = '#147b7b';
      ctx.fillRect(0, 4, 16, 1);
      // Braço podre
      ctx.fillStyle = '#4c7c34';
      ctx.fillRect(0, 5, 16, 11);
      ctx.fillStyle = '#3e662b';
      ctx.fillRect(4, 7, 4, 3);
      // Dedos e articulações
      ctx.fillStyle = '#263a1f';
      ctx.fillRect(2, 14, 3, 2);
      ctx.fillRect(7, 14, 3, 2);
      ctx.fillRect(12, 14, 3, 2);
    });

    // Pernas do Zumbi (Calça jeans azul escuro e sapatos pretos)
    const zombieLeg = makeTex((ctx) => {
      // Calça Jeans
      ctx.fillStyle = '#2d3e6d';
      ctx.fillRect(0, 0, 16, 12);
      ctx.fillStyle = '#202d50';
      ctx.fillRect(0, 5, 16, 2); // Dobra do joelho
      ctx.fillRect(2, 8, 4, 3);
      // Sapatos
      ctx.fillStyle = '#262626';
      ctx.fillRect(0, 12, 16, 4);
      ctx.fillStyle = '#161616';
      ctx.fillRect(0, 14, 16, 2);
    });

    // ==========================================
    // 2. TEXTURAS DO CREEPER
    // ==========================================

    // Camuflagem rica de musgo do Creeper (5 tons de verde)
    const creeperCamo = makeTex((ctx) => {
      const palette = ['#1e561a', '#2e7d32', '#4caf50', '#81c784', '#163e13'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const cIndex = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
          const idx = Math.floor(Math.abs(cIndex) * palette.length);
          ctx.fillStyle = palette[idx];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    });

    // Rosto icônico triste do Creeper
    const creeperFace = makeTex((ctx) => {
      // Fundo camuflado
      const palette = ['#2e7d32', '#4caf50', '#388e3c', '#66bb6a'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = palette[(x + y * 3) % palette.length];
          ctx.fillRect(x, y, 1, 1);
        }
      }
      // Sombra em volta da boca/olhos para contraste épico
      ctx.fillStyle = '#183815';
      ctx.fillRect(2, 3, 5, 5);
      ctx.fillRect(9, 3, 5, 5);
      ctx.fillRect(5, 6, 6, 9);
      ctx.fillRect(3, 8, 4, 6);
      ctx.fillRect(9, 8, 4, 6);

      // Olhos e boca negros profundos do Creeper
      ctx.fillStyle = '#0d120a';
      ctx.fillRect(3, 4, 3, 3);   // Olho esquerdo
      ctx.fillRect(10, 4, 3, 3);  // Olho direito
      ctx.fillRect(6, 7, 4, 4);   // Nariz central
      ctx.fillRect(4, 9, 2, 4);   // Canto esquerdo da boca
      ctx.fillRect(10, 9, 2, 4);  // Canto direito da boca
      ctx.fillRect(6, 12, 4, 2);  // Base da boca
    });

    // Pernas do Creeper com garras/patas escuras
    const creeperFoot = makeTex((ctx) => {
      const palette = ['#2e7d32', '#4caf50', '#388e3c'];
      for (let y = 0; y < 12; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = palette[(x + y) % palette.length];
          ctx.fillRect(x, y, 1, 1);
        }
      }
      // Garras/patas inferiores escuras
      ctx.fillStyle = '#161e14';
      ctx.fillRect(0, 12, 16, 4);
      ctx.fillStyle = '#283325';
      ctx.fillRect(2, 12, 3, 3);
      ctx.fillRect(7, 12, 3, 3);
      ctx.fillRect(12, 12, 3, 3);
    });

    // ==========================================
    // 3. TEXTURAS DO PORCO (Pig)
    // ==========================================

    // Rosto frontal do Porco (olhos expressivos e bochechas)
    const pigFace = makeTex((ctx) => {
      ctx.fillStyle = '#f8bbd0';
      ctx.fillRect(0, 0, 16, 16);
      // Manchas suaves
      ctx.fillStyle = '#f48fb1';
      ctx.fillRect(3, 2, 4, 2);
      ctx.fillRect(9, 2, 4, 2);
      // Olhos bem espaçados nos cantos
      // Olho esquerdo
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(1, 6, 3, 2);
      ctx.fillStyle = '#211216';
      ctx.fillRect(2, 6, 2, 2);
      // Olho direito
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(12, 6, 3, 2);
      ctx.fillStyle = '#211216';
      ctx.fillRect(12, 6, 2, 2);
      // Bochechas rosadas
      ctx.fillStyle = '#ec407a';
      ctx.fillRect(1, 9, 3, 2);
      ctx.fillRect(12, 9, 3, 2);
    });

    // Focinho do Porco (3D com duas narinas escuras)
    const pigSnout = makeTex((ctx) => {
      ctx.fillStyle = '#f06292';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#e91e63';
      ctx.fillRect(1, 1, 14, 14);
      // Narinas
      ctx.fillStyle = '#5c061d';
      ctx.fillRect(4, 5, 2, 4);
      ctx.fillRect(10, 5, 2, 4);
    });

    // Lado da cabeça do Porco (com orelhinhas fofas)
    const pigHeadSide = makeTex((ctx) => {
      ctx.fillStyle = '#f8bbd0';
      ctx.fillRect(0, 0, 16, 16);
      // Orelha rosada dobrada
      ctx.fillStyle = '#ec407a';
      ctx.fillRect(4, 3, 6, 5);
      ctx.fillStyle = '#d81b60';
      ctx.fillRect(5, 5, 4, 3);
    });

    // Topo da cabeça do Porco
    const pigHeadTop = makeTex((ctx) => {
      ctx.fillStyle = '#f8bbd0';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#f48fb1';
      ctx.fillRect(2, 2, 4, 4);
      ctx.fillRect(10, 8, 4, 4);
    });

    // Corpo do Porco (Topo)
    const pigBodyTop = makeTex((ctx) => {
      ctx.fillStyle = '#f8bbd0';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#f48fb1';
      ctx.fillRect(3, 4, 4, 3);
      ctx.fillRect(10, 9, 3, 4);
    });

    // Trás do Porco (com rabinho enrolado bonitinho)
    const pigBodyBack = makeTex((ctx) => {
      ctx.fillStyle = '#f8bbd0';
      ctx.fillRect(0, 0, 16, 16);
      // Rabo de porco em espiral
      ctx.fillStyle = '#d81b60';
      ctx.fillRect(7, 7, 3, 2);
      ctx.fillRect(9, 9, 2, 2);
      ctx.fillRect(7, 10, 2, 2);
      ctx.fillRect(6, 8, 2, 2);
    });

    // Lado do Porco
    const pigBodySide = makeTex((ctx) => {
      ctx.fillStyle = '#f8bbd0';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#f48fb1';
      ctx.fillRect(0, 12, 16, 4); // Sombra da barriga
    });

    // Pernas do Porco (pele rosa com cascos pretos/marrons)
    const pigLeg = makeTex((ctx) => {
      ctx.fillStyle = '#f8bbd0';
      ctx.fillRect(0, 0, 16, 12);
      // Cascos inferiores
      ctx.fillStyle = '#4e342e';
      ctx.fillRect(0, 12, 16, 4);
      ctx.fillStyle = '#2b1b17';
      ctx.fillRect(2, 13, 4, 3);
      ctx.fillRect(10, 13, 4, 3);
    });

    return {
      // Zombie
      zombieHeadFront,
      zombieHeadTop,
      zombieHeadSide,
      zombieHeadBack,
      zombieHeadBottom,
      zombieShirtFront,
      zombieShirtBack,
      zombieShirtSide,
      zombieArm,
      zombieLeg,
      // Creeper
      creeperCamo,
      creeperFace,
      creeperFoot,
      // Pig
      pigFace,
      pigSnout,
      pigHeadSide,
      pigHeadTop,
      pigBodyTop,
      pigBodyBack,
      pigBodySide,
      pigLeg
    };
  }

  // Gera população inicial de Mobs
  initSpawn() {
    // 3 Porcos amigáveis
    this.spawnMob('pig', -7, 7);
    this.spawnMob('pig', 9, -6);
    this.spawnMob('pig', -12, -9);

    // 3 Zumbis
    this.spawnMob('zombie', 11, 13);
    this.spawnMob('zombie', -13, 11);
    this.spawnMob('zombie', 14, -11);

    // 2 Creepers
    this.spawnMob('creeper', -15, -13);
    this.spawnMob('creeper', 16, 9);
  }

  // Encontra a altura correta do terreno para spawnar
  getSurfaceY(x, z) {
    for (let y = this.world.CHUNK_HEIGHT - 1; y >= 1; y--) {
      const b = this.world.getBlock(Math.floor(x), y, Math.floor(z));
      if (b !== BLOCKS.AIR && b !== BLOCKS.WATER) {
        return y + 1;
      }
    }
    return 20;
  }

  spawnMob(type, x, z) {
    const y = this.getSurfaceY(x, z);
    const mob = new Mob(type, x, y, z, this.textures, this.world, this.sound, this.particles, this.scene);
    this.mobs.push(mob);
    return mob;
  }

  // Verifica se o jogador acertou algum mob com o ataque (Left Click / M1)
  // Utiliza Raycasting Box3 expandido e cone frontal de proximidade para combate preciso e fluido
  checkAttack(rayOrigin, rayDir, damage = 5, isCrit = false, maxDist = 4.2) {
    const ray = new THREE.Ray(rayOrigin, rayDir.clone().normalize());
    let bestMob = null;
    let bestDist = Infinity;

    for (let i = 0; i < this.mobs.length; i++) {
      const mob = this.mobs[i];
      if (mob.isDead) continue;

      const mobCenter = new THREE.Vector3(
        mob.position.x,
        mob.position.y + mob.height * 0.5,
        mob.position.z
      );
      const dist = rayOrigin.distanceTo(mobCenter);
      if (dist > maxDist) continue;

      // Caixa de colisão generosa (Hitbox estilo Minecraft com 0.35m de tolerância)
      const pad = 0.35;
      const box = new THREE.Box3(
        new THREE.Vector3(
          mob.position.x - mob.width / 2 - pad,
          mob.position.y - 0.1,
          mob.position.z - mob.width / 2 - pad
        ),
        new THREE.Vector3(
          mob.position.x + mob.width / 2 + pad,
          mob.position.y + mob.height + pad,
          mob.position.z + mob.width / 2 + pad
        )
      );

      const hit = ray.intersectBox(box, new THREE.Vector3());

      // Teste de cone frontal para combate próximo (se estiver a menos de 3.4m na frente)
      let coneHit = false;
      if (dist < 3.4) {
        const toMob = mobCenter.clone().sub(rayOrigin).normalize();
        const dot = rayDir.dot(toMob);
        if (dot > 0.65) {
          coneHit = true;
        }
      }

      if ((hit || coneHit) && dist < bestDist) {
        bestDist = dist;
        bestMob = mob;
      }
    }

    if (bestMob) {
      bestMob.takeDamage(damage, rayDir, isCrit);
      return true;
    }

    return false;
  }

  update(delta, player) {
    for (let i = this.mobs.length - 1; i >= 0; i--) {
      const mob = this.mobs[i];
      if (mob.isDead) {
        this.scene.remove(mob.mesh);
        this.mobs.splice(i, 1);
        continue;
      }
      mob.update(delta, player);
    }

    // Respawn automático para manter o mundo povoado com mobs ativos
    if (this.mobs.length < 6) {
      this.spawnTimer += delta;
      if (this.spawnTimer >= 8.0) {
        this.spawnTimer = 0;
        const types = ['zombie', 'creeper', 'pig'];
        const chosen = types[Math.floor(Math.random() * types.length)];
        const angle = Math.random() * Math.PI * 2;
        const dist = 16 + Math.random() * 12;
        const sx = player.position.x + Math.sin(angle) * dist;
        const sz = player.position.z + Math.cos(angle) * dist;
        this.spawnMob(chosen, sx, sz);
      }
    }
  }
}

class Mob {
  constructor(type, x, y, z, textures, world, sound, particles, scene) {
    this.type = type;
    this.world = world;
    this.sound = sound;
    this.particles = particles;
    this.scene = scene;

    this.position = new THREE.Vector3(x, y, z);
    this.velocity = new THREE.Vector3(0, 0, 0);
    this.yaw = Math.random() * Math.PI * 2;
    this.walkCycle = 0;
    this.isDead = false;

    // Vida e características por tipo
    if (type === 'zombie') {
      this.health = 20;
      this.maxHealth = 20;
      this.speed = 2.1;
      this.damage = 3;
      this.attackCooldown = 0;
      this.groanCooldown = 4 + Math.random() * 8;
    } else if (type === 'creeper') {
      this.health = 16;
      this.maxHealth = 16;
      this.speed = 2.4;
      this.fuseTime = 0;
      this.isFusing = false;
    } else { // 'pig'
      this.health = 10;
      this.maxHealth = 10;
      this.speed = 1.6;
      this.panicTime = 0;
      this.oinkCooldown = 5 + Math.random() * 10;
    }

    this.wanderTimer = 0;
    this.wanderDir = new THREE.Vector3(0, 0, 0);

    // Cria a malha 3D estilizada e autêntica
    this.mesh = this.buildMesh(textures);
    this.mesh.position.copy(this.position);
    this.scene.add(this.mesh);

    // Cria barra de vida flutuante sobre o mob
    this.createHealthBar();

    // Efeito de piscar em vermelho ao levar golpe
    this.hitFlashTimer = 0;
  }

  buildMesh(textures) {
    const root = new THREE.Group();

    if (this.type === 'zombie') {
      // 1. Cabeça do Zumbi (Texturas 16x16 em todas as 6 faces)
      // Ordem Three.js: [+X direita, -X esquerda, +Y topo, -Y base, +Z frontal, -Z traseira]
      const headMat = [
        new THREE.MeshLambertMaterial({ map: textures.zombieHeadSide }),
        new THREE.MeshLambertMaterial({ map: textures.zombieHeadSide }),
        new THREE.MeshLambertMaterial({ map: textures.zombieHeadTop }),
        new THREE.MeshLambertMaterial({ map: textures.zombieHeadBottom }),
        new THREE.MeshLambertMaterial({ map: textures.zombieHeadFront }),
        new THREE.MeshLambertMaterial({ map: textures.zombieHeadBack })
      ];
      this.headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), headMat);
      this.headMesh.position.set(0, 1.55, 0);
      root.add(this.headMesh);

      // 2. Tronco (Camisa ciano rasgada com peito e cinto)
      const bodyMat = [
        new THREE.MeshLambertMaterial({ map: textures.zombieShirtSide }),
        new THREE.MeshLambertMaterial({ map: textures.zombieShirtSide }),
        new THREE.MeshLambertMaterial({ map: textures.zombieShirtSide }),
        new THREE.MeshLambertMaterial({ map: textures.zombieShirtSide }),
        new THREE.MeshLambertMaterial({ map: textures.zombieShirtFront }),
        new THREE.MeshLambertMaterial({ map: textures.zombieShirtBack })
      ];
      this.bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.25), bodyMat);
      this.bodyMesh.position.set(0, 0.95, 0);
      root.add(this.bodyMesh);

      // 3. Braços esticados para frente (pose clássica do Zumbi do Minecraft)
      const armMat = new THREE.MeshLambertMaterial({ map: textures.zombieArm });
      this.leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.7, 0.2), armMat);
      this.leftArm.position.set(-0.35, 0.95, 0.25);
      this.leftArm.rotation.x = -Math.PI / 2;
      root.add(this.leftArm);

      this.rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.7, 0.2), armMat);
      this.rightArm.position.set(0.35, 0.95, 0.25);
      this.rightArm.rotation.x = -Math.PI / 2;
      root.add(this.rightArm);

      // 4. Pernas com calça jeans e sapatos
      const legMat = new THREE.MeshLambertMaterial({ map: textures.zombieLeg });
      this.leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.65, 0.22), legMat);
      this.leftLeg.position.set(-0.13, 0.32, 0);
      root.add(this.leftLeg);

      this.rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.65, 0.22), legMat);
      this.rightLeg.position.set(0.13, 0.32, 0);
      root.add(this.rightLeg);

      this.height = 1.8;
      this.width = 0.6;
    } else if (this.type === 'creeper') {
      // 1. Cabeça do Creeper (Rosto icônico frontal + camuflagem de musgo nas demais faces)
      const headMat = [
        new THREE.MeshLambertMaterial({ map: textures.creeperCamo }),
        new THREE.MeshLambertMaterial({ map: textures.creeperCamo }),
        new THREE.MeshLambertMaterial({ map: textures.creeperCamo }),
        new THREE.MeshLambertMaterial({ map: textures.creeperCamo }),
        new THREE.MeshLambertMaterial({ map: textures.creeperFace }),
        new THREE.MeshLambertMaterial({ map: textures.creeperCamo })
      ];
      this.headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), headMat);
      this.headMesh.position.set(0, 1.35, 0);
      root.add(this.headMesh);

      // 2. Corpo do Creeper com textura completa de camuflagem
      const bodyMat = new THREE.MeshLambertMaterial({ map: textures.creeperCamo });
      this.bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.65, 0.25), bodyMat);
      this.bodyMesh.position.set(0, 0.8, 0);
      root.add(this.bodyMesh);

      // 3. Quatro pernas curtas com patas e garras escuras
      const legMat = new THREE.MeshLambertMaterial({ map: textures.creeperFoot });
      this.legs = [];
      const offsets = [
        [-0.14, 0.18, 0.14],
        [0.14, 0.18, 0.14],
        [-0.14, 0.18, -0.14],
        [0.14, 0.18, -0.14]
      ];
      offsets.forEach(([ox, oy, oz]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.36, 0.18), legMat);
        leg.position.set(ox, oy, oz);
        root.add(leg);
        this.legs.push(leg);
      });

      this.height = 1.6;
      this.width = 0.55;
    } else { // 'pig'
      // 1. Cabeça do Porco (olhos expressivos e bochechas)
      const headMat = [
        new THREE.MeshLambertMaterial({ map: textures.pigHeadSide }),
        new THREE.MeshLambertMaterial({ map: textures.pigHeadSide }),
        new THREE.MeshLambertMaterial({ map: textures.pigHeadTop }),
        new THREE.MeshLambertMaterial({ map: textures.pigHeadTop }),
        new THREE.MeshLambertMaterial({ map: textures.pigFace }),
        new THREE.MeshLambertMaterial({ map: textures.pigHeadTop })
      ];
      this.headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.5), headMat);
      this.headMesh.position.set(0, 0.65, 0.45);
      root.add(this.headMesh);

      // 2. Focinho saliente 3D com narinas
      const snoutMat = [
        new THREE.MeshLambertMaterial({ map: textures.pigHeadSide }),
        new THREE.MeshLambertMaterial({ map: textures.pigHeadSide }),
        new THREE.MeshLambertMaterial({ map: textures.pigHeadTop }),
        new THREE.MeshLambertMaterial({ map: textures.pigHeadTop }),
        new THREE.MeshLambertMaterial({ map: textures.pigSnout }),
        new THREE.MeshLambertMaterial({ map: textures.pigHeadTop })
      ];
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.1), snoutMat);
      snout.position.set(0, 0.56, 0.72);
      root.add(snout);

      // 3. Corpo comprido com rabo enrolado atrás
      const bodyMat = [
        new THREE.MeshLambertMaterial({ map: textures.pigBodySide }),
        new THREE.MeshLambertMaterial({ map: textures.pigBodySide }),
        new THREE.MeshLambertMaterial({ map: textures.pigBodyTop }),
        new THREE.MeshLambertMaterial({ map: textures.pigBodyTop }),
        new THREE.MeshLambertMaterial({ map: textures.pigBodyTop }),
        new THREE.MeshLambertMaterial({ map: textures.pigBodyBack })
      ];
      this.bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.8), bodyMat);
      this.bodyMesh.position.set(0, 0.55, 0);
      root.add(this.bodyMesh);

      // 4. Quatro pernas com cascos escuros
      const legMat = new THREE.MeshLambertMaterial({ map: textures.pigLeg });
      this.legs = [];
      const offsets = [
        [-0.18, 0.15, 0.25],
        [0.18, 0.15, 0.25],
        [-0.18, 0.15, -0.25],
        [0.18, 0.15, -0.25]
      ];
      offsets.forEach(([ox, oy, oz]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.3, 0.18), legMat);
        leg.position.set(ox, oy, oz);
        root.add(leg);
        this.legs.push(leg);
      });

      this.height = 0.9;
      this.width = 0.6;
    }

    return root;
  }

  // Cria a barra de vida flutuante estilizada (Billboard Sprite)
  createHealthBar() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 12;
    this.hpCanvas = canvas;
    this.hpCtx = canvas.getContext('2d');

    this.hpTexture = new THREE.CanvasTexture(canvas);
    this.hpTexture.magFilter = THREE.NearestFilter;
    this.hpTexture.minFilter = THREE.NearestFilter;

    const spriteMat = new THREE.SpriteMaterial({
      map: this.hpTexture,
      transparent: true,
      depthTest: false
    });
    this.hpSprite = new THREE.Sprite(spriteMat);
    this.hpSprite.scale.set(0.95, 0.2, 1.0);
    this.hpSprite.position.set(0, this.height + 0.35, 0);
    this.hpSprite.visible = false; // Exibe quando o mob recebe dano
    this.mesh.add(this.hpSprite);
    this.renderHealthBar();
  }

  renderHealthBar() {
    if (!this.hpCtx) return;
    const ctx = this.hpCtx;
    ctx.clearRect(0, 0, 64, 12);

    // Contorno escuro da barra
    ctx.fillStyle = 'rgba(15, 15, 15, 0.85)';
    ctx.fillRect(0, 0, 64, 12);

    // Fundo vermelho (dano recebido)
    ctx.fillStyle = '#b71c1c';
    ctx.fillRect(2, 2, 60, 8);

    // Vida restante (Verde/Amarelo)
    const pct = Math.max(0, Math.min(1, this.health / this.maxHealth));
    const barWidth = Math.round(60 * pct);
    if (barWidth > 0) {
      ctx.fillStyle = pct > 0.4 ? '#43a047' : '#fbc02d';
      ctx.fillRect(2, 2, barWidth, 8);
    }

    this.hpTexture.needsUpdate = true;
  }

  getAABB() {
    const hw = this.width / 2;
    return {
      minX: this.position.x - hw,
      maxX: this.position.x + hw,
      minY: this.position.y,
      maxY: this.position.y + this.height,
      minZ: this.position.z - hw,
      maxZ: this.position.z + hw
    };
  }

  takeDamage(amount, hitDir, isCrit = false) {
    this.health = Math.max(0, this.health - amount);
    this.sound.playMobHit();

    // Faíscas de impacto
    if (this.particles && this.particles.createHitSparkParticles) {
      this.particles.createHitSparkParticles(
        this.position.x,
        this.position.y + this.height * 0.5,
        this.position.z,
        8
      );
    }

    // Se for golpe crítico, som de crit e partículas estelares
    if (isCrit) {
      if (this.sound && this.sound.playCrit) {
        this.sound.playCrit();
      }
      if (this.particles && this.particles.createCritParticles) {
        this.particles.createCritParticles(
          this.position.x,
          this.position.y + this.height * 0.6,
          this.position.z,
          20
        );
      }
    }

    // Impulso de Knockback proporcional
    if (hitDir) {
      const kb = isCrit ? 5.5 : 4.2;
      this.velocity.x += hitDir.x * kb;
      this.velocity.z += hitDir.z * kb;
      this.velocity.y += 3.2;
    }

    // Piscar em vermelho no impacto
    this.flashRed();

    // Atualiza e exibe a barra de vida flutuante
    if (this.hpSprite) {
      this.hpSprite.visible = true;
      this.renderHealthBar();
    }

    // Se for porco, entra em pânico e foge correndo!
    if (this.type === 'pig') {
      this.panicTime = 4.0;
      this.sound.playPigOink();
    }

    if (this.health <= 0) {
      this.die();
    }
  }

  flashRed() {
    this.hitFlashTimer = 0.22;
    this.mesh.traverse((child) => {
      if (child.isMesh && child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((mat) => {
          if (!mat._origColor) mat._origColor = mat.color.clone();
          mat.color.setRGB(1.0, 0.35, 0.35);
          if (mat.emissive) mat.emissive.setHex(0x661111);
        });
      }
    });
  }

  restoreColor() {
    this.mesh.traverse((child) => {
      if (child.isMesh && child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((mat) => {
          if (mat._origColor) mat.color.copy(mat._origColor);
          if (mat.emissive) mat.emissive.setHex(0x000000);
        });
      }
    });
  }

  die() {
    this.isDead = true;
    const color = this.type === 'zombie' ? 0x4c7c34 : this.type === 'creeper' ? 0x4daa31 : 0xf0a1a8;
    this.particles.createBlockDebris(this.position.x, this.position.y + 0.5, this.position.z, color, 24);

    if (window.showToast) {
      const mobName = this.type === 'zombie' ? '⚔️ Zumbi derrotado!' : this.type === 'creeper' ? '💥 Creeper derrotado!' : '🥩 Porco abatido!';
      window.showToast(mobName);
    }
  }

  update(delta, player) {
    if (this.isDead) return;

    // Atualiza efeito de piscar no golpe
    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer -= delta;
      if (this.hitFlashTimer <= 0) {
        this.restoreColor();
      }
    }

    const distToPlayer = this.position.distanceTo(player.position);
    let moveDir = new THREE.Vector3(0, 0, 0);

    // --- INTELIGÊNCIA ARTIFICIAL (AI) ---

    if (this.type === 'zombie') {
      this.attackCooldown -= delta;
      this.groanCooldown -= delta;

      if (this.groanCooldown <= 0) {
        if (distToPlayer < 20) this.sound.playZombieGroan();
        this.groanCooldown = 7 + Math.random() * 10;
      }

      // Persegue o jogador se estiver perto
      if (distToPlayer < 16.0 && !player.isDead) {
        moveDir.subVectors(player.position, this.position);
        moveDir.y = 0;
        moveDir.normalize();

        // Ataca jogador em contato
        if (distToPlayer < 1.4 && this.attackCooldown <= 0) {
          player.takeDamage(this.damage, 'zombie');
          this.attackCooldown = 1.2;
        }
      } else {
        moveDir = this.handleWander(delta);
      }
    } else if (this.type === 'creeper') {
      if (distToPlayer < 14.0 && !player.isDead) {
        moveDir.subVectors(player.position, this.position);
        moveDir.y = 0;
        moveDir.normalize();

        // Quando muito perto, para e começa a explodir
        if (distToPlayer < 2.8) {
          moveDir.set(0, 0, 0);
          if (!this.isFusing) {
            this.isFusing = true;
            this.sound.playFuse();
          }
          this.fuseTime += delta;

          // Incha e pisca em branco
          const swell = 1.0 + (this.fuseTime / 1.4) * 0.35;
          this.mesh.scale.set(swell, swell, swell);

          if (this.fuseTime >= 1.4) {
            this.explodeCreeper(player);
            return;
          }
        } else {
          // Se o jogador correr, desativa o pavio
          if (this.isFusing && distToPlayer > 4.5) {
            this.isFusing = false;
            this.fuseTime = 0;
            this.mesh.scale.set(1, 1, 1);
          }
        }
      } else {
        moveDir = this.handleWander(delta);
      }
    } else { // 'pig'
      this.oinkCooldown -= delta;
      if (this.oinkCooldown <= 0) {
        if (distToPlayer < 15) this.sound.playPigOink();
        this.oinkCooldown = 8 + Math.random() * 12;
      }

      if (this.panicTime > 0) {
        this.panicTime -= delta;
        // Corre na direção oposta ao jogador em pânico
        moveDir.subVectors(this.position, player.position);
        moveDir.y = 0;
        moveDir.normalize();
      } else {
        moveDir = this.handleWander(delta);
      }
    }

    // --- FÍSICA E MOVIMENTO ---
    const currentSpeed = (this.panicTime > 0) ? this.speed * 2.2 : this.speed;
    this.velocity.x = moveDir.x * currentSpeed;
    this.velocity.z = moveDir.z * currentSpeed;

    // Gravidade
    this.velocity.y -= 24.0 * delta;
    this.velocity.y = Math.max(this.velocity.y, -30);

    // Auto-jump ao encontrar bloco de 1 de altura
    if (moveDir.lengthSq() > 0) {
      const frontX = Math.floor(this.position.x + moveDir.x * 0.5);
      const frontY = Math.floor(this.position.y);
      const frontZ = Math.floor(this.position.z + moveDir.z * 0.5);
      const blockInFront = this.world.getBlock(frontX, frontY, frontZ);
      const blockAbove = this.world.getBlock(frontX, frontY + 1, frontZ);
      const def = this.world.blockManager.getDefinition(blockInFront);

      if (def && def.solid && blockAbove === BLOCKS.AIR && this.onGround) {
        this.velocity.y = 7.5; // Pula o degrau
      }
    }

    this.moveWithCollision(delta);

    // Rotação suave olhando na direção do movimento
    if (moveDir.lengthSq() > 0.01) {
      const targetYaw = Math.atan2(moveDir.x, moveDir.z);
      this.yaw = targetYaw;
      this.mesh.rotation.y = this.yaw;

      // Animação de caminhada das pernas
      this.walkCycle += delta * 9;
      const legAngle = Math.sin(this.walkCycle) * 0.5;

      if (this.type === 'zombie') {
        this.leftLeg.rotation.x = legAngle;
        this.rightLeg.rotation.x = -legAngle;
      } else if (this.legs) {
        this.legs[0].rotation.x = legAngle;
        this.legs[1].rotation.x = -legAngle;
        this.legs[2].rotation.x = -legAngle;
        this.legs[3].rotation.x = legAngle;
      }
    }

    this.mesh.position.copy(this.position);
  }

  handleWander(delta) {
    this.wanderTimer -= delta;
    if (this.wanderTimer <= 0) {
      if (Math.random() < 0.6) {
        const angle = Math.random() * Math.PI * 2;
        this.wanderDir.set(Math.sin(angle), 0, Math.cos(angle));
      } else {
        this.wanderDir.set(0, 0, 0); // Fica parado olhando
      }
      this.wanderTimer = 2.0 + Math.random() * 3.5;
    }
    return this.wanderDir;
  }

  explodeCreeper(player) {
    this.isDead = true;
    this.sound.playExplosion();
    this.particles.createExplosion(this.position.x, this.position.y + 0.8, this.position.z, 70);

    // Dano de explosão no jogador
    const dist = this.position.distanceTo(player.position);
    if (dist < 6.0) {
      const dmg = Math.floor((6.0 - dist) * 2.8);
      player.takeDamage(dmg, 'creeper');
    }

    // Cratera na vizinhança da explosão
    const r = 2;
    const cx = Math.floor(this.position.x);
    const cy = Math.floor(this.position.y);
    const cz = Math.floor(this.position.z);

    for (let x = -r; x <= r; x++) {
      for (let y = -r; y <= r; y++) {
        for (let z = -r; z <= r; z++) {
          if (x * x + y * y + z * z <= r * r) {
            const b = this.world.getBlock(cx + x, cy + y, cz + z);
            if (b !== BLOCKS.BEDROCK && b !== BLOCKS.AIR) {
              this.world.setBlock(cx + x, cy + y, cz + z, BLOCKS.AIR);
            }
          }
        }
      }
    }
  }

  moveWithCollision(delta) {
    const hw = this.width / 2;

    // --- Movimento no Eixo X ---
    this.position.x += this.velocity.x * delta;
    let aabb = this.getAABB();

    this.checkBlocksInAABB(aabb, (bx, by, bz) => {
      const bId = this.world.getBlock(bx, by, bz);
      const def = this.world.blockManager.getDefinition(bId);
      if (def && def.solid) {
        if (this.velocity.x > 0) {
          this.position.x = bx - hw - 0.001;
        } else if (this.velocity.x < 0) {
          this.position.x = bx + 1 + hw + 0.001;
        }
        this.velocity.x = 0;
      }
    });

    // --- Movimento no Eixo Z ---
    this.position.z += this.velocity.z * delta;
    aabb = this.getAABB();

    this.checkBlocksInAABB(aabb, (bx, by, bz) => {
      const bId = this.world.getBlock(bx, by, bz);
      const def = this.world.blockManager.getDefinition(bId);
      if (def && def.solid) {
        if (this.velocity.z > 0) {
          this.position.z = bz - hw - 0.001;
        } else if (this.velocity.z < 0) {
          this.position.z = bz + 1 + hw + 0.001;
        }
        this.velocity.z = 0;
      }
    });

    // --- Movimento no Eixo Y (Gravidade / Queda) ---
    this.position.y += this.velocity.y * delta;
    aabb = this.getAABB();
    this.onGround = false;

    this.checkBlocksInAABB(aabb, (bx, by, bz) => {
      const bId = this.world.getBlock(bx, by, bz);
      const def = this.world.blockManager.getDefinition(bId);
      if (def && def.solid) {
        if (this.velocity.y > 0) {
          this.position.y = by - this.height - 0.001;
          this.velocity.y = 0;
        } else if (this.velocity.y < 0) {
          this.position.y = by + 1;
          this.velocity.y = 0;
          this.onGround = true;
        }
      }
    });
  }

  checkBlocksInAABB(aabb, callback) {
    const minX = Math.floor(aabb.minX);
    const maxX = Math.floor(aabb.maxX);
    const minY = Math.floor(aabb.minY);
    const maxY = Math.floor(aabb.maxY);
    const minZ = Math.floor(aabb.minZ);
    const maxZ = Math.floor(aabb.maxZ);

    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        for (let z = minZ; z <= maxZ; z++) {
          callback(x, y, z);
        }
      }
    }
  }
}

window.MobManager = MobManager;
