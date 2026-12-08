import * as THREE from 'three';
import { textureFactory } from './textures.js';

export class MysticFallsWorld {
  constructor(scene) {
    this.scene = scene;
    this.textureLoader = new THREE.TextureLoader();
    this.colliders = [];
    this.interactables = [];
    this.lights = [];
    
    // Landmark positions for compass
    this.landmarks = {
      grill: new THREE.Vector3(-35, 0, 10),
      clockTower: new THREE.Vector3(0, 0, -45),
      gazebo: new THREE.Vector3(0, 0, 0)
    };

    this.initMaterials();
    this.initGeometries();
    this.init();
  }

  // =========================================================
  // PERFORMANCE OPTIMIZATION: SHARED MATERIALS & PBR TEXTURES
  // =========================================================
  initMaterials() {
    // 1. Cobblestone Plaza & Paths
    const cobbleTex = textureFactory.getCobblestone(16, 16);
    this.matCobble = new THREE.MeshStandardMaterial({
      map: cobbleTex.map,
      bumpMap: cobbleTex.bumpMap,
      bumpScale: 0.06,
      roughness: 0.82,
      metalness: 0.05
    });

    // 2. Weathered Virginia Red Brick
    const brickTex = textureFactory.getBrick(6, 14);
    this.matBrick = new THREE.MeshStandardMaterial({
      map: brickTex.map,
      bumpMap: brickTex.bumpMap,
      bumpScale: 0.05,
      roughness: 0.78,
      metalness: 0.02
    });

    // 3. Rustic Timber Wood Planks
    const woodTex = textureFactory.getWoodPlanks(6, 4);
    this.matWood = new THREE.MeshStandardMaterial({
      map: woodTex.map,
      bumpMap: woodTex.bumpMap,
      bumpScale: 0.04,
      roughness: 0.75,
      metalness: 0.02
    });

    // 4. Nocturnal Lawn Grass
    const grassTex = textureFactory.getGrass(8, 8);
    this.matGrass = new THREE.MeshStandardMaterial({
      map: grassTex.map,
      bumpMap: grassTex.bumpMap,
      bumpScale: 0.03,
      roughness: 0.9,
      metalness: 0.0
    });

    // 5. Gothic Roof Slate
    const slateTex = textureFactory.getRoofSlate(8, 8);
    this.matSlate = new THREE.MeshStandardMaterial({
      map: slateTex.map,
      bumpMap: slateTex.bumpMap,
      bumpScale: 0.04,
      roughness: 0.65,
      metalness: 0.1
    });

    // 6. Asphalt Road
    const asphaltTex = textureFactory.getAsphalt(20, 20);
    this.matAsphalt = new THREE.MeshStandardMaterial({
      map: asphaltTex.map,
      bumpMap: asphaltTex.bumpMap,
      bumpScale: 0.03,
      roughness: 0.88,
      metalness: 0.08
    });

    // 7. Reusable Shared Common Materials
    this.matStoneTrim = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75 });
    this.matCastIron = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.85 });
    this.matWarmBulb = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    this.matLitWindow = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    this.matCopperPatina = new THREE.MeshStandardMaterial({ color: 0x0f5132, roughness: 0.55, metalness: 0.2 });
    this.matTreeLeaf = new THREE.MeshStandardMaterial({ color: 0x0d2818, roughness: 0.85 });
    this.matTreeTrunk = new THREE.MeshStandardMaterial({ color: 0x1c130d, roughness: 0.9 });
  }

  // =========================================================
  // PERFORMANCE OPTIMIZATION: SHARED GEOMETRIES
  // =========================================================
  initGeometries() {
    this.geoBenchSeat = new THREE.BoxGeometry(3, 0.12, 0.8);
    this.geoBenchBack = new THREE.BoxGeometry(3, 0.6, 0.1);
    this.geoBenchLeg = new THREE.BoxGeometry(0.1, 0.6, 0.8);
    this.geoLampPost = new THREE.CylinderGeometry(0.18, 0.3, 5.5, 8);
    this.geoLampFixture = new THREE.CylinderGeometry(0.4, 0.25, 0.8, 6);
    this.geoLampBulb = new THREE.SphereGeometry(0.25, 8, 8);
    this.geoTreeLeaf1 = new THREE.ConeGeometry(3.5, 4.0, 7);
    this.geoTreeLeaf2 = new THREE.ConeGeometry(2.8, 3.8, 7);
    this.geoTreeLeaf3 = new THREE.ConeGeometry(2.1, 3.5, 7);
  }

  init() {
    this.buildSkyAndFog();
    this.buildGroundAndStreets();
    this.buildCentralPark();
    this.buildClockTower();
    this.buildMysticGrill();
    this.buildTownBuildings();
    this.buildClassicCar();
    this.buildStreetLamps();
    this.buildTrees();
  }

  buildSkyAndFog() {
    // Gothic midnight Virginia fog
    this.scene.fog = new THREE.FogExp2(0x0e1424, 0.009);
    this.scene.background = new THREE.Color(0x070b16);

    // Full Moon high in the night sky
    const moonGeo = new THREE.SphereGeometry(14, 24, 24);
    const moonMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const moon = new THREE.Mesh(moonGeo, moonMat);
    moon.position.set(120, 180, -160);
    this.scene.add(moon);

    // Moon Glow halo
    const glowGeo = new THREE.SphereGeometry(18, 24, 24);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.35,
      side: THREE.BackSide
    });
    const moonGlow = new THREE.Mesh(glowGeo, glowMat);
    moon.add(moonGlow);

    // Moonlight Directional Light
    const moonLight = new THREE.DirectionalLight(0xb0c8f5, 2.4);
    moonLight.position.set(70, 130, -90);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.width = 1024;
    moonLight.shadow.mapSize.height = 1024;
    moonLight.shadow.camera.near = 10;
    moonLight.shadow.camera.far = 300;
    moonLight.shadow.camera.left = -65;
    moonLight.shadow.camera.right = 65;
    moonLight.shadow.camera.top = 65;
    moonLight.shadow.camera.bottom = -65;
    moonLight.shadow.bias = -0.0006;
    this.scene.add(moonLight);
    this.moonLight = moonLight;

    // Rich Ambient Night Light
    const ambientLight = new THREE.AmbientLight(0x334466, 1.35);
    this.scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0x283b5e, 0x141f18, 0.9);
    this.scene.add(hemiLight);
  }

  buildGroundAndStreets() {
    // 1. Main Outer Ground (Asphalt textured)
    const groundGeo = new THREE.PlaneGeometry(300, 300);
    const ground = new THREE.Mesh(groundGeo, this.matAsphalt);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // 2. Cobblestone Town Square Plaza (Center)
    const plazaGeo = new THREE.BoxGeometry(70, 0.2, 70);
    const plaza = new THREE.Mesh(plazaGeo, this.matCobble);
    plaza.position.set(0, 0.1, 0);
    plaza.receiveShadow = true;
    this.scene.add(plaza);

    // Roads encircling the plaza
    const roadNorth = new THREE.Mesh(new THREE.BoxGeometry(160, 0.15, 14), this.matAsphalt);
    roadNorth.position.set(0, 0.08, -42);
    this.scene.add(roadNorth);

    const roadSouth = new THREE.Mesh(new THREE.BoxGeometry(160, 0.15, 14), this.matAsphalt);
    roadSouth.position.set(0, 0.08, 42);
    this.scene.add(roadSouth);

    const roadWest = new THREE.Mesh(new THREE.BoxGeometry(14, 0.15, 120), this.matAsphalt);
    roadWest.position.set(-42, 0.08, 0);
    this.scene.add(roadWest);

    const roadEast = new THREE.Mesh(new THREE.BoxGeometry(14, 0.15, 120), this.matAsphalt);
    roadEast.position.set(42, 0.08, 0);
    this.scene.add(roadEast);

    // Sidewalk Curbs
    const curbNorth = new THREE.Mesh(new THREE.BoxGeometry(74, 0.4, 1.5), this.matStoneTrim);
    curbNorth.position.set(0, 0.2, -35.5);
    this.scene.add(curbNorth);

    const curbSouth = new THREE.Mesh(new THREE.BoxGeometry(74, 0.4, 1.5), this.matStoneTrim);
    curbSouth.position.set(0, 0.2, 35.5);
    this.scene.add(curbSouth);

    const curbWest = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.4, 74), this.matStoneTrim);
    curbWest.position.set(-35.5, 0.2, 0);
    this.scene.add(curbWest);

    const curbEast = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.4, 74), this.matStoneTrim);
    curbEast.position.set(35.5, 0.2, 0);
    this.scene.add(curbEast);
  }

  buildCentralPark() {
    // 4 Textured Grass Lawns around the center
    const grassGeo = new THREE.BoxGeometry(26, 0.25, 26);
    const positions = [
      [-16, 0.15, -16],
      [16, 0.15, -16],
      [-16, 0.15, 16],
      [16, 0.15, 16]
    ];

    positions.forEach(pos => {
      const grass = new THREE.Mesh(grassGeo, this.matGrass);
      grass.position.set(pos[0], pos[1], pos[2]);
      grass.receiveShadow = true;
      this.scene.add(grass);
    });

    // Central Victorian Gazebo
    this.buildGazebo(new THREE.Vector3(0, 0, 0));

    // Founder Statue
    this.buildFounderStatue(new THREE.Vector3(0, 0, 20));

    // Park Benches (Using shared materials and geometries)
    this.buildBench(new THREE.Vector3(-10, 0.2, 8), 0);
    this.buildBench(new THREE.Vector3(10, 0.2, 8), 0);
    this.buildBench(new THREE.Vector3(-10, 0.2, -8), Math.PI);
    this.buildBench(new THREE.Vector3(10, 0.2, -8), Math.PI);
  }

  buildGazebo(pos) {
    const group = new THREE.Group();
    group.position.copy(pos);

    // Elevated Wooden/Stone Platform
    const baseGeo = new THREE.CylinderGeometry(7, 7.5, 1.2, 8);
    const base = new THREE.Mesh(baseGeo, this.matWood);
    base.position.y = 0.6;
    base.receiveShadow = true;
    base.castShadow = true;
    group.add(base);
    this.colliders.push(new THREE.Box3().setFromObject(base));

    // Wooden Pillars (8 columns)
    const pillarRadius = 6;
    const pillarGeo = new THREE.CylinderGeometry(0.2, 0.25, 5, 8);
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const px = Math.cos(angle) * pillarRadius;
      const pz = Math.sin(angle) * pillarRadius;

      const pillar = new THREE.Mesh(pillarGeo, this.matWood);
      pillar.position.set(px, 3.7, pz);
      pillar.castShadow = true;
      group.add(pillar);

      if (i !== 2) {
        const nextAngle = ((i + 1) / 8) * Math.PI * 2;
        const midX = (px + Math.cos(nextAngle) * pillarRadius) / 2;
        const midZ = (pz + Math.sin(nextAngle) * pillarRadius) / 2;
        const rail = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1, 0.15), this.matWood);
        rail.position.set(midX, 1.7, midZ);
        rail.lookAt(new THREE.Vector3(pos.x, 1.7, pos.z));
        rail.rotateY(Math.PI / 2);
        group.add(rail);
      }
    }

    // Gazebo Slate Roof
    const roofGeo = new THREE.ConeGeometry(8.5, 4.5, 8);
    const roof = new THREE.Mesh(roofGeo, this.matSlate);
    roof.position.y = 8.4;
    roof.castShadow = true;
    group.add(roof);

    // Warm Hanging Lantern in Gazebo Center
    const lantern = new THREE.Mesh(this.geoLampFixture, this.matWarmBulb);
    lantern.position.y = 5.2;
    group.add(lantern);

    const gazeboLight = new THREE.PointLight(0xf59e0b, 1.5, 20, 2);
    gazeboLight.position.y = 5.0;
    group.add(gazeboLight);
    this.lights.push(gazeboLight);

    this.scene.add(group);
  }

  buildFounderStatue(pos) {
    const group = new THREE.Group();
    group.position.copy(pos);

    // Textured Stone Pedestal
    const pedGeo = new THREE.BoxGeometry(2.6, 2.8, 2.6);
    const pedestal = new THREE.Mesh(pedGeo, this.matCobble);
    pedestal.position.y = 1.4;
    pedestal.castShadow = true;
    group.add(pedestal);
    this.colliders.push(new THREE.Box3().setFromObject(pedestal));

    // Bronze Plaque
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.8), new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.25 }));
    plaque.position.set(0, 1.6, 1.32);
    group.add(plaque);

    // Bronze Figure
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x24201d, roughness: 0.5, metalness: 0.75 });
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.75, 2.4, 10), bronzeMat);
    coat.position.y = 4.0;
    coat.castShadow = true;
    group.add(coat);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 10), bronzeMat);
    head.position.y = 5.4;
    group.add(head);

    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.5, 10), bronzeMat);
    hat.position.y = 5.8;
    group.add(hat);

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 10), bronzeMat);
    brim.position.y = 5.55;
    group.add(brim);

    this.scene.add(group);
  }

  buildBench(pos, rotationY) {
    const benchGroup = new THREE.Group();
    benchGroup.position.copy(pos);
    benchGroup.rotation.y = rotationY;

    // Seat
    const seat = new THREE.Mesh(this.geoBenchSeat, this.matWood);
    seat.position.y = 0.55;
    benchGroup.add(seat);

    // Backrest
    const back = new THREE.Mesh(this.geoBenchBack, this.matWood);
    back.position.set(0, 1.0, -0.35);
    benchGroup.add(back);

    // Cast iron legs
    const leg1 = new THREE.Mesh(this.geoBenchLeg, this.matCastIron);
    leg1.position.set(-1.3, 0.3, 0);
    benchGroup.add(leg1);

    const leg2 = new THREE.Mesh(this.geoBenchLeg, this.matCastIron);
    leg2.position.set(1.3, 0.3, 0);
    benchGroup.add(leg2);

    this.scene.add(benchGroup);
  }

  // =========================================================
  // THE ICONIC CLOCK TOWER (Torre do Relógio de Mystic Falls)
  // =========================================================
  buildClockTower() {
    const towerGroup = new THREE.Group();
    towerGroup.position.copy(this.landmarks.clockTower);

    // 1. Lower Stone Base (Cobblestone textured)
    const baseGeo = new THREE.BoxGeometry(14, 12, 14);
    const towerBase = new THREE.Mesh(baseGeo, this.matCobble);
    towerBase.position.y = 6;
    towerBase.castShadow = true;
    towerBase.receiveShadow = true;
    towerGroup.add(towerBase);
    this.colliders.push(new THREE.Box3().setFromObject(towerBase));

    // Gothic Arched Portal Entrance
    const door = new THREE.Mesh(new THREE.BoxGeometry(4, 7, 0.5), this.matWood);
    door.position.set(0, 3.5, 7.1);
    towerGroup.add(door);

    // 2. Mid Brick Shaft (Virginia Red Brick Textured!)
    const shaftGeo = new THREE.BoxGeometry(11, 16, 11);
    const towerShaft = new THREE.Mesh(shaftGeo, this.matBrick);
    towerShaft.position.y = 20;
    towerShaft.castShadow = true;
    towerShaft.receiveShadow = true;
    towerGroup.add(towerShaft);
    this.colliders.push(new THREE.Box3().setFromObject(towerShaft));

    // Mid Cornice Balcony (Player can land here!)
    const midLedgeGeo = new THREE.BoxGeometry(13.5, 1.2, 13.5);
    const midLedge = new THREE.Mesh(midLedgeGeo, this.matStoneTrim);
    midLedge.position.y = 28.5;
    midLedge.castShadow = true;
    midLedge.receiveShadow = true;
    towerGroup.add(midLedge);
    this.colliders.push(new THREE.Box3().setFromObject(midLedge));

    // 3. Clock Chamber (Brick + Stone)
    const clockChamberGeo = new THREE.BoxGeometry(10, 8, 10);
    const chamber = new THREE.Mesh(clockChamberGeo, this.matBrick);
    chamber.position.y = 33;
    chamber.castShadow = true;
    towerGroup.add(chamber);
    this.colliders.push(new THREE.Box3().setFromObject(chamber));

    // 4. Clock Faces on all 4 sides with generated antique texture!
    const clockTexture = this.textureLoader.load('assets/clock_face.jpg');
    const clockMat = new THREE.MeshBasicMaterial({
      map: clockTexture,
      toneMapped: false
    });
    const clockFaceGeo = new THREE.CircleGeometry(3.2, 24);

    // South Face
    const clockSouth = new THREE.Mesh(clockFaceGeo, clockMat);
    clockSouth.position.set(0, 33, 5.08);
    towerGroup.add(clockSouth);

    // North Face
    const clockNorth = new THREE.Mesh(clockFaceGeo, clockMat);
    clockNorth.position.set(0, 33, -5.08);
    clockNorth.rotation.y = Math.PI;
    towerGroup.add(clockNorth);

    // East Face
    const clockEast = new THREE.Mesh(clockFaceGeo, clockMat);
    clockEast.position.set(5.08, 33, 0);
    clockEast.rotation.y = Math.PI / 2;
    towerGroup.add(clockEast);

    // West Face
    const clockWest = new THREE.Mesh(clockFaceGeo, clockMat);
    clockWest.position.set(-5.08, 33, 0);
    clockWest.rotation.y = -Math.PI / 2;
    towerGroup.add(clockWest);

    // Clock Glow
    const clockGlow = new THREE.PointLight(0xfef08a, 2.8, 30, 2);
    clockGlow.position.set(0, 33, 6);
    towerGroup.add(clockGlow);
    this.lights.push(clockGlow);

    // 5. Belfry / Bell Platform Ledge
    const belfryLedgeGeo = new THREE.BoxGeometry(12, 1.2, 12);
    const belfryLedge = new THREE.Mesh(belfryLedgeGeo, this.matStoneTrim);
    belfryLedge.position.y = 37.5;
    belfryLedge.castShadow = true;
    belfryLedge.receiveShadow = true;
    towerGroup.add(belfryLedge);
    this.colliders.push(new THREE.Box3().setFromObject(belfryLedge));

    const belfryRoof = new THREE.Mesh(new THREE.BoxGeometry(8, 5, 8), this.matStoneTrim);
    belfryRoof.position.y = 40.5;
    towerGroup.add(belfryRoof);

    // Bronze Bell
    const bellMat = new THREE.MeshStandardMaterial({ color: 0x92400e, metalness: 0.8, roughness: 0.3 });
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.6, 2.2, 12), bellMat);
    bell.position.set(0, 39.5, 0);
    towerGroup.add(bell);

    // 6. Pyramidal Spire Roof (Aged Copper Patina)
    const spireGeo = new THREE.ConeGeometry(7, 14, 4);
    const spire = new THREE.Mesh(spireGeo, this.matCopperPatina);
    spire.position.y = 50;
    spire.rotation.y = Math.PI / 4;
    spire.castShadow = true;
    towerGroup.add(spire);

    // Weather Vane Pin
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 4, 8), new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.9 }));
    pin.position.y = 59;
    towerGroup.add(pin);

    this.scene.add(towerGroup);
  }

  // =========================================================
  // THE MYSTIC GRILL (Taverna de Mystic Falls)
  // =========================================================
  buildMysticGrill() {
    const grillGroup = new THREE.Group();
    grillGroup.position.copy(this.landmarks.grill);

    // 1. Main 2-story building (Textured Rustic Timber)
    const buildingGeo = new THREE.BoxGeometry(26, 12, 14);
    const building = new THREE.Mesh(buildingGeo, this.matWood);
    building.position.set(0, 6, -7);
    building.castShadow = true;
    building.receiveShadow = true;
    grillGroup.add(building);
    this.colliders.push(new THREE.Box3().setFromObject(building));

    // 2. Pitched Slate Roof
    const roofGeo = new THREE.ConeGeometry(20, 6, 4);
    const roof = new THREE.Mesh(roofGeo, this.matSlate);
    roof.position.set(0, 15, -7);
    roof.rotation.y = Math.PI / 4;
    grillGroup.add(roof);

    // 3. Front Wooden Porch Deck (Wood Plank Textured)
    const porchGeo = new THREE.BoxGeometry(26, 0.8, 5);
    const porch = new THREE.Mesh(porchGeo, this.matWood);
    porch.position.set(0, 0.4, 2.5);
    porch.receiveShadow = true;
    porch.castShadow = true;
    grillGroup.add(porch);
    this.colliders.push(new THREE.Box3().setFromObject(porch));

    // Porch Roof Awning
    const awningGeo = new THREE.BoxGeometry(26, 0.5, 5);
    const awning = new THREE.Mesh(awningGeo, this.matSlate);
    awning.position.set(0, 4.6, 2.5);
    awning.castShadow = true;
    grillGroup.add(awning);

    // Porch Support Pillars
    const postGeo = new THREE.CylinderGeometry(0.2, 0.2, 4.2, 8);
    for (let x = -12; x <= 12; x += 6) {
      const post = new THREE.Mesh(postGeo, this.matWood);
      post.position.set(x, 2.5, 4.8);
      post.castShadow = true;
      grillGroup.add(post);
    }

    // Front Doors
    const grillDoors = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.6, 0.2), this.matWood);
    grillDoors.position.set(0, 2.6, 0.1);
    grillGroup.add(grillDoors);

    // Windows with Warm Interior Glow
    const winGeo = new THREE.PlaneGeometry(2.4, 2);
    [-8, -4, 4, 8].forEach(x => {
      const win = new THREE.Mesh(winGeo, this.matLitWindow);
      win.position.set(x, 2.6, 0.15);
      grillGroup.add(win);

      const winTop = new THREE.Mesh(winGeo, this.matLitWindow);
      winTop.position.set(x, 8.5, 0.15);
      grillGroup.add(winTop);
    });

    // =========================================================
    // ICONIC MYSTIC GRILL SIGN
    // =========================================================
    const signTexture = this.textureLoader.load('assets/mystic_grill.jpg');
    const signMat = new THREE.MeshStandardMaterial({
      map: signTexture,
      roughness: 0.5,
      metalness: 0.1
    });
    const signMesh = new THREE.Mesh(new THREE.BoxGeometry(6.5, 4.0, 0.3), signMat);
    signMesh.position.set(0, 6.8, 2.6);
    signMesh.castShadow = true;
    grillGroup.add(signMesh);

    // Warm Sign & Porch Lighting (distance & decay tuned for high FPS)
    const signLight = new THREE.PointLight(0xf59e0b, 2.8, 20, 2);
    signLight.position.set(0, 6.8, 4.0);
    grillGroup.add(signLight);
    this.lights.push(signLight);

    const porchLight = new THREE.PointLight(0xfba01a, 2.0, 16, 2);
    porchLight.position.set(0, 4.0, 2.5);
    grillGroup.add(porchLight);
    this.lights.push(porchLight);

    // Patio Tables
    this.buildPatioTable(grillGroup, new THREE.Vector3(-6, 0.8, 3.0));
    this.buildPatioTable(grillGroup, new THREE.Vector3(6, 0.8, 3.0));

    this.scene.add(grillGroup);
  }

  buildPatioTable(parent, pos) {
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.1, 12), this.matCastIron);
    top.position.set(pos.x, pos.y + 0.9, pos.z);
    parent.add(top);

    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.9, 8), this.matCastIron);
    leg.position.set(pos.x, pos.y + 0.45, pos.z);
    parent.add(leg);

    // Bourbon Bottle & Glass prop
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.85 });
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.4, 8), glassMat);
    bottle.position.set(pos.x + 0.2, pos.y + 1.15, pos.z);
    parent.add(bottle);
  }

  // =========================================================
  // SURROUNDING TOWN BUILDINGS (Brick Textured!)
  // =========================================================
  buildTownBuildings() {
    this.buildShopBuilding(new THREE.Vector3(50, 0, -10), 22, 14, 16, "Lojas dos Fundadores");
    this.buildShopBuilding(new THREE.Vector3(50, 0, 18), 22, 12, 16, "Delegacia de Mystic Falls");
    this.buildShopBuilding(new THREE.Vector3(-42, 0, -28), 18, 11, 14, "Antiquário Gilbert");
    this.buildShopBuilding(new THREE.Vector3(-28, 0, -52), 24, 12, 14, "Biblioteca Municipal");
    this.buildShopBuilding(new THREE.Vector3(28, 0, -52), 24, 12, 14, "Sociedade Histórica");
  }

  buildShopBuilding(pos, width, height, depth, name) {
    const group = new THREE.Group();
    group.position.copy(pos);

    // Textured Brick Building
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), this.matBrick);
    bldg.position.y = height / 2;
    bldg.castShadow = true;
    bldg.receiveShadow = true;
    group.add(bldg);
    this.colliders.push(new THREE.Box3().setFromObject(bldg));

    // Lit Windows
    const winGeo = new THREE.PlaneGeometry(1.8, 1.8);
    for (let x = -width / 2 + 3; x <= width / 2 - 3; x += 5.5) {
      const w1 = new THREE.Mesh(winGeo, this.matLitWindow);
      w1.position.set(x, 2.5, depth / 2 + 0.05);
      group.add(w1);

      const w2 = new THREE.Mesh(winGeo, this.matLitWindow);
      w2.position.set(x, height - 3.5, depth / 2 + 0.05);
      group.add(w2);
    }

    this.scene.add(group);
  }

  // =========================================================
  // DAMON'S CLASSIC 1969 CHEVY CAMARO
  // =========================================================
  buildClassicCar() {
    const car = new THREE.Group();
    car.position.set(-24, 0.4, 14);
    car.rotation.y = -Math.PI / 10;

    const carPaint = new THREE.MeshStandardMaterial({
      color: 0x0a162b,
      metalness: 0.85,
      roughness: 0.2
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.95,
      roughness: 0.1
    });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.8, 5.2), carPaint);
    chassis.position.y = 0.5;
    chassis.castShadow = true;
    car.add(chassis);
    this.colliders.push(new THREE.Box3().setFromObject(chassis));

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.7, 2.6), carPaint);
    cabin.position.set(0, 1.25, -0.3);
    cabin.castShadow = true;
    car.add(cabin);

    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.9 });
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.6, 0.1), glassMat);
    windshield.position.set(0, 1.2, 1.02);
    windshield.rotation.x = 0.4;
    car.add(windshield);

    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.25, 0.3), chromeMat);
    frontBumper.position.set(0, 0.3, 2.7);
    car.add(frontBumper);

    // Glowing Headlights
    const hlLeft = new THREE.Mesh(new THREE.CircleGeometry(0.2, 12), this.matWarmBulb);
    hlLeft.position.set(-0.8, 0.55, 2.62);
    car.add(hlLeft);

    const hlRight = new THREE.Mesh(new THREE.CircleGeometry(0.2, 12), this.matWarmBulb);
    hlRight.position.set(0.8, 0.55, 2.62);
    car.add(hlRight);

    // Wheels
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });
    const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.3, 12);
    wheelGeo.rotateZ(Math.PI / 2);

    const wheelPositions = [
      [-1.25, 0.42, 1.6],
      [1.25, 0.42, 1.6],
      [-1.25, 0.42, -1.6],
      [1.25, 0.42, -1.6]
    ];

    wheelPositions.forEach(p => {
      const w = new THREE.Mesh(wheelGeo, tireMat);
      w.position.set(p[0], p[1], p[2]);
      w.castShadow = true;
      car.add(w);
    });

    this.scene.add(car);
  }

  // =========================================================
  // VICTORIAN STREET LAMPS (Performance tuned)
  // =========================================================
  buildStreetLamps() {
    const lampPositions = [
      new THREE.Vector3(-28, 0, -28),
      new THREE.Vector3(28, 0, -28),
      new THREE.Vector3(-28, 0, 28),
      new THREE.Vector3(28, 0, 28),
      new THREE.Vector3(-36, 0, 6),
      new THREE.Vector3(-14, 0, -36),
      new THREE.Vector3(14, 0, -36),
      new THREE.Vector3(0, 0, 36)
    ];

    lampPositions.forEach(pos => {
      this.createStreetLamp(pos);
    });
  }

  createStreetLamp(pos) {
    const lamp = new THREE.Group();
    lamp.position.copy(pos);

    // Base & Post (Shared geometry & material)
    const post = new THREE.Mesh(this.geoLampPost, this.matCastIron);
    post.position.y = 2.75;
    post.castShadow = true;
    lamp.add(post);
    this.colliders.push(new THREE.Box3().setFromObject(post));

    // Fixture & Bulb
    const fixture = new THREE.Mesh(this.geoLampFixture, this.matCastIron);
    fixture.position.y = 5.8;
    lamp.add(fixture);

    const bulb = new THREE.Mesh(this.geoLampBulb, this.matWarmBulb);
    bulb.position.y = 5.6;
    lamp.add(bulb);

    // Warm Amber Point Light (distance & decay for fast fragment rejection)
    const light = new THREE.PointLight(0xf59e0b, 2.8, 22, 2);
    light.position.y = 5.6;
    light.castShadow = false;
    lamp.add(light);
    this.lights.push(light);

    this.scene.add(lamp);
  }

  // =========================================================
  // TREES (Virginia Oaks & Pines - Shared Geometries)
  // =========================================================
  buildTrees() {
    const treePositions = [
      new THREE.Vector3(-18, 0, -22),
      new THREE.Vector3(20, 0, -20),
      new THREE.Vector3(-22, 0, 18),
      new THREE.Vector3(22, 0, 18),
      new THREE.Vector3(-8, 0, 24),
      new THREE.Vector3(8, 0, 24),
      new THREE.Vector3(-48, 0, 24),
      new THREE.Vector3(48, 0, -32),
      new THREE.Vector3(-48, 0, -18)
    ];

    treePositions.forEach(pos => {
      this.createGothicTree(pos);
    });
  }

  createGothicTree(pos) {
    const tree = new THREE.Group();
    tree.position.copy(pos);

    // Trunk
    const trunkHeight = 6.5;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.7, trunkHeight, 7), this.matTreeTrunk);
    trunk.position.y = trunkHeight / 2;
    trunk.castShadow = true;
    tree.add(trunk);
    this.colliders.push(new THREE.Box3().setFromObject(trunk));

    // Foliage (Shared geometries for instant render)
    const f1 = new THREE.Mesh(this.geoTreeLeaf1, this.matTreeLeaf);
    f1.position.y = trunkHeight - 1.2;
    f1.castShadow = true;
    tree.add(f1);

    const f2 = new THREE.Mesh(this.geoTreeLeaf2, this.matTreeLeaf);
    f2.position.y = trunkHeight + 0.9;
    f2.castShadow = true;
    tree.add(f2);

    const f3 = new THREE.Mesh(this.geoTreeLeaf3, this.matTreeLeaf);
    f3.position.y = trunkHeight + 2.8;
    f3.castShadow = true;
    tree.add(f3);

    this.scene.add(tree);
  }
}
