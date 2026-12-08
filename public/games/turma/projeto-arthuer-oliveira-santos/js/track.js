// track.js - Hipódromo 3D, Terreno, Cercas, Arquibancadas e Obstáculos de Salto
class RaceTrack {
    constructor(scene) {
        this.scene = scene;
        this.straightLength = 160;
        this.radius = 70;
        this.trackWidth = 22;
        this.totalLength = 0;
        this.obstacles = [];
        this.boosters = [];

        this.initCurve();
        this.buildGround();
        this.buildTrackSurface();
        this.buildFences();
        this.buildFinishGate();
        this.buildGrandstands();
        this.buildObstacles();
        this.buildBoosters();
        this.buildDecorations();
    }

    initCurve() {
        const points = [];
        const segments = 120;
        
        for (let i = 0; i < segments; i++) {
            const t = i / segments;
            const pt = this.calculateTrackPoint(t, 0);
            points.push(new THREE.Vector3(pt.x, 0, pt.z));
        }

        this.curve = new THREE.CatmullRomCurve3(points, true);
        this.totalLength = this.curve.getLength();
    }

    calculateTrackPoint(t, laneOffset = 0) {
        t = ((t % 1) + 1) % 1;

        const straight = this.straightLength;
        const curveDist = Math.PI * this.radius;
        const perim = 2 * straight + 2 * curveDist;

        const currentDist = t * perim;
        let x = 0;
        let z = 0;
        let angle = 0;

        if (currentDist < straight) {
            const d = currentDist;
            x = -straight / 2 + d;
            z = this.radius;
            angle = 0;
        } else if (currentDist < straight + curveDist) {
            const d = currentDist - straight;
            const theta = -Math.PI / 2 + (d / curveDist) * Math.PI;
            x = straight / 2 + Math.cos(theta) * this.radius;
            z = -Math.sin(theta) * this.radius;
            angle = -theta + Math.PI / 2;
        } else if (currentDist < 2 * straight + curveDist) {
            const d = currentDist - (straight + curveDist);
            x = straight / 2 - d;
            z = -this.radius;
            angle = Math.PI;
        } else {
            const d = currentDist - (2 * straight + curveDist);
            const theta = Math.PI / 2 + (d / curveDist) * Math.PI;
            x = -straight / 2 + Math.cos(theta) * this.radius;
            z = -Math.sin(theta) * this.radius;
            angle = -theta + Math.PI / 2;
        }

        const perpAngle = angle + Math.PI / 2;
        const posX = x + Math.cos(perpAngle) * laneOffset;
        const posZ = z + Math.sin(perpAngle) * laneOffset;

        return {
            x: posX,
            z: posZ,
            angle: angle,
            tangent: new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle))
        };
    }

    getTrackTransform(t, laneOffset = 0) {
        const pt = this.calculateTrackPoint(t, laneOffset);
        const ahead = this.calculateTrackPoint(t + 0.005, laneOffset);
        const heading = Math.atan2(ahead.z - pt.z, ahead.x - pt.x);

        return {
            position: new THREE.Vector3(pt.x, 0.05, pt.z),
            rotationY: -heading
        };
    }

    buildGround() {
        const groundGeo = new THREE.PlaneGeometry(600, 450, 16, 16);
        groundGeo.rotateX(-Math.PI / 2);

        const groundMat = new THREE.MeshStandardMaterial({
            color: 0x3d7e35,
            roughness: 0.9,
            metalness: 0.05
        });

        const ground = new THREE.Mesh(groundGeo, groundMat);
        ground.position.y = -0.05;
        ground.receiveShadow = true;
        this.scene.add(ground);

        const lakeGeo = new THREE.CylinderGeometry(28, 30, 0.4, 24);
        const lakeMat = new THREE.MeshStandardMaterial({
            color: 0x24749e,
            roughness: 0.1,
            metalness: 0.8
        });
        const lake = new THREE.Mesh(lakeGeo, lakeMat);
        lake.position.set(0, -0.15, 0);
        this.scene.add(lake);
    }

    buildTrackSurface() {
        const trackSteps = 200;
        const halfW = this.trackWidth / 2;

        const vertices = [];
        const indices = [];
        const uvs = [];

        for (let i = 0; i <= trackSteps; i++) {
            const t = i / trackSteps;
            const inner = this.calculateTrackPoint(t, -halfW);
            const outer = this.calculateTrackPoint(t, halfW);

            vertices.push(inner.x, 0.02, inner.z);
            vertices.push(outer.x, 0.02, outer.z);

            uvs.push(0, t * 20);
            uvs.push(1, t * 20);

            if (i < trackSteps) {
                const base = i * 2;
                indices.push(base, base + 1, base + 2);
                indices.push(base + 1, base + 3, base + 2);
            }
        }

        const trackGeo = new THREE.BufferGeometry();
        trackGeo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        trackGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        trackGeo.setIndex(indices);
        trackGeo.computeVertexNormals();

        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#bfa16f';
        ctx.fillRect(0, 0, 128, 128);

        for (let i = 0; i < 2000; i++) {
            ctx.fillStyle = Math.random() > 0.5 ? '#d2b47e' : '#a88957';
            ctx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
        }

        const sandTex = new THREE.CanvasTexture(canvas);
        sandTex.wrapS = THREE.RepeatWrapping;
        sandTex.wrapT = THREE.RepeatWrapping;
        sandTex.repeat.set(2, 30);

        const trackMat = new THREE.MeshStandardMaterial({
            map: sandTex,
            roughness: 0.85,
            metalness: 0.05
        });

        const trackMesh = new THREE.Mesh(trackGeo, trackMat);
        trackMesh.receiveShadow = true;
        this.scene.add(trackMesh);
    }

    buildFences() {
        const fenceMat = new THREE.MeshStandardMaterial({
            color: 0xf5f5f5,
            roughness: 0.4
        });

        const halfW = this.trackWidth / 2;
        const offsets = [-halfW - 0.6, halfW + 0.6];
        const postGeo = new THREE.BoxGeometry(0.2, 1.2, 0.2);
        postGeo.translate(0, 0.6, 0);

        const railGeo = new THREE.BoxGeometry(0.08, 0.12, 1.0);

        offsets.forEach(offset => {
            const numPosts = 100;
            for (let i = 0; i < numPosts; i++) {
                const t = i / numPosts;
                const pt = this.calculateTrackPoint(t, offset);
                const nextPt = this.calculateTrackPoint((i + 1) / numPosts, offset);

                const post = new THREE.Mesh(postGeo, fenceMat);
                post.position.set(pt.x, 0, pt.z);
                post.castShadow = true;
                this.scene.add(post);

                const dx = nextPt.x - pt.x;
                const dz = nextPt.z - pt.z;
                const dist = Math.sqrt(dx * dx + dz * dz);
                const angle = Math.atan2(dz, dx);

                const rail1 = new THREE.Mesh(railGeo, fenceMat);
                rail1.scale.z = dist;
                rail1.position.set(pt.x + dx / 2, 0.85, pt.z + dz / 2);
                rail1.rotation.y = -angle + Math.PI / 2;
                rail1.castShadow = true;
                this.scene.add(rail1);

                const rail2 = new THREE.Mesh(railGeo, fenceMat);
                rail2.scale.z = dist;
                rail2.position.set(pt.x + dx / 2, 0.45, pt.z + dz / 2);
                rail2.rotation.y = -angle + Math.PI / 2;
                rail2.castShadow = true;
                this.scene.add(rail2);
            }
        });
    }

    // Criação dos Obstáculos de Hipismo na Pista
    buildObstacles() {
        // Posições estratégicas de obstáculos em cada volta
        const obstaclePositions = [0.22, 0.45, 0.72, 0.90];

        const postMat = new THREE.MeshStandardMaterial({ color: 0xef233c, roughness: 0.3 });
        const postWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
        const railMat = new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.4 });
        const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.8 });

        const trackW = this.trackWidth - 1.5;

        obstaclePositions.forEach((progress, idx) => {
            const group = new THREE.Group();
            const transform = this.getTrackTransform(progress, 0);

            group.position.copy(transform.position);
            group.rotation.y = transform.rotationY;

            // Postes laterais do obstáculo
            const postGeo = new THREE.CylinderGeometry(0.22, 0.25, 1.8, 8);
            postGeo.translate(0, 0.9, 0);

            const postL = new THREE.Mesh(postGeo, postMat);
            postL.position.set(0, 0, -trackW / 2);
            postL.castShadow = true;
            group.add(postL);

            const postR = new THREE.Mesh(postGeo, postMat);
            postR.position.set(0, 0, trackW / 2);
            postR.castShadow = true;
            group.add(postR);

            // Buxinho verde na base do obstáculo (estilo Steeplechase)
            const hedgeGeo = new THREE.BoxGeometry(0.7, 0.5, trackW);
            hedgeGeo.translate(0, 0.25, 0);
            const hedge = new THREE.Mesh(hedgeGeo, hedgeMat);
            hedge.castShadow = true;
            group.add(hedge);

            // Barra inferior fixa
            const lowerRailGeo = new THREE.CylinderGeometry(0.1, 0.1, trackW, 8);
            lowerRailGeo.rotateX(Math.PI / 2);
            const lowerRail = new THREE.Mesh(lowerRailGeo, railMat);
            lowerRail.position.set(0, 0.65, 0);
            lowerRail.castShadow = true;
            group.add(lowerRail);

            // Barra superior (que pode ser derrubada no impacto)
            const topRailGroup = new THREE.Group();
            topRailGroup.position.set(0, 1.05, 0);

            const topRailGeo = new THREE.CylinderGeometry(0.12, 0.12, trackW, 8);
            topRailGeo.rotateX(Math.PI / 2);
            const topRailMesh = new THREE.Mesh(topRailGeo, railMat);
            topRailMesh.castShadow = true;
            topRailGroup.add(topRailMesh);

            // Faixas coloridas de alerta na barra
            for (let b = -trackW / 2 + 1.5; b <= trackW / 2 - 1.5; b += 3.5) {
                const bandGeo = new THREE.CylinderGeometry(0.13, 0.13, 1.0, 8);
                bandGeo.rotateX(Math.PI / 2);
                const band = new THREE.Mesh(bandGeo, postMat);
                band.position.set(0, 0, b);
                topRailGroup.add(band);
            }

            group.add(topRailGroup);
            this.scene.add(group);

            this.obstacles.push({
                index: idx,
                progress: progress,
                group: group,
                topRailGroup: topRailGroup,
                isKnocked: false,
                initialY: 1.05,
                hitRadius: 0.012 // Janela de proximidade na pista
            });
        });
    }

    // Derrubar vara do obstáculo
    knockDownObstacle(obstacle) {
        if (!obstacle || obstacle.isKnocked) return;
        obstacle.isKnocked = true;

        // Animação de queda da trava no chão
        const fall = () => {
            if (obstacle.topRailGroup.position.y > 0.2) {
                obstacle.topRailGroup.position.y -= 0.08;
                obstacle.topRailGroup.rotation.x += 0.05;
                obstacle.topRailGroup.position.x += 0.06;
                requestAnimationFrame(fall);
            }
        };
        fall();
    }

    // Resetar obstáculos
    resetObstacles() {
        this.obstacles.forEach(obs => {
            obs.isKnocked = false;
            obs.topRailGroup.position.set(0, obs.initialY, 0);
            obs.topRailGroup.rotation.set(0, 0, 0);
        });
    }

    // Criação dos Boosters de Velocidade (Pads e Cristais Neon) na Pista
    buildBoosters() {
        const boosterConfigs = [
            { progress: 0.12, lane: 0.0, color: 0x00f0ff },     // Reta inicial (meio)
            { progress: 0.35, lane: -4.5, color: 0xffd700 },    // Curva 1 (tangente interna)
            { progress: 0.58, lane: 4.2, color: 0x00f0ff },     // Reta oposta (faixa externa)
            { progress: 0.78, lane: -2.0, color: 0xff007f },    // Saída de curva
            { progress: 0.94, lane: 2.5, color: 0xffd700 }      // Reta de chegada
        ];

        boosterConfigs.forEach((cfg, idx) => {
            const group = new THREE.Group();
            const transform = this.getTrackTransform(cfg.progress, cfg.lane);

            group.position.copy(transform.position);
            group.rotation.y = transform.rotationY;

            // 1. Placa/Pad no solo com setas luminosas neon
            const padW = 4.2;
            const padL = 6.0;

            const padCanvas = document.createElement('canvas');
            padCanvas.width = 128;
            padCanvas.height = 128;
            const pCtx = padCanvas.getContext('2d');

            // Fundo escuro translúcido com borda neon
            const colHex = '#' + cfg.color.toString(16).padStart(6, '0');
            pCtx.fillStyle = 'rgba(10, 20, 35, 0.85)';
            pCtx.fillRect(0, 0, 128, 128);

            pCtx.strokeStyle = colHex;
            pCtx.lineWidth = 8;
            pCtx.strokeRect(4, 4, 120, 120);

            // Setas/Chevrons de aceleração apontando para frente
            pCtx.fillStyle = colHex;
            const drawArrow = (y) => {
                pCtx.beginPath();
                pCtx.moveTo(25, y + 25);
                pCtx.lineTo(64, y);
                pCtx.lineTo(103, y + 25);
                pCtx.lineTo(90, y + 34);
                pCtx.lineTo(64, y + 16);
                pCtx.lineTo(38, y + 34);
                pCtx.closePath();
                pCtx.fill();
            };

            drawArrow(20);
            drawArrow(60);

            const padTex = new THREE.CanvasTexture(padCanvas);
            const padMat = new THREE.MeshBasicMaterial({
                map: padTex,
                transparent: true,
                opacity: 0.95
            });

            const padGeo = new THREE.PlaneGeometry(padL, padW);
            padGeo.rotateX(-Math.PI / 2);
            padGeo.rotateY(Math.PI / 2); // Alinhado com o sentido da pista
            const padMesh = new THREE.Mesh(padGeo, padMat);
            padMesh.position.y = 0.04;
            group.add(padMesh);

            // 2. Cristal ou Ferradura de Energia Flutuante e Rotativa
            const orbMat = new THREE.MeshStandardMaterial({
                color: cfg.color,
                emissive: cfg.color,
                emissiveIntensity: 0.75,
                metalness: 0.8,
                roughness: 0.2
            });

            const orbGroup = new THREE.Group();
            orbGroup.position.set(0, 0.9, 0);

            // Anel de luz
            const ringGeo = new THREE.TorusGeometry(0.55, 0.08, 8, 16);
            const ring = new THREE.Mesh(ringGeo, orbMat);
            orbGroup.add(ring);

            // Núcleo energético central
            const coreGeo = new THREE.OctahedronGeometry(0.32, 0);
            const core = new THREE.Mesh(coreGeo, orbMat);
            orbGroup.add(core);

            group.add(orbGroup);
            this.scene.add(group);

            this.boosters.push({
                index: idx,
                progress: cfg.progress,
                lane: cfg.lane,
                group: group,
                orbGroup: orbGroup,
                color: cfg.color,
                active: true,
                cooldown: 0,
                hitRadiusProgress: 0.016, // Alcance na pista
                hitRadiusLane: 2.5       // Alcance lateral na faixa
            });
        });
    }

    // Animação contínua dos cristais dos boosters
    updateBoosters(delta, time) {
        if (!this.boosters) return;

        this.boosters.forEach(b => {
            if (b.cooldown > 0) {
                b.cooldown -= delta;
                if (b.cooldown <= 0) {
                    b.active = true;
                    b.orbGroup.visible = true;
                }
            }

            if (b.orbGroup && b.active) {
                // Rotação suave do anel e núcleo
                b.orbGroup.rotation.y += delta * 2.8;
                b.orbGroup.rotation.x = Math.sin(time * 3 + b.index) * 0.2;
                // Flutuação vertical
                b.orbGroup.position.y = 0.85 + Math.sin(time * 3.5 + b.index) * 0.15;
            }
        });
    }

    // Resetar boosters para nova corrida
    resetBoosters() {
        if (!this.boosters) return;
        this.boosters.forEach(b => {
            b.active = true;
            b.cooldown = 0;
            if (b.orbGroup) b.orbGroup.visible = true;
        });
    }

    buildFinishGate() {
        const gateGroup = new THREE.Group();
        gateGroup.position.set(0, 0, this.radius);

        const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1b4332, roughness: 0.5 });
        const halfW = this.trackWidth / 2 + 1.2;

        const pillarGeo = new THREE.CylinderGeometry(0.55, 0.65, 8.5, 12);
        pillarGeo.translate(0, 4.25, 0);

        const pillarL = new THREE.Mesh(pillarGeo, pillarMat);
        pillarL.position.set(0, 0, -halfW);
        pillarL.castShadow = true;
        gateGroup.add(pillarL);

        const pillarR = new THREE.Mesh(pillarGeo, pillarMat);
        pillarR.position.set(0, 0, halfW);
        pillarR.castShadow = true;
        gateGroup.add(pillarR);

        const beamGeo = new THREE.BoxGeometry(1.2, 1.4, halfW * 2);
        beamGeo.translate(0, 8.0, 0);
        const beam = new THREE.Mesh(beamGeo, pillarMat);
        beam.castShadow = true;
        gateGroup.add(beam);

        const signCanvas = document.createElement('canvas');
        signCanvas.width = 512;
        signCanvas.height = 128;
        const sCtx = signCanvas.getContext('2d');
        sCtx.fillStyle = '#0f291e';
        sCtx.fillRect(0, 0, 512, 128);
        sCtx.fillStyle = '#d4af37';
        sCtx.font = 'bold 44px Outfit, sans-serif';
        sCtx.textAlign = 'center';
        sCtx.textBaseline = 'middle';
        sCtx.fillText('★ DERBY CUP - CHEGADA ★', 256, 64);

        const signTex = new THREE.CanvasTexture(signCanvas);
        const signMat = new THREE.MeshBasicMaterial({ map: signTex });
        const signGeo = new THREE.PlaneGeometry(14, 2.2);
        
        const signFront = new THREE.Mesh(signGeo, signMat);
        signFront.position.set(0.65, 8.0, 0);
        signFront.rotation.y = Math.PI / 2;
        gateGroup.add(signFront);

        const signBack = new THREE.Mesh(signGeo, signMat);
        signBack.position.set(-0.65, 8.0, 0);
        signBack.rotation.y = -Math.PI / 2;
        gateGroup.add(signBack);

        const checkCanvas = document.createElement('canvas');
        checkCanvas.width = 256;
        checkCanvas.height = 64;
        const cCtx = checkCanvas.getContext('2d');
        const sq = 32;
        for (let x = 0; x < 256; x += sq) {
            for (let y = 0; y < 64; y += sq) {
                cCtx.fillStyle = ((x / sq + y / sq) % 2 === 0) ? '#ffffff' : '#111111';
                cCtx.fillRect(x, y, sq, sq);
            }
        }

        const checkTex = new THREE.CanvasTexture(checkCanvas);
        const checkMat = new THREE.MeshBasicMaterial({ map: checkTex, polygonOffset: true, polygonOffsetFactor: -1 });
        const checkGeo = new THREE.PlaneGeometry(2.0, this.trackWidth);
        checkGeo.rotateX(-Math.PI / 2);
        checkGeo.rotateY(Math.PI / 2);
        const checkMesh = new THREE.Mesh(checkGeo, checkMat);
        checkMesh.position.set(0, 0.05, 0);
        gateGroup.add(checkMesh);

        this.scene.add(gateGroup);
    }

    buildGrandstands() {
        const standMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, roughness: 0.6 });
        const roofMat = new THREE.MeshStandardMaterial({ color: 0x1b4332, roughness: 0.4 });

        const standGroup = new THREE.Group();
        standGroup.position.set(0, 0, this.radius + this.trackWidth / 2 + 10);

        const steps = 6;
        const length = 100;
        for (let i = 0; i < steps; i++) {
            const stepGeo = new THREE.BoxGeometry(length, 0.7, 1.4);
            const step = new THREE.Mesh(stepGeo, standMat);
            step.position.set(0, (i + 1) * 0.7, i * 1.4);
            step.castShadow = true;
            step.receiveShadow = true;
            standGroup.add(step);
        }

        const roofGeo = new THREE.BoxGeometry(length + 6, 0.5, 12);
        const roof = new THREE.Mesh(roofGeo, roofMat);
        roof.position.set(0, 7.5, 3.5);
        roof.rotation.x = 0.1;
        roof.castShadow = true;
        standGroup.add(roof);

        this.scene.add(standGroup);
    }

    buildDecorations() {
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });
        const leavesMat = new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.7 });

        const treeGeo = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 2.5, 6), trunkMat);
        trunk.position.y = 1.25;
        trunk.castShadow = true;
        treeGeo.add(trunk);

        const foliage = new THREE.Mesh(new THREE.SphereGeometry(2.2, 8, 8), leavesMat);
        foliage.position.y = 3.6;
        foliage.scale.set(1.0, 1.2, 1.0);
        foliage.castShadow = true;
        treeGeo.add(foliage);

        const insideSpots = [
            { x: -50, z: 0 }, { x: -30, z: 20 }, { x: -20, z: -25 },
            { x: 30, z: 15 }, { x: 50, z: -10 }, { x: 0, z: 35 }, { x: 0, z: -35 }
        ];

        insideSpots.forEach(s => {
            const t = treeGeo.clone();
            const sc = 0.8 + Math.random() * 0.5;
            t.scale.set(sc, sc, sc);
            t.position.set(s.x, 0, s.z);
            this.scene.add(t);
        });

        for (let i = 0; i < 35; i++) {
            const ang = (i / 35) * Math.PI * 2;
            const dist = 110 + Math.random() * 60;
            const x = Math.cos(ang) * (dist + 50);
            const z = Math.sin(ang) * dist;

            if (z > 60 && Math.abs(x) < 70) continue;

            const t = treeGeo.clone();
            const sc = 0.9 + Math.random() * 0.7;
            t.scale.set(sc, sc, sc);
            t.position.set(x, 0, z);
            this.scene.add(t);
        }
    }
}

window.RaceTrack = RaceTrack;
