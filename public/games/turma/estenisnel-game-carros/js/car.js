/**
 * TURBO APEX 3D - Car 3D Models & Suspension Visuals
 * Procedural sports cars with 4-wheel independent coilover suspension,
 * dynamic chassis pitch/roll spring physics, brake calipers, and exhaust flames.
 */

const CAR_PRESETS = {
    fenix: {
        name: 'Fênix GT',
        color: 0xe62e2d,
        accentColor: 0x1a1a1e,
        rimColor: 0xd4af37, // Gold
        springColor: 0xff1744, // Red coilovers
        glowColor: 0xff3b30,
        maxSpeed: 215,
        acceleration: 38,
        handling: 3.2,
        driftGrip: 0.94,
        nitroPower: 1.45,
        suspensionStiffness: 18.0,
        suspensionDamping: 6.8,
        antiRollStiffness: 14.0,
        downforceCoeff: 0.048,
        weightDistribution: 0.50,
        driftBoostPower: 1.30
    },
    fantasma: {
        name: 'Fantasma Neon',
        color: 0x00f0ff,
        accentColor: 0x0f172a,
        rimColor: 0x00f0ff,
        springColor: 0x00f0ff, // Cyan coilovers
        glowColor: 0x00e1d9,
        maxSpeed: 242,
        acceleration: 34,
        handling: 2.8,
        driftGrip: 0.92,
        nitroPower: 1.6,
        suspensionStiffness: 22.0, // Stiffer track-focused suspension
        suspensionDamping: 7.5,
        antiRollStiffness: 18.0,
        downforceCoeff: 0.068,
        weightDistribution: 0.48,
        driftBoostPower: 1.22
    },
    trovao: {
        name: 'Trovão Drift',
        color: 0x8b5cf6,
        accentColor: 0x10b981,
        rimColor: 0x10b981, // Lime neon
        springColor: 0x10b981, // Neon green coilovers
        glowColor: 0xa855f7,
        maxSpeed: 198,
        acceleration: 44,
        handling: 3.6,
        driftGrip: 0.96,
        nitroPower: 1.35,
        suspensionStiffness: 16.0, // Softer progressive drift suspension
        suspensionDamping: 5.8,
        antiRollStiffness: 10.5,
        downforceCoeff: 0.038,
        weightDistribution: 0.53,
        driftBoostPower: 1.50
    }
};

class CarVisual {
    constructor(scene, options = {}) {
        this.scene = scene;
        this.presetKey = options.preset || 'fenix';
        this.config = Object.assign({}, CAR_PRESETS[this.presetKey] || CAR_PRESETS.fenix, options);

        this.group = new THREE.Group();
        this.bodyGroup = new THREE.Group(); // For realistic spring suspension pitch, roll & bounce
        this.group.add(this.bodyGroup);

        this.wheels = [];
        this.frontWheels = [];
        this.exhaustFlames = [];
        this.brakeLightMat = null;
        this.headlightSpot = null;

        // Suspension coilover references
        this.coilovers = [];

        this.buildCar();
        this.scene.add(this.group);
    }

