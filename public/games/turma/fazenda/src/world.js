/* ============================================================
   FAZENDA VALE VERDE 3D - CONSTRUÇÃO DO CENÁRIO 3D
   Casinha, celeiro, moinho animado, lago, cercados, árvores e iluminação
   ============================================================ */

import * as THREE from 'three';

export class FarmWorld {
  constructor(scene) {
    this.scene = scene;
    this.windmillBlades = null;
    this.chimneySmoke = [];
    this.fireflies = null;
    this.waterMesh = null;
    this.duckMesh = null;
    this.interactiveObjects = []; // Para detecção de clique/proximidade (poço, baú, etc)

    this.createLights();
    this.createTerrain();
    this.createFarmhouse();
    this.createBarn();
    this.createWindmill();
    this.createPond();
    this.createWell();
    this.createShippingBin();
    this.createFences();
    this.createFruitTrees();
    this.createDecorations();
    this.createFireflies();
  }

  createLights() {
    // Luz Hemisférica ambiente suave
    this.hemiLight = new THREE.HemisphereLight(0xfff5db, 0x3d6b35, 0.7);
    this.scene.add(this.hemiLight);

    // Sol / Lua direcional com sombras
    this.sunLight = new THREE.DirectionalLight(0xfffaed, 1.2);
    this.sunLight.position.set(40, 60, 30);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 160;
    const d = 50;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    // Lanterna aconchegante da varanda da casa
    this.porchLight = new THREE.PointLight(0xffaa44, 1.5, 12, 1.5);
    this.porchLight.position.set(-10, 3.2, -8);
    this.scene.add(this.porchLight);
  }

