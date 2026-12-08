/**
 * Moto Entrega 3D - High-Performance City Environment System
 * Otimizado para rodar a 60+ FPS em qualquer computador:
 * - Redução drástica de Draw Calls com InstancedMesh para marcações e postes
 * - Textura procedural de janelas iluminadas (zero malhas extras de janelas)
 * - Iluminação eficiente sem luzes pontuais excessivas
 */

import * as THREE from 'three';

export class City {
  constructor(scene) {
    this.scene = scene;
    this.cityGroup = new THREE.Group();
    this.beaconsGroup = new THREE.Group();
    this.scene.add(this.cityGroup);
    this.scene.add(this.beaconsGroup);

    // Configurações do grid urbano
    this.gridSize = 6; // 6x6 quarteirões (amplo, balanceado e leve)
    this.blockSize = 65; // metros por quarteirão
    this.roadWidth = 16; // largura das vias
    this.totalSpan = this.gridSize * (this.blockSize + this.roadWidth);

    // Lista de prédios e postes para colisão
    this.buildings = [];
    this.poles = [];
    this.ramps = [];

    // Sinalizador ativo de entrega
    this.activeBeacon = null;

    // Horário do dia ('day', 'sunset', 'night')
    this.timeOfDay = 'sunset';

    // Gera textura procedural de janelas uma única vez
    this.windowTexture = this._createWindowTexture();

    this._setupLightingAndFog();
    this._generateRoadNetwork();
    this._generateBuildings();
    this._generateStreetFurniture();
    this._generateRamps();
  }

  _setupLightingAndFog() {
    // Luz ambiente suave
    this.ambientLight = new THREE.AmbientLight(0xffeedd, 0.6);
    this.scene.add(this.ambientLight);

    // Luz solar única (sem sombras dinâmicas caras para máxima taxa de quadros)
    this.sunLight = new THREE.DirectionalLight(0xff9944, 1.4);
    this.sunLight.position.set(100, 140, 80);
    this.scene.add(this.sunLight);

    // Neblina suave
    this.scene.fog = new THREE.FogExp2(0x1a1528, 0.004);
    this.scene.background = new THREE.Color(0x1a1528);

    this.setTimeOfDay('sunset');
  }

  /**
   * Cria uma textura procedural de janelas de arranha-céus leve em Canvas
   */
  _createWindowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Fundo escuro do prédio
    ctx.fillStyle = '#161d2b';
    ctx.fillRect(0, 0, 128, 256);

    // Grade de janelas iluminadas e apagadas
    const rows = 16;
    const cols = 8;
    const w = 10;
    const h = 10;
    const gapX = 6;
    const gapY = 6;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * (w + gapX) + 4;
        const y = r * (h + gapY) + 4;

