/* ==========================================================================
   Cozy Farm 3D - Procedural 3D Models & Geometries
   Lush floating island, farm house, windmill, trees, sheep, farmer & crops
   ========================================================================== */

const FarmModels = {
    // Shared materials for performance and visual cohesion
    materials: null,

    initMaterials() {
        if (this.materials) return;
        this.materials = {
            grass: new THREE.MeshLambertMaterial({ color: 0x76c043 }),
            dirtCliff: new THREE.MeshLambertMaterial({ color: 0x5c4033 }),
            pathStone: new THREE.MeshLambertMaterial({ color: 0xd7ccc8 }),
            woodPlank: new THREE.MeshLambertMaterial({ color: 0x8d6e63 }),
            woodDark: new THREE.MeshLambertMaterial({ color: 0x4e342e }),
            woodRoof: new THREE.MeshLambertMaterial({ color: 0xc0392b }),
            houseWall: new THREE.MeshLambertMaterial({ color: 0xfff8e1 }),
            windowGlow: new THREE.MeshBasicMaterial({ color: 0xfff59d }),
            chimneyStone: new THREE.MeshLambertMaterial({ color: 0x78909c }),
            water: new THREE.MeshLambertMaterial({ 
                color: 0x29b6f6, 
                transparent: true, 
                opacity: 0.85 
            }),
            waterLily: new THREE.MeshLambertMaterial({ color: 0x2e7d32 }),
            lotusFlower: new THREE.MeshLambertMaterial({ color: 0xf48fb1 }),
            treeTrunk: new THREE.MeshLambertMaterial({ color: 0x6d4c41 }),
            treeFoliage: new THREE.MeshLambertMaterial({ color: 0x43a047 }),
            treeFoliageLight: new THREE.MeshLambertMaterial({ color: 0x66bb6a }),
            apple: new THREE.MeshLambertMaterial({ color: 0xe53935 }),
            
            // Soil Materials
            soilRaw: new THREE.MeshLambertMaterial({ color: 0x689f38 }),
            soilDry: new THREE.MeshLambertMaterial({ color: 0x6d4c41 }),
            soilWet: new THREE.MeshStandardMaterial({ 
                color: 0x2e1c14, 
                roughness: 0.35, 
                metalness: 0.1 
            }),
            soilBedBorder: new THREE.MeshLambertMaterial({ color: 0x5d4037 }),
            
            // Farmer Materials
            farmerSkin: new THREE.MeshLambertMaterial({ color: 0xffccaa }),
            farmerShirt: new THREE.MeshLambertMaterial({ color: 0xd32f2f }), // Red plaid feel
            farmerOveralls: new THREE.MeshLambertMaterial({ color: 0x1976d2 }), // Blue denim
            farmerHat: new THREE.MeshLambertMaterial({ color: 0xffd54f }), // Straw hat
            farmerHatBand: new THREE.MeshLambertMaterial({ color: 0x5d4037 }),
            farmerBoots: new THREE.MeshLambertMaterial({ color: 0x3e2723 }),
            metalTool: new THREE.MeshStandardMaterial({ color: 0xb0bec5, roughness: 0.4, metalness: 0.7 }),
            wateringCan: new THREE.MeshStandardMaterial({ color: 0x00acc1, roughness: 0.4, metalness: 0.4 }),

            // Sheep Materials
            sheepWool: new THREE.MeshLambertMaterial({ color: 0xf5f5f5 }),
            sheepSkin: new THREE.MeshLambertMaterial({ color: 0x212121 }),
            sheepPink: new THREE.MeshLambertMaterial({ color: 0xf8bbd0 })
        };
    },

    // -------------------------------------------------------------
    // 1. Floating Island & Scenery
    // -------------------------------------------------------------
    createWorld(scene) {
        this.initMaterials();
        const worldGroup = new THREE.Group();

        // Main Island Top (Expanded Lush Grass - Radius 42)
        const islandTopGeom = new THREE.CylinderGeometry(42, 40.5, 1.4, 48);
        const islandTop = new THREE.Mesh(islandTopGeom, this.materials.grass);
        islandTop.position.y = -0.7;
        islandTop.receiveShadow = true;
        worldGroup.add(islandTop);

        // Island Cliff Underside (Layered Rock & Dirt)
        const islandBottomGeom = new THREE.ConeGeometry(40.5, 12.5, 48);
        const islandBottom = new THREE.Mesh(islandBottomGeom, this.materials.dirtCliff);
        islandBottom.position.y = -7.65;
        islandBottom.rotation.x = Math.PI; // upside down cone
        worldGroup.add(islandBottom);

        // Scenic Satellite Floating Islets around the Horizon
        const miniIslets = [
            { x: -53, y: -2.5, z: 16, r: 5.5, h: 4.5 },
            { x: 52, y: -3.5, z: -22, r: 6.5, h: 5.2 },
            { x: 24, y: -4.2, z: 51, r: 4.8, h: 4.0 }
        ];
        miniIslets.forEach(isl => {
            const top = new THREE.Mesh(new THREE.CylinderGeometry(isl.r, isl.r * 0.9, 0.8, 16), this.materials.grass);
            top.position.set(isl.x, isl.y, isl.z);
            top.receiveShadow = true;
            const bot = new THREE.Mesh(new THREE.ConeGeometry(isl.r * 0.9, isl.h, 16), this.materials.dirtCliff);
            bot.position.set(isl.x, isl.y - isl.h / 2 - 0.4, isl.z);
            bot.rotation.x = Math.PI;
            const miniTree = this.createTree(true);
            miniTree.position.set(isl.x + 0.5, isl.y + 0.4, isl.z - 0.5);
            miniTree.scale.setScalar(0.85);
            worldGroup.add(top, bot, miniTree);
        });

        // Charming River / Pond
        const pondGeom = new THREE.CylinderGeometry(4.5, 4.5, 0.25, 24);
        const pond = new THREE.Mesh(pondGeom, this.materials.water);
        pond.position.set(-14, 0.08, -8);
        pond.receiveShadow = true;
        worldGroup.add(pond);

        // Pond Bank Stone Ring
        const pondBorderGeom = new THREE.TorusGeometry(4.6, 0.35, 8, 24);
        const pondBorder = new THREE.Mesh(pondBorderGeom, this.materials.pathStone);
        pondBorder.rotation.x = Math.PI / 2;
        pondBorder.position.set(-14, 0.05, -8);
        pondBorder.castShadow = true;
        worldGroup.add(pondBorder);

        // Water Lilies in Pond
        const lilyPositions = [
            { x: -13, z: -7.5, r: 0.7 },
            { x: -15, z: -8.8, r: 0.6 },
            { x: -14.2, z: -6.8, r: 0.5 }
        ];
        lilyPositions.forEach(pos => {
            const padGeom = new THREE.CylinderGeometry(pos.r, pos.r, 0.04, 12);
            const pad = new THREE.Mesh(padGeom, this.materials.waterLily);
            pad.position.set(pos.x, 0.12, pos.z);
            worldGroup.add(pad);

            // Small pink lotus flower
            const flowerGeom = new THREE.DodecahedronGeometry(0.18);
            const flower = new THREE.Mesh(flowerGeom, this.materials.lotusFlower);
            flower.position.set(pos.x, 0.22, pos.z);
            worldGroup.add(flower);
        });

        // Little Wooden Pier / Fishing Dock
        const pier = new THREE.Group();
        for (let i = 0; i < 4; i++) {
            const plankGeom = new THREE.BoxGeometry(1.6, 0.1, 0.45);
            const plank = new THREE.Mesh(plankGeom, this.materials.woodPlank);
            plank.position.set(0, 0.2, i * 0.5);
            plank.castShadow = true;
            pier.add(plank);
        }
        // Pier posts
        const postGeom = new THREE.CylinderGeometry(0.08, 0.08, 0.8, 6);
        const p1 = new THREE.Mesh(postGeom, this.materials.woodDark);
        p1.position.set(-0.7, 0.0, 1.8);
        const p2 = p1.clone();
        p2.position.set(0.7, 0.0, 1.8);
        pier.add(p1, p2);
        pier.position.set(-11.5, 0, -8);
        pier.rotation.y = -Math.PI / 3;
        worldGroup.add(pier);

        // Cobblestone Pathways
        this.createCobblestonePaths(worldGroup);

        // Surrounding Wooden Fences
        this.createFarmFences(worldGroup);

        // Farm Cottage / Barn
        const cottage = this.createCottage();
        cottage.position.set(-10, 0, 8);
        cottage.rotation.y = Math.PI / 4;
        worldGroup.add(cottage);

        // Windmill with rotating blades
        const windmillData = this.createWindmill();
        windmillData.group.position.set(13, 0, -11);
        windmillData.group.rotation.y = -Math.PI / 6;
        worldGroup.add(windmillData.group);

        // Water Well
        const well = this.createWell();
        well.position.set(-7, 0, -2);
        worldGroup.add(well);

        // Apple & Oak Trees across expanded woods & orchards
        const treeCoords = [
            // Inner / mid ring
            { x: -17, z: 12, scale: 1.1 },
            { x: -20, z: 4, scale: 0.95 },
            { x: -18, z: -15, scale: 1.2 },
            { x: 16, z: 13, scale: 1.0 },
            { x: 19, z: 2, scale: 1.15 },
            { x: 10, z: -20, scale: 0.95 },
            { x: -10, z: -20, scale: 1.05 },
            // Outer West Woods
            { x: -27, z: 16, scale: 1.25 },
            { x: -33, z: 8, scale: 1.1 },
            { x: -35, z: -5, scale: 1.3 },
            { x: -28, z: -18, scale: 1.15 },
            { x: -24, z: 26, scale: 1.2 },
            // Outer South Meadow
            { x: -14, z: 29, scale: 1.05 },
            { x: -2, z: 33, scale: 1.25 },
            { x: 11, z: 30, scale: 1.1 },
            { x: 22, z: 24, scale: 1.3 },
            // Outer East Orchard
            { x: 29, z: 12, scale: 1.15 },
            { x: 35, z: -2, scale: 1.2 },
            { x: 32, z: -16, scale: 1.05 },
            { x: 24, z: -26, scale: 1.15 },
            // Outer North Quarry Ridge
            { x: 14, z: -33, scale: 1.1 },
            { x: -14, z: -32, scale: 1.2 },
            { x: -23, z: -26, scale: 1.05 }
        ];
        treeCoords.forEach((t, i) => {
            const tree = this.createTree(i % 3 !== 0);
            tree.position.set(t.x, 0, t.z);
            tree.scale.set(t.scale, t.scale, t.scale);
            worldGroup.add(tree);
        });

        // Farm Mascot / Cute Sheep "Pipoca"
        const sheepData = this.createSheep();
        sheepData.group.position.set(7, 0, 9);
        sheepData.group.rotation.y = -Math.PI / 4;
        worldGroup.add(sheepData.group);

        // Little Hay Bales & Wooden Barrels
        this.createDecorations(worldGroup);

        scene.add(worldGroup);

        return {
            worldGroup,
            windmillRotor: windmillData.rotor,
            sheep: sheepData,
            cottage,
            treeCoords,
            cottageChimneyPos: new THREE.Vector3(-10 + 1.2, 4.8, 8 - 0.5)
        };
    },

    // Cobblestone pathway stepping stones
    createCobblestonePaths(group) {
        const pathCoords = [
            // Cottage to field
            [-8, 6.5], [-7, 5.2], [-6, 4.0], [-5, 3.0], [-4, 2.0], [-3, 1.2], [-2, 0.5],
            // Field to well
            [-4, 0.5], [-5, -0.8], [-6, -1.5],
            // Field to windmill
            [4, -1.0], [6, -2.5], [8, -4.5], [10, -7.0], [11.5, -9.0],
            // Trail north to expanded Quarry & Mine Entrance
            [7.5, -6.5], [7.2, -9.0], [6.5, -12.0], [5.2, -15.0], [3.8, -18.0], [2.4, -21.0],
            [1.2, -24.0], [0.4, -27.0], [-0.2, -30.0],
            // Trail south toward meadow
            [0, 3.5], [0.8, 6.5], [1.2, 9.5], [1.5, 13.0], [2.0, 17.0], [2.2, 21.0],
            // Trail east toward orchard
            [14.0, -9.0], [17.5, -6.5], [21.0, -3.5], [24.5, -0.5]
        ];

        pathCoords.forEach(([x, z], i) => {
            const size = 0.55 + ((i % 3) * 0.1);
            const stoneGeom = new THREE.CylinderGeometry(size, size * 1.1, 0.08, 7);
            const stone = new THREE.Mesh(stoneGeom, this.materials.pathStone);
            stone.position.set(x + (Math.random() - 0.5) * 0.2, 0.04, z + (Math.random() - 0.5) * 0.2);
            stone.rotation.y = Math.random() * Math.PI;
            stone.receiveShadow = true;
            group.add(stone);
        });
    },

    // Cute rustic wooden fences
    createFarmFences(group) {
        const fenceGroup = new THREE.Group();
        const postGeom = new THREE.BoxGeometry(0.18, 0.9, 0.18);
        const railGeom = new THREE.BoxGeometry(1.6, 0.12, 0.08);

        // Behind farm plots
        for (let i = -6; i <= 6; i += 1.5) {
            const post = new THREE.Mesh(postGeom, this.materials.woodPlank);
            post.position.set(i, 0.45, -7.5);
            post.castShadow = true;
            fenceGroup.add(post);

            if (i < 6) {
                const r1 = new THREE.Mesh(railGeom, this.materials.woodPlank);
                r1.position.set(i + 0.75, 0.35, -7.5);
                const r2 = r1.clone();
                r2.position.y = 0.65;
                fenceGroup.add(r1, r2);
            }
        }
        group.add(fenceGroup);
    },

    // -------------------------------------------------------------
    // 2. Farm House / Barn
    // -------------------------------------------------------------
    createCottage() {
        const house = new THREE.Group();

        // Main body
        const bodyGeom = new THREE.BoxGeometry(4.2, 2.6, 3.4);
        const body = new THREE.Mesh(bodyGeom, this.materials.houseWall);
        body.position.y = 1.3;
        body.castShadow = true;
        body.receiveShadow = true;
        house.add(body);

        // Timber Corner Beams
        const cornerGeom = new THREE.BoxGeometry(0.25, 2.65, 0.25);
        const corners = [
            [-2.05, 1.3, -1.65], [2.05, 1.3, -1.65],
            [-2.05, 1.3, 1.65], [2.05, 1.3, 1.65]
        ];
        corners.forEach(([x, y, z]) => {
            const beam = new THREE.Mesh(cornerGeom, this.materials.woodDark);
            beam.position.set(x, y, z);
            beam.castShadow = true;
            house.add(beam);
        });

        // Gable Roof
        const roofGeom = new THREE.ConeGeometry(3.6, 1.8, 4);
        const roof = new THREE.Mesh(roofGeom, this.materials.woodRoof);
        roof.position.y = 3.4;
        roof.rotation.y = Math.PI / 4;
        roof.scale.set(1.25, 1.0, 1.15);
        roof.castShadow = true;
        house.add(roof);

        // Wooden Door
        const doorGeom = new THREE.BoxGeometry(0.9, 1.6, 0.1);
        const door = new THREE.Mesh(doorGeom, this.materials.woodDark);
        door.position.set(0, 0.8, 1.72);
        door.castShadow = true;
        house.add(door);

        // Glowing Windows
        const winGeom = new THREE.BoxGeometry(0.7, 0.7, 0.08);
        const win1 = new THREE.Mesh(winGeom, this.materials.windowGlow);
        win1.position.set(-1.2, 1.4, 1.72);
        const win2 = win1.clone();
        win2.position.set(1.2, 1.4, 1.72);
        house.add(win1, win2);

        // Stone Chimney
        const chimGeom = new THREE.BoxGeometry(0.65, 2.2, 0.65);
        const chimney = new THREE.Mesh(chimGeom, this.materials.chimneyStone);
        chimney.position.set(1.2, 3.5, -0.5);
        chimney.castShadow = true;
        house.add(chimney);

        return house;
    },

    // -------------------------------------------------------------
    // 3. Windmill
    // -------------------------------------------------------------
    createWindmill() {
        const group = new THREE.Group();

        // Tapered Tower
        const towerGeom = new THREE.CylinderGeometry(1.6, 2.4, 5.5, 8);
        const tower = new THREE.Mesh(towerGeom, this.materials.houseWall);
        tower.position.y = 2.75;
        tower.castShadow = true;
        tower.receiveShadow = true;
        group.add(tower);

        // Conical Roof
        const roofGeom = new THREE.ConeGeometry(2.1, 1.8, 8);
        const roof = new THREE.Mesh(roofGeom, this.materials.woodRoof);
        roof.position.y = 6.4;
        roof.castShadow = true;
        group.add(roof);

        // Rotor Axle
        const axleGeom = new THREE.CylinderGeometry(0.2, 0.2, 0.8, 8);
        const axle = new THREE.Mesh(axleGeom, this.materials.woodDark);
        axle.rotation.x = Math.PI / 2;
        axle.position.set(0, 5.0, 1.6);
        group.add(axle);

        // 4 Rotor Blades
        const rotor = new THREE.Group();
        const bladeArmGeom = new THREE.BoxGeometry(0.12, 4.6, 0.08);
        const clothGeom = new THREE.BoxGeometry(0.55, 1.8, 0.02);
        const clothMat = new THREE.MeshLambertMaterial({ color: 0xfff9c4 });

        for (let i = 0; i < 4; i++) {
            const angle = (i * Math.PI) / 2;
            const arm = new THREE.Mesh(bladeArmGeom, this.materials.woodDark);
            arm.rotation.z = angle;
            arm.castShadow = true;
            rotor.add(arm);

            // Cloth sail
            const cloth = new THREE.Mesh(clothGeom, clothMat);
            cloth.position.set(0.28, 1.2, 0.03);
            cloth.rotation.z = angle;
            if (i === 1) cloth.position.set(-1.2, 0.28, 0.03);
            if (i === 2) cloth.position.set(-0.28, -1.2, 0.03);
            if (i === 3) cloth.position.set(1.2, -0.28, 0.03);
            rotor.add(cloth);
        }

        rotor.position.set(0, 5.0, 2.05);
        group.add(rotor);

        return { group, rotor };
    },

    // -------------------------------------------------------------
    // 4. Water Well
    // -------------------------------------------------------------
    createWell() {
        const well = new THREE.Group();

        // Round stone basin
        const basinGeom = new THREE.CylinderGeometry(1.1, 1.2, 0.9, 12);
        const basin = new THREE.Mesh(basinGeom, this.materials.chimneyStone);
        basin.position.y = 0.45;
        basin.castShadow = true;
        basin.receiveShadow = true;
        well.add(basin);

        // Water surface inside
        const waterGeom = new THREE.CylinderGeometry(0.9, 0.9, 0.1, 12);
        const water = new THREE.Mesh(waterGeom, this.materials.water);
        water.position.y = 0.7;
        well.add(water);

        // Two wooden posts
        const postGeom = new THREE.CylinderGeometry(0.08, 0.08, 1.8, 6);
        const p1 = new THREE.Mesh(postGeom, this.materials.woodPlank);
        p1.position.set(-0.9, 1.2, 0);
        const p2 = p1.clone();
        p2.position.set(0.9, 1.2, 0);
        well.add(p1, p2);

        // Roof over well
        const roofGeom = new THREE.ConeGeometry(1.4, 0.8, 4);
        const roof = new THREE.Mesh(roofGeom, this.materials.woodRoof);
        roof.position.y = 2.4;
        roof.rotation.y = Math.PI / 4;
        roof.castShadow = true;
        well.add(roof);

        // Wooden bucket
        const bucketGeom = new THREE.CylinderGeometry(0.2, 0.16, 0.3, 8);
        const bucket = new THREE.Mesh(bucketGeom, this.materials.woodDark);
        bucket.position.set(0, 1.0, 0);
        well.add(bucket);

        return well;
    },

    // -------------------------------------------------------------
    // 5. Stylized Low-Poly Fruit Tree
    // -------------------------------------------------------------
    createTree(hasApples = true) {
        const tree = new THREE.Group();

        // Trunk
        const trunkGeom = new THREE.CylinderGeometry(0.35, 0.55, 2.2, 7);
        const trunk = new THREE.Mesh(trunkGeom, this.materials.treeTrunk);
        trunk.position.y = 1.1;
        trunk.castShadow = true;
        trunk.receiveShadow = true;
        tree.add(trunk);

        // Foliage Puffs
        const foliage = new THREE.Group();
        const puffGeoms = [
            { r: 1.5, x: 0, y: 2.7, z: 0, mat: this.materials.treeFoliage },
            { r: 1.2, x: -0.6, y: 3.2, z: 0.4, mat: this.materials.treeFoliageLight },
            { r: 1.3, x: 0.6, y: 3.3, z: -0.3, mat: this.materials.treeFoliage },
            { r: 1.0, x: 0, y: 3.8, z: 0.2, mat: this.materials.treeFoliageLight }
        ];

        puffGeoms.forEach(p => {
            const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(p.r, 1), p.mat);
            mesh.position.set(p.x, p.y, p.z);
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            foliage.add(mesh);
        });

        // Cute Little Red Apples
        if (hasApples) {
            const applePositions = [
                { x: -0.8, y: 2.6, z: 0.9 },
                { x: 0.9, y: 2.8, z: 0.6 },
                { x: -0.4, y: 3.4, z: -0.9 },
                { x: 0.7, y: 3.0, z: -0.8 },
                { x: 0.1, y: 2.3, z: 1.2 }
            ];
            applePositions.forEach(ap => {
                const apple = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), this.materials.apple);
                apple.position.set(ap.x, ap.y, ap.z);
                apple.castShadow = true;
                foliage.add(apple);
            });
        }

        tree.add(foliage);
        return tree;
    },

    // -------------------------------------------------------------
    // 6. Farm Animal: Fluffy Sheep "Pipoca"
    // -------------------------------------------------------------
    createSheep() {
        const group = new THREE.Group();

        // Fluffy body from rounded spheres
        const body = new THREE.Group();
        const woolPuffs = [
            { x: 0, y: 0.7, z: 0, r: 0.55 },
            { x: 0.3, y: 0.75, z: 0.15, r: 0.45 },
            { x: -0.3, y: 0.72, z: -0.15, r: 0.45 },
            { x: 0.1, y: 0.7, z: 0.4, r: 0.42 },
            { x: -0.1, y: 0.7, z: -0.4, r: 0.42 }
        ];
        woolPuffs.forEach(w => {
            const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(w.r, 1), this.materials.sheepWool);
            puff.position.set(w.x, w.y, w.z);
            puff.castShadow = true;
            body.add(puff);
        });
        group.add(body);

        // Head
        const headGeom = new THREE.BoxGeometry(0.38, 0.38, 0.45);
        const head = new THREE.Mesh(headGeom, this.materials.sheepSkin);
        head.position.set(0, 0.85, 0.65);
        head.castShadow = true;
        group.add(head);

        // Fluffy wool cap on head
        const woolCap = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 1), this.materials.sheepWool);
        woolCap.position.set(0, 1.08, 0.62);
        group.add(woolCap);

        // Cute floppy ears
        const earGeom = new THREE.BoxGeometry(0.18, 0.08, 0.08);
        const earL = new THREE.Mesh(earGeom, this.materials.sheepSkin);
        earL.position.set(-0.25, 0.9, 0.58);
        earL.rotation.z = -0.3;
        const earR = new THREE.Mesh(earGeom, this.materials.sheepSkin);
        earR.position.set(0.25, 0.9, 0.58);
        earR.rotation.z = 0.3;
        group.add(earL, earR);

        // 4 Cute little black stick legs
        const legGeom = new THREE.CylinderGeometry(0.06, 0.05, 0.45, 6);
        const legs = [];
        const legOffsets = [
            [-0.22, 0.22, 0.3], [0.22, 0.22, 0.3],
            [-0.22, 0.22, -0.3], [0.22, 0.22, -0.3]
        ];
        legOffsets.forEach(([lx, ly, lz]) => {
            const leg = new THREE.Mesh(legGeom, this.materials.sheepSkin);
            leg.position.set(lx, ly, lz);
            leg.castShadow = true;
            legs.push(leg);
            group.add(leg);
        });

        return {
            group,
            body,
            head,
            legs,
            baseY: 0,
            animTimer: 0
        };
    },

    // -------------------------------------------------------------
    // 7. Decorations: Hay Bales, Crates, Flower Clumps
    // -------------------------------------------------------------
    createDecorations(group) {
        // Hay bales
        const hayMat = new THREE.MeshLambertMaterial({ color: 0xfbc02d });
        const hayGeom = new THREE.CylinderGeometry(0.65, 0.65, 1.2, 12);
        
        const h1 = new THREE.Mesh(hayGeom, hayMat);
        h1.rotation.z = Math.PI / 2;
        h1.position.set(-11.5, 0.65, 4.5);
        h1.castShadow = true;
        
        const h2 = h1.clone();
        h2.position.set(-11.5, 0.65, 3.2);

        const h3 = h1.clone();
        h3.position.set(-11.5, 1.5, 3.8);

        group.add(h1, h2, h3);

        // Wooden Crate
        const crateGeom = new THREE.BoxGeometry(0.8, 0.8, 0.8);
        const crate = new THREE.Mesh(crateGeom, this.materials.woodPlank);
        crate.position.set(-6.5, 0.4, 7.5);
        crate.rotation.y = 0.2;
        crate.castShadow = true;
        group.add(crate);

        // Extra Hay Bales in South Meadow
        const h4 = h1.clone(); h4.position.set(4.5, 0.65, 22.5); h4.rotation.y = 0.5;
        const h5 = h1.clone(); h5.position.set(5.8, 0.65, 23.0); h5.rotation.y = -0.3;
        group.add(h4, h5);

        // Scenic Boulders around outer quarry and cliff rim
        const rockMat = new THREE.MeshLambertMaterial({ color: 0x78909c });
        const boulders = [
            [-9.5, -34, 1.4], [9.0, -34.5, 1.6], [-21, -29, 1.2],
            [21, -29, 1.3], [-33, 18, 1.5], [33, 15, 1.4], [-5, 36, 1.3]
        ];
        boulders.forEach(([bx, bz, bs]) => {
            const b = new THREE.Mesh(new THREE.DodecahedronGeometry(bs, 0), rockMat);
            b.position.set(bx, bs * 0.4, bz);
            b.rotation.set(bx, bz, 0.4);
            b.scale.set(1.2, 0.75, 1.0);
            b.castShadow = true;
            b.receiveShadow = true;
            group.add(b);
        });
    },

    // -------------------------------------------------------------
    // 8. Farmer Character & Tools
    // -------------------------------------------------------------
    createFarmer() {
        this.initMaterials();
        const farmer = new THREE.Group();

        // Torso / Overalls
        const torsoGeom = new THREE.BoxGeometry(0.6, 0.7, 0.4);
        const torso = new THREE.Mesh(torsoGeom, this.materials.farmerOveralls);
        torso.position.y = 1.0;
        torso.castShadow = true;
        farmer.add(torso);

        // Red Plaid Undershirt visible on chest/collar
        const shirtGeom = new THREE.BoxGeometry(0.5, 0.22, 0.42);
        const shirt = new THREE.Mesh(shirtGeom, this.materials.farmerShirt);
        shirt.position.y = 1.25;
        farmer.add(shirt);

        // Cute Head
        const headGeom = new THREE.BoxGeometry(0.44, 0.44, 0.42);
        const head = new THREE.Mesh(headGeom, this.materials.farmerSkin);
        head.position.y = 1.62;
        head.castShadow = true;
        farmer.add(head);

        // Straw Hat (Brim + Top)
        const hatBrimGeom = new THREE.CylinderGeometry(0.65, 0.65, 0.06, 16);
        const hatBrim = new THREE.Mesh(hatBrimGeom, this.materials.farmerHat);
        hatBrim.position.y = 1.86;
        hatBrim.castShadow = true;
        farmer.add(hatBrim);

        const hatTopGeom = new THREE.CylinderGeometry(0.35, 0.42, 0.35, 12);
        const hatTop = new THREE.Mesh(hatTopGeom, this.materials.farmerHat);
        hatTop.position.y = 2.05;
        hatTop.castShadow = true;
        farmer.add(hatTop);

        const hatBandGeom = new THREE.CylinderGeometry(0.425, 0.425, 0.08, 12);
        const hatBand = new THREE.Mesh(hatBandGeom, this.materials.farmerHatBand);
        hatBand.position.y = 1.92;
        farmer.add(hatBand);

        // Legs & Boots
        const legGeom = new THREE.BoxGeometry(0.22, 0.55, 0.24);
        const legL = new THREE.Mesh(legGeom, this.materials.farmerOveralls);
        legL.position.set(-0.18, 0.4, 0);
        legL.castShadow = true;

        const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.34), this.materials.farmerBoots);
        bootL.position.set(0, -0.22, 0.04);
        bootL.castShadow = true;
        legL.add(bootL);

        const legR = new THREE.Mesh(legGeom, this.materials.farmerOveralls);
        legR.position.set(0.18, 0.4, 0);
        legR.castShadow = true;

        const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.34), this.materials.farmerBoots);
        bootR.position.set(0, -0.22, 0.04);
        bootR.castShadow = true;
        legR.add(bootR);

        farmer.add(legL, legR);

        // Arms
        const armGeom = new THREE.BoxGeometry(0.18, 0.55, 0.18);
        const armL = new THREE.Mesh(armGeom, this.materials.farmerShirt);
        armL.position.set(-0.4, 1.05, 0);
        armL.castShadow = true;

        const armR = new THREE.Mesh(armGeom, this.materials.farmerShirt);
        armR.position.set(0.4, 1.05, 0);
        armR.castShadow = true;

        farmer.add(armL, armR);

        // Tool Holder in right hand
        const toolMount = new THREE.Group();
        toolMount.position.set(0, -0.25, 0.1);
        armR.add(toolMount);

        // Create tool models
        const tools = {
            hoe: this.createHoeMesh(),
            water: this.createWateringCanMesh(),
            seed: this.createSeedPouchMesh(),
            harvest: this.createSickleMesh(),
            fertilizer: this.createFertilizerMesh(),
            pickaxe: this.createPickaxeMesh(),
            axe: this.createAxeMesh(),
            hammer: this.createHammerMesh()
        };

        // Add all tools to mount, hidden by default
        Object.keys(tools).forEach(k => {
            tools[k].visible = false;
            toolMount.add(tools[k]);
        });
        tools.hoe.visible = true; // default

        return {
            farmer,
            torso,
            head,
            armL,
            armR,
            legL,
            legR,
            toolMount,
            tools,
            currentTool: 'hoe',
            isWalking: false,
            walkCycle: 0,
            isSwinging: false,
            swingProgress: 0
        };
    },

    createHoeMesh() {
        const hoe = new THREE.Group();
        // Wooden handle
        const handleGeom = new THREE.CylinderGeometry(0.04, 0.04, 1.1, 6);
        const handle = new THREE.Mesh(handleGeom, this.materials.woodPlank);
        handle.rotation.x = Math.PI / 3;
        handle.position.set(0, 0, 0.25);
        hoe.add(handle);

        // Metal blade
        const bladeGeom = new THREE.BoxGeometry(0.25, 0.15, 0.04);
        const blade = new THREE.Mesh(bladeGeom, this.materials.metalTool);
        blade.position.set(0, -0.35, 0.7);
        blade.rotation.x = Math.PI / 6;
        hoe.add(blade);

        return hoe;
    },

    createPickaxeMesh() {
        const pick = new THREE.Group();
        // Handle
        const handleGeom = new THREE.CylinderGeometry(0.038, 0.042, 1.15, 6);
        const handle = new THREE.Mesh(handleGeom, this.materials.woodPlank);
        handle.rotation.x = Math.PI / 3;
        handle.position.set(0, 0, 0.25);
        pick.add(handle);

        // Curved Pick Head
        const headGeom = new THREE.TorusGeometry(0.38, 0.045, 6, 12, Math.PI * 0.45);
        const head = new THREE.Mesh(headGeom, this.materials.metalTool);
        head.rotation.z = Math.PI / 2;
        head.rotation.y = Math.PI / 2;
        head.position.set(0, -0.38, 0.72);
        pick.add(head);

        // Center collar
        const collar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.1), this.materials.metalTool);
        collar.position.set(0, -0.38, 0.72);
        pick.add(collar);

        return pick;
    },

    createAxeMesh() {
        const axe = new THREE.Group();
        const handleGeom = new THREE.CylinderGeometry(0.035, 0.04, 1.05, 6);
        const handle = new THREE.Mesh(handleGeom, this.materials.woodPlank);
        handle.rotation.x = Math.PI / 3;
        handle.position.set(0, 0, 0.25);
        axe.add(handle);

        // Axe Blade
        const bladeGeom = new THREE.ConeGeometry(0.22, 0.28, 4);
        const blade = new THREE.Mesh(bladeGeom, this.materials.metalTool);
        blade.rotation.x = Math.PI / 2;
        blade.scale.set(0.2, 1.0, 0.6);
        blade.position.set(0, -0.36, 0.68);
        axe.add(blade);

        return axe;
    },

    createHammerMesh() {
        const hammer = new THREE.Group();
        const handleGeom = new THREE.CylinderGeometry(0.04, 0.04, 0.75, 6);
        const handle = new THREE.Mesh(handleGeom, this.materials.woodDark);
        handle.rotation.x = Math.PI / 3;
        handle.position.set(0, 0, 0.15);
        hammer.add(handle);

        // Mallet Head
        const headGeom = new THREE.BoxGeometry(0.16, 0.16, 0.3);
        const head = new THREE.Mesh(headGeom, this.materials.metalTool);
        head.position.set(0, -0.25, 0.45);
        hammer.add(head);

        return hammer;
    },

    createWateringCanMesh() {
        const can = new THREE.Group();
        // Barrel body
        const bodyGeom = new THREE.CylinderGeometry(0.18, 0.2, 0.35, 8);
        const body = new THREE.Mesh(bodyGeom, this.materials.wateringCan);
        body.position.set(0, 0, 0.2);
        can.add(body);

        // Spout
        const spoutGeom = new THREE.CylinderGeometry(0.04, 0.06, 0.38, 6);
        const spout = new THREE.Mesh(spoutGeom, this.materials.metalTool);
        spout.rotation.x = -Math.PI / 4;
        spout.position.set(0, 0.12, 0.38);
        can.add(spout);

        // Handle
        const handleGeom = new THREE.TorusGeometry(0.16, 0.03, 6, 8, Math.PI);
        const handle = new THREE.Mesh(handleGeom, this.materials.metalTool);
        handle.position.set(0, 0.18, 0.15);
        handle.rotation.y = Math.PI / 2;
        can.add(handle);

        return can;
    },

    createSeedPouchMesh() {
        const pouch = new THREE.Group();
        const pouchGeom = new THREE.DodecahedronGeometry(0.2, 1);
        const pouchMat = new THREE.MeshLambertMaterial({ color: 0xa1887f });
        const mesh = new THREE.Mesh(pouchGeom, pouchMat);
        mesh.position.set(0, -0.1, 0.15);
        pouch.add(mesh);
        return pouch;
    },

    createSickleMesh() {
        const sickle = new THREE.Group();
        const handleGeom = new THREE.CylinderGeometry(0.035, 0.035, 0.35, 6);
        const handle = new THREE.Mesh(handleGeom, this.materials.woodDark);
        handle.rotation.x = Math.PI / 2;
        sickle.add(handle);

        // Curved blade
        const bladeGeom = new THREE.TorusGeometry(0.2, 0.03, 6, 8, Math.PI * 0.7);
        const blade = new THREE.Mesh(bladeGeom, this.materials.metalTool);
        blade.position.set(0, 0.1, 0.2);
        blade.rotation.y = Math.PI / 2;
        sickle.add(blade);
        return sickle;
    },

    createFertilizerMesh() {
        const flask = new THREE.Group();
        const flaskGeom = new THREE.CylinderGeometry(0.08, 0.18, 0.32, 8);
        const flaskMat = new THREE.MeshLambertMaterial({ color: 0xab47bc });
        const mesh = new THREE.Mesh(flaskGeom, flaskMat);
        mesh.position.set(0, 0, 0.15);
        flask.add(mesh);
        return flask;
    },

    // -------------------------------------------------------------
    // 9. Farm Soil Grid Tile
    // -------------------------------------------------------------
    createPlotMesh(size = 1.35) {
        this.initMaterials();
        const group = new THREE.Group();

        // Outer soil bed border
        const bedGeom = new THREE.BoxGeometry(size, 0.1, size);
        const bed = new THREE.Mesh(bedGeom, this.materials.soilBedBorder);
        bed.position.y = 0.05;
        bed.receiveShadow = true;
        group.add(bed);

        // Soil mound
        const soilGeom = new THREE.BoxGeometry(size * 0.92, 0.12, size * 0.92);
        const soil = new THREE.Mesh(soilGeom, this.materials.soilRaw);
        soil.position.y = 0.07;
        soil.receiveShadow = true;
        group.add(soil);

        // Selection highlight ring (active plot cursor)
        const ringGeom = new THREE.RingGeometry(size * 0.45, size * 0.52, 16);
        const ringMat = new THREE.MeshBasicMaterial({ 
            color: 0xffeb3b, 
            side: THREE.DoubleSide, 
            transparent: true, 
            opacity: 0.85 
        });
        const highlight = new THREE.Mesh(ringGeom, ringMat);
        highlight.rotation.x = -Math.PI / 2;
        highlight.position.y = 0.14;
        highlight.visible = false;
        group.add(highlight);

        return {
            group,
            soil,
            highlight
        };
    },

    // -------------------------------------------------------------
    // 10. Crops (6 Types x 4 Growth Stages)
    // -------------------------------------------------------------
    createCropMesh(cropId, stage) {
        this.initMaterials();
        const group = new THREE.Group();

        // Stage 0: Tiny universal sprout
        if (stage === 0) {
            const stemGeom = new THREE.CylinderGeometry(0.02, 0.02, 0.18, 5);
            const stemMat = new THREE.MeshLambertMaterial({ color: 0x8bc34a });
            const stem = new THREE.Mesh(stemGeom, stemMat);
            stem.position.y = 0.09;
            group.add(stem);

            const leafGeom = new THREE.ConeGeometry(0.07, 0.12, 4);
            const l1 = new THREE.Mesh(leafGeom, stemMat);
            l1.rotation.z = 0.6;
            l1.position.set(0.05, 0.16, 0);
            const l2 = new THREE.Mesh(leafGeom, stemMat);
            l2.rotation.z = -0.6;
            l2.position.set(-0.05, 0.16, 0);
            group.add(l1, l2);
            return group;
        }

        switch (cropId) {
            case 'carrot':
                this.buildCarrot(group, stage);
                break;
            case 'corn':
                this.buildCorn(group, stage);
                break;
            case 'strawberry':
                this.buildStrawberry(group, stage);
                break;
            case 'pumpkin':
                this.buildPumpkin(group, stage);
                break;
            case 'sunflower':
                this.buildSunflower(group, stage);
                break;
            case 'watermelon':
                this.buildWatermelon(group, stage);
                break;
        }

        return group;
    },

    // 🥕 Carrot: feathery leaves + bright orange root peaking from ground
    buildCarrot(group, stage) {
        const leafMat = new THREE.MeshLambertMaterial({ color: 0x43a047 });
        const carrotMat = new THREE.MeshLambertMaterial({ color: 0xff6f00 });

        if (stage === 1) {
            for (let i = 0; i < 3; i++) {
                const f = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.35, 4), leafMat);
                f.position.set((i - 1) * 0.08, 0.18, 0);
                f.rotation.z = (i - 1) * 0.3;
                group.add(f);
            }
        } else if (stage === 2) {
            for (let i = 0; i < 5; i++) {
                const angle = (i / 5) * Math.PI * 2;
                const f = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.55, 4), leafMat);
                f.position.set(Math.cos(angle) * 0.12, 0.28, Math.sin(angle) * 0.12);
                f.rotation.x = Math.sin(angle) * 0.35;
                f.rotation.z = -Math.cos(angle) * 0.35;
                group.add(f);
            }
        } else if (stage === 3) { // Mature!
            // Orange carrot shoulder sticking out
            const rootGeom = new THREE.CylinderGeometry(0.14, 0.08, 0.3, 8);
            const root = new THREE.Mesh(rootGeom, carrotMat);
            root.position.y = 0.15;
            root.castShadow = true;
            group.add(root);

            // Lush feathery green bush on top
            for (let i = 0; i < 6; i++) {
                const angle = (i / 6) * Math.PI * 2;
                const f = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.75, 5), leafMat);
                f.position.set(Math.cos(angle) * 0.14, 0.48, Math.sin(angle) * 0.14);
                f.rotation.x = Math.sin(angle) * 0.4;
                f.rotation.z = -Math.cos(angle) * 0.4;
                f.castShadow = true;
                group.add(f);
            }
        }
    },

    // 🌽 Corn: tall stalk with leaves & golden yellow cobs
    buildCorn(group, stage) {
        const stalkMat = new THREE.MeshLambertMaterial({ color: 0x558b2f });
        const leafMat = new THREE.MeshLambertMaterial({ color: 0x689f38 });
        const cobMat = new THREE.MeshLambertMaterial({ color: 0xffd54f });

        const height = stage === 1 ? 0.6 : (stage === 2 ? 1.1 : 1.6);
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, height, 6), stalkMat);
        stalk.position.y = height / 2;
        stalk.castShadow = true;
        group.add(stalk);

        // Hanging broad leaves
        const leafCount = stage * 3;
        for (let i = 0; i < leafCount; i++) {
            const yPos = (height * 0.25) + (i * 0.2);
            const angle = i * 2.1;
            const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.04, 0.08), leafMat);
            leaf.position.set(Math.cos(angle) * 0.2, yPos, Math.sin(angle) * 0.2);
            leaf.rotation.y = angle;
            leaf.rotation.z = 0.45;
            group.add(leaf);
        }

        // Golden Corn Cobs at Stage 3
        if (stage === 3) {
            const cob1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.35, 6), cobMat);
            cob1.position.set(0.14, 0.85, 0.08);
            cob1.rotation.z = 0.5;
            cob1.castShadow = true;

            const cob2 = cob1.clone();
            cob2.position.set(-0.14, 1.05, -0.08);
            cob2.rotation.z = -0.5;

            group.add(cob1, cob2);
        }
    },

    // 🍓 Strawberry: low bush with white blossoms & bright red berries
    buildStrawberry(group, stage) {
        const leafMat = new THREE.MeshLambertMaterial({ color: 0x2e7d32 });
        const flowerMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
        const berryMat = new THREE.MeshLambertMaterial({ color: 0xe53935 });

        const count = stage * 3;
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const dist = 0.15 + (stage * 0.05);
            const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12 * stage, 0), leafMat);
            leaf.position.set(Math.cos(angle) * dist, 0.1 + (stage * 0.04), Math.sin(angle) * dist);
            group.add(leaf);
        }

        // White flowers at stage 2
        if (stage === 2) {
            for (let i = 0; i < 3; i++) {
                const angle = i * 2.1;
                const fl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 5, 5), flowerMat);
                fl.position.set(Math.cos(angle) * 0.2, 0.25, Math.sin(angle) * 0.2);
                group.add(fl);
            }
        }

        // Red Berries at stage 3
        if (stage === 3) {
            const berryPositions = [
                { x: 0.2, y: 0.18, z: 0.15 },
                { x: -0.22, y: 0.2, z: 0.1 },
                { x: 0.05, y: 0.22, z: -0.22 },
                { x: -0.1, y: 0.16, z: -0.18 }
            ];
            berryPositions.forEach(p => {
                const berry = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 6), berryMat);
                berry.position.set(p.x, p.y, p.z);
                berry.rotation.x = Math.PI; // pointing down
                berry.castShadow = true;
                group.add(berry);
            });
        }
    },

    // 🎃 Pumpkin: sprawling vines with huge ribbed orange pumpkin
    buildPumpkin(group, stage) {
        const vineMat = new THREE.MeshLambertMaterial({ color: 0x388e3c });
        const pumpkinMat = new THREE.MeshLambertMaterial({ color: 0xef6c00 });
        const stemMat = new THREE.MeshLambertMaterial({ color: 0x2e7d32 });

        // Vines
        const vineGeom = new THREE.TorusGeometry(0.3 * stage, 0.04, 5, 12, Math.PI * 1.5);
        const vine = new THREE.Mesh(vineGeom, vineMat);
        vine.rotation.x = Math.PI / 2;
        vine.position.y = 0.05;
        group.add(vine);

        // Broad Vine Leaves
        for (let i = 0; i < stage * 2; i++) {
            const angle = i * 1.6;
            const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16 * stage, 0), vineMat);
            leaf.position.set(Math.cos(angle) * 0.28 * stage, 0.08, Math.sin(angle) * 0.28 * stage);
            group.add(leaf);
        }

        // Large Ribbed Pumpkin at Stage 3
        if (stage === 3) {
            const pumpGroup = new THREE.Group();
            // Multiple overlapping segments for ribbed pumpkin shape
            for (let i = 0; i < 4; i++) {
                const seg = new THREE.Mesh(new THREE.SphereGeometry(0.38, 8, 8), pumpkinMat);
                seg.scale.set(1.15, 0.85, 1.15);
                seg.rotation.y = (i * Math.PI) / 4;
                seg.castShadow = true;
                pumpGroup.add(seg);
            }
            // Green stem on top
            const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.22, 6), stemMat);
            stem.position.y = 0.38;
            stem.rotation.z = 0.25;
            pumpGroup.add(stem);

            pumpGroup.position.set(0, 0.28, 0);
            group.add(pumpGroup);
        }
    },

    // 🌻 Sunflower: tall stem, heart leaves & radiant golden disc
    buildSunflower(group, stage) {
        const stemMat = new THREE.MeshLambertMaterial({ color: 0x43a047 });
        const petalMat = new THREE.MeshLambertMaterial({ color: 0xffd600 });
        const seedMat = new THREE.MeshLambertMaterial({ color: 0x3e2723 });

        const height = stage === 1 ? 0.5 : (stage === 2 ? 1.0 : 1.7);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, height, 6), stemMat);
        stem.position.y = height / 2;
        stem.castShadow = true;
        group.add(stem);

        // Leaves
        for (let i = 0; i < stage * 2; i++) {
            const y = (height * 0.3) + (i * 0.25);
            const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.16), stemMat);
            leaf.position.set(i % 2 === 0 ? 0.16 : -0.16, y, 0);
            leaf.rotation.z = i % 2 === 0 ? 0.3 : -0.3;
            group.add(leaf);
        }

        // Giant Golden Flower at Stage 3
        if (stage === 3) {
            const flower = new THREE.Group();
            flower.position.set(0, height, 0.08);
            flower.rotation.x = 0.2; // slight tilt to face sun

            // Dark Seed Core
            const core = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 12), seedMat);
            core.rotation.x = Math.PI / 2;
            flower.add(core);

            // Ring of Golden Petals
            const petalCount = 12;
            for (let i = 0; i < petalCount; i++) {
                const angle = (i / petalCount) * Math.PI * 2;
                const petal = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 4), petalMat);
                petal.position.set(Math.cos(angle) * 0.34, Math.sin(angle) * 0.34, 0);
                petal.rotation.z = angle - Math.PI / 2;
                flower.add(petal);
            }
            group.add(flower);
        }
    },

    // 🍉 Watermelon: creeping patch with massive striped green watermelon
    buildWatermelon(group, stage) {
        const vineMat = new THREE.MeshLambertMaterial({ color: 0x2e7d32 });
        const melonMat = new THREE.MeshLambertMaterial({ color: 0x43a047 });
        const stripeMat = new THREE.MeshLambertMaterial({ color: 0x1b5e20 });

        // Leafy creepers
        for (let i = 0; i < stage * 3; i++) {
            const angle = i * 1.4;
            const dist = 0.18 * stage;
            const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14 * stage, 0), vineMat);
            leaf.position.set(Math.cos(angle) * dist, 0.08, Math.sin(angle) * dist);
            group.add(leaf);
        }

        // Giant Oval Striped Melon at Stage 3
        if (stage === 3) {
            const melon = new THREE.Group();
            const melonBase = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12), melonMat);
            melonBase.scale.set(1.3, 0.95, 0.95);
            melonBase.castShadow = true;
            melon.add(melonBase);

            // Dark stripes around melon
            for (let i = 0; i < 4; i++) {
                const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.03, 4, 16), stripeMat);
                stripe.scale.set(1.3, 0.95, 0.95);
                stripe.rotation.y = (i * Math.PI) / 4;
                melon.add(stripe);
            }

            melon.position.set(0, 0.28, 0);
            group.add(melon);
        }
    },

    // -------------------------------------------------------------
    // 11. Automatic Sprinkler Model
    // -------------------------------------------------------------
    createSprinklerMesh() {
        const sprinkler = new THREE.Group();
        const baseGeom = new THREE.CylinderGeometry(0.12, 0.16, 0.2, 8);
        const base = new THREE.Mesh(baseGeom, this.materials.metalTool);
        base.position.y = 0.1;
        sprinkler.add(base);

        const headGeom = new THREE.SphereGeometry(0.1, 6, 6);
        const headMat = new THREE.MeshStandardMaterial({ color: 0x00acc1, metalness: 0.6, roughness: 0.3 });
        const head = new THREE.Mesh(headGeom, headMat);
        head.position.y = 0.25;
        sprinkler.add(head);

        return sprinkler;
    },

    // -------------------------------------------------------------
    // 12. Mining Nodes (Rocks, Ores, Crystals & Tree Stumps)
    // -------------------------------------------------------------
    createMineNodeMesh(typeId) {
        this.initMaterials();
        const group = new THREE.Group();

        if (typeId === 'stump') {
            // Cut tree stump with concentric rings
            const trunkGeom = new THREE.CylinderGeometry(0.55, 0.65, 0.7, 8);
            const trunk = new THREE.Mesh(trunkGeom, this.materials.treeTrunk);
            trunk.position.y = 0.35;
            trunk.castShadow = true;
            trunk.receiveShadow = true;
            group.add(trunk);

            const topGeom = new THREE.CircleGeometry(0.53, 8);
            const topMat = new THREE.MeshLambertMaterial({ color: 0xd7ccc8 });
            const top = new THREE.Mesh(topGeom, topMat);
            top.rotation.x = -Math.PI / 2;
            top.position.y = 0.705;
            group.add(top);
            return group;
        }

        // Base Rock Boulder
        const baseMat = new THREE.MeshLambertMaterial({ color: 0x78909c });
        const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 1), baseMat);
        boulder.scale.set(1.15, 0.85, 1.05);
        boulder.position.y = 0.52;
        boulder.castShadow = true;
        boulder.receiveShadow = true;
        group.add(boulder);

        // Ore veins / crystals protruding from rock
        if (typeId === 'copper') {
            const copperMat = new THREE.MeshStandardMaterial({ color: 0xe07a48, metalness: 0.65, roughness: 0.35 });
            const spots = [[0.3, 0.7, 0.3], [-0.35, 0.55, 0.25], [0.1, 0.8, -0.3], [-0.2, 0.4, -0.35]];
            spots.forEach(([x, y, z]) => {
                const ore = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), copperMat);
                ore.position.set(x, y, z);
                ore.rotation.set(0.4, 0.6, 0.2);
                group.add(ore);
            });
        } else if (typeId === 'iron') {
            const ironMat = new THREE.MeshStandardMaterial({ color: 0xcfd8dc, metalness: 0.85, roughness: 0.25 });
            const spots = [[0.32, 0.6, 0.2], [-0.25, 0.7, 0.25], [0.15, 0.5, -0.35], [-0.3, 0.45, -0.2]];
            spots.forEach(([x, y, z]) => {
                const ore = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), ironMat);
                ore.position.set(x, y, z);
                ore.rotation.set(0.2, 0.5, 0.7);
                group.add(ore);
            });
        } else if (typeId === 'gold') {
            const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd54f, metalness: 0.85, roughness: 0.2 });
            const spots = [[0.3, 0.65, 0.2], [-0.28, 0.72, 0.2], [0.05, 0.82, -0.2], [-0.25, 0.45, -0.3]];
            spots.forEach(([x, y, z]) => {
                const ore = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), goldMat);
                ore.position.set(x, y, z);
                ore.castShadow = true;
                group.add(ore);
            });
        } else if (typeId === 'diamond') {
            const diaMat = new THREE.MeshStandardMaterial({ 
                color: 0x4fc3f7, 
                emissive: 0x0088cc, 
                emissiveIntensity: 0.4, 
                metalness: 0.2, 
                roughness: 0.1 
            });
            const spikes = [[0.2, 0.8, 0.15], [-0.25, 0.75, 0.2], [0.0, 0.9, -0.2], [-0.2, 0.55, -0.25]];
            spikes.forEach(([x, y, z]) => {
                const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.45, 5), diaMat);
                crystal.position.set(x, y, z);
                crystal.rotation.set(x * 2, y, z * 2);
                group.add(crystal);
            });
        }

        return group;
    },

    // -------------------------------------------------------------
    // 13. Quarry & Cavern Mine Entrance
    // -------------------------------------------------------------
    createMineEntrance() {
        const group = new THREE.Group();

        // Rocky cliff backdrop
        const cliffGeom = new THREE.BoxGeometry(7.5, 4.2, 2.5);
        const cliff = new THREE.Mesh(cliffGeom, this.materials.dirtCliff);
        cliff.position.set(0, 2.1, 0);
        cliff.castShadow = true;
        cliff.receiveShadow = true;
        group.add(cliff);

        // Dark Cave mouth hole
        const caveGeom = new THREE.BoxGeometry(2.6, 2.8, 1.2);
        const caveMat = new THREE.MeshBasicMaterial({ color: 0x0a0d14 });
        const cave = new THREE.Mesh(caveGeom, caveMat);
        cave.position.set(0, 1.4, 0.8);
        group.add(cave);

        // Timber Entrance Arch Beams
        const beamGeom = new THREE.BoxGeometry(0.35, 3.2, 0.35);
        const b1 = new THREE.Mesh(beamGeom, this.materials.woodDark);
        b1.position.set(-1.4, 1.6, 1.4);
        b1.castShadow = true;
        const b2 = b1.clone();
        b2.position.set(1.4, 1.6, 1.4);

        const headerGeom = new THREE.BoxGeometry(3.4, 0.38, 0.4);
        const header = new THREE.Mesh(headerGeom, this.materials.woodDark);
        header.position.set(0, 3.1, 1.4);
        header.castShadow = true;
        group.add(b1, b2, header);

        // Mine Signboard
        const signGeom = new THREE.BoxGeometry(1.6, 0.45, 0.08);
        const sign = new THREE.Mesh(signGeom, this.materials.woodPlank);
        sign.position.set(0, 3.5, 1.45);
        group.add(sign);

        // Wooden Cart on Rails
        const cart = new THREE.Group();
        const cartBox = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 0.8), this.materials.woodPlank);
        cartBox.position.set(0, 0.45, 0);
        cartBox.castShadow = true;
        cart.add(cartBox);

        // Wheels
        const wheelGeom = new THREE.CylinderGeometry(0.18, 0.18, 0.1, 8);
        const wheelMat = this.materials.metalTool;
        const w1 = new THREE.Mesh(wheelGeom, wheelMat);
        w1.rotation.z = Math.PI / 2;
        w1.position.set(-0.6, 0.18, 0.35);
        const w2 = w1.clone(); w2.position.set(0.6, 0.18, 0.35);
        const w3 = w1.clone(); w3.position.set(-0.6, 0.18, -0.35);
        const w4 = w1.clone(); w4.position.set(0.6, 0.18, -0.35);
        cart.add(w1, w2, w3, w4);

        // Sparkling ore inside cart
        const oreGold = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), new THREE.MeshStandardMaterial({ color: 0xffca28, metalness: 0.8 }));
        oreGold.position.set(0.2, 0.8, 0.1);
        const oreIron = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.25), this.materials.metalTool);
        oreIron.position.set(-0.2, 0.8, -0.1);
        cart.add(oreGold, oreIron);

        cart.position.set(2.4, 0, 2.2);
        cart.rotation.y = -0.35;
        group.add(cart);

        // Rails
        for (let i = 0; i < 4; i++) {
            const tie = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.18), this.materials.woodDark);
            tie.position.set(0, 0.03, 1.4 + i * 0.7);
            group.add(tie);
        }

        // Hanging lantern
        const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffd54f }));
        lantern.position.set(-1.4, 2.8, 1.6);
        group.add(lantern);

        return group;
    },

    // -------------------------------------------------------------
    // 14. Buildings: Chicken Coop, Cow Barn, Silo & House Upgrades
    // -------------------------------------------------------------
    createChickenCoop() {
        const group = new THREE.Group();

        // Stilts
        const stiltGeom = new THREE.CylinderGeometry(0.08, 0.08, 0.8, 6);
        const s1 = new THREE.Mesh(stiltGeom, this.materials.woodDark);
        s1.position.set(-1.0, 0.4, -0.8);
        const s2 = s1.clone(); s2.position.set(1.0, 0.4, -0.8);
        const s3 = s1.clone(); s3.position.set(-1.0, 0.4, 0.8);
        const s4 = s1.clone(); s4.position.set(1.0, 0.4, 0.8);
        group.add(s1, s2, s3, s4);

        // Main Coop Box
        const boxGeom = new THREE.BoxGeometry(2.4, 1.6, 2.0);
        const box = new THREE.Mesh(boxGeom, this.materials.woodPlank);
        box.position.y = 1.6;
        box.castShadow = true;
        group.add(box);

        // Roof
        const roofGeom = new THREE.ConeGeometry(2.2, 1.1, 4);
        const roof = new THREE.Mesh(roofGeom, this.materials.woodRoof);
        roof.position.y = 2.8;
        roof.rotation.y = Math.PI / 4;
        roof.scale.set(1.2, 1.0, 1.1);
        roof.castShadow = true;
        group.add(roof);

        // Chicken Ramp
        const rampGeom = new THREE.BoxGeometry(0.6, 0.08, 1.4);
        const ramp = new THREE.Mesh(rampGeom, this.materials.woodDark);
        ramp.position.set(0, 0.5, 1.5);
        ramp.rotation.x = 0.55;
        group.add(ramp);

        // 3 Cute Chickens walking/pecking around
        const chickens = [];
        const chSpots = [[0.8, 0, 1.6], [-0.8, 0, 1.4], [0, 0, 2.2]];
        chSpots.forEach(([cx, cy, cz], i) => {
            const ch = new THREE.Group();
            // White body
            const chBody = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }));
            chBody.position.y = 0.25;
            chBody.castShadow = true;
            ch.add(chBody);

            // Red Comb
            const comb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.14), new THREE.MeshLambertMaterial({ color: 0xe53935 }));
            comb.position.set(0, 0.48, 0.08);
            ch.add(comb);

            // Yellow Beak
            const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 4), new THREE.MeshLambertMaterial({ color: 0xfbc02d }));
            beak.rotation.x = Math.PI / 2;
            beak.position.set(0, 0.32, 0.28);
            ch.add(beak);

            ch.position.set(cx, 0, cz);
            ch.rotation.y = Math.random() * Math.PI * 2;
            group.add(ch);
            chickens.push(ch);
        });

        return { group, chickens };
    },

    createCowBarn() {
        const group = new THREE.Group();

        // Shelter Shed (Open Front)
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.2, 0.2), this.materials.woodPlank);
        backWall.position.set(0, 1.1, -1.8);
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.2, 3.6), this.materials.woodPlank);
        leftWall.position.set(-1.8, 1.1, 0);
        const rightWall = leftWall.clone();
        rightWall.position.set(1.8, 1.1, 0);

        // Pillars
        const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.2, 0.25), this.materials.woodDark);
        p1.position.set(-1.7, 1.1, 1.7);
        const p2 = p1.clone(); p2.position.set(1.7, 1.1, 1.7);

        // Shed Roof
        const roofGeom = new THREE.BoxGeometry(4.2, 0.18, 4.2);
        const roof = new THREE.Mesh(roofGeom, this.materials.woodRoof);
        roof.position.set(0, 2.4, 0);
        roof.rotation.x = 0.12;
        roof.castShadow = true;

        group.add(backWall, leftWall, rightWall, p1, p2, roof);

        // Feeding Trough with Hay
        const trough = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.45, 0.7), this.materials.woodDark);
        trough.position.set(0, 0.25, -1.2);
        const hay = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.3, 0.5), new THREE.MeshLambertMaterial({ color: 0xfbc02d }));
        hay.position.set(0, 0.35, -1.2);
        group.add(trough, hay);

        // Cute Dairy Cow "Mimosa"
        const cow = new THREE.Group();
        // Body (White with black patches)
        const cowBody = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 1.6), new THREE.MeshLambertMaterial({ color: 0xf5f5f5 }));
        cowBody.position.y = 1.0;
        cowBody.castShadow = true;
        cow.add(cowBody);

        // Black spot on side
        const spot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.45, 0.5), new THREE.MeshLambertMaterial({ color: 0x212121 }));
        spot.position.set(0.56, 1.05, 0.1);
        cow.add(spot);

        // Head
        const cowHead = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.65), new THREE.MeshLambertMaterial({ color: 0xf5f5f5 }));
        cowHead.position.set(0, 1.35, 1.0);
        cowHead.castShadow = true;
        cow.add(cowHead);

        // Pink Snout
        const snout = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 0.28), new THREE.MeshLambertMaterial({ color: 0xf8bbd0 }));
        snout.position.set(0, 1.2, 1.35);
        cow.add(snout);

        // Horns
        const hornGeom = new THREE.ConeGeometry(0.06, 0.2, 4);
        const hornMat = new THREE.MeshLambertMaterial({ color: 0xfff9c4 });
        const h1 = new THREE.Mesh(hornGeom, hornMat);
        h1.position.set(-0.25, 1.7, 0.95);
        h1.rotation.z = -0.3;
        const h2 = new THREE.Mesh(hornGeom, hornMat);
        h2.position.set(0.25, 1.7, 0.95);
        h2.rotation.z = 0.3;
        cow.add(h1, h2);

        // 4 Legs
        const legGeom = new THREE.CylinderGeometry(0.09, 0.08, 0.65, 6);
        const legMat = new THREE.MeshLambertMaterial({ color: 0x212121 });
        const lOffsets = [[-0.35, 0.32, 0.55], [0.35, 0.32, 0.55], [-0.35, 0.32, -0.55], [0.35, 0.32, -0.55]];
        lOffsets.forEach(([lx, ly, lz]) => {
            const leg = new THREE.Mesh(legGeom, legMat);
            leg.position.set(lx, ly, lz);
            leg.castShadow = true;
            cow.add(leg);
        });

        cow.position.set(0, 0, 0.4);
        group.add(cow);

        return { group, cow };
    },

    createSilo() {
        const group = new THREE.Group();
        // Tall Cylinder Tower
        const towerGeom = new THREE.CylinderGeometry(1.2, 1.25, 4.2, 12);
        const towerMat = new THREE.MeshStandardMaterial({ color: 0xb0bec5, metalness: 0.5, roughness: 0.4 });
        const tower = new THREE.Mesh(towerGeom, towerMat);
        tower.position.y = 2.1;
        tower.castShadow = true;
        group.add(tower);

        // Dome Roof
        const domeGeom = new THREE.SphereGeometry(1.22, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2);
        const dome = new THREE.Mesh(domeGeom, this.materials.woodRoof);
        dome.position.y = 4.2;
        dome.castShadow = true;
        group.add(dome);

        // Stone Base Ring
        const ringGeom = new THREE.CylinderGeometry(1.35, 1.4, 0.5, 12);
        const ring = new THREE.Mesh(ringGeom, this.materials.chimneyStone);
        ring.position.y = 0.25;
        group.add(ring);

        // Exterior Ladder
        for (let i = 0; i < 9; i++) {
            const rung = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.04), this.materials.metalTool);
            rung.position.set(0, 0.6 + i * 0.4, 1.26);
            group.add(rung);
        }

        return group;
    },

    createScarecrow() {
        const group = new THREE.Group();
        // Post
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 6), this.materials.woodDark);
        post.position.y = 1.1;
        post.castShadow = true;
        group.add(post);

        // Crossbar
        const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 6), this.materials.woodDark);
        cross.rotation.z = Math.PI / 2;
        cross.position.y = 1.5;
        group.add(cross);

        // Burlap Coat
        const coat = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.8, 6), new THREE.MeshLambertMaterial({ color: 0x8d6e63 }));
        coat.position.y = 1.2;
        group.add(coat);

        // Pumpkin Head
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 7, 7), new THREE.MeshLambertMaterial({ color: 0xef6c00 }));
        head.position.y = 1.82;
        head.castShadow = true;
        group.add(head);

        // Straw Hat
        const hat = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.3, 8), this.materials.farmerHat);
        hat.position.y = 2.05;
        group.add(hat);

        return group;
    },

    createLampPost() {
        const group = new THREE.Group();
        // Post
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.6, 6), this.materials.woodDark);
        post.position.y = 1.3;
        post.castShadow = true;
        group.add(post);

        // Arm
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.08), this.materials.woodDark);
        arm.position.set(0.25, 2.45, 0);
        group.add(arm);

        // Glowing Lantern
        const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffe082 }));
        lantern.position.set(0.48, 2.25, 0);
        group.add(lantern);

        // Light source
        const light = new THREE.PointLight(0xffb74d, 1.2, 8, 2);
        light.position.set(0.48, 2.25, 0);
        group.add(light);

        return { group, light };
    },

    createWoodBench() {
        const group = new THREE.Group();
        // Legs
        const legMat = this.materials.woodDark;
        const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 0.5), legMat);
        l1.position.set(-0.7, 0.22, 0);
        const l2 = l1.clone();
        l2.position.set(0.7, 0.22, 0);
        group.add(l1, l2);

        // Seat Slats
        for (let i = 0; i < 3; i++) {
            const slat = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.14), this.materials.woodPlank);
            slat.position.set(0, 0.45, -0.15 + i * 0.15);
            slat.castShadow = true;
            group.add(slat);
        }

        // Backrest
        const back = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.35, 0.06), this.materials.woodPlank);
        back.position.set(0, 0.75, -0.2);
        back.rotation.x = -0.15;
        back.castShadow = true;
        group.add(back);

        return group;
    },

    // -------------------------------------------------------------
    // 15. House Tiers (Starter -> Chalet -> Manor)
    // -------------------------------------------------------------
    createCottageTier(tier = 1) {
        if (tier === 1) {
            return this.createCottage();
        }

        const house = new THREE.Group();

        if (tier === 2) {
            // Tier 2: Expanded Chalet with Porch and Overhang
            const bodyGeom = new THREE.BoxGeometry(4.8, 2.8, 4.0);
            const body = new THREE.Mesh(bodyGeom, this.materials.houseWall);
            body.position.y = 1.4;
            body.castShadow = true;
            body.receiveShadow = true;
            house.add(body);

            // Gabled Wooden Roof
            const roofGeom = new THREE.ConeGeometry(4.2, 2.2, 4);
            const roof = new THREE.Mesh(roofGeom, this.materials.woodRoof);
            roof.position.y = 3.8;
            roof.rotation.y = Math.PI / 4;
            roof.scale.set(1.3, 1.0, 1.25);
            roof.castShadow = true;
            house.add(roof);

            // Front Covered Porch
            const porchFloor = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.15, 1.6), this.materials.woodPlank);
            porchFloor.position.set(0, 0.1, 2.6);
            house.add(porchFloor);

            // Porch Columns
            const colGeom = new THREE.CylinderGeometry(0.1, 0.1, 2.2, 6);
            const c1 = new THREE.Mesh(colGeom, this.materials.woodDark);
            c1.position.set(-1.6, 1.1, 3.2);
            const c2 = c1.clone(); c2.position.set(1.6, 1.1, 3.2);
            house.add(c1, c2);

            // Porch Awning Roof
            const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 1.8), this.materials.woodRoof);
            porchRoof.position.set(0, 2.3, 2.5);
            porchRoof.rotation.x = 0.2;
            house.add(porchRoof);

            // Windows & Door
            const door = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.8, 0.1), this.materials.woodDark);
            door.position.set(0, 0.9, 2.05);
            house.add(door);

            const win1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.08), this.materials.windowGlow);
            win1.position.set(-1.4, 1.6, 2.05);
            const win2 = win1.clone(); win2.position.set(1.4, 1.6, 2.05);
            house.add(win1, win2);

            // Stone Chimney with Warm smoke position
            const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.8, 0.8), this.materials.chimneyStone);
            chimney.position.set(1.6, 4.0, -0.6);
            chimney.castShadow = true;
            house.add(chimney);

            return house;
        }

        // Tier 3: Grand 2-Story Farm Manor
        const baseFloor = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.6, 4.6), this.materials.chimneyStone);
        baseFloor.position.y = 1.3;
        baseFloor.castShadow = true;
        house.add(baseFloor);

        const upperFloor = new THREE.Mesh(new THREE.BoxGeometry(5.4, 2.2, 4.4), this.materials.houseWall);
        upperFloor.position.y = 3.7;
        upperFloor.castShadow = true;
        house.add(upperFloor);

        // Mansard Double Roof
        const roofGeom = new THREE.ConeGeometry(4.8, 2.4, 4);
        const roof = new THREE.Mesh(roofGeom, this.materials.woodRoof);
        roof.position.y = 5.8;
        roof.rotation.y = Math.PI / 4;
        roof.scale.set(1.35, 1.0, 1.25);
        roof.castShadow = true;
        house.add(roof);

        // Balcony on Upper Floor
        const balcony = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.15, 1.2), this.materials.woodPlank);
        balcony.position.set(0, 2.6, 2.8);
        house.add(balcony);

        // Balcony Railing
        const rail = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.6, 0.06), this.materials.woodDark);
        rail.position.set(0, 3.0, 3.4);
        house.add(rail);

        // Front Grand Arched Doorway
        const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.0, 0.12), this.materials.woodDark);
        door.position.set(0, 1.0, 2.35);
        house.add(door);

        // 4 Glowing Windows
        const winMat = this.materials.windowGlow;
        const w1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.08), winMat);
        w1.position.set(-1.8, 1.4, 2.35);
        const w2 = w1.clone(); w2.position.set(1.8, 1.4, 2.35);
        const w3 = w1.clone(); w3.position.set(-1.5, 3.8, 2.25);
        const w4 = w1.clone(); w4.position.set(1.5, 3.8, 2.25);
        house.add(w1, w2, w3, w4);

        // Twin Chimneys
        const chim1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 3.2, 0.7), this.materials.chimneyStone);
        chim1.position.set(-1.8, 5.8, -0.6);
        const chim2 = chim1.clone();
        chim2.position.set(1.8, 5.8, -0.6);
        house.add(chim1, chim2);

        return house;
    },

    // -------------------------------------------------------------
    // 16. House Interior Room (scales with house tier)
    // -------------------------------------------------------------
    createHouseInterior(tier = 1) {
        const group = new THREE.Group();
        const halfW = tier === 3 ? 6.0 : (tier === 2 ? 5.0 : 4.0);
        const halfD = tier === 3 ? 5.0 : (tier === 2 ? 4.2 : 3.5);
        const wallH = tier === 3 ? 4.2 : 3.6;

        // Warm hardwood floor base
        const floorColor = tier === 3 ? 0xb07d4f : (tier === 2 ? 0xa47148 : 0x9c6644);
        const floorMat = new THREE.MeshLambertMaterial({ color: floorColor });
        const floor = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 0.3, halfD * 2), floorMat);
        floor.position.y = -0.15;
        floor.receiveShadow = true;
        group.add(floor);

        // Decorative plank lines
        const plankMat = new THREE.MeshLambertMaterial({ color: 0x7f5539 });
        for (let z = -halfD + 0.7; z < halfD; z += 0.7) {
            const line = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 - 0.1, 0.01, 0.04), plankMat);
            line.position.set(0, 0.005, z);
            line.receiveShadow = true;
            group.add(line);
        }

        // Cream interior walls (Back -Z, Left -X, Right +X — open front +Z cutaway)
        const wallColor = tier === 3 ? 0xfff8e7 : (tier === 2 ? 0xfdf3dc : 0xfaf0ca);
        const wallMat = new THREE.MeshLambertMaterial({ color: wallColor });
        const trimMat = this.materials.woodDark;

        // Back wall (-Z)
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 0.3, wallH, 0.25), wallMat);
        backWall.position.set(0, wallH / 2, -halfD - 0.12);
        backWall.receiveShadow = true;
        group.add(backWall);

        // Left wall (-X)
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, wallH, halfD * 2 + 0.25), wallMat);
        leftWall.position.set(-halfW - 0.12, wallH / 2, 0);
        leftWall.receiveShadow = true;
        group.add(leftWall);

        // Right wall (+X)
        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, wallH, halfD * 2 + 0.25), wallMat);
        rightWall.position.set(halfW + 0.12, wallH / 2, 0);
        rightWall.receiveShadow = true;
        group.add(rightWall);

        // Baseboards & top timber beams
        const baseBack = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 0.22, 0.06), trimMat);
        baseBack.position.set(0, 0.11, -halfD + 0.02);
        const topBack = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 0.3, 0.18, 0.3), trimMat);
        topBack.position.set(0, wallH - 0.05, -halfD - 0.1);
        group.add(baseBack, topBack);

        const baseLeft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, halfD * 2), trimMat);
        baseLeft.position.set(-halfW + 0.02, 0.11, 0);
        const baseRight = baseLeft.clone();
        baseRight.position.x = halfW - 0.02;
        group.add(baseLeft, baseRight);

        // Back Windows
        const windows = [];
        const winOffsets = tier === 1 ? [0] : [-halfW * 0.48, halfW * 0.48];
        winOffsets.forEach(wx => {
            const winGroup = new THREE.Group();
            const frame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 0.08), trimMat);
            const glassMat = new THREE.MeshBasicMaterial({ color: 0xb3e5fc });
            const glass = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.1), glassMat);
            const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.1, 0.12), trimMat);
            const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.12), trimMat);
            const sill = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.1, 0.22), this.materials.woodPlank);
            sill.position.y = -0.66;
            winGroup.add(frame, glass, crossV, crossH, sill);
            winGroup.position.set(wx, 2.0, -halfD + 0.03);
            group.add(winGroup);
            windows.push(glassMat);
        });

        // Front Exit Doormat (cutaway doorway threshold)
        const doormat = new THREE.Group();
        const matBase = new THREE.Mesh(
            new THREE.BoxGeometry(1.8, 0.04, 0.95),
            new THREE.MeshLambertMaterial({ color: 0xc0392b })
        );
        matBase.position.y = 0.02;
        matBase.receiveShadow = true;
        const matTrim = new THREE.Mesh(
            new THREE.BoxGeometry(1.5, 0.045, 0.7),
            new THREE.MeshLambertMaterial({ color: 0xe67e22 })
        );
        matTrim.position.y = 0.024;
        // Threshold wood step
        const step = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.06, 0.22), trimMat);
        step.position.set(0, 0.03, 0.56);
        doormat.add(matBase, matTrim, step);
        doormat.position.set(0, 0, halfD - 0.52);
        doormat.userData.isExitMat = true;
        group.add(doormat);

        return { group, doormat, windows, halfW, halfD };
    },

    // -------------------------------------------------------------
    // 17. Indoor Furniture 3D Models
    // -------------------------------------------------------------
    createFurnitureMesh(id) {
        const g = new THREE.Group();

        switch (id) {
            case 'bed': {
                const frame = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.35, 2.0), this.materials.woodDark);
                frame.position.y = 0.22;
                const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 0.14), this.materials.woodDark);
                headboard.position.set(0, 0.55, -0.95);
                const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.22, 1.85), new THREE.MeshLambertMaterial({ color: 0xfff8e1 }));
                mattress.position.set(0, 0.46, 0.02);
                const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.24, 1.25), new THREE.MeshLambertMaterial({ color: 0xe53935 }));
                blanket.position.set(0, 0.47, 0.32);
                const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.15, 0.42), new THREE.MeshLambertMaterial({ color: 0xffffff }));
                pillow.position.set(0, 0.62, -0.62);
                g.add(frame, headboard, mattress, blanket, pillow);
                break;
            }
            case 'rug': {
                const base = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.03, 24), new THREE.MeshLambertMaterial({ color: 0xd84315 }));
                base.scale.set(1.2, 1, 0.85);
                base.position.y = 0.015;
                const inner = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.035, 24), new THREE.MeshLambertMaterial({ color: 0xffb300 }));
                inner.scale.set(1.2, 1, 0.85);
                inner.position.y = 0.018;
                const center = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.04, 24), new THREE.MeshLambertMaterial({ color: 0xfff8e1 }));
                center.scale.set(1.2, 1, 0.85);
                center.position.y = 0.02;
                g.add(base, inner, center);
                break;
            }
            case 'wood_chair': {
                const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.62), this.materials.woodPlank);
                seat.position.y = 0.46;
                const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.52), new THREE.MeshLambertMaterial({ color: 0x8bc34a }));
                cushion.position.y = 0.52;
                const back = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.55, 0.09), this.materials.woodDark);
                back.position.set(0, 0.78, -0.26);
                [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]].forEach(([lx, lz]) => {
                    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.08), this.materials.woodDark);
                    leg.position.set(lx, 0.23, lz);
                    g.add(leg);
                });
                g.add(seat, cushion, back);
                break;
            }
            case 'wood_table': {
                const top = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 1.05), this.materials.woodPlank);
                top.position.y = 0.74;
                [[-0.62, -0.4], [0.62, -0.4], [-0.62, 0.4], [0.62, 0.4]].forEach(([lx, lz]) => {
                    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.72, 0.1), this.materials.woodDark);
                    leg.position.set(lx, 0.36, lz);
                    g.add(leg);
                });
                // Centerpiece mug & plate
                const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.03, 12), new THREE.MeshLambertMaterial({ color: 0xffffff }));
                plate.position.set(-0.2, 0.81, 0);
                const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.14, 10), new THREE.MeshLambertMaterial({ color: 0x42a5f5 }));
                mug.position.set(0.25, 0.87, 0.1);
                g.add(top, plate, mug);
                break;
            }
            case 'sofa': {
                const couchMat = new THREE.MeshLambertMaterial({ color: 0x29b6f6 });
                const base = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.32, 0.88), couchMat);
                base.position.y = 0.26;
                const back = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.55, 0.24), couchMat);
                back.position.set(0, 0.62, -0.32);
                const armL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.45, 0.88), couchMat);
                armL.position.set(-0.78, 0.46, 0);
                const armR = armL.clone();
                armR.position.x = 0.78;
                const pilL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.25, 0.15), new THREE.MeshLambertMaterial({ color: 0xfff176 }));
                pilL.position.set(-0.45, 0.5, -0.1);
                pilL.rotation.z = 0.2;
                const pilR = pilL.clone();
                pilR.position.x = 0.45;
                pilR.rotation.z = -0.2;
                [[-0.75, -0.32], [0.75, -0.32], [-0.75, 0.32], [0.75, 0.32]].forEach(([lx, lz]) => {
                    const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.12, 6), this.materials.woodDark);
                    ft.position.set(lx, 0.06, lz);
                    g.add(ft);
                });
                g.add(base, back, armL, armR, pilL, pilR);
                break;
            }
            case 'bookshelf': {
                const frame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.9, 0.46), this.materials.woodDark);
                frame.position.y = 0.95;
                const inner = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.74, 0.42), this.materials.woodPlank);
                inner.position.set(0, 0.95, 0.04);
                g.add(frame, inner);
                const bookColors = [0xe53935, 0x1e88e5, 0x43a047, 0xfb8c00, 0x8e24aa, 0xfdd835];
                [0.45, 1.0, 1.52].forEach((sy, row) => {
                    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.46), this.materials.woodDark);
                    shelf.position.set(0, sy - 0.16, 0.02);
                    g.add(shelf);
                    for (let b = 0; b < 5; b++) {
                        const bk = new THREE.Mesh(
                            new THREE.BoxGeometry(0.14, 0.28 + ((b + row) % 2) * 0.06, 0.3),
                            new THREE.MeshLambertMaterial({ color: bookColors[(b + row * 2) % bookColors.length] })
                        );
                        bk.position.set(-0.4 + b * 0.2, sy, 0.08);
                        g.add(bk);
                    }
                });
                break;
            }
            case 'chest': {
                const box = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 0.65), this.materials.woodPlank);
                box.position.y = 0.26;
                const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 10, 1, false, 0, Math.PI), this.materials.woodDark);
                lid.rotation.z = Math.PI / 2;
                lid.rotation.y = Math.PI / 2;
                lid.position.y = 0.52;
                const bandL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.54, 0.68), this.materials.metalTool);
                bandL.position.set(-0.3, 0.27, 0);
                const bandR = bandL.clone();
                bandR.position.x = 0.3;
                const lock = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.08), new THREE.MeshStandardMaterial({ color: 0xffd54f, metalness: 0.7, roughness: 0.3 }));
                lock.position.set(0, 0.48, 0.34);
                g.add(box, lid, bandL, bandR, lock);
                break;
            }
            case 'workbench': {
                const top = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.8), this.materials.woodPlank);
                top.position.y = 0.78;
                [[-0.58, -0.3], [0.58, -0.3], [-0.58, 0.3], [0.58, 0.3]].forEach(([lx, lz]) => {
                    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.76, 0.12), this.materials.woodDark);
                    leg.position.set(lx, 0.38, lz);
                    g.add(leg);
                });
                const lower = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.65), this.materials.woodDark);
                lower.position.y = 0.25;
                // Little anvil + plank
                const anvil = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.18), new THREE.MeshStandardMaterial({ color: 0x455a64, metalness: 0.6, roughness: 0.4 }));
                anvil.position.set(-0.35, 0.94, 0);
                const plank = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.22), new THREE.MeshLambertMaterial({ color: 0xd7ccc8 }));
                plank.position.set(0.28, 0.88, 0.05);
                plank.rotation.y = 0.2;
                g.add(top, lower, anvil, plank);
                break;
            }
            case 'potted_plant': {
                const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.42, 10), new THREE.MeshLambertMaterial({ color: 0xd84315 }));
                pot.position.y = 0.21;
                const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.05, 10), this.materials.soilWet);
                soil.position.y = 0.41;
                g.add(pot, soil);
                for (let i = 0; i < 6; i++) {
                    const a = (i / 6) * Math.PI * 2;
                    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.46, 5), i % 2 === 0 ? this.materials.treeFoliage : this.materials.treeFoliageLight);
                    leaf.position.set(Math.cos(a) * 0.14, 0.62, Math.sin(a) * 0.14);
                    leaf.rotation.z = -Math.cos(a) * 0.55;
                    leaf.rotation.x = Math.sin(a) * 0.55;
                    g.add(leaf);
                }
                break;
            }
            case 'floor_lamp': {
                const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.08, 12), this.materials.woodDark);
                base.position.y = 0.04;
                const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.55, 8), this.materials.woodDark);
                pole.position.y = 0.82;
                const shadeMat = new THREE.MeshBasicMaterial({ color: 0xffe082 });
                const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 0.38, 12), shadeMat);
                shade.position.y = 1.68;
                const lampLight = new THREE.PointLight(0xffd54f, 0.9, 7, 2);
                lampLight.position.set(0, 1.55, 0);
                g.add(base, pole, shade, lampLight);
                g.userData.lampLight = lampLight;
                g.userData.shadeMat = shadeMat;
                break;
            }
            case 'fireplace': {
                const hearth = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 0.88), this.materials.chimneyStone);
                hearth.position.y = 0.08;
                const body = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.35, 0.72), this.materials.chimneyStone);
                body.position.set(0, 0.82, -0.04);
                const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.6, 0.55), this.materials.chimneyStone);
                chimney.position.set(0, 2.25, -0.1);
                const mantel = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.12, 0.82), this.materials.woodDark);
                mantel.position.set(0, 1.5, -0.02);
                const firebox = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.65, 0.4), new THREE.MeshLambertMaterial({ color: 0x212121 }));
                firebox.position.set(0, 0.5, 0.18);
                // Logs & Animated Flame
                const log = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.6, 6), this.materials.woodDark);
                log.rotation.z = Math.PI / 2;
                log.position.set(0, 0.25, 0.28);
                const flame = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 6), new THREE.MeshBasicMaterial({ color: 0xff6d00 }));
                flame.position.set(0, 0.45, 0.28);
                const fireLight = new THREE.PointLight(0xff9800, 1.2, 8, 2);
                fireLight.position.set(0, 0.6, 0.6);
                g.add(hearth, body, chimney, mantel, firebox, log, flame, fireLight);
                g.userData.flame = flame;
                g.userData.fireLight = fireLight;
                break;
            }
            case 'kitchen_stove': {
                const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.88, 0.76), new THREE.MeshLambertMaterial({ color: 0xfff8e1 }));
                body.position.y = 0.44;
                const top = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.8), new THREE.MeshStandardMaterial({ color: 0x37474f, metalness: 0.4, roughness: 0.5 }));
                top.position.y = 0.9;
                const ovenDoor = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.44, 0.06), new THREE.MeshLambertMaterial({ color: 0x455a64 }));
                ovenDoor.position.set(0, 0.36, 0.39);
                const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.5, 8), new THREE.MeshStandardMaterial({ color: 0x37474f, metalness: 0.5 }));
                pipe.position.set(-0.38, 1.65, -0.2);
                // Copper pot on stove
                const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.22, 12), new THREE.MeshStandardMaterial({ color: 0xd87d4a, metalness: 0.6, roughness: 0.3 }));
                pot.position.set(0.22, 1.05, 0.05);
                g.add(body, top, ovenDoor, pipe, pot);
                break;
            }
            case 'tv_radio': {
                const cab = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.75, 0.54), this.materials.woodDark);
                cab.position.y = 0.38;
                const trim = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.28, 0.04), new THREE.MeshBasicMaterial({ color: 0xffe082 }));
                trim.position.set(0, 0.48, 0.27);
                const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 14), new THREE.MeshLambertMaterial({ color: 0x212121 }));
                plate.position.set(-0.06, 0.77, 0);
                const horn = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.36, 10), new THREE.MeshStandardMaterial({ color: 0xffd54f, metalness: 0.7, roughness: 0.3 }));
                horn.position.set(0.18, 1.02, 0.05);
                horn.rotation.x = Math.PI / 3;
                horn.rotation.z = -0.35;
                g.add(cab, trim, plate, horn);
                break;
            }
            case 'painting': {
                // Wooden artist easel
                const legL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.45, 0.07), this.materials.woodDark);
                legL.position.set(-0.28, 0.7, 0.12); legL.rotation.z = -0.15; legL.rotation.x = -0.12;
                const legR = legL.clone(); legR.position.x = 0.28; legR.rotation.z = 0.15;
                const legB = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.4, 0.07), this.materials.woodDark);
                legB.position.set(0, 0.68, -0.25); legB.rotation.x = 0.25;
                const frame = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.68, 0.06), this.materials.woodPlank);
                frame.position.set(0, 1.05, 0.05); frame.rotation.x = -0.12;
                const sky = new THREE.Mesh(new THREE.BoxGeometry(0.73, 0.56, 0.07), new THREE.MeshLambertMaterial({ color: 0x81d4fa }));
                sky.position.set(0, 1.05, 0.055); sky.rotation.x = -0.12;
                const hill = new THREE.Mesh(new THREE.BoxGeometry(0.73, 0.24, 0.075), new THREE.MeshLambertMaterial({ color: 0x66bb6a }));
                hill.position.set(0, 0.89, 0.075); hill.rotation.x = -0.12;
                const sun = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffeb3b }));
                sun.position.set(0.18, 1.18, 0.07);
                g.add(legL, legR, legB, frame, sky, hill, sun);
                break;
            }
            case 'gold_trophy': {
                const ped = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.7, 0.54), this.materials.chimneyStone);
                ped.position.y = 0.35;
                const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd54f, metalness: 0.8, roughness: 0.2 });
                const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.12, 12), goldMat);
                base.position.y = 0.76;
                const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.1, 0.36, 12), goldMat);
                cup.position.y = 1.0;
                const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), new THREE.MeshStandardMaterial({ color: 0x4fc3f7, emissive: 0x0288d1, emissiveIntensity: 0.4 }));
                gem.position.y = 1.32;
                g.add(ped, base, cup, gem);
                g.userData.gem = gem;
                break;
            }
            default: {
                const box = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), this.materials.woodPlank);
                box.position.y = 0.4;
                g.add(box);
            }
        }

        g.traverse(o => {
            if (o.isMesh) {
                o.castShadow = (id !== 'rug');
                o.receiveShadow = true;
            }
        });
        return g;
    }
};

window.FarmModels = FarmModels;
