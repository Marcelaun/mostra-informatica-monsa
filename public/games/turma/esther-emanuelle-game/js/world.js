/**
 * BlockParkour 3D - Construtor de Mundo, Objetos Interativos e Efeitos
 * Plataformas móveis, blocos quebradiços, checkpoints, estrelas e partículas.
 */

import * as THREE from 'three';
import { getBlockMaterial } from './blocks.js';
import { BoxCollider } from './physics.js';
import { sound } from './audio.js';

export class WorldManager {
  constructor(scene, physicsEngine) {
    this.scene = scene;
    this.physics = physicsEngine;

    // Listas de entidades ativas
    this.worldObjects = [];
    this.movingPlatforms = [];
    this.crumblingBlocks = [];
    this.checkpoints = [];
    this.collectibles = [];
    this.goalObject = null;

    // Sistema de partículas
    this.particles = [];
    this.clouds = [];

    // Materiais compartilhados
    this.boxGeometryCache = new Map();

    this.createSkyAndClouds();
  }

  getBoxGeometry(w, h, d) {
    const key = `${w.toFixed(2)}_${h.toFixed(2)}_${d.toFixed(2)}`;
    if (!this.boxGeometryCache.has(key)) {
      this.boxGeometryCache.set(key, new THREE.BoxGeometry(w, h, d));
    }
    return this.boxGeometryCache.get(key);
  }

