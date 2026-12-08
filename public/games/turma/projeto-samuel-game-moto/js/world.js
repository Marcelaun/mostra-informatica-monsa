// Procedural Endless Highway, Cyberpunk City & Lighting for CyberMoto 3D
import * as THREE from 'three';

export class World {
    constructor(scene) {
        this.scene = scene;

        this.roadWidth = 24; // 4 lanes
        this.segmentLength = 60;
        this.totalSegments = 16; // 16 * 60 = 960 units of road ahead
        this.roadSegments = [];
        this.buildings = [];
        this.lampPosts = [];
        this.overheadSigns = [];

        this.curveOffset = 0;
        this.curveTarget = 0;
        this.curveChangeTimer = 0;

        this.initEnvironment();
        this.initRoads();
        this.initCityScenery();
    }

    initEnvironment() {
        // Fog for cinematic depth & seamless road vanishing
        this.scene.fog = new THREE.FogExp2(0x0a0a18, 0.0035);

        // Ambient Light with cool tint
        const ambient = new THREE.AmbientLight(0x222244, 1.2);
        this.scene.add(ambient);

        // Directional Moonlight / City glow
        const dirLight = new THREE.DirectionalLight(0x5588ff, 1.5);
        dirLight.position.set(20, 50, 40);
        this.scene.add(dirLight);

        // Retro Synthwave Horizon Sun / Moon
        const sunGeo = new THREE.CircleGeometry(50, 32);
        const sunMat = new THREE.MeshBasicMaterial({
            color: 0xff007f,
            transparent: true,
            opacity: 0.95,
            fog: false
        });
        this.sun = new THREE.Mesh(sunGeo, sunMat);
        this.sun.position.set(0, 30, -500);
        this.scene.add(this.sun);

        // Starfield
        const starCount = 1200;
        const starGeo = new THREE.BufferGeometry();
        const starPos = new Float32Array(starCount * 3);
        for (let i = 0; i < starCount * 3; i += 3) {
            starPos[i] = (Math.random() - 0.5) * 1200;
            starPos[i + 1] = Math.random() * 300 + 10;
            starPos[i + 2] = -Math.random() * 800;
        }
        starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
        const starMat = new THREE.PointsMaterial({
            color: 0xaaccff,
            size: 1.8,
            transparent: true,
            opacity: 0.8,
            fog: false
        });
        this.stars = new THREE.Points(starGeo, starMat);
        this.scene.add(this.stars);

        // Mountain silhouettes in distance
        this.createMountains();
    }

    createMountains() {
        const mountainGroup = new THREE.Group();
        const count = 18;
        for (let i = 0; i < count; i++) {
            const width = 80 + Math.random() * 90;
            const height = 45 + Math.random() * 55;
            const coneGeo = new THREE.ConeGeometry(width, height, 4);
            const coneMat = new THREE.MeshBasicMaterial({
                color: 0x140c26,
                wireframe: true
            });
            const mesh = new THREE.Mesh(coneGeo, coneMat);
            const x = (i - count / 2) * 80 + (Math.random() - 0.5) * 40;
            mesh.position.set(x, height / 2 - 10, -480);
            mountainGroup.add(mesh);
        }
        this.scene.add(mountainGroup);
    }

