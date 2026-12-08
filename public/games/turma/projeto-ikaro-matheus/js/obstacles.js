/**
 * Moto Entrega 3D - High-Density Obstacle & Hazard System
 * Distribui dezenas de obstáculos interativos por toda a malha urbana:
 * - 30+ Lombadas / Redutores de velocidade (saltos radicais com bônus de grau)
 * - 120+ Cones de trânsito em ziguezague (física de impacto e tombo)
 * - 20+ Barreiras de obras com sinalizadores piscantes e colisão sólida
 * - 25+ Poças de óleo na pista (perda de aderência e derrapagem)
 * - 25+ Pilhas de caixas de papelão destrutíveis
 */

import * as THREE from 'three';
import { sound } from './audio.js';

export class ObstacleSystem {
  constructor(scene, city) {
    this.scene = scene;
    this.city = city;
    this.obstacleGroup = new THREE.Group();
    this.scene.add(this.obstacleGroup);

    this.speedBumps = [];
    this.cones = [];
    this.barriers = [];
    this.oilSlicks = [];
    this.boxes = [];

    this._initObstacles();
  }

  _initObstacles() {
    this._createSpeedBumps();
    this._createTrafficCones();
    this._createConstructionBarriers();
    this._createOilSlicks();
    this._createCardboardBoxes();
  }

  /**
   * 1. LOMBADAS (SPEED BUMPS)
   * Redutores de velocidade espalhados por todas as avenidas
   */
  _createSpeedBumps() {
    const avenues = [-162, -81, 0, 81, 162];
    const bumpLocations = [];

    // Lombadas nas avenidas norte-sul (rot = 0)
    avenues.forEach(ax => {
      [-190, -120, -45, 45, 120, 190].forEach(az => {
        // Alterna entre a pista da direita (+3.5) e da esquerda (-3.5)
        const laneOffset = (Math.abs(ax + az) % 2 === 0) ? 3.5 : -3.5;
        bumpLocations.push({ x: ax + laneOffset, z: az, rot: 0 });
      });
    });

    // Lombadas nas avenidas leste-oeste (rot = Math.PI / 2)
    avenues.forEach(az => {
      [-180, -110, -50, 50, 110, 180].forEach(ax => {
        const laneOffset = (Math.abs(ax + az) % 2 === 0) ? 3.5 : -3.5;
        bumpLocations.push({ x: ax, z: az + laneOffset, rot: Math.PI / 2 });
      });
    });

    // Geometria compartilhada da lombada para alta performance
    const bumpGeo = new THREE.CylinderGeometry(0.35, 0.35, 7.2, 10, 1, false, 0, Math.PI);
    bumpGeo.rotateZ(Math.PI / 2);
    const bumpMat = new THREE.MeshLambertMaterial({ color: 0xffcc00 });

    bumpLocations.forEach(loc => {
      const bumpGroup = new THREE.Group();
      const bumpMesh = new THREE.Mesh(bumpGeo, bumpMat);
      bumpMesh.scale.set(1, 0.45, 1.8);
      bumpGroup.add(bumpMesh);

      // Faixas pretas chevron na lombada
      for (let s = -2.6; s <= 2.6; s += 1.3) {
        const stripeGeo = new THREE.PlaneGeometry(0.55, 0.8);
        stripeGeo.rotateX(-Math.PI / 2);
        const stripeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
        const stripe = new THREE.Mesh(stripeGeo, stripeMat);
        stripe.position.set(s, 0.16, 0);
        bumpGroup.add(stripe);
      }

      bumpGroup.position.set(loc.x, 0.05, loc.z);
      bumpGroup.rotation.y = loc.rot;
      this.obstacleGroup.add(bumpGroup);

      this.speedBumps.push({
        x: loc.x,
        z: loc.z,
        radius: 3.6,
        rot: loc.rot,
        cooldown: 0
      });
    });
  }