    buildCar() {
        const primaryMat = new THREE.MeshStandardMaterial({
            color: this.config.color,
            metalness: 0.85,
            roughness: 0.2,
            envMapIntensity: 1.0
        });

        const carbonMat = new THREE.MeshStandardMaterial({
            color: this.config.accentColor || 0x111622,
            metalness: 0.65,
            roughness: 0.35
        });

        const glassMat = new THREE.MeshStandardMaterial({
            color: 0x0a101f,
            metalness: 0.9,
            roughness: 0.1,
            transparent: true,
            opacity: 0.85
        });

        // 1. Lower Main Chassis
        const lowerBodyGeom = new THREE.BoxGeometry(2.3, 0.45, 4.8);
        const lowerBody = new THREE.Mesh(lowerBodyGeom, primaryMat);
        lowerBody.position.y = 0.55;
        lowerBody.castShadow = true;
        this.bodyGroup.add(lowerBody);

        // 2. Cockpit / Cabin
        const cabinGeom = new THREE.BoxGeometry(1.7, 0.55, 2.3);
        const cabin = new THREE.Mesh(cabinGeom, glassMat);
        cabin.position.set(0, 0.95, -0.2);
        cabin.castShadow = true;
        this.bodyGroup.add(cabin);

        // Roof panel
        const roofGeom = new THREE.BoxGeometry(1.65, 0.08, 1.8);
        const roof = new THREE.Mesh(roofGeom, primaryMat);
        roof.position.set(0, 1.25, -0.2);
        this.bodyGroup.add(roof);

        // 3. Front Nose Hood (Aerodynamic slant)
        const hoodGeom = new THREE.BoxGeometry(2.1, 0.35, 1.4);
        const hood = new THREE.Mesh(hoodGeom, primaryMat);
        hood.position.set(0, 0.62, 1.7);
        hood.rotation.x = 0.08;
        hood.castShadow = true;
        this.bodyGroup.add(hood);

        // Front Splitter / Lip
        const splitterGeom = new THREE.BoxGeometry(2.35, 0.08, 0.6);
        const splitter = new THREE.Mesh(splitterGeom, carbonMat);
        splitter.position.set(0, 0.28, 2.3);
        this.bodyGroup.add(splitter);

        // 4. Rear Diffuser
        const diffuserGeom = new THREE.BoxGeometry(2.2, 0.25, 0.7);
        const diffuser = new THREE.Mesh(diffuserGeom, carbonMat);
        diffuser.position.set(0, 0.4, -2.35);
        this.bodyGroup.add(diffuser);

        // 5. Rear GT Wing / Spoiler
        const wingStandsGeom = new THREE.BoxGeometry(0.08, 0.6, 0.3);
        const wingStandsL = new THREE.Mesh(wingStandsGeom, carbonMat);
        wingStandsL.position.set(0.7, 0.95, -2.1);
        this.bodyGroup.add(wingStandsL);

        const wingStandsR = new THREE.Mesh(wingStandsGeom, carbonMat);
        wingStandsR.position.set(-0.7, 0.95, -2.1);
        this.bodyGroup.add(wingStandsR);

        const wingBladeGeom = new THREE.BoxGeometry(2.4, 0.08, 0.6);
        const wingBlade = new THREE.Mesh(wingBladeGeom, primaryMat);
        wingBlade.position.set(0, 1.25, -2.15);
        wingBlade.rotation.x = -0.1;
        this.bodyGroup.add(wingBlade);

        // 6. Headlights (LED Projectors)
        const headlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const hlGeom = new THREE.BoxGeometry(0.45, 0.15, 0.1);

        const hlL = new THREE.Mesh(hlGeom, headlightMat);
        hlL.position.set(0.75, 0.62, 2.38);
        this.bodyGroup.add(hlL);

        const hlR = new THREE.Mesh(hlGeom, headlightMat);
        hlR.position.set(-0.75, 0.62, 2.38);
        this.bodyGroup.add(hlR);

        // Headlight spotlight projected on track
        this.headlightSpot = new THREE.SpotLight(0xffffff, 1.5, 55, Math.PI / 5, 0.5);
        this.headlightSpot.position.set(0, 0.6, 2.5);
        const spotTarget = new THREE.Object3D();
        spotTarget.position.set(0, 0, 35);
        this.group.add(spotTarget);
        this.headlightSpot.target = spotTarget;
        this.group.add(this.headlightSpot);

        // 7. Rear Taillight / Brake Light Strip
        this.brakeLightMat = new THREE.MeshBasicMaterial({ color: 0x880000 });
        const tlGeom = new THREE.BoxGeometry(1.9, 0.12, 0.08);
        const taillight = new THREE.Mesh(tlGeom, this.brakeLightMat);
        taillight.position.set(0, 0.65, -2.42);
        this.bodyGroup.add(taillight);

        // 8. Dual Exhaust Pipes & Animated Nitro Flames
        const exhaustGeom = new THREE.CylinderGeometry(0.12, 0.12, 0.35, 12);
        const exhaustMat = new THREE.MeshStandardMaterial({ color: 0x777777, metalness: 0.9 });

        [-0.45, 0.45].forEach(xOffset => {
            const pipe = new THREE.Mesh(exhaustGeom, exhaustMat);
            pipe.rotation.x = Math.PI / 2;
            pipe.position.set(xOffset, 0.38, -2.45);
            this.bodyGroup.add(pipe);

            const flameGeom = new THREE.ConeGeometry(0.18, 0.9, 8);
            const flameMat = new THREE.MeshBasicMaterial({
                color: 0x00f0ff,
                transparent: true,
                opacity: 0.85
            });
            const flame = new THREE.Mesh(flameGeom, flameMat);
            flame.rotation.x = -Math.PI / 2;
            flame.position.set(xOffset, 0.38, -2.95);
            flame.visible = false;
            this.bodyGroup.add(flame);
            this.exhaustFlames.push(flame);
        });

        // 9. Independent 4-Wheel Assembly with Real Suspension Coilovers & Calipers
        const wheelPositions = [
            { id: 'fl', x: 1.15, y: 0.42, z: 1.45, isFront: true },   // Front Left
            { id: 'fr', x: -1.15, y: 0.42, z: 1.45, isFront: true },  // Front Right
            { id: 'rl', x: 1.18, y: 0.44, z: -1.45, isFront: false }, // Rear Left
            { id: 'rr', x: -1.18, y: 0.44, z: -1.45, isFront: false } // Rear Right
        ];

        wheelPositions.forEach(wp => {
            const wheelHolder = new THREE.Group();
            wheelHolder.position.set(wp.x, wp.y, wp.z);

            // Wheel mesh
            const wheelMesh = this.createWheelMesh(wp.x > 0);
            wheelHolder.add(wheelMesh);

            // Suspension Coilover Strut (Attached inside wheel well)
            const coilover = this.createCoilover(wp.x > 0);
            coilover.group.position.set(wp.x > 0 ? -0.22 : 0.22, 0.15, 0);
            wheelHolder.add(coilover.group);

            this.group.add(wheelHolder);

            const wheelData = {
                id: wp.id,
                holder: wheelHolder,
                mesh: wheelMesh,
                coilover: coilover,
                isFront: wp.isFront,
                baseY: wp.y,
                currentTravel: 0,
                radius: 0.42,
                rotationAngle: 0
            };

            this.wheels.push(wheelData);
            if (wp.isFront) {
                this.frontWheels.push(wheelData);
            }
        });
    }

