/**
 * TURBO APEX 3D - Track Generator & Environment
 * Builds a dynamic 3D closed racetrack with banked curves, elevation,
 * dual visible curbs (left and right), guardrails, runoff grass, checkpoints, and horizon.
 */
class TrackSystem {
    
    constructor(scene) {
        
        this.scene = scene;
        
        this.trackWidth = 24; // Road width
        this.curbWidth = 2.0;  // Curb width
        this.shoulderWidth = 2.5; // Green runoff shoulder
        this.barrierOffset = (this.trackWidth / 2) + this.curbWidth + this.shoulderWidth; // 16.5m
        this.railHeight = 2.9; // Raised to 2.9m for full vertical containment
        this.checkpoints = [];
        this.numCheckpoints = 12;
        this.trackSpline = null;
        this.trackLength = 0;

        // Pre-sampled spline points for smooth, jitter-free physics & collision
        this.sampleCount = 600;
        this.samples = [];

        this.roadMesh = null;
        this.leftRail = null;
        this.rightRail = null;
        this.checkpointMeshes = [];

        this.initSpline();
        this.buildRoadGeometry();
        this.buildBarriers();
        this.buildCheckpoints();
        this.buildStartGantry();
        this.buildEnvironment();
    }

    initSpline() {
        // Defined 3D control points creating an exciting, smooth race circuit
        // Base elevation lifted to y = 1.5 to guarantee no terrain clipping
        const controlPoints = [
            new THREE.Vector3(0, 1.5, 0),         // 0: Start/Finish straight
            new THREE.Vector3(0, 1.5, 180),       // 1: High speed straight
            new THREE.Vector3(60, 4.0, 300),      // 2: Turn 1 approach (slight climb)
            new THREE.Vector3(160, 8.0, 360),     // 3: Banked wide right turn
            new THREE.Vector3(280, 11.0, 330),    // 4: Hill crest
            new THREE.Vector3(340, 6.0, 210),     // 5: Downhill sweep
            new THREE.Vector3(310, 3.0, 80),      // 6: Technical chicane entry
            new THREE.Vector3(370, 2.0, -40),     // 7: Chicane flip
            new THREE.Vector3(340, 1.8, -180),    // 8: Hairpin approach
            new THREE.Vector3(230, 2.5, -260),    // 9: Hairpin apex (drift zone)
            new THREE.Vector3(100, 4.5, -230),    // 10: Hairpin exit
            new THREE.Vector3(20, 3.0, -150),     // 11: Fast S-curve
            new THREE.Vector3(-80, 1.8, -80),     // 12: Final turn entry
            new THREE.Vector3(-70, 1.5, 20),      // 13: Final turn exit into straight
            new THREE.Vector3(-20, 1.5, -20)      // 14: Straight approach
        ];

        this.trackSpline = new THREE.CatmullRomCurve3(controlPoints, true, 'centripetal', 0.5);
        this.trackLength = this.trackSpline.getLength();

        // Pre-compute samples along the track for rock-solid performance and zero jitter
        const upVec = new THREE.Vector3(0, 1, 0);
        for (let i = 0; i < this.sampleCount; i++) {
            const t = i / this.sampleCount;
            const pt = this.trackSpline.getPointAt(t);
            const tangent = this.trackSpline.getTangentAt(t).normalize();
            const normal = new THREE.Vector3().crossVectors(tangent, upVec).normalize();
            this.samples.push({ t, pt, tangent, normal });
        }
    }

    createAsphaltTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Asphalt base
        ctx.fillStyle = '#1c202a';
        ctx.fillRect(0, 0, 512, 512);

        // Noise grain
        for (let i = 0; i < 35000; i++) {
            const gray = Math.floor(22 + Math.random() * 32);
            ctx.fillStyle = `rgb(${gray}, ${gray}, ${gray})`;
            ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
        }

        // White side boundary lines
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(18, 0, 10, 512);
        ctx.fillRect(512 - 28, 0, 10, 512);

