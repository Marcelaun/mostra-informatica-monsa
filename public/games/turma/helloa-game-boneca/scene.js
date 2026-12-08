// scene.js - Three.js Environment, 3D Rooms, Studio Lighting, and Particle Systems
class GameScene {
    constructor(canvasContainer) {
        this.container = canvasContainer;
        this.currentRoom = 'bedroom'; // bedroom, garden, runway, studio
        this.particles = null;

        this.initThree();
        this.initLights();
        this.initParticles();
        this.buildRoom(this.currentRoom);
        this.setupEvents();
    }

    initThree() {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color('#FFF0F5');

        // Camera - perfectly framed to show entire doll above the bottom wardrobe panel
        this.camera = new THREE.PerspectiveCamera(
            38,
            this.container.clientWidth / this.container.clientHeight,
            0.1,
            50
        );
        this.camera.position.set(0, 1.25, 4.3);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            preserveDrawingBuffer: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 0.95;

        this.container.appendChild(this.renderer.domElement);

        // OrbitControls
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.08;
        this.controls.maxPolarAngle = Math.PI / 2 + 0.02;
        this.controls.minDistance = 1.3;
        this.controls.maxDistance = 7.0;
        this.controls.target.set(0, 0.95, 0); // Centers doll above wardrobe drawer
        this.controls.update();
    }

    initLights() {
        // Balanced lighting setup: soft ambient + warm key light + gentle fill + rim light
        // Ambient Light (prevents black shadows, keeps pastel tones pleasant)
        this.ambientLight = new THREE.AmbientLight(0xfff5f8, 0.65);
        this.scene.add(this.ambientLight);

        // Key Light (main warm soft directional light)
        this.keyLight = new THREE.DirectionalLight(0xffffff, 0.65);
        this.keyLight.position.set(2.5, 4.0, 3.2);
        this.keyLight.castShadow = true;
        this.keyLight.shadow.mapSize.width = 1024;
        this.keyLight.shadow.mapSize.height = 1024;
        this.keyLight.shadow.bias = -0.001;
        this.scene.add(this.keyLight);

        // Fill Light (soft pinkish bounce from opposite side)
        this.fillLight = new THREE.DirectionalLight(0xffd8e4, 0.35);
        this.fillLight.position.set(-2.5, 2.0, 2.5);
        this.scene.add(this.fillLight);

        // Rim Light (back light for rim outline on hair and silhouette)
        this.rimLight = new THREE.DirectionalLight(0xffe8f0, 0.4);
        this.rimLight.position.set(0, 3.2, -3.0);
        this.scene.add(this.rimLight);
    }

    // Floating Magical Sparkles & Hearts
    initParticles() {
        const particleCount = 40;
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 5;
            positions[i * 3 + 1] = Math.random() * 2.8;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        // Procedural soft glowing circle texture
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.4, 'rgba(255, 182, 193, 0.8)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(32, 32, 30, 0, Math.PI * 2);
        ctx.fill();

        const sparkTexture = new THREE.CanvasTexture(canvas);

        const mat = new THREE.PointsMaterial({
            size: 0.18,
            map: sparkTexture,
            transparent: true,
            opacity: 0.7,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        this.particles = new THREE.Points(geo, mat);
        this.scene.add(this.particles);
    }

    // Build 3D Rooms with polished diorama aesthetic
    buildRoom(roomName) {
        this.currentRoom = roomName;
        if (this.roomGroup) {
            this.scene.remove(this.roomGroup);
            this.roomGroup = null;
        }

        this.roomGroup = new THREE.Group();
        this.scene.add(this.roomGroup);

        if (roomName === 'bedroom') {
            // 🛏️ Quarto dos Sonhos (Dream Bedroom)
            this.scene.background = new THREE.Color('#FFF2F6');

            // Soft Wood Floor Platform
            const floorGeo = new THREE.CylinderGeometry(2.6, 2.7, 0.1, 48);
            const floorMat = new THREE.MeshStandardMaterial({
                color: 0xF7D8D0,
                roughness: 0.6
            });
            const floor = new THREE.Mesh(floorGeo, floorMat);
            floor.position.y = -0.05;
            floor.receiveShadow = true;
            this.roomGroup.add(floor);

            // Fluffy Heart Rug
            const rugMat = new THREE.MeshStandardMaterial({
                color: 0xFFAEC0,
                roughness: 0.8
            });
            const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.04, 32), rugMat);
            rug.position.set(0, 0.02, 0);
            this.roomGroup.add(rug);

            // White lace frill around rug
            const rugFrill = new THREE.Mesh(
                new THREE.TorusGeometry(1.22, 0.03, 10, 36),
                new THREE.MeshStandardMaterial({ color: 0xFFFFFF })
            );
            rugFrill.rotation.x = Math.PI / 2;
            rugFrill.position.y = 0.03;
            this.roomGroup.add(rugFrill);

            // Bedside Nightstand
            const stand = new THREE.Mesh(
                new THREE.CylinderGeometry(0.3, 0.32, 0.65, 20),
                new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.5 })
            );
            stand.position.set(-1.6, 0.32, -0.8);
            this.roomGroup.add(stand);

