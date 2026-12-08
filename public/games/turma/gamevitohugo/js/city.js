/**
 * AMBIENTE DA CIDADE E QUEBRADA (ESTILO BRASIL)
 * Pista infinita com asfalto, calçadas, postes de luz de sódio,
 * sobrados e casas coloridas, lombadas (quebra-molas), rampas
 * e trânsito com carros e viatura de polícia.
 */

class CityEnvironment {
  constructor(scene) {
    this.scene = scene;
    this.roadChunks = [];
    this.chunkLength = 120;
    this.numChunks = 4;
    this.roadWidth = 14;

    this.obstacles = []; // Lombadas e rampas
    this.trafficCars = []; // Carros civis e polícia
    this.policeCar = null;

    this.initChunks();
  }

  initChunks() {
    for (let i = 0; i < this.numChunks; i++) {
      const zOffset = -i * this.chunkLength;
      this.createChunk(zOffset);
    }
  }

  createChunk(zPos) {
    const chunkGroup = new THREE.Group();
    chunkGroup.position.z = zPos;

    // 1. ASFALTO
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x1a1e24,
      roughness: 0.85
    });
    const roadGeo = new THREE.PlaneGeometry(this.roadWidth, this.chunkLength);
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.receiveShadow = true;
    chunkGroup.add(road);

    // Linha Central Amarela Dupla
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    const dashLength = 4;
    const gapLength = 3;
    const numDashes = Math.floor(this.chunkLength / (dashLength + gapLength));

    for (let d = 0; d < numDashes; d++) {
      const zLine = -this.chunkLength / 2 + d * (dashLength + gapLength) + dashLength / 2;
      const stripeGeo = new THREE.PlaneGeometry(0.18, dashLength);

      const stripe1 = new THREE.Mesh(stripeGeo, lineMat);
      stripe1.rotation.x = -Math.PI / 2;
      stripe1.position.set(-0.25, 0.01, zLine);
      chunkGroup.add(stripe1);

      const stripe2 = new THREE.Mesh(stripeGeo, lineMat);
      stripe2.rotation.x = -Math.PI / 2;
      stripe2.position.set(0.25, 0.01, zLine);
      chunkGroup.add(stripe2);
    }

    // 2. CALÇADAS E MEIO-FIO
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
    const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });

    [-1, 1].forEach((side) => {
      // Meio-fio pintado de branco
      const curbGeo = new THREE.BoxGeometry(0.5, 0.22, this.chunkLength);
      const curb = new THREE.Mesh(curbGeo, curbMat);
      curb.position.set(side * (this.roadWidth / 2 + 0.25), 0.11, 0);
      chunkGroup.add(curb);

      // Calçada
      const swGeo = new THREE.BoxGeometry(4.5, 0.2, this.chunkLength);
      const sw = new THREE.Mesh(swGeo, sidewalkMat);
      sw.position.set(side * (this.roadWidth / 2 + 2.75), 0.1, 0);
      chunkGroup.add(sw);

      // Postes de Luz Iluminação Noturna (Sódio)
      const numPoles = 3;
      for (let p = 0; p < numPoles; p++) {
        const poleZ = -this.chunkLength / 2 + (p + 0.5) * (this.chunkLength / numPoles);
        this.createStreetLight(chunkGroup, side * (this.roadWidth / 2 + 1.2), poleZ, side);
      }

      // Casas e Sobrados de Quebrada
      const numHouses = 5;
      for (let h = 0; h < numHouses; h++) {
        const houseZ = -this.chunkLength / 2 + (h + 0.5) * (this.chunkLength / numHouses);
        this.createFavelaHouse(chunkGroup, side * (this.roadWidth / 2 + 7.5), houseZ, side);
      }
    });

    // 3. ELEMENTOS DE PISTA: Lombada (Quebra-mola) ou Rampa
    if (Math.random() > 0.4) {
      if (Math.random() > 0.5) {
        this.createSpeedBump(chunkGroup, 0, (Math.random() - 0.5) * (this.chunkLength - 30));
      } else {
        this.createJumpRamp(chunkGroup, (Math.random() > 0.5 ? 2.8 : -2.8), (Math.random() - 0.5) * (this.chunkLength - 30));
      }
    }

    this.scene.add(chunkGroup);
    this.roadChunks.push(chunkGroup);
  }

  // Cria poste de luz com foco amarelo aconchegante
  createStreetLight(parent, x, z, side) {
    const poleGroup = new THREE.Group();
    poleGroup.position.set(x, 0, z);

    const metalMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8 });
    const postGeo = new THREE.CylinderGeometry(0.1, 0.14, 7, 8);
    const post = new THREE.Mesh(postGeo, metalMat);
    post.position.y = 3.5;
    poleGroup.add(post);

    // Braço curvado do poste
    const armGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.5, 8);
    const arm = new THREE.Mesh(armGeo, metalMat);
    arm.position.set(-side * 0.9, 7, 0);
    arm.rotation.z = side * 1.1;
    poleGroup.add(arm);

    // Luminária
    const lampGeo = new THREE.BoxGeometry(0.4, 0.15, 0.7);
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
    const lamp = new THREE.Mesh(lampGeo, lampMat);
    lamp.position.set(-side * 1.8, 6.8, 0);
    poleGroup.add(lamp);

    parent.add(poleGroup);
  }

  // Casas e sobrados da quebrada (tijolo aparente, azul, amarelo, verde)
  createFavelaHouse(parent, x, z, side) {
    const houseGroup = new THREE.Group();
    houseGroup.position.set(x, 0, z);

    const colors = [0xd97706, 0x0284c7, 0x16a34a, 0xb45309, 0x9333ea, 0x64748b, 0xe11d48];
    const wallColor = colors[Math.floor(Math.random() * colors.length)];
    const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.9 });

    const width = 6.5 + Math.random() * 2;
    const depth = 8 + Math.random() * 4;
    const height = 4.5 + Math.random() * 6; // 1 a 3 andares

    const buildingGeo = new THREE.BoxGeometry(width, height, depth);
    const building = new THREE.Mesh(buildingGeo, wallMat);
    building.position.y = height / 2;
    building.castShadow = true;
    building.receiveShadow = true;
    houseGroup.add(building);

    // Janelas iluminadas
    const winMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const numWins = Math.floor(height / 2.5);
    for (let w = 1; w <= numWins; w++) {
      const winGeo = new THREE.PlaneGeometry(1.0, 1.2);
      const win = new THREE.Mesh(winGeo, winMat);
      win.position.set(-side * (width / 2 + 0.02), w * 2.3, 0);
      win.rotation.y = side * (Math.PI / 2);
      houseGroup.add(win);
    }

    // Caixa d'água no teto (clássica azul de quebrada)
    const tankGeo = new THREE.CylinderGeometry(0.9, 0.8, 1.1, 12);
    const tankMat = new THREE.MeshStandardMaterial({ color: 0x0284c7 });
    const waterTank = new THREE.Mesh(tankGeo, tankMat);
    waterTank.position.set(0, height + 0.55, 0);
    houseGroup.add(waterTank);

    parent.add(houseGroup);
  }

  // Lombada (Quebra-mola) com faixas amarelas
  createSpeedBump(parent, x, z) {
    const bumpGeo = new THREE.CylinderGeometry(0.18, 0.18, this.roadWidth - 1, 16, 1, false, 0, Math.PI);
    const bumpMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.8 });
    const bump = new THREE.Mesh(bumpGeo, bumpMat);
    bump.position.set(x, 0.05, z);
    bump.rotation.z = Math.PI / 2;
    bump.userData = { type: 'bump', radius: 0.18 };
    parent.add(bump);
  }

  // Rampa de salto
  createJumpRamp(parent, x, z) {
    const rampGeo = new THREE.BoxGeometry(2.6, 0.8, 3.5);
    const rampMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 });
    const ramp = new THREE.Mesh(rampGeo, rampMat);
    ramp.position.set(x, 0.35, z);
    ramp.rotation.x = 0.22; // Inclinação da rampa
    ramp.userData = { type: 'ramp' };
    parent.add(ramp);
  }

  // Atualização contínua do mundo relativo à posição da moto
  update(motoZ) {
    // Recicla chunks que ficaram para trás
    this.roadChunks.forEach((chunk) => {
      if (chunk.position.z - motoZ > this.chunkLength) {
        // Encontra o chunk mais distante à frente
        let minZ = 0;
        this.roadChunks.forEach((c) => {
          if (c.position.z < minZ) minZ = c.position.z;
        });
        chunk.position.z = minZ - this.chunkLength;
      }
    });

    // Atualiza carros de trânsito
    this.updateTraffic(motoZ);
  }

  // Gera e atualiza trânsito (carros para desviar no grau)
  spawnCar(motoZ) {
    if (this.trafficCars.length >= 5) return;

    const carGroup = new THREE.Group();
    const isPolice = Math.random() < 0.25;

    const colors = [0xffffff, 0x111111, 0x94a3b8, 0xdc2626];
    const carColor = isPolice ? 0xffffff : colors[Math.floor(Math.random() * colors.length)];
    const carMat = new THREE.MeshStandardMaterial({ color: carColor, roughness: 0.3, metalness: 0.6 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.1 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111111 });

    // Chassi do carro
    const bodyGeo = new THREE.BoxGeometry(2.1, 0.8, 4.4);
    const body = new THREE.Mesh(bodyGeo, carMat);
    body.position.y = 0.6;
    carGroup.add(body);

    // Cabine com vidros
    const cabGeo = new THREE.BoxGeometry(1.8, 0.7, 2.4);
    const cab = new THREE.Mesh(cabGeo, glassMat);
    cab.position.set(0, 1.25, -0.3);
    carGroup.add(cab);

    // Giroflex da viatura
    if (isPolice) {
      const barGeo = new THREE.BoxGeometry(1.2, 0.18, 0.35);
      const barMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      const siren = new THREE.Mesh(barGeo, barMat);
      siren.position.set(0, 1.68, -0.3);
      siren.name = 'siren';
      carGroup.add(siren);
      carGroup.userData.isPolice = true;
    }

    // Rodas
    const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.25, 14);
    [-0.95, 0.95].forEach((wx) => {
      [-1.3, 1.3].forEach((wz) => {
        const wheel = new THREE.Mesh(wheelGeo, tireMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, 0.35, wz);
        carGroup.add(wheel);
      });
    });

    // Posição na pista (pistas: -3.5, 3.5)
    const lanes = [-3.8, -1.3, 1.3, 3.8];
    const laneX = lanes[Math.floor(Math.random() * lanes.length)];
    carGroup.position.set(laneX, 0, motoZ - (80 + Math.random() * 80));

    carGroup.userData.speed = 10 + Math.random() * 12; // Anda na mesma direção mais devagar
    this.scene.add(carGroup);
    this.trafficCars.push(carGroup);
  }

  updateTraffic(motoZ) {
    if (Math.random() < 0.02) {
      this.spawnCar(motoZ);
    }

    for (let i = this.trafficCars.length - 1; i >= 0; i--) {
      const car = this.trafficCars[i];
      // Carro anda para frente (z negativo)
      car.position.z -= car.userData.speed * 0.016;

      // Giroflex piscando se for polícia
      if (car.userData.isPolice) {
        const siren = car.getObjectByName('siren');
        if (siren) {
          const t = Date.now() * 0.01;
          siren.material.color.setHex(Math.sin(t) > 0 ? 0xef233c : 0x00b4d8);
        }
      }

      // Remove se ficou muito para trás da moto
      if (car.position.z - motoZ > 40) {
        this.scene.remove(car);
        this.trafficCars.splice(i, 1);
      }
    }
  }
}

window.CityEnvironment = CityEnvironment;