        // Dashed center line
        ctx.fillStyle = '#ffcc00';
        for (let y = 0; y < 512; y += 64) {
            ctx.fillRect(251, y + 10, 10, 44);
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(1, 140);
        return texture;
    }

    createCurbTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        // Alternating red and white curb pattern
        ctx.fillStyle = '#ff1744';
        ctx.fillRect(0, 0, 128, 64);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 64, 128, 64);

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(1, 280);
        return texture;
    }

    buildRoadGeometry() {
        const segments = 500;
        const halfRoad = this.trackWidth / 2;
        const curbW = this.curbWidth;
        const shoulderW = this.shoulderWidth;

        // Road buffer
        const roadPos = [];
        const roadUVs = [];
        const roadIndices = [];

        // Left curb buffer (Outer: leftPt + normal*curbW, Inner: leftPt)
        const lCurbPos = [];
        const lCurbUVs = [];
        const lCurbIndices = [];

        // Right curb buffer (Inner: rightPt, Outer: rightPt - normal*curbW)
        const rCurbPos = [];
        const rCurbUVs = [];
        const rCurbIndices = [];

        // Green grass shoulder buffers
        const lShoulderPos = [];
        const rShoulderPos = [];
        const shoulderIndices = [];

        const upVec = new THREE.Vector3(0, 1, 0);

        for (let i = 0; i <= segments; i++) {
            const t = (i / segments) % 1;
            const pt = this.trackSpline.getPointAt(t);
            const tangent = this.trackSpline.getTangentAt(t).normalize();
            const normal = new THREE.Vector3().crossVectors(tangent, upVec).normalize();

            // Road Left & Right
            const leftPt = new THREE.Vector3().addVectors(pt, normal.clone().multiplyScalar(halfRoad));
            const rightPt = new THREE.Vector3().addVectors(pt, normal.clone().multiplyScalar(-halfRoad));

            roadPos.push(leftPt.x, leftPt.y, leftPt.z);
            roadPos.push(rightPt.x, rightPt.y, rightPt.z);
            roadUVs.push(0, i / segments);
            roadUVs.push(1, i / segments);

            // Left Curb (Raised 0.18 units above asphalt)
            const leftCurbOuter = new THREE.Vector3().addVectors(leftPt, normal.clone().multiplyScalar(curbW));
            lCurbPos.push(leftPt.x, leftPt.y + 0.16, leftPt.z);
            lCurbPos.push(leftCurbOuter.x, leftCurbOuter.y + 0.18, leftCurbOuter.z);
            lCurbUVs.push(0, i / segments);
            lCurbUVs.push(1, i / segments);

            // Right Curb (Raised 0.18 units above asphalt)
            const rightCurbOuter = new THREE.Vector3().addVectors(rightPt, normal.clone().multiplyScalar(-curbW));
            rCurbPos.push(rightPt.x, rightPt.y + 0.16, rightPt.z);
            rCurbPos.push(rightCurbOuter.x, rightCurbOuter.y + 0.18, rightCurbOuter.z);
            rCurbUVs.push(0, i / segments);
            rCurbUVs.push(1, i / segments);

            // Left Shoulder (Grass runoff)
            const lShoulderOuter = new THREE.Vector3().addVectors(leftCurbOuter, normal.clone().multiplyScalar(shoulderW));
            lShoulderPos.push(leftCurbOuter.x, leftCurbOuter.y + 0.05, leftCurbOuter.z);
            lShoulderPos.push(lShoulderOuter.x, lShoulderOuter.y, lShoulderOuter.z);

            // Right Shoulder (Grass runoff)
            const rShoulderOuter = new THREE.Vector3().addVectors(rightCurbOuter, normal.clone().multiplyScalar(-shoulderW));
            rShoulderPos.push(rightCurbOuter.x, rightCurbOuter.y + 0.05, rightCurbOuter.z);
            rShoulderPos.push(rShoulderOuter.x, rShoulderOuter.y, rShoulderOuter.z);

            if (i < segments) {
                const base = i * 2;
                // Road quad
                roadIndices.push(base, base + 1, base + 2);
                roadIndices.push(base + 1, base + 3, base + 2);

                // Both curbs: ensure double sided rendering & correct orientation
                lCurbIndices.push(base, base + 2, base + 1);
                lCurbIndices.push(base + 1, base + 2, base + 3);

                rCurbIndices.push(base, base + 1, base + 2);
                rCurbIndices.push(base + 1, base + 3, base + 2);

                shoulderIndices.push(base, base + 1, base + 2);
                shoulderIndices.push(base + 1, base + 3, base + 2);
            }
        }

        // 1. Asphalt Road Mesh
        const roadGeom = new THREE.BufferGeometry();
        roadGeom.setAttribute('position', new THREE.Float32BufferAttribute(roadPos, 3));
        roadGeom.setAttribute('uv', new THREE.Float32BufferAttribute(roadUVs, 2));
        roadGeom.setIndex(roadIndices);
        roadGeom.computeVertexNormals();

        const roadMat = new THREE.MeshStandardMaterial({
            map: this.createAsphaltTexture(),
            roughness: 0.82,
            metalness: 0.12,
            side: THREE.DoubleSide
        });
        this.roadMesh = new THREE.Mesh(roadGeom, roadMat);
        this.roadMesh.receiveShadow = true;
        this.scene.add(this.roadMesh);

        // 2. Curbs (DoubleSide ensures zero culling)
        const curbMat = new THREE.MeshStandardMaterial({
            map: this.createCurbTexture(),
            roughness: 0.5,
            metalness: 0.15,
            side: THREE.DoubleSide
        });

        // Left Curb
        const lCurbGeom = new THREE.BufferGeometry();
        lCurbGeom.setAttribute('position', new THREE.Float32BufferAttribute(lCurbPos, 3));
        lCurbGeom.setAttribute('uv', new THREE.Float32BufferAttribute(lCurbUVs, 2));
        lCurbGeom.setIndex(lCurbIndices);
        lCurbGeom.computeVertexNormals();
        const leftCurb = new THREE.Mesh(lCurbGeom, curbMat);
        leftCurb.receiveShadow = true;
        this.scene.add(leftCurb);

        // Right Curb
        const rCurbGeom = new THREE.BufferGeometry();
        rCurbGeom.setAttribute('position', new THREE.Float32BufferAttribute(rCurbPos, 3));
        rCurbGeom.setAttribute('uv', new THREE.Float32BufferAttribute(rCurbUVs, 2));
        rCurbGeom.setIndex(rCurbIndices);
        rCurbGeom.computeVertexNormals();
        const rightCurb = new THREE.Mesh(rCurbGeom, curbMat);
        rightCurb.receiveShadow = true;
        this.scene.add(rightCurb);

        // 3. Turf Runoff Shoulders
        const grassMat = new THREE.MeshStandardMaterial({
            color: 0x14532d,
            roughness: 0.9,
            metalness: 0.05,
            side: THREE.DoubleSide
        });

        const lShGeom = new THREE.BufferGeometry();
        lShGeom.setAttribute('position', new THREE.Float32BufferAttribute(lShoulderPos, 3));
        lShGeom.setIndex(shoulderIndices);
        lShGeom.computeVertexNormals();
        const lSh = new THREE.Mesh(lShGeom, grassMat);
        this.scene.add(lSh);

        const rShGeom = new THREE.BufferGeometry();
        rShGeom.setAttribute('position', new THREE.Float32BufferAttribute(rShoulderPos, 3));
        rShGeom.setIndex(shoulderIndices);
        rShGeom.computeVertexNormals();
        const rSh = new THREE.Mesh(rShGeom, grassMat);
        this.scene.add(rSh);
    }

    buildBarriers() {
        const segments = 400;
        const totalOffset = (this.trackWidth / 2) + this.curbWidth + this.shoulderWidth;
        const railHeight = this.railHeight;

        const leftPos = [];
        const rightPos = [];
        const indices = [];

        const upVec = new THREE.Vector3(0, 1, 0);

        for (let i = 0; i <= segments; i++) {
            const t = (i / segments) % 1;
            const pt = this.trackSpline.getPointAt(t);
            const tangent = this.trackSpline.getTangentAt(t).normalize();
            const normal = new THREE.Vector3().crossVectors(tangent, upVec).normalize();

            // Left rail
            const lBottom = new THREE.Vector3().addVectors(pt, normal.clone().multiplyScalar(totalOffset));
            const lTop = lBottom.clone().add(new THREE.Vector3(0, railHeight, 0));
            leftPos.push(lBottom.x, lBottom.y, lBottom.z);
            leftPos.push(lTop.x, lTop.y, lTop.z);

            // Right rail
            const rBottom = new THREE.Vector3().addVectors(pt, normal.clone().multiplyScalar(-totalOffset));
            const rTop = rBottom.clone().add(new THREE.Vector3(0, railHeight, 0));
            rightPos.push(rBottom.x, rBottom.y, rBottom.z);
            rightPos.push(rTop.x, rTop.y, rTop.z);

            if (i < segments) {
                const base = i * 2;
                indices.push(base, base + 1, base + 2);
                indices.push(base + 1, base + 3, base + 2);
            }

            // Upright support poles every 16 segments
            if (i % 16 === 0) {
                this.createRailPost(lBottom, railHeight);
                this.createRailPost(rBottom, railHeight);
            }
        }

        const railMat = new THREE.MeshStandardMaterial({
            color: 0x94a3b8,
            metalness: 0.85,
            roughness: 0.3,
            side: THREE.DoubleSide
        });

        // Left Rail
        const lGeom = new THREE.BufferGeometry();
        lGeom.setAttribute('position', new THREE.Float32BufferAttribute(leftPos, 3));
        lGeom.setIndex(indices);
        lGeom.computeVertexNormals();
        this.leftRail = new THREE.Mesh(lGeom, railMat);
        this.leftRail.castShadow = true;
        this.leftRail.receiveShadow = true;
        this.scene.add(this.leftRail);

        // Right Rail
        const rGeom = new THREE.BufferGeometry();
        rGeom.setAttribute('position', new THREE.Float32BufferAttribute(rightPos, 3));
        rGeom.setIndex(indices);
        rGeom.computeVertexNormals();
        this.rightRail = new THREE.Mesh(rGeom, railMat);
        this.rightRail.castShadow = true;
        this.rightRail.receiveShadow = true;
        this.scene.add(this.rightRail);
    }

    createRailPost(bottomPos, height) {
        const postGeom = new THREE.CylinderGeometry(0.2, 0.2, height, 8);
        const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8 });
        const post = new THREE.Mesh(postGeom, postMat);
        post.position.set(bottomPos.x, bottomPos.y + height / 2, bottomPos.z);
        this.scene.add(post);
    }

    buildStartGantry() {
        const startPt = this.trackSpline.getPointAt(0);
        const tangent = this.trackSpline.getTangentAt(0).normalize();
        const normal = new THREE.Vector3().crossVectors(tangent, new THREE.Vector3(0, 1, 0)).normalize();

        const gantryGroup = new THREE.Group();
        const archWidth = this.trackWidth + this.curbWidth * 2 + this.shoulderWidth * 2 + 4;
        const archHeight = 9.5;

        // Pillars
        const pillarGeom = new THREE.BoxGeometry(1.4, archHeight, 1.4);
        const pillarMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85, roughness: 0.25 });

        const leftPillar = new THREE.Mesh(pillarGeom, pillarMat);
        leftPillar.position.copy(normal).multiplyScalar(archWidth / 2);
        leftPillar.position.y = archHeight / 2;
        gantryGroup.add(leftPillar);

        const rightPillar = new THREE.Mesh(pillarGeom, pillarMat);
        rightPillar.position.copy(normal).multiplyScalar(-archWidth / 2);
        rightPillar.position.y = archHeight / 2;
        gantryGroup.add(rightPillar);

        // Cross beam
        const beamGeom = new THREE.BoxGeometry(archWidth + 1.5, 2.0, 2.0);
        const beamMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9, roughness: 0.2 });
        const crossBeam = new THREE.Mesh(beamGeom, beamMat);
        crossBeam.position.y = archHeight;
        gantryGroup.add(crossBeam);

        // Checkered banner
        const bannerCanvas = document.createElement('canvas');
        bannerCanvas.width = 512;
        bannerCanvas.height = 128;
        const bCtx = bannerCanvas.getContext('2d');
        bCtx.fillStyle = '#0f172a';
        bCtx.fillRect(0, 0, 512, 128);

        const sq = 32;
        for (let x = 0; x < 512; x += sq) {
            for (let y = 0; y < 128; y += sq) {
                if (((x / sq) + (y / sq)) % 2 === 0) {
                    bCtx.fillStyle = '#ffffff';
                    bCtx.fillRect(x, y, sq, sq);
                } else {
                    bCtx.fillStyle = '#0a0a0f';
                    bCtx.fillRect(x, y, sq, sq);
                }
            }
        }
        bCtx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        bCtx.fillRect(40, 20, 432, 88);
        bCtx.fillStyle = '#00f0ff';
        bCtx.font = '900 44px sans-serif';
        bCtx.textAlign = 'center';
        bCtx.textBaseline = 'middle';
        bCtx.fillText('TURBO APEX 3D', 256, 64);

        const bannerTex = new THREE.CanvasTexture(bannerCanvas);
        const bannerMat = new THREE.MeshBasicMaterial({ map: bannerTex });
        const bannerGeom = new THREE.PlaneGeometry(archWidth - 4, 2.6);
        const banner = new THREE.Mesh(bannerGeom, bannerMat);
        banner.position.set(0, archHeight, 1.05);
        gantryGroup.add(banner);

        // Semaphore start lights
        for (let i = -2; i <= 2; i++) {
            const lightGeom = new THREE.CylinderGeometry(0.45, 0.45, 0.4, 16);
            const lightMat = new THREE.MeshStandardMaterial({
                color: 0xff0033,
                emissive: 0xff0033,
                emissiveIntensity: 0.9
            });
            const light = new THREE.Mesh(lightGeom, lightMat);
            light.rotation.x = Math.PI / 2;
            light.position.set(i * 1.8, archHeight - 1.6, 1.0);
            gantryGroup.add(light);
        }

        gantryGroup.position.copy(startPt);
        gantryGroup.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), normal);
        this.scene.add(gantryGroup);

        // Start / Finish Line Checkered Strip on Asphalt
        const startLineCanvas = document.createElement('canvas');
        startLineCanvas.width = 256;
        startLineCanvas.height = 64;
        const slCtx = startLineCanvas.getContext('2d');
        const slSq = 16;
        for (let x = 0; x < 256; x += slSq) {
            for (let y = 0; y < 64; y += slSq) {
                slCtx.fillStyle = ((x / slSq) + (y / slSq)) % 2 === 0 ? '#ffffff' : '#111111';
                slCtx.fillRect(x, y, slSq, slSq);
            }
        }
        const slTex = new THREE.CanvasTexture(startLineCanvas);
        const slGeom = new THREE.PlaneGeometry(this.trackWidth, 4);
        const slMat = new THREE.MeshStandardMaterial({ map: slTex, roughness: 0.8 });
        const startStripe = new THREE.Mesh(slGeom, slMat);
        startStripe.rotation.x = -Math.PI / 2;
        startStripe.position.copy(startPt).add(new THREE.Vector3(0, 0.08, 0));
        startStripe.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), normal);
        startStripe.rotateX(-Math.PI / 2);
        this.scene.add(startStripe);
    }

    buildCheckpoints() {
        for (let i = 0; i < this.numCheckpoints; i++) {
            const t = i / this.numCheckpoints;
            const pt = this.trackSpline.getPointAt(t);
            const tangent = this.trackSpline.getTangentAt(t).normalize();
            const normal = new THREE.Vector3().crossVectors(tangent, new THREE.Vector3(0, 1, 0)).normalize();

            this.checkpoints.push({
                index: i,
                progress: t,
                center: pt,
                tangent: tangent,
                normal: normal,
                radius: this.trackWidth / 2 + 5
            });

            // Visual neon checkpoint arches
            if (i > 0 && i % 3 === 0) {
                const ringGroup = new THREE.Group();
                const ringGeom = new THREE.TorusGeometry((this.trackWidth / 2) + 2.5, 0.35, 8, 32);
                const ringMat = new THREE.MeshBasicMaterial({
                    color: 0x00f0ff,
                    transparent: true,
                    opacity: 0.5
                });
                const ring = new THREE.Mesh(ringGeom, ringMat);
                ring.position.y = (this.trackWidth / 2) * 0.45;
                ringGroup.add(ring);
                ringGroup.position.copy(pt);
                ringGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent);
                this.scene.add(ringGroup);
                this.checkpointMeshes.push(ring);
            }
        }
    }

    buildEnvironment() {
        // 1. Terrain Ground plane lowered to y = -1.0 so it never clips road/curbs
        const terrainGeom = new THREE.PlaneGeometry(2800, 2800, 32, 32);
        const terrainMat = new THREE.MeshStandardMaterial({
            color: 0x070c18,
            roughness: 0.98,
            metalness: 0.02
        });
        const terrain = new THREE.Mesh(terrainGeom, terrainMat);
        terrain.rotation.x = -Math.PI / 2;
        terrain.position.y = -1.0;
        terrain.receiveShadow = true;
        this.scene.add(terrain);

        // 2. Distant Horizon Mountains placed far away (radius 950 - 1300) so they NEVER intersect track!
        const numHills = 28;
        const hillMat = new THREE.MeshStandardMaterial({
            color: 0x0d1527,
            roughness: 0.92,
            flatShading: true
        });

        for (let i = 0; i < numHills; i++) {
            const angle = (i / numHills) * Math.PI * 2;
            const dist = 950 + Math.random() * 300; // Far outside track circuit
            const height = 90 + Math.random() * 120;
            const radius = 140 + Math.random() * 90;

            const hillGeom = new THREE.ConeGeometry(radius, height, 8);
            const hill = new THREE.Mesh(hillGeom, hillMat);
            hill.position.set(
                Math.cos(angle) * dist,
                height / 2 - 10,
                Math.sin(angle) * dist
            );
            this.scene.add(hill);
        }

        // 3. Floodlight towers placed cleanly outside the guardrails
        const totalOffset = (this.trackWidth / 2) + this.curbWidth + this.shoulderWidth + 5.5;
        for (let t = 0.05; t < 1.0; t += 0.08) {
            const pt = this.trackSpline.getPointAt(t);
            const tangent = this.trackSpline.getTangentAt(t).normalize();
            const normal = new THREE.Vector3().crossVectors(tangent, new THREE.Vector3(0, 1, 0)).normalize();

            // Right side tower
            const towerPos = new THREE.Vector3().addVectors(pt, normal.clone().multiplyScalar(-totalOffset));
            this.createLightTower(towerPos, pt);
        }

        // 4. Grandstand with crowd at start straight
        this.createGrandstand(new THREE.Vector3(34, 0, 70), Math.PI / 2);
    }

    createLightTower(pos, targetPt) {
        const towerGroup = new THREE.Group();
        const poleGeom = new THREE.CylinderGeometry(0.35, 0.6, 18, 8);
        const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8 });
        const pole = new THREE.Mesh(poleGeom, poleMat);
        pole.position.y = 9;
        towerGroup.add(pole);

        const headGeom = new THREE.BoxGeometry(3.6, 1.2, 1.4);
        const headMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: 0x90e0ef,
            emissiveIntensity: 0.9
        });
        const head = new THREE.Mesh(headGeom, headMat);
        head.position.set(0, 18, 0);
        towerGroup.add(head);

        towerGroup.position.copy(pos);
        this.scene.add(towerGroup);

        const spot = new THREE.SpotLight(0xa0e7e5, 1.1, 75, Math.PI / 4, 0.4);
        spot.position.set(pos.x, pos.y + 18, pos.z);
        spot.target.position.copy(targetPt);
        this.scene.add(spot);
        this.scene.add(spot.target);
    }

    createGrandstand(pos, rotationY) {
        const grandstandGroup = new THREE.Group();

        for (let i = 0; i < 4; i++) {
            const stepGeom = new THREE.BoxGeometry(45, 1.8 * (i + 1), 4);
            const stepMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
            const step = new THREE.Mesh(stepGeom, stepMat);
            step.position.set(0, (1.8 * (i + 1)) / 2, i * 4);
            grandstandGroup.add(step);

            const crowdGeom = new THREE.SphereGeometry(0.35, 6, 6);
            const colors = [0xff4757, 0x2ed573, 0x1e90ff, 0xffa502, 0xffffff];
            for (let c = -20; c <= 20; c += 2.2) {
                const cMat = new THREE.MeshBasicMaterial({ color: colors[Math.floor(Math.random() * colors.length)] });
                const person = new THREE.Mesh(crowdGeom, cMat);
                person.position.set(c + (Math.random() * 0.4), 1.8 * (i + 1) + 0.4, i * 4);
                grandstandGroup.add(person);
            }
        }

        const roofGeom = new THREE.BoxGeometry(50, 0.6, 22);
        const roofMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.5 });
        const roof = new THREE.Mesh(roofGeom, roofMat);
        roof.position.set(0, 13, 7);
        roof.rotation.x = 0.15;
        grandstandGroup.add(roof);

        grandstandGroup.position.copy(pos);
        grandstandGroup.rotation.y = rotationY;
        this.scene.add(grandstandGroup);
    }

    // Fast, jitter-free closest track point calculation using pre-sampled spline table
    getClosestTrackPoint(pos) {
        let bestIdx = 0;
        let minSqDist = Infinity;

        // Step 1: coarse search across samples
        const step = 4;
        for (let i = 0; i < this.sampleCount; i += step) {
            const s = this.samples[i];
            const dSq = (s.pt.x - pos.x) * (s.pt.x - pos.x) + (s.pt.z - pos.z) * (s.pt.z - pos.z);
            if (dSq < minSqDist) {
                minSqDist = dSq;
                bestIdx = i;
            }
        }

        // Step 2: fine local search
        const start = bestIdx - step;
        const end = bestIdx + step;
        for (let i = start; i <= end; i++) {
            const idx = (i + this.sampleCount) % this.sampleCount;
            const s = this.samples[idx];
            const dSq = (s.pt.x - pos.x) * (s.pt.x - pos.x) + (s.pt.z - pos.z) * (s.pt.z - pos.z);
            if (dSq < minSqDist) {
                minSqDist = dSq;
                bestIdx = idx;
            }
        }

        const bestSample = this.samples[bestIdx];

        // Calculate lateral offset from track center line
        const offsetVec = new THREE.Vector3().subVectors(pos, bestSample.pt);
        const lateralDist = offsetVec.dot(bestSample.normal);

        return {
            t: bestSample.t,
            center: bestSample.pt,
            tangent: bestSample.tangent,
            normal: bestSample.normal,
            lateralDist: lateralDist,
            distanceFromCenter: Math.abs(lateralDist)
        };
    }
}
