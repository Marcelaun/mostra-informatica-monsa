// Stadium, Pitch, Goal and Environment construction
class Stadium {
    constructor(scene) {
        this.scene = scene;
        this.group = new THREE.Group();
        this.scene.add(this.group);

        this.netMesh = null;
        this.originalNetPositions = null;
        this.netDeforming = false;
        this.netDeformIntensity = 0;
        this.netImpactPoint = new THREE.Vector3();
        this.bannerTexture = null;
        this.bannerOffset = 0;

        this.init();
    }

    setVisible(visible) {
        this.group.visible = visible;
    }

    init() {
        this.createPitch();
        this.createGoal();
        this.createGrandstands();
        this.createFloodlights();
        this.createLEDBoards();
        this.createAtmosphere();
    }

    // Procedural Grass & Field Lines Texture (Optimized 1024x1024)
    createPitchTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 1024;
        const ctx = canvas.getContext('2d');

        // Mower cut grass stripes (horizontal across pitch)
        const stripeCount = 20;
        const stripeHeight = canvas.height / stripeCount;
        for (let i = 0; i < stripeCount; i++) {
            ctx.fillStyle = (i % 2 === 0) ? '#1b5e20' : '#2e7d32';
            ctx.fillRect(0, i * stripeHeight, canvas.width, stripeHeight);
        }

        // White Pitch Lines
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 8;
        ctx.lineCap = 'square';

        // Goal line (at bottom of penalty area)
        const goalLineY = canvas.height * 0.85;
        ctx.beginPath();
        ctx.moveTo(canvas.width * 0.05, goalLineY);
        ctx.lineTo(canvas.width * 0.95, goalLineY);
        ctx.stroke();

        // Penalty box (Grande Área)
        const pBoxWidth = canvas.width * 0.65;
        const pBoxHeight = canvas.height * 0.45;
        const pBoxX = (canvas.width - pBoxWidth) / 2;
        const pBoxTopY = goalLineY - pBoxHeight;
        ctx.strokeRect(pBoxX, pBoxTopY, pBoxWidth, pBoxHeight);

        // 6-yard box (Pequena Área)
        const sBoxWidth = canvas.width * 0.32;
        const sBoxHeight = canvas.height * 0.16;
        const sBoxX = (canvas.width - sBoxWidth) / 2;
        const sBoxTopY = goalLineY - sBoxHeight;
        ctx.strokeRect(sBoxX, sBoxTopY, sBoxWidth, sBoxHeight);

        // Penalty spot (Marca do Pênalti)
        const spotY = goalLineY - canvas.height * 0.28;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(canvas.width / 2, spotY, 8, 0, Math.PI * 2);
        ctx.fill();

        // Penalty Arc (D da grande área)
        ctx.beginPath();
        ctx.arc(canvas.width / 2, spotY, canvas.height * 0.18, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.ClampToEdgeWrapping;
        texture.wrapT = THREE.ClampToEdgeWrapping;
        return texture;
    }

    createPitch() {
        // Reduced from 64x64 segments (8192 tris) to 2x2 segments (8 tris) for huge FPS boost
        const pitchGeo = new THREE.PlaneGeometry(50, 60, 2, 2);
        const pitchTexture = this.createPitchTexture();
        const pitchMat = new THREE.MeshStandardMaterial({
            map: pitchTexture,
            roughness: 0.85,
            metalness: 0.05
        });

        const pitch = new THREE.Mesh(pitchGeo, pitchMat);
        pitch.rotation.x = -Math.PI / 2;
        pitch.position.set(0, 0, 9);
        pitch.receiveShadow = true;
        this.group.add(pitch);

        // Surrounding border (2x2 segments)
        const borderGeo = new THREE.PlaneGeometry(90, 100, 1, 1);
        const borderMat = new THREE.MeshStandardMaterial({
            color: 0x113318,
            roughness: 0.95
        });
        const border = new THREE.Mesh(borderGeo, borderMat);
        border.rotation.x = -Math.PI / 2;
        border.position.set(0, -0.02, 9);
        border.receiveShadow = true;
        this.group.add(border);
    }

    createNetTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // High-contrast clean white woven net cords
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
        ctx.shadowBlur = 3;