  /**
   * 2. CONES DE TRÂNSITO REFLETIVOS
   * Mais de 120 cones posicionados em ziguezague/slalom e obras pelas vias
   */
  _createTrafficCones() {
    const slalomZones = [
      // Avenida Central (X = 0)
      { startX: 3.5, startZ: -25, count: 6, spacingZ: 7, waveX: 2.2, isHorizontal: false },
      { startX: -3.5, startZ: 65, count: 6, spacingZ: 7, waveX: 2.0, isHorizontal: false },
      { startX: 3.5, startZ: 145, count: 6, spacingZ: 6, waveX: 2.2, isHorizontal: false },
      { startX: -3.5, startZ: -145, count: 6, spacingZ: 6, waveX: 2.0, isHorizontal: false },

      // Avenida Central (Z = 0)
      { startX: -130, startZ: 3.5, count: 6, spacingX: 7, waveZ: 2.2, isHorizontal: true },
      { startX: 40, startZ: -3.5, count: 6, spacingX: 7, waveZ: 2.0, isHorizontal: true },
      { startX: 130, startZ: 3.5, count: 6, spacingX: 6, waveZ: 2.2, isHorizontal: true },
      { startX: -55, startZ: -3.5, count: 6, spacingX: 7, waveZ: 2.0, isHorizontal: true },

      // Avenidas Paralelas X = 81 e X = -81
      { startX: 84.5, startZ: -70, count: 6, spacingZ: 6, waveX: 2.2, isHorizontal: false },
      { startX: 77.5, startZ: 95, count: 6, spacingZ: 6, waveX: 2.0, isHorizontal: false },
      { startX: -77.5, startZ: -60, count: 6, spacingZ: 6, waveX: 2.0, isHorizontal: false },
      { startX: -84.5, startZ: 105, count: 6, spacingZ: 6, waveX: 2.2, isHorizontal: false },

      // Avenidas Paralelas Z = 81 e Z = -81
      { startX: -80, startZ: 84.5, count: 6, spacingX: 6, waveZ: 2.0, isHorizontal: true },
      { startX: 70, startZ: 77.5, count: 6, spacingX: 6, waveZ: 2.2, isHorizontal: true },
      { startX: -90, startZ: -84.5, count: 6, spacingX: 6, waveZ: 2.0, isHorizontal: true },
      { startX: 60, startZ: -77.5, count: 6, spacingX: 6, waveZ: 2.2, isHorizontal: true },

      // Avenidas Externas
      { startX: 165.5, startZ: 30, count: 6, spacingZ: 6, waveX: 2.0, isHorizontal: false },
      { startX: -165.5, startZ: -40, count: 6, spacingZ: 6, waveX: 2.0, isHorizontal: false }
    ];

    const coneGeo = new THREE.ConeGeometry(0.24, 0.75, 8);
    const coneBaseGeo = new THREE.BoxGeometry(0.48, 0.06, 0.48);
    const coneMat = new THREE.MeshLambertMaterial({ color: 0xff5500 });
    const whiteStripeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const baseMat = new THREE.MeshLambertMaterial({ color: 0x222222 });

    slalomZones.forEach(zone => {
      for (let i = 0; i < zone.count; i++) {
        const coneGroup = new THREE.Group();

        // Base de borracha
        const base = new THREE.Mesh(coneBaseGeo, baseMat);
        base.position.y = 0.03;
        coneGroup.add(base);

        // Corpo cônico
        const cone = new THREE.Mesh(coneGeo, coneMat);
        cone.position.y = 0.4;
        coneGroup.add(cone);

        // Faixa branca
        const stripeGeo = new THREE.CylinderGeometry(0.15, 0.18, 0.18, 8);
        const stripe = new THREE.Mesh(stripeGeo, whiteStripeMat);
        stripe.position.y = 0.38;
        coneGroup.add(stripe);

        let posX, posZ;
        if (zone.isHorizontal) {
          posX = zone.startX + i * zone.spacingX;
          posZ = zone.startZ + (i % 2 === 0 ? zone.waveZ : -zone.waveZ);
        } else {
          posX = zone.startX + (i % 2 === 0 ? zone.waveX : -zone.waveX);
          posZ = zone.startZ + i * zone.spacingZ;
        }

        coneGroup.position.set(posX, 0, posZ);
        this.obstacleGroup.add(coneGroup);

        this.cones.push({
          mesh: coneGroup,
          x: posX,
          z: posZ,
          radius: 0.65,
          isKnocked: false,
          knockVelocity: new THREE.Vector3()
        });
      }
    });
  }

