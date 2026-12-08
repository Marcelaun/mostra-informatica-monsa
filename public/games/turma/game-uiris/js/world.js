/**
 * World & Environment Generator for 3D Horse Game
 * Rolling hills, river & bridge, 20-stall equestrian stables (Haras das 20 Baias),
 * trees, flowers, windmill, show-jumping hurdles & collectibles
 */

// 20 Distinct Stall Horses Data
const STALL_HORSES_DATA = [
  { id: 1, name: "Trovão", coatKey: "negro", body: 0x161619, mane: 0x0c0c0e, muzzle: 0x121214, desc: "Negro Selvagem" },
  { id: 2, name: "Estrela", coatKey: "tordilho", body: 0xf2f4f8, mane: 0xffffff, muzzle: 0xc5cbd3, desc: "Tordilho Branco" },
  { id: 3, name: "Relâmpago", coatKey: "alazao", body: 0x964821, mane: 0x361608, muzzle: 0x733213, desc: "Alazão Dourado" },
  { id: 4, name: "Soberano", coatKey: "negro", body: 0x1f1f26, mane: 0x121216, muzzle: 0x18181c, desc: "Negro Real" },
  { id: 5, name: "Ventania", coatKey: "palomino", body: 0xe5b061, mane: 0xfffae0, muzzle: 0xc4923e, desc: "Palomino Dourado" },
  { id: 6, name: "Eclipse", coatKey: "pampa", body: 0x222228, mane: 0x18181b, muzzle: 0xd8dce3, desc: "Pampa Malhado" },
  { id: 7, name: "Dourado", coatKey: "palomino", body: 0xf0bd67, mane: 0xfffee8, muzzle: 0xcca047, desc: "Palomino Ouro" },
  { id: 8, name: "Valente", coatKey: "alazao", body: 0x5a2d16, mane: 0x241006, muzzle: 0x48210e, desc: "Castanho Escuro" },
  { id: 9, name: "Luar", coatKey: "tordilho", body: 0xdbe0e8, mane: 0xeff2f7, muzzle: 0xa9b1be, desc: "Tordilho Prata" },
  { id: 10, name: "Fúria", coatKey: "alazao", body: 0x7a3315, mane: 0x2b1106, muzzle: 0x60260e, desc: "Alazão Tostado" },
  { id: 11, name: "Campeão", coatKey: "palomino", body: 0xc7984e, mane: 0x1e150b, muzzle: 0x9b7235, desc: "Baio Amarilho" },
  { id: 12, name: "Diamante", coatKey: "tordilho", body: 0xffffff, mane: 0xf5f8fc, muzzle: 0xd5dae2, desc: "Branco Puro" },
  { id: 13, name: "Tempestade", coatKey: "negro", body: 0x333740, mane: 0x16181c, muzzle: 0x252830, desc: "Cinza Chumbo" },
  { id: 14, name: "Canela", coatKey: "alazao", body: 0x8b3e1a, mane: 0x1d1109, muzzle: 0x6e2e12, desc: "Castanho Baio" },
  { id: 15, name: "Príncipe", coatKey: "alazao", body: 0xb35a28, mane: 0xf2d6a2, muzzle: 0x8c421b, desc: "Alazão Crina Clara" },
  { id: 16, name: "Faísca", coatKey: "pampa", body: 0x733517, mane: 0x361608, muzzle: 0xd4d8df, desc: "Pampa Castanho" },
  { id: 17, name: "Brisa", coatKey: "palomino", body: 0xf5ebd5, mane: 0xffffff, muzzle: 0xded2b8, desc: "Cremelo Pérola" },
  { id: 18, name: "Apache", coatKey: "pampa", body: 0x1c1c20, mane: 0xf2f4f8, muzzle: 0xe2e5eb, desc: "Pampa Preto" },
  { id: 19, name: "Majestade", coatKey: "tordilho", body: 0xa8b0bd, mane: 0x5a606b, muzzle: 0x878e99, desc: "Tordilho Rodado" },
  { id: 20, name: "Noturno", coatKey: "negro", body: 0x101014, mane: 0x050508, muzzle: 0x0c0c0e, desc: "Preto Ônix" }
];

class GameWorld {
  constructor(scene) {
    this.scene = scene;

    // Collectibles & Obstacles
    this.carrots = [];
    this.apples = [];
    this.hurdles = [];

    // Stables & 20 Horses
    this.stalls = [];
    this.currentNearbyStall = null;

    // Props for animation (e.g. windmill blades)
    this.animatedProps = [];

    // Materials cache
    this.initMaterials();

    // Build World
    this.buildTerrain();
    this.buildRiverAndBridge();
    this.buildFences();
    this.buildStables(); // Haras com 20 Baias de Cavalos!
    this.buildVegetation();
    this.buildWindmill();
    this.buildShowJumpingCourse();
    this.spawnCollectibles();
  }

  // --- Analytical Heightmap Function ---
  // Guaranteed instantaneous, exact height query at any world coordinate
  getTerrainHeight(x, z) {
    // 1. Center Arena is flat (radius ~40)
    const distFromCenter = Math.sqrt(x * x + z * z);
    const arenaBlend = Math.min(1, Math.max(0, (distFromCenter - 28) / 35));

    // 2. Stables Complex Zone (20 Baias de Cavalos at x ~ -46, z from -23 to +23)
    const distBarnX = Math.abs(x - (-46));
    const distBarnZ = Math.abs(z);
    let barnBlend = 1.0;
    if (distBarnX < 12 && distBarnZ < 24) {
      barnBlend = 0.0; // Flat barn floor!
    } else if (distBarnX < 17 && distBarnZ < 29) {
      const bx = Math.max(0, (distBarnX - 12) / 5);
      const bz = Math.max(0, (distBarnZ - 24) / 5);
      barnBlend = Math.max(bx, bz);
    }

    // 3. River Valley running along a winding path
    const riverX = 75 + Math.sin(z * 0.02) * 22;
    const distToRiver = Math.abs(x - riverX);
    let riverDip = 0;
    if (distToRiver < 16) {
      riverDip = -3.2 * Math.cos((distToRiver / 16) * (Math.PI / 2));
    }

    // 4. Wooden Bridge crossing the river (at z between -10 and 10)
    if (Math.abs(z) < 6.5 && Math.abs(x - riverX) < 14) {
      return 0.3; // Flat bridge deck level above water!
    }

    // 5. Rolling hills
    const hills = (
      Math.sin(x * 0.016) * Math.cos(z * 0.016) * 6.0 +
      Math.sin(x * 0.032 + 1.2) * Math.cos(z * 0.026) * 3.2 +
      Math.sin(x * 0.007 + z * 0.007) * 7.5
    ) * arenaBlend * barnBlend;

    return hills + riverDip;
  }

