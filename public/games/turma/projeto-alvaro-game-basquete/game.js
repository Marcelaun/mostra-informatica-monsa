/**
 * SLAM DUNK 3D - Ultimate Basketball Experience
 * Powered by Three.js & Web Audio API
 */

// --- Global Audio Synthesizer (Zero External Dependencies) ---
class SoundController {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.init();
    }

    init() {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
            this.ctx = new AudioContext();
        }
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playBounce(intensity = 1.0) {
        if (this.muted || !this.ctx) return;
        this.resume();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const now = this.ctx.currentTime;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(140 + Math.random() * 30, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.12);

        gain.gain.setValueAtTime(0.5 * intensity, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
    }

    playRim() {
        if (this.muted || !this.ctx) return;
        this.resume();
        const now = this.ctx.currentTime;
        [1600, 2400, 850].forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq + (Math.random() - 0.5) * 50, now);

            gain.gain.setValueAtTime(0.25 / (idx + 1), now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.36);
        });
    }

    playBackboard() {
        if (this.muted || !this.ctx) return;
        this.resume();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.18);

        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.22);
    }

    playSwish() {
        if (this.muted || !this.ctx) return;
        this.resume();
        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 0.35;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(2200, now);
        filter.frequency.exponentialRampToValueAtTime(700, now + 0.3);
        filter.Q.value = 3.0;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
    }

    playCheer() {
        if (this.muted || !this.ctx) return;
        this.resume();
        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 1.4;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, now);
        filter.frequency.linearRampToValueAtTime(1400, now + 0.4);
        filter.frequency.exponentialRampToValueAtTime(400, now + 1.4);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.35, now + 0.3);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
    }

    playBuzzer() {
        if (this.muted || !this.ctx) return;
        this.resume();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(110, now);

        gain.gain.setValueAtTime(0.4, now);
        gain.gain.setValueAtTime(0.4, now + 0.8);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 1.05);
    }

    playFireStreak() {
        if (this.muted || !this.ctx) return;
        this.resume();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.4);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.46);
    }
}

// --- Procedural Canvas Texture Generator ---
class TextureGenerator {
    static createCourtTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 2048;
        canvas.height = 2048;
        const ctx = canvas.getContext('2d');

        // Wooden Parquet Base
        ctx.fillStyle = '#b77943';
        ctx.fillRect(0, 0, 2048, 2048);

        // Wood Planks Pattern
        const plankHeight = 32;
        const plankWidth = 160;
        for (let y = 0; y < 2048; y += plankHeight) {
            const rowOffset = (Math.floor(y / plankHeight) % 3) * 55;
            for (let x = -plankWidth; x < 2048 + plankWidth; x += plankWidth) {
                const px = x + rowOffset;
                const shade = Math.floor(Math.random() * 25 - 12);
                ctx.fillStyle = `rgb(${183 + shade}, ${121 + shade}, ${67 + Math.floor(shade * 0.7)})`;
                ctx.fillRect(px, y, plankWidth - 2, plankHeight - 2);

                // Subtle plank grain lines
                ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
                ctx.fillRect(px, y + plankHeight / 2, plankWidth - 2, 1);
            }
        }

        // Court Inner Paint / Key Area
        ctx.fillStyle = '#8f2e21';
        // Free throw key
        ctx.fillRect(724, 1100, 600, 948);

        // White Court Lines (NBA standard layout proportions)
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 14;

        // Baseline and Boundary
        ctx.strokeRect(100, 100, 1848, 1848);

        // Free throw circle
        ctx.beginPath();
        ctx.arc(1024, 1100, 220, 0, Math.PI * 2);
        ctx.stroke();

        // 3-Point Line Arc
        ctx.beginPath();
        ctx.arc(1024, 1750, 750, Math.PI, 0, false);
        ctx.stroke();

        // Key border
        ctx.strokeRect(724, 1100, 600, 948);

        // Restricted Area Arc
        ctx.beginPath();
        ctx.arc(1024, 1750, 160, Math.PI, 0, false);
        ctx.stroke();

        // Half Court Circle & Line at the far end
        ctx.beginPath();
        ctx.moveTo(100, 300);
        ctx.lineTo(1948, 300);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(1024, 300, 240, 0, Math.PI);
        ctx.stroke();

        // Center court emblem
        ctx.fillStyle = 'rgba(255, 94, 19, 0.4)';
        ctx.beginPath();
        ctx.arc(1024, 300, 180, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 70px "Bebas Neue", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SLAM DUNK ARENA', 1024, 320);

        return new THREE.CanvasTexture(canvas);
    }

    static createBallTexture(skin = 'classic') {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        if (skin === 'classic') {
            ctx.fillStyle = '#e65c00';
            ctx.fillRect(0, 0, 1024, 512);

            // Pebble texture
            for (let i = 0; i < 15000; i++) {
                const x = Math.random() * 1024;
                const y = Math.random() * 512;
                ctx.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.08)';
                ctx.fillRect(x, y, 2, 2);
            }

            // Black rubber ribs
            ctx.strokeStyle = '#1a1a1a';
            ctx.lineWidth = 10;
        } else if (skin === 'cyber') {
            ctx.fillStyle = '#0f111a';
            ctx.fillRect(0, 0, 1024, 512);

            // Tech grid
            ctx.strokeStyle = 'rgba(0, 242, 254, 0.2)';
            ctx.lineWidth = 2;
            for (let x = 0; x < 1024; x += 32) {
                ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
            }

            // Neon cyan & magenta ribs
            ctx.strokeStyle = '#00f2fe';
            ctx.lineWidth = 12;
            ctx.shadowColor = '#00f2fe';
            ctx.shadowBlur = 15;
        } else if (skin === 'gold') {
            const grad = ctx.createLinearGradient(0, 0, 1024, 512);
            grad.addColorStop(0, '#f9d423');
            grad.addColorStop(0.5, '#ff4e50');
            grad.addColorStop(1, '#f9d423');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 1024, 512);

