// Optimized 3D Dungeon Builder with InstancedMesh & Dynamic Light Culling

class DungeonBuilder {
  constructor(scene, particleSystem) {
    this.scene = scene;
    this.particleSystem = particleSystem;

    this.tileSize = 4; // 4 Three.js units per grid cell
    this.wallHeight = 4.2;

    // Interactive props collections
    this.doors = [];
    this.chests = [];
    this.pickups = [];
    this.torches = [];
    this.enemySpawns = [];
    this.portal = null;

    // Materials using TextureGenerator
    this.wallTexture = TextureGenerator.createWallTexture();
    this.wallTexture.repeat.set(1, 1);

    this.floorTexture = TextureGenerator.createFloorTexture();
    this.floorTexture.repeat.set(1, 1);

    this.ceilingTexture = TextureGenerator.createCeilingTexture();
    this.ceilingTexture.repeat.set(1, 1);

    this.doorTexture = TextureGenerator.createDoorTexture();

    this.wallMaterial = new THREE.MeshStandardMaterial({
      map: this.wallTexture,
      roughness: 0.85,
      metalness: 0.1
    });

    this.floorMaterial = new THREE.MeshStandardMaterial({
      map: this.floorTexture,
      roughness: 0.75,
      metalness: 0.15
    });

    this.ceilingMaterial = new THREE.MeshStandardMaterial({
      map: this.ceilingTexture,
      roughness: 0.9,
      color: 0x555555
    });

    this.decals = [];
    this.currentFloor = 1;

    this.floorNames = {
      1: 'Catacumbas Esquecidas',
      2: 'Salões dos Orcs Sangrentos',
      3: 'Cavernas Glaciais de Gelo',
      4: 'Catacumba Tóxica dos Zumbis',
      5: 'Santuário do Dragão Ancestral',
      6: 'Reino Celestial das Nuvens (Mundo do Céu)',
      7: 'Abismo Submarino dos Oceanos (Mundo do Oceano)'
    };

    this.floorThemes = {
      1: 'stone',
      2: 'moss',
      3: 'ice',
      4: 'toxic',
      5: 'volcanic',
      6: 'sky',
      7: 'ocean'
    };

    // Dungeon Map Layouts (7 Themed Worlds, 20 x 20 grid each)
    // Legend: 1=Wall, 0=Empty, 2=Wood Door, 3=Iron Door, 4=Boss Door,
    // P=Player, E=Skeleton, S=Skeleton Boss, O=Orc, Z=Zombie, D=Dragon Boss,
    // G=Sky Gargoyle, T=Storm Golem, F=Ocean Fishman, R=Kraken Boss,
    // C=Chest, H=Health Potion, M=Mana Potion, K=Iron Key (com Farol de Luz), B=Boss Key, Y=Key Bag, X=Portal
    this.layouts = {
      1: [
        "11111111111111111111",
        "1P0K0010000000000001",
        "100H001000Z0000E0001",
        "100Y002000000000C001",
        "1K0C0010000000000001",
        "11121111111113111111",
        "10000000000010000001",
        "100E00000000100H0Z01",
        "10000011112110000001",
        "1000001000001000K001",
        "111121100O0011111111",
        "10000000000000000001",
        "100H00111111100Z0001",
        "100K0010000010000001",
        "111111100B0011113111",
        "10000000000010000001",
        "100E000000001000S001",
        "10000011111110000001",
        "100C001000000000X001",
        "11111111111111111111"
      ],
      2: [
        "11111111111111111111",
        "1P0K0000010000000001",
        "100H00000100Z000O001",
        "100Y00C0020000000001",
        "111121111100C0000001",
        "10000000011111311111",
        "100Z0000010000000001",
        "100K00O00100H000M001",
        "11113111110000000001",
        "10000000020000K00001",
        "100C0000011111211111",
        "100000H0010000000001",
        "111111121100O000O001",
        "10000000010000000001",
        "100O00B0011111411111",
        "10000000020000000001",
        "111111111100O000S001",
        "10000000000000000001",
        "100C0000H00000000X01",
        "11111111111111111111"
      ],
      3: [
        "11111111111111111111",
        "1P0K0000010000000001",
        "100H00000100Z000E001",
        "100Y00M0020000000001",
        "111121111100C0000001",
        "10000000011111311111",
        "100Z0000010000000001",
        "100K00O00100H000M001",
        "11113111110000000001",
        "10000000020000K00001",
        "100C0000011111211111",
        "100000H0010000000001",
        "111111121100O000O001",
        "10000000010000000001",
        "100O00B0011111411111",
        "10000000020000000001",
        "111111111100Z000S001",
        "10000000000000000001",
        "100C0000H00000000X01",
        "11111111111111111111"
      ],
      4: [
        "11111111111111111111",
        "1P0K0000010000000001",
        "100H00000100Z000Z001",
        "100Y00M0020000000001",
        "111121111100C0000001",
        "10000000011111311111",
        "100Z0000010000000001",
        "100K00Z00100H000M001",
        "11112111110000000001",
        "10000000020000K00001",
        "11111111111111211111",
        "100000000000Z0000001",
        "100O00B0011111411111",
        "10000000020000000001",
        "111111111100Z000S001",
        "10000000000000000001",
        "100H0000000000000001",
        "100C0000000000000C01",
        "10000000000000000X01",
        "11111111111111111111"
      ],
      5: [
        "11111111111111111111",
        "1P0K0000010000000001",
        "100H00000100Z000E001",
        "100Y00M0020000000001",
        "111121111100C0000001",
        "10000000011111311111",
        "100O0000010000000001",
        "100K00Z00100H000B001",
        "11112111110000000001",
        "10000000020000K00001",
        "11111111111111411111",
        "10000000000000000001",
        "10000000000000000001",
        "10000000000000000001",
        "1000000000D000000001",
        "10000000000000000001",
        "10000000000000000001",
        "100C0000000000000C01",
        "10000000000000000X01",
        "11111111111111111111"
      ],
      6: [
        // Mundo do Céu (Reino Celestial das Nuvens)
        "11111111111111111111",
        "1P0K0000010000000001",
        "100H00000100G000T001",
        "100Y00M0020000000001",
        "111121111100C0000001",
        "10000000011111311111",
        "100G0000010000000001",
        "100K00T00100H000M001",
        "11113111110000000001",
        "10000000020000K00001",
        "100C0000011111211111",
        "100000H0010000000001",
        "111111121100G000T001",
        "10000000010000000001",
        "100T00B0011111411111",
        "10000000020000000001",
        "111111111100G000G001",
        "10000000000000000001",
        "100C0000H00000000X01",
        "11111111111111111111"
      ],
      7: [
        // Mundo do Oceano (Abismo Profundo dos Oceanos)
        "11111111111111111111",
        "1P0K0000010000000001",
        "100H00000100F000F001",
        "100Y00M0020000000001",
        "111121111100C0000001",
        "10000000011111311111",
        "100F0000010000000001",
        "100K00F00100H000M001",
        "11113111110000000001",
        "10000000020000K00001",
        "11111111111111411111",
        "10000000000000000001",
        "10000000000000000001",
        "10000000000000000001",
        "1000000000R000000001",
        "10000000000000000001",
        "10000000000000000001",
        "100C0000000000000C01",
        "10000000000000000X01",
        "11111111111111111111"
      ]
    };

    this.layout = this.layouts[1];
    this.gridWidth = this.layout[0].length;
    this.gridHeight = this.layout.length;
    this.collisionGrid = [];
    this.playerStart = new THREE.Vector3(2 * this.tileSize, 1.6, 2 * this.tileSize);

    // Light culling timer
    this.lightCullTimer = 0;
  }

