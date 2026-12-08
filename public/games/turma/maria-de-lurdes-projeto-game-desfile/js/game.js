/**
 * Fashion Runway 3D - Main Game Controller & State Machine
 * Fully Modular Dress-Up Engine with Independent Swappable Layers
 */

class FashionGame {
    constructor() {
        this.container = document.getElementById('canvas-container');
        this.state = 'CAMARIM'; // CAMARIM, DESFILE, RESULTADOS

        // Three.js Core
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x06060a);
        this.clock = new THREE.Clock();

        this.initCamera();
        this.initRenderer();
        this.initControls();

        // 3D Model & Environment
        this.environment = new RunwayEnvironment(this.scene, this.renderer);
        this.model = new FashionModel(this.scene);

        // Modular 2D Doll Layer Renderer (Separated Clothes, Hair, Shoes, Makeup, Skin)
        this.doll = new GlamDollRenderer('doll-canvas');

        // Runway Walk Logic
        this.runwayStartZ = -14.5;
        this.runwayTipZ = 14.5;
        this.modelZ = this.runwayStartZ;
        this.walkDirection = 1;
        this.isPosing = false;
        this.poseDuration = 0;
        this.poseTimer = 0;

        // Score & Poses
        this.fashionScore = 200;
        this.posesCompleted = 0;
        this.poseZones = [
            { z: -5.0, triggered: false, label: "Ponto Fashion 1" },
            { z: 4.5, triggered: false, label: "Ponto Fashion 2" },
            { z: 14.2, triggered: false, label: "Pit Stop Fotógrafos!", isTip: true }
        ];

        this.activeCameraMode = 'front';
        this.activeCategory = 'bottoms'; // Default active tab

        // Setup UI & Events
        this.initUI();
        this.renderCategoryItems(this.activeCategory);
        this.setupEventListeners();

