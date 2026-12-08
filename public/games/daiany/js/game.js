/* ==========================================================================
   Fazendinha 3D - Main Game
   Scene, day/night cycle, farmer control, plots, shop, quests, save & UI
   ========================================================================== */

(function () {
    'use strict';

    // ---------------------------------------------------------------
    // Config
    // ---------------------------------------------------------------
    const GRID_COLS = 6, GRID_ROWS = 4, PLOT_GAP = 1.5, PLOT_SIZE = 1.35;
    const GRID_X0 = -((GRID_COLS - 1) * PLOT_GAP) / 2;
    const GRID_Z0 = -6.2;
    const DAY_LENGTH = 240; // seconds per in-game day
    const SAVE_KEY = 'fazendinha3d_save_v1';

    const HOE_ICON_SVG = `<svg class="tool-svg" viewBox="0 0 64 64" aria-hidden="true">
        <line x1="12" y1="52" x2="48" y2="16" stroke="#4e342e" stroke-width="9" stroke-linecap="round"/>
        <line x1="12" y1="52" x2="48" y2="16" stroke="#a1887f" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M38 24 L46 16 L56 30 L45 41 Z" fill="#90a4ae" stroke="#37474f" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M54 29.5 L45.2 38.8" stroke="#eceff1" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="43.5" cy="20.5" r="4.2" fill="#546e7a" stroke="#37474f" stroke-width="2"/>
        <circle cx="47.2" cy="16.8" r="2.2" fill="#a1887f"/>
    </svg>`;

    const TOOLS = [
        { id: 'hoe', name: 'Enxada', icon: HOE_ICON_SVG },
        { id: 'water', name: 'Regador', emoji: '💧' },
        { id: 'seed', name: 'Sementes', emoji: '🌱' },
        { id: 'pickaxe', name: 'Picareta', emoji: '⛏️' },
        { id: 'axe', name: 'Machado', emoji: '🪓' },
        { id: 'harvest', name: 'Colheita', emoji: '🧺' },
        { id: 'build', name: 'Construir', emoji: '🔨' },
        { id: 'fertilizer', name: 'Fertilizante', emoji: '🧪' }
    ];
    const TOOL_MODEL = { 
        hoe: 'hoe', 
        water: 'water', 
        seed: 'seed', 
        pickaxe: 'pickaxe', 
        axe: 'axe', 
        harvest: 'harvest', 
        build: 'hammer', 
        fertilizer: 'fertilizer' 
    };
    const CROP_HEIGHT = { carrot: 1.2, corn: 2.1, strawberry: 0.9, pumpkin: 1.2, sunflower: 2.4, watermelon: 1.2 };

    const COLLIDERS = [
        { x: -10, z: 8, r: 3.0 },    // cottage
        { x: 13, z: -11, r: 2.6 },   // windmill
        { x: -7, z: -2, r: 1.4 },    // well
        { x: -14, z: -8, r: 4.9 },   // pond
        { x: -11.5, z: 3.8, r: 1.3 },// hay bales
        { x: -6.5, z: 7.5, r: 0.7 }, // crate
        { x: 5.0, z: 22.8, r: 1.3 }, // south meadow hay bales
        { x: -0.5, z: -34.5, r: 3.4 }, // north mine entrance cliff
        { x: -9.5, z: -34, r: 1.5 }, { x: 9.0, z: -34.5, r: 1.7 },
        { x: -21, z: -29, r: 1.3 }, { x: 21, z: -29, r: 1.4 },
        { x: -33, z: 18, r: 1.6 }, { x: 33, z: 15, r: 1.5 }, { x: -5, z: 36, r: 1.4 }
    ];

    function defaultState() {
        return {
            coins: 80, xp: 0, level: 1, day: 1, time: 0.27, raining: false, muted: false,
            seeds: { carrot: 6, corn: 2 }, harvest: {},
            resources: { wood: 12, stone: 10, copper: 0, iron: 0, gold: 0, diamond: 0, egg: 0, milk: 0 },
            items: { fertilizer: 2, sprinkler: 0 },
            houseTier: 1,
            furnitureInv: { potted_plant: 1 },
            houseFurniture: [
                { id: 'bed', x: -2.6, z: -2.0, rot: 0, on: true },
                { id: 'rug', x: 0, z: 0.2, rot: 0, on: true }
            ],
            buildings: { chicken_coop: false, cow_barn: false, silo: false, scarecrow: false, lamp_post: false, wood_bench: false },
            dailyAnimals: { chicken: false, cow: false },
            tool: 'hoe', seed: 'carrot', questIdx: 0, randomQuest: null, sheepDay: 0,
            stats: { harvested: 0, mined: 0, earned: 0 },
            plots: Array.from({ length: GRID_COLS * GRID_ROWS }, () => ({
                tilled: false, watered: false, crop: null, stage: 0, growth: 0, sprinkler: false
            }))
        };
    }

    let state = defaultState();
    let started = false;
    const $ = id => document.getElementById(id);

    // ---------------------------------------------------------------
    // Renderer / Scene / Camera / Lights
    // ---------------------------------------------------------------
    const container = $('game-container');
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x8fd3ff);
    scene.fog = new THREE.Fog(0x8fd3ff, 65, 175);

    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 400);
    camera.position.set(0, 18, 28);

    const hemi = new THREE.HemisphereLight(0xdff6ff, 0x5a7d3a, 0.65);
    const ambient = new THREE.AmbientLight(0xffffff, 0.15);
    const sun = new THREE.DirectionalLight(0xfff2d6, 1.0);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, near: 1, far: 140 });
    sun.shadow.bias = -0.0008;
    const lantern = new THREE.PointLight(0xffb74d, 0, 14, 2);
    lantern.position.set(-8.3, 2.2, 8.8);
    scene.add(hemi, ambient, sun, sun.target, lantern);

    const COLORS = {
        skyDay: new THREE.Color(0x8fd3ff), skyNight: new THREE.Color(0x0b1a3a),
        skySunset: new THREE.Color(0xffa57a), skyRain: new THREE.Color(0x7d8b99),
        sunDay: new THREE.Color(0xfff2d6), sunSet: new THREE.Color(0xffa060), moon: new THREE.Color(0x8fa8ff),
        cloudDay: new THREE.Color(0xffffff), cloudNight: new THREE.Color(0x2a3550)
    };

    // Stars
    const stars = (() => {
        const n = 700, pos = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
            const th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * 0.45;
            pos[i * 3] = Math.cos(th) * Math.sin(ph) * 170;
            pos[i * 3 + 1] = Math.cos(ph) * 170;
            pos[i * 3 + 2] = Math.sin(th) * Math.sin(ph) * 170;
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const m = new THREE.PointsMaterial({ color: 0xffffff, size: 1.0, transparent: true, opacity: 0, fog: false });
        const p = new THREE.Points(g, m);
        scene.add(p);
        return p;
    })();

    // World
    const world = FarmModels.createWorld(scene);
    world.worldGroup.traverse(o => { if (o.isMesh) o.receiveShadow = true; });
    if (world.treeCoords) {
        world.treeCoords.forEach(t => COLLIDERS.push({ x: t.x, z: t.z, r: 0.85 * t.scale }));
    }
    const M = FarmModels.materials;
    let chimneyPos = new THREE.Vector3(-9.5, 4.8, 6.8);
    let currentHouseMesh = world.cottage;
    let currentHouseTier = 1;

    // Mine Entrance at North Quarry
    const mineEntrance = FarmModels.createMineEntrance();
    mineEntrance.position.set(-0.5, 0, -34.5);
    scene.add(mineEntrance);

    // Mineable Nodes (Rocks, Ores & Stumps across Quarry & Woods)
    const MINE_SPOTS = [
        // North Quarry Rocks & Ores
        { id: 'rock_1', type: 'stone', x: -5.5, z: -22.5 },
        { id: 'rock_2', type: 'copper', x: -2.2, z: -24.5 },
        { id: 'rock_3', type: 'iron', x: 3.5, z: -25.0 },
        { id: 'rock_4', type: 'gold', x: 5.8, z: -28.5 },
        { id: 'rock_5', type: 'diamond', x: -4.2, z: -31.0 },
        { id: 'rock_6', type: 'stone', x: 7.5, z: -22.8 },
        { id: 'rock_7', type: 'copper', x: -8.5, z: -26.0 },
        { id: 'rock_8', type: 'iron', x: -1.5, z: -29.0 },
        { id: 'rock_9', type: 'gold', x: -11.0, z: -29.5 },
        { id: 'rock_10', type: 'diamond', x: 3.0, z: -32.2 },
        { id: 'rock_11', type: 'stone', x: 11.0, z: -26.5 },
        { id: 'rock_12', type: 'copper', x: 14.5, z: -23.0 },
        // Forest Oak Stumps
        { id: 'stump_1', type: 'stump', x: -15.5, z: 2.5 },
        { id: 'stump_2', type: 'stump', x: 18.0, z: 7.0 },
        { id: 'stump_3', type: 'stump', x: -25.0, z: 12.0 },
        { id: 'stump_4', type: 'stump', x: 26.0, z: 14.0 },
        { id: 'stump_5', type: 'stump', x: -10.0, z: 25.0 },
        { id: 'stump_6', type: 'stump', x: 14.0, z: 25.5 }
    ];

    const mineNodes = [];
    const nodeMeshes = [];

    function initMineNodes() {
        MINE_SPOTS.forEach(spot => {
            const def = MINE_NODE_TYPES[spot.type];
            const mesh = FarmModels.createMineNodeMesh(spot.type);
            mesh.position.set(spot.x, 0, spot.z);
            mesh.userData.mineNodeId = spot.id;
            scene.add(mesh);
            nodeMeshes.push(mesh);
            mineNodes.push({
                id: spot.id,
                type: spot.type,
                def: def,
                x: spot.x,
                z: spot.z,
                mesh: mesh,
                hp: def.hp,
                maxHp: def.hp,
                active: true,
                hitWobble: 0
            });
        });
    }
    initMineNodes();

    function respawnMineNodes() {
        mineNodes.forEach(node => {
            node.active = true;
            node.hp = node.maxHp;
            node.mesh.visible = true;
            node.mesh.scale.set(1, 1, 1);
        });
    }

    // Buildings Manager
    const BUILDING_SPOTS = {
        chicken_coop: { x: 8.5, z: 4.5, r: 1.8 },
        cow_barn: { x: 12.5, z: 7.5, r: 2.4 },
        silo: { x: 6.8, z: -7.0, r: 1.5 },
        scarecrow: { x: -3.8, z: -6.0, r: 0.6 },
        lamp_post: { x: -1.0, z: 1.0, r: 0.5 },
        wood_bench: { x: -7.5, z: 1.5, r: 0.8 }
    };
    const builtMeshes = {};
    let chickensList = [];
    let cowObj = null;

    function refreshBuildings() {
        // 1. Upgrade House if tier changed
        if (state.houseTier !== currentHouseTier) {
            currentHouseTier = state.houseTier;
            if (currentHouseMesh) world.worldGroup.remove(currentHouseMesh);
            currentHouseMesh = FarmModels.createCottageTier(state.houseTier);
            currentHouseMesh.position.set(-10, 0, 8);
            currentHouseMesh.rotation.y = Math.PI / 4;
            world.worldGroup.add(currentHouseMesh);

            chimneyPos.set(-9.5, state.houseTier === 3 ? 6.2 : (state.houseTier === 2 ? 5.2 : 4.8), 6.8);
        }

        // 2. Rural Structures
        Object.keys(state.buildings).forEach(bId => {
            if (state.buildings[bId] && !builtMeshes[bId]) {
                const spot = BUILDING_SPOTS[bId];
                if (!spot) return;
                let meshObj = null;

                if (bId === 'chicken_coop') {
                    const coopData = FarmModels.createChickenCoop();
                    meshObj = coopData.group;
                    chickensList = coopData.chickens;
                } else if (bId === 'cow_barn') {
                    const barnData = FarmModels.createCowBarn();
                    meshObj = barnData.group;
                    cowObj = barnData.cow;
                } else if (bId === 'silo') {
                    meshObj = FarmModels.createSilo();
                } else if (bId === 'scarecrow') {
                    meshObj = FarmModels.createScarecrow();
                } else if (bId === 'lamp_post') {
                    const lpData = FarmModels.createLampPost();
                    meshObj = lpData.group;
                } else if (bId === 'wood_bench') {
                    meshObj = FarmModels.createWoodBench();
                }

                if (meshObj) {
                    meshObj.position.set(spot.x, 0, spot.z);
                    meshObj.userData.buildingId = bId;
                    scene.add(meshObj);
                    builtMeshes[bId] = meshObj;

                    // Add collider for structure
                    COLLIDERS.push({ x: spot.x, z: spot.z, r: spot.r });
                }
            }
        });
        if (inHouse) rebuildInterior();
    }

    // ---------------------------------------------------------------
    // House Interior & Furniture System
    // ---------------------------------------------------------------
    const INTERIOR_ORIGIN = { x: 200, z: 0 };
    const interiorGroup = new THREE.Group();
    interiorGroup.position.set(INTERIOR_ORIGIN.x, 0, INTERIOR_ORIGIN.z);
    scene.add(interiorGroup);

    const interiorLight = new THREE.PointLight(0xffdfba, 0, 22, 1.4);
    interiorLight.position.set(INTERIOR_ORIGIN.x, 4.0, INTERIOR_ORIGIN.z);
    scene.add(interiorLight);

    let inHouse = false;
    let interiorData = null;
    let placedFurnitureMeshes = [];
    let exitSprite = null;

    let placingFurnitureId = null;
    let placingRot = 0;
    let placingGhost = null;
    let placingRing = null;
    let placingValid = false;
    let placingPos = { x: 0, z: 0 };

    function rebuildInterior() {
        while (interiorGroup.children.length > 0) {
            interiorGroup.remove(interiorGroup.children[0]);
        }
        placedFurnitureMeshes = [];
        interiorData = FarmModels.createHouseInterior(state.houseTier || 1);
        interiorGroup.add(interiorData.group);

        // Floating exit sign above doormat
        exitSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture('🚪'), transparent: true, depthWrite: false }));
        exitSprite.position.set(0, 0.95, interiorData.halfD - 0.52);
        exitSprite.scale.set(0.65, 0.65, 0.65);
        interiorGroup.add(exitSprite);

        refreshInteriorFurniture();
    }

    function refreshInteriorFurniture() {
        placedFurnitureMeshes.forEach(m => interiorGroup.remove(m));
        placedFurnitureMeshes = [];
        if (!Array.isArray(state.houseFurniture)) state.houseFurniture = [];

        state.houseFurniture.forEach((item, idx) => {
            const def = FURNITURE_TYPES[item.id];
            if (!def) return;
            const mesh = FarmModels.createFurnitureMesh(item.id);
            mesh.position.set(item.x, 0, item.z);
            mesh.rotation.y = item.rot || 0;
            mesh.userData.placedIdx = idx;

            const isOn = item.on !== false;
            if (mesh.userData.lampLight) {
                mesh.userData.lampLight.intensity = isOn ? 0.9 : 0;
                if (mesh.userData.shadeMat) mesh.userData.shadeMat.color.setHex(isOn ? 0xffe082 : 0xbcaaa4);
            }
            if (mesh.userData.fireLight) {
                mesh.userData.fireLight.intensity = isOn ? 1.2 : 0;
                if (mesh.userData.flame) mesh.userData.flame.visible = isOn;
            }

            interiorGroup.add(mesh);
            placedFurnitureMeshes.push(mesh);
        });
    }

    function enterHouse(onEntered) {
        if (inHouse) { if (onEntered) onEntered(); return; }
        closePanels();
        farmAudio.playDoor();
        const fade = $('fade-overlay');
        fade.classList.add('on');
        setTimeout(() => {
            inHouse = true;
            rebuildInterior();
            particles.setRain(false);
            F.farmer.position.set(INTERIOR_ORIGIN.x, 0, interiorData.halfD - 1.35);
            farmerTargetRot = Math.PI;
            moveTarget = null;
            camTarget.set(INTERIOR_ORIGIN.x, 0, INTERIOR_ORIGIN.z);
            $('house-hud').classList.remove('hidden');
            fade.classList.remove('on');
            if (onEntered) onEntered();
            else toast('🏡 Bem-vindo ao seu lar! Clique em "🛋️ Móveis & Craft" para decorar.', 'info');
        }, 380);
    }

    function exitHouse() {
        if (!inHouse) return;
        cancelPlacing();
        closePanels();
        farmAudio.playDoor();
        const fade = $('fade-overlay');
        fade.classList.add('on');
        setTimeout(() => {
            inHouse = false;
            particles.setRain(state.raining);
            F.farmer.position.set(-7.6, 0, 6.6);
            farmerTargetRot = 0.7;
            moveTarget = null;
            camTarget.copy(F.farmer.position);
            $('house-hud').classList.add('hidden');
            fade.classList.remove('on');
        }, 380);
    }

    function startPlacingFurniture(id) {
        const have = (state.furnitureInv && state.furnitureInv[id]) || 0;
        if (have <= 0) { toast('Você não tem esse móvel no depósito!', 'warn', true); return; }
        if (!inHouse) {
            enterHouse(() => startPlacingFurniture(id));
            return;
        }
        cancelPlacing();
        closePanels();
        placingFurnitureId = id;
        placingRot = 0;

        placingGhost = FarmModels.createFurnitureMesh(id);
        placingGhost.traverse(o => {
            if (o.isMesh && o.material) {
                o.material = o.material.clone();
                o.material.transparent = true;
                o.material.opacity = 0.65;
            }
        });
        placingRing = new THREE.Mesh(
            new THREE.RingGeometry(0.45, 0.62, 24),
            new THREE.MeshBasicMaterial({ color: 0x48bb78, side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false })
        );
        placingRing.rotation.x = -Math.PI / 2;
        placingRing.position.y = 0.04;
        placingGhost.add(placingRing);
        interiorGroup.add(placingGhost);

        const def = FURNITURE_TYPES[id];
        placingPos = { x: 0, z: 0 };
        updatePlacementValidation(0, 0);
        $('place-label').textContent = `📍 Posicionando: ${def.emoji} ${def.name} (Clique no chão)`;
        $('place-banner').classList.remove('hidden');
    }

    function rotatePlacing() {
        if (!placingFurnitureId || !placingGhost) return;
        placingRot = (placingRot + Math.PI / 2) % (Math.PI * 2);
        placingGhost.rotation.y = placingRot;
        farmAudio.playNote(520, 0.06, 'sine', 0.08);
    }

    function cancelPlacing() {
        placingFurnitureId = null;
        if (placingGhost) {
            interiorGroup.remove(placingGhost);
            placingGhost = null;
            placingRing = null;
        }
        $('place-banner').classList.add('hidden');
    }

    function updatePlacementValidation(lx, lz) {
        if (!interiorData || !placingFurnitureId) return false;
        const def = FURNITURE_TYPES[placingFurnitureId];
        const pad = Math.max(0.55, def.radius || 0.5);
        const insideBounds =
            Math.abs(lx) <= interiorData.halfW - pad &&
            lz >= -interiorData.halfD + pad &&
            lz <= interiorData.halfD - 1.1;

        // Avoid blocking exit doormat directly
        const nearDoor = Math.hypot(lx, lz - (interiorData.halfD - 0.55)) < 1.25;

        let overlaps = false;
        if (!def.walkable) {
            for (const other of state.houseFurniture) {
                const oDef = FURNITURE_TYPES[other.id];
                if (!oDef || oDef.walkable) continue;
                const minDist = (def.radius || 0.5) + (oDef.radius || 0.5) - 0.1;
                if (Math.hypot(lx - other.x, lz - other.z) < minDist) { overlaps = true; break; }
            }
        }

        placingValid = insideBounds && !nearDoor && !overlaps;
        placingPos = { x: lx, z: lz };
        if (placingGhost) {
            placingGhost.position.set(lx, 0, lz);
            if (placingRing) placingRing.material.color.setHex(placingValid ? 0x48bb78 : 0xf56565);
        }
        return placingValid;
    }

    function placeFurnitureHere() {
        if (!placingFurnitureId) return;
        if (!placingValid) {
            toast('✋ Escolha um espaço livre longe das paredes e da porta!', 'warn', true);
            return;
        }
        const id = placingFurnitureId;
        state.furnitureInv[id] = Math.max(0, (state.furnitureInv[id] || 0) - 1);
        state.houseFurniture.push({ id, x: placingPos.x, z: placingPos.z, rot: placingRot, on: true });
        farmAudio.playBuild();
        particles.spawnConstructionBurst(INTERIOR_ORIGIN.x + placingPos.x, 0.5, INTERIOR_ORIGIN.z + placingPos.z);
        refreshInteriorFurniture();
        addXP(15);
        updateUI();
        save();

        const rem = state.furnitureInv[id] || 0;
        if (rem <= 0) {
            cancelPlacing();
            toast(`✨ ${FURNITURE_TYPES[id].name} colocado na casa!`, 'gold');
        } else {
            toast(`📍 Colocado! Restam ${rem} para posicionar.`, 'info');
            updatePlacementValidation(placingPos.x, placingPos.z);
        }
    }

    function pickupFurniture(idx) {
        const item = state.houseFurniture[idx];
        if (!item) return;
        const def = FURNITURE_TYPES[item.id];
        state.houseFurniture.splice(idx, 1);
        if (!state.furnitureInv) state.furnitureInv = {};
        state.furnitureInv[item.id] = (state.furnitureInv[item.id] || 0) + 1;
        farmAudio.playHoe();
        refreshInteriorFurniture();
        updateUI();
        save();
        toast(`📦 ${def ? def.name : 'Móvel'} guardado no seu depósito!`, 'info');
    }

    function interactWithFurniture(idx) {
        const item = state.houseFurniture[idx];
        if (!item) return;
        const def = FURNITURE_TYPES[item.id];
        const wx = INTERIOR_ORIGIN.x + item.x;
        const wz = INTERIOR_ORIGIN.z + item.z;
        faceTo(wx, wz);

        switch (item.id) {
            case 'bed':
                sleep();
                break;
            case 'chest':
                togglePanel('barn');
                break;
            case 'workbench':
                buildTab = 'furniture';
                togglePanel('build');
                break;
            case 'floor_lamp':
            case 'fireplace':
                item.on = item.on === false;
                farmAudio.playNote(item.on ? 660 : 440, 0.08, 'triangle', 0.14);
                refreshInteriorFurniture();
                save();
                toast(`${def.emoji} ${def.name} ${item.on ? 'ligado(a)' : 'desligado(a)'}!`, 'info');
                break;
            case 'kitchen_stove':
                if ((state.resources.egg || 0) >= 1 && (state.resources.milk || 0) >= 1) {
                    state.resources.egg--;
                    state.resources.milk--;
                    farmAudio.playCoin();
                    particles.spawnHarvestSparkles(wx, 1.1, wz, 0xffd54f);
                    floatText('+95 🪙', wx, 1.6, wz, 'coin');
                    addCoins(95);
                    addXP(40);
                    toast('🍳 Você preparou um Café da Fazenda delicioso! +95 🪙 +40 XP', 'gold');
                    save();
                } else {
                    toast('🍳 Precisa de 1 🥚 Ovo e 1 🥛 Leite para cozinhar (+95 🪙)!', 'info', true);
                }
                break;
            case 'tv_radio':
                state.muted = farmAudio.toggleMute();
                $('btn-mute').textContent = state.muted ? '🔇' : '🔊';
                if (!state.muted) { farmAudio.startMusic(); toast('📻 Música aconchegante ligada!', 'info'); }
                else toast('📻 Vitrola silenciada.', 'info');
                break;
            case 'bookshelf': {
                const tips = [
                    '📚 Dica: O Espantalho acelera todas as colheitas ao redor em 20%!',
                    '📚 Dica: Minérios de Ouro e Diamante nascem ao norte todos os dias!',
                    '📚 Dica: Use 1 Ovo + 1 Leite no Fogão Caipira para lucrar 95 moedas!',
                    '📚 Dica: Melhore sua casa no menu Construir para ter mais espaço!'
                ];
                toast(tips[Math.floor(Math.random() * tips.length)], 'info');
                break;
            }
            case 'wood_chair':
            case 'sofa':
                farmAudio.playPet();
                floatText('😌', F.farmer.position.x, 1.8, F.farmer.position.z, 'heart');
                toast(`${def.emoji} Que conforto descansar em casa!`, 'info');
                break;
            case 'gold_trophy':
                farmAudio.playGem();
                particles.spawnHarvestSparkles(wx, 1.4, wz, 0x4fc3f7);
                toast(`🏆 Orgulho da Fazenda! ${state.stats.harvested} safras colhidas e ${state.stats.mined || 0} minérios extraídos!`, 'gold');
                break;
            default:
                toast(`${def.emoji} ${def.name} — ${def.description}`, 'info');
        }
    }

    // Clouds
    const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 });
    const clouds = [];
    for (let i = 0; i < 14; i++) {
        const c = new THREE.Group();
        const puffs = 3 + Math.floor(Math.random() * 3);
        for (let j = 0; j < puffs; j++) {
            const r = 1.4 + Math.random() * 1.2;
            const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), cloudMat);
            m.position.set(j * 1.8 - puffs * 0.9, Math.random() * 0.6, (Math.random() - 0.5) * 1.3);
            m.castShadow = true;
            c.add(m);
        }
        c.position.set(-80 + Math.random() * 160, 18 + Math.random() * 8, -70 + Math.random() * 140);
        c.userData.speed = 0.6 + Math.random() * 0.7;
        scene.add(c);
        clouds.push(c);
    }

    // Grass tufts & wildflowers across expanded 42-radius island
    (function scatterDecor() {
        const tuftMat = new THREE.MeshLambertMaterial({ color: 0x5fa83a });
        const stemMat = new THREE.MeshLambertMaterial({ color: 0x4c8c2b });
        const flowerColors = [0xff8a80, 0xfff176, 0xce93d8, 0x81d4fa, 0xffffff, 0xffab40];
        const flowerMats = flowerColors.map(c => new THREE.MeshLambertMaterial({ color: c }));
        const tuftGeom = new THREE.ConeGeometry(0.07, 0.35, 4);
        const stemGeom = new THREE.CylinderGeometry(0.015, 0.015, 0.3, 4);
        const headGeom = new THREE.DodecahedronGeometry(0.08, 0);
        let placed = 0, tries = 0;
        while (placed < 420 && tries < 5000) {
            tries++;
            const a = Math.random() * Math.PI * 2, r = 3 + Math.random() * 36;
            const x = Math.cos(a) * r, z = Math.sin(a) * r;
            if (x > -5.5 && x < 5.5 && z > -8.5 && z < 0.2) continue;
            if (COLLIDERS.some(c => Math.hypot(x - c.x, z - c.z) < c.r + 0.6)) continue;
            const g = new THREE.Group();
            if (placed % 3 === 0) {
                const s = new THREE.Mesh(stemGeom, stemMat); s.position.y = 0.15; g.add(s);
                const h = new THREE.Mesh(headGeom, flowerMats[placed % flowerMats.length]); h.position.y = 0.32; g.add(h);
            } else {
                for (let k = 0; k < 3; k++) {
                    const t = new THREE.Mesh(tuftGeom, tuftMat);
                    t.position.set((k - 1) * 0.08, 0.15, (Math.random() - 0.5) * 0.08);
                    t.rotation.z = (k - 1) * 0.35;
                    g.add(t);
                }
            }
            g.position.set(x, 0, z);
            g.rotation.y = Math.random() * Math.PI;
            scene.add(g);
            placed++;
        }
    })();

    const particles = new FarmParticles(scene);

    // Farmer
    const F = FarmModels.createFarmer();
    F.farmer.traverse(o => { if (o.isMesh) o.castShadow = true; });
    F.farmer.position.set(0, 0, 1.5);
    scene.add(F.farmer);
    let farmerTargetRot = Math.PI;
    F.farmer.rotation.y = Math.PI;

    // Click marker
    const marker = new THREE.Mesh(
        new THREE.RingGeometry(0.25, 0.38, 24),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
    );
    marker.rotation.x = -Math.PI / 2;
    marker.position.y = 0.05;
    scene.add(marker);
    let markerLife = 0;

    // ---------------------------------------------------------------
    // Plots
    // ---------------------------------------------------------------
    const plots = [];
    const plotGroups = [];
    const furrowGeom = new THREE.BoxGeometry(PLOT_SIZE * 0.82, 0.03, 0.1);
    const furrowMat = new THREE.MeshLambertMaterial({ color: 0x4e342e });
    const texCache = {};

    function emojiTexture(emoji) {
        if (texCache[emoji]) return texCache[emoji];
        const cv = document.createElement('canvas');
        cv.width = cv.height = 128;
        const ctx = cv.getContext('2d');
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '96px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
        ctx.fillText(emoji, 64, 72);
        const t = new THREE.CanvasTexture(cv);
        texCache[emoji] = t;
        return t;
    }

    for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
            const idx = r * GRID_COLS + c;
            const m = FarmModels.createPlotMesh(PLOT_SIZE);
            const x = GRID_X0 + c * PLOT_GAP, z = GRID_Z0 + r * PLOT_GAP;
            m.group.position.set(x, 0, z);
            m.group.userData.plotIndex = idx;

            const furrows = new THREE.Group();
            for (let i = -1; i <= 1; i++) {
                const f = new THREE.Mesh(furrowGeom, furrowMat);
                f.position.set(0, 0.14, i * 0.38);
                furrows.add(f);
            }
            furrows.visible = false;
            m.group.add(furrows);

            const ind = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture('💧'), transparent: true, depthWrite: false }));
            ind.scale.set(0.5, 0.5, 0.5);
            ind.visible = false;
            scene.add(ind);

            scene.add(m.group);
            plotGroups.push(m.group);
            plots.push({ idx, r, c, x, z, mesh: m, furrows, indicator: ind, indicatorIcon: '💧', cropMesh: null, cropKey: '', sprinklerMesh: null, pop: 1 });
        }
    }

    function neighbors(idx) {
        const p = plots[idx], out = [];
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
            if (!dr && !dc) continue;
            const r = p.r + dr, c = p.c + dc;
            if (r >= 0 && r < GRID_ROWS && c >= 0 && c < GRID_COLS) out.push(r * GRID_COLS + c);
        }
        return out;
    }
    const hasSprinklerNear = idx => neighbors(idx).some(n => state.plots[n].sprinkler);

    function refreshPlot(p) {
        const d = state.plots[p.idx];
        p.mesh.soil.material = !d.tilled ? M.soilRaw : ((d.watered || state.raining) ? M.soilWet : M.soilDry);
        p.furrows.visible = d.tilled && !d.sprinkler;

        const key = d.crop ? d.crop + ':' + d.stage : '';
        if (p.cropKey !== key) {
            if (p.cropMesh) { p.mesh.group.remove(p.cropMesh); p.cropMesh = null; }
            if (key) {
                p.cropMesh = FarmModels.createCropMesh(d.crop, d.stage);
                p.cropMesh.traverse(o => { if (o.isMesh) o.castShadow = true; });
                p.cropMesh.position.y = 0.13;
                p.cropMesh.scale.setScalar(0.01);
                p.mesh.group.add(p.cropMesh);
                p.pop = 0;
            }
            p.cropKey = key;
        }

        if (d.sprinkler && !p.sprinklerMesh) {
            p.sprinklerMesh = FarmModels.createSprinklerMesh();
            p.sprinklerMesh.position.y = 0.13;
            p.mesh.group.add(p.sprinklerMesh);
        } else if (!d.sprinkler && p.sprinklerMesh) {
            p.mesh.group.remove(p.sprinklerMesh);
            p.sprinklerMesh = null;
        }
    }
    const refreshAllPlots = () => plots.forEach(refreshPlot);

    // ---------------------------------------------------------------
    // Actions
    // ---------------------------------------------------------------
    function checkAction(idx) {
        const d = state.plots[idx];
        const wet = d.watered || state.raining;
        if (d.crop && d.stage >= 3) return { ok: true, kind: 'harvest', text: 'Clique para colher!' };
        switch (state.tool) {
            case 'hoe':
                if (d.sprinkler) return { ok: true, text: 'Recolher irrigador' };
                if (d.crop) return { ok: false, text: 'Já tem uma planta aqui' };
                if (!d.tilled) return { ok: true, text: 'Arar a terra' };
                return { ok: false, text: 'Já está arado' };
            case 'water':
                if (d.sprinkler) return { ok: false, text: 'Isso é um irrigador' };
                if (!d.tilled) return { ok: false, text: 'Are a terra primeiro (1)' };
                if (wet) return { ok: false, text: 'Já está regado' };
                return { ok: true, text: 'Regar' };
            case 'seed': {
                const c = CROP_TYPES[state.seed];
                if (d.sprinkler || d.crop) return { ok: false, text: 'Canteiro ocupado' };
                if (!d.tilled) return { ok: false, text: 'Are a terra primeiro (1)' };
                const n = state.seeds[state.seed] || 0;
                if (n <= 0) return { ok: false, text: `Sem sementes de ${c.name} — compre na loja` };
                return { ok: true, text: `Plantar ${c.emoji} ${c.name} (${n})` };
            }
            case 'harvest':
                if (d.crop) return { ok: false, text: 'Ainda não está maduro' };
                return { ok: false, text: 'Nada para colher' };
            case 'fertilizer':
                if ((state.items.fertilizer || 0) <= 0) return { ok: false, text: 'Sem fertilizante — compre na loja' };
                if (!d.crop) return { ok: false, text: 'Precisa de uma planta crescendo' };
                return { ok: true, text: 'Fertilizar (+1 estágio)' };
            case 'sprinkler':
                if ((state.items.sprinkler || 0) <= 0) return { ok: false, text: 'Sem irrigadores — compre na loja' };
                if (d.crop || d.sprinkler) return { ok: false, text: 'Canteiro ocupado' };
                return { ok: true, text: 'Instalar irrigador' };
        }
        return { ok: false, text: '' };
    }

    function describePlot(idx) {
        const d = state.plots[idx];
        let title, status;
        if (d.sprinkler) { title = '🚿 Irrigador'; status = 'Rega os 8 canteiros vizinhos'; }
        else if (d.crop) {
            const c = CROP_TYPES[d.crop];
            title = `${c.emoji} ${c.name}`;
            status = d.stage >= 3 ? '✨ Pronto para colher!'
                : `Estágio ${d.stage + 1}/4 · ${(d.watered || state.raining) ? '💧 Regado' : '🏜️ Precisa de água'}`;
        } else if (d.tilled) { title = '🟫 Terra arada'; status = (d.watered || state.raining) ? 'Úmida — pronta para plantar' : 'Pronta para plantar'; }
        else { title = '🌿 Terra virgem'; status = 'Use a enxada para arar'; }
        return Object.assign({ title, status }, checkAction(idx));
    }

    function startSwing() { F.isSwinging = true; F.swingProgress = 0; }
    function faceTo(x, z) {
        const p = F.farmer.position;
        farmerTargetRot = Math.atan2(x - p.x, z - p.z);
    }

    function performAction(idx) {
        const p = plots[idx], d = state.plots[idx];
        faceTo(p.x, p.z);
        const chk = checkAction(idx);
        if (!chk.ok) { toast(chk.text, 'warn', true); return; }
        startSwing();

        if (d.crop && d.stage >= 3) { harvestPlot(p, d); return; }

        switch (state.tool) {
            case 'hoe':
                if (d.sprinkler) {
                    d.sprinkler = false;
                    state.items.sprinkler = (state.items.sprinkler || 0) + 1;
                    toast('🚿 Irrigador recolhido', 'info');
                } else {
                    d.tilled = true;
                    addXP(1);
                }
                farmAudio.playHoe();
                particles.spawnDirtPuff(p.x, 0.15, p.z);
                break;
            case 'water':
                d.watered = true;
                farmAudio.playWater();
                particles.spawnWaterSplash(p.x, 0.25, p.z);
                break;
            case 'seed':
                state.seeds[state.seed]--;
                d.crop = state.seed; d.stage = 0; d.growth = 0;
                farmAudio.playPlant();
                particles.spawnDirtPuff(p.x, 0.15, p.z);
                addXP(2);
                if (state.seeds[state.seed] <= 0) {
                    const next = Object.keys(state.seeds).find(k => state.seeds[k] > 0);
                    if (next) state.seed = next;
                }
                break;
            case 'fertilizer':
                state.items.fertilizer--;
                d.stage = Math.min(3, d.stage + 1); d.growth = 0;
                farmAudio.playPlant();
                particles.spawnHarvestSparkles(p.x, 0.2, p.z, 0xce93d8);
                break;
            case 'sprinkler':
                state.items.sprinkler--;
                d.sprinkler = true;
                farmAudio.playCoin();
                particles.spawnSprinklerSpray(p.x, 0.1, p.z);
                break;
        }
        refreshPlot(p);
        updateUI();
    }

    function harvestPlot(p, d) {
        const c = CROP_TYPES[d.crop];
        state.harvest[d.crop] = (state.harvest[d.crop] || 0) + 1;
        state.stats.harvested++;
        farmAudio.playHarvest();
        particles.spawnHarvestSparkles(p.x, 0.3, p.z);
        floatText(`+1 ${c.emoji}`, p.x, 1.3, p.z, '');
        setTimeout(() => floatText(`+${c.xp} XP`, p.x, 1.1, p.z, 'xp'), 220);
        d.crop = null; d.stage = 0; d.growth = 0; d.watered = hasSprinklerNear(p.idx);
        addXP(c.xp);
        refreshPlot(p);
        updateUI();
        save();
    }

    function petSheep() {
        farmAudio.playPet();
        const sp = world.sheep.group.position;
        for (let i = 0; i < 3; i++) setTimeout(() => floatText('❤️', sp.x + (Math.random() - 0.5) * 0.8, 1.5, sp.z, 'heart'), i * 160);
        sheepHop = 0.6;
        if (state.sheepDay !== state.day) {
            state.sheepDay = state.day;
            const bonus = 15 + state.level * 5;
            addCoins(bonus);
            floatText(`+${bonus} 🪙`, sp.x, 2.0, sp.z, 'coin');
            toast(`🐑 A Pipoca adorou o carinho e te deu lã! +${bonus} moedas`, 'gold');
        }
    }

    // ---------------------------------------------------------------
    // Economy / Progress
    // ---------------------------------------------------------------
    const xpNeeded = lvl => Math.floor(80 * Math.pow(lvl, 1.4));

    function addCoins(n) {
        state.coins += n;
        if (n > 0) state.stats.earned += n;
        const box = $('coins-box');
        box.classList.remove('bump'); void box.offsetWidth; box.classList.add('bump');
        updateUI();
    }

    function addXP(n) {
        state.xp += n;
        while (state.xp >= xpNeeded(state.level)) {
            state.xp -= xpNeeded(state.level);
            state.level++;
            onLevelUp();
        }
        updateUI();
    }

    function onLevelUp() {
        farmAudio.playLevelUp();
        const fp = F.farmer.position;
        particles.spawnHarvestSparkles(fp.x, 1.5, fp.z, 0xffd54f);
        particles.spawnHarvestSparkles(fp.x, 1.5, fp.z, 0x81d4fa);
        const unlocks = [
            ...Object.values(CROP_TYPES).filter(c => c.unlockLevel === state.level).map(c => c.emoji + ' ' + c.name),
            ...Object.values(FARM_ITEMS).filter(i => i.unlockLevel === state.level).map(i => i.emoji + ' ' + i.name)
        ];
        toast(`🎉 Nível ${state.level}!` + (unlocks.length ? ` Desbloqueado: ${unlocks.join(', ')}` : ''), 'gold');
    }

    function getQuest() {
        if (state.questIdx < VILLAGE_QUESTS.length) return VILLAGE_QUESTS[state.questIdx];
        if (!state.randomQuest) {
            const pool = Object.values(CROP_TYPES).filter(c => c.unlockLevel <= state.level);
            const c = pool[Math.floor(Math.random() * pool.length)];
            const amount = 3 + Math.floor(Math.random() * 4);
            const titles = ['Pedido do Mercado', 'Encomenda da Vizinha', 'Cesta da Feira', 'Banquete do Prefeito', 'Piquenique na Praça'];
            state.randomQuest = {
                id: 'rq_' + Date.now(),
                title: titles[Math.floor(Math.random() * titles.length)],
                description: `Entregue ${amount}x ${c.name} ${c.emoji} para a vila.`,
                targetCrop: c.id, targetAmount: amount,
                rewardCoins: Math.round(c.sellPrice * amount * 1.6),
                rewardXP: Math.round(c.xp * amount * 1.2)
            };
        }
        return state.randomQuest;
    }

    function questReady() {
        const q = getQuest();
        if (!q) return false;
        if (q.targetCrop) return (state.harvest[q.targetCrop] || 0) >= q.targetAmount;
        if (q.targetResource) return (state.resources[q.targetResource] || 0) >= q.targetAmount;
        return false;
    }

    function deliverQuest() {
        const q = getQuest();
        if (!questReady()) return;
        if (q.targetCrop) state.harvest[q.targetCrop] -= q.targetAmount;
        if (q.targetResource) state.resources[q.targetResource] -= q.targetAmount;
        farmAudio.playCoin();
        setTimeout(() => farmAudio.playLevelUp(), 200);
        toast(`📜 "${q.title}" concluído! +${q.rewardCoins} 🪙 +${q.rewardXP} XP`, 'gold');
        if (state.questIdx < VILLAGE_QUESTS.length) state.questIdx++;
        else state.randomQuest = null;
        addCoins(q.rewardCoins);
        addXP(q.rewardXP);
        renderOpenPanel();
        save();
    }

    // ---------------------------------------------------------------
    // Day cycle
    // ---------------------------------------------------------------
    let dayF = 1, isNight = false;

    function newDay() {
        state.day++;
        state.raining = Math.random() < 0.22;
        particles.setRain(state.raining);
        if (state.raining) state.plots.forEach(d => { if (d.tilled) d.watered = true; });

        // Mining nodes respawn every morning
        respawnMineNodes();

        // Reset animal daily collections
        if (state.dailyAnimals) {
            state.dailyAnimals.chicken = false;
            state.dailyAnimals.cow = false;
        }

        // Silo bonus seeds
        if (state.buildings && state.buildings.silo) {
            state.seeds.carrot = (state.seeds.carrot || 0) + 2;
            toast('🌾 Seu Silo forneceu +2 Sementes de Cenoura!', 'gold');
        }

        toast(`📅 Dia ${state.day}` + (state.raining ? ' — 🌧️ Chuva! Suas plantas estão sendo regadas.' : ' — ☀️ Céu limpo!'), 'info');
        refreshAllPlots();
        refreshBuildings();
        updateUI();
        save();
    }

    function applyLighting() {
        const ang = (state.time - 0.25) * Math.PI * 2;
        const h = Math.sin(ang);
        dayF = THREE.MathUtils.clamp(h * 2.2 + 0.35, 0, 1);
        const sunsetF = THREE.MathUtils.clamp(1 - Math.abs(h) * 3.5, 0, 1);
        isNight = dayF < 0.35;

        if (inHouse) {
            scene.background.setHex(0x1f1715);
            scene.fog.color.setHex(0x1f1715);
            sun.position.set(INTERIOR_ORIGIN.x + 2, 12, INTERIOR_ORIGIN.z + 5);
            sun.target.position.set(INTERIOR_ORIGIN.x, 0, INTERIOR_ORIGIN.z);
            sun.color.setHex(0xffe6cc);
            sun.intensity = 0.52;
            hemi.intensity = 0.58;
            ambient.intensity = 0.28;
            interiorLight.intensity = 1.05;
            lantern.intensity = 0;
            stars.material.opacity = 0;
            if (interiorData && interiorData.windows) {
                const winHex = isNight ? 0x1a237e : (state.raining ? 0x90a4ae : 0xb3e5fc);
                interiorData.windows.forEach(m => m.color.setHex(winHex));
            }
            return;
        }

        interiorLight.intensity = 0;
        sun.target.position.set(0, 0, 0);

        const sky = COLORS.skyNight.clone().lerp(COLORS.skyDay, dayF).lerp(COLORS.skySunset, sunsetF * 0.5);
        if (state.raining) sky.lerp(COLORS.skyRain, 0.55 * dayF);
        scene.background.copy(sky);
        scene.fog.color.copy(sky);

        if (h >= -0.05) {
            sun.position.set(Math.cos(ang) * 30, 8 + Math.max(h, 0) * 30, 10);
            sun.color.copy(COLORS.sunDay).lerp(COLORS.sunSet, sunsetF);
            sun.intensity = 0.25 + 0.85 * dayF;
        } else {
            sun.position.set(-Math.cos(ang) * 30, 8 + (-h) * 30, 10);
            sun.color.copy(COLORS.moon);
            sun.intensity = 0.28;
        }
        if (state.raining) sun.intensity *= 0.6;
        hemi.intensity = 0.25 + 0.45 * dayF;
        ambient.intensity = 0.12 + 0.1 * dayF;
        lantern.intensity = (1 - dayF) * 1.8;
        stars.material.opacity = state.raining ? 0 : (1 - dayF);
        cloudMat.color.copy(COLORS.cloudNight).lerp(COLORS.cloudDay, dayF);
        if (state.raining) cloudMat.color.multiplyScalar(0.75);
    }

    function updateDayCycle(dt) {
        state.time += dt / DAY_LENGTH;
        if (state.time >= 1) { state.time -= 1; newDay(); }
    }

    function sleep() {
        if (!(state.time >= 0.75 || state.time < 0.2)) {
            toast('😴 Ainda é cedo para dormir! Volte depois das 18:00.', 'warn', true);
            return;
        }
        const fade = $('fade-overlay');
        fade.classList.add('on');
        setTimeout(() => {
            let grown = 0;
            state.plots.forEach((d, i) => {
                if (d.crop && d.stage < 3 && (d.watered || state.raining || hasSprinklerNear(i))) {
                    d.stage++; d.growth = 0; d.watered = hasSprinklerNear(i); grown++;
                }
            });
            const passMidnight = state.time >= 0.75;
            state.time = 0.25;
            if (passMidnight) newDay();
            refreshAllPlots();
            fade.classList.remove('on');
            if (grown) setTimeout(() => toast(`🌙 Enquanto você dormia, ${grown} planta(s) cresceram!`, 'info'), 400);
        }, 900);
    }

    // ---------------------------------------------------------------
    // Updates
    // ---------------------------------------------------------------
    function updateCrops(dt) {
        for (const p of plots) {
            const d = state.plots[p.idx];
            if (!d.crop || d.stage >= 3) continue;
            if (!(d.watered || state.raining)) continue;
            d.growth += dt;
            if (d.growth >= CROP_TYPES[d.crop].stageDuration) {
                d.growth = 0;
                d.stage++;
                if (!state.raining && !hasSprinklerNear(p.idx)) d.watered = false;
                if (d.stage === 3) particles.spawnHarvestSparkles(p.x, 0.4, p.z, 0xc5e1a5);
                refreshPlot(p);
            }
        }
    }

    let sprinklerTimer = 0;
    function updateSprinklers(dt) {
        sprinklerTimer += dt;
        if (sprinklerTimer < 4) return;
        sprinklerTimer = 0;
        state.plots.forEach((d, i) => {
            if (!d.sprinkler) return;
            particles.spawnSprinklerSpray(plots[i].x, 0.1, plots[i].z);
            neighbors(i).forEach(n => {
                const nd = state.plots[n];
                if (nd.tilled && !nd.watered) { nd.watered = true; refreshPlot(plots[n]); }
            });
        });
    }

    const keys = {};
    let moveTarget = null;
    let footTimer = 0;

    function walkTo(x, z, reach, onArrive, follow) {
        const p = F.farmer.position;
        if (Math.hypot(x - p.x, z - p.z) <= reach) { moveTarget = null; if (onArrive) onArrive(); return; }
        moveTarget = { x, z, reach, onArrive, follow, stall: 0, lastDist: Infinity };
        marker.position.set(x, 0.05, z);
        markerLife = 1;
    }

    function lerpAngle(a, b, t) {
        const TAU = Math.PI * 2;
        const d = ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI;
        return a + d * t;
    }

    function resolveCollisions(pos) {
        if (inHouse && interiorData) {
            const minX = INTERIOR_ORIGIN.x - interiorData.halfW + 0.48;
            const maxX = INTERIOR_ORIGIN.x + interiorData.halfW - 0.48;
            const minZ = INTERIOR_ORIGIN.z - interiorData.halfD + 0.48;
            const maxZ = INTERIOR_ORIGIN.z + interiorData.halfD - 0.38;
            pos.x = THREE.MathUtils.clamp(pos.x, minX, maxX);
            pos.z = THREE.MathUtils.clamp(pos.z, minZ, maxZ);

            for (const item of state.houseFurniture) {
                const def = FURNITURE_TYPES[item.id];
                if (!def || def.walkable || !def.radius) continue;
                const fx = INTERIOR_ORIGIN.x + item.x;
                const fz = INTERIOR_ORIGIN.z + item.z;
                const dx = pos.x - fx, dz = pos.z - fz, dist = Math.hypot(dx, dz);
                const minDist = def.radius + 0.25;
                if (dist < minDist) {
                    const k = minDist / (dist || 0.001);
                    pos.x = THREE.MathUtils.clamp(fx + dx * k, minX, maxX);
                    pos.z = THREE.MathUtils.clamp(fz + dz * k, minZ, maxZ);
                }
            }
            return;
        }
        for (const c of COLLIDERS) {
            const dx = pos.x - c.x, dz = pos.z - c.z, dist = Math.hypot(dx, dz);
            if (dist < c.r) { const k = c.r / (dist || 0.001); pos.x = c.x + dx * k; pos.z = c.z + dz * k; }
        }
        if (Math.abs(pos.x) < 6.3 && pos.z < -7.0 && pos.z > -8.0) pos.z = pos.z > -7.5 ? -7.0 : -8.0;
        const r = Math.hypot(pos.x, pos.z);
        if (r > 39.0) { pos.x *= 39.0 / r; pos.z *= 39.0 / r; }
    }

    function updateFarmer(dt) {
        const pos = F.farmer.position;
        let mx = 0, mz = 0, moving = false;
        if (keys['w'] || keys['arrowup']) mz -= 1;
        if (keys['s'] || keys['arrowdown']) mz += 1;
        if (keys['a'] || keys['arrowleft']) mx -= 1;
        if (keys['d'] || keys['arrowright']) mx += 1;

        if (mx || mz) {
            moveTarget = null;
            const len = Math.hypot(mx, mz); mx /= len; mz /= len; moving = true;
        } else if (moveTarget) {
            if (moveTarget.follow) { const f = moveTarget.follow(); moveTarget.x = f.x; moveTarget.z = f.z; }
            const dx = moveTarget.x - pos.x, dz = moveTarget.z - pos.z, dist = Math.hypot(dx, dz);
            if (dist <= moveTarget.reach) {
                const cb = moveTarget.onArrive; moveTarget = null; if (cb) cb();
            } else {
                moveTarget.stall = (moveTarget.lastDist - dist < 0.005) ? moveTarget.stall + dt : 0;
                moveTarget.lastDist = dist;
                if (moveTarget.stall > 0.6) moveTarget = null;
                else { mx = dx / dist; mz = dz / dist; moving = true; }
            }
        }

        if (moving) {
            const speed = 4.6;
            pos.x += mx * speed * dt;
            pos.z += mz * speed * dt;
            farmerTargetRot = Math.atan2(mx, mz);
            resolveCollisions(pos);
        }
        F.farmer.rotation.y = lerpAngle(F.farmer.rotation.y, farmerTargetRot, 1 - Math.pow(0.0005, dt));

        // Animation
        if (moving) {
            F.walkCycle += dt * 11;
            const s = Math.sin(F.walkCycle);
            F.legL.rotation.x = s * 0.6; F.legR.rotation.x = -s * 0.6;
            F.armL.rotation.x = -s * 0.5;
            if (!F.isSwinging) F.armR.rotation.x = s * 0.5;
            pos.y = Math.abs(Math.sin(F.walkCycle)) * 0.06;
            footTimer += dt;
            if (footTimer > 0.36) { footTimer = 0; farmAudio.playFootstep(); }
        } else {
            F.legL.rotation.x *= 0.8; F.legR.rotation.x *= 0.8; F.armL.rotation.x *= 0.8;
            if (!F.isSwinging) F.armR.rotation.x *= 0.8;
            pos.y *= 0.8;
            F.torso.scale.y = 1 + Math.sin(elapsed * 2.5) * 0.015; // breathing
        }
        if (F.isSwinging) {
            F.swingProgress += dt / 0.42;
            F.armR.rotation.x = -Math.sin(Math.min(F.swingProgress, 1) * Math.PI) * 1.7;
            if (F.swingProgress >= 1) F.isSwinging = false;
        }
    }

    function setFarmerToolModel() {
        const show = TOOL_MODEL[state.tool];
        Object.keys(F.tools).forEach(k => { F.tools[k].visible = (k === show); });
    }

    // Sheep wandering
    const sheep = world.sheep;
    let sheepTarget = null, sheepWait = 2, sheepHop = 0;
    function updateSheep(dt) {
        const g = sheep.group;
        sheep.animTimer += dt;
        if (!sheepTarget) {
            sheepWait -= dt;
            if (sheepWait <= 0) {
                const a = Math.random() * Math.PI * 2, r = Math.random() * 4.5;
                sheepTarget = { x: 8 + Math.cos(a) * r, z: 8 + Math.sin(a) * r };
            }
        }
        let walking = false;
        if (sheepTarget) {
            const dx = sheepTarget.x - g.position.x, dz = sheepTarget.z - g.position.z, d = Math.hypot(dx, dz);
            if (d < 0.1) { sheepTarget = null; sheepWait = 2 + Math.random() * 4; }
            else {
                g.position.x += dx / d * 0.9 * dt;
                g.position.z += dz / d * 0.9 * dt;
                g.rotation.y = lerpAngle(g.rotation.y, Math.atan2(dx, dz), 1 - Math.pow(0.01, dt));
                walking = true;
            }
        }
        const t = sheep.animTimer * 9;
        sheep.legs.forEach((l, i) => { l.rotation.x = walking ? Math.sin(t + (i % 2) * Math.PI) * 0.45 : l.rotation.x * 0.85; });
        sheep.body.position.y = walking ? Math.abs(Math.sin(t)) * 0.04 : Math.sin(sheep.animTimer * 2) * 0.015;
        sheep.head.rotation.x = walking ? 0 : Math.sin(sheep.animTimer * 0.8) * 0.15 + 0.1;
        if (sheepHop > 0) {
            sheepHop -= dt;
            g.position.y = Math.abs(Math.sin(sheepHop * 15)) * 0.35 * (sheepHop / 0.6);
        } else g.position.y = 0;
    }

    let smokeTimer = 0;
    function updateWorldAnim(dt) {
        world.windmillRotor.rotation.z += dt * (state.raining ? 1.4 : 0.8);
        smokeTimer += dt;
        if (smokeTimer > 0.45) { smokeTimer = 0; particles.spawnSmokePuff(chimneyPos.x, chimneyPos.y, chimneyPos.z); }
        clouds.forEach(c => { c.position.x += c.userData.speed * dt; if (c.position.x > 85) c.position.x = -85; });
        if (markerLife > 0) {
            markerLife -= dt * 1.6;
            marker.material.opacity = Math.max(0, markerLife) * 0.8;
            marker.scale.setScalar(1 + (1 - markerLife) * 0.8);
        }

        // Wobble hit mine nodes
        mineNodes.forEach(n => {
            if (n.hitWobble > 0) {
                n.hitWobble = Math.max(0, n.hitWobble - dt * 2.5);
                const w = Math.sin(n.hitWobble * 28) * n.hitWobble * 0.25;
                n.mesh.scale.set(1 + w, 1 - w, 1 + w);
            }
        });

        // Animated chickens pecking
        if (chickensList && chickensList.length) {
            chickensList.forEach((ch, idx) => {
                const t = elapsed * 3.5 + idx * 1.8;
                ch.rotation.x = Math.max(0, Math.sin(t)) * 0.38;
            });
        }

        // Animated cow Mimosa gentle chewing & ear wiggle
        if (cowObj) {
            cowObj.rotation.y = Math.sin(elapsed * 0.9) * 0.08;
        }

        // Indoor animations (fireplace flame, trophy gem, exit sign)
        if (inHouse) {
            if (exitSprite) {
                exitSprite.position.y = 0.92 + Math.sin(elapsed * 3.0) * 0.08;
            }
            placedFurnitureMeshes.forEach(m => {
                if (m.userData.flame && m.userData.flame.visible) {
                    const s = 0.9 + Math.sin(elapsed * 14) * 0.14;
                    m.userData.flame.scale.set(1, s, 1);
                    if (m.userData.fireLight) m.userData.fireLight.intensity = 1.05 + Math.sin(elapsed * 11) * 0.25;
                }
                if (m.userData.gem) {
                    m.userData.gem.rotation.y += dt * 1.8;
                    m.userData.gem.position.y = 1.32 + Math.sin(elapsed * 3) * 0.04;
                }
            });
        }
    }

    const easeOutBack = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

    let hoverIdx = -1, focusIdx = -1;
    function updatePlotsAnim(dt) {
        for (const p of plots) {
            const d = state.plots[p.idx];
            if (p.cropMesh) {
                if (p.pop < 1) { p.pop = Math.min(1, p.pop + dt * 3.5); p.cropMesh.scale.setScalar(Math.max(0.01, easeOutBack(p.pop))); }
                p.cropMesh.rotation.z = Math.sin(elapsed * 1.8 + p.idx) * (d.stage >= 3 ? 0.05 : 0.03);
            }
            if (p.sprinklerMesh) p.sprinklerMesh.rotation.y += dt * 3;

            let icon = null;
            if (d.crop) {
                if (d.stage >= 3) icon = CROP_TYPES[d.crop].emoji;
                else if (!(d.watered || state.raining)) icon = '💧';
            }
            if (icon) {
                if (p.indicatorIcon !== icon) { p.indicator.material.map = emojiTexture(icon); p.indicator.material.needsUpdate = true; p.indicatorIcon = icon; }
                const h = d.stage >= 3 ? CROP_HEIGHT[d.crop] : 0.85;
                p.indicator.position.set(p.x, h + Math.sin(elapsed * 3 + p.idx) * 0.08, p.z);
                p.indicator.scale.setScalar(d.stage >= 3 ? 0.7 : 0.45);
                p.indicator.visible = true;
            } else p.indicator.visible = false;

            const hl = p.mesh.highlight;
            const target = hoverIdx >= 0 ? hoverIdx : focusIdx;
            if (p.idx === target) {
                const chk = checkAction(p.idx);
                hl.visible = true;
                hl.material.color.setHex(chk.kind === 'harvest' ? 0xffd54f : (chk.ok ? 0x9be15d : 0xff7a59));
                hl.material.opacity = 0.65 + Math.sin(elapsed * 6) * 0.25;
            } else hl.visible = false;
        }
    }

    function findFocusPlot() {
        if (inHouse) return -1;
        const pos = F.farmer.position, rot = F.farmer.rotation.y;
        const px = pos.x + Math.sin(rot) * 0.9, pz = pos.z + Math.cos(rot) * 0.9;
        let best = -1, bestD = 1.0;
        for (const p of plots) {
            const d = Math.hypot(p.x - px, p.z - pz);
            if (d < bestD) { bestD = d; best = p.idx; }
        }
        return best;
    }

    // Camera
    let zoom = 1;
    const camOffset = new THREE.Vector3(0, 12.5, 12.5);
    const camTarget = new THREE.Vector3(0, 0, 0);
    let introAngle = 0;
    function updateCamera(dt) {
        const k = 1 - Math.pow(0.002, dt);
        const target = inHouse ? new THREE.Vector3(
            THREE.MathUtils.lerp(INTERIOR_ORIGIN.x, F.farmer.position.x, 0.35),
            0,
            THREE.MathUtils.lerp(INTERIOR_ORIGIN.z, F.farmer.position.z, 0.35)
        ) : F.farmer.position;
        camTarget.lerp(target, k);
        const zScale = inHouse ? zoom * 0.72 : zoom;
        const desired = camTarget.clone().addScaledVector(camOffset, zScale);
        camera.position.lerp(desired, k);
        camera.lookAt(camTarget.x, camTarget.y + 0.6, camTarget.z);
    }

    // Floating texts
    const floats = [];
    const floatLayer = $('float-layer');
    function floatText(text, x, y, z, cls) {
        const el = document.createElement('div');
        el.className = 'float-text ' + (cls || '');
        el.textContent = text;
        floatLayer.appendChild(el);
        floats.push({ el, pos: new THREE.Vector3(x, y, z), life: 0 });
    }
    const tmpV = new THREE.Vector3();
    function updateFloats(dt) {
        for (let i = floats.length - 1; i >= 0; i--) {
            const f = floats[i];
            f.life += dt;
            f.pos.y += dt * 0.9;
            tmpV.copy(f.pos).project(camera);
            const sx = (tmpV.x * 0.5 + 0.5) * window.innerWidth, sy = (-tmpV.y * 0.5 + 0.5) * window.innerHeight;
            f.el.style.transform = `translate(-50%,-50%) translate(${sx}px,${sy}px) scale(${Math.min(1, f.life * 6)})`;
            f.el.style.opacity = 1 - Math.max(0, (f.life - 0.8) / 0.6);
            if (f.life > 1.4) { f.el.remove(); floats.splice(i, 1); }
        }
    }

    // ---------------------------------------------------------------
    // Input
    // ---------------------------------------------------------------
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    function setRay(e) {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
    }
    function pickMineNode() {
        const activeMeshes = mineNodes.filter(n => n.active).map(n => n.mesh);
        const hits = raycaster.intersectObjects(activeMeshes, true);
        if (!hits.length) return null;
        let o = hits[0].object;
        while (o) {
            if (o.userData.mineNodeId) {
                return mineNodes.find(n => n.id === o.userData.mineNodeId);
            }
            o = o.parent;
        }
        return null;
    }

    function pickBuilding() {
        const bMeshes = Object.values(builtMeshes);
        if (!bMeshes.length) return null;
        const hits = raycaster.intersectObjects(bMeshes, true);
        if (!hits.length) return null;
        let o = hits[0].object;
        while (o) {
            if (o.userData.buildingId) return o.userData.buildingId;
            o = o.parent;
        }
        return null;
    }

    function pickCottage() {
        if (!currentHouseMesh || inHouse) return false;
        const hits = raycaster.intersectObject(currentHouseMesh, true);
        return hits.length > 0;
    }

    function pickExitMat() {
        if (!inHouse || !interiorData || !interiorData.doormat) return false;
        const hits = raycaster.intersectObject(interiorData.doormat, true);
        return hits.length > 0;
    }

    function pickPlacedFurniture() {
        if (!inHouse || !placedFurnitureMeshes.length) return -1;
        const hits = raycaster.intersectObjects(placedFurnitureMeshes, true);
        if (!hits.length) return -1;
        let o = hits[0].object;
        while (o) {
            if (o.userData.placedIdx !== undefined) return o.userData.placedIdx;
            o = o.parent;
        }
        return -1;
    }

    function mineNode(node) {
        if (!node.active) return;
        faceTo(node.x, node.z);

        const isStump = node.type === 'stump';
        if (isStump) {
            if (state.tool !== 'axe') setTool('axe');
            farmAudio.playAxe();
            particles.spawnWoodChips(node.x, 0.4, node.z);
        } else {
            if (state.tool !== 'pickaxe') setTool('pickaxe');
            farmAudio.playPickaxe();
            particles.spawnStoneChips(node.x, 0.4, node.z, node.def.color);
        }

        startSwing();
        node.hitWobble = 0.4;
        node.hp -= 1;

        if (node.hp <= 0) {
            node.active = false;
            node.mesh.visible = false;
            if (isStump) {
                farmAudio.playAxe();
            } else {
                farmAudio.playRockBreak();
                if (node.type === 'diamond' || node.type === 'gold') farmAudio.playGem();
            }

            // Drops
            node.def.drops.forEach(drop => {
                const count = drop.min + Math.floor(Math.random() * (drop.max - drop.min + 1));
                state.resources[drop.id] = (state.resources[drop.id] || 0) + count;
                const rDef = RESOURCE_TYPES[drop.id];
                floatText(`+${count} ${rDef ? rDef.emoji : ''}`, node.x, 1.4, node.z, 'coin');
            });

            // XP & Stats
            addXP(node.def.xp);
            floatText(`+${node.def.xp} XP`, node.x, 1.1, node.z, 'xp');
            state.stats.mined = (state.stats.mined || 0) + 1;
            updateUI();
            save();
        } else {
            floatText(`HP: ${node.hp}/${node.maxHp}`, node.x, 1.2, node.z, '');
        }
    }

    function collectChickenEggs() {
        if (!state.buildings.chicken_coop) return;
        if (state.dailyAnimals.chicken) {
            toast('🐔 As galinhas já botaram ovos hoje! Volte amanhã cedo.', 'info', true);
            return;
        }
        state.dailyAnimals.chicken = true;
        const count = 3;
        state.resources.egg = (state.resources.egg || 0) + count;
        farmAudio.playChicken();
        const spot = BUILDING_SPOTS.chicken_coop;
        particles.spawnHarvestSparkles(spot.x, 1.2, spot.z, 0xffeb3b);
        floatText(`+${count} 🥚`, spot.x, 1.6, spot.z, 'coin');
        toast(`🥚 Você recolheu ${count} ovos fresquinhos do galinheiro!`, 'gold');
        updateUI();
        save();
    }

    function collectCowMilk() {
        if (!state.buildings.cow_barn) return;
        if (state.dailyAnimals.cow) {
            toast('🐄 A Mimosa já foi ordenhada hoje! Volte amanhã cedo.', 'info', true);
            return;
        }
        state.dailyAnimals.cow = true;
        const count = 2;
        state.resources.milk = (state.resources.milk || 0) + count;
        farmAudio.playCow();
        const spot = BUILDING_SPOTS.cow_barn;
        particles.spawnHarvestSparkles(spot.x, 1.5, spot.z, 0xffffff);
        floatText(`+${count} 🥛`, spot.x, 1.8, spot.z, 'coin');
        toast(`🥛 Você ordenhou ${count} baldes de leite cremoso da Mimosa!`, 'gold');
        updateUI();
        save();
    }

    renderer.domElement.addEventListener('pointerdown', e => {
        if (!started || e.button !== 0) return;
        setRay(e);

        if (inHouse) {
            if (placingFurnitureId) {
                const pt = new THREE.Vector3();
                if (raycaster.ray.intersectPlane(groundPlane, pt)) {
                    const sx = Math.round((pt.x - INTERIOR_ORIGIN.x) * 2) / 2;
                    const sz = Math.round((pt.z - INTERIOR_ORIGIN.z) * 2) / 2;
                    updatePlacementValidation(sx, sz);
                }
                placeFurnitureHere();
                return;
            }
            if (pickExitMat()) {
                walkTo(INTERIOR_ORIGIN.x, INTERIOR_ORIGIN.z + interiorData.halfD - 0.85, 1.0, () => exitHouse());
                return;
            }
            const fIdx = pickPlacedFurniture();
            if (fIdx >= 0) {
                const item = state.houseFurniture[fIdx];
                const fx = INTERIOR_ORIGIN.x + item.x, fz = INTERIOR_ORIGIN.z + item.z;
                if (state.tool === 'build') {
                    walkTo(fx, fz, 1.8, () => pickupFurniture(fIdx));
                } else {
                    walkTo(fx, fz, 1.6, () => interactWithFurniture(fIdx));
                }
                return;
            }
            const pt = new THREE.Vector3();
            if (raycaster.ray.intersectPlane(groundPlane, pt)) walkTo(pt.x, pt.z, 0.1);
            return;
        }

        if (pickSheep()) {
            walkTo(sheep.group.position.x, sheep.group.position.z, 1.6, () => { faceTo(sheep.group.position.x, sheep.group.position.z); petSheep(); },
                () => sheep.group.position);
            return;
        }
        const mNode = pickMineNode();
        if (mNode) {
            walkTo(mNode.x, mNode.z, 1.5, () => mineNode(mNode));
            return;
        }
        const bId = pickBuilding();
        if (bId) {
            const spot = BUILDING_SPOTS[bId];
            if (bId === 'chicken_coop') {
                walkTo(spot.x, spot.z, 2.0, () => collectChickenEggs());
            } else if (bId === 'cow_barn') {
                walkTo(spot.x, spot.z, 2.2, () => collectCowMilk());
            } else {
                toast(`ℹ️ ${BUILDING_TYPES[bId].name}`, 'info');
            }
            return;
        }
        if (pickCottage()) {
            const distHouse = Math.hypot(F.farmer.position.x + 10, F.farmer.position.z - 8);
            if (distHouse < 4.5) enterHouse();
            else walkTo(-10, 8, 4.0, () => enterHouse());
            return;
        }
        const idx = pickPlot();
        if (idx >= 0) { walkTo(plots[idx].x, plots[idx].z, 1.15, () => performAction(idx)); return; }
        const pt = new THREE.Vector3();
        if (raycaster.ray.intersectPlane(groundPlane, pt)) walkTo(pt.x, pt.z, 0.1);
    });

    renderer.domElement.addEventListener('contextmenu', e => {
        if (!started || !inHouse) return;
        e.preventDefault();
        if (placingFurnitureId) { cancelPlacing(); return; }
        setRay(e);
        const fIdx = pickPlacedFurniture();
        if (fIdx >= 0) pickupFurniture(fIdx);
    });

    const tooltip = $('tooltip');
    renderer.domElement.addEventListener('pointermove', e => {
        if (!started) return;
        setRay(e);

        if (inHouse) {
            hoverIdx = -1;
            if (placingFurnitureId) {
                tooltip.classList.add('hidden');
                renderer.domElement.style.cursor = 'crosshair';
                const pt = new THREE.Vector3();
                if (raycaster.ray.intersectPlane(groundPlane, pt)) {
                    const sx = Math.round((pt.x - INTERIOR_ORIGIN.x) * 2) / 2;
                    const sz = Math.round((pt.z - INTERIOR_ORIGIN.z) * 2) / 2;
                    updatePlacementValidation(sx, sz);
                }
            } else if (pickExitMat()) {
                tooltip.innerHTML = `<b>🚪 Saída</b><span class="act">👉 Clique para voltar à fazenda</span>`;
                tooltip.classList.remove('hidden');
                renderer.domElement.style.cursor = 'pointer';
            } else {
                const fIdx = pickPlacedFurniture();
                if (fIdx >= 0) {
                    const item = state.houseFurniture[fIdx];
                    const def = FURNITURE_TYPES[item.id];
                    const act = state.tool === 'build'
                        ? '🔨 Clique para guardar no depósito'
                        : `👉 ${def.interactiveHint} <br><small style="opacity:0.7">(Botão direito ou Martelo guarda o móvel)</small>`;
                    tooltip.innerHTML = `<b>${def.emoji} ${def.name}</b><span class="act">${act}</span>`;
                    tooltip.classList.remove('hidden');
                    renderer.domElement.style.cursor = 'pointer';
                } else {
                    tooltip.classList.add('hidden');
                    renderer.domElement.style.cursor = 'default';
                }
            }
            tooltip.style.left = e.clientX + 'px';
            tooltip.style.top = e.clientY + 'px';
            return;
        }

        if (pickSheep()) {
            hoverIdx = -1;
            tooltip.innerHTML = `<b>🐑 Pipoca</b><span class="act">${state.sheepDay !== state.day ? 'Clique para fazer carinho (bônus diário!)' : 'Clique para fazer carinho'}</span>`;
            tooltip.classList.remove('hidden');
            renderer.domElement.style.cursor = 'pointer';
        } else {
            const mNode = pickMineNode();
            if (mNode) {
                hoverIdx = -1;
                const toolName = mNode.type === 'stump' ? '🪓 Machado' : '⛏️ Picareta';
                tooltip.innerHTML = `<b>${mNode.def.name}</b><br>Vida: ${mNode.hp}/${mNode.maxHp}<span class="act">Clique para golpear com ${toolName}</span>`;
                tooltip.classList.remove('hidden');
                renderer.domElement.style.cursor = 'pointer';
            } else {
                const bId = pickBuilding();
                if (bId) {
                    hoverIdx = -1;
                    const bDef = BUILDING_TYPES[bId];
                    let actText = 'Estrutura construída';
                    if (bId === 'chicken_coop') actText = state.dailyAnimals.chicken ? 'Galinhas descansando' : '👉 Clique para recolher ovos!';
                    if (bId === 'cow_barn') actText = state.dailyAnimals.cow ? 'Mimosa alimentada' : '👉 Clique para ordenhar leite!';
                    tooltip.innerHTML = `<b>${bDef.emoji} ${bDef.name}</b><br>${bDef.description}<span class="act">${actText}</span>`;
                    tooltip.classList.remove('hidden');
                    renderer.domElement.style.cursor = 'pointer';
                } else if (pickCottage()) {
                    hoverIdx = -1;
                    const hTier = state.houseTier === 1 ? 'Cabana Rústica' : (state.houseTier === 2 ? 'Chalé com Varanda' : 'Mansão Rural');
                    tooltip.innerHTML = `<b>🏡 Sua Casa (${hTier})</b><span class="act">🚪 Clique para entrar na casinha (ou tecla C para obras)</span>`;
                    tooltip.classList.remove('hidden');
                    renderer.domElement.style.cursor = 'pointer';
                } else {
                    hoverIdx = pickPlot();
                    if (hoverIdx >= 0) {
                        const info = describePlot(hoverIdx);
                        tooltip.innerHTML = `<b>${info.title}</b><br>${info.status}<span class="act ${info.ok ? '' : 'bad'}">${info.ok ? '👉 ' : '✋ '}${info.text}</span>`;
                        tooltip.classList.remove('hidden');
                        renderer.domElement.style.cursor = 'pointer';
                    } else {
                        tooltip.classList.add('hidden');
                        renderer.domElement.style.cursor = 'default';
                    }
                }
            }
        }
        tooltip.style.left = e.clientX + 'px';
        tooltip.style.top = e.clientY + 'px';
    });
    renderer.domElement.addEventListener('pointerleave', () => { hoverIdx = -1; tooltip.classList.add('hidden'); });

    renderer.domElement.addEventListener('wheel', e => {
        zoom = THREE.MathUtils.clamp(zoom + Math.sign(e.deltaY) * 0.1, 0.55, 2.2);
    }, { passive: true });

    window.addEventListener('keydown', e => {
        if (!started) return;
        const k = e.key.toLowerCase();
        keys[k] = true;
        if (k.startsWith('arrow') || k === ' ') e.preventDefault();
        if (k.length === 1 && k >= '1' && k <= '8') {
            const tid = TOOLS[+k - 1].id;
            setTool(tid);
            if (tid === 'build') {
                if (inHouse) buildTab = 'furniture';
                togglePanel('build');
            }
        }
        if ((k === ' ' || k === 'e') && !e.repeat) {
            if (inHouse) {
                if (placingFurnitureId) placeFurnitureHere();
                else if (Math.hypot(F.farmer.position.x - INTERIOR_ORIGIN.x, F.farmer.position.z - (INTERIOR_ORIGIN.z + interiorData.halfD - 0.55)) < 1.5) exitHouse();
            } else {
                const idx = findFocusPlot();
                if (idx >= 0) performAction(idx);
                else if (Math.hypot(sheep.group.position.x - F.farmer.position.x, sheep.group.position.z - F.farmer.position.z) < 1.8) petSheep();
                else if (Math.hypot(F.farmer.position.x + 10, F.farmer.position.z - 8) < 4.5) enterHouse();
            }
        }
        if (k === 'r' && !e.repeat && placingFurnitureId) rotatePlacing();
        if (k === 'q') cycleSeed();
        if (k === 'b') togglePanel('shop');
        if (k === 'c') {
            if (inHouse) buildTab = 'furniture';
            togglePanel('build');
        }
        if (k === 'p') togglePanel('quests');
        if (k === 'i') togglePanel('barn');
        if (k === 'g' && !e.repeat) toggleGifRecording();
        if (k === 'escape') {
            if (placingFurnitureId) cancelPlacing();
            else closePanels();
        }
    });
    window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
    window.addEventListener('blur', () => { Object.keys(keys).forEach(k => keys[k] = false); });

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // ---------------------------------------------------------------
    // UI
    // ---------------------------------------------------------------
    let lastToast = '', lastToastTime = 0;
    function toast(msg, type = 'ok', throttle = false) {
        const now = performance.now();
        if (throttle && msg === lastToast && now - lastToastTime < 1500) return;
        lastToast = msg; lastToastTime = now;
        const el = document.createElement('div');
        el.className = 'toast ' + type;
        el.textContent = msg;
        const c = $('toast-container');
        c.appendChild(el);
        while (c.children.length > 4) c.firstChild.remove();
        setTimeout(() => el.remove(), 3100);
    }

    function setTool(id) {
        state.tool = id;
        if (id === 'seed' && (state.seeds[state.seed] || 0) <= 0) {
            const next = Object.keys(state.seeds).find(k => state.seeds[k] > 0);
            if (next) state.seed = next;
        }
        setFarmerToolModel();
        updateUI();
    }

    function cycleSeed() {
        const avail = Object.keys(CROP_TYPES).filter(k => (state.seeds[k] || 0) > 0);
        if (!avail.length) { toast('Você não tem sementes — visite a loja (B)', 'warn', true); return; }
        const i = avail.indexOf(state.seed);
        state.seed = avail[(i + 1) % avail.length];
        if (state.tool !== 'seed') setTool('seed'); else updateUI();
    }

    function renderToolbar() {
        const counts = {
            seed: state.seeds[state.seed] || 0,
            fertilizer: state.items.fertilizer || 0,
            sprinkler: state.items.sprinkler || 0
        };
        $('toolbar').innerHTML = TOOLS.map((t, i) => {
            const iconHtml = t.icon ? t.icon : (t.id === 'seed' ? CROP_TYPES[state.seed].emoji : t.emoji);
            const cnt = counts[t.id] !== undefined ? `<span class="count">${counts[t.id]}</span>` : '';
            return `<button class="tool-slot ${state.tool === t.id ? 'active' : ''}" data-tool="${t.id}" id="tool-${t.id}">
                <span class="key">${i + 1}</span>${iconHtml}${cnt}<span class="tip">${t.name}</span></button>`;
        }).join('');

        const bar = $('seed-bar');
        if (state.tool === 'seed') {
            bar.classList.remove('hidden');
            bar.innerHTML = Object.values(CROP_TYPES).filter(c => c.unlockLevel <= state.level || state.seeds[c.id] > 0).map(c => {
                const n = state.seeds[c.id] || 0;
                return `<button class="seed-btn ${state.seed === c.id ? 'active' : ''}" data-seed="${c.id}" ${n <= 0 ? 'disabled' : ''}>
                    <span class="em">${c.emoji}</span>${c.name}<b>${n}</b></button>`;
            }).join('') + `<button class="seed-btn shop-link" data-open-shop="1">🛒 Comprar</button>`;
        } else bar.classList.add('hidden');
    }

    $('toolbar').addEventListener('click', e => {
        const b = e.target.closest('[data-tool]');
        if (b) {
            const tid = b.dataset.tool;
            setTool(tid);
            if (tid === 'build') togglePanel('build');
        }
    });
    $('seed-bar').addEventListener('click', e => {
        const b = e.target.closest('[data-seed]');
        if (b && !b.disabled) { state.seed = b.dataset.seed; updateUI(); }
        if (e.target.closest('[data-open-shop]')) togglePanel('shop');
    });

    function updateHUD() {
        $('coin-count').textContent = state.coins;
        $('level-num').textContent = state.level;
        const need = xpNeeded(state.level);
        const pct = Math.min(100, (state.xp / need) * 100);
        $('xp-fill').style.width = pct + '%';
        $('xp-text').textContent = `${state.xp} / ${need} XP`;
        $('level-badge').style.setProperty('--xp', pct + '%');
        $('day-label').textContent = `Dia ${state.day}`;
        $('quest-badge').hidden = !questReady();
        updateClock();
    }
    function updateClock() {
        const hours = state.time * 24;
        const hh = Math.floor(hours), mm = Math.floor((hours - hh) * 6) * 10;
        $('clock-label').textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
        $('weather-icon').textContent = state.raining ? '🌧️' : (isNight ? '🌙' : (state.time < 0.3 || state.time > 0.7 ? '🌅' : '☀️'));
        $('btn-sleep').classList.toggle('glow', state.time >= 0.75 || state.time < 0.2);
    }

    function updateUI() {
        updateHUD();
        renderToolbar();
        renderOpenPanel();
    }

    // Panels
    let openPanel = null, shopTab = 'seeds', buildTab = 'house';

    function togglePanel(name) {
        if (openPanel === name) { closePanels(); return; }
        closePanels();
        openPanel = name;
        $('panel-' + name).classList.remove('hidden');
        $('panel-backdrop').classList.remove('hidden');
        renderOpenPanel();
        farmAudio.playNote(660, 0.12, 'sine', 0.1);
    }

    function closePanels() {
        ['shop', 'quests', 'barn', 'build'].forEach(n => $('panel-' + n).classList.add('hidden'));
        $('panel-backdrop').classList.add('hidden');
        openPanel = null;
    }

    function renderOpenPanel() {
        if (openPanel === 'shop') renderShop();
        else if (openPanel === 'quests') renderQuests();
        else if (openPanel === 'barn') renderBarn();
        else if (openPanel === 'build') renderBuild();
    }

    // ---------------------------------------------------------------
    // Build & Construction System
    // ---------------------------------------------------------------
    function checkCanAfford(cost) {
        if (!cost) return false;
        if (cost.coins && state.coins < cost.coins) return false;
        if (cost.wood && (state.resources.wood || 0) < cost.wood) return false;
        if (cost.stone && (state.resources.stone || 0) < cost.stone) return false;
        if (cost.copper && (state.resources.copper || 0) < cost.copper) return false;
        if (cost.iron && (state.resources.iron || 0) < cost.iron) return false;
        if (cost.gold && (state.resources.gold || 0) < cost.gold) return false;
        if (cost.diamond && (state.resources.diamond || 0) < cost.diamond) return false;
        return true;
    }

    function deductCost(cost) {
        if (cost.coins) state.coins -= cost.coins;
        if (cost.wood) state.resources.wood -= cost.wood;
        if (cost.stone) state.resources.stone -= cost.stone;
        if (cost.copper) state.resources.copper -= cost.copper;
        if (cost.iron) state.resources.iron -= cost.iron;
        if (cost.gold) state.resources.gold -= cost.gold;
        if (cost.diamond) state.resources.diamond -= cost.diamond;
    }

    function renderCostChips(cost) {
        let chips = [];
        if (cost.coins) {
            const ok = state.coins >= cost.coins;
            chips.push(`<span class="cost-chip ${ok ? 'ok' : 'missing'}">🪙 ${state.coins}/${cost.coins}</span>`);
        }
        ['wood', 'stone', 'copper', 'iron', 'gold', 'diamond'].forEach(resKey => {
            if (cost[resKey]) {
                const have = state.resources[resKey] || 0;
                const need = cost[resKey];
                const rDef = RESOURCE_TYPES[resKey];
                chips.push(`<span class="cost-chip ${have >= need ? 'ok' : 'missing'}">${rDef ? rDef.emoji : ''} ${have}/${need}</span>`);
            }
        });
        return chips.join('');
    }

    function renderBuild() {
        document.querySelectorAll('#panel-build .tab').forEach(t => t.classList.toggle('active', t.dataset.tab === buildTab));
        const el = $('build-content');
        let html = '';

        if (buildTab === 'house') {
            const tierName = state.houseTier === 1 ? 'Cabana Rústica' : (state.houseTier === 2 ? 'Chalé com Varanda' : 'Mansão Rural');
            html += `<div class="card">
                <div class="em" style="font-size:2.6rem;">🚪</div>
                <div class="info">
                    <h3>Interior da Casa (${tierName})</h3>
                    <p>Entre na sua casinha para descansar na cama, cozinhar e decorar com móveis!</p>
                </div>
                <div class="actions" style="display:flex; gap:6px; flex-wrap:wrap;">
                    ${inHouse
                        ? `<button class="btn" data-exit-house="1">🚪 Sair</button>`
                        : `<button class="btn gold" data-enter-house="1">🚪 Entrar em Casa</button>`}
                    <button class="btn" data-go-furniture="1">🛋️ Móveis</button>
                </div>
            </div>`;

            const nextTier = state.houseTier + 1;
            if (nextTier > 3) {
                html += `<div class="quest-card" style="text-align:center;">
                    <div class="em big" style="font-size:3.5rem;">🏰</div>
                    <h3>Mansão Rural Suprema</h3>
                    <p>Sua casa atingiu a perfeição máxima! Dois andares com varanda panorâmica, lareira e acabamento nobre de grande fazendeiro.</p>
                    <span class="badge-built" style="align-self:center;">⭐ Nível Máximo Atingido</span>
                </div>`;
            } else {
                const bDef = nextTier === 2 ? BUILDING_TYPES.house_tier2 : BUILDING_TYPES.house_tier3;
                const canAfford = checkCanAfford(bDef.cost);
                html += `<div class="card">
                    <div class="em" style="font-size:2.8rem;">${bDef.emoji}</div>
                    <div class="info">
                        <h3>Melhoria: ${bDef.name}</h3>
                        <p>${bDef.description} (Aumenta também o espaço interno!)</p>
                        <div class="cost-chips">${renderCostChips(bDef.cost)}</div>
                    </div>
                    <div class="actions">
                        <button class="btn gold" data-build-house="${nextTier}" ${canAfford ? '' : 'disabled'}>
                            🔨 Melhorar Casa
                        </button>
                    </div>
                </div>`;
            }
        } else if (buildTab === 'furniture') {
            if (!state.furnitureInv) state.furnitureInv = {};
            const invItems = Object.keys(state.furnitureInv).filter(id => state.furnitureInv[id] > 0 && FURNITURE_TYPES[id]);
            if (invItems.length) {
                html += `<div class="furn-inv-bar">
                    <div class="furn-inv-title">📦 Móveis prontos no depósito (clique para posicionar na casa):</div>
                    <div class="furn-inv-list">
                        ${invItems.map(id => {
                            const f = FURNITURE_TYPES[id];
                            return `<button class="furn-inv-btn" data-place-furn="${id}">${f.emoji} ${f.name} <b>x${state.furnitureInv[id]}</b> · 📍 Colocar</button>`;
                        }).join('')}
                    </div>
                </div>`;
            }

            html += Object.values(FURNITURE_TYPES).map(f => {
                const owned = state.furnitureInv[f.id] || 0;
                const canCraft = f.craftCost ? checkCanAfford(f.craftCost) : false;
                const canBuy = f.buyPrice ? state.coins >= f.buyPrice : false;

                return `<div class="card">
                    <div class="em">${f.emoji}</div>
                    <div class="info">
                        <h3>${f.name} ${owned > 0 ? `<small style="color:#2f855a;">(🎒 ${owned})</small>` : ''}</h3>
                        <p>${f.description}</p>
                        <span class="badge-hint">✨ ${f.interactiveHint}</span>
                        ${f.craftCost ? `<div class="cost-chips">${renderCostChips(f.craftCost)}</div>` : ''}
                    </div>
                    <div class="actions furn-actions">
                        ${f.craftCost ? `<button class="btn" data-craft-furn="${f.id}" ${canCraft ? '' : 'disabled'}>🛠️ Craftar</button>` : ''}
                        ${f.buyPrice ? `<button class="btn gold" data-buy-furn="${f.id}" ${canBuy ? '' : 'disabled'}>🪙 Comprar ${f.buyPrice}</button>` : ''}
                        ${owned > 0 ? `<button class="btn" style="border-color:#48bb78; color:#276749;" data-place-furn="${f.id}">📍 Colocar</button>` : ''}
                    </div>
                </div>`;
            }).join('');
        } else {
            const list = Object.values(BUILDING_TYPES).filter(b => b.category === buildTab);
            html = list.map(bDef => {
                const isBuilt = state.buildings[bDef.id];
                const locked = state.level < bDef.unlockLevel;
                const canAfford = checkCanAfford(bDef.cost);

                return `<div class="card ${locked ? 'locked' : ''}">
                    <div class="em">${bDef.emoji}</div>
                    <div class="info">
                        <h3>${bDef.name}</h3>
                        <p>${bDef.description}</p>
                        ${isBuilt ? '<span class="badge-built">✓ Construído</span>' : `<div class="cost-chips">${renderCostChips(bDef.cost)}</div>`}
                    </div>
                    <div class="actions">
                        ${locked ? `<span class="lock">🔒 Nível ${bDef.unlockLevel}</span>` :
                          (isBuilt ? '<button class="btn" disabled>Instalado</button>' :
                          `<button class="btn gold" data-build-id="${bDef.id}" ${canAfford ? '' : 'disabled'}>🔨 Construir</button>`)}
                    </div>
                </div>`;
            }).join('');
        }
        el.innerHTML = html;
    }

    $('panel-build').addEventListener('click', e => {
        const tab = e.target.closest('[data-tab]');
        if (tab) { buildTab = tab.dataset.tab; renderBuild(); return; }

        if (e.target.closest('[data-enter-house]')) { enterHouse(); return; }
        if (e.target.closest('[data-exit-house]')) { exitHouse(); return; }
        if (e.target.closest('[data-go-furniture]')) { buildTab = 'furniture'; renderBuild(); return; }

        const pf = e.target.closest('[data-place-furn]');
        if (pf) { startPlacingFurniture(pf.dataset.placeFurn); return; }

        const cf = e.target.closest('[data-craft-furn]');
        if (cf && !cf.disabled) {
            const id = cf.dataset.craftFurn;
            const f = FURNITURE_TYPES[id];
            if (f && f.craftCost && checkCanAfford(f.craftCost)) {
                deductCost(f.craftCost);
                if (!state.furnitureInv) state.furnitureInv = {};
                state.furnitureInv[id] = (state.furnitureInv[id] || 0) + 1;
                farmAudio.playBuild();
                toast(`🛠️ Você craftou: ${f.emoji} ${f.name}!`, 'gold');
                addXP(20);
                updateUI();
                save();
            }
            return;
        }

        const bf = e.target.closest('[data-buy-furn]');
        if (bf && !bf.disabled) {
            const id = bf.dataset.buyFurn;
            const f = FURNITURE_TYPES[id];
            if (f && f.buyPrice && state.coins >= f.buyPrice) {
                state.coins -= f.buyPrice;
                if (!state.furnitureInv) state.furnitureInv = {};
                state.furnitureInv[id] = (state.furnitureInv[id] || 0) + 1;
                farmAudio.playCoin();
                toast(`🪙 Você comprou: ${f.emoji} ${f.name}!`, 'gold');
                updateUI();
                save();
            }
            return;
        }

        const bh = e.target.closest('[data-build-house]');
        if (bh && !bh.disabled) {
            const nextTier = +bh.dataset.buildHouse;
            const bDef = nextTier === 2 ? BUILDING_TYPES.house_tier2 : BUILDING_TYPES.house_tier3;
            if (checkCanAfford(bDef.cost)) {
                deductCost(bDef.cost);
                state.houseTier = nextTier;
                refreshBuildings();
                farmAudio.playBuild();
                particles.spawnConstructionBurst(-10, 1.5, 8);
                toast(`🏡 Parabéns! Sua casa foi melhorada para: ${bDef.name}!`, 'gold');
                addXP(80 * nextTier);
                updateUI();
                save();
            }
            return;
        }

        const bi = e.target.closest('[data-build-id]');
        if (bi && !bi.disabled) {
            const bId = bi.dataset.buildId;
            const bDef = BUILDING_TYPES[bId];
            if (checkCanAfford(bDef.cost)) {
                deductCost(bDef.cost);
                state.buildings[bId] = true;
                refreshBuildings();
                farmAudio.playBuild();
                const spot = BUILDING_SPOTS[bId];
                if (spot) particles.spawnConstructionBurst(spot.x, 1.0, spot.z);
                toast(`🔨 ${bDef.name} construído com sucesso!`, 'gold');
                addXP(60);
                updateUI();
                save();
            }
            return;
        }
    });

    // ---------------------------------------------------------------
    // Shop System (Seeds, Equipment & Selling Harvests & Minerals)
    // ---------------------------------------------------------------
    function renderShop() {
        document.querySelectorAll('#panel-shop .tab').forEach(t => t.classList.toggle('active', t.dataset.tab === shopTab));
        const el = $('shop-content');
        let html = '';
        if (shopTab === 'seeds') {
            html = Object.values(CROP_TYPES).map(c => {
                const locked = state.level < c.unlockLevel;
                const owned = state.seeds[c.id] || 0;
                return `<div class="card ${locked ? 'locked' : ''}">
                    <div class="em">${c.emoji}</div>
                    <div class="info"><h3>Semente de ${c.name}</h3><p>${c.description}</p>
                        <div class="meta"><span>⏱️ ${Math.round(c.stageDuration * 3)}s</span><span>💰 Vende ${c.sellPrice}</span><span>⭐ ${c.xp} XP</span><span>🎒 ${owned}</span></div></div>
                    <div class="actions">${locked ? `<span class="lock">🔒 Nível ${c.unlockLevel}</span>` :
                        `<button class="btn" data-buy-seed="${c.id}" data-qty="1" ${state.coins < c.seedPrice ? 'disabled' : ''}>🪙 ${c.seedPrice}</button>
                         <button class="btn gold" data-buy-seed="${c.id}" data-qty="5" ${state.coins < c.seedPrice * 5 ? 'disabled' : ''}>x5 · ${c.seedPrice * 5}</button>`}</div>
                </div>`;
            }).join('');
        } else if (shopTab === 'items') {
            html = Object.values(FARM_ITEMS).map(it => {
                const locked = state.level < it.unlockLevel;
                return `<div class="card ${locked ? 'locked' : ''}">
                    <div class="em">${it.emoji}</div>
                    <div class="info"><h3>${it.name}</h3><p>${it.description}</p><div class="meta"><span>🎒 ${state.items[it.id] || 0}</span></div></div>
                    <div class="actions">${locked ? `<span class="lock">🔒 Nível ${it.unlockLevel}</span>` :
                        `<button class="btn" data-buy-item="${it.id}" ${state.coins < it.price ? 'disabled' : ''}>🪙 ${it.price}</button>`}</div>
                </div>`;
            }).join('');
        } else {
            const cropEntries = Object.keys(state.harvest).filter(k => state.harvest[k] > 0);
            const resEntries = Object.keys(state.resources).filter(k => state.resources[k] > 0);

            if (!cropEntries.length && !resEntries.length) {
                html = `<div class="empty">🧺 Seu celeiro está vazio.<br>Colha plantas ou minere recursos na pedreira para vender aqui!</div>`;
            } else {
                let total = 0;
                cropEntries.forEach(k => total += state.harvest[k] * CROP_TYPES[k].sellPrice);
                resEntries.forEach(k => total += state.resources[k] * RESOURCE_TYPES[k].sellPrice);

                html = `<div class="sell-all"><span>Total à venda: 🪙 ${total}</span><button class="btn gold" data-sell-all="1">Vender Tudo</button></div>`;

                if (cropEntries.length) {
                    html += `<div style="font-weight:800; margin:8px 0 2px 4px; color:var(--text-muted);">🌾 Colheitas da Fazenda:</div>` +
                        cropEntries.map(k => {
                            const c = CROP_TYPES[k], n = state.harvest[k];
                            return `<div class="card"><div class="em">${c.emoji}</div>
                                <div class="info"><h3>${c.name} <small>x${n}</small></h3><p>🪙 ${c.sellPrice} cada</p></div>
                                <div class="actions"><button class="btn" data-sell="${k}" data-qty="1">Vender 1</button>
                                <button class="btn gold" data-sell="${k}" data-qty="${n}">Todos · ${n * c.sellPrice}</button></div></div>`;
                        }).join('');
                }

                if (resEntries.length) {
                    html += `<div style="font-weight:800; margin:14px 0 2px 4px; color:var(--text-muted);">⛏️ Minérios & Recursos:</div>` +
                        resEntries.map(k => {
                            const r = RESOURCE_TYPES[k], n = state.resources[k];
                            return `<div class="card"><div class="em">${r.emoji}</div>
                                <div class="info"><h3>${r.name} <small>x${n}</small></h3><p>🪙 ${r.sellPrice} cada</p></div>
                                <div class="actions"><button class="btn" data-sell-res="${k}" data-qty="1">Vender 1</button>
                                <button class="btn gold" data-sell-res="${k}" data-qty="${n}">Todos · ${n * r.sellPrice}</button></div></div>`;
                        }).join('');
                }
            }
        }
        el.innerHTML = html;
    }

    $('panel-shop').addEventListener('click', e => {
        const tab = e.target.closest('[data-tab]');
        if (tab) { shopTab = tab.dataset.tab; renderShop(); return; }
        const bs = e.target.closest('[data-buy-seed]');
        if (bs && !bs.disabled) {
            const c = CROP_TYPES[bs.dataset.buySeed], q = +bs.dataset.qty;
            if (state.coins >= c.seedPrice * q) {
                state.coins -= c.seedPrice * q;
                state.seeds[c.id] = (state.seeds[c.id] || 0) + q;
                if ((state.seeds[state.seed] || 0) <= 0) state.seed = c.id;
                farmAudio.playCoin();
                toast(`Comprou ${q}x semente de ${c.name} ${c.emoji}`);
                updateUI(); save();
            }
            return;
        }
        const bi = e.target.closest('[data-buy-item]');
        if (bi && !bi.disabled) {
            const it = FARM_ITEMS[bi.dataset.buyItem];
            if (state.coins >= it.price) {
                state.coins -= it.price;
                state.items[it.id] = (state.items[it.id] || 0) + 1;
                farmAudio.playCoin();
                toast(`Comprou ${it.emoji} ${it.name}`);
                updateUI(); save();
            }
            return;
        }
        const sl = e.target.closest('[data-sell]');
        if (sl) { sellCrop(sl.dataset.sell, +sl.dataset.qty); return; }
        const sr = e.target.closest('[data-sell-res]');
        if (sr) { sellResource(sr.dataset.sellRes, +sr.dataset.qty); return; }

        if (e.target.closest('[data-sell-all]')) {
            Object.keys(state.harvest).forEach(k => { if (state.harvest[k] > 0) sellCrop(k, state.harvest[k], true); });
            Object.keys(state.resources).forEach(k => { if (state.resources[k] > 0) sellResource(k, state.resources[k], true); });
            updateUI(); save();
        }
    });

    function sellCrop(id, qty, silent) {
        const n = Math.min(qty, state.harvest[id] || 0);
        if (n <= 0) return;
        const c = CROP_TYPES[id];
        state.harvest[id] -= n;
        const gain = n * c.sellPrice;
        farmAudio.playCoin();
        const fp = F.farmer.position;
        floatText(`+${gain} 🪙`, fp.x, 2.4, fp.z, 'coin');
        addCoins(gain);
        if (!silent) save();
    }

    function sellResource(id, qty, silent) {
        const n = Math.min(qty, state.resources[id] || 0);
        if (n <= 0) return;
        const r = RESOURCE_TYPES[id];
        state.resources[id] -= n;
        const gain = n * r.sellPrice;
        farmAudio.playCoin();
        const fp = F.farmer.position;
        floatText(`+${gain} 🪙`, fp.x, 2.4, fp.z, 'coin');
        addCoins(gain);
        if (!silent) save();
    }

    function renderQuests() {
        const q = getQuest();
        let have = 0, targetName = '', targetEmoji = '';

        if (q.targetCrop) {
            have = state.harvest[q.targetCrop] || 0;
            const c = CROP_TYPES[q.targetCrop];
            targetName = c.name;
            targetEmoji = c.emoji;
        } else if (q.targetResource) {
            have = state.resources[q.targetResource] || 0;
            const r = RESOURCE_TYPES[q.targetResource];
            targetName = r.name;
            targetEmoji = r.emoji;
        }

        const pct = Math.min(100, (have / q.targetAmount) * 100);
        const story = state.questIdx < VILLAGE_QUESTS.length ? `Pedido ${state.questIdx + 1} de ${VILLAGE_QUESTS.length}` : 'Pedido especial';
        $('quest-content').innerHTML = `
            <div class="quest-card">
                <div class="quest-top"><div class="em big">${targetEmoji}</div>
                    <div><small class="quest-step">${story}</small><h3>${q.title}</h3><p>${q.description}</p></div></div>
                <div class="qbar"><div class="qfill" style="width:${pct}%"></div><span>${Math.min(have, q.targetAmount)} / ${q.targetAmount} ${targetEmoji}</span></div>
                <div class="rewards"><span class="reward-chip">🪙 ${q.rewardCoins}</span><span class="reward-chip">⭐ ${q.rewardXP} XP</span></div>
                <button class="btn gold wide" id="btn-deliver" ${questReady() ? '' : 'disabled'}>${questReady() ? '📦 Entregar pedido' : 'Reúna mais itens para entregar'}</button>
            </div>`;
    }

    $('quest-content').addEventListener('click', e => { if (e.target.closest('#btn-deliver')) deliverQuest(); });

    function renderBarn() {
        const grid = (entries) => entries.length ? `<div class="inv-grid">${entries.join('')}</div>` : `<div class="empty small">Nada por aqui ainda</div>`;
        const seeds = Object.keys(state.seeds).filter(k => state.seeds[k] > 0)
            .map(k => `<div class="inv-item"><div class="em">${CROP_TYPES[k].emoji}</div><div class="n">${state.seeds[k]}</div><small>Sem. ${CROP_TYPES[k].name}</small></div>`);
        const crops = Object.keys(state.harvest).filter(k => state.harvest[k] > 0)
            .map(k => `<div class="inv-item"><div class="em">${CROP_TYPES[k].emoji}</div><div class="n">${state.harvest[k]}</div><small>${CROP_TYPES[k].name}</small></div>`);
        const res = Object.keys(state.resources).filter(k => state.resources[k] > 0)
            .map(k => `<div class="inv-item"><div class="em">${RESOURCE_TYPES[k].emoji}</div><div class="n">${state.resources[k]}</div><small>${RESOURCE_TYPES[k].name}</small></div>`);
        const items = Object.keys(state.items).filter(k => state.items[k] > 0)
            .map(k => `<div class="inv-item"><div class="em">${FARM_ITEMS[k].emoji}</div><div class="n">${state.items[k]}</div><small>${FARM_ITEMS[k].name}</small></div>`);
        const furns = Object.keys(state.furnitureInv || {}).filter(k => state.furnitureInv[k] > 0 && FURNITURE_TYPES[k])
            .map(k => `<div class="inv-item"><div class="em">${FURNITURE_TYPES[k].emoji}</div><div class="n">${state.furnitureInv[k]}</div><small>${FURNITURE_TYPES[k].name}</small></div>`);

        $('barn-content').innerHTML = `
            <div class="inv-section"><h4>🌱 Sementes</h4>${grid(seeds)}</div>
            <div class="inv-section"><h4>🧺 Colheitas</h4>${grid(crops)}</div>
            <div class="inv-section"><h4>⛏️ Minérios & Recursos</h4>${grid(res)}</div>
            <div class="inv-section"><h4>🧰 Itens & Equipamentos</h4>${grid(items)}</div>
            <div class="inv-section"><h4>🛋️ Móveis Guardados</h4>${grid(furns)}</div>
            <div class="stats-row">
                <span>🌾 Colhidas: <b>${state.stats.harvested}</b></span>
                <span>⛏️ Minadas: <b>${state.stats.mined || 0}</b></span>
                <span>💰 Ganhos: <b>${state.stats.earned}</b></span>
                <span>📅 Dia <b>${state.day}</b></span>
            </div>`;
    }

    $('btn-shop').addEventListener('click', () => togglePanel('shop'));
    $('btn-build').addEventListener('click', () => {
        if (inHouse) buildTab = 'furniture';
        togglePanel('build');
    });
    $('btn-quests').addEventListener('click', () => togglePanel('quests'));
    $('btn-barn').addEventListener('click', () => togglePanel('barn'));
    $('btn-exit-house').addEventListener('click', exitHouse);
    $('btn-open-furniture').addEventListener('click', () => { buildTab = 'furniture'; togglePanel('build'); });
    $('btn-rotate-place').addEventListener('click', rotatePlacing);
    $('btn-cancel-place').addEventListener('click', cancelPlacing);
    $('panel-backdrop').addEventListener('click', closePanels);
    document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closePanels));
    $('btn-sleep').addEventListener('click', sleep);
    $('btn-mute').addEventListener('click', () => {
        state.muted = farmAudio.toggleMute();
        $('btn-mute').textContent = state.muted ? '🔇' : '🔊';
    });

    // ---------------------------------------------------------------
    // In-Game GIF Recorder
    // ---------------------------------------------------------------
    const gifRecorder = new FarmGifRecorder({ fps: 15, maxDuration: 10, maxWidth: 640 });
    let gifEncoding = false;

    function toggleGifRecording() {
        if (gifEncoding) return;
        if (gifRecorder.recording) {
            finishGifRecording();
        } else {
            gifRecorder.start(renderer.domElement);
            $('btn-gif').classList.add('recording');
            $('gif-icon').textContent = '🔴';
            $('gif-label').textContent = '0.0s';
            toast('🎬 Gravando GIF (máx. 10s)! Clique em GIF ou aperte G para parar.', 'info');
        }
    }

    function finishGifRecording() {
        if (!gifRecorder.recording || gifEncoding) return;
        gifEncoding = true;
        $('btn-gif').classList.remove('recording');
        $('btn-gif').classList.add('encoding');
        $('gif-icon').textContent = '⏳';
        $('gif-label').textContent = 'Salvando...';
        toast('🎞️ Gerando GIF animado, aguarde um instante...', 'info');

        setTimeout(() => {
            try {
                const blob = gifRecorder.stopAndExport();
                if (blob) {
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `fazendinha-3d-${Date.now()}.gif`;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    setTimeout(() => URL.revokeObjectURL(url), 1500);
                    farmAudio.playCoin();
                    toast('✅ GIF da gameplay baixado com sucesso!', 'gold');
                }
            } catch (err) {
                console.error(err);
                toast('❌ Erro ao gerar GIF.', 'warn');
            } finally {
                gifEncoding = false;
                $('btn-gif').classList.remove('encoding');
                $('gif-icon').textContent = '🎬';
                $('gif-label').textContent = 'GIF';
            }
        }, 40);
    }

    $('btn-gif').addEventListener('click', toggleGifRecording);

    // ---------------------------------------------------------------
    // Save / Load
    // ---------------------------------------------------------------
    function save() {
        try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
    }
    function load() {
        try {
            const s = JSON.parse(localStorage.getItem(SAVE_KEY));
            if (s && Array.isArray(s.plots) && s.plots.length === GRID_COLS * GRID_ROWS) {
                const def = defaultState();
                const merged = Object.assign({}, def, s);
                merged.resources = Object.assign({}, def.resources, s.resources || {});
                merged.items = Object.assign({}, def.items, s.items || {});
                merged.buildings = Object.assign({}, def.buildings, s.buildings || {});
                merged.dailyAnimals = Object.assign({}, def.dailyAnimals, s.dailyAnimals || {});
                merged.stats = Object.assign({}, def.stats, s.stats || {});
                merged.furnitureInv = s.furnitureInv ? Object.assign({}, s.furnitureInv) : def.furnitureInv;
                merged.houseFurniture = Array.isArray(s.houseFurniture) ? s.houseFurniture : def.houseFurniture;
                return merged;
            }
        } catch (e) { /* ignore */ }
        return null;
    }
    window.addEventListener('beforeunload', () => { if (started) save(); });

    // ---------------------------------------------------------------
    // Start screen
    // ---------------------------------------------------------------
    const saved = load();
    if (saved) {
        $('btn-play').textContent = '▶ Continuar';
        $('btn-new').classList.remove('hidden');
    }

    function startGame(fresh) {
        state = fresh ? defaultState() : (saved || defaultState());
        inHouse = false;
        cancelPlacing();
        $('house-hud').classList.add('hidden');
        F.farmer.position.set(0, 0, 1.5);
        farmerTargetRot = Math.PI;
        farmAudio.init();
        farmAudio.isMuted = !!state.muted;
        $('btn-mute').textContent = state.muted ? '🔇' : '🔊';
        if (!state.muted) farmAudio.startMusic();
        particles.setRain(state.raining);
        refreshAllPlots();
        refreshBuildings();
        setFarmerToolModel();
        updateUI();
        $('start-screen').classList.add('fade');
        setTimeout(() => $('start-screen').classList.add('hidden'), 700);
        camTarget.copy(F.farmer.position);
        started = true;

        if (fresh || !saved) {
            setTimeout(() => toast('🌻 Bem-vindo(a) à sua fazendinha!', 'gold'), 600);
            setTimeout(() => toast('1️⃣ Use a Enxada para arar a terra', 'info'), 2600);
            setTimeout(() => toast('2️⃣ Regue 💧 e 3️⃣ plante sementes 🌱', 'info'), 5200);
            setTimeout(() => toast('🧺 Colha quando o ícone aparecer e venda na Loja!', 'info'), 7800);
        } else toast(`🌻 Bem-vindo(a) de volta! Dia ${state.day}`, 'gold');
    }
    $('btn-play').addEventListener('click', () => startGame(false));
    $('btn-new').addEventListener('click', () => {
        if (confirm('Começar um novo jogo? Seu progresso atual será perdido.')) startGame(true);
    });

    // ---------------------------------------------------------------
    // Main loop
    // ---------------------------------------------------------------
    const clock = new THREE.Clock();
    let elapsed = 0, saveTimer = 0, clockTimer = 0;
    function animate() {
        requestAnimationFrame(animate);
        const dt = Math.min(clock.getDelta(), 0.05);
        elapsed += dt;

        if (started) {
            updateFarmer(dt);
            updateDayCycle(dt);
            updateCrops(dt);
            updateSprinklers(dt);
            updateCamera(dt);
            focusIdx = findFocusPlot();
            clockTimer += dt;
            if (clockTimer > 0.5) { clockTimer = 0; updateClock(); }
            saveTimer += dt;
            if (saveTimer > 8) { saveTimer = 0; save(); }
        } else {
            introAngle += dt * 0.08;
            camera.position.set(Math.sin(introAngle) * 45, 22, Math.cos(introAngle) * 45);
            camera.lookAt(0, 0, 0);
        }
        applyLighting();
        updateSheep(dt);
        updateWorldAnim(dt);
        updatePlotsAnim(dt);
        particles.update(dt, isNight);
        updateFloats(dt);
        renderer.render(scene, camera);

        if (gifRecorder.recording) {
            const recState = gifRecorder.captureIfDue(renderer.domElement);
            $('gif-label').textContent = gifRecorder.getElapsedSeconds().toFixed(1) + 's';
            if (recState === 'limit') finishGifRecording();
        }
    }

    refreshAllPlots();
    animate();
})();