  clearDungeon() {
    if (this.wallInstanced) this.scene.remove(this.wallInstanced);
    if (this.floorInstanced) this.scene.remove(this.floorInstanced);
    if (this.ceilingInstanced) this.scene.remove(this.ceilingInstanced);

    this.doors.forEach(d => this.scene.remove(d.group));
    this.doors = [];

    this.chests.forEach(c => this.scene.remove(c.group));
    this.chests = [];

    this.pickups.forEach(p => this.scene.remove(p.group));
    this.pickups = [];

    this.torches.forEach(t => this.scene.remove(t.group));
    this.torches = [];

    this.decals.forEach(d => this.scene.remove(d));
    this.decals = [];

    if (this.portal) {
      this.scene.remove(this.portal.group);
      this.portal = null;
    }

    this.enemySpawns = [];
    this.collisionGrid = [];
  }

  loadFloor(floorNumber = 1) {
    this.currentFloor = floorNumber;
    this.clearDungeon();

    const theme = this.floorThemes[floorNumber] || 'stone';
    this.wallTexture = TextureGenerator.createWallTexture(theme);
    this.floorTexture = TextureGenerator.createFloorTexture(theme);
    this.ceilingTexture = TextureGenerator.createCeilingTexture(theme);
    this.doorTexture = TextureGenerator.createDoorTexture();

    this.wallMaterial.map = this.wallTexture;
    this.wallMaterial.needsUpdate = true;
    this.floorMaterial.map = this.floorTexture;
    this.floorMaterial.needsUpdate = true;
    this.ceilingMaterial.map = this.ceilingTexture;
    this.ceilingMaterial.color.setHex(theme === 'sky' ? 0xffffff : 0x555555);
    this.ceilingMaterial.needsUpdate = true;

    this.layout = this.layouts[floorNumber] || this.layouts[1];
    this.gridWidth = this.layout[0].length;
    this.gridHeight = this.layout.length;

    this.buildDungeon();
  }

