// Full Soccer Match Engine (Partida Normal) with Realistic Physics, Ball-Player Dribble & Controls
class MatchEngine {
    constructor(scene, camera, ball) {
        this.scene = scene;
        this.camera = camera;
        this.ball = ball;
        this.isActive = false;

        // Match Entities
        this.pitchGroup = new THREE.Group();
        this.homePlayers = []; // Brasil (Player team)
        this.awayPlayers = []; // Mexico (Opponent team)
        this.activePlayer = null; // Currently controlled Brasil player
        this.ballOwner = null; // Player possessing the ball

        // Match Scores & Timer
        this.homeScore = 0;
        this.awayScore = 0;
        this.half = 1;
        this.matchMinutes = 34; // starting as in reference screenshot
        this.clockTimer = 0;
        this.isPaused = false;

        // Gameplay timers
        this.kickoffTimer = 0;
        this.tackleCooldown = 0;
        this.possessionTimer = 0;

        // Input state
        this.input = {
            dx: 0,
            dz: 0,
            isSprinting: false
        };

        // Radar Canvas
        this.radarCanvas = document.getElementById('radar-canvas');
        this.radarCtx = this.radarCanvas ? this.radarCanvas.getContext('2d') : null;

        // Camera tracking settings: elevated diagonal broadcast view as in screenshot
        this.camOffset = new THREE.Vector3(0, 16.5, 18.5);
        this.camTarget = new THREE.Vector3(0, 0, 0);

        this.initPitch();
        this.initTeams();
        this.setupKeyboardControls();
        this.setupMouseAndTouchSwitching();
    }

    initPitch() {
        // Full pitch dimensions: Length 86m (x: -43 to 43), Width 56m (z: -28 to 28)
        const pitchLength = 86;
        const pitchWidth = 56;

        // Procedural Full Field Grass Texture with horizontal striped bands
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 1024;
        const ctx = canvas.getContext('2d');

        // Mower stripes along pitch length
        const stripes = 18;
        const sw = canvas.width / stripes;
        for (let i = 0; i < stripes; i++) {
            ctx.fillStyle = (i % 2 === 0) ? '#1b5e20' : '#2e7d32';
            ctx.fillRect(i * sw, 0, sw, canvas.height);
        }

        // White Lines
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 6;
        ctx.shadowColor = 'rgba(255,255,255,0.3)';
        ctx.shadowBlur = 4;

        // Outer Boundary
        const m = 35;
        ctx.strokeRect(m, m, canvas.width - m * 2, canvas.height - m * 2);

        // Halfway Line
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, m);
        ctx.lineTo(canvas.width / 2, canvas.height - m);
        ctx.stroke();