        // Diamond woven soccer net pattern
        const step = 28;
        for (let d = -canvas.height; d <= canvas.width + canvas.height; d += step) {
            ctx.beginPath();
            ctx.moveTo(d, 0);
            ctx.lineTo(d + canvas.height, canvas.height);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(d, canvas.height);
            ctx.lineTo(d + canvas.height, 0);
            ctx.stroke();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(16, 12);
        return texture;
    }

    createGoal() {
        const goalGroup = new THREE.Group();
        const postRadius = 0.08;
        const goalWidth = 7.32;
        const goalHeight = 2.44;
        const goalDepth = 2.2;

        const postMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.15,
            metalness: 0.25
        });

        // Left Post
        const leftPostGeo = new THREE.CylinderGeometry(postRadius, postRadius, goalHeight, 32);
        const leftPost = new THREE.Mesh(leftPostGeo, postMat);
        leftPost.position.set(-goalWidth / 2, goalHeight / 2, 0);
        leftPost.castShadow = true;
        leftPost.receiveShadow = true;
        goalGroup.add(leftPost);

        // Right Post
        const rightPostGeo = new THREE.CylinderGeometry(postRadius, postRadius, goalHeight, 32);
        const rightPost = new THREE.Mesh(rightPostGeo, postMat);
        rightPost.position.set(goalWidth / 2, goalHeight / 2, 0);
        rightPost.castShadow = true;
        rightPost.receiveShadow = true;
        goalGroup.add(rightPost);

        // Crossbar (Travessão)
        const crossbarGeo = new THREE.CylinderGeometry(postRadius, postRadius, goalWidth + postRadius * 2, 32);
        const crossbar = new THREE.Mesh(crossbarGeo, postMat);
        crossbar.rotation.z = Math.PI / 2;
        crossbar.position.set(0, goalHeight, 0);
        crossbar.castShadow = true;
        crossbar.receiveShadow = true;
        goalGroup.add(crossbar);

        // Corner Joint Connectors (smooth spheres)
        const jointGeo = new THREE.SphereGeometry(postRadius * 1.05, 16, 16);
        const leftJoint = new THREE.Mesh(jointGeo, postMat);
        leftJoint.position.set(-goalWidth / 2, goalHeight, 0);
        goalGroup.add(leftJoint);

        const rightJoint = new THREE.Mesh(jointGeo, postMat);
        rightJoint.position.set(goalWidth / 2, goalHeight, 0);
        goalGroup.add(rightJoint);

        // Depth back supports (metal frame holding net)
        const backSupportMat = new THREE.MeshStandardMaterial({
            color: 0x94a3b8,
            roughness: 0.35,
            metalness: 0.4
        });

        // Top depth bars & diagonals
        [-goalWidth / 2, goalWidth / 2].forEach(x => {
            const topBarGeo = new THREE.CylinderGeometry(postRadius * 0.55, postRadius * 0.55, goalDepth * 0.6, 16);
            const topBar = new THREE.Mesh(topBarGeo, backSupportMat);
            topBar.rotation.x = Math.PI / 2;
            topBar.position.set(x, goalHeight, -goalDepth * 0.3);
            goalGroup.add(topBar);

            // Diagonal support down to back base
            const diagLen = Math.sqrt(Math.pow(goalHeight, 2) + Math.pow(goalDepth * 0.7, 2));
            const diagBarGeo = new THREE.CylinderGeometry(postRadius * 0.55, postRadius * 0.55, diagLen, 16);
            const diagBar = new THREE.Mesh(diagBarGeo, backSupportMat);
            diagBar.position.set(x, goalHeight / 2, -goalDepth * 0.65);
            diagBar.rotation.x = -Math.atan2(goalDepth * 0.7, goalHeight);
            goalGroup.add(diagBar);
        });

        // Bottom back ground bar
        const bottomBackBarGeo = new THREE.CylinderGeometry(postRadius * 0.55, postRadius * 0.55, goalWidth, 16);
        const bottomBackBar = new THREE.Mesh(bottomBackBarGeo, backSupportMat);
        bottomBackBar.rotation.z = Math.PI / 2;
        bottomBackBar.position.set(0, 0.05, -goalDepth);
        goalGroup.add(bottomBackBar);

        // --- 3D Net Construction with open mouth and diamond woven pattern ---
        const netTexture = this.createNetTexture();
        const netMat = new THREE.MeshStandardMaterial({
            map: netTexture,
            transparent: true,
            opacity: 0.94,
            side: THREE.DoubleSide,
            roughness: 0.65,
            metalness: 0.05,
            alphaTest: 0.12
        });

        const invisibleMat = new THREE.MeshBasicMaterial({
            visible: false
        });

        // Materials array: [+X right, -X left, +Y top roof, -Y bottom on ground, +Z front opening, -Z back wall]
        const netMaterials = [
            netMat,         // Right side
            netMat,         // Left side
            netMat,         // Top roof
            invisibleMat,   // Bottom on grass
            invisibleMat,   // Front opening (OPEN MOUTH)
            netMat          // Back wall
        ];

        const netGeo = new THREE.BoxGeometry(goalWidth, goalHeight, goalDepth, 8, 6, 4);
        netGeo.translate(0, goalHeight / 2, -goalDepth / 2);

        this.netMesh = new THREE.Mesh(netGeo, netMaterials);
        this.netMesh.castShadow = false;
        this.netMesh.receiveShadow = true;

        // Store original positions for deformation & wave physics
        const pos = netGeo.attributes.position;
        this.originalNetPositions = new Float32Array(pos.array.length);
        this.originalNetPositions.set(pos.array);

        goalGroup.add(this.netMesh);
        this.group.add(goalGroup);

        this.goalBounds = {
            width: goalWidth,
            height: goalHeight,
            depth: goalDepth,
            left: -goalWidth / 2,
            right: goalWidth / 2,
            top: goalHeight,
            bottom: 0,
            postRadius: postRadius
        };
    }

    // Trigger net dynamic bulge when ball enters
    hitNet(impactPos, power = 1.0) {
        this.netDeforming = true;
        this.netDeformIntensity = Math.min(1.2, power * 0.7);
        this.netImpactPoint.copy(impactPos);
    }

    updateNet(deltaTime) {
        if (!this.netMesh || !this.netDeforming) return;

        const posAttr = this.netMesh.geometry.attributes.position;
        const positions = posAttr.array;
        const orig = this.originalNetPositions;

        // Dampen deformation
        this.netDeformIntensity -= deltaTime * 2.2;
        if (this.netDeformIntensity <= 0.02) {
            this.netDeformIntensity = 0;
            this.netDeforming = false;
            // Restore original vertices
            for (let i = 0; i < positions.length; i++) {
                positions[i] = orig[i];
            }
            posAttr.needsUpdate = true;
            return;
        }

        const ipX = this.netImpactPoint.x;
        const ipY = this.netImpactPoint.y;
        const ipZ = this.netImpactPoint.z;
        const deform = this.netDeformIntensity;

        for (let i = 0; i < positions.length; i += 3) {
            const ox = orig[i];
            const oy = orig[i + 1];
            const oz = orig[i + 2];

            if (Math.abs(oz) < 0.1 || oy < 0.08) continue;

            const dx = ox - ipX;
            const dy = oy - ipY;
            const dz = oz - ipZ;
            const distSq = dx * dx + dy * dy + dz * dz;

            if (distSq < 6.0) {
                const factor = Math.exp(-distSq * 0.5) * deform;
                positions[i] = ox + dx * 0.12 * factor;
                positions[i + 1] = oy + dy * 0.08 * factor;
                positions[i + 2] = oz - factor * 0.55;
            } else {
                positions[i] += (ox - positions[i]) * 0.15;
                positions[i + 1] += (oy - positions[i + 1]) * 0.15;
                positions[i + 2] += (oz - positions[i + 2]) * 0.15;
            }
        }
        posAttr.needsUpdate = true;
    }

    // Grandstands with animated crowd fans
    createGrandstands() {
        const crowdCanvas = document.createElement('canvas');
        crowdCanvas.width = 512;
        crowdCanvas.height = 512;
        const ctx = crowdCanvas.getContext('2d');

        // Stadium seats dark backdrop
        ctx.fillStyle = '#111827';
        ctx.fillRect(0, 0, crowdCanvas.width, crowdCanvas.height);

        // Multi-colored crowd dots (Brazilian yellow, blue, white, green, red shirts)
        const colors = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#ffffff', '#e0e7ff', '#059669', '#fbbf24'];
        const rows = 28;
        const cols = 36;
        const cellW = crowdCanvas.width / cols;
        const cellH = crowdCanvas.height / rows;

        for (let r = 0; r < rows; r++) {
            // Seat rows
            ctx.fillStyle = (r % 2 === 0) ? '#1f2937' : '#111827';
            ctx.fillRect(0, r * cellH, crowdCanvas.width, cellH);

            for (let c = 0; c < cols; c++) {
                if (Math.random() > 0.15) { // 85% occupancy
                    const color = colors[Math.floor(Math.random() * colors.length)];
                    ctx.fillStyle = color;
                    const x = c * cellW + cellW * 0.5 + (Math.random() - 0.5) * 4;
                    const y = r * cellH + cellH * 0.6 + (Math.random() - 0.5) * 3;
                    const size = cellW * 0.38;

                    // Torso
                    ctx.beginPath();
                    ctx.arc(x, y, size, 0, Math.PI * 2);
                    ctx.fill();

                    // Head
                    ctx.fillStyle = '#ffd1b3';
                    ctx.beginPath();
                    ctx.arc(x, y - size * 0.9, size * 0.45, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }

        const crowdTexture = new THREE.CanvasTexture(crowdCanvas);
        crowdTexture.wrapS = THREE.RepeatWrapping;
        crowdTexture.wrapT = THREE.RepeatWrapping;
        crowdTexture.repeat.set(4, 2);

        const standMat = new THREE.MeshStandardMaterial({
            map: crowdTexture,
            roughness: 0.9,
            metalness: 0.1
        });

        // Behind Goal Stand (Main grandstand)
        const backStandGeo = new THREE.PlaneGeometry(60, 24);
        const backStand = new THREE.Mesh(backStandGeo, standMat);
        backStand.position.set(0, 10, -14);
        backStand.rotation.x = 0.25; // slanted like real stadium seats
        this.group.add(backStand);

        // Back Stand Roof Canopy
        const roofGeo = new THREE.BoxGeometry(64, 1.2, 18);
        const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.4 });
        const roof = new THREE.Mesh(roofGeo, roofMat);
        roof.position.set(0, 22, -10);
        roof.rotation.x = 0.08;
        this.group.add(roof);

        // Side Stands (Left and Right)
        const sideStandGeo = new THREE.PlaneGeometry(60, 24);
        const leftStand = new THREE.Mesh(sideStandGeo, standMat);
        leftStand.position.set(-28, 10, 10);
        leftStand.rotation.y = Math.PI / 2;
        leftStand.rotation.x = -0.25;
        this.group.add(leftStand);

        const rightStand = new THREE.Mesh(sideStandGeo, standMat);
        rightStand.position.set(28, 10, 10);
        rightStand.rotation.y = -Math.PI / 2;
        rightStand.rotation.x = -0.25;
        this.group.add(rightStand);
    }

    // Glowing LED Billboard banners along pitch
    createLEDBoards() {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#0a0e17';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Gradient & Glowing texts
        ctx.font = 'bold 44px "Outfit", sans-serif';
        ctx.fillStyle = '#00f59b';
        ctx.shadowColor = '#00f59b';
        ctx.shadowBlur = 12;
        ctx.fillText('⚽ PENALTI PRO 3D', 40, 75);

        ctx.fillStyle = '#ffd700';
        ctx.shadowColor = '#ffd700';
        ctx.fillText('★ AYSLAN ARENA ★', 440, 75);

        ctx.fillStyle = '#00d2ff';
        ctx.shadowColor = '#00d2ff';
        ctx.fillText('VAI PRA CIMA!', 830, 75);

        this.bannerTexture = new THREE.CanvasTexture(canvas);
        this.bannerTexture.wrapS = THREE.RepeatWrapping;
        this.bannerTexture.repeat.set(2, 1);

        const bannerMat = new THREE.MeshStandardMaterial({
            map: this.bannerTexture,
            emissive: 0x112233,
            emissiveMap: this.bannerTexture,
            roughness: 0.3
        });

        // Behind Goal LED Board
        const boardGeo = new THREE.BoxGeometry(36, 1.2, 0.4);
        const backBoard = new THREE.Mesh(boardGeo, bannerMat);
        backBoard.position.set(0, 0.6, -6.5);
        this.group.add(backBoard);

        // Side LED Boards
        const sideBoardGeo = new THREE.BoxGeometry(40, 1.2, 0.4);
        const leftBoard = new THREE.Mesh(sideBoardGeo, bannerMat);
        leftBoard.position.set(-18, 0.6, 6);
        leftBoard.rotation.y = Math.PI / 2;
        this.group.add(leftBoard);

        const rightBoard = new THREE.Mesh(sideBoardGeo, bannerMat);
        rightBoard.position.set(18, 0.6, 6);
        rightBoard.rotation.y = -Math.PI / 2;
        this.group.add(rightBoard);
    }

    // Massive Stadium Floodlights
    createFloodlights() {
        // Ambient Light for dark parts
        const ambientLight = new THREE.AmbientLight(0x24334a, 0.7);
        this.scene.add(ambientLight);

        // Main match spotlights positions
        const towerPositions = [
            { x: -22, y: 22, z: -8, target: new THREE.Vector3(0, 1.2, 0) },
            { x: 22, y: 22, z: -8, target: new THREE.Vector3(0, 1.2, 0) },
            { x: -20, y: 24, z: 18, target: new THREE.Vector3(0, 1.0, 5) },
            { x: 20, y: 24, z: 18, target: new THREE.Vector3(0, 1.0, 5) }
        ];

        towerPositions.forEach((pos, idx) => {
            // Tower metal pillar
            const poleGeo = new THREE.CylinderGeometry(0.35, 0.5, pos.y, 16);
            const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 });
            const pole = new THREE.Mesh(poleGeo, poleMat);
            pole.position.set(pos.x, pos.y / 2, pos.z);
            this.group.add(pole);

            // Light head panel
            const panelGeo = new THREE.BoxGeometry(3.5, 2.2, 1.0);
            const panelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6 });
            const panel = new THREE.Mesh(panelGeo, panelMat);
            panel.position.set(pos.x, pos.y, pos.z);
            panel.lookAt(pos.target);
            this.group.add(panel);

            // Glowing bulbs
            const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
            for (let bx = -1.2; bx <= 1.2; bx += 0.8) {
                for (let by = -0.6; by <= 0.6; by += 0.6) {
                    const bulbGeo = new THREE.SphereGeometry(0.2, 8, 8);
                    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
                    bulb.position.set(bx, by, 0.5);
                    panel.add(bulb);
                }
            }

            // Optimized SpotLight for atmosphere (no shadows on spotlights for maximum FPS)
            const spotLight = new THREE.SpotLight(0xf1f5f9, idx < 2 ? 1.4 : 1.0);
            spotLight.position.set(pos.x, pos.y, pos.z);
            spotLight.target.position.copy(pos.target);
            this.group.add(spotLight.target);
            spotLight.angle = Math.PI / 3.8;
            spotLight.penumbra = 0.5;
            spotLight.decay = 1.2;
            spotLight.distance = 65;
            spotLight.castShadow = false;
            this.group.add(spotLight);
        });

        // Single high-performance Directional Shadow caster (orthographic, extremely fast)
        const sun = new THREE.DirectionalLight(0xdbeafe, 0.85);
        sun.position.set(10, 25, 20);
        sun.castShadow = true;
        sun.shadow.mapSize.width = 1024;
        sun.shadow.mapSize.height = 1024;
        sun.shadow.camera.near = 5;
        sun.shadow.camera.far = 45;
        sun.shadow.camera.left = -12;
        sun.shadow.camera.right = 12;
        sun.shadow.camera.top = 18;
        sun.shadow.camera.bottom = -6;
        sun.shadow.bias = -0.0006;
        this.scene.add(sun);
    }

    createAtmosphere() {
        // Deep nighttime stadium fog
        this.scene.fog = new THREE.FogExp2(0x0a101e, 0.015);
        this.scene.background = new THREE.Color(0x070c16);
    }

    update(deltaTime) {
        this.updateNet(deltaTime);
        if (this.bannerTexture) {
            this.bannerOffset += deltaTime * 0.04;
            this.bannerTexture.offset.x = this.bannerOffset;
        }
    }
}

window.Stadium = Stadium;
