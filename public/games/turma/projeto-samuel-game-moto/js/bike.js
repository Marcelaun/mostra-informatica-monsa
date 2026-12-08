// Motorcycle 3D Models, Customization & Physics System for CyberMoto 3D
import * as THREE from 'three';

export const BIKE_CONFIGS = [
    {
        id: 'hypersport',
        name: 'HyperSport RR',
        category: 'Superbike',
        color: 0x00f0ff,
        accent: 0xff007f,
        rimColor: 0x00f0ff,
        neonUnderglow: 0x00f0ff,
        topSpeed: 290,
        accel: 54,
        handling: 5.0,
        nitroMax: 100,
        price: 0,
        desc: 'Superesportiva de alta precisão com aerodinâmica otimizada para velocidades extremas.'
    },
    {
        id: 'streetstriker',
        name: 'Street Striker 900',
        category: 'Naked Fighter',
        color: 0xff3b30,
        accent: 0xff9500,
        rimColor: 0xff9500,
        neonUnderglow: 0xff3b30,
        topSpeed: 265,
        accel: 62,
        handling: 5.8,
        nitroMax: 90,
        price: 2500,
        desc: 'Naked de torque instantâneo, quadro treliçado exposto e pilotagem agressiva.'
    },
    {
        id: 'cybercruiser',
        name: 'V-Tron CyberLight',
        category: 'Light Cycle',
        color: 0x39ff14,
        accent: 0x00e5ff,
        rimColor: 0x39ff14,
        neonUnderglow: 0x39ff14,
        topSpeed: 315,
        accel: 58,
        handling: 4.4,
        nitroMax: 130,
        price: 6000,
        desc: 'Protótipo futurista com carenagem integral e linhas de plasma luminosas.'
    },
    {
        id: 'chopperbeast',
        name: 'Phantom V-Twin',
        category: 'Custom Chopper',
        color: 0xffaa00,
        accent: 0xdddddd,
        rimColor: 0xdddddd,
        neonUnderglow: 0xffaa00,
        topSpeed: 245,
        accel: 48,
        handling: 4.0,
        nitroMax: 95,
        price: 1500,
        desc: 'Chopper customizada com garfo alongado, guidão alto e escapamento duplo cromado.'
    },
    {
        id: 'ninjastealth',
        name: 'Kuro Stealth SX',
        category: 'Hypersport',
        color: 0x1a1a24,
        accent: 0xff0055,
        rimColor: 0xff0055,
        neonUnderglow: 0xff0055,
        topSpeed: 300,
        accel: 56,
        handling: 5.2,
        nitroMax: 110,
        price: 4500,
        desc: 'Fuselagem em fibra de carbono fosca com defletores aerodinâmicos e asas de efeito solo.'
    },
    {
        id: 'cyberscrambler',
        name: 'Scrambler Dune-X',
        category: 'Cyber Offroad',
        color: 0x00b4d8,
        accent: 0xffd166,
        rimColor: 0xffd166,
        neonUnderglow: 0x00b4d8,
        topSpeed: 255,
        accel: 64,
        handling: 5.5,
        nitroMax: 85,
        price: 3200,
        desc: 'Moto aventureira com suspensão reforçada, protetores de motor e escape elevado.'
    }
];

export const COLOR_PALETTES = [
    { name: 'Cyber Cyan', hex: 0x00f0ff },
    { name: 'Neon Red', hex: 0xff0055 },
    { name: 'Acid Green', hex: 0x39ff14 },
    { name: 'Electric Purple', hex: 0x9b5de5 },
    { name: 'Sun Gold', hex: 0xffbe0b },
    { name: 'Stealth Black', hex: 0x14161d },
    { name: 'Pure White', hex: 0xf8f9fa },
    { name: 'Hot Orange', hex: 0xf77f00 }
];

export const RIM_PALETTES = [
    { name: 'Cromado', hex: 0xf0f0f5 },
    { name: 'Dourado', hex: 0xffd700 },
    { name: 'Neon Cyan', hex: 0x00f0ff },
    { name: 'Vermelho Fogo', hex: 0xff2a2a },
    { name: 'Preto Fosco', hex: 0x1c1c1e },
    { name: 'Roxo Elétrico', hex: 0xb5179e }
];

