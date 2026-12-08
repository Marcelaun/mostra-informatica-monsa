/**
 * Core Three.js Game Engine, World Generation, Action Camera, Combat Loop & UI Binding
 */

class Game {
    constructor() {
        this.container = document.body;
        this.canvas = document.getElementById('game-canvas');

        // Scene & Renderer
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0f1d);
        this.scene.fog = new THREE.FogExp2(0x0a0f1d, 0.0035);

        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // Camera & 3rd Person Controls
        this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camDistance = 7.5;
        this.camHeight = 3.2;
        this.camAngleX = 0; // horizontal orbit
        this.camAngleY = 0.25; // vertical tilt

        // Clock & Delta
        this.clock = new THREE.Clock();

        // Game Entities & State
        this.player = null;
        this.monsters = [];
        this.boss = null;
        this.selectedSpell = 'spark';
        this.isPaused = false;
        this.isGameOver = false;

        // Realm & Portal Multi-Dimensional System
        this.currentMap = 'vale';
        this.portals = [];
        this.mapEnvironmentGroup = new THREE.Group();
        this.ambientParticles = [];
        this.activeNearPortal = null;
        this.portalCooldown = 0;

        // Free Camera Mode
        this.isFreeCam = false;
        this.freeCamPos = new THREE.Vector3(0, 5, 12);
        this.freeCamYaw = 0;
        this.freeCamPitch = -0.2;
        this.isInventoryOpen = false;
        this.isSkillsOpen = false;
        this.isSkillsDrawerOpen = false;

        // Screen Shake
        this.shakeTimer = 0;
        this.shakeIntensity = 0;

        // Input States
        this.keys = {};
        this.mousePos = new THREE.Vector2();
        this.raycaster = new THREE.Raycaster();
        this.mouseLocked = false;

        // Managers
        this.soundEngine = window.soundEngine;
        this.spellManager = new SpellManager(this.scene, this.soundEngine);
        this.questManager = new QuestManager(this);
        window.questManager = this.questManager;

        // Minimap
        this.minimapCanvas = document.getElementById('minimap-canvas');
        this.minimapCtx = this.minimapCanvas ? this.minimapCanvas.getContext('2d') : null;

        // Init Sequence
        this.initLights();
        this.initWorld();
        this.initPlayer();
        this.initInputListeners();
        this.initUI();
        this.questManager.init();

        // Window resize
        window.addEventListener('resize', () => this.onWindowResize());