  buildDungeon() {
    // Count walls, floors, and ceilings for InstancedMesh
    let wallCount = 0;
    let floorCount = 0;

    for (let z = 0; z < this.gridHeight; z++) {
      this.collisionGrid[z] = [];
      for (let x = 0; x < this.gridWidth; x++) {
        this.collisionGrid[z][x] = 0;
        const char = this.layout[z][x];
        if (char === '1') {
          wallCount++;
        } else {
          floorCount++;
        }
      }
    }

    // High performance InstancedMeshes: 3 draw calls for entire dungeon architecture!
    const wallGeo = new THREE.BoxGeometry(this.tileSize, this.wallHeight, this.tileSize);
    this.wallInstanced = new THREE.InstancedMesh(wallGeo, this.wallMaterial, wallCount);
    this.wallInstanced.castShadow = true;
    this.wallInstanced.receiveShadow = true;

    const floorGeo = new THREE.PlaneGeometry(this.tileSize, this.tileSize);
    floorGeo.rotateX(-Math.PI / 2);
    this.floorInstanced = new THREE.InstancedMesh(floorGeo, this.floorMaterial, floorCount);
    this.floorInstanced.receiveShadow = true;

    const ceilingGeo = new THREE.PlaneGeometry(this.tileSize, this.tileSize);
    ceilingGeo.rotateX(Math.PI / 2);
    this.ceilingInstanced = new THREE.InstancedMesh(ceilingGeo, this.ceilingMaterial, floorCount);
    this.ceilingInstanced.receiveShadow = true;

    let wallIdx = 0;
    let floorIdx = 0;
    const dummy = new THREE.Object3D();

    // Populate instances & entities
    for (let z = 0; z < this.gridHeight; z++) {
      const row = this.layout[z];
      for (let x = 0; x < this.gridWidth; x++) {
        const char = row[x];
        const worldX = x * this.tileSize;
        const worldZ = z * this.tileSize;

        if (char === '1') {
          dummy.position.set(worldX, this.wallHeight / 2, worldZ);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          this.wallInstanced.setMatrixAt(wallIdx++, dummy.matrix);

          this.collisionGrid[z][x] = 1;
          this.maybeAddTorch(x, z, worldX, worldZ);
        } else {
          // Floor instance
          dummy.position.set(worldX, 0, worldZ);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          this.floorInstanced.setMatrixAt(floorIdx, dummy.matrix);

          // Ceiling instance
          dummy.position.set(worldX, this.wallHeight, worldZ);
          dummy.updateMatrix();
          this.ceilingInstanced.setMatrixAt(floorIdx++, dummy.matrix);

          // Interactive & Entity Features
          if (char === '2' || char === '3' || char === '4') {
            const doorType = char === '2' ? 'wood' : char === '3' ? 'iron' : 'boss';
            this.createDoor(worldX, worldZ, x, z, doorType);
            this.collisionGrid[z][x] = 2;
          } else if (char === 'C') {
            this.createChest(worldX, worldZ);
          } else if (char === 'H') {
            this.createPickup(worldX, worldZ, 'health');
          } else if (char === 'M') {
            this.createPickup(worldX, worldZ, 'mana');
          } else if (char === 'K') {
            this.createPickup(worldX, worldZ, 'iron_key');
          } else if (char === 'B') {
            this.createPickup(worldX, worldZ, 'boss_key');
          } else if (char === 'Y') {
            this.createPickup(worldX, worldZ, 'key_bag');
          } else if (char === 'P') {
            this.playerStart.set(worldX, 1.6, worldZ);
            this.createRuneDecal(worldX, worldZ, '#3a86ff');
          } else if (char === 'E') {
            this.enemySpawns.push({ type: 'skeleton', x: worldX, z: worldZ, isBoss: false });
          } else if (char === 'S') {
            this.enemySpawns.push({ type: 'skeleton_boss', x: worldX, z: worldZ, isBoss: true });
          } else if (char === 'O') {
            this.enemySpawns.push({ type: 'orc', x: worldX, z: worldZ, isBoss: false });
          } else if (char === 'Z') {
            this.enemySpawns.push({ type: 'zombie', x: worldX, z: worldZ, isBoss: false });
          } else if (char === 'D') {
            this.enemySpawns.push({ type: 'dragon', x: worldX, z: worldZ, isBoss: true });
          } else if (char === 'G') {
            this.enemySpawns.push({ type: 'gargoyle', x: worldX, z: worldZ, isBoss: false });
          } else if (char === 'T') {
            this.enemySpawns.push({ type: 'storm_golem', x: worldX, z: worldZ, isBoss: false });
          } else if (char === 'F') {
            this.enemySpawns.push({ type: 'fishman', x: worldX, z: worldZ, isBoss: false });
          } else if (char === 'R') {
            this.enemySpawns.push({ type: 'kraken', x: worldX, z: worldZ, isBoss: true });
          } else if (char === 'X') {
            this.createPortal(worldX, worldZ);
          }
        }
      }
    }

    this.wallInstanced.instanceMatrix.needsUpdate = true;
    this.floorInstanced.instanceMatrix.needsUpdate = true;
    this.ceilingInstanced.instanceMatrix.needsUpdate = true;

    this.scene.add(this.wallInstanced);
    this.scene.add(this.floorInstanced);
    this.scene.add(this.ceilingInstanced);
  }