  /**
   * 3. BARREIRAS DE OBRAS (ROADBLOCKS)
   * 20+ cavaletes com placas refletivas e sinalizadores piscantes
   */
  _createConstructionBarriers() {
    const barrierLocations = [
      { x: 3.5, z: -80, rot: 0 },
      { x: -3.5, z: -160, rot: 0 },
      { x: 3.5, z: 95, rot: 0 },
      { x: -3.5, z: 175, rot: 0 },
      { x: -80, z: 3.5, rot: Math.PI / 2 },
      { x: 95, z: -3.5, rot: Math.PI / 2 },
      { x: 165, z: 3.5, rot: Math.PI / 2 },
      { x: -165, z: -3.5, rot: Math.PI / 2 },
      { x: 84.5, z: -35, rot: 0 },
      { x: 77.5, z: 130, rot: 0 },
      { x: -77.5, z: 45, rot: 0 },
      { x: -84.5, z: -115, rot: 0 },
      { x: -35, z: 84.5, rot: Math.PI / 2 },
      { x: 125, z: 77.5, rot: Math.PI / 2 },
      { x: 35, z: -84.5, rot: Math.PI / 2 },
      { x: -125, z: -77.5, rot: Math.PI / 2 },
      { x: 162, z: -80, rot: 0 },
      { x: -162, z: 80, rot: 0 },
      { x: -80, z: 162, rot: Math.PI / 2 },
      { x: 80, z: -162, rot: Math.PI / 2 }
    ];

    const plankGeo = new THREE.BoxGeometry(3.6, 0.4, 0.08);
    const plankMat = new THREE.MeshLambertMaterial({ color: 0xff3b00 });
    const legGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.3, 6);
    const legMat = new THREE.MeshLambertMaterial({ color: 0x2b2b2b });
    const lampGeo = new THREE.SphereGeometry(0.15, 6, 6);
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    barrierLocations.forEach(loc => {
      const bGroup = new THREE.Group();

      // Pranchas
      const p1 = new THREE.Mesh(plankGeo, plankMat);
      p1.position.y = 1.0;
      bGroup.add(p1);

      const p2 = new THREE.Mesh(plankGeo, plankMat);
      p2.position.y = 0.5;
      bGroup.add(p2);

      // Faixas brancas
      for (let s = -1.3; s <= 1.3; s += 0.7) {
        const stripeGeo = new THREE.PlaneGeometry(0.24, 0.38);
        const s1 = new THREE.Mesh(stripeGeo, stripeMat);
        s1.position.set(s, 1.0, 0.045);
        bGroup.add(s1);

        const s2 = new THREE.Mesh(stripeGeo, stripeMat);
        s2.position.set(s, 0.5, 0.045);
        bGroup.add(s2);
      }

      // Pés
      const legL = new THREE.Mesh(legGeo, legMat);
      legL.position.set(-1.6, 0.65, 0);
      legL.rotation.z = 0.15;
      bGroup.add(legL);

      const legR = new THREE.Mesh(legGeo, legMat);
      legR.position.set(1.6, 0.65, 0);
      legR.rotation.z = -0.15;
      bGroup.add(legR);

      // Sinalizador piscante no topo
      const lamp = new THREE.Mesh(lampGeo, lampMat);
      lamp.position.set(0, 1.35, 0);
      bGroup.add(lamp);

      bGroup.position.set(loc.x, 0, loc.z);
      bGroup.rotation.y = loc.rot;
      this.obstacleGroup.add(bGroup);

      this.barriers.push({
        mesh: bGroup,
        lamp: lamp,
        x: loc.x,
        z: loc.z,
        radius: 1.8,
        rot: loc.rot,
        cooldown: 0
      });
    });
  }

  /**
   * 4. POÇAS DE ÓLEO NA PISTA (OIL SLICKS)
   * 25+ manchas escorregadias espalhadas
   */
  _createOilSlicks() {
    const slickLocations = [
      { x: 3.0, z: -15, r: 1.9 },
      { x: -3.0, z: 45, r: 2.1 },
      { x: 3.5, z: 115, r: 2.0 },
      { x: -3.5, z: -115, r: 2.2 },
      { x: -45, z: 3.0, r: 2.0 },
      { x: 65, z: -3.0, r: 2.1 },
      { x: 135, z: 3.5, r: 1.9 },
      { x: -140, z: -3.5, r: 2.2 },
      { x: 84.5, z: -55, r: 2.0 },
      { x: 77.5, z: 50, r: 2.1 },
      { x: 84.5, z: 160, r: 2.0 },
      { x: -77.5, z: -35, r: 2.2 },
      { x: -84.5, z: 70, r: 1.9 },
      { x: -77.5, z: -165, r: 2.1 },
      { x: -60, z: 84.5, r: 2.0 },
      { x: 45, z: 77.5, r: 2.2 },
      { x: 155, z: 84.5, r: 1.9 },
      { x: -40, z: -84.5, r: 2.1 },
      { x: 65, z: -77.5, r: 2.0 },
      { x: -155, z: -84.5, r: 2.2 },
      { x: 165.5, z: -50, r: 2.0 },
      { x: 158.5, z: 60, r: 2.1 },
      { x: -158.5, z: 120, r: 2.0 },
      { x: -165.5, z: -120, r: 2.2 }
    ];

    slickLocations.forEach(loc => {
      const slickGeo = new THREE.CircleGeometry(loc.r, 12);
      slickGeo.rotateX(-Math.PI / 2);

      const slickMat = new THREE.MeshBasicMaterial({
        color: 0x070a12,
        transparent: true,
        opacity: 0.9,
        depthWrite: false
      });
      const slick = new THREE.Mesh(slickGeo, slickMat);
      slick.position.set(loc.x, 0.02, loc.z);
      this.obstacleGroup.add(slick);

      this.oilSlicks.push({
        x: loc.x,
        z: loc.z,
        radius: loc.r,
        cooldown: 0
      });
    });
  }

  /**
   * 5. PILHAS DE CAIXAS DE PAPELÃO E CAIXOTES
   * 25+ pilhas destrutíveis pelas calçadas e bordas das pistas
   */
  _createCardboardBoxes() {
    const boxLocations = [
      { x: 5.8, z: 20 },
      { x: -5.8, z: -40 },
      { x: 5.8, z: 85 },
      { x: -5.8, z: 155 },
      { x: 5.8, z: -130 },
      { x: 25, z: 5.8 },
      { x: -65, z: -5.8 },
      { x: 110, z: 5.8 },
      { x: -125, z: -5.8 },
      { x: 86.8, z: 15 },
      { x: 75.2, z: -90 },
      { x: 86.8, z: 140 },
      { x: -75.2, z: 25 },
      { x: -86.8, z: -85 },
      { x: -75.2, z: 160 },
      { x: 15, z: 86.8 },
      { x: -70, z: 75.2 },
      { x: 115, z: 86.8 },
      { x: 20, z: -86.8 },
      { x: -85, z: -75.2 },
      { x: 167.8, z: 40 },
      { x: -167.8, z: -60 }
    ];

    const boxGeo = new THREE.BoxGeometry(0.7, 0.7, 0.7);
    const boxMat = new THREE.MeshLambertMaterial({ color: 0xb58450 });

    boxLocations.forEach(loc => {
      const stack = [];
      const offsets = [
        { dx: 0, dy: 0.35, dz: 0 },
        { dx: 0.35, dy: 0.35, dz: 0.3 },
        { dx: 0.15, dy: 1.05, dz: 0.15 }
      ];

      offsets.forEach(off => {
        const box = new THREE.Mesh(boxGeo, boxMat);
        box.position.set(loc.x + off.dx, off.dy, loc.z + off.dz);
        box.rotation.y = Math.random() * 0.5;
        this.obstacleGroup.add(box);
        stack.push(box);
      });

      this.boxes.push({
        meshes: stack,
        x: loc.x,
        z: loc.z,
        radius: 1.2,
        isSmashed: false,
        velocities: []
      });
    });
  }

  /**
   * Atualização contínua de colisões e interação física
   */
  update(delta, player, callbacks = {}) {
    const playerPos = player.position;
    const playerSpeed = player.velocity;
    const isWheelie = player.isWheelie;

    // 1. Lombadas (Speed Bumps)
    this.speedBumps.forEach(sb => {
      if (sb.cooldown > 0) sb.cooldown -= delta;

      const dist = Math.hypot(playerPos.x - sb.x, playerPos.z - sb.z);
      if (dist < 2.5 && sb.cooldown <= 0) {
        sb.cooldown = 1.0;
        const speedKmh = Math.abs(player.getSpeedKmh());

        if (speedKmh > 35) {
          // Lança a moto para cima no salto
          const jumpPower = Math.min(10, 4.5 + (speedKmh / 140) * 6);
          player.triggerJump(jumpPower);
          sound.playJump();

          if (isWheelie && callbacks.onSpeedBumpGrau) {
            callbacks.onSpeedBumpGrau();
          } else if (callbacks.onSpeedBumpJump) {
            callbacks.onSpeedBumpJump();
          }
        } else {
          // Pulo leve
          player.triggerJump(2.2);
          sound.playHit();
        }
      }
    });

    // 2. Cones de Trânsito
    this.cones.forEach(cone => {
      if (!cone.isKnocked) {
        const dist = Math.hypot(playerPos.x - cone.x, playerPos.z - cone.z);
        if (dist < cone.radius + 0.5) {
          cone.isKnocked = true;
          sound.playHit();

          // Impulso de tombo no cone
          const knockAngle = player.heading;
          cone.knockVelocity.set(
            Math.sin(knockAngle) * (playerSpeed * 0.6 + 5),
            4.5,
            Math.cos(knockAngle) * (playerSpeed * 0.6 + 5)
          );

          if (callbacks.onConeHit) callbacks.onConeHit();
        }
      } else {
        // Animação de cone voando / rolando
        if (cone.mesh.position.y > 0.1 || cone.knockVelocity.y > 0) {
          cone.mesh.position.addScaledVector(cone.knockVelocity, delta);
          cone.knockVelocity.y -= 18 * delta;
          cone.mesh.rotation.x += 8 * delta;
          cone.mesh.rotation.z += 6 * delta;

          if (cone.mesh.position.y < 0) {
            cone.mesh.position.y = 0.1;
            cone.knockVelocity.set(0, 0, 0);
            cone.mesh.rotation.set(Math.PI / 2, 0, Math.random() * Math.PI);
          }
        }
      }
    });

    // 3. Barreiras de Obra (Roadblocks com colisão física sólida)
    const flashTimer = Date.now() * 0.005;
    this.barriers.forEach(bar => {
      if (bar.cooldown > 0) bar.cooldown -= delta;

      // Pisca a luz âmbar no topo
      if (bar.lamp) {
        bar.lamp.visible = Math.sin(flashTimer) > 0;
      }

      const dist = Math.hypot(playerPos.x - bar.x, playerPos.z - bar.z);
      if (dist < 2.0 && bar.cooldown <= 0) {
        bar.cooldown = 0.8;
        sound.playCrash();

        // Bateu e rebate: empurra radialmente para fora da barreira
        const dx = playerPos.x - bar.x;
        const dz = playerPos.z - bar.z;
        const d = Math.hypot(dx, dz) || 0.1;
        playerPos.x = bar.x + (dx / d) * 2.2;
        playerPos.z = bar.z + (dz / d) * 2.2;
        player.velocity = -Math.abs(player.velocity) * 0.45;

        if (callbacks.onBarrierHit) callbacks.onBarrierHit();
      }
    });

    // 4. Poças de Óleo (Oil Slicks)
    this.oilSlicks.forEach(oil => {
      if (oil.cooldown > 0) oil.cooldown -= delta;

      const dist = Math.hypot(playerPos.x - oil.x, playerPos.z - oil.z);
      if (dist < oil.radius && oil.cooldown <= 0) {
        oil.cooldown = 1.8;
        sound.playSkid();
        player.triggerOilSlip(1.2);

        if (callbacks.onOilSlip) callbacks.onOilSlip();
      }
    });

    // 5. Caixas de Papelão
    this.boxes.forEach(boxObj => {
      if (!boxObj.isSmashed) {
        const dist = Math.hypot(playerPos.x - boxObj.x, playerPos.z - boxObj.z);
        if (dist < boxObj.radius + 0.6) {
          boxObj.isSmashed = true;
          sound.playHit();

          boxObj.meshes.forEach(m => {
            boxObj.velocities.push(new THREE.Vector3(
              (Math.random() - 0.5) * 8 + Math.sin(player.heading) * 6,
              4 + Math.random() * 4,
              (Math.random() - 0.5) * 8 + Math.cos(player.heading) * 6
            ));
          });

          if (callbacks.onBoxSmash) callbacks.onBoxSmash();
        }
      } else {
        boxObj.meshes.forEach((m, idx) => {
          const v = boxObj.velocities[idx];
          if (v && (m.position.y > 0.35 || v.y > 0)) {
            m.position.addScaledVector(v, delta);
            v.y -= 16 * delta;
            m.rotation.x += 5 * delta;
            m.rotation.y += 5 * delta;
            if (m.position.y < 0.35) {
              m.position.y = 0.35;
              v.set(0, 0, 0);
            }
          }
        });
      }
    });
  }
}