  initMaterials() {
    this.materials = {
      grass: new THREE.MeshLambertMaterial({
        color: 0x5a9e32,
        flatShading: true,
        vertexColors: true
      }),
      dirtPath: new THREE.MeshLambertMaterial({ color: 0xb59b6b, flatShading: true }),
      wood: new THREE.MeshLambertMaterial({ color: 0x6d4c41, flatShading: true }),
      woodDark: new THREE.MeshLambertMaterial({ color: 0x4e342e, flatShading: true }),
      stone: new THREE.MeshLambertMaterial({ color: 0x8d99ae, flatShading: true }),
      water: new THREE.MeshStandardMaterial({
        color: 0x29b6f6,
        roughness: 0.1,
        metalness: 0.2,
        transparent: true,
        opacity: 0.78
      }),
      foliageGreen: new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }),
      foliagePine: new THREE.MeshLambertMaterial({ color: 0x1b5e20, flatShading: true }),
      foliageAutumn: new THREE.MeshLambertMaterial({ color: 0xf57c00, flatShading: true }),
      flowerRed: new THREE.MeshBasicMaterial({ color: 0xe53935 }),
      flowerYellow: new THREE.MeshBasicMaterial({ color: 0xfdd835 }),
      flowerPurple: new THREE.MeshBasicMaterial({ color: 0x8e24aa }),
      goldCarrot: new THREE.MeshStandardMaterial({
        color: 0xff9800,
        emissive: 0xff6d00,
        emissiveIntensity: 0.35,
        roughness: 0.3
      }),
      carrotGreens: new THREE.MeshLambertMaterial({ color: 0x43a047 }),
      appleRed: new THREE.MeshStandardMaterial({
        color: 0xd32f2f,
        emissive: 0xb71c1c,
        emissiveIntensity: 0.25,
        roughness: 0.4
      }),
      hurdlePoleWhite: new THREE.MeshLambertMaterial({ color: 0xffffff }),
      hurdlePoleRed: new THREE.MeshLambertMaterial({ color: 0xd32f2f }),
      hurdlePoleBlue: new THREE.MeshLambertMaterial({ color: 0x1976d2 }),