export const NEON_UNDERGLOW_OPTIONS = [
    { name: 'Ciano Neon', hex: 0x00f0ff },
    { name: 'Rosa Neon', hex: 0xff007f },
    { name: 'Verde Plasma', hex: 0x39ff14 },
    { name: 'Laranja Solar', hex: 0xff7b00 },
    { name: 'Roxo Místico', hex: 0x9d4edd },
    { name: 'Desligado', hex: 0x000000 }
];

export class Bike {
    constructor(scene, config = BIKE_CONFIGS[0]) {
        this.scene = scene;
        this.config = Object.assign({}, config);

        // Load custom overrides from localStorage if present
        this.loadCustomizations();

        // Physics & State
        this.position = new THREE.Vector3(0, 0, 0);
        this.speed = 0; // km/h
        this.currentRpm = 1000;
        this.gear = 1;
        this.leanAngle = 0; // Current visual lean (radians)
        this.targetLean = 0;
        this.steerAngle = 0;
        this.wheelieAngle = 0;
        this.targetWheelie = 0;
        this.nitro = 100;
        this.isNitro = false;
        this.isBraking = false;
        this.isWheelie = false;
        this.crashed = false;

        // Container object
        this.mesh = new THREE.Group();
        this.scene.add(this.mesh);

        // Sub-elements to animate
        this.frontWheelGroup = null;
        this.frontWheel = null;
        this.rearWheel = null;
        this.handlebars = null;
        this.bikeBody = null;
        this.rider = null;
        this.headlight = null;
        this.tailLight = null;
        this.exhaustRight = null;
        this.underglowLight = null;

        this.buildBike();
    }

    loadCustomizations() {
        const key = `cybermoto_custom_${this.config.id}`;
        const saved = localStorage.getItem(key);
        if (saved) {
            try {
                const data = JSON.parse(saved);
                if (data.color !== undefined) this.config.color = data.color;
                if (data.accent !== undefined) this.config.accent = data.accent;
                if (data.rimColor !== undefined) this.config.rimColor = data.rimColor;
                if (data.neonUnderglow !== undefined) this.config.neonUnderglow = data.neonUnderglow;
            } catch (e) {
                console.error("Error loading customizations", e);
            }
        }

        // Upgrades
        const upgKey = `cybermoto_upgrades_${this.config.id}`;
        const savedUpg = localStorage.getItem(upgKey);
        this.upgrades = savedUpg ? JSON.parse(savedUpg) : { speed: 0, accel: 0, handling: 0, nitro: 0 };
    }

    saveCustomizations() {
        const key = `cybermoto_custom_${this.config.id}`;
        const data = {
            color: this.config.color,
            accent: this.config.accent,
            rimColor: this.config.rimColor,
            neonUnderglow: this.config.neonUnderglow
        };
        localStorage.setItem(key, JSON.stringify(data));

        const upgKey = `cybermoto_upgrades_${this.config.id}`;
        localStorage.setItem(upgKey, JSON.stringify(this.upgrades));
    }

    getEffectiveStats() {
        return {
            topSpeed: this.config.topSpeed + (this.upgrades.speed * 8),
            accel: this.config.accel + (this.upgrades.accel * 4),
            handling: this.config.handling + (this.upgrades.handling * 0.4),
            nitroMax: this.config.nitroMax + (this.upgrades.nitro * 15)
        };
    }

