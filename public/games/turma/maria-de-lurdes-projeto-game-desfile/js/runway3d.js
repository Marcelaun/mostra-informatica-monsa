/**
 * Fashion Runway 3D - Runway Arena, Dressing Room & Lighting Environment
 */

class RunwayEnvironment {
    constructor(scene, renderer) {
        this.scene = scene;
        this.renderer = renderer;

        // Texture Loader with Canvas Fallback
        this.backdropTexture = this.createBackdropTexture();

        // Environment Groups
        this.dressingRoomGroup = new THREE.Group();
        this.runwayGroup = new THREE.Group();
        this.scene.add(this.dressingRoomGroup);
        this.scene.add(this.runwayGroup);

        // Lighting References
        this.dressingLights = [];
        this.runwayLights = [];
        this.spotlights = [];
        this.cameraFlashLights = [];

        // Particles
        this.confettiParticles = null;
        this.confettiActive = false;

        // Build environments
        this.buildDressingRoom();
        this.buildRunwayArena();

        // Default to Dressing Room Mode
        this.setMode('dressing');
    }

    createBackdropTexture() {
        // High-res Procedural Paris Fashion Week LED Screen
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Deep luxury dark background
        const bgGrad = ctx.createLinearGradient(0, 0, 0, 512);
        bgGrad.addColorStop(0, '#0a0914');
        bgGrad.addColorStop(0.5, '#191224');
        bgGrad.addColorStop(1, '#05040a');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, 1024, 512);