      // Stables Materials (Materiais do Haras)
      barnStoneFloor: new THREE.MeshLambertMaterial({ color: 0x767d84, flatShading: true }),
      barnCobblestone: new THREE.MeshLambertMaterial({ color: 0x61676d, flatShading: true }),
      strawBedding: new THREE.MeshLambertMaterial({ color: 0xdec672, flatShading: true }),
      barnWood: new THREE.MeshLambertMaterial({ color: 0x5d3c26, flatShading: true }),
      barnWoodDark: new THREE.MeshLambertMaterial({ color: 0x3d2415, flatShading: true }),
      barnRoofPlanks: new THREE.MeshLambertMaterial({ color: 0x7b3d22, flatShading: true }),
      ironBars: new THREE.MeshStandardMaterial({ color: 0x2b2b2e, metalness: 0.85, roughness: 0.25 }),
      brassPlaque: new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.2 }),
      hayFeeder: new THREE.MeshLambertMaterial({ color: 0xc8b253, flatShading: true }),
      lanternGlow: new THREE.MeshStandardMaterial({ color: 0xffecb3, emissive: 0xffa000, emissiveIntensity: 0.95 }),
      halterLeather: new THREE.MeshLambertMaterial({ color: 0x29180d, flatShading: true })
    };
  }

  // --- Terrain Mesh with Vertex Colors ---
  buildTerrain() {
    const size = 520;
    const segments = 130;
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = [];

    const colLush = new THREE.Color(0x5ca338);
    const colHill = new THREE.Color(0x43862b);
    const colArena = new THREE.Color(0xa89369);
    const colRiverSand = new THREE.Color(0xd4be8c);
    const colStablePaddock = new THREE.Color(0x9e875a);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = this.getTerrainHeight(x, z);
      pos.setY(i, y);

      // Color based on height and location
      const distCenter = Math.sqrt(x * x + z * z);
      const riverX = 75 + Math.sin(z * 0.02) * 22;
      const distRiver = Math.abs(x - riverX);
      const distBarnX = Math.abs(x - (-46));
      const distBarnZ = Math.abs(z);

      let vertexColor = colLush.clone();
      if (distCenter < 28) {
        vertexColor.lerp(colArena, 0.7);
      } else if (distBarnX < 14 && distBarnZ < 26) {
        vertexColor.lerp(colStablePaddock, 0.85); // Paddock terra batida em volta do estábulo
      } else if (distRiver < 10) {
        vertexColor.lerp(colRiverSand, 0.8);
      } else if (y > 4.5) {
        vertexColor.lerp(colHill, 0.6);
      }

      colors.push(vertexColor.r, vertexColor.g, vertexColor.b);
    }

    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const terrainMesh = new THREE.Mesh(geo, this.materials.grass);
    terrainMesh.receiveShadow = true;
    this.scene.add(terrainMesh);
  }

  // --- Scenic River & Wooden Bridge ---
  buildRiverAndBridge() {
    // River Surface Plane
    const riverGeo = new THREE.PlaneGeometry(40, 500, 1, 40);
    riverGeo.rotateX(-Math.PI / 2);
    const rPos = riverGeo.attributes.position;
    for (let i = 0; i < rPos.count; i++) {
      const z = rPos.getZ(i);
      const riverX = 75 + Math.sin(z * 0.02) * 22;
      rPos.setX(i, rPos.getX(i) + riverX);
      rPos.setY(i, -1.2); // Water level
    }
    riverGeo.computeVertexNormals();
    this.riverMesh = new THREE.Mesh(riverGeo, this.materials.water);
    this.scene.add(this.riverMesh);

    // Bridge Construction (crossing at z = 0, x ~ 75)
    const bridgeGroup = new THREE.Group();
    bridgeGroup.position.set(75, 0.15, 0);

    // Main Deck Planks
    for (let i = -7; i <= 7; i++) {
      const plank = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.25, 6),
        this.materials.wood
      );
      plank.position.set(i * 1.6, 0, 0);
      plank.castShadow = true;
      plank.receiveShadow = true;
      bridgeGroup.add(plank);
    }

    // Side Railings
    [-2.8, 2.8].forEach(zPos => {
      // Horizontal beam
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(24, 0.2, 0.2),
        this.materials.woodDark
      );
      beam.position.set(0, 0.9, zPos);
      bridgeGroup.add(beam);

      // Posts
      for (let x = -11; x <= 11; x += 3.5) {
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.25, 1.2, 0.25),
          this.materials.woodDark
        );
        post.position.set(x, 0.5, zPos);
        post.castShadow = true;
        bridgeGroup.add(post);
      }
    });

    this.scene.add(bridgeGroup);
  }

  // --- Wooden Fences around Arena & Trails ---
  buildFences() {
    const fenceGroup = new THREE.Group();
    const arenaRadius = 28;
    const postCount = 28;

    for (let i = 0; i < postCount; i++) {
      // Leave entrance gaps for horse to roam freely
      const angle = (i / postCount) * Math.PI * 2;
      // West gate (towards Stables) and East gate (towards River)
      if (Math.abs(angle - Math.PI / 2) < 0.25 || Math.abs(angle + Math.PI / 2) < 0.25) {
        continue; // Gate opening!
      }

      const x = Math.sin(angle) * arenaRadius;
      const z = Math.cos(angle) * arenaRadius;
      const y = this.getTerrainHeight(x, z);

      // Wooden Post
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 1.4, 0.3),
        this.materials.wood
      );
      post.position.set(x, y + 0.7, z);
      post.castShadow = true;
      fenceGroup.add(post);

      // Rails to next post
      const nextAngle = ((i + 1) / postCount) * Math.PI * 2;
      const nextX = Math.sin(nextAngle) * arenaRadius;
      const nextZ = Math.cos(nextAngle) * arenaRadius;
      const midX = (x + nextX) / 2;
      const midZ = (z + nextZ) / 2;
      const midY = (y + this.getTerrainHeight(nextX, nextZ)) / 2;
      const railDist = Math.hypot(nextX - x, nextZ - z);

      [0.45, 0.95].forEach(railHeight => {
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(0.12, 0.15, railDist),
          this.materials.wood
        );
        rail.position.set(midX, midY + railHeight, midZ);
        rail.lookAt(nextX, midY + railHeight, nextZ);
        rail.castShadow = true;
        fenceGroup.add(rail);
      });
    }

    this.scene.add(fenceGroup);
  }

  // --- 20-Stall Equestrian Stables Complex (Haras das 20 Baias de Cavalos) ---
  buildStables() {
    this.stablesGroup = new THREE.Group();
    // Centered at x: -46, z: 0, flat on ground y: 0
    this.stablesGroup.position.set(-46, 0, 0);

    const barnLength = 43; // runs from z = -21.5 to z = +21.5
    const barnWidth = 17; // runs from x = -8.5 to x = +8.5 (relative to -46)
    const wallHeight = 3.6;

    // 1. Foundation & Cobblestone Floor
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(barnWidth, 0.22, barnLength),
      this.materials.barnStoneFloor
    );
    floor.position.set(0, 0.11, 0);
    floor.receiveShadow = true;
    this.stablesGroup.add(floor);

    // Central Cobblestone Aisle (Corredor central por onde o cavaleiro cavalga)
    const aisle = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.03, barnLength),
      this.materials.barnCobblestone
    );
    aisle.position.set(0, 0.23, 0);
    aisle.receiveShadow = true;
    this.stablesGroup.add(aisle);

    // 2. Exterior Long Walls (Paredes externas de madeira rústica)
    [-barnWidth / 2, barnWidth / 2].forEach(xSide => {
      const extWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, wallHeight, barnLength),
        this.materials.barnWoodDark
      );
      extWall.position.set(xSide, wallHeight / 2 + 0.22, 0);
      extWall.castShadow = true;
      extWall.receiveShadow = true;
      this.stablesGroup.add(extWall);
    });

    // 3. Entrance Portals & End Walls (Portais norte e sul com placas esculpidas)
    [-barnLength / 2, barnLength / 2].forEach(zSide => {
      // Side end wall pieces leaving wide 5.2m central doorway
      [-5.8, 5.8].forEach(xPiece => {
        const wallPiece = new THREE.Mesh(
          new THREE.BoxGeometry(5.4, wallHeight, 0.3),
          this.materials.barnWoodDark
        );
        wallPiece.position.set(xPiece, wallHeight / 2 + 0.22, zSide);
        wallPiece.castShadow = true;
        this.stablesGroup.add(wallPiece);
      });

      // Grand Entrance Archway Beam over doorway
      const archBeam = new THREE.Mesh(
        new THREE.BoxGeometry(6.6, 0.7, 0.4),
        this.materials.barnWood
      );
      archBeam.position.set(0, wallHeight + 0.4, zSide);
      archBeam.castShadow = true;
      this.stablesGroup.add(archBeam);

      // Carved Wooden Haras Sign (Placa entalhada sobre o portal)
      const signCanvas = document.createElement('canvas');
      signCanvas.width = 512;
      signCanvas.height = 96;
      const sCtx = signCanvas.getContext('2d');
      sCtx.fillStyle = '#4a2c16';
      sCtx.fillRect(0, 0, 512, 96);
      sCtx.strokeStyle = '#d4af37';
      sCtx.lineWidth = 6;
      sCtx.strokeRect(4, 4, 504, 88);
      sCtx.fillStyle = '#ffd700';
      sCtx.font = 'bold 36px sans-serif';
      sCtx.textAlign = 'center';
      sCtx.textBaseline = 'middle';
      sCtx.fillText('★ HARAS DAS 20 BAIAS ★', 256, 48);

      const signTex = new THREE.CanvasTexture(signCanvas);
      const signMesh = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 0.85, 0.08),
        new THREE.MeshLambertMaterial({ map: signTex })
      );
      signMesh.position.set(0, wallHeight + 0.9, zSide + (zSide > 0 ? 0.22 : -0.22));
      this.stablesGroup.add(signMesh);
    });

    // 4. Roof Rafters & Slanted Shingle Roof (Telhado com clerestório de ventilação)
    for (let rz = -barnLength / 2; rz <= barnLength / 2; rz += 4.0) {
      // Wooden Truss Beam across rafters
      const truss = new THREE.Mesh(
        new THREE.BoxGeometry(barnWidth + 0.8, 0.25, 0.25),
        this.materials.barnWood
      );
      truss.position.set(0, wallHeight + 0.22, rz);
      this.stablesGroup.add(truss);

      // Vertical King Post in center
      const kingPost = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, 1.8, 0.25),
        this.materials.barnWood
      );
      kingPost.position.set(0, wallHeight + 1.12, rz);
      this.stablesGroup.add(kingPost);
    }

    // Left and Right Slanted Roof Planes
    [-1, 1].forEach(side => {
      const roofSlope = new THREE.Mesh(
        new THREE.BoxGeometry(barnWidth * 0.58, 0.16, barnLength + 1.6),
        this.materials.barnRoofPlanks
      );
      roofSlope.position.set(side * 4.6, wallHeight + 1.15, 0);
      roofSlope.rotation.z = -side * 0.32;
      roofSlope.castShadow = true;
      this.stablesGroup.add(roofSlope);
    });

    // 5. Hanging Lanterns with Warm Light along central aisle
    for (let lz = -16; lz <= 16; lz += 8) {
      const lantern = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.24, 0),
        this.materials.lanternGlow
      );
      lantern.position.set(0, 3.2, lz);
      this.stablesGroup.add(lantern);

      const chain = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 0.9, 4),
        this.materials.ironBars
      );
      chain.position.set(0, 3.65, lz);
      this.stablesGroup.add(chain);

      // Soft point light
      const pLight = new THREE.PointLight(0xffa726, 0.8, 14);
      pLight.position.set(0, 3.0, lz);
      this.stablesGroup.add(pLight);
    }

    // 6. BUILD THE 20 STALLS (10 on West Side, 10 on East Side)
    // West Stalls: Stalls 1 to 10 (facing East, +X)
    // East Stalls: Stalls 11 to 20 (facing West, -X)
    const stallDepth = 5.2;
    const stallLength = 3.9;

    for (let i = 0; i < 20; i++) {
      const isWest = (i < 10);
      const stallIndex = i % 10;
      const stallZ = -17.55 + stallIndex * stallLength;
      const stallX = isWest ? -5.8 : 5.8;
      const horseFacingAngle = isWest ? Math.PI / 2 : -Math.PI / 2;

      const horseData = STALL_HORSES_DATA[i];

      // --- Stall Architecture ---
      // Straw bedding on the stall floor
      const straw = new THREE.Mesh(
        new THREE.BoxGeometry(stallDepth - 0.4, 0.08, stallLength - 0.25),
        this.materials.strawBedding
      );
      straw.position.set(stallX, 0.24, stallZ);
      straw.receiveShadow = true;
      this.stablesGroup.add(straw);

      // Dividing wall between stalls
      const divider = new THREE.Mesh(
        new THREE.BoxGeometry(stallDepth, 2.3, 0.16),
        this.materials.barnWoodDark
      );
      divider.position.set(stallX, 1.25, stallZ - stallLength / 2);
      divider.castShadow = true;
      this.stablesGroup.add(divider);

      // If last stall, close end divider
      if (stallIndex === 9) {
        const lastDiv = new THREE.Mesh(
          new THREE.BoxGeometry(stallDepth, 2.3, 0.16),
          this.materials.barnWoodDark
        );
        lastDiv.position.set(stallX, 1.25, stallZ + stallLength / 2);
        lastDiv.castShadow = true;
        this.stablesGroup.add(lastDiv);
      }

      // Front Partition facing aisle (Wall + Half Dutch Door + Iron Grate)
      const frontX = isWest ? -2.6 : 2.6;

      // Heavy Timber Post at door corner
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, wallHeight, 0.28),
        this.materials.barnWood
      );
      post.position.set(frontX, wallHeight / 2 + 0.22, stallZ - stallLength / 2);
      post.castShadow = true;
      this.stablesGroup.add(post);

      // Solid Lower Front Wall
      const lowerFront = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 1.25, 1.8),
        this.materials.barnWood
      );
      lowerFront.position.set(frontX, 0.74, stallZ - 0.95);
      lowerFront.castShadow = true;
      this.stablesGroup.add(lowerFront);

      // Upper Iron Grates (Grades de ferro elegantes)
      for (let g = -0.75; g <= 0.75; g += 0.25) {
        const bar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.018, 0.018, 1.0, 6),
          this.materials.ironBars
        );
        bar.position.set(frontX, 1.85, stallZ - 0.95 + g);
        this.stablesGroup.add(bar);
      }

      // Half Dutch Door (Meia-porta de cocheira fechada embaixo para o cavalo olhar por cima)
      const halfDoor = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 1.28, 1.85),
        this.materials.barnWood
      );
      halfDoor.position.set(frontX, 0.74, stallZ + 0.85);
      halfDoor.castShadow = true;
      this.stablesGroup.add(halfDoor);

      // Door 'X' cross brace
      const brace = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.14, 2.0),
        this.materials.barnWoodDark
      );
      brace.position.set(frontX, 0.74, stallZ + 0.85);
      brace.rotation.x = 0.55;
      this.stablesGroup.add(brace);

      // Golden Brass Plaque on the door with Horse's Name
      const plaqueCanvas = document.createElement('canvas');
      plaqueCanvas.width = 256;
      plaqueCanvas.height = 64;
      const pCtx = plaqueCanvas.getContext('2d');
      pCtx.fillStyle = '#b8860b';
      pCtx.fillRect(0, 0, 256, 64);
      pCtx.fillStyle = '#111111';
      pCtx.font = 'bold 24px sans-serif';
      pCtx.textAlign = 'center';
      pCtx.textBaseline = 'middle';
      pCtx.fillText(`BAIA ${i + 1}: ${horseData.name.toUpperCase()}`, 128, 32);

      const plaqueTex = new THREE.CanvasTexture(plaqueCanvas);
      const plaque = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.24, 0.95),
        new THREE.MeshLambertMaterial({ map: plaqueTex })
      );
      plaque.position.set(frontX + (isWest ? 0.08 : -0.08), 1.20, stallZ + 0.85);
      this.stablesGroup.add(plaque);

      // Corner Hay Manger (Cocho de feno)
      const manger = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.45, 0.6),
        this.materials.hayFeeder
      );
      manger.position.set(stallX + (isWest ? -1.8 : 1.8), 0.75, stallZ - 1.3);
      this.stablesGroup.add(manger);

      // --- SPAWN THE 3D STALL HORSE ---
      const stallHorse = this.createStallHorse(horseData, isWest);
      // Position horse inside stall, standing on straw, neck leaning toward door
      const horsePosX = stallX + (isWest ? -0.4 : 0.4);
      stallHorse.group.position.set(horsePosX, 0.22, stallZ + 0.85);
      stallHorse.group.rotation.y = horseFacingAngle;
      this.stablesGroup.add(stallHorse.group);

      // Absolute World Coordinates of Stall for interaction
      const worldStallPos = new THREE.Vector3(-46 + frontX, 0, stallZ + 0.85);

      this.stalls.push({
        id: i + 1,
        data: horseData,
        group: stallHorse.group,
        headBase: stallHorse.headBase,
        neckBase: stallHorse.neckBase,
        chest: stallHorse.chest,
        tail: stallHorse.tail,
        earL: stallHorse.earL,
        earR: stallHorse.earR,
        animPhase: Math.random() * 10,
        earTwitchTimer: 1.0 + Math.random() * 2.0,
        baseRotY: horseFacingAngle,
        worldPos: worldStallPos
      });
    }

    this.scene.add(this.stablesGroup);
  }

  // --- Create an Animated 3D Horse Inside a Stall ---
  createStallHorse(data, isWest) {
    const group = new THREE.Group();
    const matConfig = { flatShading: true, roughness: 0.85 };

    const horseMat = new THREE.MeshLambertMaterial({ color: data.body, ...matConfig });
    const muzzleMat = new THREE.MeshLambertMaterial({ color: data.muzzle, ...matConfig });
    const maneMat = new THREE.MeshLambertMaterial({ color: data.mane, ...matConfig });
    const hoofMat = new THREE.MeshLambertMaterial({ color: 0x1c1c1c, ...matConfig });

    // Master Spine / Body Pivot at ~1.3m height
    const spine = new THREE.Group();
    spine.position.y = 1.30;
    group.add(spine);

    // Torso: Chest, Belly, Rump
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.80, 0.78), horseMat);
    chest.position.set(0, 0, 0.35);
    chest.castShadow = true;
    spine.add(chest);

    const belly = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.72, 0.68), horseMat);
    belly.position.set(0, -0.04, -0.25);
    belly.castShadow = true;
    spine.add(belly);

    const rump = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.82, 0.72), horseMat);
    rump.position.set(0, 0.02, -0.85);
    rump.castShadow = true;
    spine.add(rump);

    // 4 Articulated Standing Legs
    [
      { x: -0.26, z: 0.42 }, { x: 0.26, z: 0.42 },
      { x: -0.28, z: -0.82 }, { x: 0.28, z: -0.82 }
    ].forEach(lp => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.25, 0.18), horseMat);
      leg.position.set(lp.x, -0.62, lp.z);
      leg.castShadow = true;
      spine.add(leg);

      const hoof = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.20), hoofMat);
      hoof.position.set(lp.x, -1.24, lp.z);
      spine.add(hoof);
    });

    // Neck & Head Hierarchy (Reaches forward over the half door into the aisle!)
    const neckBase = new THREE.Group();
    neckBase.position.set(0, 0.28, 0.65);
    spine.add(neckBase);

    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.82, 0.52), horseMat);
    neck.position.set(0, 0.35, 0.2);
    neck.rotation.x = -Math.PI / 6;
    neck.castShadow = true;
    neckBase.add(neck);

    // Mane Locks
    for (let m = 0; m < 3; m++) {
      const lock = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.20, 0.20), maneMat);
      lock.position.set(0, 0.16 + m * 0.18, -0.20);
      neck.add(lock);
    }

    // Head Base Pivot
    const headBase = new THREE.Group();
    headBase.position.set(0, 0.72, 0.42);
    neckBase.add(headBase);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.50), horseMat);
    head.position.set(0, 0, 0.16);
    head.castShadow = true;
    headBase.add(head);

    // Forelock
    const forelock = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.16), maneMat);
    forelock.position.set(0, 0.18, 0.24);
    headBase.add(forelock);

    // Muzzle & Nostrils
    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.32), muzzleMat);
    muzzle.position.set(0, -0.09, 0.50);
    muzzle.castShadow = true;
    headBase.add(muzzle);

    // Eyes
    [-0.17, 0.17].forEach(x => {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 6, 6),
        this.materials.ironBars
      );
      eye.position.set(x, 0.06, 0.22);
      headBase.add(eye);
    });

    // Pointed Independent Ears
    const earGeo = new THREE.ConeGeometry(0.055, 0.18, 4);
    const earL = new THREE.Group();
    earL.position.set(-0.11, 0.20, 0.05);
    const earLMesh = new THREE.Mesh(earGeo, horseMat);
    earLMesh.position.y = 0.09;
    earL.add(earLMesh);
    headBase.add(earL);

    const earR = new THREE.Group();
    earR.position.set(0.11, 0.20, 0.05);
    const earRMesh = new THREE.Mesh(earGeo, horseMat);
    earRMesh.position.y = 0.09;
    earR.add(earRMesh);
    headBase.add(earR);

    // Stall Halter (Cabresto de couro com fivela dourada)
    const halterNose = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.04, 0.04),
      this.materials.halterLeather
    );
    halterNose.position.set(0, -0.04, 0.42);
    headBase.add(halterNose);

    const halterCheek = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.04, 0.04),
      this.materials.halterLeather
    );
    halterCheek.position.set(0, 0.14, 0.12);
    headBase.add(halterCheek);

    // Swishing Tail
    const tailBase = new THREE.Group();
    tailBase.position.set(0, 0.32, -1.2);
    spine.add(tailBase);

    const tailMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.75, 0.14),
      maneMat
    );
    tailMesh.position.set(0, -0.35, -0.04);
    tailMesh.castShadow = true;
    tailBase.add(tailMesh);

    return {
      group,
      chest,
      neckBase,
      headBase,
      earL,
      earR,
      tail: tailBase
    };
  }

  // --- Procedural Trees & Flower Meadows ---
  buildVegetation() {
    const vegGroup = new THREE.Group();

    // 1. Trees (Pine, Oak, Autumn Birch)
    const treeCount = 135;
    for (let i = 0; i < treeCount; i++) {
      // Random coordinates, keeping arena clear
      const radius = 32 + Math.random() * 210;
      const angle = Math.random() * Math.PI * 2;
      const x = Math.sin(angle) * radius;
      const z = Math.cos(angle) * radius;

      // Don't spawn inside the river
      const riverX = 75 + Math.sin(z * 0.02) * 22;
      if (Math.abs(x - riverX) < 14) continue;

      // Don't spawn inside the Stables Complex!
      if (Math.abs(x - (-46)) < 13 && Math.abs(z) < 25) continue;

      const y = this.getTerrainHeight(x, z);
      const treeType = Math.floor(Math.random() * 3);

      const tree = new THREE.Group();
      tree.position.set(x, y, z);
      const scale = 0.85 + Math.random() * 0.6;
      tree.scale.set(scale, scale, scale);

      // Trunk
      const trunkMat = (treeType === 2) ? new THREE.MeshLambertMaterial({ color: 0xdedede }) : this.materials.wood;
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.4, 2.5, 6),
        trunkMat
      );
      trunk.position.y = 1.25;
      trunk.castShadow = true;
      tree.add(trunk);

      if (treeType === 0) {
        // Conifer / Pine (Layered cones)
        for (let lvl = 0; lvl < 3; lvl++) {
          const cone = new THREE.Mesh(
            new THREE.ConeGeometry(2.2 - lvl * 0.45, 2.4, 6),
            this.materials.foliagePine
          );
          cone.position.y = 2.6 + lvl * 1.5;
          cone.castShadow = true;
          tree.add(cone);
        }
      } else if (treeType === 1) {
        // Oak Tree (Fluffy clusters)
        const crown = new THREE.Mesh(
          new THREE.DodecahedronGeometry(2.3, 1),
          this.materials.foliageGreen
        );
        crown.position.y = 3.6;
        crown.castShadow = true;
        tree.add(crown);
      } else {
        // Autumn Birch Tree
        const crown = new THREE.Mesh(
          new THREE.DodecahedronGeometry(2.0, 1),
          this.materials.foliageAutumn
        );
        crown.position.y = 3.4;
        crown.castShadow = true;
        tree.add(crown);
      }

      vegGroup.add(tree);
    }

    // 2. Wildflowers (Red, Yellow, Purple clusters)
    const flowerGeo = new THREE.BoxGeometry(0.2, 0.35, 0.2);
    for (let c = 0; c < 35; c++) {
      const cx = (Math.random() - 0.5) * 300;
      const cz = (Math.random() - 0.5) * 300;
      if (Math.hypot(cx, cz) < 30) continue; // Keep arena clean
      if (Math.abs(cx - (-46)) < 13 && Math.abs(cz) < 25) continue; // Keep stables clean

      const colorMat = [this.materials.flowerRed, this.materials.flowerYellow, this.materials.flowerPurple][c % 3];

      for (let f = 0; f < 8; f++) {
        const fx = cx + (Math.random() - 0.5) * 6;
        const fz = cz + (Math.random() - 0.5) * 6;
        const fy = this.getTerrainHeight(fx, fz);

        const flower = new THREE.Mesh(flowerGeo, colorMat);
        flower.position.set(fx, fy + 0.18, fz);
        flower.rotation.y = Math.random() * Math.PI;
        vegGroup.add(flower);
      }
    }

    this.scene.add(vegGroup);
  }

  // --- Historic Windmill on Ridge ---
  buildWindmill() {
    const wx = -90;
    const wz = -70;
    const wy = this.getTerrainHeight(wx, wz);

    const millGroup = new THREE.Group();
    millGroup.position.set(wx, wy, wz);

    // Stone base tower
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(3.5, 4.8, 11, 8),
      this.materials.stone
    );
    tower.position.y = 5.5;
    tower.castShadow = true;
    millGroup.add(tower);

    // Thatched Roof
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(4.2, 4.5, 8),
      this.materials.woodDark
    );
    roof.position.y = 13;
    roof.castShadow = true;
    millGroup.add(roof);

    // Rotor hub & 4 wooden sails
    this.windmillBlades = new THREE.Group();
    this.windmillBlades.position.set(0, 11, 3.8);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.6, 0.6, 1.2, 8),
      this.materials.wood
    );
    hub.rotation.x = Math.PI / 2;
    this.windmillBlades.add(hub);

    for (let b = 0; b < 4; b++) {
      const sailArm = new THREE.Group();
      sailArm.rotation.z = b * (Math.PI / 2);

      const spar = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 9, 0.2),
        this.materials.wood
      );
      spar.position.y = 4.5;
      sailArm.add(spar);

      const cloth = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 7.5, 0.05),
        new THREE.MeshLambertMaterial({ color: 0xf5f5f5, side: THREE.DoubleSide })
      );
      cloth.position.set(0.8, 5, 0);
      sailArm.add(cloth);

      this.windmillBlades.add(sailArm);
    }

    millGroup.add(this.windmillBlades);
    this.animatedProps.push({
      update: (dt) => {
        this.windmillBlades.rotation.z += dt * 0.8;
      }
    });

    this.scene.add(millGroup);
  }

  // --- Show Jumping Obstacle Course (8 Numbered Jumps) ---
  buildShowJumpingCourse() {
    const courseLayout = [
      { x: -16, z: 0, rot: 0, num: 1, color: this.materials.hurdlePoleRed },
      { x: -10, z: -14, rot: Math.PI / 4, num: 2, color: this.materials.hurdlePoleBlue },
      { x: 10, z: -14, rot: -Math.PI / 4, num: 3, color: this.materials.hurdlePoleRed },
      { x: 16, z: 0, rot: 0, num: 4, color: this.materials.hurdlePoleWhite },
      { x: 10, z: 14, rot: Math.PI / 4, num: 5, color: this.materials.hurdlePoleBlue },
      { x: -10, z: 14, rot: -Math.PI / 4, num: 6, color: this.materials.hurdlePoleRed },
      { x: 0, z: 20, rot: Math.PI / 2, num: 7, color: this.materials.hurdlePoleBlue },
      { x: 0, z: -20, rot: Math.PI / 2, num: 8, color: this.materials.hurdlePoleWhite }
    ];

    courseLayout.forEach(data => {
      const y = this.getTerrainHeight(data.x, data.z);
      const hurdle = new THREE.Group();
      hurdle.position.set(data.x, y, data.z);
      hurdle.rotation.y = data.rot;

      // Two side uprights
      [-2.6, 2.6].forEach(xOff => {
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.35, 1.8, 0.35),
          this.materials.woodDark
        );
        post.position.set(xOff, 0.9, 0);
        post.castShadow = true;
        hurdle.add(post);

        // Ground feet
        const foot = new THREE.Mesh(
          new THREE.BoxGeometry(0.3, 0.15, 1.4),
          this.materials.woodDark
        );
        foot.position.set(xOff, 0.08, 0);
        hurdle.add(foot);
      });

      // Top Jump Pole
      const poleGeo = new THREE.CylinderGeometry(0.12, 0.12, 5.2, 8);
      poleGeo.rotateZ(Math.PI / 2);
      const pole = new THREE.Mesh(poleGeo, data.color);
      pole.position.set(0, 1.15, 0);
      pole.castShadow = true;
      hurdle.add(pole);

      // Lower decorative pole
      const lowerPole = new THREE.Mesh(poleGeo, this.materials.hurdlePoleWhite);
      lowerPole.position.set(0, 0.55, 0);
      lowerPole.castShadow = true;
      hurdle.add(lowerPole);

      // Number banner
      const bannerCanvas = document.createElement('canvas');
      bannerCanvas.width = 128;
      bannerCanvas.height = 128;
      const bCtx = bannerCanvas.getContext('2d');
      bCtx.fillStyle = '#ffd700';
      bCtx.fillRect(0, 0, 128, 128);
      bCtx.fillStyle = '#111';
      bCtx.font = 'bold 72px sans-serif';
      bCtx.textAlign = 'center';
      bCtx.textBaseline = 'middle';
      bCtx.fillText(data.num.toString(), 64, 64);

      const bannerTex = new THREE.CanvasTexture(bannerCanvas);
      const banner = new THREE.Mesh(
        new THREE.PlaneGeometry(0.65, 0.65),
        new THREE.MeshBasicMaterial({ map: bannerTex, side: THREE.DoubleSide })
      );
      banner.position.set(-2.6, 2.05, 0);
      hurdle.add(banner);

      this.scene.add(hurdle);

      this.hurdles.push({
        group: hurdle,
        pole: pole,
        number: data.num,
        cleared: false,
        knockedDown: false,
        pos: new THREE.Vector3(data.x, y, data.z),
        radius: 2.8,
        height: 1.15
      });
    });
  }

  // --- Spawn Collectibles (Golden Carrots & Juicy Apples) ---
  spawnCollectibles() {
    const carrotPositions = [
      { x: 0, z: 0 },
      { x: -90, z: -62 }, // near windmill
      { x: 75, z: 0 }, // on the wooden bridge!
      { x: 35, z: 50 },
      { x: -45, z: 60 },
      { x: -60, z: -30 },
      { x: 50, z: -55 },
      { x: 120, z: 40 },
      { x: -110, z: 30 },
      { x: -40, z: -110 },
      { x: 70, z: 110 },
      { x: 110, z: -90 }
    ];

    carrotPositions.forEach((cp, idx) => {
      const y = this.getTerrainHeight(cp.x, cp.z);
      const carrotGroup = new THREE.Group();
      carrotGroup.position.set(cp.x, y + 1.2, cp.z);

      const rootGeo = new THREE.ConeGeometry(0.25, 0.9, 7);
      rootGeo.rotateX(Math.PI);
      const root = new THREE.Mesh(rootGeo, this.materials.goldCarrot);
      root.castShadow = true;
      carrotGroup.add(root);

      for (let g = 0; g < 3; g++) {
        const leaf = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.45, 0.08),
          this.materials.carrotGreens
        );
        leaf.position.set((g - 1) * 0.1, 0.45, 0);
        leaf.rotation.z = (g - 1) * 0.35;
        carrotGroup.add(leaf);
      }

      this.scene.add(carrotGroup);
      this.carrots.push({
        group: carrotGroup,
        baseY: y + 1.2,
        phase: idx * 0.8,
        collected: false
      });
    });

    for (let a = 0; a < 18; a++) {
      const angle = (a / 18) * Math.PI * 2;
      const dist = 32 + (a % 3) * 25;
      const ax = Math.sin(angle) * dist;
      const az = Math.cos(angle) * dist;
      const ay = this.getTerrainHeight(ax, az);

      const apple = new THREE.Mesh(
        new THREE.SphereGeometry(0.3, 8, 8),
        this.materials.appleRed
      );
      apple.position.set(ax, ay + 1.0, az);
      apple.castShadow = true;
      this.scene.add(apple);

      this.apples.push({
        mesh: apple,
        baseY: ay + 1.0,
        phase: a * 0.5,
        collected: false
      });
    }
  }

  // --- Animation Loop Update ---
  update(dt, playerPosition, particleSystem) {
    // 1. Animated Props (Windmill blades, etc.)
    this.animatedProps.forEach(p => p.update(dt));

    // 2. Animate the 20 Stall Horses (Baias de Cavalos)
    this.currentNearbyStall = null;
    let closestDist = 999;
    const nowTime = performance.now() * 0.002;

    this.stalls.forEach(s => {
      // Idle breathing
      const breath = Math.sin(nowTime * 1.6 + s.animPhase);
      s.chest.scale.set(1 + breath * 0.02, 1 + breath * 0.025, 1);

      // Tail swish
      s.tail.rotation.y = Math.sin(nowTime * 2.2 + s.animPhase) * 0.16;

      // Independent ear twitching
      s.earTwitchTimer -= dt;
      if (s.earTwitchTimer <= 0) {
        s.earTwitchTimer = 1.2 + Math.random() * 2.5;
        s.earL.rotation.y = (Math.random() - 0.5) * 0.5;
        s.earR.rotation.y = (Math.random() - 0.5) * 0.5;
      }

      // Check distance to player
      if (playerPosition) {
        const dist = s.worldPos.distanceTo(playerPosition);
        if (dist < 6.5) {
          // Look at player attentively!
          const angleToPlayer = Math.atan2(playerPosition.x - s.worldPos.x, playerPosition.z - s.worldPos.z);
          const relAngle = angleToPlayer - s.baseRotY;
          const targetRot = Math.max(-1.1, Math.min(1.1, Math.sin(relAngle)));
          s.headBase.rotation.y += (targetRot - s.headBase.rotation.y) * 0.12;
          s.headBase.rotation.x = Math.sin(nowTime * 2) * 0.04 - 0.04;

          // Detect closest stall for mount prompt
          if (dist < 4.2 && dist < closestDist) {
            closestDist = dist;
            this.currentNearbyStall = s;
          }
        } else {
          // Return to calm forward gaze over half door
          s.headBase.rotation.y += (0 - s.headBase.rotation.y) * 0.05;
          s.headBase.rotation.x = Math.sin(nowTime * 1.2 + s.animPhase) * 0.03;
        }
      }
    });

    // 3. Animate and Check Collectibles
    const now = performance.now() * 0.003;

    // Carrots
    this.carrots.forEach(c => {
      if (c.collected) return;
      c.group.rotation.y += dt * 2.2;
      c.group.position.y = c.baseY + Math.sin(now + c.phase) * 0.25;

      if (playerPosition) {
        const dist = c.group.position.distanceTo(playerPosition);
        if (dist < 1.8) {
          c.collected = true;
          c.group.visible = false;
          if (window.horseAudio) window.horseAudio.playPickup(true);
          if (particleSystem) particleSystem.spawnSparkleBurst(c.group.position, 0xffd700, 30);
          if (window.onCarrotCollected) window.onCarrotCollected();
        }
      }
    });

    // Apples
    this.apples.forEach(a => {
      if (a.collected) return;
      a.mesh.rotation.y += dt * 1.8;
      a.mesh.position.y = a.baseY + Math.sin(now + a.phase) * 0.2;

      if (playerPosition) {
        const dist = a.mesh.position.distanceTo(playerPosition);
        if (dist < 1.7) {
          a.collected = true;
          a.mesh.visible = false;
          if (window.horseAudio) window.horseAudio.playPickup(false);
          if (particleSystem) particleSystem.spawnSparkleBurst(a.mesh.position, 0xd32f2f, 20);
          if (window.onAppleCollected) window.onAppleCollected();
        }
      }
    });

    // 4. Check Hurdles jumping
    if (playerPosition) {
      this.hurdles.forEach(h => {
        if (h.cleared || h.knockedDown) return;
        const horizDist = Math.hypot(playerPosition.x - h.pos.x, playerPosition.z - h.pos.z);
        if (horizDist < 2.0) {
          const horseY = playerPosition.y;
          const hurdleTopY = h.pos.y + h.height;

          if (horseY > hurdleTopY + 0.15) {
            h.cleared = true;
            if (window.horseAudio) window.horseAudio.playCheckpoint();
            if (particleSystem) particleSystem.spawnSparkleBurst(h.pos.clone().setY(hurdleTopY), 0x00e676, 25);
            if (window.onHurdleCleared) window.onHurdleCleared(h.number);
          } else if (horseY < hurdleTopY + 0.1) {
            h.knockedDown = true;
            h.pole.position.y = 0.2;
            h.pole.rotation.x = 0.4;
            if (window.horseAudio) window.horseAudio.playSnort();
            if (window.onHurdleKnocked) window.onHurdleKnocked(h.number);
          }
        }
      });
    }
  }
}

window.GameWorld = GameWorld;
window.STALL_HORSES_DATA = STALL_HORSES_DATA;