    initRoads() {
        // Shared materials
        const asphaltMat = new THREE.MeshStandardMaterial({
            color: 0x121217,
            roughness: 0.7,
            metalness: 0.2
        });

        const barrierMat = new THREE.MeshStandardMaterial({
            color: 0x1f1f2a,
            roughness: 0.4,
            metalness: 0.6
        });

        const neonStripMatCyan = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
        const neonStripMatPink = new THREE.MeshBasicMaterial({ color: 0xff0066 });

        // Stripe material for dashed highway lanes
        const stripeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const yellowStripeMat = new THREE.MeshBasicMaterial({ color: 0xffcc00 });

        for (let i = 0; i < this.totalSegments; i++) {
            const segment = new THREE.Group();
            const zPos = -i * this.segmentLength;

            // Main asphalt plane
            const roadGeo = new THREE.PlaneGeometry(this.roadWidth, this.segmentLength, 1, 1);
            roadGeo.rotateX(-Math.PI / 2);
            const road = new THREE.Mesh(roadGeo, asphaltMat);
            segment.add(road);

            // Shoulder strips
            const shoulderGeo = new THREE.PlaneGeometry(2.5, this.segmentLength);
            shoulderGeo.rotateX(-Math.PI / 2);
            const shoulderMat = new THREE.MeshStandardMaterial({ color: 0x222228, roughness: 0.9 });
            const shoulderL = new THREE.Mesh(shoulderGeo, shoulderMat);
            shoulderL.position.x = -this.roadWidth / 2 - 1.25;
            const shoulderR = new THREE.Mesh(shoulderGeo, shoulderMat);
            shoulderR.position.x = this.roadWidth / 2 + 1.25;
            segment.add(shoulderL, shoulderR);

            // Road Markings (3 divider dashed lines across 4 lanes)
            const laneWidth = this.roadWidth / 4;
            for (let lane = 1; lane <= 3; lane++) {
                const laneX = -this.roadWidth / 2 + lane * laneWidth;
                // 4 dash marks per segment
                for (let d = 0; d < 4; d++) {
                    const dashGeo = new THREE.PlaneGeometry(0.35, 4.5);
                    dashGeo.rotateX(-Math.PI / 2);
                    const dash = new THREE.Mesh(dashGeo, stripeMat);
                    dash.position.set(laneX, 0.02, -this.segmentLength / 2 + d * (this.segmentLength / 4) + 2.25);
                    segment.add(dash);
                }
            }

            // Outer Solid Yellow Stripes
            const yellowGeo = new THREE.PlaneGeometry(0.3, this.segmentLength);
            yellowGeo.rotateX(-Math.PI / 2);
            const yellowL = new THREE.Mesh(yellowGeo, yellowStripeMat);
            yellowL.position.set(-this.roadWidth / 2 + 0.3, 0.02, 0);
            const yellowR = new THREE.Mesh(yellowGeo, yellowStripeMat);
            yellowR.position.set(this.roadWidth / 2 - 0.3, 0.02, 0);
            segment.add(yellowL, yellowR);

            // Left & Right Safety Guardrails
            const railGeo = new THREE.BoxGeometry(0.4, 0.9, this.segmentLength);
            const railL = new THREE.Mesh(railGeo, barrierMat);
            railL.position.set(-this.roadWidth / 2 - 2.5, 0.45, 0);
            const railR = new THREE.Mesh(railGeo, barrierMat);
            railR.position.set(this.roadWidth / 2 + 2.5, 0.45, 0);
            segment.add(railL, railR);

            // Glowing Neon Edge Strip on rails
            const stripGeo = new THREE.BoxGeometry(0.1, 0.1, this.segmentLength);
            const stripL = new THREE.Mesh(stripGeo, neonStripMatCyan);
            stripL.position.set(-this.roadWidth / 2 - 2.3, 0.85, 0);
            const stripR = new THREE.Mesh(stripGeo, neonStripMatPink);
            stripR.position.set(this.roadWidth / 2 + 2.3, 0.85, 0);
            segment.add(stripL, stripR);

            // Street Light Pole (every other segment)
            if (i % 2 === 0) {
                const pole = this.createLampPost(this.roadWidth / 2 + 3.2);
                segment.add(pole);
                const poleL = this.createLampPost(-this.roadWidth / 2 - 3.2, true);
                segment.add(poleL);
            }

            segment.position.z = zPos;
            this.scene.add(segment);
            this.roadSegments.push(segment);
        }
    }