        // Sparkling golden bokeh particles
        for (let i = 0; i < 400; i++) {
            const x = Math.random() * 1024;
            const y = Math.random() * 512;
            const r = 2 + Math.random() * 14;
            const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
            grad.addColorStop(0, 'rgba(255, 230, 128, 0.85)');
            grad.addColorStop(0.5, 'rgba(212, 175, 55, 0.35)');
            grad.addColorStop(1, 'rgba(212, 175, 55, 0.0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }

        // Golden Typography: PARIS FASHION WEEK
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 64px "Playfair Display", Georgia, serif';
        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 30;
        ctx.fillText('PARIS', 512, 220);
        ctx.fillText('FASHION WEEK', 512, 290);

        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 20px "Montserrat", sans-serif';
        ctx.letterSpacing = '8px';
        ctx.fillText('HAUTE COUTURE • LIVE SHOW', 512, 340);

        const texture = new THREE.CanvasTexture(canvas);
        return texture;
    }

    // ================= DRESSING ROOM =================
    buildDressingRoom() {
        // Circular Rotating Haute-Couture Podium
        const podiumGeo = new THREE.CylinderGeometry(1.6, 1.8, 0.25, 48);
        const podiumMat = new THREE.MeshStandardMaterial({
            color: 0x1f1e29,
            roughness: 0.2,
            metalness: 0.7
        });
        const podium = new THREE.Mesh(podiumGeo, podiumMat);
        podium.position.y = -0.125;
        podium.receiveShadow = true;
        this.dressingRoomGroup.add(podium);

        // Glowing Gold Rim on Podium
        const rimGeo = new THREE.TorusGeometry(1.65, 0.035, 16, 48);
        const rimMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
        const rim = new THREE.Mesh(rimGeo, rimMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.01;
        this.dressingRoomGroup.add(rim);

        // Studio Floor
        const floorGeo = new THREE.CircleGeometry(8, 48);
        const floorMat = new THREE.MeshStandardMaterial({
            color: 0x100f18,
            roughness: 0.35,
            metalness: 0.3
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -0.25;
        floor.receiveShadow = true;
        this.dressingRoomGroup.add(floor);

        // Hollywood Vanity Mirror Frame in Background
        const mirrorFrame = new THREE.Group();
        mirrorFrame.position.set(0, 1.6, -3.2);

        const frameBox = new THREE.Mesh(
            new THREE.BoxGeometry(4.0, 4.8, 0.15),
            new THREE.MeshStandardMaterial({ color: 0x1c1724, roughness: 0.3, metalness: 0.7 })
        );
        const mirrorGlass = new THREE.Mesh(
            new THREE.BoxGeometry(3.6, 4.4, 0.05),
            new THREE.MeshStandardMaterial({ color: 0x222233, roughness: 0.05, metalness: 0.95 })
        );
        mirrorGlass.position.z = 0.06;
        mirrorFrame.add(frameBox, mirrorGlass);

        // Vanity Light Bulbs
        const bulbGeo = new THREE.SphereGeometry(0.065, 12, 12);
        const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff4d0 });
        for (let y = -2.0; y <= 2.0; y += 0.45) {
            [-1.85, 1.85].forEach(x => {
                const bulb = new THREE.Mesh(bulbGeo, bulbMat);
                bulb.position.set(x, y, 0.1);
                mirrorFrame.add(bulb);
            });
        }
        for (let x = -1.6; x <= 1.6; x += 0.45) {
            const bulb = new THREE.Mesh(bulbGeo, bulbMat);
            bulb.position.set(x, 2.25, 0.1);
            mirrorFrame.add(bulb);
        }
        this.dressingRoomGroup.add(mirrorFrame);

        // Studio Lights: High-Key Radiant Illumination!
        const ambLight = new THREE.AmbientLight(0xffffff, 1.1);
        this.dressingRoomGroup.add(ambLight);
        this.dressingLights.push(ambLight);

        // Main Warm Key Light from front-right
        const keyLight = new THREE.DirectionalLight(0xfff8ee, 1.6);
        keyLight.position.set(1.8, 3.2, 4.2);
        keyLight.castShadow = true;
        this.dressingRoomGroup.add(keyLight);
        this.dressingLights.push(keyLight);

        // Soft Fill Light from front-left
        const fillLight = new THREE.DirectionalLight(0xffe8dc, 1.3);
        fillLight.position.set(-2.2, 2.5, 3.8);
        this.dressingRoomGroup.add(fillLight);
        this.dressingLights.push(fillLight);

        // Overhead Spotlight on the model
        const topSpot = new THREE.SpotLight(0xffffff, 1.8, 12, Math.PI / 4, 0.3);
        topSpot.position.set(0, 5.0, 1.0);
        topSpot.target.position.set(0, 1.0, 0);
        this.dressingRoomGroup.add(topSpot, topSpot.target);
        this.dressingLights.push(topSpot);

        // Rim/Hair Backlight
        const rimLight = new THREE.DirectionalLight(0xffd700, 1.1);
        rimLight.position.set(0, 3.5, -2.8);
        this.dressingRoomGroup.add(rimLight);
        this.dressingLights.push(rimLight);
    }

    // ================= THE RUNWAY SHOW =================
    buildRunwayArena() {
        const runwayLength = 36;
        const runwayWidth = 3.8;

        // 1. Glossy Mirrored Catwalk Floor
        const runwayGeo = new THREE.BoxGeometry(runwayWidth, 0.3, runwayLength);
        const runwayMat = new THREE.MeshStandardMaterial({
            color: 0x08080f,
            roughness: 0.1,
            metalness: 0.9
        });
        const catwalk = new THREE.Mesh(runwayGeo, runwayMat);
        catwalk.position.set(0, -0.15, 0);
        catwalk.receiveShadow = true;
        this.runwayGroup.add(catwalk);

        // Golden Glowing LED Strips along catwalk borders
        const stripMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
        const leftStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, runwayLength), stripMat);
        leftStrip.position.set(runwayWidth / 2 - 0.04, 0.02, 0);
        const rightStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, runwayLength), stripMat);
        rightStrip.position.set(-runwayWidth / 2 + 0.04, 0.02, 0);
        this.runwayGroup.add(leftStrip, rightStrip);

        // Magenta Neon Underglow
        const underglowMat = new THREE.MeshBasicMaterial({ color: 0xff007f });
        const underL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.15, runwayLength), underglowMat);
        underL.position.set(runwayWidth / 2 + 0.03, -0.15, 0);
        const underR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.15, runwayLength), underglowMat);
        underR.position.set(-runwayWidth / 2 - 0.03, -0.15, 0);
        this.runwayGroup.add(underL, underR);

        // Runway Tip Photo Star Mark
        const starGeo = new THREE.CircleGeometry(1.2, 32);
        const starMat = new THREE.MeshBasicMaterial({ color: 0xffe680, transparent: true, opacity: 0.75 });
        const starMark = new THREE.Mesh(starGeo, starMat);
        starMark.rotation.x = -Math.PI / 2;
        starMark.position.set(0, 0.015, runwayLength / 2 - 2.5);
        this.runwayGroup.add(starMark);

        // Grand LED Video Arch at the entrance
        const archGroup = new THREE.Group();
        archGroup.position.set(0, 0, -runwayLength / 2);

        const screenGeo = new THREE.CylinderGeometry(8.5, 8.5, 7.5, 32, 1, true, -Math.PI * 0.45, Math.PI * 0.9);
        const screenMat = new THREE.MeshBasicMaterial({
            map: this.backdropTexture,
            side: THREE.BackSide
        });
        const ledScreen = new THREE.Mesh(screenGeo, screenMat);
        ledScreen.position.set(0, 3.65, -0.5);
        archGroup.add(ledScreen);

        const portalGeo = new THREE.TorusGeometry(3.2, 0.18, 16, 32, Math.PI);
        const portalMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.95, roughness: 0.1 });
        const portal = new THREE.Mesh(portalGeo, portalMat);
        portal.position.set(0, 0, 0.2);
        archGroup.add(portal);

        this.runwayGroup.add(archGroup);

        // VIP Audience Silhouettes & Photographers
        this.buildAudience(runwayLength, runwayWidth);

        // Dynamic Moving Spotlights (4 Searchlights)
        const spotColors = [0xffffff, 0xffe885, 0xffffff, 0xffd700];
        const spotXPositions = [-6, -3, 3, 6];

        for (let i = 0; i < 4; i++) {
            const spot = new THREE.SpotLight(spotColors[i], 2.8, 50, Math.PI / 6, 0.4, 1);
            spot.position.set(spotXPositions[i], 12, (i % 2 === 0 ? 5 : -5));
            spot.castShadow = true;
            spot.target.position.set(0, 1, 0);

            const coneGeo = new THREE.ConeGeometry(2.5, 12, 16, 1, true);
            const coneMat = new THREE.MeshBasicMaterial({
                color: spotColors[i],
                transparent: true,
                opacity: 0.09,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            const cone = new THREE.Mesh(coneGeo, coneMat);
            cone.position.set(0, -6, 0);
            cone.rotation.x = Math.PI;
            spot.add(cone);

            this.runwayGroup.add(spot);
            this.runwayGroup.add(spot.target);
            this.spotlights.push(spot);
            this.runwayLights.push(spot);
        }

        // Camera Flashes (Press Pit Point Lights)
        for (let f = 0; f < 6; f++) {
            const flashLight = new THREE.PointLight(0xffffff, 0, 18);
            flashLight.position.set(
                (Math.random() - 0.5) * 5,
                0.8 + Math.random() * 0.8,
                runwayLength / 2 - 0.5 + Math.random() * 2
            );
            this.runwayGroup.add(flashLight);
            this.cameraFlashLights.push(flashLight);
        }

        // Ambient Runway Lighting
        const runwayAmb = new THREE.AmbientLight(0xffffff, 0.95);
        this.runwayGroup.add(runwayAmb);
        this.runwayLights.push(runwayAmb);

        // Confetti Particle System
        this.buildConfetti(runwayLength, runwayWidth);
    }

    buildAudience(length, width) {
        const audienceMat = new THREE.MeshStandardMaterial({
            color: 0x181825,
            roughness: 0.7
        });

        const personGeo = new THREE.CylinderGeometry(0.22, 0.26, 0.9, 10);
        const headGeo = new THREE.SphereGeometry(0.14, 10, 10);

        [-1, 1].forEach(side => {
            for (let z = -length / 2 + 3; z < length / 2 - 3; z += 1.4) {
                const person = new THREE.Group();
                const body = new THREE.Mesh(personGeo, audienceMat);
                body.position.y = 0.45;
                const head = new THREE.Mesh(headGeo, audienceMat);
                head.position.y = 1.05;
                person.add(body, head);

                person.position.set(side * (width / 2 + 1.2), -0.2, z);
                person.rotation.y = side === 1 ? -Math.PI / 2 + 0.1 : Math.PI / 2 - 0.1;
                this.runwayGroup.add(person);
            }
        });

        const pitZ = length / 2 + 1.5;
        for (let p = -2.5; p <= 2.5; p += 1.2) {
            const photog = new THREE.Group();
            const body = new THREE.Mesh(personGeo, audienceMat);
            body.position.y = 0.45;
            const head = new THREE.Mesh(headGeo, audienceMat);
            head.position.y = 1.05;

            const camGeo = new THREE.BoxGeometry(0.18, 0.12, 0.22);
            const camMat = new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.8 });
            const camera = new THREE.Mesh(camGeo, camMat);
            camera.position.set(0, 0.9, -0.25);

            const lensGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.14, 12);
            const lensMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
            const lens = new THREE.Mesh(lensGeo, lensMat);
            lens.rotation.x = Math.PI / 2;
            lens.position.set(0, 0.9, -0.4);

            photog.add(body, head, camera, lens);
            photog.position.set(p, -0.2, pitZ);
            this.runwayGroup.add(photog);
        }
    }

    buildConfetti(length, width) {
        const count = 500;
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const velocities = [];

        for (let i = 0; i < count; i++) {
            positions[i * 3] = (Math.random() - 0.5) * (width + 6);
            positions[i * 3 + 1] = 2 + Math.random() * 8;
            positions[i * 3 + 2] = (Math.random() - 0.5) * length;

            velocities.push({
                y: -0.02 - Math.random() * 0.04,
                rot: Math.random() * 0.1,
                sway: Math.random() * 0.02
            });
        }

        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const mat = new THREE.PointsMaterial({
            color: 0xffd700,
            size: 0.14,
            transparent: true,
            opacity: 0.95
        });

        this.confettiParticles = new THREE.Points(geo, mat);
        this.confettiVelocities = velocities;
        this.confettiParticles.visible = false;
        this.runwayGroup.add(this.confettiParticles);
    }

    setMode(mode) {
        if (mode === 'dressing') {
            this.dressingRoomGroup.visible = true;
            this.runwayGroup.visible = false;
        } else {
            this.dressingRoomGroup.visible = false;
            this.runwayGroup.visible = true;
        }
    }

    triggerFlash() {
        const light = this.cameraFlashLights[Math.floor(Math.random() * this.cameraFlashLights.length)];
        if (light) {
            light.intensity = 5.0;
            setTimeout(() => { light.intensity = 0; }, 75);
            if (window.fashionAudio) window.fashionAudio.playCameraFlash();
        }
    }

    startConfetti() {
        if (this.confettiParticles) {
            this.confettiParticles.visible = true;
            this.confettiActive = true;
        }
    }

    stopConfetti() {
        if (this.confettiParticles) {
            this.confettiParticles.visible = false;
            this.confettiActive = false;
        }
    }

    update(deltaTime, modelZ) {
        if (this.runwayGroup.visible) {
            this.spotlights.forEach((spot, idx) => {
                const targetZ = THREE.MathUtils.lerp(spot.target.position.z, modelZ, 0.08);
                spot.target.position.set(Math.sin(Date.now() * 0.002 + idx) * 0.8, 1.2, targetZ);
            });

            if (Math.random() < 0.09) {
                this.triggerFlash();
            }

            if (this.confettiActive && this.confettiParticles) {
                const pos = this.confettiParticles.geometry.attributes.position.array;
                for (let i = 0; i < this.confettiVelocities.length; i++) {
                    pos[i * 3 + 1] += this.confettiVelocities[i].y;
                    pos[i * 3] += Math.sin(Date.now() * 0.003 + i) * 0.008;

                    if (pos[i * 3 + 1] < 0) {
                        pos[i * 3 + 1] = 8 + Math.random() * 2;
                    }
                }
                this.confettiParticles.geometry.attributes.position.needsUpdate = true;
            }
        }
    }
}

window.RunwayEnvironment = RunwayEnvironment;