            ctx.strokeStyle = '#3a2002';
            ctx.lineWidth = 9;
        } else if (skin === 'magma') {
            ctx.fillStyle = '#220000';
            ctx.fillRect(0, 0, 1024, 512);

            // Magma cracks
            for (let i = 0; i < 40; i++) {
                ctx.strokeStyle = '#ff3c00';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.moveTo(Math.random() * 1024, Math.random() * 512);
                ctx.lineTo(Math.random() * 1024, Math.random() * 512);
                ctx.stroke();
            }

            ctx.strokeStyle = '#ffbb00';
            ctx.lineWidth = 12;
            ctx.shadowColor = '#ff3c00';
            ctx.shadowBlur = 18;
        }

        // Standard 8-panel basketball seams
        // Center horizontal seam
        ctx.beginPath();
        ctx.moveTo(0, 256);
        ctx.lineTo(1024, 256);
        ctx.stroke();

        // Vertical seam
        ctx.beginPath();
        ctx.moveTo(512, 0);
        ctx.lineTo(512, 512);
        ctx.stroke();

        // Curved side ribs
        ctx.beginPath();
        ctx.arc(256, 256, 170, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(768, 256, 170, 0, Math.PI * 2);
        ctx.stroke();

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.ClampToEdgeWrapping;
        return texture;
    }

    static createBackboardTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 700;
        const ctx = canvas.getContext('2d');

        // Clear acrylic with subtle glass reflection
        ctx.fillStyle = 'rgba(235, 245, 255, 0.85)';
        ctx.fillRect(0, 0, 1024, 700);

        // Outer white border
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 32;
        ctx.strokeRect(16, 16, 992, 668);

        // Shooter's inner target rectangle
        ctx.strokeStyle = '#ff3311';
        ctx.lineWidth = 26;
        ctx.strokeRect(330, 360, 364, 260);

        return new THREE.CanvasTexture(canvas);
    }
}

// --- Main Basketball Game Class ---
class BasketballGame {
    constructor() {
        this.container = document.getElementById('canvas-container');
        this.audio = new SoundController();

        // Game State
        this.score = 0;
        this.streak = 0;
        this.bestScore = parseInt(localStorage.getItem('slam_dunk_best') || '0', 10);
        this.gameMode = 'classic'; // 'classic', 'streak', 'world', 'moving', 'practice'
        this.currentSkin = 'classic';
        this.timeLeft = 60;
        this.timerInterval = null;
        this.isGameOver = false;
        this.totalShots = 0;
        this.totalBaskets = 0;
        this.totalSwishes = 0;
        this.highestStreak = 0;

        // Court & Positions
        this.worldSpots = [
            { x: -5.0, z: -4.0, label: 'Zona Morta Esq.' },
            { x: -3.5, z: -8.0, label: 'Ala Esquerda' },
            { x: 0.0, z: -10.5, label: 'Cabeça da Chave (3 Pts)' },
            { x: 3.5, z: -8.0, label: 'Ala Direita' },
            { x: 5.0, z: -4.0, label: 'Zona Morta Dir.' }
        ];
        this.currentSpotIndex = 2; // Default center
        this.ballInitialPos = new THREE.Vector3(0, 1.2, -8.0);

        // Hoop Dimensions & Coordinates
        this.hoopPos = new THREE.Vector3(0, 3.8, 0); // Rim center
        this.rimRadius = 0.52;
        this.rimTubeRadius = 0.035;
        this.ballRadius = 0.36;

        // Moving Hoop variables
        this.movingHoopSpeed = 1.6;
        this.movingHoopRange = 2.4;
        this.hoopBaseX = 0;

        // Camera Views
        this.cameraModes = ['player', 'follow', 'side', 'orbit'];
        this.currentCamIndex = 0;

        // Physics State
        this.ballVelocity = new THREE.Vector3();
        this.ballAngularVelocity = new THREE.Vector3();
        this.isBallInAir = false;
        this.hasBallScored = false;
        this.hasBallTouchedRimOrBackboard = false;
        this.gravity = -21.0;
        this.ballAirTime = 0;

        // Input & Drag Controls
        this.isDragging = false;
        this.dragStart = { x: 0, y: 0 };
        this.dragCurrent = { x: 0, y: 0 };
        this.mouseRay = new THREE.Raycaster();
        this.mousePos = new THREE.Vector2();

        // Particles System
        this.particles = [];
        this.confetti = [];

        // Dimension Mode ('3d' or '2d')
        this.dimension = '3d';
        this.game2d = (typeof Basketball2D !== 'undefined') ? new Basketball2D(this.audio) : null;

        this.initThree();
        this.buildScene();
        this.updateCameraPosition();
        this.initControls();
        this.setupUI();
        this.startTimer();

        // Game Loop
        this.clock = new THREE.Clock();
        this.animate = this.animate.bind(this);
        requestAnimationFrame(this.animate);
    }

    initThree() {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0c16);
        this.scene.fog = new THREE.FogExp2(0x0a0c16, 0.015);