        // Start Loop
        this.animate = this.animate.bind(this);
        requestAnimationFrame(this.animate);
    }

    initLights() {
        // Celestial Sun
        this.sun = new THREE.DirectionalLight(0xe0f2fe, 1.3);
        this.sun.position.set(65, 90, 50);
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.width = 2048;
        this.sun.shadow.mapSize.height = 2048;
        this.sun.shadow.camera.near = 10;
        this.sun.shadow.camera.far = 250;
        this.sun.shadow.camera.left = -100;
        this.sun.shadow.camera.right = 100;
        this.sun.shadow.camera.top = 100;
        this.sun.shadow.camera.bottom = -100;
        this.sun.shadow.bias = -0.0005;
        this.scene.add(this.sun);

        // Ambient / Hemisphere Light
        this.hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x14532d, 0.65);
        this.scene.add(this.hemiLight);

        // Sanctuary Core Light
        this.sanctuaryLight = new THREE.PointLight(0x00f0ff, 2.5, 25);
        this.sanctuaryLight.position.set(0, 3, 0);
        this.scene.add(this.sanctuaryLight);
    }

    initWorld() {
        // 1. Cúpula Celestial Cósmica
        const skyGeo = new THREE.SphereGeometry(650, 32, 24);
        const skyMat = new THREE.MeshBasicMaterial({
            map: TextureGenerator.createSkyTexture(),
            side: THREE.BackSide,
            fog: false
        });
        this.skyDome = new THREE.Mesh(skyGeo, skyMat);
        this.scene.add(this.skyDome);

        // 2. Terreno Principal Expandido (Raio de 160 metros!)
        const groundGeo = new THREE.CircleGeometry(160, 64);
        const groundMat = new THREE.MeshStandardMaterial({
            map: TextureGenerator.createGrassTexture(),
            roughness: 0.85,
            metalness: 0.05,
            side: THREE.DoubleSide
        });
        this.ground = new THREE.Mesh(groundGeo, groundMat);
        this.ground.rotation.x = -Math.PI / 2;
        this.ground.receiveShadow = true;
        this.scene.add(this.ground);

        // 3. Terreno Distante (Raio de 450 metros)
        const outerGeo = new THREE.RingGeometry(158, 450, 48);
        const outerMat = new THREE.MeshStandardMaterial({
            color: 0x064e3b,
            roughness: 0.9,
            side: THREE.DoubleSide
        });
        this.outerGround = new THREE.Mesh(outerGeo, outerMat);
        this.outerGround.rotation.x = -Math.PI / 2;
        this.outerGround.position.y = -0.3;
        this.outerGround.receiveShadow = true;
        this.scene.add(this.outerGround);

        // 4. Barreira Mágica Arcana Translúcida (Raio de 155 metros)
        const barrierGeo = new THREE.CylinderGeometry(155, 155, 32, 48, 1, true);
        const barrierMat = new THREE.MeshBasicMaterial({
            map: TextureGenerator.createBarrierTexture(),
            transparent: true,
            opacity: 0.45,
            side: THREE.DoubleSide
        });
        this.barrier = new THREE.Mesh(barrierGeo, barrierMat);
        this.barrier.position.y = 16;
        this.scene.add(this.barrier);

        // 5. Círculo Rúnico do Santuário de Cura no Centro
        const runeGeo = new THREE.CircleGeometry(7.5, 32);
        const runeMat = new THREE.MeshBasicMaterial({
            map: TextureGenerator.createSanctuaryRuneTexture(),
            transparent: true,
            opacity: 0.9,
            side: THREE.DoubleSide
        });
        this.sanctuaryRune = new THREE.Mesh(runeGeo, runeMat);
        this.sanctuaryRune.rotation.x = -Math.PI / 2;
        this.sanctuaryRune.position.y = 0.05;
        this.scene.add(this.sanctuaryRune);

        // Inicializa o ambiente para o mapa inicial (Vale Místico)
        this.buildMapEnvironment(this.currentMap);
    }

    buildMapEnvironment(mapId) {
        // Limpa props anteriores
        while (this.mapEnvironmentGroup.children.length > 0) {
            const child = this.mapEnvironmentGroup.children[0];
            this.mapEnvironmentGroup.remove(child);
        }
        this.portals = [];
        this.ambientParticles = [];

        if (mapId === 'deserto') {
            this.buildDesertEnvironment();
        } else if (mapId === 'gelo') {
            this.buildIceEnvironment();
        } else if (mapId === 'espaco') {
            this.buildSpaceEnvironment();
        } else {
            this.buildValeEnvironment();
        }
    }

    buildValeEnvironment() {
        // Atmosfera
        this.scene.fog.color.setHex(0x0a0f1d);
        this.scene.fog.density = 0.0035;
        this.skyDome.material.map = TextureGenerator.createSkyTexture();
        this.skyDome.material.needsUpdate = true;
        this.ground.material.map = TextureGenerator.createGrassTexture();
        this.ground.material.needsUpdate = true;
        this.outerGround.material.color.setHex(0x064e3b);
        this.barrier.material.color.setHex(0x00f0ff);

        this.sun.color.setHex(0xe0f2fe);
        this.sun.intensity = 1.3;
        this.hemiLight.color.setHex(0x38bdf8);
        this.hemiLight.groundColor.setHex(0x14532d);
        this.sanctuaryRune.visible = true;

        // 4 Pilares Antigos no Centro
        for (let i = 0; i < 4; i++) {
            const angle = (i * Math.PI) / 2;
            const px = Math.cos(angle) * 8.5;
            const pz = Math.sin(angle) * 8.5;
            this.createAncientPillar(px, pz);
        }

        // Árvores e Cristais Flutuantes do Vale
        for (let i = 0; i < 60; i++) {
            const rad = 15 + Math.random() * 135;
            const ang = Math.random() * Math.PI * 2;
            const x = Math.cos(ang) * rad;
            const z = Math.sin(ang) * rad;
            if (Math.random() > 0.35) {
                this.createStylizedTree(x, z);
            } else {
                this.createFloatingCrystal(x, z);
            }
        }

        // Rochas da Barreira
        for (let i = 0; i < 48; i++) {
            const ang = (i / 48) * Math.PI * 2;
            const x = Math.cos(ang) * 155;
            const z = Math.sin(ang) * 155;
            this.createCliffRock(x, z);
        }

        // Portais Dimensionais no Vale Místico
        this.createPortal(38, 0, 'deserto', 'Deserto Escaldante', 0xf59e0b, '🏜️');
        this.createPortal(0, -38, 'gelo', 'Tundra Glacial', 0x00f0ff, '❄️');
        this.createPortal(-38, 0, 'espaco', 'Espaço Sideral', 0xa855f7, '🌌');
    }

    buildDesertEnvironment() {
        // Atmosfera Desértica Quente
        this.scene.fog.color.setHex(0x451a03);
        this.scene.fog.density = 0.0045;
        this.skyDome.material.map = TextureGenerator.createDesertSkyTexture();
        this.skyDome.material.needsUpdate = true;
        this.ground.material.map = TextureGenerator.createDesertSandTexture();
        this.ground.material.needsUpdate = true;
        this.outerGround.material.color.setHex(0x78350f);
        this.barrier.material.color.setHex(0xf59e0b);

        this.sun.color.setHex(0xfef08a);
        this.sun.intensity = 1.6;
        this.hemiLight.color.setHex(0xf59e0b);
        this.hemiLight.groundColor.setHex(0x78350f);
        this.sanctuaryRune.visible = false;

        // Grandes Pirâmides Antigas no Horizonte do Deserto
        this.createPyramid(70, 70, 38);
        this.createPyramid(-80, 60, 45);
        this.createPyramid(90, -70, 32);
        this.createPyramid(-75, -80, 50);

        // Obeliscos Faraônicos Rúnicos com Topo Dourado
        for (let i = 0; i < 14; i++) {
            const ang = (i / 14) * Math.PI * 2;
            const dist = 28 + Math.random() * 85;
            this.createObelisk(Math.cos(ang) * dist, Math.sin(ang) * dist);
        }

        // Cactos do Deserto (Saguaros Estilizados)
        for (let i = 0; i < 45; i++) {
            const rad = 14 + Math.random() * 130;
            const ang = Math.random() * Math.PI * 2;
            this.createCactus(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }

        // Ruínas e Rochas de Arenito
        for (let i = 0; i < 35; i++) {
            const rad = 20 + Math.random() * 125;
            const ang = Math.random() * Math.PI * 2;
            this.createCliffRock(Math.cos(ang) * rad, Math.sin(ang) * rad, 0x92400e);
        }

        // Partículas de Tempestade de Areia
        this.createAmbientParticles('deserto');

        // Portais do Deserto
        this.createPortal(0, 14, 'vale', 'Retornar ao Vale Místico', 0x10b981, '🌿');
        this.createPortal(38, -15, 'gelo', 'Tundra Glacial', 0x00f0ff, '❄️');
    }

    buildIceEnvironment() {
        // Atmosfera Glacial / Aurora Boreal
        this.scene.fog.color.setHex(0x082f49);
        this.scene.fog.density = 0.004;
        this.skyDome.material.map = TextureGenerator.createIceSkyTexture();
        this.skyDome.material.needsUpdate = true;
        this.ground.material.map = TextureGenerator.createIceGlacierTexture();
        this.ground.material.needsUpdate = true;
        this.outerGround.material.color.setHex(0x0c4a6e);
        this.barrier.material.color.setHex(0x00f0ff);

        this.sun.color.setHex(0xbae6fd);
        this.sun.intensity = 1.2;
        this.hemiLight.color.setHex(0x38bdf8);
        this.hemiLight.groundColor.setHex(0x082f49);
        this.sanctuaryRune.visible = false;

        // Icebergs Gigantescos e Picos Glaciais
        this.createGlacierPeak(65, 60, 42);
        this.createGlacierPeak(-75, 70, 48);
        this.createGlacierPeak(80, -65, 36);
        this.createGlacierPeak(-70, -75, 52);

        // Agulhas e Cristais de Gelo Flutuantes
        for (let i = 0; i < 28; i++) {
            const rad = 15 + Math.random() * 130;
            const ang = Math.random() * Math.PI * 2;
            this.createIceCrystalSpire(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }

        // Pinheiros Congelados com Neve
        for (let i = 0; i < 45; i++) {
            const rad = 16 + Math.random() * 125;
            const ang = Math.random() * Math.PI * 2;
            this.createFrostedPine(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }

        // Partículas de Nevasca / Blizzard
        this.createAmbientParticles('gelo');

        // Portais da Tundra Glacial
        this.createPortal(0, 14, 'vale', 'Retornar ao Vale Místico', 0x10b981, '🌿');
        this.createPortal(-38, -15, 'espaco', 'Espaço Sideral', 0xa855f7, '🌌');
    }

    buildSpaceEnvironment() {
        // Atmosfera do Espaço Cósmico Profundo
        this.scene.fog.color.setHex(0x030014);
        this.scene.fog.density = 0.003;
        this.skyDome.material.map = TextureGenerator.createSpaceSkyTexture();
        this.skyDome.material.needsUpdate = true;
        this.ground.material.map = TextureGenerator.createCosmicVoidTexture();
        this.ground.material.needsUpdate = true;
        this.outerGround.material.color.setHex(0x020617);
        this.barrier.material.color.setHex(0xa855f7);

        this.sun.color.setHex(0xa855f7);
        this.sun.intensity = 1.5;
        this.hemiLight.color.setHex(0x38bdf8);
        this.hemiLight.groundColor.setHex(0x1e1b4b);
        this.sanctuaryRune.visible = false;

        // Ilhas de Asteroides Flutuantes
        for (let i = 0; i < 8; i++) {
            const ang = (i / 8) * Math.PI * 2;
            const dist = 45 + Math.random() * 70;
            const alt = 8 + Math.random() * 18;
            this.createAsteroidIsland(Math.cos(ang) * dist, alt, Math.sin(ang) * dist, 12 + Math.random() * 10);
        }

        // Pilares de Cristais Cósmicos Anti-Gravidade
        for (let i = 0; i < 22; i++) {
            const rad = 15 + Math.random() * 125;
            const ang = Math.random() * Math.PI * 2;
            this.createCosmicCrystalCluster(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }

        // Partículas de Poeira Estelar / Stardust
        this.createAmbientParticles('espaco');

        // Portal de Retorno ao Vale Místico
        this.createPortal(0, 14, 'vale', 'Retornar ao Vale Místico', 0x10b981, '🌿');
    }

    createPortal(x, z, targetMap, label, colorHex, icon) {
        const portalGroup = new THREE.Group();
        portalGroup.position.set(x, 0, z);

        // Pilares Laterais de Pedra Rúnica
        const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.3 });
        const pLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 5.2, 8), pillarMat);
        pLeft.position.set(-2.2, 2.6, 0);
        portalGroup.add(pLeft);

        const pRight = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 5.2, 8), pillarMat);
        pRight.position.set(2.2, 2.6, 0);
        portalGroup.add(pRight);

        // Arco Rúnico Superior
        const archGeo = new THREE.TorusGeometry(2.2, 0.45, 8, 24, Math.PI);
        const archMesh = new THREE.Mesh(archGeo, pillarMat);
        archMesh.position.set(0, 5.0, 0);
        portalGroup.add(archMesh);

        // Vórtice Dimensional Rodopiante com Textura Procedural
        const hexStr = '#' + colorHex.toString(16).padStart(6, '0');
        const vortexGeo = new THREE.CircleGeometry(2.1, 32);
        const vortexMat = new THREE.MeshBasicMaterial({
            map: TextureGenerator.createPortalTexture(hexStr, '#ffffff'),
            transparent: true,
            opacity: 0.94,
            side: THREE.DoubleSide
        });
        const vortexMesh = new THREE.Mesh(vortexGeo, vortexMat);
        vortexMesh.position.set(0, 2.7, 0);
        portalGroup.add(vortexMesh);

        // Luz Radiante no Centro do Portal
        const portalLight = new THREE.PointLight(colorHex, 3.2, 16);
        portalLight.position.set(0, 2.8, 0.5);
        portalGroup.add(portalLight);

        // Runa Flutuante Acima do Portal
        const runeGeo = new THREE.OctahedronGeometry(0.55, 0);
        const runeMat = new THREE.MeshBasicMaterial({ color: colorHex });
        const runeMesh = new THREE.Mesh(runeGeo, runeMat);
        runeMesh.position.set(0, 6.2, 0);
        portalGroup.add(runeMesh);

        const portalData = {
            mesh: portalGroup,
            vortexMesh: vortexMesh,
            runeMesh: runeMesh,
            targetMap: targetMap,
            label: label,
            colorHex: colorHex,
            icon: icon,
            x: x,
            z: z
        };

        this.portals.push(portalData);
        this.mapEnvironmentGroup.add(portalGroup);
        return portalData;
    }

    travelToMap(targetMap) {
        if (this.currentMap === targetMap) return;
        if (this.isTeleporting) return;
        this.isTeleporting = true;

        const realmDetails = {
            vale: { name: 'Vale Místico', icon: '🌿', colorHex: 0x10b981 },
            deserto: { name: 'Deserto Escaldante', icon: '🏜️', colorHex: 0xf59e0b },
            gelo: { name: 'Tundra Glacial', icon: '❄️', colorHex: 0x00f0ff },
            espaco: { name: 'Espaço Sideral', icon: '🌌', colorHex: 0xa855f7 }
        };

        const dest = realmDetails[targetMap] || { name: targetMap, icon: '🌀', colorHex: 0x00f0ff };

        // Efeitos sonoros e visuais de teleporte
        window.soundEngine && window.soundEngine.playPortalWarp();
        this.triggerScreenShake(0.8, 1.8);

        const flashEl = document.getElementById('screen-flash');
        if (flashEl) {
            flashEl.className = 'heal';
            setTimeout(() => { flashEl.className = ''; }, 350);
        }

        // Limpa monstros e reseta entidades
        this.clearMonsters();

        // Altera dimensão e recria o mundo
        this.currentMap = targetMap;
        this.buildMapEnvironment(targetMap);

        // Reposiciona jogador no ponto seguro
        this.player.mesh.position.set(0, 0, 5);
        this.player.mesh.rotation.y = 0;

        // Atualiza HUD de Reino
        const realmNameEl = document.getElementById('realm-name');
        const realmIconEl = document.getElementById('realm-icon');
        if (realmNameEl) realmNameEl.innerText = dest.name;
        if (realmIconEl) realmIconEl.innerText = dest.icon;

        // Notificação dramática na tela
        this.showAnnouncement(
            `DIMENSÃO: ${dest.name.toUpperCase()}`,
            'Você atravessou o vórtice dimensional!',
            `${dest.icon} Enfrente os monstros e chefes deste reino!`
        );

        // Spawna os monstros e chefe nativos desta dimensão
        this.spawnMapDefaultMonsters(targetMap);

        if (this.questManager) {
            this.questManager.updateUI();
        }

        setTimeout(() => {
            this.isTeleporting = false;
        }, 900);
    }

    clearMonsters() {
        for (let i = this.monsters.length - 1; i >= 0; i--) {
            const m = this.monsters[i];
            m.alive = false;
            if (m.mesh && m.mesh.parent) {
                m.mesh.parent.remove(m.mesh);
            }
        }
        this.monsters = [];
        this.boss = null;
        const bossHud = document.getElementById('boss-hud');
        if (bossHud) bossHud.style.display = 'none';
    }

    spawnMapDefaultMonsters(mapId) {
        if (mapId === 'vale') {
            this.spawnMonstersOfType('slime', 3);
            this.spawnMonstersOfType('goblin', 3);
            this.spawnMonstersOfType('hound', 2);
            this.spawnBoss('boss_golem');
        } else if (mapId === 'deserto') {
            this.spawnMonstersOfType('sand_scorpion', 4);
            this.spawnMonstersOfType('mummy', 4);
            this.spawnBoss('boss_anubis');
        } else if (mapId === 'gelo') {
            this.spawnMonstersOfType('ice_wolf', 4);
            this.spawnMonstersOfType('ice_elemental', 4);
            this.spawnBoss('boss_yeti');
        } else if (mapId === 'espaco') {
            this.spawnMonstersOfType('void_eye', 4);
            this.spawnMonstersOfType('space_sentinel', 4);
            this.spawnBoss('boss_three_headed_dragon');
        }
    }

    createAncientPillar(x, z) {
        const pillarGroup = new THREE.Group();
        pillarGroup.position.set(x, 0, z);

        const pillarGeo = new THREE.CylinderGeometry(0.5, 0.6, 4.2, 8);
        const pillarMat = new THREE.MeshStandardMaterial({
            color: 0x475569,
            roughness: 0.7
        });
        const pillar = new THREE.Mesh(pillarGeo, pillarMat);
        pillar.position.y = 2.1;
        pillar.castShadow = true;
        pillar.receiveShadow = true;
        pillarGroup.add(pillar);

        const crystalGeo = new THREE.OctahedronGeometry(0.4, 0);
        const crystalMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
        const crystal = new THREE.Mesh(crystalGeo, crystalMat);
        crystal.position.y = 4.6;
        pillarGroup.add(crystal);

        this.mapEnvironmentGroup.add(pillarGroup);
    }

    createStylizedTree(x, z) {
        const treeGroup = new THREE.Group();
        treeGroup.position.set(x, 0, z);

        const trunkGeo = new THREE.CylinderGeometry(0.3, 0.5, 2.5, 6);
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3d2314, roughness: 0.9 });
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.y = 1.25;
        trunk.castShadow = true;
        treeGroup.add(trunk);

        const folMat = new THREE.MeshStandardMaterial({
            color: Math.random() > 0.5 ? 0x166534 : 0x15803d,
            roughness: 0.8
        });

        for (let i = 0; i < 3; i++) {
            const folGeo = new THREE.ConeGeometry(2.0 - i * 0.45, 1.8, 6);
            const foliage = new THREE.Mesh(folGeo, folMat);
            foliage.position.y = 2.6 + i * 1.1;
            foliage.castShadow = true;
            treeGroup.add(foliage);
        }

        const scale = 0.85 + Math.random() * 0.4;
        treeGroup.scale.set(scale, scale, scale);
        this.mapEnvironmentGroup.add(treeGroup);
    }

    createFloatingCrystal(x, z) {
        const crystalGeo = new THREE.OctahedronGeometry(0.8, 0);
        const isBlue = Math.random() > 0.5;
        const crystalMat = new THREE.MeshStandardMaterial({
            color: isBlue ? 0x00f0ff : 0xa855f7,
            emissive: isBlue ? 0x0284c7 : 0x7e22ce,
            emissiveIntensity: 1.2,
            roughness: 0.2
        });
        const crystal = new THREE.Mesh(crystalGeo, crystalMat);
        crystal.position.set(x, 1.8 + Math.random() * 0.5, z);
        crystal.castShadow = true;

        const light = new THREE.PointLight(isBlue ? 0x00f0ff : 0xa855f7, 1.5, 8);
        crystal.add(light);

        this.mapEnvironmentGroup.add(crystal);
    }

    createCliffRock(x, z, color = 0x1e293b) {
        const rockGeo = new THREE.DodecahedronGeometry(5 + Math.random() * 4, 1);
        const rockMat = new THREE.MeshStandardMaterial({ color: color, roughness: 0.9 });
        const rock = new THREE.Mesh(rockGeo, rockMat);
        rock.position.set(x, 1.5, z);
        rock.castShadow = true;
        rock.receiveShadow = true;
        this.mapEnvironmentGroup.add(rock);
    }

    // Props do Deserto
    createPyramid(x, z, size) {
        const pyrGeo = new THREE.ConeGeometry(size, size * 0.85, 4);
        const pyrMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 });
        const pyr = new THREE.Mesh(pyrGeo, pyrMat);
        pyr.position.set(x, (size * 0.85) / 2, z);
        pyr.rotation.y = Math.PI / 4;
        pyr.castShadow = true;
        pyr.receiveShadow = true;
        this.mapEnvironmentGroup.add(pyr);
    }

    createObelisk(x, z) {
        const obGroup = new THREE.Group();
        obGroup.position.set(x, 0, z);

        const bodyGeo = new THREE.CylinderGeometry(0.6, 0.9, 8.5, 4);
        const bodyMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.position.y = 4.25;
        body.rotation.y = Math.PI / 4;
        body.castShadow = true;
        obGroup.add(body);

        const capGeo = new THREE.ConeGeometry(0.65, 1.4, 4);
        const capMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.8, metalness: 0.8 });
        const cap = new THREE.Mesh(capGeo, capMat);
        cap.position.y = 9.2;
        cap.rotation.y = Math.PI / 4;
        obGroup.add(cap);

        this.mapEnvironmentGroup.add(obGroup);
    }

    createCactus(x, z) {
        const cactusGroup = new THREE.Group();
        cactusGroup.position.set(x, 0, z);

        const mat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
        const mainStem = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 3.8, 8), mat);
        mainStem.position.y = 1.9;
        mainStem.castShadow = true;
        cactusGroup.add(mainStem);

        // Braço esquerdo
        const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.4, 6), mat);
        armL.position.set(-0.6, 2.2, 0);
        armL.rotation.z = Math.PI / 2;
        cactusGroup.add(armL);
        const armLUp = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.2, 6), mat);
        armLUp.position.set(-1.2, 2.7, 0);
        cactusGroup.add(armLUp);

        // Braço direito
        const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.2, 6), mat);
        armR.position.set(0.6, 1.8, 0);
        armR.rotation.z = -Math.PI / 2;
        cactusGroup.add(armR);
        const armRUp = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.0, 6), mat);
        armRUp.position.set(1.1, 2.2, 0);
        cactusGroup.add(armRUp);

        this.mapEnvironmentGroup.add(cactusGroup);
    }

    // Props Glaciais
    createGlacierPeak(x, z, size) {
        const peakGeo = new THREE.ConeGeometry(size * 0.9, size * 1.6, 6);
        const peakMat = new THREE.MeshStandardMaterial({
            color: 0xe0f2fe,
            roughness: 0.3,
            metalness: 0.2
        });
        const peak = new THREE.Mesh(peakGeo, peakMat);
        peak.position.set(x, (size * 1.6) / 2, z);
        peak.castShadow = true;
        peak.receiveShadow = true;
        this.mapEnvironmentGroup.add(peak);
    }

    createIceCrystalSpire(x, z) {
        const spireGeo = new THREE.OctahedronGeometry(1.2, 0);
        const spireMat = new THREE.MeshStandardMaterial({
            color: 0x00f0ff,
            emissive: 0x0284c7,
            emissiveIntensity: 1.4,
            roughness: 0.1
        });
        const spire = new THREE.Mesh(spireGeo, spireMat);
        spire.position.set(x, 2.2 + Math.random() * 1.2, z);
        spire.scale.set(0.8, 2.2, 0.8);
        spire.castShadow = true;

        const light = new THREE.PointLight(0x00f0ff, 1.8, 10);
        spire.add(light);

        this.mapEnvironmentGroup.add(spire);
    }

    createFrostedPine(x, z) {
        const pineGroup = new THREE.Group();
        pineGroup.position.set(x, 0, z);

        const trunkGeo = new THREE.CylinderGeometry(0.25, 0.4, 2.2, 5);
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.y = 1.1;
        pineGroup.add(trunk);

        const folMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.5 });
        for (let i = 0; i < 3; i++) {
            const folGeo = new THREE.ConeGeometry(2.0 - i * 0.5, 1.6, 5);
            const foliage = new THREE.Mesh(folGeo, folMat);
            foliage.position.y = 2.2 + i * 1.0;
            foliage.castShadow = true;
            pineGroup.add(foliage);
        }

        this.mapEnvironmentGroup.add(pineGroup);
    }

    // Props do Espaço
    createAsteroidIsland(x, y, z, size) {
        const astGeo = new THREE.DodecahedronGeometry(size, 1);
        const astMat = new THREE.MeshStandardMaterial({
            color: 0x1e1b4b,
            roughness: 0.8,
            metalness: 0.3
        });
        const ast = new THREE.Mesh(astGeo, astMat);
        ast.position.set(x, y, z);
        ast.scale.set(1.4, 0.45, 1.4);
        ast.castShadow = true;
        this.mapEnvironmentGroup.add(ast);
    }

    createCosmicCrystalCluster(x, z) {
        const cluster = new THREE.Group();
        cluster.position.set(x, 1.5, z);

        const isMagenta = Math.random() > 0.5;
        const col = isMagenta ? 0xa855f7 : 0x00f0ff;
        const mat = new THREE.MeshStandardMaterial({
            color: col,
            emissive: isMagenta ? 0x7c3aed : 0x0284c7,
            emissiveIntensity: 1.8,
            roughness: 0.2
        });

        for (let i = 0; i < 3; i++) {
            const cryGeo = new THREE.OctahedronGeometry(0.6 + Math.random() * 0.4, 0);
            const cry = new THREE.Mesh(cryGeo, mat);
            cry.position.set((Math.random() - 0.5) * 1.2, Math.random() * 1.4, (Math.random() - 0.5) * 1.2);
            cry.scale.set(0.6, 1.8, 0.6);
            cluster.add(cry);
        }

        const light = new THREE.PointLight(col, 2.0, 10);
        cluster.add(light);

        this.mapEnvironmentGroup.add(cluster);
    }

    createAmbientParticles(type) {
        const count = type === 'deserto' ? 250 : (type === 'gelo' ? 300 : 200);
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 260;
            positions[i * 3 + 1] = 1 + Math.random() * 25;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 260;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        let col = 0xf59e0b;
        let size = 0.5;
        if (type === 'gelo') {
            col = 0xffffff;
            size = 0.4;
        } else if (type === 'espaco') {
            col = 0xa855f7;
            size = 0.6;
        }

        const mat = new THREE.PointsMaterial({
            color: col,
            size: size,
            transparent: true,
            opacity: 0.75
        });

        const points = new THREE.Points(geo, mat);
        this.mapEnvironmentGroup.add(points);
        this.ambientParticles = { points, type, count };
    }

    updateAmbientParticles(delta) {
        if (!this.ambientParticles || !this.ambientParticles.points) return;
        const pos = this.ambientParticles.points.geometry.attributes.position.array;
        const type = this.ambientParticles.type;
        const count = this.ambientParticles.count;

        for (let i = 0; i < count; i++) {
            if (type === 'deserto') {
                // Tempestade de areia desliza no eixo X
                pos[i * 3] += 18 * delta;
                if (pos[i * 3] > 130) pos[i * 3] = -130;
            } else if (type === 'gelo') {
                // Flocos de neve caem no eixo Y e derivam suavemente
                pos[i * 3 + 1] -= 5 * delta;
                pos[i * 3] += Math.sin(Date.now() * 0.002 + i) * 0.1;
                if (pos[i * 3 + 1] < 0.2) pos[i * 3 + 1] = 25;
            } else if (type === 'espaco') {
                // Poeira estelar flutua para cima
                pos[i * 3 + 1] += 3 * delta;
                if (pos[i * 3 + 1] > 28) pos[i * 3 + 1] = 0.5;
            }
        }
        this.ambientParticles.points.geometry.attributes.position.needsUpdate = true;
    }

    initPlayer() {
        this.player = new Player(this.scene);
        this.player.mesh.position.set(0, 0, 0);
    }

    initInputListeners() {
        // Keyboard
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;

            // Audio engine init on first user action
            if (this.soundEngine && !this.soundEngine.ctx) {
                this.soundEngine.init();
                this.soundEngine.startBGM();
            }

            // Free Camera Mode Toggle (Tecla C)
            if (e.code === 'KeyC') {
                this.toggleFreeCam();
                return;
            }

            // Inventory / Equipment Toggle (Tecla I ou Tab)
            if (e.code === 'KeyI' || e.code === 'Tab') {
                e.preventDefault();
                this.toggleInventory();
                return;
            }

            // Skill Tree / Talentos Toggle (Tecla K)
            if (e.code === 'KeyK') {
                e.preventDefault();
                this.toggleSkillTree();
                return;
            }

            // Grimório de Habilidades & Trocar Slots (Tecla G)
            if (e.code === 'KeyG') {
                e.preventDefault();
                this.toggleSkillsDrawer();
                return;
            }

            // Cycle Weapons with Q, or Enter Portal / Cycle Weapon with E
            if (e.code === 'KeyQ') {
                this.cycleWeapon(-1);
            }
            if (e.code === 'KeyE') {
                if (this.activeNearPortal && !this.isTeleporting) {
                    this.travelToMap(this.activeNearPortal.targetMap);
                } else {
                    this.cycleWeapon(1);
                }
            }

            // Teclas Numéricas (Topo [1 a 5] e Teclado Numérico da Direita [NumPad 1 a 5 / 6 / 7 / 0]):
            // Seleciona o Poder correspondente para o Botão Direito do Mouse e o Dispara Imediatamente!
            let targetSpell = null;
            if (e.code === 'Digit1' || e.code === 'Numpad1' || e.key === '1') {
                targetSpell = this.player.equippedSlots[0];
            } else if (e.code === 'Digit2' || e.code === 'Numpad2' || e.key === '2') {
                targetSpell = this.player.equippedSlots[1];
            } else if (e.code === 'Digit3' || e.code === 'Numpad3' || e.key === '3') {
                targetSpell = this.player.equippedSlots[2];
            } else if (e.code === 'Digit4' || e.code === 'Numpad4' || e.key === '4') {
                targetSpell = this.player.equippedSlots[3];
            } else if (e.code === 'Digit5' || e.code === 'Numpad5' || e.code === 'KeyR' || e.key === '5') {
                targetSpell = this.player.equippedSlots[4];
            } else if (e.code === 'Digit6' || e.code === 'Numpad6' || e.key === '6') {
                targetSpell = 'ice_nova';
            } else if (e.code === 'Digit7' || e.code === 'Numpad7' || e.key === '7') {
                targetSpell = 'divine_slash';
            } else if (e.code === 'Numpad0' || e.code === 'NumpadEnter') {
                targetSpell = this.selectedSpell;
            }

            if (targetSpell) {
                this.selectSpell(targetSpell);
                this.triggerSpellCast(targetSpell);
            }

            // Dash on Space (only if not in FreeCam)
            if (e.code === 'Space' && !this.isFreeCam) {
                const moveDir = this.getMovementVector();
                this.player.dash(moveDir);
            }

            // Pause / Close Modals
            if (e.code === 'KeyP' || e.code === 'Escape') {
                if (this.isSkillsDrawerOpen) {
                    this.toggleSkillsDrawer();
                } else if (this.isSkillsOpen) {
                    this.toggleSkillTree();
                } else if (this.isInventoryOpen) {
                    this.toggleInventory();
                } else {
                    this.togglePause();
                }
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        // Mouse drag and pointer lock variables
        let isDragging = false;
        let lastMouseX = 0;
        let lastMouseY = 0;

        // Disparo de Poderes no Clique Direito do Mouse
        let lastRightClickTime = 0;
        const handleRightClickCast = (e) => {
            if (e) e.preventDefault();
            const now = performance.now();
            if (now - lastRightClickTime < 90) return;
            lastRightClickTime = now;

            if (this.soundEngine && !this.soundEngine.ctx) {
                this.soundEngine.init();
                this.soundEngine.startBGM();
            }

            if (!this.mouseLocked && !this.isPaused && !this.isGameOver && !this.isInventoryOpen && !this.isSkillsOpen && !this.isSkillsDrawerOpen) {
                this.canvas.requestPointerLock();
            }

            if (!this.isPaused && !this.isGameOver && !this.isFreeCam && !this.isInventoryOpen && !this.isSkillsOpen && !this.isSkillsDrawerOpen) {
                const spellToCast = this.selectedSpell || (this.player && this.player.equippedSlots ? this.player.equippedSlots[0] : 'spark');
                this.triggerSpellCast(spellToCast);
            }
        };

        this.canvas.addEventListener('mousedown', (e) => {
            if (e.button === 0 || e.button === 2) {
                isDragging = true;
                lastMouseX = e.clientX;
                lastMouseY = e.clientY;
            }
            if (e.button === 2) {
                handleRightClickCast(e);
            }
        });

        window.addEventListener('mouseup', () => {
            isDragging = false;
        });

        // Mouse Controls: Golpe com a Espada no Clique Esquerdo
        this.canvas.addEventListener('click', (e) => {
            if (e.button === 2) return;
            if (this.soundEngine && !this.soundEngine.ctx) {
                this.soundEngine.init();
                this.soundEngine.startBGM();
            }

            if (!this.mouseLocked && !this.isPaused && !this.isGameOver && !this.isInventoryOpen && !this.isSkillsOpen && !this.isSkillsDrawerOpen) {
                this.canvas.requestPointerLock();
            }

            if (!this.isPaused && !this.isGameOver && !this.isFreeCam && !this.isInventoryOpen && !this.isSkillsOpen && !this.isSkillsDrawerOpen) {
                // Golpe com a Arma Branca / Espada (APENAS ATAQUE CORPO A CORPO)
                this.player.performWeaponAttack(this.monsters, (pos, text, colorClass) => {
                    this.showFloatingDamage(pos, text, colorClass);
                });
            }
        });

        document.addEventListener('pointerlockchange', () => {
            this.mouseLocked = document.pointerLockElement === this.canvas;
        });

        // Mouse movement for Camera Orbit / FreeCam (DIREÇÃO NATURAL NÃO-INVERTIDA)
        window.addEventListener('mousemove', (e) => {
            if (this.isFreeCam) {
                if (this.mouseLocked) {
                    this.freeCamYaw -= e.movementX * 0.0028;
                    this.freeCamPitch += e.movementY * 0.0028; // Movimento vertical natural
                    this.freeCamPitch = Math.max(-Math.PI / 2 + 0.05, Math.min(Math.PI / 2 - 0.05, this.freeCamPitch));
                } else if (isDragging) {
                    const dx = e.clientX - lastMouseX;
                    const dy = e.clientY - lastMouseY;
                    lastMouseX = e.clientX;
                    lastMouseY = e.clientY;
                    this.freeCamYaw -= dx * 0.0035;
                    this.freeCamPitch += dy * 0.0035; // Movimento vertical natural
                    this.freeCamPitch = Math.max(-Math.PI / 2 + 0.05, Math.min(Math.PI / 2 - 0.05, this.freeCamPitch));
                }
            } else {
                if (this.mouseLocked) {
                    const sens = 0.0028;
                    this.camAngleX -= e.movementX * sens;
                    this.camAngleY += e.movementY * sens; // Movimento vertical natural: mouse cima = olha cima, mouse baixo = olha baixo
                    this.camAngleY = Math.max(-0.2, Math.min(1.2, this.camAngleY));
                } else if (isDragging) {
                    const dx = e.clientX - lastMouseX;
                    const dy = e.clientY - lastMouseY;
                    lastMouseX = e.clientX;
                    lastMouseY = e.clientY;
                    const sens = 0.004;
                    this.camAngleX -= dx * sens;
                    this.camAngleY += dy * sens; // Movimento vertical natural
                    this.camAngleY = Math.max(-0.2, Math.min(1.2, this.camAngleY));
                }
            }
        });

        // Right Click: Dispara o poder mágico ativo no botão direito!
        window.addEventListener('contextmenu', (e) => {
            handleRightClickCast(e);
        });

        // Zoom with wheel
        window.addEventListener('wheel', (e) => {
            if (this.isFreeCam) return;
            this.camDistance = Math.max(4.0, Math.min(14.0, this.camDistance + e.deltaY * 0.005));
        });
    }

    toggleFreeCam() {
        this.isFreeCam = !this.isFreeCam;
        const banner = document.getElementById('freecam-banner');
        const btn = document.getElementById('btn-camera-mode');

        if (this.isFreeCam) {
            // Detach camera from player
            this.freeCamPos.copy(this.camera.position);
            this.freeCamYaw = this.camAngleX;
            this.freeCamPitch = -this.camAngleY;

            if (banner) banner.classList.add('active');
            if (btn) btn.classList.add('active');
            this.showFloatingDamage(this.player.mesh.position.clone().add(new THREE.Vector3(0, 2.5, 0)), '🎥 CÂMERA LIVRE ATIVADA', 'damage-spark');
        } else {
            if (banner) banner.classList.remove('active');
            if (btn) btn.classList.remove('active');
            this.showFloatingDamage(this.player.mesh.position.clone().add(new THREE.Vector3(0, 2.5, 0)), 'Câmera em 3ª Pessoa', 'damage-spark');
        }
    }

    toggleInventory() {
        this.isInventoryOpen = !this.isInventoryOpen;
        const modal = document.getElementById('inventory-modal');
        const btn = document.getElementById('btn-inventory');

        if (this.isInventoryOpen) {
            if (this.isSkillsOpen) this.toggleSkillTree();
            if (this.isSkillsDrawerOpen) this.toggleSkillsDrawer();
            if (document.exitPointerLock) document.exitPointerLock();
            this.renderInventoryLists();
            if (modal) modal.classList.add('active');
            if (btn) btn.classList.add('active');
        } else {
            if (modal) modal.classList.remove('active');
            if (btn) btn.classList.remove('active');
            if (this.canvas.requestPointerLock && !this.isPaused && !this.isSkillsOpen && !this.isSkillsDrawerOpen) {
                this.canvas.requestPointerLock();
            }
        }
    }

    toggleSkillsDrawer() {
        this.isSkillsDrawerOpen = !this.isSkillsDrawerOpen;
        const menu = document.getElementById('skills-mini-menu');
        const btnToggle = document.getElementById('btn-toggle-skills-drawer');
        const btnTop = document.getElementById('btn-top-grimorio');

        if (this.isSkillsDrawerOpen) {
            if (this.isSkillsOpen) this.toggleSkillTree();
            if (this.isInventoryOpen) this.toggleInventory();
            if (document.exitPointerLock) document.exitPointerLock();

            if (menu) menu.classList.add('active');
            if (btnToggle) btnToggle.classList.add('active');
            if (btnTop) btnTop.classList.add('active');
            this.renderSkillsMiniMenu();
        } else {
            if (menu) menu.classList.remove('active');
            if (btnToggle) btnToggle.classList.remove('active');
            if (btnTop) btnTop.classList.remove('active');

            if (this.canvas.requestPointerLock && !this.isPaused && !this.isInventoryOpen && !this.isSkillsOpen) {
                this.canvas.requestPointerLock();
            }
        }
    }

    renderSkillsMiniMenu() {
        const grid = document.getElementById('skills-mini-grid');
        const spVal = document.getElementById('mini-sp-val');
        if (spVal) spVal.innerText = this.player.skillPoints;
        if (!grid || !window.SPELLS_DATA) return;

        grid.innerHTML = '';

        for (let spellId in window.SPELLS_DATA) {
            const spell = window.SPELLS_DATA[spellId];
            const isUnlocked = this.player.level >= spell.levelRequired;
            const currentLvl = (this.player.spellLevels && this.player.spellLevels[spellId]) || 1;
            const isMaxed = currentLvl >= 5;
            const canUp = isUnlocked && !isMaxed && this.player.skillPoints > 0;

            const card = document.createElement('div');
            card.className = `mini-skill-card ${isUnlocked ? 'unlocked' : 'locked'}`;
            if (isUnlocked) {
                card.draggable = true;
                card.addEventListener('dragstart', (e) => {
                    e.dataTransfer.setData('text/plain', spellId);
                    e.dataTransfer.effectAllowed = 'copyMove';
                });
            }

            // Estatísticas calculadas com base no nível da magia
            const dmgMult = 1 + (currentLvl - 1) * 0.25;
            const minDmg = Math.floor(spell.damageMin * dmgMult);
            const maxDmg = Math.floor(spell.damageMax * dmgMult);
            const manaReduction = (currentLvl - 1) * 0.05;
            const curMana = Math.max(0, Math.floor(spell.manaCost * (1 - manaReduction)));

            // Slots onde está alocada atualmente
            const equippedIn = [];
            this.player.equippedSlots.forEach((sid, idx) => {
                if (sid === spellId) equippedIn.push(idx + 1);
            });

            card.innerHTML = `
                <div class="mini-card-top">
                    <div class="mini-card-info">
                        <div class="mini-card-icon">${spell.icon}</div>
                        <div>
                            <div class="mini-card-name">${spell.name}</div>
                            <div style="font-size: 0.68rem; color: ${isUnlocked ? '#38bdf8' : '#f87171'};">
                                ${isUnlocked ? (equippedIn.length > 0 ? `Equipado [Slot ${equippedIn.join(', ')}]` : 'Disponível (Arraste)') : `Requer Nível ${spell.levelRequired}`}
                            </div>
                        </div>
                    </div>
                    <span class="mini-card-lvl">${isUnlocked ? `Nv. ${currentLvl}/5` : `Nív ${spell.levelRequired}`}</span>
                </div>
                <div class="mini-card-desc">${spell.desc}</div>
                <div class="mini-card-stats">
                    <span class="dmg">💥 Dano: ${minDmg}-${maxDmg}</span>
                    <span class="mana">💧 Custo: ${curMana} MP</span>
                </div>
                <div class="mini-card-bottom">
                    <button class="mini-card-up-btn ${isMaxed ? 'maxed' : ''}" ${!canUp || isMaxed ? 'disabled' : ''}>
                        ${isMaxed ? '★ MÁXIMO' : (canUp ? '+ UPAR (1 SP)' : (isUnlocked ? 'SEM SP' : 'BLOQUEADO'))}
                    </button>
                    <div class="mini-card-slots" title="Clique no número do Slot para equipar:">
                        <span style="font-size: 0.62rem; color: #94a3b8; margin-right: 2px;">Slot:</span>
                        <button class="slot-btn ${equippedIn.includes(1) ? 'equipped' : ''}" ${!isUnlocked ? 'disabled' : ''} data-slot="0">1</button>
                        <button class="slot-btn ${equippedIn.includes(2) ? 'equipped' : ''}" ${!isUnlocked ? 'disabled' : ''} data-slot="1">2</button>
                        <button class="slot-btn ${equippedIn.includes(3) ? 'equipped' : ''}" ${!isUnlocked ? 'disabled' : ''} data-slot="2">3</button>
                        <button class="slot-btn ${equippedIn.includes(4) ? 'equipped' : ''}" ${!isUnlocked ? 'disabled' : ''} data-slot="3">4</button>
                        <button class="slot-btn ${equippedIn.includes(5) ? 'equipped' : ''}" ${!isUnlocked ? 'disabled' : ''} data-slot="4">5</button>
                    </div>
                </div>
            `;

            // Botão de Upar Magia
            if (canUp && !isMaxed) {
                const upBtn = card.querySelector('.mini-card-up-btn');
                upBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const res = this.player.upgradeSpell(spellId);
                    if (res && res.success) {
                        this.renderSkillsMiniMenu();
                        this.updateSpellHotbarUI();
                        this.showFloatingDamage(this.player.mesh.position.clone().add(new THREE.Vector3(0, 2.5, 0)), `✨ ${spell.name} UP! (Nv. ${res.newLevel})`, 'damage-spark');
                    }
                });
            }

            // Botões Rápidos de Alocação de Slot
            if (isUnlocked) {
                const slotBtns = card.querySelectorAll('.slot-btn');
                slotBtns.forEach(sb => {
                    sb.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const sIdx = parseInt(sb.getAttribute('data-slot'));
                        this.player.equipSpellToSlot(sIdx, spellId);
                        this.updateSpellHotbarUI();
                        this.renderSkillsMiniMenu();
                        this.showFloatingDamage(this.player.mesh.position.clone().add(new THREE.Vector3(0, 2.3, 0)), `⚡ ${spell.name} no Slot ${sIdx + 1}!`, 'damage-spark');
                    });
                });
            }

            grid.appendChild(card);
        }
    }

    initHotbarDragAndDrop() {
        for (let i = 0; i < 5; i++) {
            const slotEl = document.getElementById(`hotbar-slot-${i}`);
            if (!slotEl) continue;

            slotEl.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'copy';
                slotEl.classList.add('drag-over');
            });

            slotEl.addEventListener('dragleave', () => {
                slotEl.classList.remove('drag-over');
            });

            slotEl.addEventListener('drop', (e) => {
                e.preventDefault();
                slotEl.classList.remove('drag-over');
                const spellId = e.dataTransfer.getData('text/plain');
                if (!spellId || !window.SPELLS_DATA || !window.SPELLS_DATA[spellId]) return;

                const success = this.player.equipSpellToSlot(i, spellId);
                if (success) {
                    this.updateSpellHotbarUI();
                    if (this.isSkillsDrawerOpen) this.renderSkillsMiniMenu();
                    const sp = window.SPELLS_DATA[spellId];
                    this.showFloatingDamage(this.player.mesh.position.clone().add(new THREE.Vector3(0, 2.3, 0)), `⚡ ${sp.name} equipado no Slot ${i + 1}!`, 'damage-spark');
                } else {
                    this.showFloatingDamage(this.player.mesh.position.clone().add(new THREE.Vector3(0, 2.3, 0)), 'Nível insuficiente!', 'damage-fire');
                }
            });

            // Clique no slot seleciona como poder ativo no botão direito e dispara
            slotEl.addEventListener('click', () => {
                const spellId = this.player.equippedSlots[i];
                if (spellId) {
                    this.selectSpell(spellId);
                    this.triggerSpellCast(spellId);
                }
            });
        }
    }

    toggleSkillTree() {
        this.isSkillsOpen = !this.isSkillsOpen;
        const modal = document.getElementById('skills-modal');
        const btn = document.getElementById('btn-skills');

        if (this.isSkillsOpen) {
            if (this.isInventoryOpen) this.toggleInventory();
            if (this.isSkillsDrawerOpen) this.toggleSkillsDrawer();
            if (document.exitPointerLock) document.exitPointerLock();
            this.renderSkillTreeUI();
            if (modal) modal.classList.add('active');
            if (btn) btn.classList.add('active');
        } else {
            if (modal) modal.classList.remove('active');
            if (btn) btn.classList.remove('active');
            if (this.canvas.requestPointerLock && !this.isPaused && !this.isInventoryOpen && !this.isSkillsDrawerOpen) {
                this.canvas.requestPointerLock();
            }
        }
    }

    renderSkillTreeUI() {
        const container = document.getElementById('skills-branches-container');
        const counterEl = document.getElementById('skill-points-counter');
        if (counterEl) counterEl.innerText = this.player.skillPoints;

        if (!container || !window.SKILLS_TREE_DATA) return;
        container.innerHTML = '';

        for (let branchKey in window.SKILLS_TREE_DATA) {
            const branch = window.SKILLS_TREE_DATA[branchKey];
            const col = document.createElement('div');
            const branchClass = branchKey.replace('_branch', '');
            col.className = `skill-branch-col ${branchClass}`;

            const header = document.createElement('div');
            header.className = `skill-branch-header ${branchClass}`;
            header.innerText = branch.name;
            col.appendChild(header);

            branch.skills.forEach(skill => {
                const currentLvl = this.player.getSkillLevel(skill.id);
                const isMaxed = currentLvl >= skill.maxLevel;
                const isUnlocked = currentLvl > 0;

                // Check requirements
                let canLearn = this.player.skillPoints > 0 && !isMaxed;
                let reqText = '';
                if (skill.requires) {
                    const reqLvl = this.player.getSkillLevel(skill.requires);
                    if (reqLvl <= 0) {
                        canLearn = false;
                        const reqSkill = branch.skills.find(s => s.id === skill.requires);
                        reqText = `Requer: ${reqSkill ? reqSkill.name : 'Talento anterior'}`;
                    }
                }

                const card = document.createElement('div');
                card.className = `skill-node-card ${branchClass} ${isMaxed ? 'maxed' : (isUnlocked ? 'unlocked' : (canLearn ? 'available' : 'locked'))}`;

                const bonusText = skill.getBonusText(currentLvl);

                card.innerHTML = `
                    <div class="skill-node-top">
                        <div class="skill-node-info">
                            <div class="skill-node-icon">${skill.icon}</div>
                            <div>
                                <div class="skill-node-name">${skill.name}</div>
                                <div class="skill-node-tier">Tier ${skill.tier}</div>
                            </div>
                        </div>
                        <span class="skill-level-badge">${isMaxed ? 'MAX' : `${currentLvl}/${skill.maxLevel}`}</span>
                    </div>
                    <p class="skill-node-desc">${skill.desc}</p>
                    <div class="skill-node-bonus">${bonusText}</div>
                    ${reqText ? `<div style="font-size: 0.72rem; color: #f87171; font-weight: 600;">🔒 ${reqText}</div>` : ''}
                    <button class="skill-upgrade-btn ${isMaxed ? 'maxed-btn' : ''}" ${(!canLearn || isMaxed) ? 'disabled' : ''}>
                        ${isMaxed ? '★ TALENTO MÁXIMO' : (canLearn ? `+ APRENDER (1 SP)` : (this.player.skillPoints <= 0 ? 'SEM PONTOS' : 'BLOQUEADO'))}
                    </button>
                `;

                if (canLearn && !isMaxed) {
                    const btn = card.querySelector('.skill-upgrade-btn');
                    btn.addEventListener('click', () => {
                        const res = this.player.upgradeSkill(skill.id);
                        if (res.success) {
                            this.renderSkillTreeUI();
                            this.renderInventoryLists();
                            this.updateUI();
                            this.showFloatingDamage(this.player.mesh.position.clone().add(new THREE.Vector3(0, 2.5, 0)), `✨ ${skill.name} (${res.newLevel})`, 'damage-spark');
                        }
                    });
                }

                col.appendChild(card);
            });

            container.appendChild(col);
        }
    }

    cycleWeapon(direction) {
        if (!this.player.weaponsUnlocked || this.player.weaponsUnlocked.length === 0) return;
        const idx = this.player.weaponsUnlocked.indexOf(this.player.currentWeapon);
        let nextIdx = (idx + direction) % this.player.weaponsUnlocked.length;
        if (nextIdx < 0) nextIdx = this.player.weaponsUnlocked.length - 1;

        const nextWeaponId = this.player.weaponsUnlocked[nextIdx];
        this.player.equipWeapon(nextWeaponId);
        this.updateWeaponSlotUI();
        this.renderInventoryLists();

        const w = WEAPONS_DATA[nextWeaponId];
        this.showFloatingDamage(this.player.mesh.position.clone().add(new THREE.Vector3(0, 2.3, 0)), `⚔️ ${w.name}`, w.colorClass || 'damage-spark');
    }

    updateWeaponSlotUI() {
        const weapon = WEAPONS_DATA[this.player.currentWeapon];
        if (!weapon) return;

        const iconEl = document.getElementById('weapon-slot-icon');
        const nameEl = document.getElementById('weapon-slot-name');

        if (iconEl) iconEl.innerText = weapon.icon;
        if (nameEl) nameEl.innerText = weapon.name;
    }

    renderInventoryLists() {
        const weaponListEl = document.getElementById('weapon-inventory-list');
        const armorListEl = document.getElementById('armor-inventory-list');

        // Render Weapons
        if (weaponListEl) {
            weaponListEl.innerHTML = '';
            for (let wid in WEAPONS_DATA) {
                const w = WEAPONS_DATA[wid];
                const isUnlocked = this.player.weaponsUnlocked.includes(wid);
                const isEquipped = this.player.currentWeapon === wid;

                const card = document.createElement('div');
                card.className = `item-card ${isEquipped ? 'equipped' : ''} ${!isUnlocked ? 'locked' : ''}`;
                card.innerHTML = `
                    <div class="item-info-left">
                        <div class="item-icon-box">${w.icon}</div>
                        <div class="item-details">
                            <h4>${w.name}</h4>
                            <p>${w.desc}</p>
                            <p><span class="stat-highlight">Dano: ${w.damage}</span> | Alcance: ${w.reach}m | Nív Req: ${w.levelRequired}</p>
                        </div>
                    </div>
                    <div>
                        <button class="item-action-btn ${isEquipped ? 'equipped' : (isUnlocked ? 'equip' : 'locked')}" 
                                ${!isUnlocked || isEquipped ? 'disabled' : ''}>
                            ${isEquipped ? 'EQUIPADO' : (isUnlocked ? 'EQUIPAR' : `NÍV ${w.levelRequired}`)}
                        </button>
                    </div>
                `;

                if (isUnlocked && !isEquipped) {
                    const btn = card.querySelector('.item-action-btn');
                    btn.addEventListener('click', () => {
                        this.player.equipWeapon(wid);
                        this.updateWeaponSlotUI();
                        this.renderInventoryLists();
                    });
                }
                weaponListEl.appendChild(card);
            }
        }

        // Render Armors
        if (armorListEl) {
            armorListEl.innerHTML = '';
            for (let aid in ARMORS_DATA) {
                const a = ARMORS_DATA[aid];
                const isUnlocked = this.player.armorsUnlocked.includes(aid);
                const isEquipped = this.player.currentArmor === aid;

                const card = document.createElement('div');
                card.className = `item-card ${isEquipped ? 'equipped' : ''} ${!isUnlocked ? 'locked' : ''}`;
                card.innerHTML = `
                    <div class="item-info-left">
                        <div class="item-icon-box">${a.icon}</div>
                        <div class="item-details">
                            <h4>${a.name}</h4>
                            <p>${a.desc}</p>
                            <p><span class="stat-highlight">Defesa: +${Math.round(a.defense * 100)}%</span> | HP: +${a.hpBonus} | Nív Req: ${a.levelRequired}</p>
                        </div>
                    </div>
                    <div>
                        <button class="item-action-btn ${isEquipped ? 'equipped' : (isUnlocked ? 'equip' : 'locked')}" 
                                ${!isUnlocked || isEquipped ? 'disabled' : ''}>
                            ${isEquipped ? 'EQUIPADO' : (isUnlocked ? 'EQUIPAR' : `NÍV ${a.levelRequired}`)}
                        </button>
                    </div>
                `;

                if (isUnlocked && !isEquipped) {
                    const btn = card.querySelector('.item-action-btn');
                    btn.addEventListener('click', () => {
                        this.player.equipArmor(aid);
                        this.renderInventoryLists();
                    });
                }
                armorListEl.appendChild(card);
            }
        }

        // Update Stats Summary
        const weapon = WEAPONS_DATA[this.player.currentWeapon] || WEAPONS_DATA.iron_sword;
        const totalAtk = Math.round(weapon.damage * (1 + (this.player.armorDamageBonus || 0)));
        const totalDef = Math.round((this.player.armorDefense || 0) * 100);

        const atkEl = document.getElementById('stat-val-atk');
        const defEl = document.getElementById('stat-val-def');
        const hpEl = document.getElementById('stat-val-hp');
        const mpEl = document.getElementById('stat-val-mp');
        const spdEl = document.getElementById('stat-val-spd');

        if (atkEl) atkEl.innerText = `${totalAtk} (${weapon.damage} +${Math.round((this.player.armorDamageBonus || 0)*100)}%)`;
        if (defEl) defEl.innerText = `${totalDef}%`;
        if (hpEl) hpEl.innerText = `${this.player.maxHp}`;
        if (mpEl) mpEl.innerText = `${this.player.maxMana}`;
        if (spdEl) spdEl.innerText = `${this.player.speed.toFixed(1)}`;
    }

    selectSpell(spellId) {
        if (!SPELLS_DATA[spellId]) return;
        this.selectedSpell = spellId;
        this.updateSpellHotbarUI();
    }

    triggerSpellCast(spellId) {
        if (this.isPaused || this.isGameOver) return;

        // Determine target position: center raycast into world
        const targetPos = this.getTargetPositionFromCrosshair();

        const success = this.spellManager.castSpell(
            spellId,
            this.player,
            targetPos,
            this.monsters,
            (pos, text, colorClass) => this.showFloatingDamage(pos, text, colorClass)
        );

        if (!success && this.player.mana < SPELLS_DATA[spellId].manaCost) {
            this.showFloatingDamage(this.player.mesh.position.clone().add(new THREE.Vector3(0, 2.5, 0)), 'Sem Mana!', 'damage-fire');
        }
    }

    getTargetPositionFromCrosshair() {
        // Raycast from camera center forward to ground plane y = 0
        const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
        const origin = this.camera.position.clone();

        // Check intersection with ground plane
        if (Math.abs(dir.y) > 0.001) {
            const t = (0 - origin.y) / dir.y;
            if (t > 0 && t < 120) {
                return origin.addScaledVector(dir, t);
            }
        }
        // Fallback in front of player
        const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.player.mesh.rotation.y);
        return this.player.mesh.position.clone().add(forward.multiplyScalar(15));
    }

    getMovementVector() {
        const move = new THREE.Vector3();
        if (this.keys['KeyW'] || this.keys['ArrowUp']) move.z += 1;
        if (this.keys['KeyS'] || this.keys['ArrowDown']) move.z -= 1;
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) move.x += 1;
        if (this.keys['KeyD'] || this.keys['ArrowRight']) move.x -= 1;

        if (move.lengthSq() > 0) {
            move.normalize();
            // Transform to camera horizontal direction
            const camForward = new THREE.Vector3(-Math.sin(this.camAngleX), 0, -Math.cos(this.camAngleX));
            const camRight = new THREE.Vector3(Math.cos(this.camAngleX), 0, -Math.sin(this.camAngleX));

            const dir = new THREE.Vector3()
                .addScaledVector(camForward, move.z)
                .addScaledVector(camRight, -move.x)
                .normalize();
            return dir;
        }
        return move;
    }

    spawnMonstersOfType(type, count) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 18 + Math.random() * 32;
            const x = Math.cos(angle) * dist;
            const z = Math.sin(angle) * dist;

            let m = null;
            if (type === 'slime') m = new SlimeMonster(this.scene, x, z);
            else if (type === 'goblin') m = new GoblinMonster(this.scene, x, z);
            else if (type === 'hound') m = new ShadowHoundMonster(this.scene, x, z);
            else if (type === 'sand_scorpion') m = new SandScorpionMonster(this.scene, x, z);
            else if (type === 'mummy') m = new MummyMonster(this.scene, x, z);
            else if (type === 'ice_wolf') m = new IceWolfMonster(this.scene, x, z);
            else if (type === 'ice_elemental') m = new IceElementalMonster(this.scene, x, z);
            else if (type === 'void_eye') m = new VoidEyeMonster(this.scene, x, z);
            else if (type === 'space_sentinel') m = new SpaceSentinelMonster(this.scene, x, z);

            if (m) this.monsters.push(m);
        }
    }

    spawnBoss(bossType = 'boss_golem') {
        this.triggerScreenShake(1.2, 2.2);

        let boss = null;
        let title = '';

        if (bossType === 'boss_anubis') {
            window.soundEngine && window.soundEngine.playAnubisQuake();
            boss = new AnubisBoss(this.scene, 0, 35);
            title = '🏜️ CHEFE DO DESERTO: ANÚBIS, O TITÃ DAS AREIAS';
        } else if (bossType === 'boss_yeti') {
            window.soundEngine && window.soundEngine.playYetiSlam();
            boss = new YetiBoss(this.scene, 0, 35);
            title = '❄️ CHEFE GLACIAL: YETI ANCESTRAL DAS GEADAS';
        } else if (bossType === 'boss_three_headed_dragon' || bossType === 'boss_dragon') {
            window.soundEngine && window.soundEngine.playTriDragonRoar();
            boss = new ThreeHeadedDragonBoss(this.scene, 0, 42);
            title = '🐉 CHEFE SUPREMO: TIAMAT, O DRAGÃO CÓSMICO DE 3 CABEÇAS';
        } else {
            window.soundEngine && window.soundEngine.playBossRoar();
            boss = new TitanGolemBoss(this.scene, 0, 25);
            title = '⚠️ CHEFE DO VALE: GOLEM TITÂNICO ANCESTRAL';
        }

        if (boss) {
            this.boss = boss;
            this.monsters.push(boss);

            const bossHud = document.getElementById('boss-hud');
            const bossNameText = document.getElementById('boss-name-text');
            if (bossNameText) bossNameText.innerText = title;
            if (bossHud) bossHud.style.display = 'flex';
        }
    }

    spawnDragonBoss() {
        this.spawnBoss('boss_three_headed_dragon');
    }

    spawnBossMinions(bossPos) {
        for (let i = 0; i < 3; i++) {
            const ox = (Math.random() - 0.5) * 8;
            const oz = (Math.random() - 0.5) * 8;
            const slime = new SlimeMonster(this.scene, bossPos.x + ox, bossPos.z + oz);
            this.monsters.push(slime);
        }
    }

    showFloatingDamage(worldPos, text, colorClass = 'damage-spark') {
        const el = document.createElement('div');
        el.className = `damage-number ${colorClass}`;
        el.innerText = text;
        document.body.appendChild(el);

        const updatePos = () => {
            const screenPos = worldPos.clone().project(this.camera);
            const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
            const y = (-(screenPos.y * 0.5) + 0.5) * window.innerHeight;
            el.style.left = `${x}px`;
            el.style.top = `${y}px`;
        };

        updatePos();
        setTimeout(() => {
            el.remove();
        }, 1000);
    }

    showAnnouncement(title, subtitle, powerUnlocked) {
        const banner = document.getElementById('announcement-banner');
        const tEl = document.getElementById('announce-title');
        const sEl = document.getElementById('announce-subtitle');
        const pEl = document.getElementById('announce-power');

        if (tEl) tEl.innerText = title;
        if (sEl) sEl.innerText = subtitle;
        if (pEl) pEl.innerText = powerUnlocked;

        if (banner) {
            banner.classList.add('show');
            setTimeout(() => {
                banner.classList.remove('show');
            }, 3200);
        }
    }

    showDialogue(speaker, text) {
        const speakerEl = document.getElementById('dialogue-speaker');
        const textEl = document.getElementById('dialogue-text');
        if (speakerEl) speakerEl.innerText = speaker;
        if (textEl) textEl.innerText = text;
    }

    onPlayerLevelUp(newLevel) {
        window.soundEngine && window.soundEngine.playLevelUp();
        this.triggerScreenShake(0.5, 0.8);

        let powerName = '';
        let subtitle = '';

        if (newLevel === 2) {
            powerName = '🔥 NOVO PODER: BOLA DE FOGO | 🗡️ NOVA ARMA: LÂMINA DO VULCÃO';
            subtitle = 'Você aprendeu a condensar calor elemental e forjar armas de fogo!';
            this.selectedSpell = 'fireball';
        } else if (newLevel === 3) {
            powerName = '🛡️ NOVO PODER: ESCUDO SAGRADO | ✨ ESPADA RÚNICA SAGRADA';
            subtitle = 'Luz divina concedida! Armadura Vulcânica e Lâmina de Cura desbloqueadas!';
        } else if (newLevel === 4) {
            powerName = '🌩️ NOVO PODER: TEMPESTADE DE RAIOS | ⚡ LANÇA DO RELÂMPAGO';
            subtitle = 'Armadura do Paladino da Luz e Lança Celestial desbloqueadas!';
            this.selectedSpell = 'lightning';
        } else if (newLevel === 5) {
            powerName = '☄️ METEORO CELESTIAL | 🌌 FOICE ASTRAL & REGALIA DIVINA';
            subtitle = 'Você alcançou a Forma Divina com Asas Celestiais e Foice Cósmica!';
            this.selectedSpell = 'meteor';
        }

        this.showAnnouncement(
            `NÍVEL ${newLevel} ALCANÇADO!`,
            subtitle,
            powerName
        );

        this.updateSpellHotbarUI();
        this.updateWeaponSlotUI();
        this.renderInventoryLists();
        if (this.isSkillsOpen) {
            this.renderSkillTreeUI();
        }
        if (this.isSkillsDrawerOpen) {
            this.renderSkillsMiniMenu();
        }
    }

    triggerScreenShake(duration, intensity) {
        this.shakeTimer = duration;
        this.shakeIntensity = intensity;
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        const pauseModal = document.getElementById('pause-modal');
        if (pauseModal) {
            if (this.isPaused) {
                pauseModal.classList.add('active');
                if (document.exitPointerLock) document.exitPointerLock();
            } else {
                pauseModal.classList.remove('active');
                if (this.canvas.requestPointerLock) this.canvas.requestPointerLock();
            }
        }
    }

    checkSanctuaryHealing(delta) {
        if (this.currentMap !== 'vale') return;
        const distToCenter = this.player.mesh.position.distanceTo(new THREE.Vector3(0, 0, 0));
        if (distToCenter <= 6.5) {
            // Standing inside holy sanctuary
            if (this.player.hp < this.player.maxHp) {
                this.player.hp = Math.min(this.player.maxHp, this.player.hp + 20 * delta);
            }
            if (this.player.mana < this.player.maxMana) {
                this.player.mana = Math.min(this.player.maxMana, this.player.mana + 30 * delta);
            }

            // Green aura flash
            if (Math.random() < 0.15) {
                window.soundEngine && window.soundEngine.playSanctuaryChime();
                const flash = document.getElementById('screen-flash');
                if (flash) {
                    flash.className = 'heal';
                    setTimeout(() => { flash.className = ''; }, 150);
                }
            }
        }
    }

    renderMinimap() {
        if (!this.minimapCtx) return;
        const ctx = this.minimapCtx;
        const size = 140;
        const center = size / 2;
        const scale = 0.42;

        ctx.clearRect(0, 0, size, size);

        // Cor de fundo do Minimapa baseada na Dimensão
        const realmBg = {
            vale: '#0a0f1d',
            deserto: '#1c1007',
            gelo: '#051829',
            espaco: '#030014'
        };
        ctx.fillStyle = realmBg[this.currentMap] || '#0a0f1d';
        ctx.beginPath();
        ctx.arc(center, center, center - 2, 0, Math.PI * 2);
        ctx.fill();

        // Posição do jogador
        const pPos = this.player.mesh.position;
        const sancX = center + (0 - pPos.x) * scale;
        const sancZ = center + (0 - pPos.z) * scale;

        ctx.save();
        ctx.beginPath();
        ctx.arc(center, center, center - 3, 0, Math.PI * 2);
        ctx.clip();

        // Anel da Barreira Mágica do Mapa (155m)
        const barrierColors = {
            vale: 'rgba(0, 240, 255, 0.35)',
            deserto: 'rgba(245, 158, 11, 0.45)',
            gelo: 'rgba(56, 189, 248, 0.45)',
            espaco: 'rgba(168, 85, 247, 0.45)'
        };
        ctx.strokeStyle = barrierColors[this.currentMap] || 'rgba(0, 240, 255, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(sancX, sancZ, 155 * scale, 0, Math.PI * 2);
        ctx.stroke();

        // Santuário Central de Cura (somente no Vale Místico)
        if (this.currentMap === 'vale') {
            ctx.fillStyle = '#10b981';
            ctx.beginPath();
            ctx.arc(sancX, sancZ, Math.max(3, 7.5 * scale), 0, Math.PI * 2);
            ctx.fill();
        }

        // Portais Dimensionais no Minimapa
        this.portals.forEach(p => {
            const px = center + (p.x - pPos.x) * scale;
            const pz = center + (p.z - pPos.z) * scale;
            const d = Math.hypot(px - center, pz - center);
            if (d < center - 5) {
                const hex = '#' + p.colorHex.toString(16).padStart(6, '0');
                ctx.fillStyle = hex;
                ctx.shadowColor = hex;
                ctx.shadowBlur = 8;
                ctx.beginPath();
                ctx.arc(px, pz, 4.5, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.arc(px, pz, 6.2, 0, Math.PI * 2);
                ctx.stroke();
                ctx.shadowBlur = 0;
            }
        });

        // Monstros no Minimapa
        this.monsters.forEach(m => {
            if (!m.alive) return;
            const mx = center + (m.mesh.position.x - pPos.x) * scale;
            const mz = center + (m.mesh.position.z - pPos.z) * scale;

            const d = Math.hypot(mx - center, mz - center);
            if (d < center - 5) {
                let col = '#fb923c';
                if (m.isTriDragon || m.isDragon) col = '#ff0055';
                else if (m.isBoss) col = '#ef4444';
                else if (m.type === 'sand_scorpion') col = '#f59e0b';
                else if (m.type === 'mummy') col = '#d97706';
                else if (m.type === 'ice_wolf') col = '#38bdf8';
                else if (m.type === 'ice_elemental') col = '#00f0ff';
                else if (m.type === 'void_eye') col = '#a855f7';
                else if (m.type === 'space_sentinel') col = '#c084fc';
                else if (m.type === 'slime') col = '#8b5cf6';
                else if (m.type === 'goblin') col = '#22c55e';

                ctx.fillStyle = col;
                ctx.beginPath();
                ctx.arc(mx, mz, (m.isTriDragon || m.isDragon) ? 7.5 : (m.isBoss ? 5.8 : 3.5), 0, Math.PI * 2);
                ctx.fill();
            }
        });

        ctx.restore();

        // Borda externa do minimapa com cor do Reino
        const borderColors = {
            vale: 'rgba(0, 240, 255, 0.6)',
            deserto: 'rgba(245, 158, 11, 0.8)',
            gelo: 'rgba(56, 189, 248, 0.8)',
            espaco: 'rgba(168, 85, 247, 0.8)'
        };
        ctx.strokeStyle = borderColors[this.currentMap] || 'rgba(0, 240, 255, 0.6)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(center, center, center - 2, 0, Math.PI * 2);
        ctx.stroke();

        // Player Arrow (Facing rotation)
        ctx.save();
        ctx.translate(center, center);
        ctx.rotate(-this.player.mesh.rotation.y + Math.PI);
        ctx.fillStyle = '#00f0ff';
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(5, 6);
        ctx.lineTo(0, 4);
        ctx.lineTo(-5, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    updateUI() {
        // Player HP / MP / XP Bars
        const hpFill = document.getElementById('hp-fill');
        const hpText = document.getElementById('hp-text');
        const mpFill = document.getElementById('mp-fill');
        const mpText = document.getElementById('mp-text');
        const xpFill = document.getElementById('xp-fill');
        const xpText = document.getElementById('xp-text');
        const levelBadge = document.getElementById('player-level-badge');
        const rankTitle = document.getElementById('player-rank-title');

        if (hpFill) hpFill.style.width = `${(this.player.hp / this.player.maxHp) * 100}%`;
        if (hpText) hpText.innerText = `${Math.ceil(this.player.hp)} / ${this.player.maxHp}`;

        if (mpFill) mpFill.style.width = `${(this.player.mana / this.player.maxMana) * 100}%`;
        if (mpText) mpText.innerText = `${Math.ceil(this.player.mana)} / ${this.player.maxMana}`;

        if (xpFill) xpFill.style.width = `${(this.player.xp / this.player.maxXp) * 100}%`;
        if (xpText) xpText.innerText = `${this.player.xp} / ${this.player.maxXp}`;

        if (levelBadge) levelBadge.innerText = `NÍV ${this.player.level}`;

        // Dynamic Rank Titles based on evolution level
        const ranks = [
            'Humano Aspirante',
            'Iniciador Ígneo',
            'Guardião Sagrado',
            'Mestre dos Trovões',
            'Divindade Celestial'
        ];
        if (rankTitle) rankTitle.innerText = ranks[Math.min(this.player.level - 1, ranks.length - 1)];

        // Boss Health Bar
        if (this.boss && this.boss.alive) {
            const bossFill = document.getElementById('boss-fill');
            const bossPct = (this.boss.hp / this.boss.maxHp) * 100;
            if (bossFill) bossFill.style.width = `${bossPct}%`;
        } else {
            const bossHud = document.getElementById('boss-hud');
            if (bossHud && bossHud.style.display !== 'none') {
                bossHud.style.display = 'none';
            }
        }

        // Spell Cooldown Overlays nos 5 Slots da Hotbar
        if (this.player && this.player.equippedSlots && this.spellManager) {
            for (let i = 0; i < 5; i++) {
                const slotEl = document.getElementById(`hotbar-slot-${i}`);
                const spellId = this.player.equippedSlots[i];
                if (slotEl && spellId) {
                    const cd = this.spellManager.cooldowns[spellId] || 0;
                    const cdOverlay = document.getElementById(`slot-cd-${i}`);
                    if (cd > 0) {
                        slotEl.classList.add('on-cooldown');
                        if (cdOverlay) cdOverlay.innerText = cd.toFixed(1);
                    } else {
                        slotEl.classList.remove('on-cooldown');
                    }
                }
            }
        }

        // Check Game Over
        if (this.player.hp <= 0 && !this.isGameOver) {
            this.triggerGameOver();
        }
    }

    triggerGameOver() {
        this.isGameOver = true;
        if (document.exitPointerLock) document.exitPointerLock();
        const overModal = document.getElementById('gameover-modal');
        if (overModal) overModal.classList.add('active');
    }

    restart() {
        window.location.reload();
    }

    updateSpellHotbarUI() {
        if (!this.player || !this.player.equippedSlots) return;

        if (!this.selectedSpell || !this.player.equippedSlots.includes(this.selectedSpell)) {
            this.selectedSpell = this.player.equippedSlots[0] || 'spark';
        }

        for (let i = 0; i < 5; i++) {
            const slotEl = document.getElementById(`hotbar-slot-${i}`);
            const spellId = this.player.equippedSlots[i];
            const spell = window.SPELLS_DATA ? window.SPELLS_DATA[spellId] : null;

            if (slotEl && spell) {
                const isLocked = this.player.level < spell.levelRequired;
                const isActive = this.selectedSpell === spellId;
                slotEl.classList.toggle('locked', isLocked);
                slotEl.classList.toggle('active', isActive);
                slotEl.title = `Slot ${i + 1}: ${spell.name} [Tecla ${i + 1} / NumPad ${i + 1}] ${isActive ? '— ⭐ PODER ATIVO NO CLIQUE DIREITO' : '— Clique para selecionar'} — ${spell.desc}`;

                const iconEl = document.getElementById(`slot-icon-${i}`);
                const nameEl = document.getElementById(`slot-name-${i}`);
                const lvlEl = document.getElementById(`slot-level-${i}`);
                const manaEl = document.getElementById(`slot-mana-${i}`);

                if (iconEl) iconEl.innerText = spell.icon;
                if (nameEl) nameEl.innerText = spell.name.split(' ')[0];
                const curLvl = (this.player.spellLevels && this.player.spellLevels[spellId]) || 1;
                if (lvlEl) lvlEl.innerText = `Nv.${curLvl}`;

                const manaDiscount = this.player.getSkillLevel ? (this.player.getSkillLevel('storm_mana_flow') * 0.12) : 0;
                const levelDiscount = (curLvl - 1) * 0.05;
                const totalDiscount = Math.min(0.65, manaDiscount + levelDiscount);
                const actualCost = Math.max(0, Math.floor(spell.manaCost * (1 - totalDiscount)));
                if (manaEl) manaEl.innerText = `${actualCost} MP`;
            }
        }
    }

    initUI() {
        // Audio Toggle Button
        const audioBtn = document.getElementById('audio-toggle-btn');
        if (audioBtn) {
            audioBtn.addEventListener('click', () => {
                const isMuted = this.soundEngine.toggleMute();
                audioBtn.innerText = isMuted ? '🔇' : '🔊';
            });
        }

        // Free Camera Button
        const camBtn = document.getElementById('btn-camera-mode');
        if (camBtn) {
            camBtn.addEventListener('click', () => this.toggleFreeCam());
        }

        // Inventory Button & Close Button
        const invBtn = document.getElementById('btn-inventory');
        if (invBtn) {
            invBtn.addEventListener('click', () => this.toggleInventory());
        }
        const closeInvBtn = document.getElementById('btn-close-inventory');
        if (closeInvBtn) {
            closeInvBtn.addEventListener('click', () => this.toggleInventory());
        }

        // Skills Tree Button, Close & Reset Buttons
        const skillsBtn = document.getElementById('btn-skills');
        if (skillsBtn) {
            skillsBtn.addEventListener('click', () => this.toggleSkillTree());
        }
        const closeSkillsBtn = document.getElementById('btn-close-skills');
        if (closeSkillsBtn) {
            closeSkillsBtn.addEventListener('click', () => this.toggleSkillTree());
        }
        const resetSkillsBtn = document.getElementById('btn-reset-skills');
        if (resetSkillsBtn) {
            resetSkillsBtn.addEventListener('click', () => {
                const res = this.player.resetSkills();
                if (res && res.success) {
                    this.renderSkillTreeUI();
                    this.renderInventoryLists();
                    this.updateUI();
                }
            });
        }

        // Grimório / Mini-Menu de Habilidades Buttons
        const drawerBtn = document.getElementById('btn-toggle-skills-drawer');
        if (drawerBtn) {
            drawerBtn.addEventListener('click', () => this.toggleSkillsDrawer());
        }
        const closeMiniBtn = document.getElementById('btn-close-mini-menu');
        if (closeMiniBtn) {
            closeMiniBtn.addEventListener('click', () => this.toggleSkillsDrawer());
        }
        const topGrimorioBtn = document.getElementById('btn-top-grimorio');
        if (topGrimorioBtn) {
            topGrimorioBtn.addEventListener('click', () => this.toggleSkillsDrawer());
        }

        // Weapon Slot Card click
        const weaponSlot = document.getElementById('slot-weapon');
        if (weaponSlot) {
            weaponSlot.addEventListener('click', () => this.cycleWeapon(1));
        }

        // Restart buttons
        const restartBtn = document.getElementById('restart-btn');
        if (restartBtn) restartBtn.addEventListener('click', () => this.restart());
        const resumeBtn = document.getElementById('resume-btn');
        if (resumeBtn) resumeBtn.addEventListener('click', () => this.togglePause());

        // Initialize Drag and Drop on Hotbar Slots & Initial Render
        this.initHotbarDragAndDrop();
        this.updateSpellHotbarUI();
        this.updateWeaponSlotUI();
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        requestAnimationFrame(this.animate);

        const delta = Math.min(this.clock.getDelta(), 0.1);

        if (!this.isPaused && !this.isGameOver) {
            let isMoving = false;
            let moveDir = new THREE.Vector3();

            if (this.isFreeCam) {
                // Free Camera Flying Movement
                const camSpeed = (this.keys['ShiftLeft'] || this.keys['ShiftRight'] ? 38 : 20) * delta;
                const forward = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(this.freeCamPitch, this.freeCamYaw, 0, 'YXZ'));
                const right = new THREE.Vector3(1, 0, 0).applyEuler(new THREE.Euler(0, this.freeCamYaw, 0, 'YXZ'));

                if (this.keys['KeyW']) this.freeCamPos.addScaledVector(forward, camSpeed);
                if (this.keys['KeyS']) this.freeCamPos.addScaledVector(forward, -camSpeed);
                if (this.keys['KeyD']) this.freeCamPos.addScaledVector(right, camSpeed);
                if (this.keys['KeyA']) this.freeCamPos.addScaledVector(right, -camSpeed);
                if (this.keys['Space']) this.freeCamPos.y += camSpeed;
                if (this.keys['KeyQ']) this.freeCamPos.y -= camSpeed;

                this.camera.position.copy(this.freeCamPos);
                this.camera.rotation.set(this.freeCamPitch, this.freeCamYaw, 0, 'YXZ');
            } else {
                // Standard Player Movement
                moveDir = this.getMovementVector();
                isMoving = moveDir.lengthSq() > 0;

                if (isMoving && !this.player.isDashing) {
                    this.player.mesh.position.addScaledVector(moveDir, this.player.speed * delta);
                    const targetRot = Math.atan2(moveDir.x, moveDir.z);
                    this.player.mesh.rotation.y = targetRot;
                }
            }

            // Strict World Boundary Clamping (Garante que o jogador nunca saia do mapa)
            const maxRadius = 152;
            const currentDist = Math.hypot(this.player.mesh.position.x, this.player.mesh.position.z);
            if (currentDist > maxRadius) {
                const angle = Math.atan2(this.player.mesh.position.z, this.player.mesh.position.x);
                this.player.mesh.position.x = Math.cos(angle) * maxRadius;
                this.player.mesh.position.z = Math.sin(angle) * maxRadius;
            }
            // Salvaguarda de Emergência: se por algum motivo for NaN ou estiver fora do mundo
            if (isNaN(this.player.mesh.position.x) || isNaN(this.player.mesh.position.z) || currentDist > 180) {
                this.player.mesh.position.set(0, 0, 5);
                this.showFloatingDamage(new THREE.Vector3(0, 2.5, 0), '✨ Retornado ao Ponto Seguro!', 'damage-spark');
            }
            this.player.mesh.position.y = 0; // Fixa os pés no chão, impedindo quedas no vazio

            // Update Entities
            this.player.update(delta, isMoving);
            this.checkSanctuaryHealing(delta);

            // Update Spells & Particles
            this.spellManager.update(delta, this.player, this.monsters, (pos, text, colorClass) => {
                this.showFloatingDamage(pos, text, colorClass);
            });

            // Update Monsters
            for (let i = this.monsters.length - 1; i >= 0; i--) {
                const m = this.monsters[i];
                if (m.alive) {
                    m.update(delta, this.player, this.camera);
                } else if (!m.mesh.parent) {
                    this.monsters.splice(i, 1);
                }
            }

            // Sanctuary Rune & Barrier Rotations
            if (this.sanctuaryRune && this.sanctuaryRune.visible) {
                this.sanctuaryRune.rotation.z += 0.4 * delta;
            }
            if (this.barrier) {
                this.barrier.rotation.y += 0.04 * delta;
            }

            // Animação dos Portais (Giro do Vórtice e Runa)
            for (let i = 0; i < this.portals.length; i++) {
                const p = this.portals[i];
                if (p.vortexMesh) p.vortexMesh.rotation.z += 1.2 * delta;
                if (p.runeMesh) {
                    p.runeMesh.rotation.y += 1.8 * delta;
                    p.runeMesh.rotation.x += 0.9 * delta;
                }
            }

            // Atualização de Partículas Ambientais (Areia, Neve, Poeira Estelar)
            this.updateAmbientParticles(delta);

            // Verificação de Proximidade com Portais Dimensionais
            let nearPortal = null;
            if (this.player && !this.isTeleporting) {
                const playerPos = this.player.mesh.position;
                for (let i = 0; i < this.portals.length; i++) {
                    const p = this.portals[i];
                    const dist = Math.hypot(playerPos.x - p.x, playerPos.z - p.z);
                    if (dist <= 2.3) {
                        this.travelToMap(p.targetMap);
                        break;
                    } else if (dist <= 5.2) {
                        nearPortal = p;
                    }
                }
            }

            const promptEl = document.getElementById('portal-prompt');
            if (nearPortal && !this.isTeleporting) {
                this.activeNearPortal = nearPortal;
                if (promptEl) {
                    promptEl.classList.add('active');
                    const destEl = document.getElementById('portal-prompt-dest');
                    if (destEl) destEl.innerText = `${nearPortal.icon} Portal para: ${nearPortal.label}`;
                }
            } else {
                this.activeNearPortal = null;
                if (promptEl) promptEl.classList.remove('active');
            }

            // Minimap
            this.renderMinimap();

            // UI Bars
            this.updateUI();
        }

        // Action Camera Follow (When NOT in FreeCam)
        if (!this.isFreeCam) {
            const playerPos = this.player.mesh.position;
            const camOffsetX = Math.sin(this.camAngleX) * Math.cos(this.camAngleY) * this.camDistance;
            const camOffsetY = Math.sin(this.camAngleY) * this.camDistance + this.camHeight;
            const camOffsetZ = Math.cos(this.camAngleX) * Math.cos(this.camAngleY) * this.camDistance;

            const targetCamPos = playerPos.clone().add(new THREE.Vector3(camOffsetX, camOffsetY, camOffsetZ));

            // Garante que a câmera nunca entre debaixo da terra
            targetCamPos.y = Math.max(1.0, targetCamPos.y);

            // Screen Shake offset
            if (this.shakeTimer > 0) {
                this.shakeTimer -= delta;
                targetCamPos.x += (Math.random() - 0.5) * this.shakeIntensity;
                targetCamPos.y += (Math.random() - 0.5) * this.shakeIntensity;
                targetCamPos.z += (Math.random() - 0.5) * this.shakeIntensity;
            }

            this.camera.position.lerp(targetCamPos, 0.18);
            this.camera.lookAt(playerPos.x, playerPos.y + 1.5, playerPos.z);
        }

        // Render Frame
        this.renderer.render(this.scene, this.camera);
    }
}

// Global bootstrap
window.addEventListener('DOMContentLoaded', () => {
    window.gameInstance = new Game();
});