  // Create wall torch
  maybeAddTorch(gridX, gridZ, worldX, worldZ) {
    if ((gridX + gridZ) % 3 !== 0) return;

    const dirs = [
      { dx: 0, dz: 1, rot: 0, ox: 0, oz: this.tileSize * 0.52 },
      { dx: 0, dz: -1, rot: Math.PI, ox: 0, oz: -this.tileSize * 0.52 },
      { dx: 1, dz: 0, rot: -Math.PI / 2, ox: this.tileSize * 0.52, oz: 0 },
      { dx: -1, dz: 0, rot: Math.PI / 2, ox: -this.tileSize * 0.52, oz: 0 }
    ];

    for (const d of dirs) {
      const nx = gridX + d.dx;
      const nz = gridZ + d.dz;
      if (nx >= 0 && nx < this.gridWidth && nz >= 0 && nz < this.gridHeight) {
        if (this.layout[nz][nx] !== '1') {
          const torchGroup = new THREE.Group();
          torchGroup.position.set(worldX + d.ox, 2.2, worldZ + d.oz);
          torchGroup.rotation.y = d.rot;

          const bracketMat = new THREE.MeshStandardMaterial({ color: 0x111115, metalness: 0.9, roughness: 0.3 });
          const bracket = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.5, 6), bracketMat);
          bracket.rotation.x = Math.PI / 5;
          torchGroup.add(bracket);

          const woodMat = new THREE.MeshStandardMaterial({ color: 0x3d2314, roughness: 0.9 });
          const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.4, 6), woodMat);
          stick.position.set(0, 0.15, 0.1);
          stick.rotation.x = Math.PI / 5;
          torchGroup.add(stick);

          const theme = this.floorThemes[this.currentFloor] || 'stone';
          let flameColor = 0xffaa22;
          let lightColor = 0xff7722;
          if (theme === 'moss') {
            flameColor = 0x34d399;
            lightColor = 0x10b981;
          } else if (theme === 'ice') {
            flameColor = 0x67e8f9;
            lightColor = 0x00d2ff;
          } else if (theme === 'toxic') {
            flameColor = 0xa3e635;
            lightColor = 0x84cc16;
          } else if (theme === 'volcanic') {
            flameColor = 0xff4500;
            lightColor = 0xff2200;
          } else if (theme === 'sky') {
            flameColor = 0xfef08a; // Golden sun flame
            lightColor = 0xfacc15;
          } else if (theme === 'ocean') {
            flameColor = 0x22d3ee; // Bioluminescent ocean turquoise
            lightColor = 0x06b6d4;
          }