    createCoilover(isLeft) {
        const group = new THREE.Group();

        // 1. Hydraulic Damper Body / Strut Housing (Dark alloy lower tube)
        const strutHousingGeom = new THREE.CylinderGeometry(0.062, 0.062, 0.22, 10);
        const strutHousingMat = new THREE.MeshStandardMaterial({
            color: 0x1f2937,
            metalness: 0.85,
            roughness: 0.3
        });
        const strutHousing = new THREE.Mesh(strutHousingGeom, strutHousingMat);
        strutHousing.position.y = 0.08;
        group.add(strutHousing);

        // 2. Hydraulic Damper Shaft / Piston Rod (Polished Chrome Steel)
        const shaftGeom = new THREE.CylinderGeometry(0.032, 0.032, 0.42, 10);
        const shaftMat = new THREE.MeshStandardMaterial({
            color: 0xeeeeee,
            metalness: 0.98,
            roughness: 0.08
        });
        const shaft = new THREE.Mesh(shaftGeom, shaftMat);
        shaft.position.y = 0.22;
        group.add(shaft);

        // 3. Aluminum Locking Perch Collars (Lower and upper spring retainers)
        const perchMat = new THREE.MeshStandardMaterial({
            color: 0xd4af37, // Anodized gold
            metalness: 0.85,
            roughness: 0.2
        });
        const lowerPerch = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.035, 12), perchMat);
        lowerPerch.position.y = 0.12;
        group.add(lowerPerch);

        const upperHat = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.035, 12), perchMat);
        upperHat.position.y = 0.36;
        group.add(upperHat);

        // 4. Helical Racing Spring (Stacked toroidal coils for true 3D spring appearance)
        const springGroup = new THREE.Group();
        springGroup.position.y = 0.12; // Base of spring resting on lower perch

        const coilColor = this.config.springColor || 0xff1744;
        const coilMat = new THREE.MeshStandardMaterial({
            color: coilColor,
            metalness: 0.75,
            roughness: 0.25
        });

        const numCoils = 6;
        const coilSpacing = 0.038;
        const torusGeom = new THREE.TorusGeometry(0.075, 0.016, 8, 16);

        for (let i = 0; i < numCoils; i++) {
            const coil = new THREE.Mesh(torusGeom, coilMat);
            coil.rotation.x = Math.PI / 2;
            coil.position.y = (i + 0.5) * coilSpacing;
            springGroup.add(coil);
        }
        group.add(springGroup);

        return { group, shaft, spring: springGroup, springGroup };
    }

    createWheelMesh(isLeft) {
        const wheelGroup = new THREE.Group();

        // 1. Rubber Tire with Tread
        const tireGeom = new THREE.CylinderGeometry(0.42, 0.42, 0.38, 20);
        const tireMat = new THREE.MeshStandardMaterial({
            color: 0x18181b,
            roughness: 0.88,
            metalness: 0.08
        });
        const tire = new THREE.Mesh(tireGeom, tireMat);
        tire.rotation.z = Math.PI / 2;
        tire.castShadow = true;
        wheelGroup.add(tire);

        // 2. Alloy Rim Spoke Face
        const rimGeom = new THREE.CylinderGeometry(0.28, 0.28, 0.39, 12);
        const rimMat = new THREE.MeshStandardMaterial({
            color: this.config.rimColor || 0xd4af37,
            metalness: 0.88,
            roughness: 0.18
        });
        const rim = new THREE.Mesh(rimGeom, rimMat);
        rim.rotation.z = Math.PI / 2;
        wheelGroup.add(rim);

        // 3. Ventilated Brake Disc
        const discGeom = new THREE.CylinderGeometry(0.23, 0.23, 0.04, 16);
        const discMat = new THREE.MeshStandardMaterial({
            color: 0x888899,
            metalness: 0.92,
            roughness: 0.25
        });
        const disc = new THREE.Mesh(discGeom, discMat);
        disc.rotation.z = Math.PI / 2;
        disc.position.x = isLeft ? -0.1 : 0.1;
        wheelGroup.add(disc);

        // 4. Red Brembo-style Brake Caliper
        const caliperGeom = new THREE.BoxGeometry(0.12, 0.18, 0.14);
        const caliperMat = new THREE.MeshStandardMaterial({ color: 0xff1744, metalness: 0.7 });
        const caliper = new THREE.Mesh(caliperGeom, caliperMat);
        caliper.position.set(isLeft ? -0.12 : 0.12, 0.18, 0);
        wheelGroup.add(caliper);

        // 5. Center Hub
        const hubGeom = new THREE.SphereGeometry(0.08, 8, 8);
        const hubMat = new THREE.MeshStandardMaterial({ color: 0x09090b, metalness: 0.9 });
        const hub = new THREE.Mesh(hubGeom, hubMat);
        hub.position.x = isLeft ? 0.2 : -0.2;
        wheelGroup.add(hub);

        return wheelGroup;
    }

    update(speed, steeringInput, isBraking, isNitro, dt, suspensionData = {}) {
        // 1. Wheel Rotation (proportional to forward speed)
        const rotationStep = (speed / 0.42) * dt;
        this.wheels.forEach(w => {
            w.rotationAngle += rotationStep;
            w.mesh.rotation.x = w.rotationAngle;
        });

        // 2. Front Wheel Steering with Ackermann Geometry
        const baseSteer = -steeringInput * 0.44;
        this.frontWheels.forEach(w => {
            // Inside wheel turns slightly tighter than outside wheel (Ackermann principle)
            const isInside = (steeringInput > 0 && w.id === 'fr') || (steeringInput < 0 && w.id === 'fl');
            const ackermann = isInside ? 1.10 : 0.92;
            w.holder.rotation.y = baseSteer * ackermann;
        });

        // 3. Dynamic Chassis Spring Suspension (Pitch, Roll & Heave/Bounce)
        const pitch = suspensionData.pitch || 0;
        const roll = suspensionData.roll || 0;
        const bounce = suspensionData.bounce || 0;

        // Apply chassis angles smoothly
        this.bodyGroup.rotation.x = pitch;
        this.bodyGroup.rotation.z = roll;
        this.bodyGroup.position.y = bounce;

        // 4. 4-Wheel Independent Vertical Travel (Spring Compression / Rebound)
        const wheelTravels = suspensionData.wheels || { fl: 0, fr: 0, rl: 0, rr: 0 };
        const curbBumps = suspensionData.curbBump || { fl: 0, fr: 0, rl: 0, rr: 0 };
        this.wheels.forEach(w => {
            const travel = wheelTravels[w.id] || 0;
            w.currentTravel = THREE.MathUtils.lerp(w.currentTravel, travel, dt * 25);

            // Wheel vertical deflection absorbs curb vibration while hugging track
            const bump = curbBumps[w.id] || 0;
            w.holder.position.y = w.baseY + bump;

            // Spring compression visual scaling on 6-coil helical spring
            if (w.coilover && w.coilover.spring) {
                const springCompression = Math.max(0.45, Math.min(1.55, 1.0 - (w.currentTravel * 2.8)));
                w.coilover.spring.scale.y = springCompression;
            }
        });

        // 5. Brake Lights (Glow bright red on brake)
        if (this.brakeLightMat) {
            if (isBraking) {
                this.brakeLightMat.color.setHex(0xff0011);
            } else {
                this.brakeLightMat.color.setHex(0x550000);
            }
        }

        // 6. Nitro Exhaust Flames
        this.exhaustFlames.forEach(flame => {
            flame.visible = isNitro;
            if (isNitro) {
                const flicker = 0.85 + Math.random() * 0.4;
                flame.scale.set(flicker, flicker * (1.2 + Math.random() * 0.5), flicker);
            }
        });
    }

    setPosition(x, y, z) {
        this.group.position.set(x, y, z);
    }

    setRotation(y) {
        this.group.rotation.y = y;
    }

    destroy() {
        this.scene.remove(this.group);
    }
}