            // Cute Lamp on Stand
            const lampBase = new THREE.Mesh(
                new THREE.CylinderGeometry(0.08, 0.12, 0.2, 12),
                new THREE.MeshStandardMaterial({ color: 0xFFD166, metalness: 0.6 })
            );
            lampBase.position.set(-1.6, 0.72, -0.8);
            this.roomGroup.add(lampBase);

            const shade = new THREE.Mesh(
                new THREE.ConeGeometry(0.22, 0.28, 16, 1, true),
                new THREE.MeshStandardMaterial({
                    color: 0xFF97B2,
                    emissive: 0xFFAEC0,
                    emissiveIntensity: 0.5
                })
            );
            shade.position.set(-1.6, 0.92, -0.8);
            this.roomGroup.add(shade);

            // Glowing Fairy Lights Arch behind doll
            for (let i = 0; i < 9; i++) {
                const angle = (i / 8) * Math.PI;
                const lightMesh = new THREE.Mesh(
                    new THREE.SphereGeometry(0.05, 10, 10),
                    new THREE.MeshStandardMaterial({
                        color: 0xFFF3B0,
                        emissive: 0xFFDD55,
                        emissiveIntensity: 0.9
                    })
                );
                lightMesh.position.set(Math.cos(angle) * 1.8, Math.sin(angle) * 1.4 + 1.2, -1.2);
                this.roomGroup.add(lightMesh);
            }

        } else if (roomName === 'garden') {
            // 🍀 Jardim das Fadas (Enchanted Garden)
            this.scene.background = new THREE.Color('#EDFBF2');

            // Soft Grass Mound
            const grassGeo = new THREE.CylinderGeometry(2.7, 2.8, 0.1, 48);
            const grassMat = new THREE.MeshStandardMaterial({
                color: 0x98E2A7,
                roughness: 0.8
            });
            const grass = new THREE.Mesh(grassGeo, grassMat);
            grass.position.y = -0.05;
            this.roomGroup.add(grass);

            // Stepping Stones under doll
            for (let s = 0; s < 3; s++) {
                const stone = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.35 - s * 0.05, 0.38 - s * 0.05, 0.04, 16),
                    new THREE.MeshStandardMaterial({ color: 0xFAF0E6, roughness: 0.9 })
                );
                stone.position.set((s - 1) * 0.28, 0.02, 0.05);
                stone.rotation.y = s * 0.5;
                this.roomGroup.add(stone);
            }

            // Cute Mushrooms
            const createMushroom = (x, z, scale, color) => {
                const stem = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.08 * scale, 0.12 * scale, 0.4 * scale, 12),
                    new THREE.MeshStandardMaterial({ color: 0xFFFFF0 })
                );
                stem.position.set(x, 0.2 * scale, z);
                this.roomGroup.add(stem);

                const cap = new THREE.Mesh(
                    new THREE.SphereGeometry(0.28 * scale, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
                    new THREE.MeshStandardMaterial({ color: color })
                );
                cap.position.set(x, 0.4 * scale, z);
                this.roomGroup.add(cap);

                const dot = new THREE.Mesh(
                    new THREE.SphereGeometry(0.04 * scale, 8, 8),
                    new THREE.MeshBasicMaterial({ color: 0xFFFFFF })
                );
                dot.position.set(x, 0.58 * scale, z);
                this.roomGroup.add(dot);
            };

            createMushroom(-1.5, -0.6, 1.3, 0xFF6584);
            createMushroom(-1.1, -1.0, 0.9, 0xFFB7B2);
            createMushroom(1.4, -0.5, 1.1, 0x70E4BA);

            // Little Flowers
            for (let f = 0; f < 10; f++) {
                const angle = (f / 10) * Math.PI * 2;
                const dist = 1.3 + Math.random() * 0.9;
                const flower = new THREE.Mesh(
                    new THREE.SphereGeometry(0.06, 8, 8),
                    new THREE.MeshStandardMaterial({
                        color: [0xFFD166, 0xFF7597, 0xB388FF, 0x64DFDF][f % 4]
                    })
                );
                flower.position.set(Math.sin(angle) * dist, 0.05, Math.cos(angle) * dist);
                this.roomGroup.add(flower);
            }

        } else if (roomName === 'runway') {
            // 💎 Passarela Fashion (Catwalk / Runway)
            this.scene.background = new THREE.Color('#2A1838');

            // Glossy Runway Stage
            const stage = new THREE.Mesh(
                new THREE.BoxGeometry(1.6, 0.12, 4.0),
                new THREE.MeshStandardMaterial({
                    color: 0x3E2452,
                    metalness: 0.5,
                    roughness: 0.2
                })
            );
            stage.position.set(0, -0.06, 0.4);
            this.roomGroup.add(stage);

            // Glowing Neon Edge Strips
            const neonMat = new THREE.MeshBasicMaterial({ color: 0xFF4D88 });
            const neonL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 4.0), neonMat);
            neonL.position.set(-0.8, -0.05, 0.4);
            this.roomGroup.add(neonL);

            const neonR = neonL.clone();
            neonR.position.x = 0.8;
            this.roomGroup.add(neonR);

            // Stage Background Star Arch
            const arch = new THREE.Mesh(
                new THREE.TorusGeometry(1.4, 0.05, 12, 32, Math.PI),
                new THREE.MeshBasicMaterial({ color: 0xFFD166 })
            );
            arch.position.set(0, 1.4, -1.2);
            this.roomGroup.add(arch);

        } else if (roomName === 'studio') {
            // 📷 Estúdio Minimalista (Clean Photo Studio)
            this.scene.background = new THREE.Color('#FAF5FF');

            const studioFloor = new THREE.Mesh(
                new THREE.CylinderGeometry(2.5, 2.5, 0.08, 36),
                new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.4 })
            );
            studioFloor.position.y = -0.04;
            this.roomGroup.add(studioFloor);
        }
    }

    // Camera Presets
    setCameraView(viewType) {
        if (viewType === 'full') {
            // Perfectly framed Full Body above wardrobe drawer
            this.animateCamera(new THREE.Vector3(0, 1.25, 4.3), new THREE.Vector3(0, 0.95, 0));
        } else if (viewType === 'face') {
            // Close-up on Face & Makeup
            this.animateCamera(new THREE.Vector3(0, 1.35, 1.6), new THREE.Vector3(0, 1.32, 0));
        } else if (viewType === 'shoes') {
            // View of Shoes & Skirt
            this.animateCamera(new THREE.Vector3(0, 0.45, 2.2), new THREE.Vector3(0, 0.35, 0));
        }
    }

    animateCamera(targetPos, targetLookAt) {
        const startPos = this.camera.position.clone();
        const startTarget = this.controls.target.clone();
        let progress = 0;

        const anim = () => {
            progress += 0.06;
            this.camera.position.lerpVectors(startPos, targetPos, Math.min(progress, 1));
            this.controls.target.lerpVectors(startTarget, targetLookAt, Math.min(progress, 1));
            this.controls.update();

            if (progress < 1) {
                requestAnimationFrame(anim);
            }
        };
        anim();
    }

    setupEvents() {
        window.addEventListener('resize', () => {
            const width = this.container.clientWidth;
            const height = this.container.clientHeight;
            this.camera.aspect = width / height;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(width, height);
        });
    }

    update(deltaTime) {
        this.controls.update();

        // Animate floating particles
        if (this.particles) {
            const positions = this.particles.geometry.attributes.position.array;
            for (let i = 1; i < positions.length; i += 3) {
                positions[i] += deltaTime * 0.18;
                if (positions[i] > 2.8) positions[i] = 0.1;
            }
            this.particles.geometry.attributes.position.needsUpdate = true;
        }

        this.renderer.render(this.scene, this.camera);
    }
}

window.GameScene = GameScene;
