// Mystic Falls 3D World Builder
class MysticFallsWorld {
    constructor(scene) {
        this.scene = scene;
        this.colliders = []; // Bounding boxes for player collision
        this.interactiveObjects = []; // Blood bags, moonstone, clock tower bell
        this.streetLights = [];
        this.materials = {};
        this.initMaterials();
    }

    initMaterials() {
        this.materials.cobblestone = new THREE.MeshStandardMaterial({
            map: TVDTextures.createCobblestones(),
            roughness: 0.8,
            metalness: 0.1
        });

        this.materials.brick = new THREE.MeshStandardMaterial({
            map: TVDTextures.createBricks(),
            roughness: 0.9,
            metalness: 0.05
        });

        this.materials.wood = new THREE.MeshStandardMaterial({
            map: TVDTextures.createWoodPlanks(),
            roughness: 0.85,
            metalness: 0.05
        });

        this.materials.clockFace = new THREE.MeshStandardMaterial({
            map: TVDTextures.createClockFace(),
            roughness: 0.4,
            emissive: new THREE.Color(0xd4af37),
            emissiveIntensity: 0.15
        });

        this.materials.cryptStone = new THREE.MeshStandardMaterial({
            map: TVDTextures.createCryptStone(),
            roughness: 0.95,
            metalness: 0.0
        });

        this.materials.iron = new THREE.MeshStandardMaterial({
            color: 0x1a1a1f,
            roughness: 0.5,
            metalness: 0.8
        });

        this.materials.gold = new THREE.MeshStandardMaterial({
            color: 0xd4af37,
            roughness: 0.3,
            metalness: 0.9
        });

        this.materials.grass = new THREE.MeshStandardMaterial({
            color: 0x172418,
            roughness: 0.95,
            metalness: 0.0
        });

        this.materials.roof = new THREE.MeshStandardMaterial({
            color: 0x1f2428,
            roughness: 0.6,
            metalness: 0.2
        });
    }

    buildAll() {
        this.buildTerrain();
        this.buildSkyAndMoon();
        this.buildClockTower(0, 0);
        this.buildTownSquare();
        this.buildMysticGrill(35, 25);
        this.buildSalvatoreManor(-45, -55);
        this.buildCemetery(50, -45);
        this.buildPineForest();
        this.spawnInteractiveItems();
    }

    getFloorHeight(x, z, currentY) {
        // Clock Tower Belfry Platform (Top)
        if (Math.abs(x) <= 4.6 && Math.abs(z) <= 4.6 && currentY >= 33.5) {
            return 34.8;
        }

        // Clock Tower Mid Base
        if (Math.abs(x) <= 5.0 && Math.abs(z) <= 5.0 && currentY >= 5.5 && currentY <= 12.0) {
            return 6.0;
        }

        // Mystic Grill Porch
        if (x >= 26 && x <= 44 && z >= 34 && z <= 41 && currentY >= 0.3) {
            return 0.6;
        }

        // Town Square Fountain Rim
        if (Math.hypot(x, z - 18) <= 7.2 && currentY >= 0.8 && currentY <= 2.5) {
            return 1.2;
        }

        return 0; // Ground level
    }

    buildTerrain() {
        // Main Ground (Grass / Forest Floor)
        const groundGeo = new THREE.PlaneGeometry(350, 350, 32, 32);
        const ground = new THREE.Mesh(groundGeo, this.materials.grass);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);

        // Cobblestone Plaza (Town Square)
        const plazaGeo = new THREE.PlaneGeometry(90, 90);
        const plaza = new THREE.Mesh(plazaGeo, this.materials.cobblestone);
        plaza.rotation.x = -Math.PI / 2;
        plaza.position.y = 0.05;
        plaza.receiveShadow = true;
        this.scene.add(plaza);

        // Roads leading out
        const roadMat = this.materials.cobblestone;
        // North Road (To Salvatore Manor)
        const northRoad = new THREE.Mesh(new THREE.PlaneGeometry(12, 100), roadMat);
        northRoad.rotation.x = -Math.PI / 2;
        northRoad.position.set(-20, 0.06, -50);
        this.scene.add(northRoad);

