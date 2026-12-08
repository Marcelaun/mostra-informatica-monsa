import * as THREE from 'three';
import { soundManager } from './audio.js';

export class JutsuSystem {
  constructor(scene, camera, world, particles) {
    this.scene = scene;
    this.camera = camera;
    this.world = world;
    this.particles = particles;

    // Estado do Chakra
    this.chakra = 100;
    this.maxChakra = 100;
    this.isChargingChakra = false;
    this.chakraChargeTimer = 0;

    // Modo Kurama (Bijuu Cloak)
    this.kuramaMode = false;
    this.kuramaAuraMesh = null;
    this.kuramaTimer = 0;

    // Projéteis ativos no mundo (Rasengan, Katon, Kunai)
    this.projectiles = [];

    // Geometrias e materiais reutilizáveis
    this.rasenganGeom = new THREE.SphereGeometry(0.45, 16, 16);
    this.rasenganMat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x00a2ff,
      emissiveIntensity: 1.2,
      roughness: 0.1,
      metalness: 0.2
    });

    this.katonGeom = new THREE.SphereGeometry(0.8, 16, 16);
    this.katonMat = new THREE.MeshStandardMaterial({
      color: 0xff4500,
      emissive: 0xff2200,
      emissiveIntensity: 1.5,
      roughness: 0.2
    });

    this.kunaiGeom = new THREE.ConeGeometry(0.08, 0.45, 4);
    this.kunaiMat = new THREE.MeshStandardMaterial({
      color: 0x222222,
      metalness: 0.8,
      roughness: 0.3
    });

    this.setupKuramaAura();
  }

  setupKuramaAura() {
    // Aura cilíndrica / chamas ao redor do jogador
    const auraGeom = new THREE.CylinderGeometry(0.65, 0.65, 2.0, 12, 1, true);
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0xffaa00,
      transparent: true,
      opacity: 0.4,
      wireframe: true,
      side: THREE.DoubleSide
    });
    this.kuramaAuraMesh = new THREE.Mesh(auraGeom, auraMat);
    this.kuramaAuraMesh.visible = false;
    this.scene.add(this.kuramaAuraMesh);
  }

  // Alterna o Modo Kurama (Manto de 9 Caudas)
  toggleKuramaMode() {
    this.kuramaMode = !this.kuramaMode;
    soundManager.playKurama();

    if (this.kuramaMode) {
      this.maxChakra = 200;
      this.chakra = 200;
      this.kuramaAuraMesh.visible = true;
      this.spawnAuraParticles(30, 0xffaa00);
    } else {
      this.maxChakra = 100;
      this.chakra = Math.min(this.chakra, 100);
      this.kuramaAuraMesh.visible = false;
    }

    if (this.onChakraChange) this.onChakraChange(this.chakra, this.maxChakra, this.kuramaMode);
  }

  // Concentração contínua de Chakra (tecla C)
  startChargingChakra() {
    this.isChargingChakra = true;
  }

  stopChargingChakra() {
    this.isChargingChakra = false;
  }

  // Dispara Rasengan
  castRasengan() {
    const cost = 25;
    if (this.chakra < cost) return false;
    this.chakra -= cost;

    soundManager.playRasenganLaunch();

    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);

    const startPos = this.camera.position.clone().addScaledVector(forward, 0.8);
    const mesh = new THREE.Mesh(this.rasenganGeom, this.rasenganMat);
    mesh.position.copy(startPos);
    this.scene.add(mesh);

    this.projectiles.push({
      type: 'rasengan',
      mesh,
      velocity: forward.clone().multiplyScalar(22),
      radius: 0.45,
      life: 3.5,
      craterRadius: 3.0,
      explodeColor: 0x00d2ff
    });

    if (this.onChakraChange) this.onChakraChange(this.chakra, this.maxChakra, this.kuramaMode);
    return true;
  }

  // Dispara Katon: Grande Bola de Fogo
  castKaton() {
    const cost = 30;
    if (this.chakra < cost) return false;
    this.chakra -= cost;

    soundManager.playKatonLaunch();

    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);

    const startPos = this.camera.position.clone().addScaledVector(forward, 1.0);
    const mesh = new THREE.Mesh(this.katonGeom, this.katonMat);
    mesh.position.copy(startPos);
    this.scene.add(mesh);

    this.projectiles.push({
      type: 'katon',
      mesh,
      velocity: forward.clone().multiplyScalar(18),
      radius: 0.8,
      life: 4.0,
      craterRadius: 3.5,
      explodeColor: 0xff5500
    });

    if (this.onChakraChange) this.onChakraChange(this.chakra, this.maxChakra, this.kuramaMode);
    return true;
  }

  // Chidori: Dash de alta velocidade com raios
  castChidori(player) {
    const cost = 25;
    if (this.chakra < cost) return false;
    this.chakra -= cost;

    soundManager.playChidori();

    // Impulso relâmpago para a frente
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    forward.y = 0.2;
    forward.normalize();

    player.velocity.addScaledVector(forward, 24);

    // Destrói pequenos blocos logo à frente do dash
    const impactX = Math.round(player.position.x + forward.x * 2);
    const impactY = Math.round(player.position.y + 1);
    const impactZ = Math.round(player.position.z + forward.z * 2);
    this.world.destroyArea(impactX, impactY, impactZ, 1.8);

    this.particles.spawnBlockBreak(player.position, 0x66ccff, 35);

    if (this.onChakraChange) this.onChakraChange(this.chakra, this.maxChakra, this.kuramaMode);
    return true;
  }

  // Arremesso de Kunai
  throwKunai() {
    soundManager.playKunai();

    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);

    const startPos = this.camera.position.clone().addScaledVector(forward, 0.6);
    const mesh = new THREE.Mesh(this.kunaiGeom, this.kunaiMat);
    mesh.position.copy(startPos);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), forward);
    this.scene.add(mesh);

    this.projectiles.push({
      type: 'kunai',
      mesh,
      velocity: forward.clone().multiplyScalar(32),
      radius: 0.15,
      life: 2.5,
      craterRadius: 1.0,
      explodeColor: 0x333333
    });

    return true;
  }

  // Spawna partículas de Chakra/Aura ao redor da posição da câmera
  spawnAuraParticles(count = 5, color = 0x00d2ff) {
    const pos = this.camera.position;
    for (let i = 0; i < count; i++) {
      const pPos = new THREE.Vector3(
        pos.x + (Math.random() - 0.5) * 1.2,
        pos.y - 0.8 + Math.random() * 1.5,
        pos.z + (Math.random() - 0.5) * 1.2
      );
      this.particles.spawnBlockBreak(pPos, color, 1);
    }
  }

  update(delta, playerPos) {
    // 1. Regeneração e Carregamento de Chakra
    if (this.isChargingChakra) {
      this.chakra = Math.min(this.maxChakra, this.chakra + delta * 60);
      this.chakraChargeTimer += delta;
      if (this.chakraChargeTimer > 0.15) {
        soundManager.playChakraCharge();
        this.spawnAuraParticles(6, this.kuramaMode ? 0xffbb00 : 0x00c8ff);
        this.chakraChargeTimer = 0;
      }
      if (this.onChakraChange) this.onChakraChange(this.chakra, this.maxChakra, this.kuramaMode);
    } else {
      // Regeneração passiva sutil
      const regenRate = this.kuramaMode ? 15 : 6;
      if (this.chakra < this.maxChakra) {
        this.chakra = Math.min(this.maxChakra, this.chakra + delta * regenRate);
        if (this.onChakraChange) this.onChakraChange(this.chakra, this.maxChakra, this.kuramaMode);
      }
    }

    // 2. Animação da Aura Kurama
    if (this.kuramaMode && this.kuramaAuraMesh) {
      this.kuramaAuraMesh.position.set(playerPos.x, playerPos.y + 0.9, playerPos.z);
      this.kuramaAuraMesh.rotation.y += delta * 4;
      this.kuramaTimer += delta;
      if (this.kuramaTimer > 0.1) {
        this.spawnAuraParticles(2, 0xff8800);
        this.kuramaTimer = 0;
      }
    }

    // 3. Atualiza Projéteis em voo
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      proj.life -= delta;

      if (proj.life <= 0) {
        this.scene.remove(proj.mesh);
        this.projectiles.splice(i, 1);
        continue;
      }

      // Move projétil
      proj.mesh.position.addScaledVector(proj.velocity, delta);

      // Rotação visual para Rasengan
      if (proj.type === 'rasengan') {
        proj.mesh.rotation.y += delta * 25;
        proj.mesh.rotation.x += delta * 15;
      }

      // Detecção de Colisão com Terreno
      const bx = Math.round(proj.mesh.position.x);
      const by = Math.round(proj.mesh.position.y);
      const bz = Math.round(proj.mesh.position.z);

      if (this.world.isSolid(bx, by, bz) || proj.mesh.position.y <= 1) {
        // Impacto do Jutsu!
        if (proj.type === 'rasengan') {
          soundManager.playRasenganExplode();
          this.world.destroyArea(bx, by, bz, proj.craterRadius);
          this.particles.spawnBlockBreak(proj.mesh.position, proj.explodeColor, 40);
        } else if (proj.type === 'katon') {
          soundManager.playRasenganExplode();
          this.world.destroyArea(bx, by, bz, proj.craterRadius);
          this.particles.spawnBlockBreak(proj.mesh.position, proj.explodeColor, 45);
        } else if (proj.type === 'kunai') {
          this.particles.spawnBlockBreak(proj.mesh.position, 0x777777, 8);
        }

        this.scene.remove(proj.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }
}
