/**
 * FESTIVAL DE PIPA 3D - CENÁRIO DA LAJE BRASILEIRA E PAISAGEM URBANA (WORLD)
 * Constrói a autêntica laje com caixa d'água azul, varal com roupas ao vento,
 * mureta de tijolos, favela colorida nos morros, nuvens volumétricas e sol radiante.
 */

class GameWorld {
  constructor(scene) {
    this.scene = scene;
    this.clouds = [];
    this.clothes = [];

    this.setupLighting();
    this.setupSkyAndSun();
    this.setupPlayerLaje();
    this.setupSurroundingNeighborhood();
    this.setupClouds();
  }

  setupLighting() {
    // Luz ambiente suave e quente
    const ambientLight = new THREE.AmbientLight(0xfff5ea, 0.75);
    this.scene.add(ambientLight);

    // Sol direcional brilhante (Golden Hour / Tarde ensolarada)
    this.sunLight = new THREE.DirectionalLight(0xfffaed, 1.25);
    this.sunLight.position.set(60, 100, 40);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 300;
    this.sunLight.shadow.camera.left = -70;
    this.sunLight.shadow.camera.right = 70;
    this.sunLight.shadow.camera.top = 70;
    this.sunLight.shadow.camera.bottom = -70;
    this.scene.add(this.sunLight);

    // Luz hemisférica para contraste de céu e chão
    const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x3d4839, 0.45);
    this.scene.add(hemiLight);
  }

  setupSkyAndSun() {
    // Cor de fundo do céu (Gradiente ensolarado)
    this.scene.background = new THREE.Color(0x6ec6ff);
    this.scene.fog = new THREE.FogExp2(0x8ec8f6, 0.0035);

    // Sol 3D visual no horizonte
    const sunGeom = new THREE.SphereGeometry(14, 16, 16);
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xfff3a8 });
    const sunMesh = new THREE.Mesh(sunGeom, sunMat);
    sunMesh.position.copy(this.sunLight.position).multiplyScalar(1.8);
    this.scene.add(sunMesh);

    // Halo / Brilho do sol
    const haloGeom = new THREE.PlaneGeometry(60, 60);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xffd180,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide
    });
    const haloMesh = new THREE.Mesh(haloGeom, haloMat);
    haloMesh.position.copy(sunMesh.position);
    haloMesh.lookAt(0, 0, 0);
    this.scene.add(haloMesh);
  }

  // Gera textura procedural de piso de cimento queimado
  createConcreteTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#8e939d';
    ctx.fillRect(0, 0, 512, 512);

    // Manchas e grãos de cimento
    for (let i = 0; i < 4000; i++) {
      const alpha = Math.random() * 0.12;
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
    }

    // Linhas de junta da laje
    ctx.strokeStyle = 'rgba(40, 45, 55, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, 512, 512);

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 4);
    return texture;
  }

  // Gera textura de tijolo baiano aparente
  createBrickTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#b7410e'; // Terracota / Tijolo baiano
    ctx.fillRect(0, 0, 256, 256);

    // Argamassa cinza entre tijolos
    ctx.strokeStyle = '#9e9e9e';
    ctx.lineWidth = 4;
    const rows = 8;
    const cols = 4;
    const h = 256 / rows;
    const w = 256 / cols;

    for (let r = 0; r <= rows; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * h);
      ctx.lineTo(256, r * h);
      ctx.stroke();
    }

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (w / 2);
      for (let c = 0; c <= cols + 1; c++) {
        ctx.beginPath();
        ctx.moveTo(c * w - offset, r * h);
        ctx.lineTo(c * w - offset, (r + 1) * h);
        ctx.stroke();
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(3, 1);
    return texture;
  }

  setupPlayerLaje() {
    this.lajeGroup = new THREE.Group();

    // 1. Piso da Laje do Jogador
    const floorGeom = new THREE.BoxGeometry(16, 0.8, 16);
    const floorMat = new THREE.MeshStandardMaterial({
      map: this.createConcreteTexture(),
      roughness: 0.85,
      metalness: 0.1
    });
    const floorMesh = new THREE.Mesh(floorGeom, floorMat);
    floorMesh.position.set(0, 10, 0); // Laje elevada a 10m de altura
    floorMesh.receiveShadow = true;
    this.lajeGroup.add(floorMesh);

    // 2. Muretas de Tijolo Aparente ao Redor
    const brickMat = new THREE.MeshStandardMaterial({
      map: this.createBrickTexture(),
      roughness: 0.9,
      metalness: 0.05
    });

    const wallHeight = 1.2;
    const wallThick = 0.4;
    
    // Paredes Norte, Sul, Leste, Oeste com parapeito
    const wallNorth = new THREE.Mesh(new THREE.BoxGeometry(16, wallHeight, wallThick), brickMat);
    wallNorth.position.set(0, 10.8, -8);
    wallNorth.castShadow = true;
    this.lajeGroup.add(wallNorth);

    const wallSouth = new THREE.Mesh(new THREE.BoxGeometry(16, wallHeight, wallThick), brickMat);
    wallSouth.position.set(0, 10.8, 8);
    wallSouth.castShadow = true;
    this.lajeGroup.add(wallSouth);

    const wallEast = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallHeight, 16), brickMat);
    wallEast.position.set(8, 10.8, 0);
    wallEast.castShadow = true;
    this.lajeGroup.add(wallEast);

    const wallWest = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallHeight, 16), brickMat);
    wallWest.position.set(-8, 10.8, 0);
    wallWest.castShadow = true;
    this.lajeGroup.add(wallWest);

    // 3. Caixa D'Água Azul Clássica (Estilo Fortlev de polietileno)
    const tankMat = new THREE.MeshStandardMaterial({
      color: 0x0277bd, // Azul vibrante de caixa d'água
      roughness: 0.4,
      metalness: 0.15
    });

    const tankBody = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.3, 2.0, 18), tankMat);
    tankBody.position.set(-5.5, 11.4, -5.5);
    tankBody.castShadow = true;
    tankBody.receiveShadow = true;
    this.lajeGroup.add(tankBody);

    // Tampa da caixa d'água
    const tankLid = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.3, 18), tankMat);
    tankLid.position.set(-5.5, 12.5, -5.5);
    tankLid.castShadow = true;
    this.lajeGroup.add(tankLid);

    // Base de alvenaria para a caixa d'água
    const tankBase = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.8, 3.6), brickMat);
    tankBase.position.set(-5.5, 10.4, -5.5);
    this.lajeGroup.add(tankBase);

    // 4. Varal de Roupas ao Vento
    const postMat = new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.5, roughness: 0.5 });
    const post1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), postMat);
    post1.position.set(6, 11.5, -4);
    this.lajeGroup.add(post1);

    const post2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), postMat);
    post2.position.set(6, 11.5, 4);
    this.lajeGroup.add(post2);

    // Corda do varal
    const ropePoints = [new THREE.Vector3(6, 12.3, -4), new THREE.Vector3(6, 12.1, 0), new THREE.Vector3(6, 12.3, 4)];
    const ropeGeom = new THREE.BufferGeometry().setFromPoints(ropePoints);
    const ropeMesh = new THREE.Line(ropeGeom, new THREE.LineBasicMaterial({ color: 0xffffff }));
    this.lajeGroup.add(ropeMesh);

    // Camisetas penduradas balançando no varal
    const shirtColors = [0xffeb3b, 0xd50000, 0x00e676, 0xffffff];
    for (let i = 0; i < 3; i++) {
      const shirtMat = new THREE.MeshStandardMaterial({
        color: shirtColors[i % shirtColors.length],
        side: THREE.DoubleSide,
        roughness: 0.7
      });
      const shirt = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.1), shirtMat);
      shirt.position.set(6, 11.6, -2.5 + i * 2.2);
      shirt.castShadow = true;
      this.lajeGroup.add(shirt);
      this.clothes.push(shirt);
    }

    // 5. Antena de TV (Espinha de peixe)
    const antennaPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.5, 8), postMat);
    antennaPole.position.set(7.2, 12.5, -7.2);
    this.lajeGroup.add(antennaPole);

    for (let i = 0; i < 5; i++) {
      const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.4 - i * 0.15, 6), postMat);
      fin.rotation.z = Math.PI / 2;
      fin.position.set(7.2, 13.5 + i * 0.25, -7.2);
      this.lajeGroup.add(fin);
    }

    // 6. Banqueta de Plástico e Carretilha na laje
    const stoolMat = new THREE.MeshStandardMaterial({ color: 0xd32f2f, roughness: 0.4 });
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 0.7, 12), stoolMat);
    stool.position.set(2, 10.75, 4);
    this.lajeGroup.add(stool);

    // Carretilha de madeira pousada
    const reelMat = new THREE.MeshStandardMaterial({ color: 0x8d6e63, roughness: 0.6 });
    const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.25, 16), reelMat);
    reel.position.set(2, 11.2, 4);
    this.lajeGroup.add(reel);

    this.scene.add(this.lajeGroup);
  }

  // Cria a paisagem circundante da comunidade nos morros com casas coloridas
  setupSurroundingNeighborhood() {
    this.cityGroup = new THREE.Group();

    // Paleta de cores autênticas de fachadas brasileiras
    const houseColors = [
      0xfbc02d, // Amarelo sol
      0x0288d1, // Azul claro
      0x43a047, // Verde menta
      0xe64a19, // Laranja tijolo
      0x8e24aa, // Lilás
      0xd81b60, // Rosa choque
      0x78909c  // Cinza reboco
    ];

    const brickTexture = this.createBrickTexture();

    // Instanciamos dezenas de casas nos morros em declive
    for (let x = -140; x <= 140; x += 18) {
      for (let z = -160; z <= 20; z += 18) {
        // Pula o espaço central onde fica a laje do jogador
        if (Math.abs(x) < 14 && Math.abs(z) < 14) continue;

        const dist = Math.sqrt(x * x + z * z);
        // Terreno em morro / encosta
        const hillHeight = Math.sin(x * 0.02) * 12 + Math.cos(z * 0.03) * 10 + 4;
        const houseW = 10 + Math.random() * 6;
        const houseH = 6 + Math.random() * 8;
        const houseD = 10 + Math.random() * 6;

        const color = houseColors[Math.floor(Math.random() * houseColors.length)];
        const houseMat = Math.random() > 0.4
          ? new THREE.MeshStandardMaterial({ color: color, roughness: 0.85 })
          : new THREE.MeshStandardMaterial({ map: brickTexture, roughness: 0.9 });

        const house = new THREE.Mesh(new THREE.BoxGeometry(houseW, houseH, houseD), houseMat);
        house.position.set(x + (Math.random() - 0.5) * 4, hillHeight + houseH / 2, z + (Math.random() - 0.5) * 4);
        house.castShadow = dist < 70;
        house.receiveShadow = dist < 70;
        this.cityGroup.add(house);

        // Caixa d'água azul em quase todas as casas vizinhas
        if (Math.random() > 0.3) {
          const tankMat = new THREE.MeshStandardMaterial({ color: 0x0277bd, roughness: 0.5 });
          const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.7, 1.0, 10), tankMat);
          tank.position.set(house.position.x + (Math.random() - 0.5) * 2, house.position.y + houseH / 2 + 0.5, house.position.z + (Math.random() - 0.5) * 2);
          this.cityGroup.add(tank);
        }
      }
    }

    // Morros e montanhas no horizonte distante
    const mountainGeom = new THREE.ConeGeometry(80, 50, 16);
    const mountainMat = new THREE.MeshStandardMaterial({ color: 0x2e5c38, roughness: 0.95 }); // Verde tropical
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * Math.PI * 1.5 - Math.PI * 0.75;
      const m = new THREE.Mesh(mountainGeom, mountainMat);
      m.position.set(Math.sin(angle) * 240, 20, Math.cos(angle) * 240 - 50);
      m.scale.set(1.0 + Math.random() * 0.6, 0.8 + Math.random() * 0.5, 1.0 + Math.random() * 0.6);
      this.cityGroup.add(m);
    }

    this.scene.add(this.cityGroup);
  }

  // Nuvens estilizadas flutuando suavemente pelo céu
  setupClouds() {
    this.cloudGroup = new THREE.Group();
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.2,
      transparent: true,
      opacity: 0.85
    });

    for (let i = 0; i < 16; i++) {
      const cloud = new THREE.Group();
      const numBlobs = 4 + Math.floor(Math.random() * 4);
      for (let b = 0; b < numBlobs; b++) {
        const radius = 6 + Math.random() * 7;
        const blob = new THREE.Mesh(new THREE.SphereGeometry(radius, 8, 8), cloudMat);
        blob.position.set(b * 6 + (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 5);
        cloud.add(blob);
      }

      cloud.position.set(
        (Math.random() - 0.5) * 300,
        50 + Math.random() * 45,
        -50 - Math.random() * 220
      );
      cloud.userData = { speed: 1.5 + Math.random() * 2.5 };
      this.cloudGroup.add(cloud);
      this.clouds.push(cloud);
    }

    this.scene.add(this.cloudGroup);
  }

  update(windVector, delta = 0.016) {
    const time = performance.now() * 0.003;

    // Roupas no varal balançando organicamente com o vento
    this.clothes.forEach((shirt, idx) => {
      shirt.rotation.x = Math.sin(time * 2.5 + idx * 1.2) * 0.35 + 0.15;
    });

    // Nuvens deslizando na direção do vento
    this.clouds.forEach(cloud => {
      cloud.position.x += (windVector.x * 0.15 + cloud.userData.speed) * delta;
      if (cloud.position.x > 180) {
        cloud.position.x = -180;
      }
    });
  }
}

window.GameWorld = GameWorld;