        // Start Loop
        this.animate = this.animate.bind(this);
        requestAnimationFrame(this.animate);
    }

    initCamera() {
        this.camera = new THREE.PerspectiveCamera(
            45,
            window.innerWidth / window.innerHeight,
            0.1,
            100
        );
        this.camera.position.set(0, 1.45, 4.2);
    }

    initRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            preserveDrawingBuffer: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.15;
        this.container.appendChild(this.renderer.domElement);
    }

    initControls() {
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.target.set(0, 1.25, 0);
        this.controls.maxPolarAngle = Math.PI / 2 + 0.05;
        this.controls.minDistance = 1.8;
        this.controls.maxDistance = 7.0;
        this.controls.enabled = false;
    }

    // ================= STATE TRANSITIONS =================
    enterDressingRoom() {
        this.state = 'CAMARIM';
        this.environment.setMode('dressing');
        this.environment.stopConfetti();

        this.model.group.position.set(0, 0, 0);
        this.model.group.rotation.set(0, 0, 0);
        this.model.animState = 'idle';

        if (window.fashionAudio) {
            window.fashionAudio.setMode('dressing');
            window.fashionAudio.startMusic();
        }

        document.getElementById('screen-dressing').classList.remove('hidden');
        document.getElementById('screen-runway').classList.add('hidden');
        document.getElementById('screen-results').classList.add('hidden');
    }

    startRunwayShow() {
        this.state = 'DESFILE';
        this.environment.setMode('runway');
        this.environment.stopConfetti();

        // Sync 3D Model with 2D Doll Customizations
        this.sync3DModelWithDoll();

        this.modelZ = this.runwayStartZ;
        this.walkDirection = 1;
        this.isPosing = false;
        this.model.animState = 'walk';
        this.model.group.position.set(0, 0, this.modelZ);
        this.model.group.rotation.set(0, 0, 0);

        this.fashionScore = 200;
        this.posesCompleted = 0;
        this.poseZones.forEach(z => z.triggered = false);
        this.updateScoreUI();

        this.activeCameraMode = 'front';

        if (window.fashionAudio) {
            window.fashionAudio.setMode('runway');
            window.fashionAudio.startMusic();
            window.fashionAudio.playCameraFlash();
        }

        document.getElementById('screen-dressing').classList.add('hidden');
        document.getElementById('screen-runway').classList.remove('hidden');
        document.getElementById('screen-results').classList.add('hidden');

        this.showRunwayAlert("✨ PARIS FASHION WEEK: O DESFILE COMEÇOU! ✨");
    }

    sync3DModelWithDoll() {
        const d = this.doll.style;
        this.model.style.skinTone = d.skinTone;
        this.model.style.hairColor = d.hairColor;
        this.model.style.lipstickColor = d.lipstickColor;
        this.model.style.eyeColor = d.eyeColor;

        // Hair Map
        const hairMap = { 'waves': 'hollywood_waves', 'bun': 'high_bun', 'bob': 'french_bob', 'afro': 'afro_puffs', 'pony': 'sleek_ponytail', 'braids': 'couture_braids' };
        this.model.style.hairStyle = hairMap[d.hairStyle] || 'hollywood_waves';

        // Outfit Map
        if (d.clothingType === 'dress') {
            if (d.dressId === 'mermaid_gold') {
                this.model.style.outfitId = 'mermaid_gown';
                this.model.style.outfitColor = '#D4AF37';
                this.model.style.fabricType = 'glitter';
            } else if (d.dressId === 'femme_red') {
                this.model.style.outfitId = 'femme_fatale';
                this.model.style.outfitColor = '#B8001F';
                this.model.style.fabricType = 'velvet';
            } else if (d.dressId === 'princess_pink') {
                this.model.style.outfitId = 'ballgown_princess';
                this.model.style.outfitColor = '#FF69B4';
                this.model.style.fabricType = 'glitter';
            }
        } else {
            if (d.bottomId === 'gold_skirt') {
                this.model.style.outfitId = 'mermaid_gown';
                this.model.style.outfitColor = '#D4AF37';
            } else if (d.bottomId === 'red_slit') {
                this.model.style.outfitId = 'femme_fatale';
                this.model.style.outfitColor = '#B8001F';
            } else if (d.bottomId === 'princess_tulle') {
                this.model.style.outfitId = 'ballgown_princess';
                this.model.style.outfitColor = '#FF69B4';
            } else if (d.bottomId === 'palazzo_pants') {
                this.model.style.outfitId = 'power_suit';
                this.model.style.outfitColor = '#263238';
            } else {
                this.model.style.outfitId = 'power_suit';
                this.model.style.outfitColor = '#b39ddb';
            }
        }

        // Accessories
        this.model.style.accessories.wings = d.accessories.wings;
        this.model.style.accessories.tiara = d.accessories.tiara;
        this.model.style.accessories.jewelry = d.accessories.jewelry;
        this.model.style.accessories.glasses = d.accessories.glasses;
        this.model.style.accessories.clutch = d.accessories.clutch;

        // Apply
        this.model.updateSkinColor();
        this.model.updateHair();
        this.model.updateOutfit();
        this.model.updateShoes();
        this.model.updateAccessories();
    }

    finishRunwayShow() {
        this.state = 'RESULTADOS';
        this.environment.startConfetti();
        this.model.animState = 'pose';
        this.model.currentPose = 'pose_hip';
        this.model.poseTime = 0;

        if (window.fashionAudio) {
            window.fashionAudio.playFanfare();
            window.fashionAudio.playApplause();
        }

        document.getElementById('screen-runway').classList.add('hidden');
        document.getElementById('screen-results').classList.remove('hidden');

        const baseScore = Math.min(10.0, 9.3 + (this.fashionScore / 1000) * 0.7);
        const scoreAnna = (baseScore).toFixed(1);
        const scoreAdut = Math.min(10.0, baseScore + (Math.random() * 0.2)).toFixed(1);
        const scoreStella = Math.min(10.0, baseScore + (Math.random() * 0.1)).toFixed(1);

        document.getElementById('score-anna').innerText = scoreAnna;
        document.getElementById('score-adut').innerText = scoreAdut;
        document.getElementById('score-stella').innerText = scoreStella;
        document.getElementById('final-fashion-score').innerText = Math.floor(this.fashionScore) + " pts";

        this.generateMagazineCover();
    }

    // ================= RUNWAY UPDATE LOOP =================
    updateRunway(delta) {
        if (this.isPosing) {
            this.poseTimer += delta;
            this.model.update(delta);

            if (this.poseTimer >= this.poseDuration) {
                this.isPosing = false;
                this.model.animState = 'walk';
                this.model.group.rotation.y = (this.walkDirection === 1) ? 0 : Math.PI;
                document.getElementById('pose-prompt-bar').classList.add('hidden');

                if (this.walkDirection === -1 && this.modelZ <= this.runwayStartZ + 0.5) {
                    this.finishRunwayShow();
                }
            }
            return;
        }

        const walkSpeed = 2.4 * this.walkDirection;
        this.modelZ += walkSpeed * delta;
        this.model.group.position.z = this.modelZ;
        this.model.update(delta);

        this.poseZones.forEach(zone => {
            if (!zone.triggered && Math.abs(this.modelZ - zone.z) < 0.6) {
                zone.triggered = true;
                this.triggerPoseOpportunity(zone);
            }
        });

        if (this.walkDirection === 1 && this.modelZ >= this.runwayTipZ) {
            this.modelZ = this.runwayTipZ;
            this.triggerGrandFinalePose();
        }

        if (this.walkDirection === -1 && this.modelZ <= this.runwayStartZ) {
            this.finishRunwayShow();
        }
    }

    triggerPoseOpportunity(zone) {
        const promptBar = document.getElementById('pose-prompt-bar');
        promptBar.classList.remove('hidden');
        document.getElementById('pose-prompt-title').innerText = `📸 ${zone.label.toUpperCase()}! ESCOLHA SUA POSE:`;

        clearTimeout(this.poseTimeout);
        this.poseTimeout = setTimeout(() => {
            if (!this.isPosing && this.state === 'DESFILE') {
                this.performPose('pose_hip', false);
            }
        }, 2800);
    }

    triggerGrandFinalePose() {
        this.walkDirection = -1;
        this.triggerPoseOpportunity({ z: this.runwayTipZ, label: "GRANDE FINAL PARA OS FOTÓGRAFOS!" });
        this.activeCameraMode = 'press';
    }

    performPose(poseName, manualClick = true) {
        clearTimeout(this.poseTimeout);
        this.isPosing = true;
        this.poseTimer = 0;
        this.poseDuration = (poseName === 'pose_spin') ? 2.2 : 2.5;

        this.model.animState = 'pose';
        this.model.currentPose = poseName;
        this.model.poseTime = 0;

        document.getElementById('pose-prompt-bar').classList.add('hidden');

        if (manualClick) {
            this.fashionScore += 150;
            this.posesCompleted++;
            this.showRunwayAlert("✨ POSE PERFEITA! +150 PTS ✨");
            if (window.fashionAudio) window.fashionAudio.playPoseSuccess();
        }

        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                this.environment.triggerFlash();
            }, i * 140);
        }

        this.updateScoreUI();
    }

    updateScoreUI() {
        const el = document.getElementById('runway-score-display');
        if (el) el.innerText = `FASHION SCORE: ${this.fashionScore}`;
    }

    showRunwayAlert(text) {
        const alertBox = document.getElementById('runway-floating-alert');
        if (alertBox) {
            alertBox.innerText = text;
            alertBox.classList.remove('opacity-0');
            alertBox.classList.add('opacity-100');
            clearTimeout(this.alertTimeout);
            this.alertTimeout = setTimeout(() => {
                alertBox.classList.remove('opacity-100');
                alertBox.classList.add('opacity-0');
            }, 2000);
        }
    }

    updateRunwayCamera() {
        const target = this.model.group.position.clone();
        target.y = 1.35;

        switch (this.activeCameraMode) {
            case 'front':
                this.camera.position.lerp(new THREE.Vector3(0, 1.45, this.runwayTipZ + 7.5), 0.05);
                this.camera.lookAt(target);
                break;
            case 'side':
                this.camera.position.lerp(new THREE.Vector3(4.8, 1.7, this.modelZ + 1.5), 0.05);
                this.camera.lookAt(target);
                break;
            case 'close':
                this.camera.position.lerp(new THREE.Vector3(0.5, 1.6, this.modelZ + 2.2), 0.08);
                this.camera.lookAt(new THREE.Vector3(target.x, 1.55, target.z));
                break;
            case 'press':
                this.camera.position.lerp(new THREE.Vector3(1.0, 0.45, this.runwayTipZ + 2.8), 0.08);
                this.camera.lookAt(new THREE.Vector3(target.x, 1.4, target.z));
                break;
        }
    }

    // ================= MODULAR DRESSING SHELF ITEMS =================
    renderCategoryItems(category) {
        const shelfList = document.getElementById('shelf-items-list');
        if (!shelfList) return;
        shelfList.innerHTML = '';

        const itemsDatabase = {
            hair: [
                { id: 'waves', name: 'Ondas Hollywood', icon: '🌊', desc: 'Longo Ondulado' },
                { id: 'bun', name: 'Coque Alto Chic', icon: '👸', desc: 'Coque de Gala' },
                { id: 'bob', name: 'Bob Francês', icon: '💇‍♀️', desc: 'Moderno Chanel' },
                { id: 'afro', name: 'Afro Puffs', icon: '👑', desc: 'Puffs com Ouro' },
                { id: 'pony', name: 'Rabo de Cavalo', icon: '🐎', desc: 'Alto e Puxado' },
                { id: 'braids', name: 'Tranças Longas', icon: '✨', desc: 'Tranças Duplas' }
            ],
            haircolor: [
                { id: 'brunette', name: 'Castanho Glam', color: '#4a2511', desc: 'Chocolate Quente' },
                { id: 'blonde', name: 'Loiro Platinado', color: '#f0e6d2', desc: 'Champagne Glow' },
                { id: 'black', name: 'Preto Ônix', color: '#111111', desc: 'Brilho Noturno' },
                { id: 'auburn', name: 'Ruivo Fogo', color: '#9e3316', desc: 'Cobre Vibrante' },
                { id: 'pink', name: 'Rosa Pastel', color: '#f4a6b8', desc: 'Doce Algodão' },
                { id: 'blue', name: 'Azul Elétrico', color: '#1a237e', desc: 'Cyber Navy' },
                { id: 'lavender', name: 'Lavanda Silver', color: '#c5b4e3', desc: 'Prata Mística' },
                { id: 'rosegold', name: 'Rose Gold', color: '#b76e79', desc: 'Ouro Rosé' }
            ],
            tops: [
                { id: 'lace_crop', name: 'Top Renda Rose', icon: '👙', desc: 'Renda Delicada' },
                { id: 'gold_corset', name: 'Corset Imperial Gold', icon: '✨', desc: 'Bordado em Ouro' },
                { id: 'velvet_bustier', name: 'Bustier Rouge', icon: '🌹', desc: 'Veludo Vermelho' },
                { id: 'cyber_top', name: 'Top Cyber Neon', icon: '⚡', desc: 'Holográfico' },
                { id: 'noir_silk', name: 'Bralette Noir Seda', icon: '🖤', desc: 'Seda Pura' }
            ],
            bottoms: [
                { id: 'lilac_shorts', name: 'Shorts Lilás Chic', icon: '🩳', desc: 'Alfaiataria' },
                { id: 'gold_skirt', name: 'Saia Sereia Ouro', icon: '🧜‍♀️', desc: 'Cauda de Babados' },
                { id: 'red_slit', name: 'Saia Fenda Veludo', icon: '👠', desc: 'Fenda Daring' },
                { id: 'princess_tulle', name: 'Saia Princesa Tule', icon: '💃', desc: 'Rodada com Brilhos' },
                { id: 'palazzo_pants', name: 'Pantalona Paris', icon: '👖', desc: 'Seda com Pregas' }
            ],
            dresses: [
                { id: 'mermaid_gold', name: 'Vestido Imperial Gold', icon: '🧜‍♀️', desc: 'Alta-Costura Paris' },
                { id: 'femme_red', name: 'Vestido Femme Fatale', icon: '👠', desc: 'Veludo com Fenda' },
                { id: 'princess_pink', name: 'Vestido Princesa', icon: '💃', desc: 'Gala com Tule Rosa' }
            ],
            shoes: [
                { id: 'stiletto_gold', name: 'Stiletto Dourado', icon: '👠', desc: 'Salto 12cm Ouro' },
                { id: 'scarpin_red', name: 'Scarpin Vermelho', icon: '👠', desc: 'Solado Vermelho' },
                { id: 'crystal_sandal', name: 'Sandália Cristal', icon: '💎', desc: 'Tiras de Diamante' },
                { id: 'boots_black', name: 'Bota Over-The-Knee', icon: '👢', desc: 'Couro Preto' }
            ],
            lips: [
                { id: 'red_lip', name: 'Red Carpet', color: '#C41E3A', desc: 'Vermelho Paixão' },
                { id: 'nude_lip', name: 'Nude Glossy', color: '#C58569', desc: 'Nude Brilhante' },
                { id: 'vamp_lip', name: 'Vinho Vamp', color: '#601222', desc: 'Bordeaux Intenso' },
                { id: 'pink_lip', name: 'Rosa Barbie', color: '#E03177', desc: 'Pink Vibrante' },
                { id: 'gold_lip', name: 'Ouro Luxo', color: '#CBA135', desc: 'Brilho Metálico' }
            ],
            eyes: [
                { id: 'emerald', name: 'Verde Esmeralda', color: '#2d6a4f', desc: 'Esmeralda Radiante' },
                { id: 'sapphire', name: 'Azul Safira', color: '#1d4ed8', desc: 'Safira Profundo' },
                { id: 'amber', name: 'Castanho Mel', color: '#854d0e', desc: 'Olhos de Mel' },
                { id: 'obsidian', name: 'Preto Profundo', color: '#0f172a', desc: 'Ônix Misterioso' }
            ],
            jewelry: [
                { id: 'tiara', name: 'Tiara de Diamantes', icon: '👑', desc: 'Coroa Imperial' },
                { id: 'necklace', name: 'Colar & Brincos', icon: '📿', desc: 'Choker de Cristais' },
                { id: 'glasses', name: 'Óculos Cat-Eye', icon: '🕶️', desc: 'Grife de Paris' },
                { id: 'clutch', name: 'Bolsa Clutch Ouro', icon: '👛', desc: 'Pochete de Mão' }
            ],
            wings: [
                { id: 'wings_toggle_on', name: 'Colocar Asas de Anjo', icon: '🪽', wings: true, desc: 'Victoria Runway' },
                { id: 'wings_toggle_off', name: 'Tirar Asas', icon: '✨', wings: false, desc: 'Sem Asas' }
            ],
            skin: [
                { id: 'skin_porcelain', name: 'Porcelana', color: '#F5D6C6', desc: 'Tom Claro' },
                { id: 'skin_rose', name: 'Rosado', color: '#FFDFD3', desc: 'Tom Rosado' },
                { id: 'skin_bronze', name: 'Bronze Dourado', color: '#D9A066', desc: 'Glow Bronzeado' },
                { id: 'skin_caramel', name: 'Caramelo Quente', color: '#C68A4C', desc: 'Caramelo Iluminado' },
                { id: 'skin_morena', name: 'Morena Chic', color: '#A66B38', desc: 'Morena Alta Moda' },
                { id: 'skin_ebony', name: 'Ébano Radiante', color: '#4A2E1B', desc: 'Ébano Nobre' }
            ]
        };

        const currentList = itemsDatabase[category] || itemsDatabase.bottoms;

        currentList.forEach(item => {
            const card = document.createElement('div');
            card.className = 'shelf-item-card';

            if (item.color) {
                card.innerHTML = `
                    <div class="shelf-dot" style="background:${item.color};"></div>
                    <div class="shelf-item-name">${item.name}</div>
                    <div class="shelf-item-tag">${item.desc}</div>
                `;
            } else {
                card.innerHTML = `
                    <div class="shelf-item-icon">${item.icon}</div>
                    <div class="shelf-item-name">${item.name}</div>
                    <div class="shelf-item-tag">${item.desc}</div>
                `;
            }

            card.addEventListener('click', () => {
                document.querySelectorAll('.shelf-item-card').forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                this.applyModularCustomization(category, item);
            });

            shelfList.appendChild(card);
        });
    }

    applyModularCustomization(category, item) {
        if (window.fashionAudio) window.fashionAudio.playEquip();

        switch (category) {
            case 'hair':
                this.doll.style.hairStyle = item.id;
                break;
            case 'haircolor':
                this.doll.style.hairColor = item.color;
                break;
            case 'tops':
                this.doll.style.clothingType = 'separates';
                this.doll.style.topId = item.id;
                break;
            case 'bottoms':
                this.doll.style.clothingType = 'separates';
                this.doll.style.bottomId = item.id;
                break;
            case 'dresses':
                this.doll.style.clothingType = 'dress';
                this.doll.style.dressId = item.id;
                break;
            case 'shoes':
                this.doll.style.shoesId = item.id;
                break;
            case 'lips':
                this.doll.style.lipstickColor = item.color;
                break;
            case 'eyes':
                this.doll.style.eyeColor = item.color;
                break;
            case 'jewelry':
                if (item.id === 'tiara') {
                    this.doll.style.accessories.tiara = !this.doll.style.accessories.tiara;
                } else if (item.id === 'necklace') {
                    this.doll.style.accessories.jewelry = !this.doll.style.accessories.jewelry;
                } else if (item.id === 'glasses') {
                    this.doll.style.accessories.glasses = !this.doll.style.accessories.glasses;
                } else if (item.id === 'clutch') {
                    this.doll.style.accessories.clutch = !this.doll.style.accessories.clutch;
                }
                break;
            case 'wings':
                this.doll.style.accessories.wings = item.wings;
                break;
            case 'skin':
                this.doll.style.skinTone = item.color;
                break;
        }

        // Re-render doll canvas in real time!
        this.doll.render();
        this.createSparkleBurst();
    }

    createSparkleBurst() {
        const stage = document.getElementById('model-stage-box');
        if (!stage) return;
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle-particle';
        sparkle.innerText = '✨';
        sparkle.style.top = `${30 + Math.random() * 40}%`;
        sparkle.style.left = `${25 + Math.random() * 50}%`;
        stage.appendChild(sparkle);
        setTimeout(() => sparkle.remove(), 1800);
    }

    randomizeLook() {
        const hairs = ['waves', 'bun', 'bob', 'afro', 'pony', 'braids'];
        const colors = ['#4a2511', '#f0e6d2', '#111111', '#9e3316', '#f4a6b8', '#1a237e'];
        const tops = ['lace_crop', 'gold_corset', 'velvet_bustier', 'cyber_top', 'noir_silk'];
        const bottoms = ['lilac_shorts', 'gold_skirt', 'red_slit', 'princess_tulle', 'palazzo_pants'];
        const lips = ['#C41E3A', '#C58569', '#601222', '#E03177', '#CBA135'];
        const eyes = ['#2d6a4f', '#1d4ed8', '#854d0e', '#0f172a'];
        const skins = ['#F5D6C6', '#D9A066', '#A66B38', '#4A2E1B'];

        this.doll.style.clothingType = 'separates';
        this.doll.style.hairStyle = hairs[Math.floor(Math.random() * hairs.length)];
        this.doll.style.hairColor = colors[Math.floor(Math.random() * colors.length)];
        this.doll.style.topId = tops[Math.floor(Math.random() * tops.length)];
        this.doll.style.bottomId = bottoms[Math.floor(Math.random() * bottoms.length)];
        this.doll.style.lipstickColor = lips[Math.floor(Math.random() * lips.length)];
        this.doll.style.eyeColor = eyes[Math.floor(Math.random() * eyes.length)];
        this.doll.style.skinTone = skins[Math.floor(Math.random() * skins.length)];
        this.doll.style.accessories.wings = Math.random() < 0.35;
        this.doll.style.accessories.tiara = Math.random() < 0.5;

        this.doll.render();
        if (window.fashionAudio) window.fashionAudio.playPoseSuccess();
        this.createSparkleBurst();
    }

    resetLook() {
        // Reset to initial base lingerie & wavy hair look matching reference
        this.doll.style = {
            skinTone: '#D9A066',
            eyeColor: '#2d6a4f',
            lipstickColor: '#C41E3A',
            hairStyle: 'waves',
            hairColor: '#4a2511',
            clothingType: 'separates',
            dressId: null,
            topId: 'lace_crop',
            bottomId: 'lilac_shorts',
            shoesId: 'stiletto_gold',
            accessories: {
                tiara: false,
                wings: false,
                jewelry: true,
                glasses: false,
                clutch: false
            }
        };
        this.doll.render();
        if (window.fashionAudio) window.fashionAudio.playClick();
    }

    // ================= MAGAZINE COVER GENERATOR =================
    generateMagazineCover() {
        const coverImg = document.getElementById('magazine-model-photo');
        if (coverImg && this.doll.canvas) {
            coverImg.src = this.doll.canvas.toDataURL('image/png');
        }

        const titleEl = document.getElementById('mag-outfit-title');
        if (titleEl) {
            titleEl.innerText = 'HAUTE COUTURE EXCLUSIVE';
        }
    }

    downloadMagazineCover() {
        if (!this.doll || !this.doll.canvas) return;

        const downloadCanvas = document.createElement('canvas');
        downloadCanvas.width = 800;
        downloadCanvas.height = 1100;
        const ctx = downloadCanvas.getContext('2d');

        // Draw Luxury Dark Background
        const bgGrad = ctx.createLinearGradient(0, 0, 0, 1100);
        bgGrad.addColorStop(0, '#0c0a14');
        bgGrad.addColorStop(0.5, '#1e1428');
        bgGrad.addColorStop(1, '#08060f');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, 800, 1100);

        // Draw Custom Doll Canvas onto Cover
        ctx.drawImage(this.doll.canvas, 80, 50, 640, 920);

        // Luxury Gradient Vignette
        const grad = ctx.createLinearGradient(0, 0, 0, 1100);
        grad.addColorStop(0, 'rgba(10, 8, 15, 0.85)');
        grad.addColorStop(0.2, 'rgba(10, 8, 15, 0.0)');
        grad.addColorStop(0.72, 'rgba(10, 8, 15, 0.0)');
        grad.addColorStop(1, 'rgba(10, 8, 15, 0.92)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 800, 1100);

        // Gold Outer Border
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 14;
        ctx.strokeRect(20, 20, 760, 1060);

        ctx.strokeStyle = 'rgba(255, 215, 0, 0.5)';
        ctx.lineWidth = 2;
        ctx.strokeRect(32, 32, 736, 1036);

        // Magazine Logo: VOGUE
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 90px "Playfair Display", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
        ctx.shadowBlur = 18;
        ctx.fillText('VOGUE', 400, 135);

        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 20px "Montserrat", sans-serif';
        ctx.letterSpacing = '6px';
        ctx.fillText('HAUTE COUTURE PARIS • EDIÇÃO EXCLUSIVA', 400, 178);

        // Headlines
        ctx.textAlign = 'left';
        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 36px "Playfair Display", Georgia, serif';
        ctx.fillText('O LOOK QUE PAROU PARIS!', 55, 930);

        ctx.fillStyle = '#ffffff';
        ctx.font = '22px "Montserrat", sans-serif';
        ctx.fillText('ESTRELA ABSOLUTA DA FASHION WEEK', 55, 970);

        ctx.fillStyle = '#ffe680';
        ctx.font = 'bold 24px "Montserrat", sans-serif';
        ctx.fillText(`NOTA MÁXIMA DOS JURADOS • ${Math.floor(this.fashionScore)} PTS`, 55, 1015);

        const link = document.createElement('a');
        link.download = `VOGUE_FASHION_DESFILE_${Date.now()}.png`;
        link.href = downloadCanvas.toDataURL('image/png');
        link.click();

        if (window.fashionAudio) window.fashionAudio.playCameraFlash();
    }

    // ================= EVENT LISTENERS & UI BINDINGS =================
    initUI() {
        const catBtns = document.querySelectorAll('.circle-cat-btn');
        catBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                catBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                this.activeCategory = btn.dataset.cat;
                this.renderCategoryItems(this.activeCategory);

                if (window.fashionAudio) window.fashionAudio.playClick();
            });
        });

        const shelfList = document.getElementById('shelf-items-list');
        const btnUp = document.getElementById('shelf-up');
        const btnDown = document.getElementById('shelf-down');
        if (btnUp && shelfList) {
            btnUp.addEventListener('click', () => shelfList.scrollBy({ top: -140, behavior: 'smooth' }));
        }
        if (btnDown && shelfList) {
            btnDown.addEventListener('click', () => shelfList.scrollBy({ top: 140, behavior: 'smooth' }));
        }

        const btnDice = document.getElementById('btn-random-look');
        if (btnDice) {
            btnDice.addEventListener('click', () => this.randomizeLook());
        }

        const btnQuickPhoto = document.getElementById('btn-quick-photo');
        if (btnQuickPhoto) {
            btnQuickPhoto.addEventListener('click', () => {
                if (window.fashionAudio) window.fashionAudio.playCameraFlash();
                this.downloadMagazineCover();
            });
        }

        const btnReset = document.getElementById('btn-reset-look');
        if (btnReset) {
            btnReset.addEventListener('click', () => this.resetLook());
        }

        const btnStartRunway = document.getElementById('btn-start-runway');
        if (btnStartRunway) {
            btnStartRunway.addEventListener('click', () => this.startRunwayShow());
        }

        document.querySelectorAll('[data-cam]').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('[data-cam]').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.activeCameraMode = btn.dataset.cam;
                if (window.fashionAudio) window.fashionAudio.playClick();
            });
        });

        document.querySelectorAll('[data-pose]').forEach(btn => {
            btn.addEventListener('click', () => this.performPose(btn.dataset.pose, true));
        });

        const btnReplay = document.getElementById('btn-replay-runway');
        if (btnReplay) {
            btnReplay.addEventListener('click', () => this.startRunwayShow());
        }

        const btnBackDressing = document.getElementById('btn-back-dressing');
        if (btnBackDressing) {
            btnBackDressing.addEventListener('click', () => this.enterDressingRoom());
        }

        const btnDownloadMag = document.getElementById('btn-download-mag');
        if (btnDownloadMag) {
            btnDownloadMag.addEventListener('click', () => this.downloadMagazineCover());
        }

        const btnMute = document.getElementById('btn-toggle-sound');
        if (btnMute) {
            btnMute.addEventListener('click', () => {
                const muted = window.fashionAudio.toggleMute();
                btnMute.innerHTML = muted ? '🔇 Áudio Mudo' : '🔊 Música & Sons';
            });
        }
    }

    setupEventListeners() {
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        window.addEventListener('keydown', (e) => {
            if (this.state === 'DESFILE') {
                if (e.key === '1') this.performPose('pose_hip', true);
                if (e.key === '2') this.performPose('pose_spin', true);
                if (e.key === '3') this.performPose('pose_kiss', true);
                if (e.key === '4') this.performPose('pose_power', true);
            }
        });
    }

    // ================= MAIN RENDER LOOP =================
    animate() {
        requestAnimationFrame(this.animate);

        const delta = this.clock.getDelta();

        if (this.state === 'CAMARIM') {
            this.model.update(delta);
        } else if (this.state === 'DESFILE') {
            this.updateRunway(delta);
            this.updateRunwayCamera();
            this.environment.update(delta, this.modelZ);
        } else if (this.state === 'RESULTADOS') {
            this.model.update(delta);
            this.environment.update(delta, this.modelZ);
        }

        this.renderer.render(this.scene, this.camera);
    }
}

// Start Game when DOM is loaded
window.addEventListener('DOMContentLoaded', () => {
    window.game = new FashionGame();
});