  createSkyAndClouds() {
    // Nuvens estilizadas em blocos voxel flutuando no horizonte
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.9,
      transparent: true,
      opacity: 0.85
    });

    const cloudCount = 18;
    for (let i = 0; i < cloudCount; i++) {
      const cloudGroup = new THREE.Group();
      const numBlocks = 4 + Math.floor(Math.random() * 5);

      for (let b = 0; b < numBlocks; b++) {
        const bw = 4 + Math.random() * 6;
        const bh = 1.5 + Math.random() * 1.5;
        const bd = 3 + Math.random() * 5;
        const bGeo = new THREE.BoxGeometry(bw, bh, bd);
        const bMesh = new THREE.Mesh(bGeo, cloudMat);
        bMesh.position.set(
          (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 1.5,
          (Math.random() - 0.5) * 8
        );
        cloudGroup.add(bMesh);
      }

      cloudGroup.position.set(
        (Math.random() - 0.5) * 180,
        15 + Math.random() * 35,
        -120 + Math.random() * 180
      );
      cloudGroup.userData = { speed: 0.8 + Math.random() * 1.2 };

      this.scene.add(cloudGroup);
      this.clouds.push(cloudGroup);
    }
  }

  loadLevel(levelData, player) {
    this.clearLevel();

    // Posiciona jogador no spawn da fase
    const [sx, sy, sz] = levelData.spawn;
    player.setSpawn(sx, sy, sz);

    // Cria os blocos do mapa
    levelData.blocks.forEach((blockDef, index) => {
      this.createBlock(blockDef, index);
    });

    // Cria as estrelas colecionáveis
    if (levelData.collectibles) {
      levelData.collectibles.forEach((item, index) => {
        this.createCollectibleStar(item.pos, index);
      });
    }
  }

  createBlock(def, index) {
    const [w, h, d] = def.size;
    const [x, y, z] = def.pos;
    const geo = this.getBoxGeometry(w, h, d);
    const mat = getBlockMaterial(def.type);

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    this.worldObjects.push(mesh);

    // Cria colisor AABB
    const collider = new BoxCollider(
      x - w / 2, x + w / 2,
      y - h / 2, y + h / 2,
      z - d / 2, z + d / 2,
      { type: def.type, mesh, originalPos: new THREE.Vector3(x, y, z) }
    );
    this.physics.addCollider(collider);

    // 1. Plataforma Móvel
    if (def.moving) {
      const movingData = {
        mesh,
        collider,
        axis: def.moving.axis,
        distance: def.moving.distance,
        speed: def.moving.speed,
        basePos: mesh.position.clone(),
        deltaPosition: new THREE.Vector3(0, 0, 0),
        timeOffset: Math.random() * Math.PI,
        w, h, d
      };
      collider.blockData.platformRef = movingData;
      this.movingPlatforms.push(movingData);
    }

    // 2. Bloco Quebradiço (CRUMBLE)
    if (def.type === 'CRUMBLE') {
      const crumbleData = {
        mesh,
        collider,
        state: 'IDLE', // 'IDLE' | 'SHAKING' | 'FALLING' | 'RESPAWNING'
        timer: 0,
        origPos: mesh.position.clone(),
        w, h, d
      };
      collider.blockData.crumbleRef = crumbleData;
      this.crumblingBlocks.push(crumbleData);
    }

    // 3. Checkpoint
    if (def.type === 'CHECKPOINT') {
      // Adiciona poste com bandeira voxel
      const flagGroup = new THREE.Group();
      flagGroup.position.set(x, y + h / 2, z);

      const poleGeo = new THREE.BoxGeometry(0.12, 1.8, 0.12);
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8 });
      const poleMesh = new THREE.Mesh(poleGeo, poleMat);
      poleMesh.position.y = 0.9;
      flagGroup.add(poleMesh);

      const flagGeo = new THREE.BoxGeometry(0.8, 0.5, 0.08);
      const flagMat = new THREE.MeshStandardMaterial({
        color: 0xef4444, // Vermelho quando inativo
        emissive: 0x550000
      });
      const flagMesh = new THREE.Mesh(flagGeo, flagMat);
      flagMesh.position.set(0.4, 1.45, 0);
      flagGroup.add(flagMesh);

      this.scene.add(flagGroup);
      this.worldObjects.push(flagGroup);

      this.checkpoints.push({
        id: def.checkpointId || (index + 1),
        pos: new THREE.Vector3(x, y + h / 2 + 0.5, z),
        triggerBox: new BoxCollider(
          x - w / 2, x + w / 2,
          y - h / 2, y + 2.5,
          z - d / 2, z + d / 2
        ),
        active: false,
        mesh,
        flagMat,
        flagMesh
      });
    }

    // 4. Meta Final (GOAL)
    if (def.type === 'GOAL') {
      this.createGoalDecorations(x, y + h / 2, z, w, d);
      this.goalObject = {
        pos: new THREE.Vector3(x, y + h / 2, z),
        box: new BoxCollider(
          x - w / 2, x + w / 2,
          y - h / 2, y + 3.0,
          z - d / 2, z + d / 2
        )
      };
    }
  }

  createGoalDecorations(x, y, z, w, d) {
    const goalGroup = new THREE.Group();
    goalGroup.position.set(x, y, z);

    // 4 Pilares Dourados nos Cantos
    const pillarGeo = new THREE.BoxGeometry(0.4, 2.2, 0.4);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0xffd166,
      metalness: 0.6,
      roughness: 0.2,
      emissive: 0xffaa00,
      emissiveIntensity: 0.2
    });

    const offsets = [
      [-w / 2 + 0.3, -d / 2 + 0.3],
      [w / 2 - 0.3, -d / 2 + 0.3],
      [-w / 2 + 0.3, d / 2 - 0.3],
      [w / 2 - 0.3, d / 2 - 0.3]
    ];

    offsets.forEach(([px, pz]) => {
      const pMesh = new THREE.Mesh(pillarGeo, pillarMat);
      pMesh.position.set(px, 1.1, pz);
      pMesh.castShadow = true;
      goalGroup.add(pMesh);

      // Mini gema brilhante em cima de cada pilar
      const gemGeo = new THREE.OctahedronGeometry(0.25);
      const gemMat = new THREE.MeshStandardMaterial({
        color: 0x00f0ff,
        emissive: 0x00f0ff,
        emissiveIntensity: 0.8
      });
      const gemMesh = new THREE.Mesh(gemGeo, gemMat);
      gemMesh.position.set(px, 2.35, pz);
      goalGroup.add(gemMesh);
    });

    // Troféu Flutuante Central de Mini Bloquinhos
    const trophyGroup = new THREE.Group();
    trophyGroup.position.set(0, 1.6, 0);

    const trophyMat = new THREE.MeshStandardMaterial({
      color: 0xffb703,
      metalness: 0.7,
      roughness: 0.2,
      emissive: 0xfb8500,
      emissiveIntensity: 0.4
    });

    // Taça voxel
    const baseMesh = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.6), trophyMat);
    const stemMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.2), trophyMat);
    stemMesh.position.y = 0.35;
    const cupMesh = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.7), trophyMat);
    cupMesh.position.y = 0.8;

    trophyGroup.add(baseMesh);
    trophyGroup.add(stemMesh);
    trophyGroup.add(cupMesh);

    goalGroup.add(trophyGroup);
    this.trophyMesh = trophyGroup;

    // Feixe de luz suave ascendente
    const beamGeo = new THREE.CylinderGeometry(0.8, 1.2, 8, 8, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffd166,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(0, 4, 0);
    goalGroup.add(beam);

    this.scene.add(goalGroup);
    this.worldObjects.push(goalGroup);
  }

  createCollectibleStar(pos, index) {
    const [x, y, z] = pos;
    const starGroup = new THREE.Group();
    starGroup.position.set(x, y, z);

    // Gema voxel brilhante (Octaedro)
    const starGeo = new THREE.OctahedronGeometry(0.38, 0);
    const starMat = new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0xffb703,
      emissiveIntensity: 0.8,
      roughness: 0.2,
      metalness: 0.5
    });
    const starMesh = new THREE.Mesh(starGeo, starMat);
    starMesh.castShadow = true;
    starGroup.add(starMesh);

    // Anel de luz ao redor
    const ringGeo = new THREE.TorusGeometry(0.48, 0.05, 6, 12);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffe6a7 });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    starGroup.add(ringMesh);

    this.scene.add(starGroup);
    this.worldObjects.push(starGroup);

    this.collectibles.push({
      group: starGroup,
      basePos: new THREE.Vector3(x, y, z),
      collected: false,
      box: new BoxCollider(x - 0.5, x + 0.5, y - 0.5, y + 0.8, z - 0.5, z + 0.5)
    });
  }

  triggerCrumble(collider) {
    if (!collider || !collider.blockData.crumbleRef) return;
    const crumb = collider.blockData.crumbleRef;
    if (crumb.state === 'IDLE') {
      crumb.state = 'SHAKING';
      crumb.timer = 0.8; // Balança por 0.8s antes de despencar
      sound.playCrumble();
    }
  }

  spawnParticleBurst(pos, color, count = 15) {
    const geo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
    const mat = new THREE.MeshBasicMaterial({ color });

    for (let i = 0; i < count; i++) {
      const pMesh = new THREE.Mesh(geo, mat);
      pMesh.position.copy(pos);
      this.scene.add(pMesh);

      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 8.0,
        Math.random() * 6.0 + 2.0,
        (Math.random() - 0.5) * 8.0
      );

      this.particles.push({
        mesh: pMesh,
        vel,
        life: 0.8 + Math.random() * 0.4,
        maxLife: 1.2
      });
    }
  }

  spawnVictoryConfetti(pos) {
    const colors = [0xff0055, 0x00f0ff, 0xffd166, 0x06d6a0, 0x7209b7, 0xffffff];
    for (let i = 0; i < 70; i++) {
      const col = colors[Math.floor(Math.random() * colors.length)];
      const geo = new THREE.BoxGeometry(0.15, 0.15, 0.05);
      const mat = new THREE.MeshBasicMaterial({ color: col });
      const pMesh = new THREE.Mesh(geo, mat);

      pMesh.position.set(
        pos.x + (Math.random() - 0.5) * 3,
        pos.y + 1 + Math.random() * 2,
        pos.z + (Math.random() - 0.5) * 3
      );
      this.scene.add(pMesh);

      this.particles.push({
        mesh: pMesh,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 12,
          Math.random() * 12 + 6,
          (Math.random() - 0.5) * 12
        ),
        rotVel: new THREE.Vector3(Math.random() * 10, Math.random() * 10, Math.random() * 10),
        life: 2.5 + Math.random() * 1.5,
        maxLife: 4.0
      });
    }
  }

  update(dt, player, onCheckpointReached, onCoinCollected, onVictory) {
    const time = performance.now() * 0.001;

    // 1. Atualização das Plataformas Móveis
    this.movingPlatforms.forEach(p => {
      const offset = Math.sin(time * p.speed + p.timeOffset) * p.distance;
      const prevX = p.mesh.position.x;
      const prevY = p.mesh.position.y;
      const prevZ = p.mesh.position.z;

      if (p.axis === 'x') p.mesh.position.x = p.basePos.x + offset;
      if (p.axis === 'y') p.mesh.position.y = p.basePos.y + offset;
      if (p.axis === 'z') p.mesh.position.z = p.basePos.z + offset;

      p.deltaPosition.set(
        p.mesh.position.x - prevX,
        p.mesh.position.y - prevY,
        p.mesh.position.z - prevZ
      );

      p.collider.updateFromMesh(p.mesh, p.w, p.h, p.d);
    });

    // 2. Atualização dos Blocos Quebradiços (CRUMBLE)
    this.crumblingBlocks.forEach(crumb => {
      if (crumb.state === 'SHAKING') {
        crumb.timer -= dt;
        // Trepidação visual
        crumb.mesh.position.x = crumb.origPos.x + (Math.random() - 0.5) * 0.14;
        crumb.mesh.position.z = crumb.origPos.z + (Math.random() - 0.5) * 0.14;

        if (crumb.timer <= 0) {
          crumb.state = 'FALLING';
          crumb.timer = 3.0; // Tempo até reaparecer
          crumb.collider.blockData.disabled = true;
          this.spawnParticleBurst(crumb.mesh.position, 0xd97706, 12);
        }
      } else if (crumb.state === 'FALLING') {
        crumb.timer -= dt;
        crumb.mesh.position.y -= 14.0 * dt; // Cai no abismo
        if (crumb.timer <= 0) {
          // Reaparece no lugar original
          crumb.state = 'IDLE';
          crumb.mesh.position.copy(crumb.origPos);
          crumb.collider.blockData.disabled = false;
          crumb.collider.updateFromMesh(crumb.mesh, crumb.w, crumb.h, crumb.d);
          this.spawnParticleBurst(crumb.origPos, 0x00f0ff, 10);
        }
      }
    });

    // 3. Animação do Troféu Final
    if (this.trophyMesh) {
      this.trophyMesh.rotation.y += dt * 1.5;
      this.trophyMesh.position.y = 1.6 + Math.sin(time * 3) * 0.12;
    }

    // 4. Animação das Nuvens no Céu
    this.clouds.forEach(c => {
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 100) c.position.x = -100;
    });

    // 5. Interação com Estrelas Colecionáveis
    const playerBox = new BoxCollider(
      player.position.x - player.width / 2, player.position.x + player.width / 2,
      player.position.y, player.position.y + player.height,
      player.position.z - player.depth / 2, player.position.z + player.depth / 2
    );

    this.collectibles.forEach((item, idx) => {
      if (!item.collected) {
        // Animação de giro e flutuação
        item.group.rotation.y += dt * 2.5;
        item.group.position.y = item.basePos.y + Math.sin(time * 3 + idx) * 0.2;

        if (playerBox.intersects(item.box)) {
          item.collected = true;
          item.group.visible = false;
          sound.playCoin();
          this.spawnParticleBurst(item.group.position, 0xffd166, 18);
          if (onCoinCollected) onCoinCollected();
        }
      }
    });

    // 6. Interação com Checkpoints
    this.checkpoints.forEach(cp => {
      if (!cp.active && playerBox.intersects(cp.triggerBox)) {
        cp.active = true;
        // Altera cor da bandeira para verde esmeralda
        cp.flagMat.color.setHex(0x10b981);
        cp.flagMat.emissive.setHex(0x059669);
        cp.mesh.material = getBlockMaterial('CHECKPOINT_ON');

        sound.playCheckpoint();
        this.spawnParticleBurst(cp.pos, 0x10b981, 24);
        player.spawnPoint.copy(cp.pos);

        if (onCheckpointReached) onCheckpointReached(cp.id);
      }
    });

    // 7. Interação com a Meta Final (GOAL)
    if (this.goalObject && playerBox.intersects(this.goalObject.box)) {
      if (onVictory) onVictory();
    }

    // 8. Atualização de Partículas
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }

      p.mesh.position.addScaledVector(p.vel, dt);
      p.vel.y -= 14.0 * dt; // Gravidade da partícula
      if (p.rotVel) {
        p.mesh.rotation.x += p.rotVel.x * dt;
        p.mesh.rotation.y += p.rotVel.y * dt;
      }

      // Encolhe ao final da vida
      const scale = Math.max(0.01, p.life / p.maxLife);
      p.mesh.scale.set(scale, scale, scale);
    }
  }

  clearLevel() {
    // Remove objetos do mundo
    this.worldObjects.forEach(obj => {
      this.scene.remove(obj);
    });
    this.worldObjects = [];
    this.movingPlatforms = [];
    this.crumblingBlocks = [];
    this.checkpoints = [];
    this.collectibles = [];
    this.goalObject = null;
    this.trophyMesh = null;

    // Limpa colisores
    this.physics.clear();

    // Limpa partículas ativas
    this.particles.forEach(p => this.scene.remove(p.mesh));
    this.particles = [];
  }
}