    buildBike() {
        // Clear previous children cleanly
        while (this.mesh.children.length > 0) {
            const obj = this.mesh.children[0];
            this.mesh.remove(obj);
        }

        const color = this.config.color;
        const accent = this.config.accent;
        const rimColor = this.config.rimColor || accent;
        const underglowHex = this.config.neonUnderglow !== undefined ? this.config.neonUnderglow : color;

        // Shared materials
        const tireMat = new THREE.MeshStandardMaterial({
            color: 0x141416,
            roughness: 0.85,
            metalness: 0.1
        });
        const rimMat = new THREE.MeshStandardMaterial({
            color: rimColor,
            roughness: 0.25,
            metalness: 0.85,
            emissive: rimColor,
            emissiveIntensity: 0.2
        });
        const brakeDiscMat = new THREE.MeshStandardMaterial({
            color: 0xd8d8d8,
            roughness: 0.3,
            metalness: 0.9
        });
        const bodyMat = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.18,
            metalness: 0.82,
            clearcoat: 0.9,
            clearcoatRoughness: 0.15
        });
        const frameMat = new THREE.MeshStandardMaterial({
            color: 0x1f1f23,
            roughness: 0.45,
            metalness: 0.7
        });
        const chromeMat = new THREE.MeshStandardMaterial({
            color: 0xf5f5f7,
            roughness: 0.1,
            metalness: 0.95
        });
        const glowNeonMat = new THREE.MeshBasicMaterial({
            color: accent
        });

        const wheelRadius = this.config.id === 'cyberscrambler' ? 0.46 : 0.42;
        const wheelWidth = 0.14;
        const wheelbase = this.config.id === 'chopperbeast' ? 2.4 : (this.config.id === 'cybercruiser' ? 1.9 : 1.7);

        // ==========================================
        // WHEEL BUILDER: Wheels lie in the YZ plane!
        // Axle is along the X axis.
        // Spinning around X axis cleanly rolls forward in -Z!
        // ==========================================
        const createWheel = (radius, width, isRear = false) => {
            const wheelGroup = new THREE.Group();

            // 1. Tire: Torus rotated 90 deg around Y axis so its circular perimeter lies in the YZ plane!
            const tireGeo = new THREE.TorusGeometry(radius, width, 16, 32);
            tireGeo.rotateY(Math.PI / 2); // Axis becomes X axis!
            const tire = new THREE.Mesh(tireGeo, tireMat);
            wheelGroup.add(tire);

            // 2. Hub center cylinder along the X axis
            const hubGeo = new THREE.CylinderGeometry(width * 1.05, width * 1.05, width * 1.25, 16);
            hubGeo.rotateZ(Math.PI / 2); // Cylinder along X axis
            const hub = new THREE.Mesh(hubGeo, frameMat);
            wheelGroup.add(hub);

            // 3. Spokes in the YZ plane (connecting hub to rim)
            if (this.config.id === 'cybercruiser') {
                // Futuristic solid / hubless ring glow
                const neonRingGeo = new THREE.RingGeometry(radius * 0.4, radius * 0.7, 24);
                neonRingGeo.rotateY(Math.PI / 2);
                const neonRing = new THREE.Mesh(neonRingGeo, new THREE.MeshBasicMaterial({
                    color: rimColor,
                    side: THREE.DoubleSide
                }));
                wheelGroup.add(neonRing);
            } else if (this.config.id === 'chopperbeast') {
                // Classic multi-wire spokes
                const wireCount = 10;
                for (let i = 0; i < wireCount; i++) {
                    const angle = (i / wireCount) * Math.PI;
                    const spokeGeo = new THREE.CylinderGeometry(0.012, 0.012, radius * 1.85, 6);
                    const spoke = new THREE.Mesh(spokeGeo, chromeMat);
                    spoke.rotation.x = angle; // Rotates in YZ plane!
                    wheelGroup.add(spoke);
                }
            } else {
                // Sport 5-spoke star
                const spokeCount = 5;
                for (let i = 0; i < spokeCount; i++) {
                    const angle = (i / spokeCount) * Math.PI * 2;
                    const spokeGeo = new THREE.CylinderGeometry(0.022, 0.03, radius * 0.88, 8);
                    const spoke = new THREE.Mesh(spokeGeo, rimMat);
                    // Cylinder starts along Y. Rotate around X:
                    spoke.rotation.x = angle;
                    spoke.position.y = Math.sin(angle) * (radius * 0.44);
                    spoke.position.z = Math.cos(angle) * (radius * 0.44);
                    wheelGroup.add(spoke);
                }
            }

            // 4. Perforated Brake Disc (lying in YZ plane, offset on axle)
            const discGeo = new THREE.CylinderGeometry(radius * 0.65, radius * 0.65, 0.02, 24);
            discGeo.rotateZ(Math.PI / 2);
            const disc = new THREE.Mesh(discGeo, brakeDiscMat);
            disc.position.x = width + 0.02;
            wheelGroup.add(disc);

            if (isRear) {
                // Drive sprocket / belt pulley on opposite side
                const sprocketGeo = new THREE.CylinderGeometry(radius * 0.5, radius * 0.5, 0.025, 20);
                sprocketGeo.rotateZ(Math.PI / 2);
                const sprocket = new THREE.Mesh(sprocketGeo, frameMat);
                sprocket.position.x = -width - 0.02;
                wheelGroup.add(sprocket);
            }

            return wheelGroup;
        };

        // --- FRONT WHEEL ASSEMBLY ---
        this.frontWheelGroup = new THREE.Group();
        this.frontWheel = createWheel(wheelRadius, wheelWidth * 0.9, false);
        this.frontWheelGroup.add(this.frontWheel);

        // Front Forks / Inverted Suspension
        const forkMat = (this.config.id === 'chopperbeast') ? chromeMat : frameMat;
        const forkLength = this.config.id === 'chopperbeast' ? 1.4 : 1.1;
        const forkAngle = this.config.id === 'chopperbeast' ? 0.45 : 0.22;
        const forkGeo = new THREE.CylinderGeometry(0.04, 0.035, forkLength, 16);

        const forkL = new THREE.Mesh(forkGeo, forkMat);
        forkL.position.set(-0.16, forkLength * 0.45, 0);
        forkL.rotation.x = forkAngle;

        const forkR = new THREE.Mesh(forkGeo, forkMat);
        forkR.position.set(0.16, forkLength * 0.45, 0);
        forkR.rotation.x = forkAngle;

        this.frontWheelGroup.add(forkL, forkR);

        // Handlebars
        const barWidth = this.config.id === 'streetstriker' ? 0.95 : (this.config.id === 'chopperbeast' ? 0.8 : 0.85);
        const barGeo = new THREE.CylinderGeometry(0.025, 0.025, barWidth, 12);
        barGeo.rotateZ(Math.PI / 2);
        this.handlebars = new THREE.Mesh(barGeo, (this.config.id === 'chopperbeast' ? chromeMat : frameMat));
        const barHeight = this.config.id === 'chopperbeast' ? 1.3 : 0.88;
        this.handlebars.position.set(0, barHeight, 0.05);

        // Grips
        const gripL = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.16, 12), frameMat);
        gripL.rotateZ(Math.PI / 2);
        gripL.position.x = -barWidth * 0.46;
        const gripR = gripL.clone();
        gripR.position.x = barWidth * 0.46;
        this.handlebars.add(gripL, gripR);

        // Mirrors
        const mirrorGeo = new THREE.BoxGeometry(0.12, 0.06, 0.02);
        const mirrorMat = new THREE.MeshStandardMaterial({ color: 0x99ccff, roughness: 0.1, metalness: 0.95 });
        const mirrorL = new THREE.Mesh(mirrorGeo, mirrorMat);
        mirrorL.position.set(-barWidth * 0.5, 0.1, 0);
        const mirrorR = mirrorL.clone();
        mirrorR.position.x = barWidth * 0.5;
        this.handlebars.add(mirrorL, mirrorR);

        // Headlight unit
        let headlightHousing;
        if (this.config.id === 'streetstriker') {
            // Twin round streetfighter headlights
            headlightHousing = new THREE.Group();
            const hlGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.12, 16);
            hlGeo.rotateX(Math.PI / 2);
            const hl1 = new THREE.Mesh(hlGeo, frameMat);
            hl1.position.set(-0.1, 0.72, -0.16);
            const hl2 = hl1.clone();
            hl2.position.x = 0.1;
            headlightHousing.add(hl1, hl2);
        } else {
            const lightHousingGeo = new THREE.ConeGeometry(0.18, 0.25, 16);
            lightHousingGeo.rotateX(-Math.PI / 2);
            headlightHousing = new THREE.Mesh(lightHousingGeo, frameMat);
            headlightHousing.position.set(0, 0.72, -0.16);
        }
        this.frontWheelGroup.add(headlightHousing);

        // Glowing Lens
        const lensGeo = new THREE.CircleGeometry(0.14, 16);
        const lensMat = new THREE.MeshBasicMaterial({ color: 0xd6f7ff });
        const lens = new THREE.Mesh(lensGeo, lensMat);
        lens.position.set(0, 0.72, -0.28);
        this.frontWheelGroup.add(lens);

        // Real Spotlight casting beam on the road
        this.headlight = new THREE.SpotLight(0x00e5ff, 4.5, 65, Math.PI / 5, 0.4, 1.2);
        this.headlight.position.set(0, 0.72, -0.3);
        const targetObj = new THREE.Object3D();
        targetObj.position.set(0, 0, -35);
        this.frontWheelGroup.add(targetObj);
        this.headlight.target = targetObj;
        this.frontWheelGroup.add(this.headlight);

        this.frontWheelGroup.add(this.handlebars);

        // Position front wheel assembly
        this.frontWheelGroup.position.set(0, wheelRadius, -wheelbase * 0.5);
        this.mesh.add(this.frontWheelGroup);

        // --- REAR WHEEL ---
        this.rearWheel = createWheel(wheelRadius, wheelWidth * 1.35, true);
        this.rearWheel.position.set(0, wheelRadius, wheelbase * 0.5);
        this.mesh.add(this.rearWheel);

        // Rear Swingarm
        const swingArmGeo = new THREE.BoxGeometry(0.06, 0.12, wheelbase * 0.55);
        const swingL = new THREE.Mesh(swingArmGeo, frameMat);
        swingL.position.set(-0.2, wheelRadius + 0.05, wheelbase * 0.25);
        const swingR = swingL.clone();
        swingR.position.x = 0.2;
        this.mesh.add(swingL, swingR);

        // --- MAIN CHASSIS & FAIRINGS ---
        this.bikeBody = new THREE.Group();

        // Engine Block
        const engineGeo = new THREE.BoxGeometry(0.38, 0.45, 0.62);
        const engineMat = new THREE.MeshStandardMaterial({
            color: this.config.id === 'chopperbeast' ? 0xdddddd : 0x242428,
            roughness: 0.35,
            metalness: 0.8
        });
        const engine = new THREE.Mesh(engineGeo, engineMat);
        engine.position.set(0, wheelRadius + 0.25, 0.05);
        this.bikeBody.add(engine);

        // Cooling Fins
        for (let i = 0; i < 4; i++) {
            const finGeo = new THREE.BoxGeometry(0.42, 0.02, 0.52);
            const fin = new THREE.Mesh(finGeo, chromeMat);
            fin.position.set(0, wheelRadius + 0.12 + i * 0.08, 0.05);
            this.bikeBody.add(fin);
        }

        // Trellis frame for Street Striker
        if (this.config.id === 'streetstriker') {
            const trellisMat = new THREE.MeshStandardMaterial({ color: accent, metalness: 0.8 });
            const barT1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 8), trellisMat);
            barT1.position.set(0.22, wheelRadius + 0.38, 0);
            barT1.rotation.z = 0.5;
            const barT2 = barT1.clone();
            barT2.position.x = -0.22;
            barT2.rotation.z = -0.5;
            this.bikeBody.add(barT1, barT2);
        }

        // Fuel Tank
        const tankGeo = new THREE.CylinderGeometry(0.24, 0.34, 0.82, 16);
        tankGeo.rotateX(Math.PI / 2);
        const tank = new THREE.Mesh(tankGeo, bodyMat);
        tank.position.set(0, wheelRadius + 0.55, -wheelbase * 0.12);
        tank.scale.set(1.0, 0.85, 1.2);
        this.bikeBody.add(tank);

        // Aerodynamic Fairings (Superbike, Light Cycle & Stealth)
        if (['hypersport', 'cybercruiser', 'ninjastealth'].includes(this.config.id)) {
            const fairingGeo = new THREE.ConeGeometry(0.4, 1.25, 8);
            fairingGeo.rotateX(-Math.PI / 2);
            const fairing = new THREE.Mesh(fairingGeo, bodyMat);
            fairing.position.set(0, wheelRadius + 0.46, -wheelbase * 0.32);
            fairing.scale.set(1.15, 0.82, 1.2);
            this.bikeBody.add(fairing);

            // Aerodynamic Winglets (Stealth & Hypersport)
            if (this.config.id === 'ninjastealth' || this.config.id === 'hypersport') {
                const wingGeo = new THREE.BoxGeometry(0.25, 0.03, 0.18);
                const wingL = new THREE.Mesh(wingGeo, frameMat);
                wingL.position.set(-0.35, wheelRadius + 0.45, -wheelbase * 0.3);
                wingL.rotation.z = -0.25;
                const wingR = wingL.clone();
                wingR.position.x = 0.35;
                wingR.rotation.z = 0.25;
                this.bikeBody.add(wingL, wingR);
            }

            // Neon Tron Light Strip
            const stripGeo = new THREE.BoxGeometry(0.42, 0.04, 0.95);
            const strip = new THREE.Mesh(stripGeo, glowNeonMat);
            strip.position.set(0, wheelRadius + 0.56, -0.1);
            this.bikeBody.add(strip);
        }

        // Seat
        const seatGeo = new THREE.BoxGeometry(0.26, 0.08, 0.55);
        const seatMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.95 });
        const seat = new THREE.Mesh(seatGeo, seatMat);
        seat.position.set(0, wheelRadius + 0.54, wheelbase * 0.18);
        this.bikeBody.add(seat);

        // Tail Cowl
        const tailGeo = new THREE.ConeGeometry(0.24, 0.65, 8);
        tailGeo.rotateX(Math.PI / 2);
        const tail = new THREE.Mesh(tailGeo, bodyMat);
        tail.position.set(0, wheelRadius + 0.58, wheelbase * 0.45);
        this.bikeBody.add(tail);

        // Taillight
        const tailLightGeo = new THREE.BoxGeometry(0.22, 0.05, 0.05);
        const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xff0044 });
        this.tailLight = new THREE.Mesh(tailLightGeo, tailLightMat);
        this.tailLight.position.set(0, wheelRadius + 0.6, wheelbase * 0.68);
        this.bikeBody.add(this.tailLight);

        // Exhaust System
        const pipeGeo = new THREE.CylinderGeometry(0.05, 0.065, 0.72, 16);
        pipeGeo.rotateX(Math.PI / 2.3);
        const exhaustMat = (this.config.id === 'chopperbeast') ? chromeMat : frameMat;

        this.exhaustRight = new THREE.Mesh(pipeGeo, exhaustMat);
        this.exhaustRight.position.set(0.24, wheelRadius + 0.25, wheelbase * 0.35);
        this.bikeBody.add(this.exhaustRight);

        // Second exhaust on left for chopper & superbike
        if (this.config.id === 'chopperbeast' || this.config.id === 'hypersport') {
            const exL = this.exhaustRight.clone();
            exL.position.x = -0.24;
            this.bikeBody.add(exL);
        }

        // Exhaust Glowing Nitro Nozzle
        const nozzleMat = new THREE.MeshBasicMaterial({ color: accent });
        const nozzleGeo = new THREE.RingGeometry(0.02, 0.065, 12);
        const nozzle = new THREE.Mesh(nozzleGeo, nozzleMat);
        nozzle.position.set(0.24, wheelRadius + 0.28, wheelbase * 0.68);
        this.bikeBody.add(nozzle);

        // --- NEON UNDERGLOW SYSTEM ---
        if (underglowHex && underglowHex !== 0x000000) {
            const underglowGeo = new THREE.PlaneGeometry(0.6, wheelbase * 0.8);
            underglowGeo.rotateX(-Math.PI / 2);
            const underglowMat = new THREE.MeshBasicMaterial({
                color: underglowHex,
                transparent: true,
                opacity: 0.65,
                blending: THREE.AdditiveBlending
            });
            const underglowMesh = new THREE.Mesh(underglowGeo, underglowMat);
            underglowMesh.position.set(0, 0.08, 0);
            this.bikeBody.add(underglowMesh);

            this.underglowLight = new THREE.PointLight(underglowHex, 2.5, 3.5);
            this.underglowLight.position.set(0, 0.25, 0);
            this.bikeBody.add(this.underglowLight);
        }

        // --- RIDER MODEL ---
        this.rider = new THREE.Group();
        const riderSuitMat = new THREE.MeshStandardMaterial({ color: 0x18181c, roughness: 0.7 });
        const riderAccentMat = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.3, emissive: accent, emissiveIntensity: 0.3 });
        const helmetMat = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.2, metalness: 0.85 });
        const visorMat = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.1, metalness: 0.95 });

        // Torso
        const torsoGeo = new THREE.BoxGeometry(0.38, 0.48, 0.28);
        const torso = new THREE.Mesh(torsoGeo, riderSuitMat);
        torso.position.set(0, wheelRadius + 0.85, wheelbase * 0.08);
        torso.rotation.x = this.config.id === 'chopperbeast' ? 0.15 : 0.55; // Chopper sits upright
        this.rider.add(torso);

        // Helmet & Visor
        const helmetGeo = new THREE.SphereGeometry(0.18, 16, 16);
        helmetGeo.scale(1, 1.15, 1.1);
        const helmet = new THREE.Mesh(helmetGeo, helmetMat);
        const helmetZ = this.config.id === 'chopperbeast' ? wheelbase * 0.08 : -wheelbase * 0.05;
        helmet.position.set(0, wheelRadius + 1.15, helmetZ);

        const visorGeo = new THREE.BoxGeometry(0.24, 0.1, 0.12);
        const visor = new THREE.Mesh(visorGeo, visorMat);
        visor.position.set(0, wheelRadius + 1.15, helmetZ - 0.12);
        this.rider.add(helmet, visor);

        // Arms reaching to handlebars
        const armGeo = new THREE.CylinderGeometry(0.06, 0.05, 0.5, 8);
        armGeo.rotateX(this.config.id === 'chopperbeast' ? Math.PI / 4 : Math.PI / 3);
        const armL = new THREE.Mesh(armGeo, riderAccentMat);
        armL.position.set(-0.25, wheelRadius + 0.85, -wheelbase * 0.1);
        const armR = armL.clone();
        armR.position.x = 0.25;
        this.rider.add(armL, armR);

        // Legs
        const legGeo = new THREE.BoxGeometry(0.12, 0.45, 0.22);
        const legL = new THREE.Mesh(legGeo, riderSuitMat);
        legL.position.set(-0.22, wheelRadius + 0.5, wheelbase * 0.12);
        legL.rotation.x = -0.4;
        const legR = legL.clone();
        legR.position.x = 0.22;
        this.rider.add(legL, legR);

        this.bikeBody.add(this.rider);
        this.mesh.add(this.bikeBody);
    }

    setBikeConfig(config) {
        this.config = Object.assign({}, config);
        this.loadCustomizations();
        this.buildBike();
    }

    setPaintColor(hex) {
        this.config.color = hex;
        this.saveCustomizations();
        this.buildBike();
    }

    setRimColor(hex) {
        this.config.rimColor = hex;
        this.saveCustomizations();
        this.buildBike();
    }

    setUnderglow(hex) {
        this.config.neonUnderglow = hex;
        this.saveCustomizations();
        this.buildBike();
    }

    upgradeStat(statName) {
        if (this.upgrades[statName] !== undefined && this.upgrades[statName] < 5) {
            this.upgrades[statName]++;
            this.saveCustomizations();
            return true;
        }
        return false;
    }

    update(delta, input, roadBounds) {
        if (this.crashed) {
            this.mesh.rotation.x += 4 * delta;
            this.mesh.rotation.y += 3 * delta;
            this.mesh.rotation.z += 5 * delta;
            this.mesh.position.y = Math.max(0.2, this.mesh.position.y - 4 * delta);
            return;
        }

        const stats = this.getEffectiveStats();

        // Throttle & Acceleration
        const accelRate = stats.accel * (this.isNitro ? 1.85 : 1.0);
        const maxSpeed = stats.topSpeed * (this.isNitro ? 1.25 : 1.0);

        if (input.throttle) {
            this.speed += accelRate * delta;
        } else if (input.brake) {
            this.speed -= 85 * delta;
            this.isBraking = true;
        } else {
            this.speed -= 18 * delta;
            this.isBraking = false;
        }

        // Nitro handling
        if (input.nitro && this.nitro > 0 && input.throttle) {
            this.isNitro = true;
            this.nitro = Math.max(0, this.nitro - 25 * delta);
        } else {
            this.isNitro = false;
            this.nitro = Math.min(stats.nitroMax, this.nitro + 5 * delta);
        }

        this.speed = Math.max(0, Math.min(maxSpeed, this.speed));

        // Steering & Dynamic Leaning Physics
        const steerSpeed = stats.handling * (0.8 + (this.speed / 200) * 0.4);
        const speedFactor = Math.min(1.0, this.speed / 40);

        if (input.left) {
            this.position.x -= steerSpeed * speedFactor * delta * 7;
            this.targetLean = 0.45;
            this.steerAngle = 0.25;
        } else if (input.right) {
            this.position.x += steerSpeed * speedFactor * delta * 7;
            this.targetLean = -0.45;
            this.steerAngle = -0.25;
        } else {
            this.targetLean = 0;
            this.steerAngle = 0;
        }

        if (roadBounds) {
            this.position.x = Math.max(roadBounds.minX, Math.min(roadBounds.maxX, this.position.x));
        }

        this.leanAngle += (this.targetLean - this.leanAngle) * 8 * delta;

        // Wheelie mechanics
        if (input.wheelie && this.speed > 30) {
            this.targetWheelie = 0.42;
            this.isWheelie = true;
        } else {
            this.targetWheelie = 0;
            this.isWheelie = false;
        }
        this.wheelieAngle += (this.targetWheelie - this.wheelieAngle) * 6 * delta;

        // Apply rotations to bike body
        this.bikeBody.rotation.z = this.leanAngle;
        this.bikeBody.rotation.x = -this.wheelieAngle;
        this.frontWheelGroup.position.y = 0.42 + Math.sin(this.wheelieAngle) * 0.8;

        // Rotate handlebars & steer fork
        this.frontWheelGroup.rotation.y = this.steerAngle * 0.5;

        // ==========================================
        // WHEEL SPINNING ANIMATION:
        // Rotates around X axis!
        // As speed increases forward (-Z), rotation around X decreases (rolling forward).
        // ==========================================
        const wheelRadius = this.config.id === 'cyberscrambler' ? 0.46 : 0.42;
        const wheelRotSpeed = (this.speed / 3.6) / wheelRadius; // rad/sec
        if (this.frontWheel) this.frontWheel.rotation.x -= wheelRotSpeed * delta;
        if (this.rearWheel) this.rearWheel.rotation.x -= wheelRotSpeed * delta;

        this.calculateGears();

        this.mesh.position.x = this.position.x;
        this.mesh.position.y = this.position.y;
        this.mesh.position.z = this.position.z;

        if (this.tailLight) {
            this.tailLight.material.color.setHex(input.brake ? 0xff0000 : 0xaa0022);
        }
    }

    calculateGears() {
        const top = this.getEffectiveStats().topSpeed;
        const gearRatios = [0.18, 0.35, 0.55, 0.72, 0.88, 1.05];
        let calculatedGear = 1;

        for (let i = 0; i < gearRatios.length; i++) {
            if (this.speed <= top * gearRatios[i]) {
                calculatedGear = i + 1;
                break;
            }
            calculatedGear = 6;
        }
        this.gear = calculatedGear;

        const prevRatio = calculatedGear === 1 ? 0 : gearRatios[calculatedGear - 2];
        const nextRatio = gearRatios[calculatedGear - 1];
        const gearProgress = Math.max(0, Math.min(1, (this.speed / top - prevRatio) / (nextRatio - prevRatio)));
        this.currentRpm = 2000 + gearProgress * 10500;
    }

    getExhaustPosition() {
        if (!this.exhaustRight) return this.mesh.position.clone();
        const pos = new THREE.Vector3();
        this.exhaustRight.getWorldPosition(pos);
        return pos;
    }

    reset(x = 0, z = 0) {
        this.position.set(x, 0, z);
        this.speed = 0;
        this.crashed = false;
        this.leanAngle = 0;
        this.wheelieAngle = 0;
        this.targetLean = 0;
        this.targetWheelie = 0;
        this.nitro = this.getEffectiveStats().nitroMax;
        this.mesh.rotation.set(0, 0, 0);
        this.bikeBody.rotation.set(0, 0, 0);
        this.frontWheelGroup.position.y = 0.42;
    }
}