          const flameGeo = new THREE.SphereGeometry(0.12, 6, 6);
          const flameMat = new THREE.MeshBasicMaterial({ color: flameColor });
          const flame = new THREE.Mesh(flameGeo, flameMat);
          flame.position.set(0, 0.35, 0.22);
          torchGroup.add(flame);

          // Point Light (Cullable by distance)
          const light = new THREE.PointLight(lightColor, 1.8, 12, 1.8);
          light.position.set(0, 0.38, 0.25);
          light.castShadow = false;
          torchGroup.add(light);

          this.scene.add(torchGroup);

          const worldPos = new THREE.Vector3();
          flame.getWorldPosition(worldPos);
          this.particleSystem.addTorchEmitter(worldPos);

          this.torches.push({
            group: torchGroup,
            light: light,
            flame: flame,
            baseIntensity: 1.8,
            worldPos: worldPos,
            distToPlayer: 999,
            noiseOffset: Math.random() * 100
          });

          break;
        }
      }
    }
  }

  // Interactive Doors
  createDoor(worldX, worldZ, gridX, gridZ, type) {
    const doorGroup = new THREE.Group();
    doorGroup.position.set(worldX, 0, worldZ);

    // Auto-detect wall orientation:
    // If adjacent tiles along Z (gridZ-1 and gridZ+1) are walls, the wall runs along Z axis (vertical wall)
    const isVerticalWall = (
      gridZ > 0 && gridZ < this.gridHeight - 1 &&
      this.layout[gridZ - 1] && this.layout[gridZ - 1][gridX] === '1' &&
      this.layout[gridZ + 1] && this.layout[gridZ + 1][gridX] === '1'
    );
    if (isVerticalWall) {
      doorGroup.rotation.y = Math.PI / 2;
    }

    const doorMat = new THREE.MeshStandardMaterial({
      map: this.doorTexture,
      roughness: 0.7,
      metalness: type === 'wood' ? 0.2 : 0.6
    });

    if (type === 'boss') {
      doorMat.color.setHex(0xb8860b);
    }

    const doorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(this.tileSize * 0.96, this.wallHeight * 0.95, 0.25),
      doorMat
    );
    doorMesh.position.set(0, this.wallHeight * 0.48, 0);
    doorMesh.castShadow = true;
    doorMesh.receiveShadow = true;
    doorGroup.add(doorMesh);

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x22242a, roughness: 0.8 });
    const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(0.2, this.wallHeight, 0.4), frameMat);
    frameLeft.position.set(-this.tileSize * 0.48, this.wallHeight * 0.5, 0);
    doorGroup.add(frameLeft);

    const frameRight = new THREE.Mesh(new THREE.BoxGeometry(0.2, this.wallHeight, 0.4), frameMat);
    frameRight.position.set(this.tileSize * 0.48, this.wallHeight * 0.5, 0);
    doorGroup.add(frameRight);

    this.scene.add(doorGroup);

    this.doors.push({
      group: doorGroup,
      mesh: doorMesh,
      gridX: gridX,
      gridZ: gridZ,
      type: type,
      isOpen: false,
      isOpening: false,
      progress: 0,
      worldPos: new THREE.Vector3(worldX, 1.5, worldZ)
    });
  }

  // Interactive Chests
  createChest(worldX, worldZ) {
    const chestGroup = new THREE.Group();
    chestGroup.position.set(worldX, 0, worldZ);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x4a2c14, roughness: 0.8 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.2 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 0.8), woodMat);
    base.position.set(0, 0.3, 0);
    chestGroup.add(base);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.1, 0.82), goldMat);
    trim.position.set(0, 0.55, 0);
    chestGroup.add(trim);

    const lidGroup = new THREE.Group();
    lidGroup.position.set(0, 0.6, -0.4);

    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.2, 10, 1, false, 0, Math.PI), woodMat);
    lid.rotation.z = Math.PI / 2;
    lid.position.set(0, 0, 0.4);
    lidGroup.add(lid);

    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.08), goldMat);
    lock.position.set(0, 0, 0.82);
    lidGroup.add(lock);

    chestGroup.add(lidGroup);
    this.scene.add(chestGroup);

    this.chests.push({
      group: chestGroup,
      lid: lidGroup,
      isOpen: false,
      isOpening: false,
      progress: 0,
      worldPos: new THREE.Vector3(worldX, 0.6, worldZ)
    });
  }

  // Pickups
  createPickup(worldX, worldZ, type) {
    const group = new THREE.Group();
    group.position.set(worldX, 0.7, worldZ);

    if (type === 'health' || type === 'mana') {
      const color = type === 'health' ? 0xff2a40 : 0x2b88ff;
      const glassMat = new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.2,
        metalness: 0.3,
        emissive: color,
        emissiveIntensity: 0.4
      });
      const flask = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), glassMat);
      flask.position.y = 0.28;
      group.add(flask);

      const cork = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.14, 6),
        new THREE.MeshStandardMaterial({ color: 0xb5804c })
      );
      cork.position.y = 0.58;
      group.add(cork);
    } else if (type === 'iron_key' || type === 'boss_key') {
      const isBoss = type === 'boss_key';
      const keyColor = isBoss ? 0xffdf50 : 0x38bdf8;
      const keyMat = new THREE.MeshStandardMaterial({
        color: keyColor,
        metalness: 0.9,
        roughness: 0.2,
        emissive: keyColor,
        emissiveIntensity: 0.5
      });

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 6, 12), keyMat);
      ring.position.y = 0.55;
      group.add(ring);

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.5, 6), keyMat);
      shaft.position.y = 0.25;
      group.add(shaft);

      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.05), keyMat);
      tooth.position.set(0.08, 0.1, 0);
      group.add(tooth);

      // High-Visibility Light Beacon Pillar rising to ceiling!
      const beaconGeo = new THREE.CylinderGeometry(0.06, 0.22, 3.8, 8);
      const beaconMat = new THREE.MeshBasicMaterial({
        color: isBoss ? 0xffdf50 : 0x38bdf8,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      });
      const beacon = new THREE.Mesh(beaconGeo, beaconMat);
      beacon.position.y = 1.9;
      group.add(beacon);

      // Rotating Aura Halo
      const haloGeo = new THREE.RingGeometry(0.2, 0.32, 8);
      const haloMat = new THREE.MeshBasicMaterial({
        color: isBoss ? 0xffea00 : 0x00f2fe,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.8
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 1.4;
      group.add(halo);

      // Point Light to illuminate key location
      const keyLight = new THREE.PointLight(isBoss ? 0xffea00 : 0x00f2fe, 1.8, 6.0);
      keyLight.position.set(0, 0.6, 0);
      group.add(keyLight);
    } else if (type === 'key_bag') {
      // 3D Leather Pouch / Sack full of Keys
      const pouchMat = new THREE.MeshStandardMaterial({
        color: 0x6d3918, // Rich leather brown
        roughness: 0.8,
        metalness: 0.15
      });
      const ropeMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b, // Golden rope cinch
        roughness: 0.5,
        metalness: 0.4
      });
      const ironKeyMat = new THREE.MeshStandardMaterial({
        color: 0xd1d5db,
        metalness: 0.95,
        roughness: 0.2,
        emissive: 0x94a3b8,
        emissiveIntensity: 0.3
      });
      const goldKeyMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        metalness: 0.95,
        roughness: 0.15,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.5
      });

      // Vertical Light Pillar Beacon for Key Bag
      const bagBeaconGeo = new THREE.CylinderGeometry(0.08, 0.26, 3.8, 8);
      const bagBeaconMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      });
      const bagBeacon = new THREE.Mesh(bagBeaconGeo, bagBeaconMat);
      bagBeacon.position.y = 1.9;
      group.add(bagBeacon);

      // Pouch main rounded bottom body
      const pouchBody = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), pouchMat);
      pouchBody.scale.set(1.1, 0.9, 1.0);
      pouchBody.position.y = 0.26;
      group.add(pouchBody);

      // Pouch tied neck
      const pouchNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.2, 8), pouchMat);
      pouchNeck.position.y = 0.48;
      group.add(pouchNeck);

      // Golden rope knot tying the neck
      const ropeKnot = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 12), ropeMat);
      ropeKnot.rotation.x = Math.PI / 2;
      ropeKnot.position.y = 0.44;
      group.add(ropeKnot);

      // Open ruffled cloth top
      const ruffledTop = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.22, 8, 1, true), pouchMat);
      ruffledTop.rotation.x = Math.PI;
      ruffledTop.position.y = 0.62;
      group.add(ruffledTop);

      // Protruding Golden Boss Key
      const goldKeyRing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 6, 10), goldKeyMat);
      goldKeyRing.position.set(0.08, 0.72, 0.05);
      goldKeyRing.rotation.set(0.4, 0.3, -0.2);
      group.add(goldKeyRing);

      const goldKeyShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 6), goldKeyMat);
      goldKeyShaft.position.set(0.06, 0.58, 0.04);
      goldKeyShaft.rotation.z = -0.3;
      group.add(goldKeyShaft);

      // Protruding Iron Key
      const ironKeyRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 6, 10), ironKeyMat);
      ironKeyRing.position.set(-0.08, 0.68, -0.04);
      ironKeyRing.rotation.set(-0.3, -0.4, 0.3);
      group.add(ironKeyRing);

      const ironKeyShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 6), ironKeyMat);
      ironKeyShaft.position.set(-0.06, 0.56, -0.03);
      ironKeyShaft.rotation.z = 0.35;
      group.add(ironKeyShaft);

      // Golden sparkling aura light
      const keyBagLight = new THREE.PointLight(0xffd700, 1.4, 4);
      keyBagLight.position.set(0, 0.55, 0);
      group.add(keyBagLight);
    }

    this.scene.add(group);

    this.pickups.push({
      group: group,
      type: type,
      baseY: 0.7,
      worldPos: new THREE.Vector3(worldX, 0.7, worldZ),
      collected: false
    });
  }

  // Rune decal on floor
  createRuneDecal(worldX, worldZ, color = '#3a86ff') {
    const runeTex = TextureGenerator.createRuneTexture(512, color);
    const runeGeo = new THREE.PlaneGeometry(3.2, 3.2);
    runeGeo.rotateX(-Math.PI / 2);
    const runeMat = new THREE.MeshBasicMaterial({
      map: runeTex,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const runeMesh = new THREE.Mesh(runeGeo, runeMat);
    runeMesh.position.set(worldX, 0.02, worldZ);
    this.scene.add(runeMesh);
    this.decals.push(runeMesh);
    return runeMesh;
  }

  // Victory Portal
  createPortal(worldX, worldZ) {
    const portalGroup = new THREE.Group();
    portalGroup.position.set(worldX, 0, worldZ);

    const runeMesh = this.createRuneDecal(worldX, worldZ, '#ffd700');

    const beamGeo = new THREE.CylinderGeometry(1.2, 1.2, 4.2, 12, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffd700,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.y = 2.1;
    portalGroup.add(beam);

    const portalLight = new THREE.PointLight(0xffcc22, 2.0, 10);
    portalLight.position.y = 1.8;
    portalGroup.add(portalLight);

    this.scene.add(portalGroup);

    this.portal = {
      group: portalGroup,
      beam: beam,
      rune: runeMesh,
      worldPos: new THREE.Vector3(worldX, 1.0, worldZ)
    };
  }

  // Update animated doors, chests, torches, and pickups with Dynamic Light Culling!
  update(delta, playerPos) {
    const time = performance.now() * 0.003;

    // 1. Dynamic Torch Light Culling (Huge FPS boost!)
    this.lightCullTimer += delta;
    if (this.lightCullTimer > 0.1 && playerPos) {
      this.lightCullTimer = 0;
      const maxActive = GraphicsSettings ? GraphicsSettings.maxLights : 4;

      // Sort torches by distance to player
      for (let i = 0; i < this.torches.length; i++) {
        this.torches[i].distToPlayer = this.torches[i].worldPos.distanceTo(playerPos);
      }
      this.torches.sort((a, b) => a.distToPlayer - b.distToPlayer);

      // Enable only the closest N lights, disable the rest
      for (let i = 0; i < this.torches.length; i++) {
        const t = this.torches[i];
        if (i < maxActive && t.distToPlayer < 18) {
          t.light.visible = true;
          const flicker = Math.sin(time * 8 + t.noiseOffset) * 0.25;
          t.light.intensity = t.baseIntensity + flicker;
        } else {
          t.light.visible = false;
        }
      }
    }

    // 2. Door animations
    for (let i = 0; i < this.doors.length; i++) {
      const door = this.doors[i];
      if (door.isOpening) {
        // Immediately clear collision so player is not blocked while walking
        if (this.collisionGrid[door.gridZ] && this.collisionGrid[door.gridZ][door.gridX] !== 0) {
          this.collisionGrid[door.gridZ][door.gridX] = 0;
        }
        door.progress += delta * 1.5;
        if (door.progress >= 1) {
          door.progress = 1;
          door.isOpening = false;
          door.isOpen = true;
          if (this.collisionGrid[door.gridZ]) {
            this.collisionGrid[door.gridZ][door.gridX] = 0;
          }
        }
        door.mesh.position.y = (this.wallHeight * 0.48) + (door.progress * this.wallHeight * 0.9);
      }
    }

    // 3. Chest lid opening animations
    for (let i = 0; i < this.chests.length; i++) {
      const chest = this.chests[i];
      if (chest.isOpening) {
        chest.progress += delta * 2.5;
        if (chest.progress >= 1) {
          chest.progress = 1;
          chest.isOpening = false;
          chest.isOpen = true;
        }
        chest.lid.rotation.x = -chest.progress * (Math.PI * 0.65);
      }
    }

    // 4. Bobbing pickups & Proximity Auto-Pickup
    for (let i = 0; i < this.pickups.length; i++) {
      const p = this.pickups[i];
      if (!p.collected) {
        p.group.rotation.y += delta * 1.8;
        p.group.position.y = p.baseY + Math.sin(time * 3 + i) * 0.12;

        // Auto-pickup when player walks near
        if (playerPos && p.worldPos.distanceTo(playerPos) < 1.8) {
          this.collectPickup(p);
        }
      }
    }

    // 5. Rotating portal beam
    if (this.portal) {
      this.portal.beam.rotation.y += delta * 0.8;
      this.portal.rune.rotation.z += delta * 0.3;
    }
  }

  // Unified Pickup Collector (Handles both Proximity walk-over and Interactive [E] / click)
  collectPickup(p) {
    if (!p || p.collected || !window.PlayerRef) return;
    p.collected = true;
    p.group.visible = false;
    this.scene.remove(p.group);

    const player = window.PlayerRef;

    if (p.type === 'health') {
      player.healthPotions++;
      if (window.AudioSys) window.AudioSys.playCoin();
      if (window.ShowBanner) window.ShowBanner('🧪 +1 Poção de Vida Obtida! (Tecla 4)');
      if (this.particleSystem) this.particleSystem.spawnAura(p.worldPos, 0x2ed573);
    } else if (p.type === 'mana') {
      player.manaPotions++;
      if (window.AudioSys) window.AudioSys.playCoin();
      if (window.ShowBanner) window.ShowBanner('🔮 +1 Poção de Mana Obtida! (Tecla 5)');
      if (this.particleSystem) this.particleSystem.spawnAura(p.worldPos, 0x3a86ff);
    } else if (p.type === 'iron_key') {
      player.ironKeys++;
      if (window.AudioSys) window.AudioSys.playKeyJingle();
      if (window.ShowBanner) window.ShowBanner('🗝️ +1 Chave de Ferro Adicionada ao Inventário!');
      if (this.particleSystem) this.particleSystem.spawnAura(p.worldPos, 0xd1d5db);
    } else if (p.type === 'boss_key') {
      player.bossKeys++;
      if (window.AudioSys) window.AudioSys.playKeyJingle();
      if (window.ShowBanner) window.ShowBanner('🔑 +1 Chave Dourada do Chefe Adicionada!');
      if (this.particleSystem) this.particleSystem.spawnAura(p.worldPos, 0xfacc15);
    } else if (p.type === 'key_bag') {
      player.ironKeys += 2;
      player.bossKeys += 2;
      player.gold += 50;
      player.addExp(50);
      if (window.AudioSys) window.AudioSys.playKeyJingle();
      if (window.ShowBanner) window.ShowBanner('🎒 Saco de Chaves Coletado! (+2 Chaves de Ferro & +2 Chaves do Chefe +50 Ouro)');
      if (this.particleSystem) this.particleSystem.spawnAura(p.worldPos, 0xffd700);
    }

    if (window.InventorySys && window.InventorySys.isOpen) {
      window.InventorySys.updateUI();
    }
  }
}

window.DungeonBuilder = DungeonBuilder;
