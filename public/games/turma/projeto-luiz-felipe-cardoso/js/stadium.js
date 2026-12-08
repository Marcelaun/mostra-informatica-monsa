// Stadium 3D Environment (Pitch, Goal, Stands, Lights, LED boards)
class Stadium {
    constructor(scene) {
        this.scene = scene;
        this.goalWidth = 7.32;
        this.goalHeight = 2.44;
        this.goalDepth = 2.2;
        this.goalZ = -15; // Goal position along Z axis

        this.initPitch();
        this.initGoal();
        this.initStands();
        this.initLights();
        this.initAdvertisingBoards();
    }

    createGrassTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 1024;
        const ctx = canvas.getContext('2d');

        // Alternating grass stripes (mowing pattern)
        const stripes = 16;
        const stripeHeight = canvas.height / stripes;

        for (let i = 0; i < stripes; i++) {
            ctx.fillStyle = i % 2 === 0 ? '#1b5e20' : '#2e7d32';
            ctx.fillRect(0, i * stripeHeight, canvas.width, stripeHeight);
        }

        // Add subtle grass fiber noise
        for (let i = 0; i < 40000; i++) {
            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height;
            const brightness = (Math.random() - 0.5) * 30;
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.05})`;
            ctx.fillRect(x, y, 1, 3);
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(4, 8);
        return texture;
    }

    createNetTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = 'rgba(0, 0, 0, 0)';
        ctx.fillRect(0, 0, 128, 128);

        ctx.strokeStyle = 'rgba(240, 240, 240, 0.7)';
        ctx.lineWidth = 3;

        // Diamond / Square grid pattern for goal net
        const step = 16;
        for (let x = 0; x <= 128; x += step) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, 128);
            ctx.stroke();
        }
        for (let y = 0; y <= 128; y += step) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(128, y);
            ctx.stroke();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(16, 8);
        return texture;
    }

    initPitch() {
        // Main Pitch ground
        const grassTex = this.createGrassTexture();
        const pitchGeo = new THREE.PlaneGeometry(60, 80);
        const pitchMat = new THREE.MeshStandardMaterial({
            map: grassTex,
            roughness: 0.85,
            metalness: 0.1
        });
        const pitch = new THREE.Mesh(pitchGeo, pitchMat);
        pitch.rotation.x = -Math.PI / 2;
        pitch.receiveShadow = true;
        this.scene.add(pitch);

        // Field Lines
        this.createFieldLines();
    }

    createFieldLines() {
        const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const lineThickness = 0.12;

        const addLine = (w, h, x, z) => {
            const geo = new THREE.PlaneGeometry(w, h);
            const mesh = new THREE.Mesh(geo, lineMat);
            mesh.rotation.x = -Math.PI / 2;
            mesh.position.set(x, 0.015, z);
            mesh.receiveShadow = true;
            this.scene.add(mesh);
            return mesh;
        };

        // Goal line
        addLine(40, lineThickness, 0, this.goalZ);

        // Penalty Box (Great Area: 40.32m wide, 16.5m deep)
        const boxWidth = 24;
        const boxDepth = 13;
        // Top line of penalty box
        addLine(boxWidth, lineThickness, 0, this.goalZ + boxDepth);
        // Left line
        addLine(lineThickness, boxDepth, -boxWidth / 2, this.goalZ + boxDepth / 2);
        // Right line
        addLine(lineThickness, boxDepth, boxWidth / 2, this.goalZ + boxDepth / 2);

        // Goal Area (6-yard box: 18.32m wide, 5.5m deep)
        const smallBoxWidth = 12;
        const smallBoxDepth = 5.5;
        addLine(smallBoxWidth, lineThickness, 0, this.goalZ + smallBoxDepth);
        addLine(lineThickness, smallBoxDepth, -smallBoxWidth / 2, this.goalZ + smallBoxDepth / 2);
        addLine(lineThickness, smallBoxDepth, smallBoxWidth / 2, this.goalZ + smallBoxDepth / 2);

        // Penalty spot (Marca do Pênalti at 11 meters from goal line)
        const spotGeo = new THREE.CircleGeometry(0.25, 32);
        const spot = new THREE.Mesh(spotGeo, lineMat);
        spot.rotation.x = -Math.PI / 2;
        spot.position.set(0, 0.02, this.goalZ + 11);
        this.scene.add(spot);

        // Penalty Arc (D-box arc)
        const arcGeo = new THREE.RingGeometry(5.8, 5.95, 32, 1, Math.PI * 0.25, Math.PI * 0.5);
        const arc = new THREE.Mesh(arcGeo, lineMat);
        arc.rotation.x = -Math.PI / 2;
        arc.position.set(0, 0.015, this.goalZ + 11);
        this.scene.add(arc);
    }

    initGoal() {
        const postRadius = 0.09;
        const postMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            metalness: 0.4,
            roughness: 0.3
        });

        const halfW = this.goalWidth / 2;
        const h = this.goalHeight;
        const gz = this.goalZ;

        // Left post
        const postGeo = new THREE.CylinderGeometry(postRadius, postRadius, h, 24);
        const leftPost = new THREE.Mesh(postGeo, postMat);
        leftPost.position.set(-halfW, h / 2, gz);
        leftPost.castShadow = true;
        this.scene.add(leftPost);

        // Right post
        const rightPost = new THREE.Mesh(postGeo, postMat);
        rightPost.position.set(halfW, h / 2, gz);
        rightPost.castShadow = true;
        this.scene.add(rightPost);

        // Crossbar
        const crossGeo = new THREE.CylinderGeometry(postRadius, postRadius, this.goalWidth + postRadius * 2, 24);
        const crossbar = new THREE.Mesh(crossGeo, postMat);
        crossbar.rotation.z = Math.PI / 2;
        crossbar.position.set(0, h, gz);
        crossbar.castShadow = true;
        this.scene.add(crossbar);

        // Goal support frames (behind net)
        const backRadius = 0.05;
        const supportMat = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.6 });

        // Left top back bar
        const leftBackGeo = new THREE.CylinderGeometry(backRadius, backRadius, this.goalDepth, 16);
        const leftBack = new THREE.Mesh(leftBackGeo, supportMat);
        leftBack.rotation.x = Math.PI / 2;
        leftBack.position.set(-halfW, h, gz - this.goalDepth / 2);
        this.scene.add(leftBack);

        // Right top back bar
        const rightBack = new THREE.Mesh(leftBackGeo, supportMat);
        rightBack.rotation.x = Math.PI / 2;
        rightBack.position.set(halfW, h, gz - this.goalDepth / 2);
        this.scene.add(rightBack);

        // Back top crossbar
        const backCross = new THREE.Mesh(new THREE.CylinderGeometry(backRadius, backRadius, this.goalWidth, 16), supportMat);
        backCross.rotation.z = Math.PI / 2;
        backCross.position.set(0, h, gz - this.goalDepth);
        this.scene.add(backCross);

        // Back bottom ground bar
        const backBottom = new THREE.Mesh(new THREE.CylinderGeometry(backRadius, backRadius, this.goalWidth, 16), supportMat);
        backBottom.rotation.z = Math.PI / 2;
        backBottom.position.set(0, 0.05, gz - this.goalDepth);
        this.scene.add(backBottom);

        // Net meshes
        const netTex = this.createNetTexture();
        const netMat = new THREE.MeshStandardMaterial({
            map: netTex,
            transparent: true,
            opacity: 0.85,
            side: THREE.DoubleSide,
            roughness: 0.9,
            metalness: 0.0
        });

        // Back net
        const backNetGeo = new THREE.PlaneGeometry(this.goalWidth, h);
        const backNet = new THREE.Mesh(backNetGeo, netMat);
        backNet.position.set(0, h / 2, gz - this.goalDepth);
        this.scene.add(backNet);

        // Top net
        const topNetGeo = new THREE.PlaneGeometry(this.goalWidth, this.goalDepth);
        const topNet = new THREE.Mesh(topNetGeo, netMat);
        topNet.rotation.x = Math.PI / 2;
        topNet.position.set(0, h, gz - this.goalDepth / 2);
        this.scene.add(topNet);

        // Left net
        const sideNetGeo = new THREE.PlaneGeometry(this.goalDepth, h);
        const leftNet = new THREE.Mesh(sideNetGeo, netMat);
        leftNet.rotation.y = Math.PI / 2;
        leftNet.position.set(-halfW, h / 2, gz - this.goalDepth / 2);
        this.scene.add(leftNet);

        // Right net
        const rightNet = new THREE.Mesh(sideNetGeo, netMat);
        rightNet.rotation.y = -Math.PI / 2;
        rightNet.position.set(halfW, h / 2, gz - this.goalDepth / 2);
        this.scene.add(rightNet);

        this.netObjects = [backNet, topNet, leftNet, rightNet];
    }

    initStands() {
        // Multi-tier Grandstands behind the goal for authentic atmosphere
        const standGroup = new THREE.Group();
        const tiers = 6;
        const tierDepth = 4;
        const tierHeight = 2.5;
        const standWidth = 70;

        for (let i = 0; i < tiers; i++) {
            const z = this.goalZ - this.goalDepth - 4 - (i * tierDepth);
            const y = (i * tierHeight) + tierHeight / 2;
            const geo = new THREE.BoxGeometry(standWidth, tierHeight, tierDepth);
            
            // Alternating colored seating rows (deep navy blue, stadium red, silver)
            const standMat = new THREE.MeshStandardMaterial({
                color: i % 2 === 0 ? 0x1a237e : 0x283593,
                roughness: 0.8
            });
            const tierMesh = new THREE.Mesh(geo, standMat);
            tierMesh.position.set(0, y, z);
            tierMesh.receiveShadow = true;
            standGroup.add(tierMesh);

            // Add animated/colorful crowd clusters
            const crowdGeo = new THREE.BoxGeometry(standWidth - 2, 0.9, tierDepth * 0.7);
            const crowdCanvas = document.createElement('canvas');
            crowdCanvas.width = 256;
            crowdCanvas.height = 32;
            const ctx = crowdCanvas.getContext('2d');
            
            const palette = ['#e53935', '#fdd835', '#ffffff', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa'];
            for (let cx = 0; cx < crowdCanvas.width; cx += 4) {
                for (let cy = 0; cy < crowdCanvas.height; cy += 8) {
                    ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)];
                    ctx.fillRect(cx, cy, 3, 6);
                }
            }
            const crowdTex = new THREE.CanvasTexture(crowdCanvas);
            crowdTex.wrapS = THREE.RepeatWrapping;
            crowdTex.repeat.set(6, 1);

            const crowdMat = new THREE.MeshStandardMaterial({
                map: crowdTex,
                roughness: 0.9
            });
            const crowdMesh = new THREE.Mesh(crowdGeo, crowdMat);
            crowdMesh.position.set(0, y + (tierHeight / 2) + 0.45, z);
            standGroup.add(crowdMesh);
        }

        // Side stadium walls
        const wallMat = new THREE.MeshStandardMaterial({ color: 0x111625, roughness: 0.7 });
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(2, 12, 60), wallMat);
        leftWall.position.set(-32, 6, -5);
        standGroup.add(leftWall);

        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(2, 12, 60), wallMat);
        rightWall.position.set(32, 6, -5);
        standGroup.add(rightWall);

        this.scene.add(standGroup);
    }

    initAdvertisingBoards() {
        const createLedTexture = (text, bgColor, textColor) => {
            const canvas = document.createElement('canvas');
            canvas.width = 512;
            canvas.height = 64;
            const ctx = canvas.getContext('2d');

            ctx.fillStyle = bgColor;
            ctx.fillRect(0, 0, 512, 64);

            // LED border glow
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 4;
            ctx.strokeRect(4, 4, 504, 56);

            ctx.font = 'bold 28px sans-serif';
            ctx.fillStyle = textColor;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(text, 256, 34);

            const texture = new THREE.CanvasTexture(canvas);
            return texture;
        };

        const boardGeo = new THREE.BoxGeometry(8, 1.1, 0.3);

        const ads = [
            { text: '⚽ COPA DOS CAMPEÕES', bg: '#0d47a1', color: '#ffd54f' },
            { text: '🔥 GOLAÇO 3D ARENA', bg: '#b71c1c', color: '#ffffff' },
            { text: '⚡ NIKE FOOTBALL', bg: '#212121', color: '#00e676' },
            { text: '🏆 RESPECT & FAIR PLAY', bg: '#1b5e20', color: '#ffffff' }
        ];

        const gz = this.goalZ - 3;
        const leftPositions = [-18, -10];
        const rightPositions = [10, 18];

        leftPositions.forEach((x, i) => {
            const ad = ads[i % ads.length];
            const mat = new THREE.MeshStandardMaterial({
                map: createLedTexture(ad.text, ad.bg, ad.color),
                emissive: 0x222222,
                roughness: 0.4
            });
            const board = new THREE.Mesh(boardGeo, mat);
            board.position.set(x, 0.55, gz);
            this.scene.add(board);
        });

        rightPositions.forEach((x, i) => {
            const ad = ads[(i + 2) % ads.length];
            const mat = new THREE.MeshStandardMaterial({
                map: createLedTexture(ad.text, ad.bg, ad.color),
                emissive: 0x222222,
                roughness: 0.4
            });
            const board = new THREE.Mesh(boardGeo, mat);
            board.position.set(x, 0.55, gz);
            this.scene.add(board);
        });
    }

    initLights() {
        // Ambient Night Stadium illumination
        const ambient = new THREE.AmbientLight(0x2a3b5c, 0.9);
        this.scene.add(ambient);

        // Directional moonlight / sky fill
        const dirLight = new THREE.DirectionalLight(0xb0c4de, 0.6);
        dirLight.position.set(0, 40, 20);
        this.scene.add(dirLight);

        // 4 Stadium Floodlight Towers casting dramatic shadows
        const towerPositions = [
            { x: -25, y: 24, z: -8 },
            { x: 25, y: 24, z: -8 },
            { x: -25, y: 24, z: 18 },
            { x: 25, y: 24, z: 18 }
        ];

        towerPositions.forEach((pos, idx) => {
            // Physical light source
            const spot = new THREE.SpotLight(0xfff5e6, idx < 2 ? 1.6 : 1.2);
            spot.position.set(pos.x, pos.y, pos.z);
            spot.target.position.set(0, 1.2, this.goalZ + 4);
            spot.angle = Math.PI / 4;
            spot.penumbra = 0.5;
            spot.decay = 1.2;
            spot.distance = 70;

            if (idx === 0 || idx === 1) {
                spot.castShadow = true;
                spot.shadow.mapSize.width = 1024;
                spot.shadow.mapSize.height = 1024;
                spot.shadow.camera.near = 10;
                spot.shadow.camera.far = 60;
                spot.shadow.bias = -0.001;
            }

            this.scene.add(spot);
            this.scene.add(spot.target);

            // Visible Floodlight Tower Rig
            this.createFloodlightTower(pos.x, pos.y, pos.z);
        });
    }

    createFloodlightTower(x, y, z) {
        const towerGroup = new THREE.Group();
        const metalMat = new THREE.MeshStandardMaterial({ color: 0x37474f, metalness: 0.8, roughness: 0.3 });

        // Pillar
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, y, 12), metalMat);
        pillar.position.set(x, y / 2, z);
        towerGroup.add(pillar);

        // Light Bank Frame
        const frame = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.8, 0.5), metalMat);
        frame.position.set(x, y, z);
        frame.lookAt(0, 2, this.goalZ + 5);
        towerGroup.add(frame);

        // Glowing bulbs
        const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff9c4 });
        for (let bx = -1.2; bx <= 1.2; bx += 0.8) {
            for (let by = -0.5; by <= 0.5; by += 0.5) {
                const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), bulbMat);
                bulb.position.set(bx, by, 0.28);
                frame.add(bulb);
            }
        }

        this.scene.add(towerGroup);
    }

    // Trigger subtle net ripple animation when a goal is scored
    triggerNetRattle() {
        if (!this.netObjects) return;
        const startTime = performance.now();
        const duration = 1200;

        const originalPositions = this.netObjects.map(net => net.position.clone());

        const animateNet = (time) => {
            const elapsed = time - startTime;
            if (elapsed < duration) {
                const progress = elapsed / duration;
                const dampening = 1 - progress;
                const offset = Math.sin(progress * Math.PI * 14) * 0.12 * dampening;

                this.netObjects[0].position.z = originalPositions[0].z - Math.abs(offset); // Back net pushes back
                this.netObjects[1].position.y = originalPositions[1].y + offset * 0.5;

                requestAnimationFrame(animateNet);
            } else {
                this.netObjects.forEach((net, i) => {
                    net.position.copy(originalPositions[i]);
                });
            }
        };

        requestAnimationFrame(animateNet);
    }
}

window.Stadium = Stadium;