        // Camera
        this.camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1000);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.15;
        this.container.appendChild(this.renderer.domElement);

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    buildScene() {
        // --- 1. Lighting ---
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
        this.scene.add(ambientLight);

        // Key Overhead Stadium Spotlight
        this.spotLight = new THREE.SpotLight(0xfff5e6, 1.8);
        this.spotLight.position.set(0, 16, -6);
        this.spotLight.angle = Math.PI / 3;
        this.spotLight.penumbra = 0.5;
        this.spotLight.castShadow = true;
        this.spotLight.shadow.mapSize.width = 2048;
        this.spotLight.shadow.mapSize.height = 2048;
        this.spotLight.shadow.camera.near = 4;
        this.spotLight.shadow.camera.far = 30;
        this.spotLight.shadow.bias = -0.0005;
        this.scene.add(this.spotLight);

        // Rim Light for cinematic look
        const cyanRimLight = new THREE.DirectionalLight(0x00f2fe, 0.5);
        cyanRimLight.position.set(-15, 10, -10);
        this.scene.add(cyanRimLight);

        const goldRimLight = new THREE.DirectionalLight(0xffa500, 0.5);
        goldRimLight.position.set(15, 10, -10);
        this.scene.add(goldRimLight);

        // Hoop Highlight Light
        this.hoopLight = new THREE.PointLight(0xff8822, 1.2, 8);
        this.hoopLight.position.set(0, 4.2, 0.2);
        this.scene.add(this.hoopLight);

        // --- 2. Court Floor ---
        const courtGeo = new THREE.PlaneGeometry(28, 28);
        const courtTex = TextureGenerator.createCourtTexture();
        courtTex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
        const courtMat = new THREE.MeshStandardMaterial({
            map: courtTex,
            roughness: 0.35,
            metalness: 0.05
        });
        this.courtFloor = new THREE.Mesh(courtGeo, courtMat);
        this.courtFloor.rotation.x = -Math.PI / 2;
        this.courtFloor.receiveShadow = true;
        this.scene.add(this.courtFloor);

        // --- 3. Basketball Hoop Group ---
        this.hoopGroup = new THREE.Group();
        this.hoopGroup.position.copy(this.hoopPos);

        // Backboard
        const backboardWidth = 2.4;
        const backboardHeight = 1.6;
        const backboardGeo = new THREE.BoxGeometry(backboardWidth, backboardHeight, 0.06);
        const backboardTex = TextureGenerator.createBackboardTexture();
        const backboardMat = new THREE.MeshStandardMaterial({
            map: backboardTex,
            roughness: 0.1,
            metalness: 0.1,
            transparent: true,
            opacity: 0.92
        });
        this.backboardMesh = new THREE.Mesh(backboardGeo, backboardMat);
        this.backboardMesh.position.set(0, 0.45, 0.42);
        this.backboardMesh.castShadow = true;
        this.backboardMesh.receiveShadow = true;
        this.hoopGroup.add(this.backboardMesh);

        // Metal Rim (Torus)
        const rimGeo = new THREE.TorusGeometry(this.rimRadius, this.rimTubeRadius, 16, 36);
        const rimMat = new THREE.MeshStandardMaterial({
            color: 0xff4500,
            roughness: 0.2,
            metalness: 0.8
        });
        this.rimMesh = new THREE.Mesh(rimGeo, rimMat);
        this.rimMesh.rotation.x = Math.PI / 2;
        this.rimMesh.position.set(0, 0, 0);
        this.rimMesh.castShadow = true;
        this.hoopGroup.add(this.rimMesh);

        // Rim Mounting Bracket
        const mountGeo = new THREE.BoxGeometry(0.2, 0.1, 0.35);
        const mountMesh = new THREE.Mesh(mountGeo, rimMat);
        mountMesh.position.set(0, 0, 0.22);
        mountMesh.castShadow = true;
        this.hoopGroup.add(mountMesh);

        // Basketball Dynamic Net
        this.buildNet();

        // Heavy Support Pole (Stanchion)
        const stanchionMat = new THREE.MeshStandardMaterial({ color: 0x181c2e, roughness: 0.5, metalness: 0.3 });
        const poleGeo = new THREE.CylinderGeometry(0.12, 0.15, 4.8, 16);
        const poleMesh = new THREE.Mesh(poleGeo, stanchionMat);
        poleMesh.position.set(0, -1.4, 1.4);
        poleMesh.castShadow = true;
        this.hoopGroup.add(poleMesh);

        // Angled Arm to Backboard
        const armGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.4, 12);
        const armMesh = new THREE.Mesh(armGeo, stanchionMat);
        armMesh.rotation.x = -Math.PI / 4;
        armMesh.position.set(0, 0.4, 0.9);
        this.hoopGroup.add(armMesh);

        // Padded Base
        const padGeo = new THREE.BoxGeometry(1.2, 1.2, 1.4);
        const padMat = new THREE.MeshStandardMaterial({ color: 0x0055ff, roughness: 0.6 });
        const padMesh = new THREE.Mesh(padGeo, padMat);
        padMesh.position.set(0, -3.2, 1.4);
        padMesh.castShadow = true;
        this.hoopGroup.add(padMesh);

        this.scene.add(this.hoopGroup);

        // --- 4. Basketball Sphere ---
        const ballGeo = new THREE.SphereGeometry(this.ballRadius, 32, 32);
        this.ballMat = new THREE.MeshStandardMaterial({
            map: TextureGenerator.createBallTexture(this.currentSkin),
            roughness: 0.6,
            metalness: 0.1
        });
        this.ballMesh = new THREE.Mesh(ballGeo, this.ballMat);
        this.ballMesh.castShadow = true;
        this.ballMesh.receiveShadow = true;
        this.scene.add(this.ballMesh);

        // Reset ball position
        this.resetBall();

        // --- 5. Holographic Aim Trajectory Arc ---
        const trajPoints = [];
        for (let i = 0; i < 30; i++) trajPoints.push(new THREE.Vector3());
        const trajGeo = new THREE.BufferGeometry().setFromPoints(trajPoints);
        const trajMat = new THREE.LineDashedMaterial({
            color: 0x00f2fe,
            dashSize: 0.25,
            gapSize: 0.15,
            linewidth: 3,
            transparent: true,
            opacity: 0.8
        });
        this.trajectoryLine = new THREE.Line(trajGeo, trajMat);
        this.trajectoryLine.computeLineDistances();
        this.trajectoryLine.visible = false;
        this.scene.add(this.trajectoryLine);

        // --- 6. Stadium Atmosphere & Stands ---
        this.buildStadiumArena();
    }

    buildNet() {
        // Segmented Dynamic Net Mesh
        const netGeo = new THREE.CylinderGeometry(this.rimRadius * 0.96, this.rimRadius * 0.55, 0.95, 18, 8, true);
        const netCanvas = document.createElement('canvas');
        netCanvas.width = 128;
        netCanvas.height = 128;
        const nctx = netCanvas.getContext('2d');
        nctx.strokeStyle = '#ffffff';
        nctx.lineWidth = 4;
        for (let i = 0; i < 128; i += 16) {
            nctx.beginPath(); nctx.moveTo(i, 0); nctx.lineTo(i + 32, 128); nctx.stroke();
            nctx.beginPath(); nctx.moveTo(i, 128); nctx.lineTo(i + 32, 0); nctx.stroke();
        }
        const netTexture = new THREE.CanvasTexture(netCanvas);
        netTexture.wrapS = THREE.RepeatWrapping;
        netTexture.wrapT = THREE.RepeatWrapping;
        netTexture.repeat.set(4, 2);

        const netMat = new THREE.MeshStandardMaterial({
            map: netTexture,
            color: 0xffffff,
            transparent: true,
            opacity: 0.95,
            side: THREE.DoubleSide,
            roughness: 0.8
        });

        this.netMesh = new THREE.Mesh(netGeo, netMat);
        this.netMesh.position.set(0, -0.48, 0);
        this.hoopGroup.add(this.netMesh);
        this.netOriginalVertices = netGeo.attributes.position.clone();
        this.netWave = 0;
    }

    buildStadiumArena() {
        // Bleachers around court
        const bleachersMat = new THREE.MeshStandardMaterial({ color: 0x121422, roughness: 0.8 });
        for (let step = 1; step <= 8; step++) {
            const stepGeo = new THREE.BoxGeometry(32 + step * 1.5, 0.6, 2);
            const stepMesh = new THREE.Mesh(stepGeo, bleachersMat);
            stepMesh.position.set(0, step * 0.6, 5 + step * 1.5);
            stepMesh.receiveShadow = true;
            this.scene.add(stepMesh);
        }

        // Suspended Jumbotron Screen
        const jumbotronGeo = new THREE.BoxGeometry(4.8, 2.6, 4.8);
        const jumbotronCanvas = document.createElement('canvas');
        jumbotronCanvas.width = 512;
        jumbotronCanvas.height = 256;
        this.jumboCtx = jumbotronCanvas.getContext('2d');
        this.updateJumbotronCanvas();
        this.jumboTex = new THREE.CanvasTexture(jumbotronCanvas);

        const jumboMat = new THREE.MeshBasicMaterial({ map: this.jumboTex });
        const jumboMesh = new THREE.Mesh(jumbotronGeo, jumboMat);
        jumboMesh.position.set(0, 10.5, -4);
        this.scene.add(jumboMesh);
    }

    updateJumbotronCanvas(text = null) {
        if (!this.jumboCtx) return;
        this.jumboCtx.fillStyle = '#050711';
        this.jumboCtx.fillRect(0, 0, 512, 256);

        // Header
        this.jumboCtx.fillStyle = '#ff5e13';
        this.jumboCtx.font = 'bold 36px "Bebas Neue", sans-serif';
        this.jumboCtx.textAlign = 'center';
        this.jumboCtx.fillText('★ SLAM DUNK ARENA ★', 256, 48);

        // Center dynamic message
        if (text) {
            this.jumboCtx.fillStyle = '#ffbe0b';
            this.jumboCtx.font = 'bold 50px "Bebas Neue", sans-serif';
            this.jumboCtx.fillText(text, 256, 140);
        } else {
            this.jumboCtx.fillStyle = '#ffffff';
            this.jumboCtx.font = 'bold 38px "Bebas Neue", sans-serif';
            this.jumboCtx.fillText(`PONTOS: ${this.score}`, 256, 120);

            this.jumboCtx.fillStyle = '#00f2fe';
            this.jumboCtx.font = '26px "Outfit", sans-serif';
            this.jumboCtx.fillText(`COMBO: x${this.streak} | RECORDE: ${this.bestScore}`, 256, 180);
        }

        if (this.jumboTex) this.jumboTex.needsUpdate = true;
    }

    resetBall() {
        this.isBallInAir = false;
        this.hasBallScored = false;
        this.hasBallTouchedRimOrBackboard = false;
        this.ballAirTime = 0;
        this.ballVelocity.set(0, 0, 0);
        this.ballAngularVelocity.set(0, 0, 0);

        // Update initial spot based on game mode
        if (this.gameMode === 'world') {
            const spot = this.worldSpots[this.currentSpotIndex];
            this.ballInitialPos.set(spot.x, 1.2, spot.z);
        } else {
            this.ballInitialPos.set(0, 1.2, -8.0);
        }

        this.ballMesh.position.copy(this.ballInitialPos);
        this.ballMesh.rotation.set(0, 0, 0);

        if (this.currentCamIndex === 0) {
            this.updateCameraPosition();
        }
    }

    initControls() {
        // Drag to Shoot Events (Mouse & Touch)
        const onPointerDown = (clientX, clientY) => {
            if (this.isBallInAir || this.isGameOver) return;
            this.isDragging = true;
            this.dragStart = { x: clientX, y: clientY };
            this.dragCurrent = { x: clientX, y: clientY };
            this.container.classList.add('grabbing');
            this.trajectoryLine.visible = true;
            this.audio.resume();
        };

        const onPointerMove = (clientX, clientY) => {
            if (!this.isDragging) return;
            this.dragCurrent = { x: clientX, y: clientY };
            this.updateAimTrajectory();
        };

        const onPointerUp = () => {
            if (!this.isDragging) return;
            this.isDragging = false;
            this.container.classList.remove('grabbing');
            this.trajectoryLine.visible = false;
            this.shootBallFromDrag();
        };

        // Desktop Mouse Listeners
        this.container.addEventListener('mousedown', (e) => onPointerDown(e.clientX, e.clientY));
        window.addEventListener('mousemove', (e) => onPointerMove(e.clientX, e.clientY));
        window.addEventListener('mouseup', onPointerUp);

        // Touch Listeners for Mobile / Tablets
        this.container.addEventListener('touchstart', (e) => {
            if (e.touches.length > 0) {
                onPointerDown(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, { passive: false });

        window.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0) {
                onPointerMove(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, { passive: false });

        window.addEventListener('touchend', onPointerUp);

        // Keyboard Shortcuts
        window.addEventListener('keydown', (e) => {
            if (e.code === 'KeyC') this.switchCamera();
            if (e.code === 'KeyR') this.restartGame();
            if (e.code === 'KeyM') this.toggleSound();
        });
    }

    calculateShotVelocity() {
        const dx = this.dragStart.x - this.dragCurrent.x;
        const dy = this.dragStart.y - this.dragCurrent.y; // positive when dragging downward / backward

        // Base launch physics tuning
        // If user pulls back (slingshot style): dy is positive
        const pullDistance = Math.hypot(dx, dy);
        const minPull = 15;
        if (pullDistance < minPull) return null;

        // Sensitivities
        const powerFactor = Math.min(pullDistance / 240, 1.4);
        const forwardVel = (9.2 + powerFactor * 5.8);
        const upwardVel = (7.5 + powerFactor * 5.2);
        const lateralVel = (-dx / 85);

        return new THREE.Vector3(lateralVel, upwardVel, forwardVel);
    }

    updateAimTrajectory() {
        const v = this.calculateShotVelocity();
        if (!v) {
            this.trajectoryLine.visible = false;
            return;
        }
        this.trajectoryLine.visible = true;

        const points = [];
        const simPos = this.ballInitialPos.clone();
        const simVel = v.clone();
        const dt = 0.05;

        for (let i = 0; i < 30; i++) {
            points.push(simPos.clone());
            simPos.x += simVel.x * dt;
            simPos.y += simVel.y * dt;
            simPos.z += simVel.z * dt;
            simVel.y += this.gravity * dt;
        }

        this.trajectoryLine.geometry.setFromPoints(points);
        this.trajectoryLine.geometry.attributes.position.needsUpdate = true;
        this.trajectoryLine.computeLineDistances();
    }

    shootBallFromDrag() {
        const vel = this.calculateShotVelocity();
        if (!vel) return;

        this.totalShots++;
        this.isBallInAir = true;
        this.ballVelocity.copy(vel);
        // Backspin angular velocity
        this.ballAngularVelocity.set(-14.0, 0, (Math.random() - 0.5) * 4);

        // Audio feedback on release
        this.audio.playBounce(0.3);
    }

    setupUI() {
        // UI Scoreboard Elements
        this.scoreValEl = document.getElementById('score-val');
        this.streakValEl = document.getElementById('streak-val');
        this.timerValEl = document.getElementById('timer-val');
        this.timerBoxEl = document.getElementById('timer-box');
        this.bestValEl = document.getElementById('best-val');
        this.fireIconEl = document.getElementById('fire-icon');
        this.feedbackContainer = document.getElementById('feedback-container');

        this.bestValEl.textContent = this.bestScore;

        // Camera Button
        const btnCam = document.getElementById('btn-camera');
        const camLabel = document.getElementById('camera-label');
        const camNames = ['3ª Pessoa', 'Ação', 'Lateral TV', 'Órbita'];
        btnCam.addEventListener('click', () => {
            this.switchCamera();
            camLabel.textContent = camNames[this.currentCamIndex];
        });

        // Sound Button
        const btnSound = document.getElementById('btn-sound');
        const soundIcon = document.getElementById('sound-icon');
        btnSound.addEventListener('click', () => {
            this.toggleSound();
            soundIcon.textContent = this.audio.muted ? '🔇' : '🔊';
        });

        // Restart Button
        document.getElementById('btn-restart').addEventListener('click', () => this.restartGame());

        // Help Modal
        const helpModal = document.getElementById('help-modal');
        document.getElementById('btn-help').addEventListener('click', () => helpModal.classList.remove('hidden'));
        document.getElementById('btn-close-modal').addEventListener('click', () => helpModal.classList.add('hidden'));
        document.getElementById('btn-start-playing').addEventListener('click', () => helpModal.classList.add('hidden'));

        // Game Over Modal
        document.getElementById('btn-play-again').addEventListener('click', () => {
            document.getElementById('gameover-modal').classList.add('hidden');
            this.restartGame();
        });

        // Mode Selector Pills
        const modePills = document.querySelectorAll('.mode-pill');
        modePills.forEach(pill => {
            pill.addEventListener('click', () => {
                modePills.forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                this.setGameMode(pill.getAttribute('data-mode'));
            });
        });

        // Ball Skins Selector
        const skinBtns = document.querySelectorAll('.skin-btn');
        skinBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                skinBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.setBallSkin(btn.getAttribute('data-skin'));
            });
        });

        // 3D / 2D Dimension Toggle Button
        const btnDimension = document.getElementById('btn-dimension');
        if (btnDimension) {
            btnDimension.addEventListener('click', () => {
                const nextDim = this.dimension === '3d' ? '2d' : '3d';
                this.setDimension(nextDim);
            });
        }
    }

    setDimension(dim) {
        this.dimension = dim;
        const container3d = document.getElementById('canvas-container');
        const dimLabel = document.getElementById('dimension-label');
        const dimIcon = document.getElementById('dimension-icon');
        const btnCamera = document.getElementById('btn-camera');
        const dragHint = document.getElementById('drag-hint');

        if (dim === '2d') {
            container3d.style.display = 'none';
            if (btnCamera) btnCamera.style.display = 'none';
            if (dimLabel) dimLabel.textContent = '2D';
            if (dimIcon) dimIcon.textContent = '🕹️';
            if (dragHint) {
                if (this.gameMode === 'match2d') {
                    dragHint.innerHTML = '<span class="pulse-icon">🎮</span><span>Mova-se com A/D (ou ◀ ▶), Pulo (W/Espaço), Chute (J), Passe (K)!</span>';
                } else {
                    dragHint.innerHTML = '<span class="pulse-icon">👆</span><span>Arraste e solte para arremessar na cesta 2D!</span>';
                }
            }
            if (this.game2d) this.game2d.start();
        } else {
            if (this.game2d) this.game2d.stop();
            container3d.style.display = 'block';
            if (btnCamera) btnCamera.style.display = 'flex';
            if (dimLabel) dimLabel.textContent = '3D';
            if (dimIcon) dimIcon.textContent = '🎮';
            if (dragHint) {
                dragHint.innerHTML = '<span class="pulse-icon">👆</span><span>Arraste a bola para trás e solte para arremessar!</span>';
            }
        }
    }

    setBallSkin(skin) {
        this.currentSkin = skin;
        this.ballMat.map = TextureGenerator.createBallTexture(skin);
        this.ballMat.needsUpdate = true;
    }

    setGameMode(mode) {
        if (mode === 'match2d') {
            this.gameMode = 'match2d';
            this.setDimension('2d');
            if (this.game2d) this.game2d.setSubMode('match');
            const timerBox = document.getElementById('timer-box');
            if (timerBox) timerBox.style.display = 'none';
            return;
        } else if (mode === 'arcade2d') {
            this.gameMode = 'arcade2d';
            this.setDimension('2d');
            if (this.game2d) this.game2d.setSubMode('arcade');
            const timerBox = document.getElementById('timer-box');
            if (timerBox) timerBox.style.display = 'none';
            return;
        } else if (this.dimension === '2d') {
            this.setDimension('3d');
        }

        this.gameMode = mode;
        this.restartGame();

        const timerBox = document.getElementById('timer-box');
        const timerLabel = document.getElementById('timer-label');

        if (mode === 'classic') {
            timerBox.style.display = 'flex';
            timerLabel.textContent = 'TEMPO';
        } else if (mode === 'streak') {
            timerBox.style.display = 'flex';
            timerLabel.textContent = 'VIDAS';
            this.timerValEl.textContent = '❤️❤️❤️';
        } else if (mode === 'world') {
            timerBox.style.display = 'flex';
            timerLabel.textContent = 'ZONA';
            this.timerValEl.textContent = `${this.currentSpotIndex + 1}/5`;
        } else {
            timerBox.style.display = 'none';
        }
    }

    switchCamera() {
        this.currentCamIndex = (this.currentCamIndex + 1) % this.cameraModes.length;
        this.updateCameraPosition();
    }

    toggleSound() {
        this.audio.muted = !this.audio.muted;
    }

    updateCameraPosition() {
        if (!this.camera) return;
        const mode = this.cameraModes[this.currentCamIndex];
        const hoopX = this.hoopGroup ? this.hoopGroup.position.x : 0;
        const hoopY = this.hoopGroup ? this.hoopGroup.position.y : 3.8;
        const hoopZ = this.hoopGroup ? this.hoopGroup.position.z : 0;

        if (mode === 'player') {
            // Player viewpoint behind current ball spot
            const bx = this.ballInitialPos ? this.ballInitialPos.x : 0;
            const bz = this.ballInitialPos ? this.ballInitialPos.z : -8.0;
            this.camera.position.set(bx * 0.7, 2.8, bz - 3.8);
            this.camera.lookAt(hoopX * 0.5, 3.6, hoopZ + 0.4);
        } else if (mode === 'follow') {
            if (this.isBallInAir && this.ballMesh) {
                this.camera.position.lerp(new THREE.Vector3(this.ballMesh.position.x * 0.6, this.ballMesh.position.y + 1.2, this.ballMesh.position.z - 3.2), 0.1);
                this.camera.lookAt(hoopX, hoopY, hoopZ);
            } else {
                this.camera.position.set(0, 2.5, -11.5);
                this.camera.lookAt(hoopX, hoopY, hoopZ);
            }
        } else if (mode === 'side') {
            this.camera.position.set(-11.0, 4.5, -4.0);
            this.camera.lookAt(hoopX, 3.5, hoopZ);
        } else if (mode === 'orbit') {
            this.camera.position.set(8.5, 6.0, 6.0);
            this.camera.lookAt(hoopX, 3.2, hoopZ);
        }
    }

    startTimer() {
        clearInterval(this.timerInterval);
        this.timeLeft = 60;
        this.isGameOver = false;

        if (this.gameMode === 'classic') {
            this.timerValEl.textContent = `${this.timeLeft}s`;
            this.timerInterval = setInterval(() => {
                this.timeLeft--;
                this.timerValEl.textContent = `${this.timeLeft}s`;

                if (this.timeLeft <= 10) {
                    this.timerBoxEl.classList.add('danger');
                } else {
                    this.timerBoxEl.classList.remove('danger');
                }

                if (this.timeLeft <= 0) {
                    clearInterval(this.timerInterval);
                    this.triggerGameOver();
                }
            }, 1000);
        }
    }

    triggerGameOver() {
        this.isGameOver = true;
        this.audio.playBuzzer();
        this.updateJumbotronCanvas('FIM DE JOGO!');

        const modal = document.getElementById('gameover-modal');
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('final-baskets').textContent = this.totalBaskets;
        const acc = this.totalShots > 0 ? Math.round((this.totalBaskets / this.totalShots) * 100) : 0;
        document.getElementById('final-accuracy').textContent = `${acc}%`;
        document.getElementById('final-streak').textContent = this.highestStreak;
        document.getElementById('final-swish').textContent = this.totalSwishes;

        const newRecordBadge = document.getElementById('new-record-badge');
        if (this.score > this.bestScore) {
            this.bestScore = this.score;
            localStorage.setItem('slam_dunk_best', this.bestScore);
            this.bestValEl.textContent = this.bestScore;
            newRecordBadge.classList.remove('hidden');
        } else {
            newRecordBadge.classList.add('hidden');
        }

        modal.classList.remove('hidden');
    }

    restartGame() {
        this.score = 0;
        this.streak = 0;
        this.totalShots = 0;
        this.totalBaskets = 0;
        this.totalSwishes = 0;
        this.highestStreak = 0;
        this.currentSpotIndex = 2;

        this.scoreValEl.textContent = '0';
        this.streakValEl.textContent = '0';
        this.fireIconEl.classList.remove('active');
        this.timerBoxEl.classList.remove('danger');
        document.getElementById('gameover-modal').classList.add('hidden');

        this.updateJumbotronCanvas();
        this.resetBall();
        this.startTimer();
    }

    showFeedback(text, type = 'points') {
        const pop = document.createElement('div');
        pop.className = `feedback-pop ${type}`;
        pop.textContent = text;
        this.feedbackContainer.appendChild(pop);

        setTimeout(() => {
            if (pop.parentNode) pop.parentNode.removeChild(pop);
        }, 1200);
    }

    spawnConfetti() {
        const colors = [0xff5e13, 0xffbe0b, 0x00f2fe, 0xff0844, 0xffffff];
        for (let i = 0; i < 45; i++) {
            const size = 0.08 + Math.random() * 0.08;
            const geo = new THREE.PlaneGeometry(size, size);
            const mat = new THREE.MeshBasicMaterial({
                color: colors[Math.floor(Math.random() * colors.length)],
                side: THREE.DoubleSide
            });
            const p = new THREE.Mesh(geo, mat);
            p.position.set(
                this.hoopGroup.position.x + (Math.random() - 0.5) * 1.5,
                this.hoopGroup.position.y + 0.3 + Math.random() * 0.8,
                this.hoopGroup.position.z + (Math.random() - 0.5) * 1.5
            );
            p.velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 4.5,
                3.5 + Math.random() * 4.0,
                (Math.random() - 0.5) * 4.5
            );
            p.rotSpeed = new THREE.Vector3(Math.random() * 10, Math.random() * 10, Math.random() * 10);
            this.scene.add(p);
            this.confetti.push(p);
        }
    }

    spawnBallTrail() {
        if (!this.isBallInAir) return;
        const isMagma = this.currentSkin === 'magma' || this.streak >= 3;
        const count = isMagma ? 2 : 1;

        for (let i = 0; i < count; i++) {
            const size = isMagma ? 0.12 : 0.06;
            const geo = new THREE.SphereGeometry(size, 8, 8);
            const color = isMagma ? (Math.random() > 0.5 ? 0xff3c00 : 0xffbe0b) : 0x00f2fe;
            const mat = new THREE.MeshBasicMaterial({
                color: color,
                transparent: true,
                opacity: 0.8
            });
            const p = new THREE.Mesh(geo, mat);
            p.position.copy(this.ballMesh.position);
            p.position.add(new THREE.Vector3((Math.random() - 0.5) * 0.1, (Math.random() - 0.5) * 0.1, (Math.random() - 0.5) * 0.1));
            p.scaleSpeed = 0.92;
            this.scene.add(p);
            this.particles.push(p);
        }
    }

    checkBasketScore() {
        if (this.hasBallScored) return;

        const hoopX = this.hoopGroup.position.x;
        const hoopY = this.hoopGroup.position.y;
        const hoopZ = this.hoopGroup.position.z;

        const distXZ = Math.hypot(this.ballMesh.position.x - hoopX, this.ballMesh.position.z - hoopZ);

        // Cylinder check: ball passing downward through rim
        if (distXZ < (this.rimRadius - 0.06)) {
            const prevY = this.ballMesh.position.y - this.ballVelocity.y * 0.016;
            const currY = this.ballMesh.position.y;

            if (prevY >= hoopY && currY < hoopY && this.ballVelocity.y < 0) {
                // CESTA REGISTRADA!
                this.hasBallScored = true;
                this.totalBaskets++;

                const isSwish = !this.hasBallTouchedRimOrBackboard;
                let points = 2;

                // Check if shot was from 3-point zone
                const shotDist = Math.hypot(this.ballInitialPos.x, this.ballInitialPos.z);
                if (shotDist > 9.0) points = 3;

                if (isSwish) {
                    points += 3;
                    this.totalSwishes++;
                    this.showFeedback('SWISH! SÓ REDE! 🔥 +5', 'swish');
                    this.audio.playSwish();
                } else {
                    this.showFeedback(`CESTA! +${points}`, 'points');
                    this.audio.playSwish();
                }

                // Combo Multiplier
                this.streak++;
                if (this.streak > this.highestStreak) this.highestStreak = this.streak;
                if (this.streak >= 3) {
                    this.fireIconEl.classList.add('active');
                    this.showFeedback(`ON FIRE! x${this.streak} 🔥`, 'streak');
                    this.audio.playFireStreak();
                }

                this.score += points * (this.streak >= 3 ? 2 : 1);
                this.scoreValEl.textContent = this.score;
                this.streakValEl.textContent = this.streak;

                this.audio.playCheer();
                this.spawnConfetti();
                this.updateJumbotronCanvas(`CESTA! +${points}`);

                // Net dynamic flare
                this.netWave = 1.0;

                // World mode spot advance
                if (this.gameMode === 'world') {
                    this.currentSpotIndex = (this.currentSpotIndex + 1) % this.worldSpots.length;
                    this.timerValEl.textContent = `${this.currentSpotIndex + 1}/5`;
                }
            }
        }
    }

    updatePhysics(delta) {
        if (!this.isBallInAir) return;

        this.ballAirTime += delta;
        this.spawnBallTrail();

        // Integrate Velocity & Position
        this.ballVelocity.y += this.gravity * delta;
        this.ballMesh.position.x += this.ballVelocity.x * delta;
        this.ballMesh.position.y += this.ballVelocity.y * delta;
        this.ballMesh.position.z += this.ballVelocity.z * delta;

        // Ball Rotation
        this.ballMesh.rotation.x += this.ballAngularVelocity.x * delta;
        this.ballMesh.rotation.y += this.ballAngularVelocity.y * delta;
        this.ballMesh.rotation.z += this.ballAngularVelocity.z * delta;

        // 1. Floor Collision
        if (this.ballMesh.position.y <= this.ballRadius) {
            this.ballMesh.position.y = this.ballRadius;
            this.ballVelocity.y = -this.ballVelocity.y * 0.72;
            this.ballVelocity.x *= 0.85;
            this.ballVelocity.z *= 0.85;
            this.audio.playBounce(Math.min(Math.abs(this.ballVelocity.y) / 8, 1));

            // If ball bounces on floor without scoring, handle miss
            if (this.ballAirTime > 0.8 && !this.hasBallScored) {
                if (this.gameMode === 'streak') {
                    this.streak = 0;
                    this.streakValEl.textContent = '0';
                    this.fireIconEl.classList.remove('active');
                    this.showFeedback('ERROU! ❌', 'streak');
                }
            }

            // Reset after rolling / bouncing out
            if (this.ballAirTime > 2.2) {
                this.resetBall();
            }
        }

        // 2. Backboard Collision
        const hoopX = this.hoopGroup.position.x;
        const bbZ = this.hoopGroup.position.z + 0.42;
        const bbYMin = this.hoopGroup.position.y - 0.35;
        const bbYMax = this.hoopGroup.position.y + 1.25;
        const bbHalfWidth = 1.2;

        if (Math.abs(this.ballMesh.position.x - hoopX) < (bbHalfWidth + this.ballRadius)) {
            if (this.ballMesh.position.y >= bbYMin && this.ballMesh.position.y <= bbYMax) {
                if (this.ballMesh.position.z + this.ballRadius >= bbZ && this.ballMesh.position.z - this.ballRadius <= bbZ + 0.08) {
                    if (this.ballVelocity.z > 0) {
                        this.ballVelocity.z = -this.ballVelocity.z * 0.65;
                        this.ballMesh.position.z = bbZ - this.ballRadius - 0.01;
                        this.hasBallTouchedRimOrBackboard = true;
                        this.audio.playBackboard();
                    }
                }
            }
        }

        // 3. Rim Ring Collision
        const hoopY = this.hoopGroup.position.y;
        const hoopZ = this.hoopGroup.position.z;
        const distToRimCenter = Math.hypot(this.ballMesh.position.x - hoopX, this.ballMesh.position.z - hoopZ);

        if (Math.abs(this.ballMesh.position.y - hoopY) < (this.ballRadius + this.rimTubeRadius)) {
            const rimDistDiff = Math.abs(distToRimCenter - this.rimRadius);
            if (rimDistDiff < (this.ballRadius + this.rimTubeRadius * 2)) {
                // Ball hits the rim wire
                const angle = Math.atan2(this.ballMesh.position.z - hoopZ, this.ballMesh.position.x - hoopX);
                const normal = new THREE.Vector3(Math.cos(angle), 0.5, Math.sin(angle)).normalize();

                const dot = this.ballVelocity.dot(normal);
                if (dot < 0) {
                    this.ballVelocity.sub(normal.multiplyScalar(2 * dot * 0.7));
                    this.hasBallTouchedRimOrBackboard = true;
                    this.audio.playRim();
                }
            }
        }

        // 4. Basket Detector
        this.checkBasketScore();

        // Out of bounds / timeout reset
        if (this.ballMesh.position.z > 8 || this.ballMesh.position.z < -18 || this.ballMesh.position.x > 14 || this.ballMesh.position.x < -14) {
            this.resetBall();
        }
    }

    updateMovingHoop(delta) {
        if (this.gameMode === 'moving') {
            const time = this.clock.getElapsedTime();
            this.hoopGroup.position.x = Math.sin(time * this.movingHoopSpeed) * this.movingHoopRange;
        } else {
            this.hoopGroup.position.x = 0;
        }
    }

    updateNetAnimation(delta) {
        if (!this.netMesh) return;
        if (this.netWave > 0.01) {
            this.netWave *= 0.94;
            const posAttr = this.netMesh.geometry.attributes.position;
            const origAttr = this.netOriginalVertices;

            for (let i = 0; i < posAttr.count; i++) {
                const oy = origAttr.getY(i);
                if (oy < -0.3) {
                    const waveOffset = Math.sin(this.clock.getElapsedTime() * 25 + i) * 0.08 * this.netWave;
                    posAttr.setX(i, origAttr.getX(i) + waveOffset);
                    posAttr.setZ(i, origAttr.getZ(i) + waveOffset);
                }
            }
            posAttr.needsUpdate = true;
        }
    }

    updateParticles(delta) {
        // Trail particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.scale.multiplyScalar(p.scaleSpeed);
            p.material.opacity *= 0.92;
            if (p.material.opacity < 0.05 || p.scale.x < 0.01) {
                this.scene.remove(p);
                this.particles.splice(i, 1);
            }
        }

        // Confetti particles
        for (let i = this.confetti.length - 1; i >= 0; i--) {
            const c = this.confetti[i];
            c.velocity.y += this.gravity * 0.4 * delta;
            c.position.addScaledVector(c.velocity, delta);
            c.rotation.x += c.rotSpeed.x * delta;
            c.rotation.y += c.rotSpeed.y * delta;

            if (c.position.y <= 0) {
                this.scene.remove(c);
                this.confetti.splice(i, 1);
            }
        }
    }

    animate() {
        requestAnimationFrame(this.animate);
        const delta = Math.min(this.clock.getDelta(), 0.05);

        this.updateMovingHoop(delta);
        this.updatePhysics(delta);
        this.updateNetAnimation(delta);
        this.updateParticles(delta);

        if (this.currentCamIndex === 1 && this.isBallInAir) {
            this.updateCameraPosition();
        }

        this.renderer.render(this.scene, this.camera);
    }
}

// Start Game on Window Load
window.addEventListener('DOMContentLoaded', () => {
    window.gameInstance = new BasketballGame();
});