        // East Road (To Cemetery)
        const eastRoad = new THREE.Mesh(new THREE.PlaneGeometry(80, 10), roadMat);
        eastRoad.rotation.x = -Math.PI / 2;
        eastRoad.position.set(40, 0.06, -25);
        this.scene.add(eastRoad);

        // South Road (Past Mystic Grill)
        const southRoad = new THREE.Mesh(new THREE.PlaneGeometry(14, 80), roadMat);
        southRoad.rotation.x = -Math.PI / 2;
        southRoad.position.set(30, 0.06, 40);
        this.scene.add(southRoad);
    }

    buildSkyAndMoon() {
        // Full Moon
        const moonGeo = new THREE.SphereGeometry(14, 32, 32);
        const moonMat = new THREE.MeshBasicMaterial({
            map: TVDTextures.createMoonTexture()
        });
        const moon = new THREE.Mesh(moonGeo, moonMat);
        moon.position.set(110, 140, -130);
        this.scene.add(moon);

        // Moon Glow Corona
        const glowGeo = new THREE.SphereGeometry(18, 16, 16);
        const glowMat = new THREE.MeshBasicMaterial({
            color: 0x93c5fd,
            transparent: true,
            opacity: 0.18,
            side: THREE.BackSide
        });
        const moonGlow = new THREE.Mesh(glowGeo, glowMat);
        moonGlow.position.copy(moon.position);
        this.scene.add(moonGlow);

        // Directional Moonlight
        const moonLight = new THREE.DirectionalLight(0xbfdbfe, 1.1);
        moonLight.position.set(110, 140, -130);
        moonLight.castShadow = true;
        moonLight.shadow.mapSize.width = 2048;
        moonLight.shadow.mapSize.height = 2048;
        moonLight.shadow.camera.near = 10;
        moonLight.shadow.camera.far = 320;
        moonLight.shadow.camera.left = -90;
        moonLight.shadow.camera.right = 90;
        moonLight.shadow.camera.top = 90;
        moonLight.shadow.camera.bottom = -90;
        moonLight.shadow.bias = -0.0008;
        this.scene.add(moonLight);

        // Ambient Dark Gothic Light
        const ambientLight = new THREE.AmbientLight(0x1e2238, 0.6);
        this.scene.add(ambientLight);
    }

    // ICONIC MYSTIC FALLS CLOCK TOWER
    buildClockTower(x, z) {
        const towerGroup = new THREE.Group();
        towerGroup.position.set(x, 0, z);

        // 1. Foundation Base (Stone)
        const baseGeo = new THREE.BoxGeometry(10, 6, 10);
        const base = new THREE.Mesh(baseGeo, this.materials.cryptStone);
        base.position.y = 3;
        base.castShadow = true;
        base.receiveShadow = true;
        towerGroup.add(base);
        this.addBoxCollider(x, 3, z, 10, 6, 10);

        // Arched entrance door cutout
        const doorGeo = new THREE.BoxGeometry(3.5, 4.5, 0.5);
        const door = new THREE.Mesh(doorGeo, this.materials.wood);
        door.position.set(0, 2.25, 5.1);
        towerGroup.add(door);

        // 2. Main Brick Shaft
        const shaftGeo = new THREE.BoxGeometry(8, 22, 8);
        const shaft = new THREE.Mesh(shaftGeo, this.materials.brick);
        shaft.position.y = 17;
        shaft.castShadow = true;
        shaft.receiveShadow = true;
        towerGroup.add(shaft);
        this.addBoxCollider(x, 17, z, 8, 22, 8);

        // Arched Narrow Windows on Shaft
        for (let i = 0; i < 4; i++) {
            const win = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4, 0.2), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
            const angle = (i * Math.PI) / 2;
            win.position.set(Math.sin(angle) * 4.05, 18, Math.cos(angle) * 4.05);
            win.rotation.y = angle;
            towerGroup.add(win);
        }

        // 3. Clock Chamber (Tier with clock faces)
        const clockBoxGeo = new THREE.BoxGeometry(8.6, 6, 8.6);
        const clockBox = new THREE.Mesh(clockBoxGeo, this.materials.brick);
        clockBox.position.y = 31;
        clockBox.castShadow = true;
        towerGroup.add(clockBox);

        // 4 Clock Faces
        const faceGeo = new THREE.PlaneGeometry(5, 5);
        for (let i = 0; i < 4; i++) {
            const face = new THREE.Mesh(faceGeo, this.materials.clockFace);
            const angle = (i * Math.PI) / 2;
            face.position.set(Math.sin(angle) * 4.35, 31, Math.cos(angle) * 4.35);
            face.rotation.y = angle;
            towerGroup.add(face);
        }

        // 4. Belfry (Bell Platform with open arches)
        const belfryFloor = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.8, 9.2), this.materials.cryptStone);
        belfryFloor.position.y = 34.4;
        towerGroup.add(belfryFloor);

        // 4 Corner Pillars
        for (let cx of [-3.8, 3.8]) {
            for (let cz of [-3.8, 3.8]) {
                const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 5, 1.2), this.materials.cryptStone);
                pillar.position.set(cx, 37, cz);
                towerGroup.add(pillar);
            }
        }

        // The Bronze Bell (Interactive Item!)
        const bellGeo = new THREE.CylinderGeometry(1.2, 2.2, 3, 16);
        const bell = new THREE.Mesh(bellGeo, this.materials.gold);
        bell.position.set(0, 37.5, 0);
        bell.castShadow = true;
        towerGroup.add(bell);

        // Register Bell as interactive objective
        this.interactiveObjects.push({
            type: 'bell',
            name: 'Clock Tower Bell',
            mesh: bell,
            position: new THREE.Vector3(x, 37.5, z),
            radius: 5,
            prompt: 'Pressione [E] para Tocar o Sino de Mystic Falls'
        });

        // Register Supernatural Leap at Tower Entrance
        this.interactiveObjects.push({
            type: 'tower_leap',
            name: 'Salto para a Torre',
            position: new THREE.Vector3(x, 1.5, z + 5.5),
            radius: 3.5,
            prompt: 'Pressione [E] para Salto Sobrenatural ao Topo da Torre'
        });

        // 5. Spire Roof
        const roofGeo = new THREE.ConeGeometry(6.5, 11, 4);
        const roof = new THREE.Mesh(roofGeo, this.materials.roof);
        roof.position.y = 45;
        roof.rotation.y = Math.PI / 4;
        roof.castShadow = true;
        towerGroup.add(roof);

        // Top Brass Weather-vane Spire
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.2, 4, 8), this.materials.gold);
        spire.position.y = 52.5;
        towerGroup.add(spire);

        this.scene.add(towerGroup);
    }

    buildTownSquare() {
        // Central Ornate Fountain
        const fountainGroup = new THREE.Group();
        fountainGroup.position.set(0, 0, 18);

        // Outer pool rim
        const poolGeo = new THREE.CylinderGeometry(7, 7.5, 1.2, 24);
        const pool = new THREE.Mesh(poolGeo, this.materials.cryptStone);
        pool.position.y = 0.6;
        fountainGroup.add(pool);
        this.addCylinderCollider(0, 0.6, 18, 7.5, 1.2);

        // Water surface
        const waterGeo = new THREE.CylinderGeometry(6.6, 6.6, 0.1, 24);
        const waterMat = new THREE.MeshStandardMaterial({
            color: 0x1d4ed8,
            roughness: 0.1,
            metalness: 0.8,
            transparent: true,
            opacity: 0.75
        });
        const water = new THREE.Mesh(waterGeo, waterMat);
        water.position.y = 1.1;
        fountainGroup.add(water);

        // Center tier & statue pedestal
        const pedGeo = new THREE.CylinderGeometry(1.5, 2, 3, 16);
        const ped = new THREE.Mesh(pedGeo, this.materials.cryptStone);
        ped.position.y = 2.2;
        fountainGroup.add(ped);

        // Top angel/vampire carved statue silhouette
        const statueGeo = new THREE.ConeGeometry(0.8, 2.5, 8);
        const statue = new THREE.Mesh(statueGeo, this.materials.cryptStone);
        statue.position.y = 4.8;
        fountainGroup.add(statue);

        this.scene.add(fountainGroup);

        // Park Benches & Streetlamps around the square
        const lampPositions = [
            [-18, 18], [18, 18], [-18, -18], [18, -18],
            [0, 36], [0, -36], [-36, 0], [36, 0]
        ];

        lampPositions.forEach(pos => {
            this.buildStreetLamp(pos[0], pos[1]);
        });

        // Benches
        const benchPositions = [
            [-12, 12, 0], [12, 12, 0], [-12, -12, Math.PI], [12, -12, Math.PI]
        ];
        benchPositions.forEach(b => {
            this.buildBench(b[0], b[1], b[2]);
        });
    }

    buildStreetLamp(x, z) {
        const lampGroup = new THREE.Group();
        lampGroup.position.set(x, 0, z);

        // Post
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 6.5, 12), this.materials.iron);
        post.position.y = 3.25;
        post.castShadow = true;
        lampGroup.add(post);

        // Lantern head
        const lantern = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.4, 1.1), new THREE.MeshStandardMaterial({
            color: 0x1a1a1f,
            roughness: 0.4
        }));
        lantern.position.y = 6.8;
        lampGroup.add(lantern);

        // Glowing Glass
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 12), new THREE.MeshBasicMaterial({
            color: 0xfef08a
        }));
        bulb.position.y = 6.8;
        lampGroup.add(bulb);

        // Point Light
        const light = new THREE.PointLight(0xfef08a, 1.4, 26, 1.4);
        light.position.set(x, 7.2, z);
        light.castShadow = true;
        light.shadow.bias = -0.002;
        this.scene.add(light);
        this.streetLights.push(light);

        this.scene.add(lampGroup);
        this.addCylinderCollider(x, 3.25, z, 0.5, 6.5);
    }

    buildBench(x, z, rotY) {
        const benchGroup = new THREE.Group();
        benchGroup.position.set(x, 0, z);
        benchGroup.rotation.y = rotY;

        // Seat
        const seat = new THREE.Mesh(new THREE.BoxGeometry(4, 0.25, 1.4), this.materials.wood);
        seat.position.y = 1.1;
        benchGroup.add(seat);

        // Backrest
        const back = new THREE.Mesh(new THREE.BoxGeometry(4, 1.2, 0.2), this.materials.wood);
        back.position.set(0, 2, -0.6);
        benchGroup.add(back);

        // Iron legs
        const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.1, 1.3), this.materials.iron);
        leg1.position.set(-1.6, 0.55, 0);
        const leg2 = leg1.clone();
        leg2.position.set(1.6, 0.55, 0);
        benchGroup.add(leg1, leg2);

        this.scene.add(benchGroup);
        this.addBoxCollider(x, 1, z, 4, 2, 1.5);
    }

    // THE MYSTIC GRILL (Tavern / Bar)
    buildMysticGrill(x, z) {
        const grillGroup = new THREE.Group();
        grillGroup.position.set(x, 0, z);

        // Main 2-story building
        const mainGeo = new THREE.BoxGeometry(22, 12, 18);
        const main = new THREE.Mesh(mainGeo, this.materials.brick);
        main.position.y = 6;
        main.castShadow = true;
        main.receiveShadow = true;
        grillGroup.add(main);
        this.addBoxCollider(x, 6, z, 22, 12, 18);

        // Roof
        const roofGeo = new THREE.ConeGeometry(17, 6, 4);
        const roof = new THREE.Mesh(roofGeo, this.materials.roof);
        roof.position.y = 15;
        roof.rotation.y = Math.PI / 4;
        roof.scale.set(1, 1, 0.85);
        roof.castShadow = true;
        grillGroup.add(roof);

        // Front Porch / Patio Deck
        const porch = new THREE.Mesh(new THREE.BoxGeometry(18, 0.6, 7), this.materials.wood);
        porch.position.set(0, 0.3, 12.5);
        porch.receiveShadow = true;
        grillGroup.add(porch);
        this.addBoxCollider(x, 0.3, z + 12.5, 18, 0.6, 7);

        // "MYSTIC GRILL" Sign Canvas Texture
        const signCanvas = document.createElement('canvas');
        signCanvas.width = 512;
        signCanvas.height = 128;
        const sctx = signCanvas.getContext('2d');
        sctx.fillStyle = '#1c1510';
        sctx.fillRect(0, 0, 512, 128);
        sctx.strokeStyle = '#d4af37';
        sctx.lineWidth = 6;
        sctx.strokeRect(8, 8, 496, 112);
        sctx.fillStyle = '#fef08a';
        sctx.font = 'bold 42px "Cinzel", serif';
        sctx.textAlign = 'center';
        sctx.textBaseline = 'middle';
        sctx.fillText('MYSTIC GRILL', 256, 64);

        const signMat = new THREE.MeshBasicMaterial({
            map: new THREE.CanvasTexture(signCanvas)
        });
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.5), signMat);
        sign.position.set(0, 7.5, 9.1);
        grillGroup.add(sign);

        // Warm Glowing Windows
        for (let wx of [-6, 6]) {
            const win = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 4), new THREE.MeshBasicMaterial({
                color: 0xf59e0b
            }));
            win.position.set(wx, 3.5, 9.05);
            grillGroup.add(win);
        }

        // Tavern Door
        const grillDoor = new THREE.Mesh(new THREE.BoxGeometry(3, 5, 0.4), this.materials.wood);
        grillDoor.position.set(0, 2.5, 9.1);
        grillGroup.add(grillDoor);

        // Porch Lanterns
        const porchLight = new THREE.PointLight(0xf59e0b, 1.8, 16);
        porchLight.position.set(x, 6, z + 11);
        this.scene.add(porchLight);

        this.scene.add(grillGroup);
    }

    // SALVATORE BOARDING HOUSE (Mansion)
    buildSalvatoreManor(x, z) {
        const manorGroup = new THREE.Group();
        manorGroup.position.set(x, 0, z);

        // Main Hall
        const hall = new THREE.Mesh(new THREE.BoxGeometry(28, 14, 20), this.materials.brick);
        hall.position.y = 7;
        hall.castShadow = true;
        hall.receiveShadow = true;
        manorGroup.add(hall);
        this.addBoxCollider(x, 7, z, 28, 14, 20);

        // Wings (Left & Right)
        const leftWing = new THREE.Mesh(new THREE.BoxGeometry(10, 11, 16), this.materials.brick);
        leftWing.position.set(-18, 5.5, -2);
        const rightWing = leftWing.clone();
        rightWing.position.set(18, 5.5, -2);
        manorGroup.add(leftWing, rightWing);
        this.addBoxCollider(x - 18, 5.5, z - 2, 10, 11, 16);
        this.addBoxCollider(x + 18, 5.5, z - 2, 10, 11, 16);

        // Gothic Arched Portico Columns
        for (let colX of [-4, -1.3, 1.3, 4]) {
            const col = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 9, 16), this.materials.cryptStone);
            col.position.set(colX, 4.5, 11.5);
            manorGroup.add(col);
        }

        // Portico Roof Pediment (Triangle)
        const pedGeo = new THREE.ConeGeometry(6, 3.5, 4);
        const ped = new THREE.Mesh(pedGeo, this.materials.roof);
        ped.position.set(0, 10.5, 11.5);
        ped.rotation.y = Math.PI / 4;
        manorGroup.add(ped);

        // Grand Wooden Door
        const manorDoor = new THREE.Mesh(new THREE.BoxGeometry(3.5, 6, 0.4), this.materials.wood);
        manorDoor.position.set(0, 3, 10.1);
        manorGroup.add(manorDoor);

        // Warm Glowing Candlelit Windows
        const winPositions = [
            [-8, 4, 10.1], [8, 4, 10.1], [-8, 9.5, 10.1], [0, 9.5, 10.1], [8, 9.5, 10.1]
        ];
        winPositions.forEach(wp => {
            const win = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3.2), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
            win.position.set(wp[0], wp[1], wp[2]);
            manorGroup.add(win);
        });

        // Twin Chimneys
        for (let chX of [-10, 10]) {
            const chim = new THREE.Mesh(new THREE.BoxGeometry(2, 6, 2), this.materials.brick);
            chim.position.set(chX, 16, 0);
            manorGroup.add(chim);
        }

        // Manor Warm Lantern
        const manorLight = new THREE.PointLight(0xfef08a, 1.6, 20);
        manorLight.position.set(x, 6, z + 13);
        this.scene.add(manorLight);

        this.scene.add(manorGroup);
    }

    // MYSTIC FALLS CEMETERY & SALVATORE CRYPT
    buildCemetery(x, z) {
        const cemGroup = new THREE.Group();
        cemGroup.position.set(x, 0, z);

        // Ground fog patch (creepy low slab)
        const mistFloor = new THREE.Mesh(new THREE.PlaneGeometry(55, 55), new THREE.MeshStandardMaterial({
            color: 0x111827,
            roughness: 1.0
        }));
        mistFloor.rotation.x = -Math.PI / 2;
        mistFloor.position.y = 0.08;
        cemGroup.add(mistFloor);

        // Wrought Iron Fence perimeter with gate
        this.buildCemeteryFence(cemGroup, 55, 55);

        // Gravestones & Crosses (25 scattered tombstones)
        for (let i = 0; i < 26; i++) {
            const gx = (Math.random() - 0.5) * 44;
            const gz = (Math.random() - 0.5) * 44;
            // Leave center clear for Crypt
            if (Math.hypot(gx, gz) < 9) continue;

            const isCross = Math.random() > 0.6;
            if (isCross) {
                const cross = this.buildStoneCross();
                cross.position.set(gx, 0, gz);
                cross.rotation.y = Math.random() * 0.4 - 0.2;
                cemGroup.add(cross);
            } else {
                const tomb = this.buildTombstone();
                tomb.position.set(gx, 0, gz);
                tomb.rotation.y = Math.random() * 0.6 - 0.3;
                cemGroup.add(tomb);
            }
        }

        // THE SALVATORE CRYPT (Mausoleum)
        const cryptGroup = new THREE.Group();
        cryptGroup.position.set(0, 0, 0);

        const cryptBody = new THREE.Mesh(new THREE.BoxGeometry(11, 7, 13), this.materials.cryptStone);
        cryptBody.position.y = 3.5;
        cryptBody.castShadow = true;
        cryptBody.receiveShadow = true;
        cryptGroup.add(cryptBody);
        this.addBoxCollider(x, 3.5, z, 11, 7, 13);

        // Crypt Triangular Pediment Roof
        const cryptRoof = new THREE.Mesh(new THREE.ConeGeometry(9, 3.2, 4), this.materials.roof);
        cryptRoof.position.y = 8.5;
        cryptRoof.rotation.y = Math.PI / 4;
        cryptRoof.scale.set(1, 1, 1.2);
        cryptGroup.add(cryptRoof);

        // Crypt Iron Barred Door
        const cryptDoor = new THREE.Mesh(new THREE.BoxGeometry(3.5, 5.5, 0.4), this.materials.iron);
        cryptDoor.position.set(0, 2.75, 6.6);
        cryptGroup.add(cryptDoor);

        // "SALVATORE" Carved Stone Inscription
        const cryptSignCanvas = document.createElement('canvas');
        cryptSignCanvas.width = 256;
        cryptSignCanvas.height = 64;
        const cctx = cryptSignCanvas.getContext('2d');
        cctx.fillStyle = '#22262a';
        cctx.fillRect(0, 0, 256, 64);
        cctx.fillStyle = '#d4af37';
        cctx.font = 'bold 24px "Cinzel", serif';
        cctx.textAlign = 'center';
        cctx.textBaseline = 'middle';
        cctx.fillText('SALVATORE', 128, 32);

        const cryptSign = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.25), new THREE.MeshBasicMaterial({
            map: new THREE.CanvasTexture(cryptSignCanvas)
        }));
        cryptSign.position.set(0, 6, 6.6);
        cryptGroup.add(cryptSign);

        // Eerie glowing Moonstone artifact inside/near the crypt
        const moonstoneGeo = new THREE.DodecahedronGeometry(0.7);
        const moonstoneMat = new THREE.MeshStandardMaterial({
            color: 0x67e8f9,
            emissive: 0x06b6d4,
            emissiveIntensity: 1.2,
            roughness: 0.1,
            metalness: 0.9
        });
        const moonstone = new THREE.Mesh(moonstoneGeo, moonstoneMat);
        moonstone.position.set(0, 2, 7.5);
        cryptGroup.add(moonstone);

        // Moonstone Glow Light
        const msLight = new THREE.PointLight(0x06b6d4, 1.5, 8);
        msLight.position.set(x, 2, z + 7.5);
        this.scene.add(msLight);

        // Register Moonstone as interactive quest object!
        this.interactiveObjects.push({
            type: 'moonstone',
            name: 'The Moonstone',
            mesh: moonstone,
            position: new THREE.Vector3(x, 2, z + 7.5),
            radius: 3.5,
            prompt: 'Press [E] to Retrieve the Moonstone'
        });

        cemGroup.add(cryptGroup);
        this.scene.add(cemGroup);
    }

    buildTombstone() {
        const tombGroup = new THREE.Group();
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, 0.4), this.materials.cryptStone);
        base.position.y = 1.1;
        base.castShadow = true;
        tombGroup.add(base);

        // Rounded top
        const top = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.4, 16, 1, false, 0, Math.PI), this.materials.cryptStone);
        top.rotation.z = Math.PI / 2;
        top.position.y = 2.2;
        tombGroup.add(top);

        return tombGroup;
    }

    buildStoneCross() {
        const crossGroup = new THREE.Group();
        const v = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3, 0.4), this.materials.cryptStone);
        v.position.y = 1.5;
        v.castShadow = true;
        const h = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.4, 0.4), this.materials.cryptStone);
        h.position.y = 2.2;
        h.castShadow = true;
        crossGroup.add(v, h);
        return crossGroup;
    }

    buildCemeteryFence(group, width, depth) {
        // Spiked Iron Fence posts
        const postMat = this.materials.iron;
        const halfW = width / 2;
        const halfD = depth / 2;

        const addFenceSegment = (x1, z1, x2, z2) => {
            const dist = Math.hypot(x2 - x1, z2 - z1);
            const count = Math.floor(dist / 1.5);
            for (let i = 0; i <= count; i++) {
                const px = x1 + (x2 - x1) * (i / count);
                const pz = z1 + (z2 - z1) * (i / count);
                const spike = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 6), postMat);
                spike.position.set(px, 1.6, pz);
                group.add(spike);
            }
        };

        // 4 Sides with front entrance gap
        addFenceSegment(-halfW, -halfD, halfW, -halfD); // Back
        addFenceSegment(-halfW, -halfD, -halfW, halfD);  // Left
        addFenceSegment(halfW, -halfD, halfW, halfD);   // Right
        addFenceSegment(-halfW, halfD, -5, halfD);       // Front Left
        addFenceSegment(5, halfD, halfW, halfD);        // Front Right (10 unit gate opening)
    }

    // SURROUNDING DENSE PINE FOREST
    buildPineForest() {
        const treeGroup = new THREE.Group();
        const treeCount = 110;

        for (let i = 0; i < treeCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const radius = 55 + Math.random() * 105;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;

            // Keep clear of town square, manor, cemetery
            if (Math.hypot(x, z) < 45) continue;
            if (Math.hypot(x - (-45), z - (-55)) < 25) continue;
            if (Math.hypot(x - 50, z - (-45)) < 30) continue;
            if (Math.hypot(x - 35, z - 25) < 20) continue;

            const scale = 0.7 + Math.random() * 0.7;
            const tree = this.buildPineTree(scale);
            tree.position.set(x, 0, z);
            treeGroup.add(tree);

            this.addCylinderCollider(x, 4 * scale, z, 0.7 * scale, 8 * scale);
        }

        this.scene.add(treeGroup);
    }

    buildPineTree(scale = 1.0) {
        const tree = new THREE.Group();

        // Trunk
        const trunkGeo = new THREE.CylinderGeometry(0.35 * scale, 0.5 * scale, 6 * scale, 8);
        const trunkMat = new THREE.MeshStandardMaterial({
            color: 0x2b1d14,
            roughness: 0.95
        });
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.y = 3 * scale;
        trunk.castShadow = true;
        tree.add(trunk);

        // 3 Tiers of Conical Foliage
        const foliageMat = new THREE.MeshStandardMaterial({
            color: 0x0f2415,
            roughness: 0.85
        });

        const tiers = [
            { r: 3.8 * scale, h: 5.5 * scale, y: 5.5 * scale },
            { r: 3.0 * scale, h: 4.8 * scale, y: 8.5 * scale },
            { r: 2.1 * scale, h: 4.0 * scale, y: 11.2 * scale }
        ];

        tiers.forEach(t => {
            const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 7), foliageMat);
            cone.position.y = t.y;
            cone.castShadow = true;
            tree.add(cone);
        });

        return tree;
    }

    // INTERACTIVE ITEMS (Blood Bags, Vervain traps)
    spawnInteractiveItems() {
        const bloodBagLocations = [
            { x: -45, y: 1.5, z: -43, name: 'Salvatore Blood Cellar' },
            { x: 35, y: 1.2, z: 34, name: 'Mystic Grill Backdoor' },
            { x: -18, y: 1.0, z: 12, name: 'Town Square Bench' },
            { x: 45, y: 1.0, z: -35, name: 'Cemetery Gate' },
            { x: 6, y: 1.2, z: -55, name: 'Forest Edge Stash' }
        ];

        bloodBagLocations.forEach((loc, idx) => {
            const bbGroup = new THREE.Group();
            bbGroup.position.set(loc.x, loc.y, loc.z);

            // Red Medical IV Blood Bag
            const pouchGeo = new THREE.BoxGeometry(0.8, 1.2, 0.3);
            const pouchMat = new THREE.MeshStandardMaterial({
                color: 0xdc2626,
                roughness: 0.2,
                metalness: 0.3,
                emissive: 0x991b1b,
                emissiveIntensity: 0.6
            });
            const pouch = new THREE.Mesh(pouchGeo, pouchMat);
            bbGroup.add(pouch);

            // Glowing Blood Aura
            const auraLight = new THREE.PointLight(0xef4444, 0.8, 4);
            auraLight.position.set(0, 0, 0);
            bbGroup.add(auraLight);

            this.scene.add(bbGroup);

            this.interactiveObjects.push({
                type: 'blood_bag',
                id: idx,
                name: `Blood Bag (${loc.name})`,
                mesh: bbGroup,
                position: new THREE.Vector3(loc.x, loc.y, loc.z),
                radius: 3.0,
                prompt: 'Press [E] to Feed on Blood Bag'
            });
        });
    }

    // Bounding Box Colliders
    addBoxCollider(cx, cy, cz, w, h, d) {
        this.colliders.push({
            type: 'box',
            min: new THREE.Vector3(cx - w / 2, cy - h / 2, cz - d / 2),
            max: new THREE.Vector3(cx + w / 2, cy + h / 2, cz + d / 2)
        });
    }

    addCylinderCollider(cx, cy, cz, radius, height) {
        this.colliders.push({
            type: 'cylinder',
            center: new THREE.Vector3(cx, cy, cz),
            radius: radius,
            minY: cy - height / 2,
            maxY: cy + height / 2
        });
    }

    checkCollision(pos, radius = 0.8) {
        for (const col of this.colliders) {
            if (col.type === 'box') {
                const nearestX = Math.max(col.min.x, Math.min(pos.x, col.max.x));
                const nearestZ = Math.max(col.min.z, Math.min(pos.z, col.max.z));
                const dx = pos.x - nearestX;
                const dz = pos.z - nearestZ;
                if ((dx * dx + dz * dz) < (radius * radius) && pos.y >= col.min.y && pos.y <= col.max.y) {
                    return true;
                }
            } else if (col.type === 'cylinder') {
                const dx = pos.x - col.center.x;
                const dz = pos.z - col.center.z;
                const distSq = dx * dx + dz * dz;
                const radSum = radius + col.radius;
                if (distSq < radSum * radSum && pos.y >= col.minY && pos.y <= col.maxY) {
                    return true;
                }
            }
        }
        return false;
    }
}

window.MysticFallsWorld = MysticFallsWorld;
