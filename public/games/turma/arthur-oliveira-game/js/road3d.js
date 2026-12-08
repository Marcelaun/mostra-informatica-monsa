// ==========================================
// RODOVIA 3D E CENÁRIO CYBERPUNK (THREE.JS)
// ==========================================

class Road3D {
  constructor(scene) {
    this.scene = scene;
    this.roadWidth = 20; // 4 faixas de 5 unidades cada (-7.5, -2.5, 2.5, 7.5)
    this.segmentLength = 60;
    this.numSegments = 8;
    this.segments = [];

    // Colecionáveis 3D
    this.items = [];
    this.itemSpawnTimer = 0;

    // Prédios da Cidade Cyberpunk
    this.buildings = [];

    this.initRoad();
    this.initCitySkyline();
  }

  getLaneX(laneIndex) {
    // laneIndex de 0 a 3
    const lanes = [-7.5, -2.5, 2.5, 7.5];
    return lanes[laneIndex] || 0;
  }

  initRoad() {
    // Materiais compartilhados
    const asphaltMat = new THREE.MeshStandardMaterial({
      color: 0x0c0d14,
      roughness: 0.8,
      metalness: 0.2
    });

    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const barrierCyanMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff });
    const barrierPinkMat = new THREE.MeshBasicMaterial({ color: 0xff007f });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x22222a, metalness: 0.8 });

    // Cria os segmentos da pista em loop infinito
    for (let i = 0; i < this.numSegments; i++) {
      const segGroup = new THREE.Group();

      // 1. Asfalto Principal
      const roadGeo = new THREE.PlaneGeometry(this.roadWidth, this.segmentLength);
      roadGeo.rotateX(-Math.PI / 2);
      const roadMesh = new THREE.Mesh(roadGeo, asphaltMat);
      segGroup.add(roadMesh);

      // 2. Faixas divisórias da pista
      const stripeGeo = new THREE.PlaneGeometry(0.35, 6);
      stripeGeo.rotateX(-Math.PI / 2);

      const laneDividers = [-5, 0, 5];
      laneDividers.forEach((lx) => {
        for (let sz = -this.segmentLength / 2 + 4; sz < this.segmentLength / 2; sz += 12) {
          const stripe = new THREE.Mesh(stripeGeo, stripeMat);
          stripe.position.set(lx, 0.02, sz);
          segGroup.add(stripe);
        }
      });

      // 3. Guardrails Neon Laterais (Borda Ciano à esquerda, Rosa à direita)
      const railGeo = new THREE.BoxGeometry(0.4, 0.6, this.segmentLength);
      
      const railL = new THREE.Mesh(railGeo, barrierCyanMat);
      railL.position.set(-this.roadWidth / 2 - 0.2, 0.3, 0);
      segGroup.add(railL);

      const railR = new THREE.Mesh(railGeo, barrierPinkMat);
      railR.position.set(this.roadWidth / 2 + 0.2, 0.3, 0);
      segGroup.add(railR);

      // 4. Postes de Luz Neon Laterais
      const lampGeo = new THREE.CylinderGeometry(0.12, 0.15, 6, 8);
      const lampArmGeo = new THREE.BoxGeometry(2.5, 0.15, 0.15);

      const lampL = new THREE.Mesh(lampGeo, postMat);
      lampL.position.set(-this.roadWidth / 2 - 1.5, 3, 0);
      segGroup.add(lampL);

      const armL = new THREE.Mesh(lampArmGeo, postMat);
      armL.position.set(-this.roadWidth / 2 - 0.3, 6, 0);
      segGroup.add(armL);

      const bulbL = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.6), barrierCyanMat);
      bulbL.position.set(-this.roadWidth / 2 + 0.8, 5.9, 0);
      segGroup.add(bulbL);

      // 5. Pórticos / Arcos Neon Elevados ocasionais
      if (i % 2 === 0) {
        const archGroup = new THREE.Group();
        const archPostGeo = new THREE.BoxGeometry(0.6, 9, 0.6);
        const archCrossGeo = new THREE.BoxGeometry(this.roadWidth + 4, 1.2, 0.6);
        
        const p1 = new THREE.Mesh(archPostGeo, postMat);
        p1.position.set(-this.roadWidth / 2 - 1.5, 4.5, 0);
        archGroup.add(p1);

        const p2 = new THREE.Mesh(archPostGeo, postMat);
        p2.position.set(this.roadWidth / 2 + 1.5, 4.5, 0);
        archGroup.add(p2);

        const cross = new THREE.Mesh(archCrossGeo, postMat);
        cross.position.set(0, 8.5, 0);
        archGroup.add(cross);

        // Placa Neon "CYBER TURBO"
        const signGeo = new THREE.BoxGeometry(10, 1.4, 0.2);
        const signMat = new THREE.MeshBasicMaterial({ color: 0xff007f });
        const sign = new THREE.Mesh(signGeo, signMat);
        sign.position.set(0, 8.5, 0.4);
        archGroup.add(sign);

        segGroup.add(archGroup);
      }

      // Posiciona o segmento no eixo Z
      segGroup.position.z = i * this.segmentLength;
      this.scene.add(segGroup);
      this.segments.push(segGroup);
    }
  }

  initCitySkyline() {
    // 50 Prédios Cyberpunk nas laterais da rodovia elevada
    const windowColors = [0x00f3ff, 0xff007f, 0xffe600, 0x9d00ff];

    for (let i = 0; i < 50; i++) {
      const width = 16 + Math.random() * 24;
      const depth = 16 + Math.random() * 24;
      const height = 45 + Math.random() * 110;

      const buildingMat = new THREE.MeshStandardMaterial({
        color: 0x070612,
        roughness: 0.7,
        metalness: 0.3
      });

      const bMesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), buildingMat);

      // Posiciona à esquerda ou direita da rodovia
      const side = Math.random() > 0.5 ? 1 : -1;
      const distFromRoad = this.roadWidth / 2 + 25 + Math.random() * 90;
      bMesh.position.x = side * distFromRoad;
      bMesh.position.y = height / 2 - 15;
      bMesh.position.z = Math.random() * (this.numSegments * this.segmentLength);

      // Borda neon no topo do prédio
      const roofBorderGeo = new THREE.BoxGeometry(width + 0.4, 1.2, depth + 0.4);
      const neonColor = windowColors[Math.floor(Math.random() * windowColors.length)];
      const roofBorderMat = new THREE.MeshBasicMaterial({ color: neonColor });
      const roofBorder = new THREE.Mesh(roofBorderGeo, roofBorderMat);
      roofBorder.position.y = height / 2;
      bMesh.add(roofBorder);

      this.scene.add(bMesh);
      this.buildings.push({ mesh: bMesh, originalZ: bMesh.position.z });
    }
  }

  spawnItems(playerZ) {
    this.itemSpawnTimer++;
    if (this.itemSpawnTimer > 60) {
      this.itemSpawnTimer = 0;
      const lane = Math.floor(Math.random() * 4);
      const laneX = this.getLaneX(lane);

      const roll = Math.random();
      let type = 'coin';
      if (roll < 0.65) type = 'coin';
      else if (roll < 0.80) type = 'nitro';
      else if (roll < 0.92) type = 'shield';
      else type = 'magnet';

      const itemGroup = new THREE.Group();
      itemGroup.position.set(laneX, 1.2, playerZ + 240); // Spawna bem à frente

      if (type === 'coin') {
        const coinGeo = new THREE.CylinderGeometry(0.75, 0.75, 0.2, 16);
        coinGeo.rotateZ(Math.PI / 2);
        const coinMat = new THREE.MeshStandardMaterial({
          color: 0xffd700,
          metalness: 0.9,
          roughness: 0.2,
          emissive: 0x443300
        });
        const coinMesh = new THREE.Mesh(coinGeo, coinMat);
        itemGroup.add(coinMesh);
      } else if (type === 'nitro') {
        const nGeo = new THREE.CylinderGeometry(0.45, 0.45, 1.4, 12);
        const nMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff });
        const nMesh = new THREE.Mesh(nGeo, nMat);
        itemGroup.add(nMesh);
      } else if (type === 'shield') {
        const sGeo = new THREE.IcosahedronGeometry(0.85, 1);
        const sMat = new THREE.MeshBasicMaterial({ color: 0x00ffff, wireframe: true });
        const sMesh = new THREE.Mesh(sGeo, sMat);
        itemGroup.add(sMesh);
      } else if (type === 'magnet') {
        const mGeo = new THREE.TorusGeometry(0.65, 0.2, 8, 16, Math.PI);
        const mMat = new THREE.MeshStandardMaterial({ color: 0xff0044, metalness: 0.8 });
        const mMesh = new THREE.Mesh(mGeo, mMat);
        itemGroup.add(mMesh);
      }

      this.scene.add(itemGroup);
      this.items.push({ group: itemGroup, type: type, lane: lane });
    }
  }

  update(playerZ, playerCar) {
    // Recicla os segmentos da pista para frente conforme o carro avança
    for (const seg of this.segments) {
      if (seg.position.z < playerZ - this.segmentLength * 1.5) {
        seg.position.z += this.numSegments * this.segmentLength;
      }
    }

    // Recicla os prédios
    const totalRoadLength = this.numSegments * this.segmentLength;
    for (const b of this.buildings) {
      if (b.mesh.position.z < playerZ - 60) {
        b.mesh.position.z += totalRoadLength;
      }
    }

    // Spawna e atualiza colecionáveis
    this.spawnItems(playerZ);

    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      item.group.rotation.y += 0.04;
      item.group.position.y = 1.2 + Math.sin(Date.now() * 0.005) * 0.2;

      // Efeito de atração com ímã ativo
      if (item.type === 'coin' && playerCar.magnetTimer > 0) {
        const dx = playerCar.group.position.x - item.group.position.x;
        const dz = playerCar.group.position.z - item.group.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 35) {
          item.group.position.x += (dx / dist) * 0.8;
          item.group.position.z += (dz / dist) * 0.8;
        }
      }

      // Remove itens que ficaram para trás
      if (item.group.position.z < playerZ - 30) {
        this.scene.remove(item.group);
        this.items.splice(i, 1);
      }
    }
  }

  clearItems() {
    for (const item of this.items) {
      this.scene.remove(item.group);
    }
    this.items = [];
    this.itemSpawnTimer = 0;
  }
}
