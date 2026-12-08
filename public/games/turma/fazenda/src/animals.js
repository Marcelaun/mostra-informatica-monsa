/* ============================================================
   FAZENDA VALE VERDE 3D - SISTEMA DE ANIMAIS DA FAZENDA
   Galinhas, vacas e ovelhas fofas com IA de movimento e carinho
   ============================================================ */

import * as THREE from 'three';
import { sounds } from './audio.js';

export class AnimalSystem {
  constructor(scene) {
    this.scene = scene;
    this.animals = [];
    this.collectibleDrops = []; // Ovos, garrafas de leite caídas pelo pasto
    this.floatingHearts = [];

    this.createPastureAnimals();
  }

  createPastureAnimals() {
    // 3 Galinhas
    this.createChicken(10, 8, 0xffffff); // Galinha branca
    this.createChicken(12, 11, 0xdd6b20); // Galinha carijó
    this.createChicken(14, 7, 0xf6ad55); // Galinha amarela

    // 1 Vaquinha Malhada
    this.createCow(18, 10);

    // 2 Ovelhinhas fofas
    this.createSheep(11, 14);
    this.createSheep(16, 15);
  }

  createChicken(x, z, featherColor = 0xffffff) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    // Corpo redondo fofo
    const bodyGeo = new THREE.SphereGeometry(0.32, 10, 10);
    const bodyMat = new THREE.MeshStandardMaterial({ color: featherColor, roughness: 0.8 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.38;
    body.scale.set(1, 0.9, 1.2);
    body.castShadow = true;
    group.add(body);

    // Crista vermelha
    const comb = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.16, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xe53e3e })
    );
    comb.position.set(0, 0.72, 0.18);
    group.add(comb);

    // Bico amarelo
    const beak = new THREE.Mesh(
      new THREE.ConeGeometry(0.08, 0.18, 6),
      new THREE.MeshStandardMaterial({ color: 0xd69e2e })
    );
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.48, 0.45);
    group.add(beak);

    // Asas
    const wingGeo = new THREE.SphereGeometry(0.2, 8, 8);
    const wing1 = new THREE.Mesh(wingGeo, bodyMat);
    wing1.scale.set(0.2, 0.7, 1);
    wing1.position.set(0.3, 0.38, 0);
    const wing2 = new THREE.Mesh(wingGeo, bodyMat);
    wing2.scale.set(0.2, 0.7, 1);
    wing2.position.set(-0.3, 0.38, 0);
    group.add(wing1, wing2);

    // Patinhas amarelas
    const legMat = new THREE.MeshStandardMaterial({ color: 0xd69e2e });
    const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2), legMat);
    leg1.position.set(0.12, 0.1, 0);
    const leg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2), legMat);
    leg2.position.set(-0.12, 0.1, 0);
    group.add(leg1, leg2);

    const chicken = {
      type: 'chicken',
      name: 'Galinha Pipoca',
      group: group,
      speed: 1.2,
      targetPos: new THREE.Vector3(x, 0, z),
      state: 'idle', // 'idle', 'walk', 'peck'
      timer: 2.0,
      happiness: 5,
      canCollect: false,
      eggTimer: 18 + Math.random() * 15 // Bota um ovo a cada 20-35s
    };

    group.userData = { isAnimal: true, animalData: chicken };
    this.animals.push(chicken);
    this.scene.add(group);
  }

  createCow(x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    // Corpo principal da vaquinha
    const bodyGeo = new THREE.BoxGeometry(1.6, 1.2, 2.4);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf7fafc, roughness: 0.8 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 1.3;
    body.castShadow = true;
    group.add(body);

    // Manchas pretas
    const spotMat = new THREE.MeshStandardMaterial({ color: 0x1a202c, roughness: 0.9 });
    const spot1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.8), spotMat);
    spot1.position.set(0.5, 1.5, 0.3);
    const spot2 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), spotMat);
    spot2.position.set(-0.55, 1.2, -0.4);
    group.add(spot1, spot2);

    // Cabeça
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.9), bodyMat);
    head.position.set(0, 1.6, 1.4);
    head.castShadow = true;
    group.add(head);

    // Focinho rosa
    const snout = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.45, 0.4),
      new THREE.MeshStandardMaterial({ color: 0xfbb6ce, roughness: 0.6 })
    );
    snout.position.set(0, 1.4, 1.85);
    group.add(snout);

    // Chifrinhos
    const hornMat = new THREE.MeshStandardMaterial({ color: 0x718096 });
    const h1 = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.25, 6), hornMat);
    h1.position.set(0.3, 2.1, 1.35);
    h1.rotation.z = -0.3;
    const h2 = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.25, 6), hornMat);
    h2.position.set(-0.3, 2.1, 1.35);
    h2.rotation.z = 0.3;
    group.add(h1, h2);

    // 4 Patas
    const legMat = new THREE.MeshStandardMaterial({ color: 0xf7fafc, roughness: 0.9 });
    const hoofMat = new THREE.MeshStandardMaterial({ color: 0x1a202c });
    const legGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.9);

    [[-0.6, 0.7], [0.6, 0.7], [-0.6, -0.7], [0.6, -0.7]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(lx, 0.45, lz);
      leg.castShadow = true;
      const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.15), hoofMat);
      hoof.position.set(lx, 0.08, lz);
      group.add(leg, hoof);
    });

    const cow = {
      type: 'cow',
      name: 'Vaquinha Mimosa',
      group: group,
      speed: 0.8,
      targetPos: new THREE.Vector3(x, 0, z),
      state: 'idle',
      timer: 3.0,
      happiness: 5,
      canMilk: true
    };

    group.userData = { isAnimal: true, animalData: cow };
    this.animals.push(cow);
    this.scene.add(group);
  }

  createSheep(x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    // Corpo de nuvem de lã fofinha
    const woolMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
    const woolBody = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 12), woolMat);
    woolBody.position.y = 0.85;
    woolBody.scale.set(1, 0.9, 1.3);
    woolBody.castShadow = true;
    group.add(woolBody);

    // Cabeça preta/escura fofinha
    const headMat = new THREE.MeshStandardMaterial({ color: 0x2d3748, roughness: 0.8 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 10), headMat);
    head.position.set(0, 0.95, 0.95);
    head.scale.set(0.9, 1, 1.1);
    group.add(head);

    // Orelhinhas caídas
    const ear1 = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 5), headMat);
    ear1.position.set(0.35, 1.0, 0.85);
    ear1.rotation.z = -1.2;
    const ear2 = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 5), headMat);
    ear2.position.set(-0.35, 1.0, 0.85);
    ear2.rotation.z = 1.2;
    group.add(ear1, ear2);

    // Patinhas
    const legGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.5);
    [[-0.35, 0.45], [0.35, 0.45], [-0.35, -0.45], [0.35, -0.45]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, headMat);
      leg.position.set(lx, 0.25, lz);
      group.add(leg);
    });

    const sheep = {
      type: 'sheep',
      name: 'Ovelhinha Algodão',
      group: group,
      speed: 0.9,
      targetPos: new THREE.Vector3(x, 0, z),
      state: 'idle',
      timer: 2.5,
      happiness: 5,
      hasWool: true
    };

    group.userData = { isAnimal: true, animalData: sheep };
    this.animals.push(sheep);
    this.scene.add(group);
  }

  // Interação ao acariciar ou colher produto do animal
  interactWithAnimal(animal, inventory) {
    this.spawnHeart(animal.group.position);
    sounds.playPet();

    if (animal.type === 'chicken') {
      sounds.playChicken();
      return {
        success: true,
        message: 'Você fez carinho na Galinha! Ela cacarejou alegremente ❤️'
      };
    } else if (animal.type === 'cow') {
      sounds.playCow();
      if (animal.canMilk) {
        animal.canMilk = false;
        if (!inventory.milk) inventory.milk = 0;
        inventory.milk++;
        return {
          success: true,
          message: 'Você acariciou e ordenhou 1x Leite Fresco da Mimosa! 🥛',
          item: 'milk'
        };
      }
      return {
        success: true,
        message: 'A Vaquinha Mimosa mugiu carinhosamente: Muuuu! ❤️'
      };
    } else if (animal.type === 'sheep') {
      sounds.playSheep();
      if (animal.hasWool) {
        animal.hasWool = false;
        if (!inventory.wool) inventory.wool = 0;
        inventory.wool++;
        return {
          success: true,
          message: 'Você acariciou a Ovelha e recolheu 1x Lã Macia! 🧶',
          item: 'wool'
        };
      }
      return {
        success: true,
        message: 'A Ovelhinha balbuciou feliz: Béééé! ❤️'
      };
    }
  }

  spawnHeart(pos) {
    // Coraçãozinho flutuante 3D
    const heartGroup = new THREE.Group();
    heartGroup.position.set(pos.x, pos.y + 1.2, pos.z);

    const mat = new THREE.MeshBasicMaterial({ color: 0xff3366 });
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), mat);
    s1.position.set(-0.1, 0.1, 0);
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), mat);
    s2.position.set(0.1, 0.1, 0);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.35, 8), mat);
    cone.position.set(0, -0.05, 0);
    cone.rotation.z = Math.PI;

    heartGroup.add(s1, s2, cone);
    this.scene.add(heartGroup);

    this.floatingHearts.push({
      mesh: heartGroup,
      life: 0.85
    });
  }

  spawnEgg(pos) {
    const eggMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xfffae0, roughness: 0.4 })
    );
    eggMesh.scale.set(0.85, 1.2, 0.85);
    eggMesh.position.set(pos.x, 0.15, pos.z);
    eggMesh.castShadow = true;

    const drop = {
      type: 'egg',
      name: 'Ovo Fresco',
      mesh: eggMesh,
      position: eggMesh.position
    };

    eggMesh.userData = { isDrop: true, dropData: drop };
    this.collectibleDrops.push(drop);
    this.scene.add(eggMesh);
  }

  // Coleta drop próximo do jogador (ex: ovos no chão)
  checkDropPickup(playerPos, inventory) {
    for (let i = this.collectibleDrops.length - 1; i >= 0; i--) {
      const drop = this.collectibleDrops[i];
      if (drop.position.distanceTo(playerPos) < 1.6) {
        if (!inventory.egg) inventory.egg = 0;
        inventory.egg++;
        sounds.playHarvest();

        this.scene.remove(drop.mesh);
        drop.mesh.geometry.dispose();
        this.collectibleDrops.splice(i, 1);

        return {
          collected: true,
          message: 'Você pegou 1x Ovo Fresco do chão! 🥚',
          item: 'egg'
        };
      }
    }
    return null;
  }

  getClosestAnimal(pos, maxDist = 2.6) {
    let closest = null;
    let minDist = maxDist;
    for (const a of this.animals) {
      const d = pos.distanceTo(a.group.position);
      if (d < minDist) {
        minDist = d;
        closest = a;
      }
    }
    return closest;
  }

  advanceDay() {
    // Ao passar a noite, vacas podem ser ordenhadas e ovelhas ganham lã novamente
    for (const a of this.animals) {
      if (a.type === 'cow') a.canMilk = true;
      if (a.type === 'sheep') a.hasWool = true;
    }
  }

  update(delta) {
    // Limites da cerca do pasto
    const minX = 7.5, maxX = 22.5;
    const minZ = 3.5, maxZ = 16.5;

    // Atualiza IA de cada animal
    for (const a of this.animals) {
      a.timer -= delta;

      if (a.type === 'chicken') {
        a.eggTimer -= delta;
        if (a.eggTimer <= 0) {
          a.eggTimer = 35 + Math.random() * 30;
          this.spawnEgg(a.group.position);
        }
      }

      if (a.timer <= 0) {
        // Decide novo estado
        if (a.state === 'idle') {
          a.state = 'walk';
          a.timer = 2 + Math.random() * 3;
          // Escolhe ponto aleatório no pasto
          a.targetPos.set(
            minX + Math.random() * (maxX - minX),
            0,
            minZ + Math.random() * (maxZ - minZ)
          );
        } else {
          a.state = 'idle';
          a.timer = 2 + Math.random() * 4;
        }
      }

      if (a.state === 'walk') {
        const dir = new THREE.Vector3().subVectors(a.targetPos, a.group.position);
        dir.y = 0;
        const dist = dir.length();

        if (dist > 0.2) {
          dir.normalize();
          a.group.position.addScaledVector(dir, a.speed * delta);
          // Olha na direção do movimento
          const angle = Math.atan2(dir.x, dir.z);
          a.group.rotation.y = angle;

          // Animação de pulinho / passo
          a.group.position.y = Math.abs(Math.sin(Date.now() * 0.008 * a.speed)) * 0.08;
        } else {
          a.state = 'idle';
          a.group.position.y = 0;
        }
      }
    }

    // Animação dos corações flutuantes
    for (let i = this.floatingHearts.length - 1; i >= 0; i--) {
      const h = this.floatingHearts[i];
      h.life -= delta;
      h.mesh.position.y += delta * 1.2;
      const s = Math.sin((h.life / 0.85) * Math.PI);
      h.mesh.scale.set(s, s, s);

      if (h.life <= 0) {
        this.scene.remove(h.mesh);
        this.floatingHearts.splice(i, 1);
      }
    }
  }
}