    createLampPost(xPos, flip = false) {
        const group = new THREE.Group();
        group.position.x = xPos;

        const poleGeo = new THREE.CylinderGeometry(0.12, 0.15, 9, 8);
        const poleMat = new THREE.MeshStandardMaterial({ color: 0x33333e, metalness: 0.8 });
        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.y = 4.5;
        group.add(pole);

        // Overhang arm
        const armGeo = new THREE.CylinderGeometry(0.08, 0.08, 4.5, 8);
        armGeo.rotateZ(flip ? -Math.PI / 3 : Math.PI / 3);
        const arm = new THREE.Mesh(armGeo, poleMat);
        arm.position.set(flip ? 1.5 : -1.5, 8.5, 0);
        group.add(arm);

        // Glowing Lamp Bulb
        const lampMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.15, 0.4), lampMat);
        lamp.position.set(flip ? 3.0 : -3.0, 9.6, 0);
        group.add(lamp);

        return group;
    }

    initCityScenery() {
        const buildingMat1 = new THREE.MeshStandardMaterial({ color: 0x0f111a, roughness: 0.2, metalness: 0.8 });
        const buildingMat2 = new THREE.MeshStandardMaterial({ color: 0x161824, roughness: 0.3, metalness: 0.7 });
        const windowColors = [0x00f0ff, 0xff007f, 0x39ff14, 0xffbe0b];

        for (let i = 0; i < 45; i++) {
            const width = 18 + Math.random() * 25;
            const height = 40 + Math.random() * 110;
            const depth = 20 + Math.random() * 30;

            const bGeo = new THREE.BoxGeometry(width, height, depth);
            const bMat = Math.random() > 0.5 ? buildingMat1 : buildingMat2;
            const building = new THREE.Mesh(bGeo, bMat);

            const side = Math.random() > 0.5 ? 1 : -1;
            const x = side * (this.roadWidth / 2 + 18 + Math.random() * 90);
            const z = -Math.random() * 850;
            building.position.set(x, height / 2, z);

            // Add glowing window grid or neon vertical edge
            const neonEdge = new THREE.Mesh(
                new THREE.BoxGeometry(0.6, height * 0.9, 0.6),
                new THREE.MeshBasicMaterial({ color: windowColors[Math.floor(Math.random() * windowColors.length)] })
            );
            neonEdge.position.set(side * (-width / 2 + 0.5), 0, depth / 2 + 0.1);
            building.add(neonEdge);

            this.scene.add(building);
            this.buildings.push(building);
        }

        // Add 2 glowing Cyberpunk Overhead Gantry Highway signs
        for (let s = 0; s < 3; s++) {
            const gantry = this.createHighwaySign(s === 0 ? "NEO TOKYO - 12KM" : (s === 1 ? "CYBER HIGHSPEED SECTOR" : "MAX SPEED LIMIT 320"));
            gantry.position.z = -180 - s * 280;
            this.scene.add(gantry);
            this.overheadSigns.push(gantry);
        }
    }

    createHighwaySign(text) {
        const group = new THREE.Group();

        // Gantry Truss Frame
        const trussMat = new THREE.MeshStandardMaterial({ color: 0x2a2a35, metalness: 0.8 });
        const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 8, 8), trussMat);
        postL.position.set(-this.roadWidth / 2 - 2, 4, 0);
        const postR = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 8, 8), trussMat);
        postR.position.set(this.roadWidth / 2 + 2, 4, 0);

        const beam = new THREE.Mesh(new THREE.BoxGeometry(this.roadWidth + 4.5, 0.4, 0.4), trussMat);
        beam.position.set(0, 7.8, 0);
        group.add(postL, postR, beam);

        // Signboard
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#0a0d18';
        ctx.fillRect(0, 0, 512, 128);
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#00f0ff';
        ctx.strokeRect(6, 6, 500, 116);
        ctx.fillStyle = '#00f0ff';
        ctx.font = 'bold 36px "Rajdhani", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, 256, 64);

        const texture = new THREE.CanvasTexture(canvas);
        const signMat = new THREE.MeshBasicMaterial({ map: texture });
        const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.5), signMat);
        signMesh.position.set(0, 7.6, 0.25);
        group.add(signMesh);

        return group;
    }

    update(delta, playerSpeed, playerZ) {
        // Recycle Road Segments ahead of player
        const halfRoadSpan = (this.totalSegments * this.segmentLength) / 2;

        for (let i = 0; i < this.roadSegments.length; i++) {
            const seg = this.roadSegments[i];
            // If the segment falls behind the player
            if (seg.position.z > playerZ + 40) {
                // Find most distant segment
                let minZ = playerZ;
                for (let j = 0; j < this.roadSegments.length; j++) {
                    if (this.roadSegments[j].position.z < minZ) {
                        minZ = this.roadSegments[j].position.z;
                    }
                }
                seg.position.z = minZ - this.segmentLength;
            }
        }

        // Recycle Buildings
        for (let i = 0; i < this.buildings.length; i++) {
            const b = this.buildings[i];
            if (b.position.z > playerZ + 80) {
                b.position.z -= 900;
            }
        }

        // Recycle Overhead Signs
        for (let i = 0; i < this.overheadSigns.length; i++) {
            const s = this.overheadSigns[i];
            if (s.position.z > playerZ + 30) {
                s.position.z -= 850;
            }
        }

        // Move Sun and Stars along with player Z
        if (this.sun) {
            this.sun.position.z = playerZ - 600;
        }
        if (this.stars) {
            this.stars.position.z = playerZ - 400;
        }
    }

    getRoadBounds() {
        return {
            minX: -this.roadWidth / 2 + 1.2,
            maxX: this.roadWidth / 2 - 1.2
        };
    }
}