        // Center Circle
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, 90, 0, Math.PI * 2);
        ctx.stroke();

        // Center Spot
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, 6, 0, Math.PI * 2);
        ctx.fill();

        // Left Penalty Box
        const pBoxW = 160;
        const pBoxH = 340;
        ctx.strokeRect(m, (canvas.height - pBoxH) / 2, pBoxW, pBoxH);

        // Left 6-yard Box
        const sBoxW = 60;
        const sBoxH = 160;
        ctx.strokeRect(m, (canvas.height - sBoxH) / 2, sBoxW, sBoxH);

        // Right Penalty Box
        ctx.strokeRect(canvas.width - m - pBoxW, (canvas.height - pBoxH) / 2, pBoxW, pBoxH);

        // Right 6-yard Box
        ctx.strokeRect(canvas.width - m - sBoxW, (canvas.height - sBoxH) / 2, sBoxW, sBoxH);

        const pitchTexture = new THREE.CanvasTexture(canvas);
        const pitchGeo = new THREE.PlaneGeometry(pitchLength, pitchWidth, 2, 2);
        const pitchMat = new THREE.MeshStandardMaterial({
            map: pitchTexture,
            roughness: 0.85,
            metalness: 0.05
        });

        const pitchMesh = new THREE.Mesh(pitchGeo, pitchMat);
        pitchMesh.rotation.x = -Math.PI / 2;
        pitchMesh.receiveShadow = true;
        this.pitchGroup.add(pitchMesh);

        // Astroturf surrounding border
        const borderGeo = new THREE.PlaneGeometry(pitchLength + 32, pitchWidth + 28);
        const borderMat = new THREE.MeshStandardMaterial({ color: 0x113318, roughness: 0.95 });
        const border = new THREE.Mesh(borderGeo, borderMat);
        border.rotation.x = -Math.PI / 2;
        border.position.y = -0.02;
        border.receiveShadow = true;
        this.pitchGroup.add(border);

        // Left Goal (Home side defender goal, away team attacks it)
        this.leftGoal = this.buildGoal(-pitchLength / 2, 0, Math.PI / 2);
        this.pitchGroup.add(this.leftGoal);

        // Right Goal (Away side defender goal, home team attacks it)
        this.rightGoal = this.buildGoal(pitchLength / 2, 0, -Math.PI / 2);
        this.pitchGroup.add(this.rightGoal);

        // Match Stadium Environment (grandstands, perimeter boards, crowd, floodlights)
        this.createMatchStadiumEnvironment(pitchLength, pitchWidth);

        this.pitchGroup.visible = false;
        this.scene.add(this.pitchGroup);
    }

    createMatchStadiumEnvironment(pitchLength, pitchWidth) {
        // 1. Perimeter Advertising LED Boards
        const bannerCanvas = document.createElement('canvas');
        bannerCanvas.width = 1024;
        bannerCanvas.height = 128;
        const bCtx = bannerCanvas.getContext('2d');
        bCtx.fillStyle = '#0a0e17';
        bCtx.fillRect(0, 0, bannerCanvas.width, bannerCanvas.height);
        bCtx.font = 'bold 38px "Outfit", sans-serif';
        bCtx.fillStyle = '#00f59b';
        bCtx.fillText('⚽ JOGO NORMAL 3D', 30, 75);
        bCtx.fillStyle = '#facc15';
        bCtx.fillText('★ AYSLAN ARENA ★', 430, 75);
        bCtx.fillStyle = '#38bdf8';
        bCtx.fillText('BRASIL vs MÉXICO', 800, 75);

        const bannerTex = new THREE.CanvasTexture(bannerCanvas);
        bannerTex.wrapS = THREE.RepeatWrapping;
        bannerTex.repeat.set(4, 1);
        const boardMat = new THREE.MeshStandardMaterial({
            map: bannerTex,
            emissive: 0x112233,
            emissiveMap: bannerTex,
            roughness: 0.3
        });

        // Sideline Boards (North: z = -28.6, South: z = 28.6)
        const sideBoardGeo = new THREE.BoxGeometry(pitchLength + 4, 1.2, 0.3);
        const northBoard = new THREE.Mesh(sideBoardGeo, boardMat);
        northBoard.position.set(0, 0.6, -28.6);
        this.pitchGroup.add(northBoard);

        const southBoard = new THREE.Mesh(sideBoardGeo, boardMat);
        southBoard.position.set(0, 0.6, 28.6);
        this.pitchGroup.add(southBoard);

        // Endline Boards
        const endBoardGeo = new THREE.BoxGeometry(22, 1.2, 0.3);
        const endBoards = [
            { x: -43.8, z: -17, rotY: Math.PI / 2 },
            { x: -43.8, z: 17, rotY: Math.PI / 2 },
            { x: 43.8, z: -17, rotY: -Math.PI / 2 },
            { x: 43.8, z: 17, rotY: -Math.PI / 2 }
        ];
        endBoards.forEach(b => {
            const mesh = new THREE.Mesh(endBoardGeo, boardMat);
            mesh.position.set(b.x, 0.6, b.z);
            mesh.rotation.y = b.rotY;
            this.pitchGroup.add(mesh);
        });

        // 2. Grandstands with Crowd Texture
        const crowdCanvas = document.createElement('canvas');
        crowdCanvas.width = 512;
        crowdCanvas.height = 256;
        const cCtx = crowdCanvas.getContext('2d');
        cCtx.fillStyle = '#0f172a';
        cCtx.fillRect(0, 0, crowdCanvas.width, crowdCanvas.height);
        const fanColors = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#ffffff', '#fbbf24', '#0284c7'];
        for (let r = 0; r < 16; r++) {
            cCtx.fillStyle = (r % 2 === 0) ? '#1e293b' : '#0f172a';
            cCtx.fillRect(0, r * 16, crowdCanvas.width, 16);
            for (let c = 0; c < 32; c++) {
                if (Math.random() > 0.15) {
                    cCtx.fillStyle = fanColors[Math.floor(Math.random() * fanColors.length)];
                    cCtx.beginPath();
                    cCtx.arc(c * 16 + 8, r * 16 + 10, 5, 0, Math.PI * 2);
                    cCtx.fill();
                }
            }
        }
        const crowdTex = new THREE.CanvasTexture(crowdCanvas);
        crowdTex.wrapS = THREE.RepeatWrapping;
        crowdTex.wrapT = THREE.RepeatWrapping;
        crowdTex.repeat.set(6, 2);
        const standMat = new THREE.MeshStandardMaterial({ map: crowdTex, roughness: 0.9 });

        // North Stand
        const northStandGeo = new THREE.PlaneGeometry(pitchLength + 16, 18);
        const northStand = new THREE.Mesh(northStandGeo, standMat);
        northStand.position.set(0, 8, -38);
        northStand.rotation.x = Math.PI / 4;
        this.pitchGroup.add(northStand);

        // South Stand
        const southStand = new THREE.Mesh(northStandGeo, standMat);
        southStand.position.set(0, 8, 38);
        southStand.rotation.x = -Math.PI / 4;
        southStand.rotation.y = Math.PI;
        this.pitchGroup.add(southStand);

        // West Stand (behind Left Goal)
        const endStandGeo = new THREE.PlaneGeometry(pitchWidth + 14, 18);
        const westStand = new THREE.Mesh(endStandGeo, standMat);
        westStand.position.set(-54, 8, 0);
        westStand.rotation.y = Math.PI / 2;
        westStand.rotation.x = -Math.PI / 4;
        this.pitchGroup.add(westStand);

        // East Stand (behind Right Goal)
        const eastStand = new THREE.Mesh(endStandGeo, standMat);
        eastStand.position.set(54, 8, 0);
        eastStand.rotation.y = -Math.PI / 2;
        eastStand.rotation.x = -Math.PI / 4;
        this.pitchGroup.add(eastStand);

        // 3. 4 Corner Floodlights
        const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.3 });
        const poleGeo = new THREE.CylinderGeometry(0.35, 0.5, 18, 12);
        const lampGeo = new THREE.BoxGeometry(4.2, 2.4, 0.8);
        const lampMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

        const corners = [
            { x: -46, z: -30, rotY: Math.PI / 4 },
            { x: 46, z: -30, rotY: -Math.PI / 4 },
            { x: -46, z: 30, rotY: 3 * Math.PI / 4 },
            { x: 46, z: 30, rotY: -3 * Math.PI / 4 }
        ];

        corners.forEach(c => {
            const pole = new THREE.Mesh(poleGeo, poleMat);
            pole.position.set(c.x, 9, c.z);
            this.pitchGroup.add(pole);

            const lamp = new THREE.Mesh(lampGeo, lampMat);
            lamp.position.set(c.x, 18, c.z);
            lamp.rotation.y = c.rotY;
            lamp.rotation.x = 0.4;
            this.pitchGroup.add(lamp);
        });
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

    buildSideNet(x, h, dTop, dBot, netMat) {
        const geo = new THREE.BufferGeometry();
        // 4 vertices of the quadrilateral side
        const vertices = new Float32Array([
            x, 0, 0,
            x, h, 0,
            x, h, -dTop,

            x, 0, 0,
            x, h, -dTop,
            x, 0, -dBot
        ]);

        const uvs = new Float32Array([
            0, 0,
            0, 2.5,
            1.5, 2.5,

            0, 0,
            1.5, 2.5,
            3.5, 0
        ]);

        geo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
        geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        geo.computeVertexNormals();

        const mesh = new THREE.Mesh(geo, netMat);
        mesh.castShadow = false;
        mesh.receiveShadow = true;
        return mesh;
    }

    buildRoofNet(w, dTop, h, netMat) {
        const geo = new THREE.PlaneGeometry(w, dTop, 8, 4);
        geo.rotateX(-Math.PI / 2);
        geo.translate(0, h, -dTop / 2);
        const mesh = new THREE.Mesh(geo, netMat);
        mesh.castShadow = false;
        mesh.receiveShadow = true;
        return mesh;
    }

    buildBackSlopeNet(w, h, dTop, dBot, netMat) {
        const dz = dBot - dTop; // 2.2 - 1.0 = 1.2
        const slopeLen = Math.sqrt(h * h + dz * dz);
        const angle = Math.atan2(dz, h);

        const geo = new THREE.PlaneGeometry(w, slopeLen, 12, 8);
        geo.rotateX(-angle);
        geo.translate(0, h / 2, -dTop - dz / 2);
        const mesh = new THREE.Mesh(geo, netMat);
        mesh.castShadow = false;
        mesh.receiveShadow = true;
        return mesh;
    }

    buildGoal(x, z, rotY) {
        const goalGroup = new THREE.Group();
        goalGroup.position.set(x, 0, z);
        goalGroup.rotation.y = rotY;

        const postMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.15,
            metalness: 0.25
        });

        const frameSupportMat = new THREE.MeshStandardMaterial({
            color: 0x94a3b8,
            roughness: 0.35,
            metalness: 0.4
        });

        const w = 7.32;
        const h = 2.44;
        const dTop = 1.0;
        const dBot = 2.2;
        const postR = 0.08;
        const frameR = 0.045;

        // 1. Posts & Crossbar (Front frame)
        // Left Post
        const lpGeo = new THREE.CylinderGeometry(postR, postR, h, 24);
        const lp = new THREE.Mesh(lpGeo, postMat);
        lp.position.set(-w / 2, h / 2, 0);
        lp.castShadow = true;
        goalGroup.add(lp);

        // Right Post
        const rpGeo = new THREE.CylinderGeometry(postR, postR, h, 24);
        const rp = new THREE.Mesh(rpGeo, postMat);
        rp.position.set(w / 2, h / 2, 0);
        rp.castShadow = true;
        goalGroup.add(rp);

        // Crossbar
        const barGeo = new THREE.CylinderGeometry(postR, postR, w + postR * 2, 24);
        const bar = new THREE.Mesh(barGeo, postMat);
        bar.rotation.z = Math.PI / 2;
        bar.position.set(0, h, 0);
        bar.castShadow = true;
        goalGroup.add(bar);

        // Corner Joint Spheres
        const jointGeo = new THREE.SphereGeometry(postR * 1.05, 16, 16);
        const lj = new THREE.Mesh(jointGeo, postMat);
        lj.position.set(-w / 2, h, 0);
        goalGroup.add(lj);

        const rj = new THREE.Mesh(jointGeo, postMat);
        rj.position.set(w / 2, h, 0);
        goalGroup.add(rj);

        // 2. Rear metal support frame (stanchions)
        [-w / 2, w / 2].forEach(px => {
            // Top depth bar
            const topBarGeo = new THREE.CylinderGeometry(frameR, frameR, dTop, 16);
            const topBar = new THREE.Mesh(topBarGeo, frameSupportMat);
            topBar.rotation.x = Math.PI / 2;
            topBar.position.set(px, h, -dTop / 2);
            goalGroup.add(topBar);

            // Diagonal support bar down to base
            const dz = dBot - dTop;
            const diagLen = Math.sqrt(h * h + dz * dz);
            const diagGeo = new THREE.CylinderGeometry(frameR, frameR, diagLen, 16);
            const diagBar = new THREE.Mesh(diagGeo, frameSupportMat);
            diagBar.rotation.x = -Math.atan2(dz, h);
            diagBar.position.set(px, h / 2, -dTop - dz / 2);
            goalGroup.add(diagBar);

            // Ground side bar
            const groundSideGeo = new THREE.CylinderGeometry(frameR, frameR, dBot, 16);
            const groundSide = new THREE.Mesh(groundSideGeo, frameSupportMat);
            groundSide.rotation.x = Math.PI / 2;
            groundSide.position.set(px, 0.04, -dBot / 2);
            goalGroup.add(groundSide);
        });

        // Top rear crossbar
        const rearTopBarGeo = new THREE.CylinderGeometry(frameR, frameR, w, 16);
        const rearTopBar = new THREE.Mesh(rearTopBarGeo, frameSupportMat);
        rearTopBar.rotation.z = Math.PI / 2;
        rearTopBar.position.set(0, h, -dTop);
        goalGroup.add(rearTopBar);

        // Bottom ground rear bar
        const rearGroundBarGeo = new THREE.CylinderGeometry(frameR, frameR, w, 16);
        const rearGroundBar = new THREE.Mesh(rearGroundBarGeo, frameSupportMat);
        rearGroundBar.rotation.z = Math.PI / 2;
        rearGroundBar.position.set(0, 0.04, -dBot);
        goalGroup.add(rearGroundBar);

        // 3. Real Woven Soccer Net Panels (NO FRONT FACE - open mouth for goals)
        if (!this.netTexture) {
            this.netTexture = this.createNetTexture();
        }

        const netMat = new THREE.MeshStandardMaterial({
            map: this.netTexture,
            transparent: true,
            opacity: 0.94,
            alphaTest: 0.12,
            side: THREE.DoubleSide,
            roughness: 0.65,
            metalness: 0.05
        });

        // Roof Net
        const roofNet = this.buildRoofNet(w, dTop, h, netMat);
        goalGroup.add(roofNet);

        // Back Slanted Net
        const backNet = this.buildBackSlopeNet(w, h, dTop, dBot, netMat);
        goalGroup.add(backNet);

        // Left Side Net
        const leftSideNet = this.buildSideNet(-w / 2, h, dTop, dBot, netMat);
        goalGroup.add(leftSideNet);

        // Right Side Net
        const rightSideNet = this.buildSideNet(w / 2, h, dTop, dBot, netMat);
        goalGroup.add(rightSideNet);

        return goalGroup;
    }

    initTeams() {
        // Brasil Team (Home) - User starts controlling Cesars Monte (#10)
        const homeRoster = [
            { name: 'Alisson', num: 1, role: 'keeper', pos: new THREE.Vector3(-40, 0, 0), isGk: true },
            { name: 'Marquinhos', num: 4, role: 'defender', pos: new THREE.Vector3(-24, 0, -8) },
            { name: 'Casemiro', num: 5, role: 'midfielder', pos: new THREE.Vector3(-16, 0, 8) },
            { name: 'Rodrygo', num: 11, role: 'striker', pos: new THREE.Vector3(-8, 0, -10) },
            { name: 'Cesars Monte', num: 10, role: 'striker', pos: new THREE.Vector3(-0.9, 0, 0) }
        ];

        homeRoster.forEach(data => {
            const player = new Player(this.pitchGroup, {
                name: data.name,
                team: 'home',
                number: data.num,
                role: data.role,
                position: data.pos,
                facingAngle: -Math.PI / 2, // Facing opponent goal (+X)
                isGoalkeeper: data.isGk
            });
            this.homePlayers.push(player);
        });

        // Opponent Team (Mexico / Away - completely separated outside center circle)
        const awayRoster = [
            { name: 'G. Ochoa', num: 13, role: 'keeper', pos: new THREE.Vector3(40, 0, 0), isGk: true },
            { name: 'E. Alvarez', num: 4, role: 'defender', pos: new THREE.Vector3(26, 0, 8) },
            { name: 'Mateus Cunyas', num: 8, role: 'midfielder', pos: new THREE.Vector3(18, 0, -8) },
            { name: 'Antonios Rodrigue', num: 7, role: 'striker', pos: new THREE.Vector3(14, 0, 9) },
            { name: 'R. Jimenez', num: 9, role: 'striker', pos: new THREE.Vector3(11, 0, -2) }
        ];

        awayRoster.forEach(data => {
            const player = new Player(this.pitchGroup, {
                name: data.name,
                team: 'away',
                number: data.num,
                role: data.role,
                position: data.pos,
                facingAngle: Math.PI / 2, // Facing home goal (-X)
                isGoalkeeper: data.isGk
            });
            this.awayPlayers.push(player);
        });

        // Set active player to Brasil striker
        this.selectPlayer(this.homePlayers[4]);
    }

    selectPlayer(player) {
        if (!player) return;
        if (this.activePlayer) {
            this.activePlayer.setSelected(false);
        }
        this.activePlayer = player;
        this.activePlayer.setSelected(true);
        this.showSwitchToast(player);
    }

    showSwitchToast(player) {
        const toast = document.getElementById('player-switch-toast');
        if (!toast) return;

        const roleTranslations = {
            'keeper': 'Goleiro',
            'defender': 'Zagueiro',
            'midfielder': 'Volante',
            'striker': 'Atacante'
        };
        const roleIcons = {
            'keeper': '🧤',
            'defender': '🛡️',
            'midfielder': '⚙️',
            'striker': '⚡'
        };

        const roleText = roleTranslations[player.role] || player.role;
        const icon = roleIcons[player.role] || '⚽';

        toast.innerHTML = `<span>${icon}</span> <span class="toast-num">#${player.number}</span> <span>${player.name.toUpperCase()}</span> <span class="toast-role">${roleText}</span>`;
        toast.classList.remove('hidden');

        if (this.toastTimeout) clearTimeout(this.toastTimeout);
        this.toastTimeout = setTimeout(() => {
            toast.classList.add('hidden');
        }, 1800);
    }

    setBallOwner(player) {
        if (this.ballOwner && this.ballOwner !== player) {
            this.ballOwner.hasBall = false;
        }
        this.ballOwner = player;
        this.possessionTimer = 0;
        if (player) {
            player.hasBall = true;
            this.ball.velocity.set(0, 0, 0);
            this.ball.isMoving = false;
        }
    }

    switchActivePlayer(targetPlayer = null) {
        if (targetPlayer) {
            this.selectPlayer(targetPlayer);
            return;
        }

        const outfieldPlayers = this.homePlayers.filter(p => !p.isGoalkeeper);
        if (outfieldPlayers.length === 0) return;

        // If another outfield player is closer to the ball, switch to that player
        let closestOther = null;
        let minDist = Infinity;

        outfieldPlayers.forEach(p => {
            if (p === this.activePlayer) return;
            const dist = p.position.distanceTo(this.ball.position);
            if (dist < minDist) {
                minDist = dist;
                closestOther = p;
            }
        });

        // If currently active player is already nearest, cycle through outfield roster in order
        if (!closestOther || minDist > 22) {
            const curIdx = outfieldPlayers.indexOf(this.activePlayer);
            const nextIdx = (curIdx + 1) % outfieldPlayers.length;
            closestOther = outfieldPlayers[nextIdx];
        }

        if (closestOther) {
            this.selectPlayer(closestOther);
            if (window.soundFX) window.soundFX.playKick(0.25);
        }
    }

    setupKeyboardControls() {
        const keys = {};

        window.addEventListener('keydown', (e) => {
            if (!this.isActive) return;
            const k = e.key.toLowerCase();
            keys[k] = true;
            this.handleKeyInput(keys);

            // Action keys
            if (e.key === ' ' || k === 'j') {
                this.actionShoot();
            } else if (k === 'k' || k === 'x' || k === 'f') {
                this.actionPass();
            } else if (k === 'q' || k === 'tab' || k === 'e') {
                e.preventDefault();
                this.switchActivePlayer();
            } else if (e.key === 'Shift' || k === 'c') {
                this.input.isSprinting = true;
            } else if (k === 'p' || e.key === 'Escape') {
                if (typeof toggleMatchPause === 'function') toggleMatchPause();
            } else if (e.key >= '1' && e.key <= '5') {
                // Direct hotkeys: 1=Alisson, 2=Marquinhos, 3=Casemiro, 4=Rodrygo, 5=Cesars Monte
                const idx = parseInt(e.key) - 1;
                if (this.homePlayers[idx]) {
                    this.selectPlayer(this.homePlayers[idx]);
                    if (window.soundFX) window.soundFX.playKick(0.25);
                }
            }
        });

        window.addEventListener('keyup', (e) => {
            if (!this.isActive) return;
            const k = e.key.toLowerCase();
            keys[k] = false;
            this.handleKeyInput(keys);

            if (e.key === 'Shift' || k === 'c') {
                this.input.isSprinting = false;
            }
        });
    }

    setupMouseAndTouchSwitching() {
        const raycaster = new THREE.Raycaster();
        const mouse = new THREE.Vector2();

        window.addEventListener('pointerdown', (e) => {
            if (!this.isActive || this.isPaused) return;

            // Ignore UI clicks on buttons or hud panels
            if (e.target.closest('button') || e.target.closest('.wasd-cluster') || e.target.closest('.actions-cluster') || e.target.closest('#gameover-modal')) {
                return;
            }

            // Clicked on Radar mini-map
            if (e.target.id === 'radar-canvas' || e.target.closest('.radar-container')) {
                this.handleRadarClick(e);
                return;
            }

            const width = window.innerWidth;
            const height = window.innerHeight;
            mouse.x = (e.clientX / width) * 2 - 1;
            mouse.y = -(e.clientY / height) * 2 + 1;

            raycaster.setFromCamera(mouse, this.camera);

            // 1. Raycast direct intersection with any Brasil player 3D mesh
            let chosenPlayer = null;
            let closestDist = Infinity;

            for (const p of this.homePlayers) {
                if (!p.mesh) continue;
                const hits = raycaster.intersectObject(p.mesh, true);
                if (hits.length > 0 && hits[0].distance < closestDist) {
                    closestDist = hits[0].distance;
                    chosenPlayer = p;
                }
            }

            // 2. Clicked on ground plane near a player (radius 5.5m)
            if (!chosenPlayer) {
                const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
                const groundPt = new THREE.Vector3();
                if (raycaster.ray.intersectPlane(plane, groundPt)) {
                    let minGroundDist = 5.5;
                    for (const p of this.homePlayers) {
                        const d = p.position.distanceTo(groundPt);
                        if (d < minGroundDist) {
                            minGroundDist = d;
                            chosenPlayer = p;
                        }
                    }
                }
            }

            if (chosenPlayer) {
                this.selectPlayer(chosenPlayer);
                if (window.soundFX) window.soundFX.playKick(0.25);
            }
        });
    }

    handleRadarClick(e) {
        if (!this.radarCanvas) return;
        const rect = this.radarCanvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;

        const mX = 8;
        const mY = 5;
        const pW = this.radarCanvas.width - mX * 2;
        const pH = this.radarCanvas.height - mY * 2;

        const wx = ((clickX - mX) / pW) * 86 - 43;
        const wz = ((clickY - mY) / pH) * 56 - 28;

        let bestPlayer = null;
        let minDist = Infinity;

        this.homePlayers.forEach(p => {
            const d = Math.hypot(p.position.x - wx, p.position.z - wz);
            if (d < minDist) {
                minDist = d;
                bestPlayer = p;
            }
        });

        if (bestPlayer) {
            this.selectPlayer(bestPlayer);
            if (window.soundFX) window.soundFX.playKick(0.25);
        }
    }

    handleKeyInput(keys) {
        let dx = 0;
        let dz = 0;

        if (keys['w'] || keys['arrowup']) dz -= 1;
        if (keys['s'] || keys['arrowdown']) dz += 1;
        if (keys['a'] || keys['arrowleft']) dx -= 1;
        if (keys['d'] || keys['arrowright']) dx += 1;

        this.input.dx = dx;
        this.input.dz = dz;
    }

    // Virtual On-Screen Buttons Handlers
    setVirtualDirection(dx, dz) {
        this.input.dx = dx;
        this.input.dz = dz;
    }

    setVirtualSprint(sprint) {
        this.input.isSprinting = sprint;
    }

    // --- Action: SHOOT ---
    actionShoot() {
        if (!this.isActive || !this.activePlayer) return;

        // If active player has ball: execute powerful shot
        if (this.ballOwner === this.activePlayer) {
            const kicker = this.activePlayer;

            // Trigger athletic in-place kick animation
            kicker.matchKick(() => {
                this.setBallOwner(null);

                // Aim towards opponent goal (+X = 43)
                // Determine vertical and corner aiming based on user input
                let targetZ = (Math.random() - 0.5) * 4.8;
                if (this.input.dz < -0.2) targetZ = -2.8; // aiming top corner
                else if (this.input.dz > 0.2) targetZ = 2.8; // aiming bottom corner

                const targetX = 43.5;
                const dir = new THREE.Vector3(targetX - this.ball.position.x, 0, targetZ - this.ball.position.z).normalize();

                const shotPower = this.input.isSprinting ? (29 + Math.random() * 5) : (25 + Math.random() * 4);
                const lift = 3.6 + Math.random() * 3.2;

                this.ball.velocity.set(dir.x * shotPower, lift, dir.z * shotPower);
                this.ball.isMoving = true;
                this.tackleCooldown = 1.0;

                if (window.soundFX) window.soundFX.playKick(1.0);
            });
        } else {
            // Defending: tackle/steal ball if near opponent or loose ball
            const distToBall = this.activePlayer.position.distanceTo(this.ball.position);
            if (distToBall < 3.2) {
                this.setBallOwner(this.activePlayer);
                this.tackleCooldown = 1.5;
                if (window.soundFX) window.soundFX.playKick(0.6);
            }
        }
    }

    // --- Action: PASS / TOQUE DE BOLA ---
    actionPass() {
        if (!this.isActive || !this.activePlayer) return;

        // If user does not own the ball:
        // If ball is within 3.0m, buffer a one-touch pass ("Tocar de Primeira")
        if (this.ballOwner !== this.activePlayer) {
            const d = this.activePlayer.position.distanceTo(this.ball.position);
            if (d < 3.2) {
                this.oneTouchPassBuffered = true;
                this.oneTouchPassTimer = 0.55;
            } else {
                // Otherwise pressing PASS switches to the best positioned teammate
                this.switchActivePlayer();
            }
            return;
        }

        // Determine user's aiming direction (WASD / D-Pad if held, or player facing direction)
        let aimDir;
        if (Math.hypot(this.input.dx, this.input.dz) > 0.15) {
            aimDir = new THREE.Vector3(this.input.dx, 0, this.input.dz).normalize();
        } else {
            aimDir = new THREE.Vector3(-Math.sin(this.activePlayer.facingAngle), 0, -Math.cos(this.activePlayer.facingAngle));
        }

        // Find best teammate based on directional aim, distance and passing lane
        let bestTeammate = null;
        let bestScore = -Infinity;

        this.homePlayers.forEach(mate => {
            if (mate === this.activePlayer || mate.isGoalkeeper) return;
            const toMate = new THREE.Vector3().subVectors(mate.position, this.activePlayer.position);
            const dist = toMate.length();
            if (dist < 1.0) return;

            const toMateDir = toMate.clone().normalize();
            const alignment = aimDir.dot(toMateDir); // -1.0 to 1.0

            // Distance suitability (5m to 25m is optimal)
            let distScore = 0;
            if (dist < 3.5) distScore = -0.5;
            else if (dist > 30.0) distScore = -1.2;

            // Attack progression bonus (+X towards opponent goal)
            const forwardBonus = (mate.position.x > this.activePlayer.position.x) ? 0.45 : 0;

            const score = (alignment * 3.4) + forwardBonus + distScore - (dist * 0.025);

            if (score > bestScore) {
                bestScore = score;
                bestTeammate = mate;
            }
        });

        // Fallback: if no aligned teammate found, pick closest outfield teammate
        if (!bestTeammate) {
            let minDist = Infinity;
            this.homePlayers.forEach(mate => {
                if (mate === this.activePlayer || mate.isGoalkeeper) return;
                const dist = this.activePlayer.position.distanceTo(mate.position);
                if (dist < minDist) {
                    minDist = dist;
                    bestTeammate = mate;
                }
            });
        }

        if (bestTeammate) {
            const passer = this.activePlayer;
            const receiver = bestTeammate;

            // Smoothly rotate passer to face receiver before kick
            const passVec = new THREE.Vector3().subVectors(receiver.position, passer.position);
            const dist = passVec.length();
            const passDir = passVec.clone().normalize();
            passer.facingAngle = Math.atan2(-passDir.x, -passDir.z);
            if (passer.mesh) passer.mesh.rotation.y = passer.facingAngle;

            passer.matchKick(() => {
                this.setBallOwner(null);

                // Lead pass slightly ahead of receiver's movement for smooth reception
                const leadTime = Math.min(0.65, dist / 22.0);
                const targetPos = receiver.position.clone().addScaledVector(receiver.velocity, leadTime * 0.65);
                const dir = targetPos.sub(this.ball.position).normalize();

                // Realistic pass speed: 13.5 to 21 m/s with gentle ground roll
                const passSpeed = THREE.MathUtils.clamp(dist * 0.95 + 8.5, 13.5, 21.0);
                this.ball.velocity.set(dir.x * passSpeed, 0.2, dir.z * passSpeed);
                this.ball.isMoving = true;

                // Active pass tracking: receiver will meet and trap the ball cleanly
                this.activePass = {
                    receiver: receiver,
                    timer: 0
                };

                if (window.soundFX) window.soundFX.playKick(0.7);

                // Switch control to receiver so player can immediately control their run
                setTimeout(() => {
                    if (this.isActive && this.activePass && this.activePass.receiver === receiver) {
                        this.selectPlayer(receiver);
                    }
                }, 110);
            });
        }
    }

    // Start / Stop Match Mode
    startMatch() {
        this.isActive = true;
        this.pitchGroup.visible = true;

        // Position ball at center spot and give possession to Brasil striker
        this.resetKickoff('home');
        this.updateMatchHUD();
    }

    stopMatch() {
        this.isActive = false;
        this.pitchGroup.visible = false;
        if (this.ball && this.ball.shadowMesh) {
            this.ball.shadowMesh.visible = false;
        }
    }

    resetKickoff(kickingTeam = 'home') {
        this.ball.position.set(0, 0.22, 0);
        this.ball.velocity.set(0, 0, 0);
        this.ball.spin.set(0, 0, 0);
        this.ball.isMoving = false;
        this.ballOwner = null;

        // Reset players to their tactical base positions
        this.homePlayers.forEach(p => {
            p.position.copy(p.homePosition);
            p.mesh.position.copy(p.position);
            p.facingAngle = -Math.PI / 2;
            p.mesh.rotation.y = p.facingAngle;
            p.reset();
        });
        this.awayPlayers.forEach(p => {
            p.position.copy(p.homePosition);
            p.mesh.position.copy(p.position);
            p.facingAngle = Math.PI / 2;
            p.mesh.rotation.y = p.facingAngle;
            p.reset();
        });

        // Give ball to Brasil striker (Cesars Monte) at center spot
        const taker = this.homePlayers[4];
        this.selectPlayer(taker);
        this.setBallOwner(taker);
        taker.position.set(-0.9, 0, 0);
        taker.mesh.position.copy(taker.position);
        this.ball.position.set(0, 0.22, 0);

        // Immediate camera snap onto striker
        this.camTarget.set(-0.9, 0, 0);
        this.camera.position.set(-0.9, this.camOffset.y, this.camOffset.z);
        this.camera.lookAt(-0.9, 0.8, 0);

        // Synchronize ball mesh immediately
        this.syncBallVisuals(0.016);

        // Fair grace period at kickoff
        this.kickoffTimer = 1.5;
        this.tackleCooldown = 1.5;
    }

    update(deltaTime) {
        if (!this.isActive || this.isPaused) return;

        if (this.kickoffTimer > 0) this.kickoffTimer -= deltaTime;
        if (this.tackleCooldown > 0) this.tackleCooldown -= deltaTime;
        if (this.ballOwner) this.possessionTimer += deltaTime;
        if (this.oneTouchPassTimer > 0) {
            this.oneTouchPassTimer -= deltaTime;
            if (this.oneTouchPassTimer <= 0) this.oneTouchPassBuffered = false;
        }
        if (this.activePass) {
            this.activePass.timer += deltaTime;
            if (this.activePass.timer > 3.0) this.activePass = null;
        }

        // 1. Update match clock
        this.updateClock(deltaTime);

        // 2. Update players movement and AI
        this.updateActivePlayer(deltaTime);
        this.updateTeammatesAI(deltaTime);
        this.updateOpponentsAI(deltaTime);
        this.updateGoalkeepers(deltaTime);

        // 3. Prevent players from clipping / walking through each other
        this.resolvePlayerCollisions();

        // 4. Update and animate 3D character skeletons (legs, arms, running cycle)
        this.homePlayers.forEach(p => p.update(deltaTime));
        this.awayPlayers.forEach(p => p.update(deltaTime));

        // 5. Update ball physics (dribble, rolls, air flight, bounces, goal frames)
        this.updateBallPhysics(deltaTime);

        // 6. Synchronize 3D ball mesh and realistic rolling rotation
        this.syncBallVisuals(deltaTime);

        // 7. Check match goals
        this.checkMatchGoals();

        // 8. Update camera follow anchored to user
        this.updateCameraFollow(deltaTime);

        // 9. Update radar mini-map
        this.updateRadar();
    }

    updateClock(dt) {
        this.clockTimer += dt;
        if (this.clockTimer >= 1.0) { // 1 second real-time = 1 match minute
            this.clockTimer = 0;
            this.matchMinutes++;
            if (this.matchMinutes >= 90) {
                this.matchMinutes = 90;
            }
            this.updateMatchHUD();
        }
    }

    // Active User Player Movement & Ball Dribble
    updateActivePlayer(dt) {
        if (!this.activePlayer) return;

        this.activePlayer.move(this.input.dx, this.input.dz, this.input.isSprinting, dt);

        // If active player possesses the ball: guide ball smoothly in front of feet
        if (this.ballOwner === this.activePlayer) {
            const isMoving = (Math.abs(this.input.dx) > 0.05 || Math.abs(this.input.dz) > 0.05);
            const dribbleDist = isMoving ? (this.input.isSprinting ? 1.25 : 0.92) : 0.72;

            // Forward vector for character (-Z front points in direction of facingAngle)
            const forwardX = -Math.sin(this.activePlayer.facingAngle);
            const forwardZ = -Math.cos(this.activePlayer.facingAngle);
            const targetX = this.activePlayer.position.x + forwardX * dribbleDist;
            const targetZ = this.activePlayer.position.z + forwardZ * dribbleDist;

            // Fluid lerp to prevent jitter and give authentic feel
            this.ball.position.x = THREE.MathUtils.lerp(this.ball.position.x, targetX, dt * 18);
            this.ball.position.z = THREE.MathUtils.lerp(this.ball.position.z, targetZ, dt * 18);
            this.ball.position.y = 0.22;
            this.ball.velocity.copy(this.activePlayer.velocity);
            this.ball.isMoving = false;
        } else if (!this.ballOwner) {
            // Check ball pickup for active player
            const dist = this.activePlayer.position.distanceTo(this.ball.position);
            const isPassReceiver = (this.activePass && this.activePass.receiver === this.activePlayer);
            const pickupRadius = isPassReceiver ? 1.75 : 1.35;
            const maxPickupSpeed = isPassReceiver ? 28 : 19;

            if (dist < pickupRadius && this.ball.velocity.length() < maxPickupSpeed) {
                this.setBallOwner(this.activePlayer);
                this.activePass = null;
                this.tackleCooldown = 0.8;
                if (window.soundFX) window.soundFX.playKick(0.35);

                // If user buffered a one-touch pass while ball was approaching
                if (this.oneTouchPassBuffered && this.oneTouchPassTimer > 0) {
                    this.oneTouchPassBuffered = false;
                    this.oneTouchPassTimer = 0;
                    setTimeout(() => { if (this.isActive) this.actionPass(); }, 60);
                }
            }
        }
    }

    // Dynamic Autonomous Teammates AI: intelligent wing runs, passing support & loose ball recovery
    updateTeammatesAI(dt) {
        const ballPos = this.ball.position;
        const ballSpeed = this.ball.velocity.length();
        const mexicoHasBall = (this.ballOwner && this.ballOwner.team === 'away');
        const freeBall = !this.ballOwner;

        // Identify closest outfield teammate to a free ball
        let closestFreeMate = null;
        let closestDist = Infinity;
        if (freeBall) {
            this.homePlayers.forEach(p => {
                if (p === this.activePlayer || p.isGoalkeeper) return;
                const d = p.position.distanceTo(ballPos);
                if (d < closestDist) {
                    closestDist = d;
                    closestFreeMate = p;
                }
            });
        }

        this.homePlayers.forEach(p => {
            if (p === this.activePlayer || p.isGoalkeeper) return;

            p.aiTime = (p.aiTime || (p.number * 2.3)) + dt;

            // 1. Pass Receiver Support: Run towards the pass trajectory and trap cleanly
            if (this.activePass && this.activePass.receiver === p) {
                const toBallX = ballPos.x - p.position.x;
                const toBallZ = ballPos.z - p.position.z;
                const distToBall = Math.hypot(toBallX, toBallZ);
                p.move(toBallX * 0.8, toBallZ * 0.8, distToBall > 2.0, dt);

                if (distToBall < 1.75 && ballSpeed < 28) {
                    this.setBallOwner(p);
                    this.selectPlayer(p);
                    this.activePass = null;
                    if (window.soundFX) window.soundFX.playKick(0.35);
                }
                return;
            }

            // 2. Loose Ball Collection: Nearest teammate sprints to win possession
            if (freeBall && p === closestFreeMate && closestDist < 18) {
                const dx = ballPos.x - p.position.x;
                const dz = ballPos.z - p.position.z;
                const isSprint = closestDist > 2.5;
                p.move(dx * 0.75, dz * 0.75, isSprint, dt);

                // Collect ball if close enough
                if (closestDist < 1.35 && ballSpeed < 18) {
                    this.setBallOwner(p);
                    this.selectPlayer(p);
                    if (window.soundFX) window.soundFX.playKick(0.35);
                }
                return;
            }

            // Natural micro-movements (breathing & jockeying) so teammates are never frozen
            const breathX = Math.sin(p.aiTime * 1.8 + p.number) * 0.9;
            const breathZ = Math.cos(p.aiTime * 1.4 + p.number) * 1.2;

            let targetX = p.homePosition.x;
            let targetZ = p.homePosition.z;
            let sprintToPos = false;

            if (mexicoHasBall) {
                // Defensive Mode: Track opponent, hold shape, mark attackers
                if (p.role === 'defender') { // Marquinhos
                    targetX = Math.min(-18, ballPos.x - 3.5);
                    targetZ = THREE.MathUtils.clamp(ballPos.z * 0.65, -12, 12);
                    sprintToPos = (p.position.distanceTo(new THREE.Vector3(targetX, 0, targetZ)) > 6);
                } else if (p.role === 'midfielder') { // Casemiro
                    targetX = ballPos.x + 3.0;
                    targetZ = ballPos.z * 0.8;
                } else { // Strikers (Rodrygo, Cesars Monte)
                    targetX = p.homePosition.x + breathX * 1.5;
                    targetZ = p.homePosition.z + breathZ * 1.5;
                }
            } else {
                // Offensive Mode (Brasil has ball or building up)
                if (p.role === 'striker') {
                    // Striker / Winger: Makes attacking forward runs towards opponent goal (+X)
                    const pushX = Math.max(ballPos.x + 8.5, 6.0);
                    targetX = THREE.MathUtils.clamp(pushX, 4, 34) + breathX;

                    // Wing run or cut inside
                    if (p.number === 11) { // Rodrygo (Left Wing)
                        const wideZ = -14 + Math.sin(p.aiTime * 1.2) * 4.5;
                        targetZ = (ballPos.x > 20) ? -5.5 + breathZ : wideZ;
                    } else { // Center Forward
                        targetZ = THREE.MathUtils.clamp(ballPos.z * 0.5 + breathZ * 2.5, -10, 10);
                    }
                    sprintToPos = (targetX - p.position.x > 7);
                } else if (p.role === 'midfielder') { // Casemiro
                    // Midfield Triangle: Follows behind ball carrier to provide safe passing option
                    targetX = THREE.MathUtils.clamp(ballPos.x - 6.5, -22, 18) + breathX;
                    const sideOffset = (ballPos.z > 0) ? -7.0 : 7.0;
                    targetZ = THREE.MathUtils.clamp(ballPos.z + sideOffset + breathZ, -18, 18);
                } else if (p.role === 'defender') { // Marquinhos
                    // Sweeper / Stopper: Steps up with team to maintain compact line
                    targetX = THREE.MathUtils.clamp(ballPos.x - 18, -28, -6) + breathX;
                    targetZ = THREE.MathUtils.clamp(ballPos.z * 0.4 + breathZ, -14, 14);
                }
            }

            // Move smoothly towards tactical target
            const dx = targetX - p.position.x;
            const dz = targetZ - p.position.z;
            const distToTarget = Math.hypot(dx, dz);

            if (distToTarget > 0.45) {
                const moveSpeed = sprintToPos ? 0.65 : 0.45;
                p.move(dx * moveSpeed, dz * moveSpeed, sprintToPos, dt);
            } else {
                // Gentle stance shift to stay alive on pitch even when user is stationary
                p.move(breathX * 0.15, breathZ * 0.15, false, dt);
            }
        });
    }

    // Opponent AI: Mexico team chasing ball, attacking or passing
    updateOpponentsAI(dt) {
        if (this.kickoffTimer > 0) return;

        // If Mexico owns the ball: attack Home goal (-X)
        if (this.ballOwner && this.ballOwner.team === 'away') {
            const owner = this.ballOwner;

            // Dribble towards Home goal
            const dx = -42 - owner.position.x;
            const dz = (Math.sin(performance.now() * 0.002) * 8) - owner.position.z;
            owner.move(dx * 0.3, dz * 0.3, false, dt);

            // Dribble ball in front of feet
            const forwardX = -Math.sin(owner.facingAngle);
            const forwardZ = -Math.cos(owner.facingAngle);
            const targetX = owner.position.x + forwardX * 0.85;
            const targetZ = owner.position.z + forwardZ * 0.85;
            this.ball.position.x = THREE.MathUtils.lerp(this.ball.position.x, targetX, dt * 18);
            this.ball.position.z = THREE.MathUtils.lerp(this.ball.position.z, targetZ, dt * 18);
            this.ball.position.y = 0.22;
            this.ball.velocity.copy(owner.velocity);
            this.ball.isMoving = false;

            // Shoot if in shooting range (x < -21)
            if (owner.position.x < -21) {
                owner.matchKick(() => {
                    this.setBallOwner(null);
                    const dir = new THREE.Vector3(-43.5 - owner.position.x, 0, (Math.random() - 0.5) * 4.5 - owner.position.z).normalize();
                    this.ball.velocity.set(dir.x * 23, 3.5 + Math.random() * 2, dir.z * 23);
                    this.ball.isMoving = true;
                    if (window.soundFX) window.soundFX.playKick(0.9);
                });
            }
        } else {
            // Defending or pursuing loose ball
            this.awayPlayers.forEach(p => {
                if (p.isGoalkeeper) return;
                const distToBall = p.position.distanceTo(this.ball.position);

                // Collect free loose ball
                if (!this.ballOwner && distToBall < 1.3 && this.ball.velocity.length() < 16) {
                    this.setBallOwner(p);
                    this.tackleCooldown = 1.2;
                    if (window.soundFX) window.soundFX.playKick(0.3);
                    return;
                }

                if (distToBall < 12) {
                    const dx = this.ball.position.x - p.position.x;
                    const dz = this.ball.position.z - p.position.z;
                    p.move(dx * 0.42, dz * 0.42, false, dt);

                    // Tackling / Stealing: only if user held ball for > 1.2s and defender is in front
                    if (this.tackleCooldown <= 0 && this.possessionTimer > 1.2 && distToBall < 0.95 && Math.random() < 0.012) {
                        this.setBallOwner(p);
                        this.tackleCooldown = 1.6;
                        if (window.soundFX) window.soundFX.playKick(0.5);
                    }
                } else {
                    // Return towards home formation
                    const dx = p.homePosition.x - p.position.x;
                    const dz = p.homePosition.z - p.position.z;
                    p.move(dx * 0.25, dz * 0.25, false, dt);
                }
            });
        }
    }

    // Goalkeepers tracking ball across their lines
    updateGoalkeepers(dt) {
        // Home Goalkeeper (Alisson at x = -40)
        const homeGk = this.homePlayers[0];
        if (homeGk) {
            const targetZ = Math.max(-3.2, Math.min(3.2, this.ball.position.z * 0.65));
            homeGk.move(0, (targetZ - homeGk.position.z) * 0.85, false, dt);

            // Save / deflect ball
            if (this.ball.position.x < -38.5 && Math.abs(this.ball.position.z) < 3.8 && this.ball.isMoving) {
                if (window.soundFX) window.soundFX.playSave();
                this.ball.velocity.set(16, 4, (Math.random() - 0.5) * 8);
                this.setBallOwner(null);
            }
        }

        // Away Goalkeeper (Ochoa at x = 40)
        const awayGk = this.awayPlayers[0];
        if (awayGk) {
            const targetZ = Math.max(-3.2, Math.min(3.2, this.ball.position.z * 0.65));
            awayGk.move(0, (targetZ - awayGk.position.z) * 0.85, false, dt);

            if (this.ball.position.x > 38.5 && Math.abs(this.ball.position.z) < 3.8 && this.ball.isMoving) {
                if (window.soundFX) window.soundFX.playSave();
                this.ball.velocity.set(-16, 4, (Math.random() - 0.5) * 8);
                this.setBallOwner(null);
            }
        }
    }

    // Resolve soft collisions so players don't walk through each other
    resolvePlayerCollisions() {
        const allPlayers = [...this.homePlayers, ...this.awayPlayers];
        const minRadius = 1.15;

        for (let i = 0; i < allPlayers.length; i++) {
            for (let j = i + 1; j < allPlayers.length; j++) {
                const p1 = allPlayers[i];
                const p2 = allPlayers[j];
                const dx = p1.position.x - p2.position.x;
                const dz = p1.position.z - p2.position.z;
                const dist = Math.sqrt(dx * dx + dz * dz);

                if (dist < minRadius && dist > 0.01) {
                    const overlap = (minRadius - dist) * 0.5;
                    const nx = dx / dist;
                    const nz = dz / dist;

                    p1.position.x += nx * overlap;
                    p1.position.z += nz * overlap;
                    p2.position.x -= nx * overlap;
                    p2.position.z -= nz * overlap;

                    p1.mesh.position.set(p1.position.x, p1.mesh.position.y, p1.position.z);
                    p2.mesh.position.set(p2.position.x, p2.mesh.position.y, p2.position.z);
                }
            }
        }
    }

    // Ball Physics: In-flight trajectory, rolling drag, bounces and goal frame checks
    updateBallPhysics(dt) {
        if (this.ballOwner) return;

        if (this.ball.isMoving || this.ball.position.y > 0.23) {
            // Gravity
            this.ball.velocity.y -= 14.0 * dt;

            // Position integration
            this.ball.position.addScaledVector(this.ball.velocity, dt);

            // Ground interaction
            if (this.ball.position.y <= 0.22) {
                this.ball.position.y = 0.22;
                if (Math.abs(this.ball.velocity.y) > 1.2) {
                    this.ball.velocity.y = -this.ball.velocity.y * 0.45; // Elastic grass bounce
                    this.ball.velocity.x *= 0.88;
                    this.ball.velocity.z *= 0.88;
                } else {
                    this.ball.velocity.y = 0;
                    // Realistic rolling friction on grass
                    const drag = Math.pow(0.92, dt * 60);
                    this.ball.velocity.x *= drag;
                    this.ball.velocity.z *= drag;
                }
            }

            // Pitch boundary bouncing off perimeter boards
            if (Math.abs(this.ball.position.z) > 27.5) {
                this.ball.position.z = Math.sign(this.ball.position.z) * 27.5;
                this.ball.velocity.z = -this.ball.velocity.z * 0.6;
            }
            // Pitch boundary bouncing off perimeter boards (only outside goal mouth)
            if (Math.abs(this.ball.position.x) > 42.8 && Math.abs(this.ball.position.z) > 3.7) {
                this.ball.position.x = Math.sign(this.ball.position.x) * 42.8;
                this.ball.velocity.x = -this.ball.velocity.x * 0.6;
            }

            // Goal Net containment & soft rope deceleration
            // Left Goal (Home side): x in [-45.5, -42.8], |z| <= 3.66, y <= 2.44
            if (this.ball.position.x <= -42.8 && this.ball.position.x >= -45.5 && Math.abs(this.ball.position.z) <= 3.66 && this.ball.position.y <= 2.44) {
                this.ball.velocity.x *= Math.pow(0.55, dt * 60);
                this.ball.velocity.z *= Math.pow(0.55, dt * 60);
                if (this.ball.position.x < -44.8) {
                    this.ball.position.x = -44.8;
                    this.ball.velocity.x = Math.abs(this.ball.velocity.x) * 0.25;
                }
            }
            // Right Goal (Away side): x in [42.8, 45.5], |z| <= 3.66, y <= 2.44
            else if (this.ball.position.x >= 42.8 && this.ball.position.x <= 45.5 && Math.abs(this.ball.position.z) <= 3.66 && this.ball.position.y <= 2.44) {
                this.ball.velocity.x *= Math.pow(0.55, dt * 60);
                this.ball.velocity.z *= Math.pow(0.55, dt * 60);
                if (this.ball.position.x > 44.8) {
                    this.ball.position.x = 44.8;
                    this.ball.velocity.x = -Math.abs(this.ball.velocity.x) * 0.25;
                }
            }

            // Goal post collision detection (posts at x = ±43, z = ±3.66)
            this.checkGoalPostCollisions();

            if (this.ball.velocity.length() < 0.25) {
                this.ball.velocity.set(0, 0, 0);
                this.ball.isMoving = false;
            }
        }
    }

    checkGoalPostCollisions() {
        const postRadius = 0.2;
        const posts = [
            { x: -43, z: -3.66 }, { x: -43, z: 3.66 },
            { x: 43, z: -3.66 }, { x: 43, z: 3.66 }
        ];

        posts.forEach(post => {
            const dx = this.ball.position.x - post.x;
            const dz = this.ball.position.z - post.z;
            const dist = Math.sqrt(dx * dx + dz * dz);

            if (dist < postRadius + 0.22 && this.ball.position.y <= 2.5) {
                const nx = dx / dist;
                const nz = dz / dist;
                // Reflect velocity
                const dot = this.ball.velocity.x * nx + this.ball.velocity.z * nz;
                this.ball.velocity.x -= 2 * dot * nx;
                this.ball.velocity.z -= 2 * dot * nz;
                this.ball.velocity.multiplyScalar(0.75);

                if (window.soundFX) window.soundFX.playPost();
            }
        });
    }

    // Synchronize 3D Mesh and Authentic 3D Rolling Rotation
    syncBallVisuals(dt) {
        if (!this.ball || !this.ball.mesh) return;

        this.ball.mesh.visible = true;
        this.ball.mesh.position.copy(this.ball.position);

        // Realistic 3D rolling rotation based on speed and movement direction
        const speed = this.ballOwner ? this.ballOwner.speed : this.ball.velocity.length();
        if (speed > 0.15) {
            let moveDir;
            if (this.ballOwner) {
                moveDir = new THREE.Vector3(-Math.sin(this.ballOwner.facingAngle), 0, -Math.cos(this.ballOwner.facingAngle));
            } else {
                moveDir = this.ball.velocity.clone().normalize();
            }
            // Axis of rotation is perpendicular to motion on ground plane
            const rotAxis = new THREE.Vector3(-moveDir.z, 0, moveDir.x);
            const rotAngle = (speed / 0.22) * dt * 1.2;
            this.ball.mesh.rotateOnAxis(rotAxis, rotAngle);
        }

        // Keep ball shadow aligned and sized based on height
        if (this.ball.shadowMesh) {
            this.ball.shadowMesh.visible = true;
            this.ball.shadowMesh.position.set(this.ball.position.x, 0.02, this.ball.position.z);
            const height = Math.max(0, this.ball.position.y - 0.22);
            const scale = Math.max(0.35, 1.0 - height * 0.2);
            this.ball.shadowMesh.scale.set(scale, scale, 1);
            this.ball.shadowMesh.material.opacity = Math.max(0.12, 0.52 - height * 0.15);
        }
    }

    checkMatchGoals() {
        // Goal scored by Brasil (Right goal: x >= 42.5, |z| <= 3.66)
        if (this.ball.position.x >= 42.5 && Math.abs(this.ball.position.z) <= 3.66 && this.ball.position.y <= 2.44) {
            this.homeScore++;
            this.onGoalScored('home');
        }
        // Goal scored by Mexico (Left goal: x <= -42.5, |z| <= 3.66)
        else if (this.ball.position.x <= -42.5 && Math.abs(this.ball.position.z) <= 3.66 && this.ball.position.y <= 2.44) {
            this.awayScore++;
            this.onGoalScored('away');
        }
    }

    onGoalScored(scoringTeam) {
        this.setBallOwner(null);
        this.ball.isMoving = false;
        this.ball.velocity.set(0, 0, 0);

        if (window.soundFX) {
            window.soundFX.playCheer();
            window.soundFX.playWhistle();
        }

        const banner = document.getElementById('result-banner');
        const titleEl = document.getElementById('result-title');
        const descEl = document.getElementById('result-desc');

        if (banner && titleEl) {
            titleEl.textContent = (scoringTeam === 'home') ? 'GOOOOOOL DO BRASIL! 🇧🇷' : 'GOL DO MÉXICO! 🇲🇽';
            descEl.textContent = `${this.homeScore} x ${this.awayScore}`;
            titleEl.className = 'result-text goal-glow';
            banner.classList.remove('hidden');
            banner.classList.add('banner-show');

            // Trigger celebration animation on scoring team
            const team = (scoringTeam === 'home') ? this.homePlayers : this.awayPlayers;
            team.forEach(p => p.celebrate());

            setTimeout(() => {
                banner.classList.remove('banner-show');
                banner.classList.add('hidden');
                this.resetKickoff(scoringTeam === 'home' ? 'away' : 'home');
            }, 3000);
        }

        this.updateMatchHUD();
    }

    // Camera strictly follows user's controlled player (Brasil) with subtle ball lead
    updateCameraFollow(dt) {
        if (!this.activePlayer) return;

        let targetX = this.activePlayer.position.x;
        let targetZ = this.activePlayer.position.z;

        // Subtle forward lead towards the ball (capped to ±7m X, ±5m Z)
        if (this.ball) {
            const leadX = THREE.MathUtils.clamp((this.ball.position.x - targetX) * 0.35, -7, 7);
            const leadZ = THREE.MathUtils.clamp((this.ball.position.z - targetZ) * 0.35, -5, 5);
            targetX += leadX;
            targetZ += leadZ;
        }

        // Clamp camera focus point within field boundaries so camera doesn't show out-of-bounds void
        const clampedX = THREE.MathUtils.clamp(targetX, -36, 36);
        const clampedZ = THREE.MathUtils.clamp(targetZ, -18, 18);

        this.camTarget.x = THREE.MathUtils.lerp(this.camTarget.x, clampedX, dt * 5.0);
        this.camTarget.z = THREE.MathUtils.lerp(this.camTarget.z, clampedZ, dt * 5.0);

        this.camera.position.set(
            this.camTarget.x,
            this.camOffset.y,
            this.camTarget.z + this.camOffset.z
        );
        this.camera.lookAt(this.camTarget.x, 0.8, this.camTarget.z);
    }

    // Mini-map Radar Rendering (identical to reference screenshot)
    updateRadar() {
        if (!this.radarCtx) return;
        const ctx = this.radarCtx;
        const w = this.radarCanvas.width;
        const h = this.radarCanvas.height;

        ctx.clearRect(0, 0, w, h);

        // Pitch Outline
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 1.5;
        const mX = 8;
        const mY = 5;
        const pW = w - mX * 2;
        const pH = h - mY * 2;
        ctx.strokeRect(mX, mY, pW, pH);

        // Halfway line & center circle
        ctx.beginPath();
        ctx.moveTo(w / 2, mY);
        ctx.lineTo(w / 2, h - mY);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 14, 0, Math.PI * 2);
        ctx.stroke();

        // Penalty boxes
        const boxW = 22;
        const boxH = 50;
        ctx.strokeRect(mX, (h - boxH) / 2, boxW, boxH);
        ctx.strokeRect(w - mX - boxW, (h - boxH) / 2, boxW, boxH);

        // Coordinate normalization helper (x: -43 to 43, z: -28 to 28)
        const toRadarX = (wx) => ((wx + 43) / 86) * pW + mX;
        const toRadarY = (wz) => ((wz + 28) / 56) * pH + mY;

        // Draw Away Team Dots (Mexico - Light Cyan / Blue)
        ctx.fillStyle = '#38bdf8';
        this.awayPlayers.forEach(p => {
            ctx.beginPath();
            ctx.arc(toRadarX(p.position.x), toRadarY(p.position.z), 3.5, 0, Math.PI * 2);
            ctx.fill();
        });

        // Draw Home Team Dots (Brasil - Neon Green / Yellow)
        this.homePlayers.forEach(p => {
            const isUser = (p === this.activePlayer);
            ctx.fillStyle = isUser ? '#00f59b' : '#facc15';
            ctx.beginPath();
            ctx.arc(toRadarX(p.position.x), toRadarY(p.position.z), isUser ? 4.8 : 3.5, 0, Math.PI * 2);
            ctx.fill();

            if (isUser) {
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.2;
                ctx.stroke();
            }
        });

        // Draw Ball Dot (Glowing White)
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.arc(toRadarX(this.ball.position.x), toRadarY(this.ball.position.z), 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    updateMatchHUD() {
        const timeEl = document.getElementById('match-timer');
        const scoreEl = document.getElementById('match-score');
        const halfEl = document.getElementById('match-half');

        if (timeEl) {
            const minStr = this.matchMinutes < 10 ? '0' + this.matchMinutes : this.matchMinutes;
            timeEl.textContent = `${minStr}:00`;
        }
        if (scoreEl) {
            scoreEl.textContent = `${this.awayScore} - ${this.homeScore}`;
        }
        if (halfEl) {
            halfEl.textContent = this.half.toString();
        }
    }
}

window.MatchEngine = MatchEngine;