        const rand = Math.random();
        if (rand < 0.45) {
          ctx.fillStyle = '#ffdf77'; // Janela amarelada
        } else if (rand < 0.65) {
          ctx.fillStyle = '#00f0ff'; // Janela ciano
        } else {
          ctx.fillStyle = '#0a0e17'; // Janela apagada
        }
        ctx.fillRect(x, y, w, h);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 6);
    return tex;
  }

  setTimeOfDay(time) {
    this.timeOfDay = time;

    if (time === 'day') {
      this.scene.background.setHex(0x87ceeb);
      this.scene.fog.color.setHex(0xb0d8f0);
      this.ambientLight.color.setHex(0xffffff);
      this.ambientLight.intensity = 0.9;
      this.sunLight.color.setHex(0xffffff);
      this.sunLight.intensity = 1.4;
      this.sunLight.position.set(80, 160, 60);
    } else if (time === 'sunset') {
      this.scene.background.setHex(0x28122b);
      this.scene.fog.color.setHex(0x361633);
      this.ambientLight.color.setHex(0xffaa77);
      this.ambientLight.intensity = 0.65;
      this.sunLight.color.setHex(0xff6622);
      this.sunLight.intensity = 1.6;
      this.sunLight.position.set(120, 70, 90);
    } else if (time === 'night') {
      this.scene.background.setHex(0x060814);
      this.scene.fog.color.setHex(0x0a0e1c);
      this.ambientLight.color.setHex(0x334466);
      this.ambientLight.intensity = 0.4;
      this.sunLight.color.setHex(0x224488);
      this.sunLight.intensity = 0.5;
      this.sunLight.position.set(40, 100, 40);
    }
  }

  toggleTimeOfDay() {
    const cycle = { day: 'sunset', sunset: 'night', night: 'day' };
    const next = cycle[this.timeOfDay] || 'sunset';
    this.setTimeOfDay(next);
    return next;
  }

  /**
   * Constrói o asfalto contínuo e faixas com InstancedMesh (1 único Draw Call!)
   */
  _generateRoadNetwork() {
    const groundSize = this.totalSpan + 100;

    // Asfalto base escuro (MeshLambertMaterial leve)
    const roadGeo = new THREE.PlaneGeometry(groundSize, groundSize);
    roadGeo.rotateX(-Math.PI / 2);
    const roadMat = new THREE.MeshLambertMaterial({ color: 0x181a20 });
    const ground = new THREE.Mesh(roadGeo, roadMat);
    ground.position.y = -0.01;
    this.cityGroup.add(ground);

    this._addInstancedRoadMarkings();
  }

  _addInstancedRoadMarkings() {
    const step = this.blockSize + this.roadWidth;
    const halfSpan = (this.gridSize * step) / 2;

    // Coleta matrizes para todas as faixas amarelas
    const dashTransforms = [];
    const dummy = new THREE.Object3D();

    for (let i = 0; i <= this.gridSize; i++) {
      const coord = -halfSpan + i * step;

      // Horizontais
      for (let x = -halfSpan; x < halfSpan; x += 14) {
        dummy.position.set(x + 3.5, 0.01, coord);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.set(7, 0.3, 1);
        dummy.updateMatrix();
        dashTransforms.push(dummy.matrix.clone());
      }

      // Verticais
      for (let z = -halfSpan; z < halfSpan; z += 14) {
        dummy.position.set(coord, 0.01, z + 3.5);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.set(0.3, 7, 1);
        dummy.updateMatrix();
        dashTransforms.push(dummy.matrix.clone());
      }
    }

    // InstancedMesh para TODAS as faixas amarelas (1 única chamada de render!)
    const dashGeo = new THREE.PlaneGeometry(1, 1);
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xffcc00 });
    const dashInstanced = new THREE.InstancedMesh(dashGeo, dashMat, dashTransforms.length);

    dashTransforms.forEach((matrix, idx) => {
      dashInstanced.setMatrixAt(idx, matrix);
    });
    dashInstanced.instanceMatrix.needsUpdate = true;
    this.cityGroup.add(dashInstanced);

    // Faixas de Pedestres instanciadas
    const stripeTransforms = [];
    for (let i = 0; i <= this.gridSize; i++) {
      const coord = -halfSpan + i * step;
      for (let j = 0; j <= this.gridSize; j++) {
        const crossX = -halfSpan + j * step;
        const crossZ = coord;

        // Faixa vertical
        for (let s = -2.5; s <= 2.5; s += 1.2) {
          dummy.position.set(crossX + this.roadWidth / 2 + 2, 0.015, crossZ + s);
          dummy.rotation.set(-Math.PI / 2, 0, 0);
          dummy.scale.set(4.5, 0.8, 1);
          dummy.updateMatrix();
          stripeTransforms.push(dummy.matrix.clone());
        }

        // Faixa horizontal
        for (let s = -2.5; s <= 2.5; s += 1.2) {
          dummy.position.set(crossX + s, 0.015, crossZ + this.roadWidth / 2 + 2);
          dummy.rotation.set(-Math.PI / 2, 0, 0);
          dummy.scale.set(0.8, 4.5, 1);
          dummy.updateMatrix();
          stripeTransforms.push(dummy.matrix.clone());
        }
      }
    }

    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const stripeInstanced = new THREE.InstancedMesh(dashGeo, stripeMat, stripeTransforms.length);
    stripeTransforms.forEach((mat, idx) => {
      stripeInstanced.setMatrixAt(idx, mat);
    });
    stripeInstanced.instanceMatrix.needsUpdate = true;
    this.cityGroup.add(stripeInstanced);
  }

  /**
   * Constrói quarteirões com arranha-céus otimizados
   */
  _generateBuildings() {
    const step = this.blockSize + this.roadWidth;
    const halfSpan = (this.gridSize * step) / 2;

    const buildingMat = new THREE.MeshLambertMaterial({
      map: this.windowTexture,
      color: 0x90a0b8
    });

    const sidewalkGeo = new THREE.BoxGeometry(this.blockSize, 0.35, this.blockSize);
    const sidewalkMat = new THREE.MeshLambertMaterial({ color: 0x242833 });

    const neonTexts = ['PIZZA 24H', 'CYBER BURGER', 'MOTO PEÇAS', 'SUSHI DRIVE', 'HOTEL PLAZA', 'FARMÁCIA'];
    let neonIdx = 0;

    for (let gx = 0; gx < this.gridSize; gx++) {
      for (let gz = 0; gz < this.gridSize; gz++) {
        const blockCenterX = -halfSpan + gx * step + step / 2;
        const blockCenterZ = -halfSpan + gz * step + step / 2;

        // Calçada
        const sidewalk = new THREE.Mesh(sidewalkGeo, sidewalkMat);
        sidewalk.position.set(blockCenterX, 0.17, blockCenterZ);
        this.cityGroup.add(sidewalk);

        // 2 a 4 prédios por quarteirão
        const subBuildings = [
          { dx: -14, dz: -14, w: 28, d: 28 },
          { dx: 14, dz: -14, w: 26, d: 28 },
          { dx: -14, dz: 14, w: 28, d: 26 },
          { dx: 14, dz: 14, w: 26, d: 26 }
        ];

        subBuildings.forEach(sub => {
          const distFromCenter = Math.hypot(blockCenterX, blockCenterZ);
          const height = Math.max(22, 110 - distFromCenter * 0.35 + (Math.random() * 30 - 15));

          const bGeo = new THREE.BoxGeometry(sub.w, height, sub.d);
          const building = new THREE.Mesh(bGeo, buildingMat);
          const bX = blockCenterX + sub.dx;
          const bZ = blockCenterZ + sub.dz;
          building.position.set(bX, height / 2 + 0.35, bZ);
          this.cityGroup.add(building);

          // Bounding box para colisão
          this.buildings.push({
            minX: bX - sub.w / 2 - 0.5,
            maxX: bX + sub.w / 2 + 0.5,
            minZ: bZ - sub.d / 2 - 0.5,
            maxZ: bZ + sub.d / 2 + 0.5
          });

          // Placa Neon nos prédios altos
          if (height > 50 && Math.random() < 0.25) {
            const text = neonTexts[neonIdx % neonTexts.length];
            neonIdx++;
            this._createOptimizedNeonSign(bX, height * 0.7, bZ + sub.d / 2 + 0.4, text);
          }
        });
      }
    }
  }

  _createOptimizedNeonSign(x, y, z, text) {
    const colorHex = Math.random() < 0.5 ? 0x00f0ff : 0xff0055;
    const boardGeo = new THREE.BoxGeometry(14, 4, 0.3);
    const boardMat = new THREE.MeshBasicMaterial({ color: colorHex });
    const board = new THREE.Mesh(boardGeo, boardMat);
    board.position.set(x, y, z);
    this.cityGroup.add(board);
  }

  /**
   * Postes com InstancedMesh (1 Draw Call para os postes, 1 para as lâmpadas)
   * Sem luzes pontuais dinâmicas pesadas!
   */
  _generateStreetFurniture() {
    const step = this.blockSize + this.roadWidth;
    const halfSpan = (this.gridSize * step) / 2;

    const dummy = new THREE.Object3D();
    const poleTransforms = [];
    const bulbTransforms = [];

    for (let gx = 0; gx <= this.gridSize; gx++) {
      for (let gz = 0; gz <= this.gridSize; gz++) {
        const cx = -halfSpan + gx * step;
        const cz = -halfSpan + gz * step;

        // Postes colocados na guia da calçada nas esquinas dos cruzamentos
        const cornerOffsets = [
          { dx: 8.8, dz: 8.8 },
          { dx: -8.8, dz: 8.8 },
          { dx: 8.8, dz: -8.8 },
          { dx: -8.8, dz: -8.8 }
        ];

        cornerOffsets.forEach(off => {
          const px = cx + off.dx;
          const pz = cz + off.dz;
          if (Math.abs(px) <= halfSpan + 10 && Math.abs(pz) <= halfSpan + 10) {
            dummy.position.set(px, 3.75, pz);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            poleTransforms.push(dummy.matrix.clone());

            dummy.position.set(px, 7.5, pz);
            dummy.updateMatrix();
            bulbTransforms.push(dummy.matrix.clone());

            // Registra para colisão física sólida! (o poste não é transpassável)
            this.poles.push({ x: px, z: pz, radius: 0.55 });
          }
        });
      }
    }

    const poleGeo = new THREE.CylinderGeometry(0.18, 0.22, 7.5, 8);
    const poleMat = new THREE.MeshLambertMaterial({ color: 0x333945 });
    const poleInstanced = new THREE.InstancedMesh(poleGeo, poleMat, poleTransforms.length);
    poleTransforms.forEach((m, idx) => poleInstanced.setMatrixAt(idx, m));
    poleInstanced.instanceMatrix.needsUpdate = true;
    this.cityGroup.add(poleInstanced);

    const bulbGeo = new THREE.SphereGeometry(0.4, 8, 8);
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff0aa });
    const bulbInstanced = new THREE.InstancedMesh(bulbGeo, bulbMat, bulbTransforms.length);
    bulbTransforms.forEach((m, idx) => bulbInstanced.setMatrixAt(idx, m));
    bulbInstanced.instanceMatrix.needsUpdate = true;
    this.cityGroup.add(bulbInstanced);
  }

  _generateRamps() {
    const rampLocations = [
      { x: -60, z: 0, rot: 0 },
      { x: 60, z: -70, rot: Math.PI / 2 },
      { x: 0, z: 90, rot: Math.PI },
      { x: -110, z: -110, rot: -Math.PI / 4 }
    ];

    const rampGeo = new THREE.BoxGeometry(6, 2.2, 10);
    rampGeo.rotateX(0.22);
    const rampMat = new THREE.MeshLambertMaterial({ color: 0xff5500 });

    rampLocations.forEach(loc => {
      const ramp = new THREE.Mesh(rampGeo, rampMat);
      ramp.position.set(loc.x, 0.8, loc.z);
      ramp.rotation.y = loc.rot;
      this.cityGroup.add(ramp);

      this.ramps.push({ x: loc.x, z: loc.z, radius: 5 });
    });
  }

  /**
   * Sinalizador visual 3D (Feixe alto + anel pulsante no chão)
   */
  setTargetBeacon(x, z, type = 'pickup') {
    while (this.beaconsGroup.children.length > 0) {
      const obj = this.beaconsGroup.children[0];
      this.beaconsGroup.remove(obj);
    }

    const isPickup = type === 'pickup';
    const colorHex = isPickup ? 0x00f0ff : 0x00ff88;

    // Feixe vertical
    const beamGeo = new THREE.CylinderGeometry(0.4, 0.9, 90, 8);
    const beamMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.4
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(x, 45, z);
    this.beaconsGroup.add(beam);

    // Anel pulsante
    const ringGeo = new THREE.RingGeometry(2.5, 3.2, 16);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(x, 0.08, z);
    this.beaconsGroup.add(ring);

    this.activeBeacon = { x, z, beam, ring, type };
  }

  update(delta) {
    if (this.activeBeacon && this.activeBeacon.ring) {
      const scale = 1 + Math.sin(Date.now() * 0.006) * 0.18;
      this.activeBeacon.ring.scale.set(scale, scale, scale);
      this.activeBeacon.ring.rotation.z += delta * 1.2;
    }
  }

  /**
   * Verifica colisão física tanto com prédios quanto com postes de rua
   */
  checkCollision(x, z, radius = 0.8) {
    // 1. Postes de iluminação pública (verificados com alta precisão)
    for (let i = 0; i < this.poles.length; i++) {
      const p = this.poles[i];
      const dist = Math.hypot(x - p.x, z - p.z);
      if (dist < radius + p.radius) {
        return { hit: true, type: 'pole', x: p.x, z: p.z, radius: p.radius };
      }
    }

    // 2. Prédios da cidade
    for (let i = 0; i < this.buildings.length; i++) {
      const b = this.buildings[i];
      if (
        x + radius > b.minX &&
        x - radius < b.maxX &&
        z + radius > b.minZ &&
        z - radius < b.maxZ
      ) {
        return { hit: true, type: 'building', obj: b };
      }
    }

    return null;
  }

  getRandomRoadPosition() {
    const step = this.blockSize + this.roadWidth;
    const halfSpan = (this.gridSize * step) / 2;

    const gx = Math.floor(Math.random() * (this.gridSize - 1));
    const gz = Math.floor(Math.random() * (this.gridSize - 1));

    const isHorizontal = Math.random() < 0.5;
    if (isHorizontal) {
      const z = -halfSpan + gz * step;
      const x = -halfSpan + Math.random() * (this.gridSize * step);
      return { x, z };
    } else {
      const x = -halfSpan + gx * step;
      const z = -halfSpan + Math.random() * (this.gridSize * step);
      return { x, z };
    }
  }
}