  createTerrain() {
    // Chão principal verdejante
    const groundGeo = new THREE.PlaneGeometry(120, 120, 32, 32);
    // Leve ondulação nos vértices
    const pos = groundGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const distFromCenter = Math.sqrt(x * x + y * y);
      // Mantém o centro plano para a fazenda e eleva colinas suaves nas bordas
      if (distFromCenter > 25) {
        const z = Math.sin(x * 0.1) * Math.cos(y * 0.1) * 1.5 + (distFromCenter - 25) * 0.08;
        pos.setZ(i, z);
      }
    }
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x589838,
      roughness: 0.85,
      metalness: 0.05
    });
    this.ground = new THREE.Mesh(groundGeo, groundMat);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    // Caminho de terra batida conectando a casa ao celeiro e horta
    const pathGeo = new THREE.PlaneGeometry(5, 36);
    const pathMat = new THREE.MeshStandardMaterial({
      color: 0xa9885c,
      roughness: 0.95
    });
    const path = new THREE.Mesh(pathGeo, pathMat);
    path.rotation.x = -Math.PI / 2;
    path.position.set(0, 0.02, 0);
    path.receiveShadow = true;
    this.scene.add(path);

    // Ramal de caminho para a casa
    const housePath = new THREE.Mesh(new THREE.PlaneGeometry(12, 4), pathMat);
    housePath.rotation.x = -Math.PI / 2;
    housePath.position.set(-6, 0.02, -14);
    housePath.receiveShadow = true;
    this.scene.add(housePath);
  }

  createFarmhouse() {
    const houseGroup = new THREE.Group();
    houseGroup.position.set(-14, 0, -16);

    // Base de pedra
    const baseGeo = new THREE.BoxGeometry(9.4, 0.8, 7.4);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x808080, roughness: 0.9 });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = 0.4;
    base.castShadow = true;
    base.receiveShadow = true;
    houseGroup.add(base);

    // Paredes de madeira da casa
    const wallsGeo = new THREE.BoxGeometry(9, 4.5, 7);
    const wallsMat = new THREE.MeshStandardMaterial({ color: 0xc89d6c, roughness: 0.8 });
    const walls = new THREE.Mesh(wallsGeo, wallsMat);
    walls.position.y = 0.8 + 2.25;
    walls.castShadow = true;
    walls.receiveShadow = true;
    houseGroup.add(walls);

    // Telhado triangular inclinado
    const roofGeo = new THREE.ConeGeometry(6.6, 3.2, 4);
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x9b2c2c, roughness: 0.7 });
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.y = 0.8 + 4.5 + 1.6;
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.15, 1, 0.9);
    roof.castShadow = true;
    houseGroup.add(roof);

    // Chaminé de tijolo
    const chimneyGeo = new THREE.BoxGeometry(1, 4, 1);
    const chimneyMat = new THREE.MeshStandardMaterial({ color: 0x742a2a, roughness: 0.9 });
    const chimney = new THREE.Mesh(chimneyGeo, chimneyMat);
    chimney.position.set(2.4, 6.2, 1.2);
    chimney.castShadow = true;
    houseGroup.add(chimney);

    // Porta acolhedora com maçaneta dourada
    const doorGeo = new THREE.BoxGeometry(1.6, 2.6, 0.2);
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x4a2e1b, roughness: 0.8 });
    const door = new THREE.Mesh(doorGeo, doorMat);
    door.position.set(1, 0.8 + 1.3, 3.52);
    houseGroup.add(door);

    const knobGeo = new THREE.SphereGeometry(0.1, 8, 8);
    const knobMat = new THREE.MeshStandardMaterial({ color: 0xf6e05e, metalness: 0.8, roughness: 0.2 });
    const knob = new THREE.Mesh(knobGeo, knobMat);
    knob.position.set(1.5, 0.8 + 1.3, 3.65);
    houseGroup.add(knob);

    // Janelas iluminadas quentes
    const windowMat = new THREE.MeshStandardMaterial({
      color: 0xffe082,
      emissive: 0xffb74d,
      emissiveIntensity: 0.6,
      roughness: 0.3
    });
    const winGeo = new THREE.BoxGeometry(1.4, 1.4, 0.15);
    const win1 = new THREE.Mesh(winGeo, windowMat);
    win1.position.set(-2.2, 0.8 + 2.2, 3.52);
    houseGroup.add(win1);

    // Pequeno alpendre de madeira
    const porchFloorGeo = new THREE.BoxGeometry(4.2, 0.2, 2.2);
    const porchMat = new THREE.MeshStandardMaterial({ color: 0x8d5b4c });
    const porch = new THREE.Mesh(porchFloorGeo, porchMat);
    porch.position.set(1, 0.7, 4.4);
    porch.receiveShadow = true;
    houseGroup.add(porch);

    // Pilares do alpendre
    const pillarGeo = new THREE.CylinderGeometry(0.12, 0.12, 2.4);
    const p1 = new THREE.Mesh(pillarGeo, porchMat);
    p1.position.set(-0.8, 0.8 + 1.2, 5.2);
    const p2 = new THREE.Mesh(pillarGeo, porchMat);
    p2.position.set(2.8, 0.8 + 1.2, 5.2);
    houseGroup.add(p1, p2);

    this.scene.add(houseGroup);
    this.houseGroup = houseGroup;
  }

  createBarn() {
    const barnGroup = new THREE.Group();
    barnGroup.position.set(16, 0, -12);

    // Corpo principal vermelho do celeiro
    const barnWallsGeo = new THREE.BoxGeometry(11, 6, 8.5);
    const barnWallsMat = new THREE.MeshStandardMaterial({ color: 0x9e2a2b, roughness: 0.75 });
    const barnWalls = new THREE.Mesh(barnWallsGeo, barnWallsMat);
    barnWalls.position.y = 3;
    barnWalls.castShadow = true;
    barnWalls.receiveShadow = true;
    barnGroup.add(barnWalls);

    // Telhado de celeiro estilo holandês
    const barnRoofGeo = new THREE.CylinderGeometry(4.8, 4.8, 11.4, 6, 1, false, 0, Math.PI);
    const barnRoofMat = new THREE.MeshStandardMaterial({ color: 0x3d3a45, roughness: 0.8 });
    const barnRoof = new THREE.Mesh(barnRoofGeo, barnRoofMat);
    barnRoof.position.y = 6;
    barnRoof.rotation.z = Math.PI / 2;
    barnRoof.castShadow = true;
    barnGroup.add(barnRoof);

    // Portas brancas duplas com travessas em "X"
    const doorFrameMat = new THREE.MeshStandardMaterial({ color: 0xf7fafc });
    const barnDoor = new THREE.Mesh(new THREE.BoxGeometry(3.6, 4, 0.2), doorFrameMat);
    barnDoor.position.set(0, 2, 4.3);
    barnGroup.add(barnDoor);

    // Silo cilíndrico ao lado do celeiro
    const siloGeo = new THREE.CylinderGeometry(2, 2, 8, 16);
    const siloMat = new THREE.MeshStandardMaterial({ color: 0xb83280, roughness: 0.7 });
    const silo = new THREE.Mesh(siloGeo, siloMat);
    silo.position.set(-7, 4, 0);
    silo.castShadow = true;
    barnGroup.add(silo);

    const domeGeo = new THREE.SphereGeometry(2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const dome = new THREE.Mesh(domeGeo, siloMat);
    dome.position.set(-7, 8, 0);
    barnGroup.add(dome);

    this.scene.add(barnGroup);
  }

  createWindmill() {
    const wmGroup = new THREE.Group();
    wmGroup.position.set(22, 0, 10);

    // Torre cônica do moinho
    const towerGeo = new THREE.CylinderGeometry(2.4, 3.6, 12, 8);
    const towerMat = new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.85 });
    const tower = new THREE.Mesh(towerGeo, towerMat);
    tower.position.y = 6;
    tower.castShadow = true;
    tower.receiveShadow = true;
    wmGroup.add(tower);

    // Cúpula do topo
    const capGeo = new THREE.ConeGeometry(2.8, 2.5, 8);
    const capMat = new THREE.MeshStandardMaterial({ color: 0x7c3a27, roughness: 0.7 });
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = 12 + 1.25;
    cap.castShadow = true;
    wmGroup.add(cap);

    // Eixo das pás
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.2), new THREE.MeshStandardMaterial({ color: 0x4a3424 }));
    axle.position.set(0, 11.5, 2.8);
    axle.rotation.x = Math.PI / 2;
    wmGroup.add(axle);

    // Pás giratórias
    this.windmillBlades = new THREE.Group();
    this.windmillBlades.position.set(0, 11.5, 3.4);

    const bladeGeo = new THREE.BoxGeometry(0.9, 5.5, 0.08);
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xfaf5ee, roughness: 0.6 });

    for (let i = 0; i < 4; i++) {
      const bladeMesh = new THREE.Mesh(bladeGeo, bladeMat);
      bladeMesh.position.y = 2.8;
      const pivot = new THREE.Group();
      pivot.rotation.z = (i * Math.PI) / 2;
      pivot.add(bladeMesh);
      this.windmillBlades.add(pivot);
    }
    wmGroup.add(this.windmillBlades);

    this.scene.add(wmGroup);
  }

  createPond() {
    const pondGroup = new THREE.Group();
    pondGroup.position.set(-18, 0.04, 12);

    // Água azul translúcida
    const waterGeo = new THREE.CircleGeometry(5.5, 32);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x3182ce,
      roughness: 0.1,
      metalness: 0.2,
      transparent: true,
      opacity: 0.85
    });
    this.waterMesh = new THREE.Mesh(waterGeo, waterMat);
    this.waterMesh.rotation.x = -Math.PI / 2;
    this.waterMesh.receiveShadow = true;
    pondGroup.add(this.waterMesh);

    // Pedrinhas contornando a lagoa
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x718096, roughness: 0.9 });
    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2;
      const dist = 5.4 + Math.sin(i * 3) * 0.4;
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.35 + Math.random() * 0.35, 1),
        rockMat
      );
      rock.position.set(Math.cos(angle) * dist, 0.2, Math.sin(angle) * dist);
      rock.scale.set(1 + Math.random() * 0.4, 0.6, 1 + Math.random() * 0.4);
      rock.castShadow = true;
      pondGroup.add(rock);
    }

    // Vitórias-régias com florzinhas
    const lilyMat = new THREE.MeshStandardMaterial({ color: 0x38a169 });
    const flowerMat = new THREE.MeshStandardMaterial({ color: 0xf687b3 });
    [[-1.8, 1.2], [2.1, -1.4], [0.5, 2.5]].forEach(([lx, lz]) => {
      const lily = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.04, 12), lilyMat);
      lily.position.set(lx, 0.06, lz);
      const flower = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), flowerMat);
      flower.position.set(lx, 0.18, lz);
      pondGroup.add(lily, flower);
    });

    // Pato fofinho boiando na água
    const duckGroup = new THREE.Group();
    duckGroup.position.set(0.8, 0.15, -0.6);
    // Corpo amarelo
    const duckBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.4, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xf6e05e })
    );
    duckBody.scale.set(1, 0.75, 1.2);
    duckGroup.add(duckBody);
    // Cabeça
    const duckHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x319795 }) // Cabeça verde estilo pato-real
    );
    duckHead.position.set(0, 0.35, 0.3);
    duckGroup.add(duckHead);
    // Bico laranja
    const duckBeak = new THREE.Mesh(
      new THREE.ConeGeometry(0.1, 0.25, 6),
      new THREE.MeshStandardMaterial({ color: 0xed8936 })
    );
    duckBeak.rotation.x = Math.PI / 2;
    duckBeak.position.set(0, 0.32, 0.52);
    duckGroup.add(duckBeak);

    pondGroup.add(duckGroup);
    this.duckMesh = duckGroup;

    this.scene.add(pondGroup);
  }

  createWell() {
    // Poço de pedra onde o jogador pode encher o regador
    const wellGroup = new THREE.Group();
    wellGroup.position.set(-6, 0, 4);

    const wellGeo = new THREE.CylinderGeometry(1.4, 1.5, 1.1, 16, 1, true);
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.95 });
    const wellMesh = new THREE.Mesh(wellGeo, stoneMat);
    wellMesh.position.y = 0.55;
    wellMesh.castShadow = true;
    wellGroup.add(wellMesh);

    // Água dentro do poço
    const waterIn = new THREE.Mesh(
      new THREE.CircleGeometry(1.3, 16),
      new THREE.MeshStandardMaterial({ color: 0x2b6cb0 })
    );
    waterIn.rotation.x = -Math.PI / 2;
    waterIn.position.y = 0.45;
    wellGroup.add(waterIn);

    // Suportes do telhadinho do poço
    const postMat = new THREE.MeshStandardMaterial({ color: 0x5c4033 });
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2), postMat);
    p1.position.set(-1.1, 1.1, 0);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2), postMat);
    p2.position.set(1.1, 1.1, 0);
    wellGroup.add(p1, p2);

    // Telhado do poço
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(1.7, 1.1, 4),
      new THREE.MeshStandardMaterial({ color: 0x9b2c2c })
    );
    roof.position.y = 2.6;
    roof.rotation.y = Math.PI / 4;
    wellGroup.add(roof);

    wellGroup.userData = { type: 'well', name: 'Poço de Água', prompt: 'Encher Regador' };
    this.interactiveObjects.push(wellGroup);
    this.scene.add(wellGroup);
  }

  createShippingBin() {
    // Baú rústico de venda de colheita
    const chestGroup = new THREE.Group();
    chestGroup.position.set(4, 0, -2);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.8 });
    const chest = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 1.1), woodMat);
    chest.position.y = 0.5;
    chest.castShadow = true;
    chestGroup.add(chest);

    // Tampa com borda de ferro
    const lidMat = new THREE.MeshStandardMaterial({ color: 0x5a3418 });
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.25, 1.2), lidMat);
    lid.position.y = 1.05;
    chestGroup.add(lid);

    // Plaquinha "VENDAS"
    const signMat = new THREE.MeshStandardMaterial({ color: 0xd69e2e });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.05), signMat);
    sign.position.set(0, 0.6, 0.58);
    chestGroup.add(sign);

    chestGroup.userData = { type: 'shipping_bin', name: 'Caixa de Vendas', prompt: 'Abrir Silo / Vender Colheita' };
    this.interactiveObjects.push(chestGroup);
    this.scene.add(chestGroup);
  }

  createFences() {
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.9 });
    const fenceGroup = new THREE.Group();

    // Cria cerca ao redor do pasto dos animais (lado direito inferior)
    const addFenceSegment = (x, z, rotY = 0) => {
      const seg = new THREE.Group();
      seg.position.set(x, 0, z);
      seg.rotation.y = rotY;

      // Dois postes
      const postGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.2, 8);
      const post1 = new THREE.Mesh(postGeo, fenceMat);
      post1.position.set(-1, 0.6, 0);
      post1.castShadow = true;
      const post2 = new THREE.Mesh(postGeo, fenceMat);
      post2.position.set(1, 0.6, 0);
      post2.castShadow = true;

      // Duas travessas horizontais
      const railGeo = new THREE.BoxGeometry(2.1, 0.08, 0.06);
      const r1 = new THREE.Mesh(railGeo, fenceMat);
      r1.position.set(0, 0.45, 0);
      const r2 = new THREE.Mesh(railGeo, fenceMat);
      r2.position.set(0, 0.85, 0);

      seg.add(post1, post2, r1, r2);
      fenceGroup.add(seg);
    };

    // Cercado do pasto dos animais (X: 6 a 24, Z: 2 a 18)
    for (let x = 7; x <= 23; x += 2) {
      if (x !== 15) addFenceSegment(x, 2, 0); // Portão no 15
      addFenceSegment(x, 18, 0);
    }
    for (let z = 3; z <= 17; z += 2) {
      addFenceSegment(6, z, Math.PI / 2);
      addFenceSegment(24, z, Math.PI / 2);
    }

    this.scene.add(fenceGroup);
  }

  createFruitTrees() {
    const treeGroup = new THREE.Group();
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5a3d28, roughness: 0.9 });
    const leavesMatGreen = new THREE.MeshStandardMaterial({ color: 0x38a169, roughness: 0.7 });
    const leavesMatAutumn = new THREE.MeshStandardMaterial({ color: 0xdd6b20, roughness: 0.7 });

    const treePositions = [
      [-22, -18, 'apple'],
      [-16, -22, 'orange'],
      [-24, -8, 'apple'],
      [-10, -20, 'normal'],
      [6, -22, 'normal'],
      [24, -20, 'apple'],
      [-26, 18, 'orange'],
      [-8, 22, 'normal'],
      [14, 24, 'apple']
    ];

    treePositions.forEach(([tx, tz, type]) => {
      const tree = new THREE.Group();
      tree.position.set(tx, 0, tz);

      // Tronco
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 3.2, 8), trunkMat);
      trunk.position.y = 1.6;
      trunk.castShadow = true;
      trunk.receiveShadow = true;
      tree.add(trunk);

      // Copa da árvore em esferas fofinhas
      const foliage = new THREE.Mesh(
        new THREE.SphereGeometry(2.2, 10, 10),
        type === 'orange' ? leavesMatAutumn : leavesMatGreen
      );
      foliage.position.y = 3.8;
      foliage.scale.set(1.1, 1, 1.1);
      foliage.castShadow = true;
      tree.add(foliage);

      // Frutas penduradas
      if (type === 'apple' || type === 'orange') {
        const fruitColor = type === 'apple' ? 0xe53e3e : 0xed8936;
        const fruitMat = new THREE.MeshStandardMaterial({ color: fruitColor, roughness: 0.4 });
        for (let i = 0; i < 6; i++) {
          const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), fruitMat);
          const fAngle = (i / 6) * Math.PI * 2;
          fruit.position.set(
            Math.cos(fAngle) * 1.8,
            3.2 + (i % 2) * 0.7,
            Math.sin(fAngle) * 1.8
          );
          fruit.castShadow = true;
          tree.add(fruit);
        }
      }

      treeGroup.add(tree);
    });

    this.scene.add(treeGroup);
  }

  createDecorations() {
    // Flores coloridas espalhadas pelo gramado
    const flowersGroup = new THREE.Group();
    const colors = [0xffd700, 0xff69b4, 0xffffff, 0x9370db, 0xff4500];
    
    for (let i = 0; i < 70; i++) {
      const x = (Math.random() - 0.5) * 60;
      const z = (Math.random() - 0.5) * 60;
      // Não coloca flor em cima da horta ou lago
      if (Math.abs(x) < 7 && Math.abs(z) < 10) continue;
      if (x < -10 && z > 5) continue;

      const fMat = new THREE.MeshStandardMaterial({
        color: colors[Math.floor(Math.random() * colors.length)]
      });
      const petal = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.35, 5), fMat);
      petal.position.set(x, 0.18, z);
      petal.rotation.x = Math.PI;
      flowersGroup.add(petal);
    }
    this.scene.add(flowersGroup);

    // Feno enrolado perto do celeiro
    const hayMat = new THREE.MeshStandardMaterial({ color: 0xd69e2e, roughness: 0.95 });
    [[-1, 3.5], [1.5, 3.8], [0.2, 5.0]].forEach(([hx, hz]) => {
      const bale = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.4, 12), hayMat);
      bale.position.set(13 + hx, 0.7, -4 + hz);
      bale.rotation.z = Math.PI / 2;
      bale.castShadow = true;
      this.scene.add(bale);
    });
  }

  createFireflies() {
    // Vaga-lumes / pólen dourado flutuante
    const count = 60;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 1] = 0.5 + Math.random() * 4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 50;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0xfff066,
      size: 0.35,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending
    });

    this.fireflies = new THREE.Points(geo, mat);
    this.scene.add(this.fireflies);
  }

  update(delta, timeOfDayRatio) {
    // Gira as pás do moinho
    if (this.windmillBlades) {
      this.windmillBlades.rotation.z += delta * 0.8;
    }

    // Animação de flutuação suave do patinho no lago
    if (this.duckMesh) {
      this.duckMesh.position.y = 0.15 + Math.sin(Date.now() * 0.003) * 0.04;
      this.duckMesh.rotation.y += delta * 0.15;
    }

    // Animação dos vaga-lumes
    if (this.fireflies) {
      const pos = this.fireflies.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) + Math.sin(Date.now() * 0.002 + i) * 0.008;
        if (y < 0.4) y = 4;
        if (y > 5) y = 0.5;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
      // Brilham mais intensamente durante a tarde e noite
      const isNight = timeOfDayRatio < 0.25 || timeOfDayRatio > 0.8;
      this.fireflies.material.opacity = isNight ? 0.85 : 0.2;
    }
  }

  setLighting(timeOfDayRatio) {
    // timeOfDayRatio varia de 0 (00:00) a 1 (24:00)
    // 0.25 = 06:00 (Manhã)
    // 0.50 = 12:00 (Meio-dia)
    // 0.75 = 18:00 (Entardecer / Pôr do sol)
    // 0.90 = 21:30 (Noite)

    const sunAngle = (timeOfDayRatio - 0.25) * Math.PI * 2;
    const sunHeight = Math.sin(sunAngle);
    const sunX = Math.cos(sunAngle) * 50;
    const sunY = Math.max(sunHeight * 60, -20);
    const sunZ = Math.sin(sunAngle) * 40;

    this.sunLight.position.set(sunX, Math.max(sunY, 5), sunZ);

    if (sunHeight > 0.1) {
      // Dia claro / Meio-dia
      this.sunLight.intensity = 1.3;
      this.sunLight.color.setHex(0xfffaed);
      this.hemiLight.color.setHex(0xfff5db);
      this.hemiLight.groundColor.setHex(0x3d6b35);
      this.hemiLight.intensity = 0.7;
      this.porchLight.intensity = 0.2;
    } else if (sunHeight > -0.1) {
      // Pôr do sol dourado / Amanhecer
      this.sunLight.intensity = 0.9;
      this.sunLight.color.setHex(0xffa040);
      this.hemiLight.color.setHex(0xff7733);
      this.hemiLight.intensity = 0.5;
      this.porchLight.intensity = 1.6;
    } else {
      // Noite estrelada
      this.sunLight.intensity = 0.25;
      this.sunLight.color.setHex(0x5a78a6);
      this.hemiLight.color.setHex(0x1a2436);
      this.hemiLight.groundColor.setHex(0x0e140d);
      this.hemiLight.intensity = 0.35;
      this.porchLight.intensity = 2.2;
    }
  }
}
