/**
 * ===================================================================
 * CYBERDRIVE 3D: NEON HORIZON
 * Jogo de Corrida e Drift 3D em Three.js
 * ===================================================================
 */

(function () {
  'use strict';

  // --- CONFIGURAÇÃO GERAL & ESTADO ---
  const CONFIG = {
    trackWidth: 26,             // Largura da pista (metros)
    trackSegments: 400,         // Resolução da malha da pista
    numCheckpoints: 6,          // Quantidade de checkpoints
    totalLaps: 3,               // Voltas para vencer a corrida
    car: {
      maxSpeed: 68,             // Velocidade máxima normal (~245 km/h)
      maxNitroSpeed: 84,        // Velocidade com nitro (~302 km/h)
      reverseMaxSpeed: 16,      // Velocidade máxima em ré (~58 km/h)
      accel: 26,                // Taxa de aceleração m/s²
      nitroAccel: 40,           // Aceleração com nitro
      brake: 45,                // Taxa de frenagem m/s²
      coastFriction: 8.5,       // Desaceleração natural (atrito com ar/pista)
      steerRate: 2.6,           // Velocidade de giro das rodas
      maxSteer: 0.62,           // Ângulo máximo de esterçamento
      driftFriction: 0.94,      // Atrito lateral durante o drift
      normalFriction: 0.78,     // Atrito lateral normal (aderência)
      suspensionRoll: 0.12,     // Inclinação do chassi em curvas
      suspensionPitch: 0.08     // Inclinação do chassi ao acelerar/frear
    }
  };

  // Estado do Jogo
  const state = {
    started: false,
    raceFinished: false,
    audioMuted: false,
    cameraMode: 0, // 0: 3ª Pessoa (Chase), 1: Capô/Cockpit, 2: Aérea Arcade
    
    // Física do Carro
    speed: 0,             // Velocidade atual (m/s)
    steerAngle: 0,        // Ângulo atual do volante
    driftAngle: 0,        // Ângulo visual de derrapagem
    isDrifting: false,
    isNitro: false,
    nitroAmount: 100,     // 0 a 100%
    lateralVel: 0,        // Velocidade de escorregamento lateral
    currentGear: 1,
    rpm: 800,
    maxSpeedRecorded: 0,

    // Corrida & Tempos
    lap: 1,
    currentCheckpoint: 0,
    lastCheckpointTime: 0,
    raceStartTime: 0,
    currentLapStartTime: 0,
    lapTime: 0,
    bestLapTime: null,
    totalRaceTime: 0,
    checkpointsPassed: new Set(),

    // Sistema de Drift
    driftScore: 0,
    driftScoreCurrent: 0,
    driftMultiplier: 1.0,
    driftTimeout: null,

    // Customização
    bodyColor: '#00ffcc',
    underglowColor: '#00ffff',
    currentEnv: 'neon'
  };

  // Teclas Pressionadas
  const keys = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    handbrake: false,
    nitro: false
  };

  // Referências Three.js
  let scene, camera, renderer, clock;
  let carGroup, carBodyMesh, carUnderglowLight, headlights = [], taillightMesh;
  let wheelMeshes = [];
  let trackSpline, trackMesh, checkpoints = [];
  let particleSystems = {
    smoke: null,
    nitroFlames: null,
    sparks: null
  };
  let skyGroup, cityGroup, envLights = [];
  let skidMarks = [];
  let trackCenterline = [];
  let lastTrackIndex = 0;
  let lastCollisionSoundTime = 0;

  // =================================================================
  // 1. SINTETIZADOR DE ÁUDIO WEB AUDIO API (100% AUTÔNOMO)
  // =================================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.isReady = false;
      this.engineOsc = null;
      this.engineGain = null;
      this.engineFilter = null;
      this.screechNode = null;
      this.screechGain = null;
      this.nitroGain = null;
    }

    init() {
      if (this.isReady) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();

        // --- Sintetizador do Motor ---
        this.engineOsc = this.ctx.createOscillator();
        this.engineOsc.type = 'sawtooth';
        this.engineOsc.frequency.setValueAtTime(65, this.ctx.currentTime);

        this.engineFilter = this.ctx.createBiquadFilter();
        this.engineFilter.type = 'lowpass';
        this.engineFilter.frequency.setValueAtTime(350, this.ctx.currentTime);

        this.engineGain = this.ctx.createGain();
        this.engineGain.gain.setValueAtTime(0.04, this.ctx.currentTime);

        this.engineOsc.connect(this.engineFilter);
        this.engineFilter.connect(this.engineGain);
        this.engineGain.connect(this.ctx.destination);
        this.engineOsc.start();

        // --- Sintetizador de Guincho de Pneu (Drift White Noise) ---
        const bufferSize = this.ctx.sampleRate * 2;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const screechFilter = this.ctx.createBiquadFilter();
        screechFilter.type = 'bandpass';
        screechFilter.frequency.setValueAtTime(1400, this.ctx.currentTime);
        screechFilter.Q.setValueAtTime(3.5, this.ctx.currentTime);

        this.screechGain = this.ctx.createGain();
        this.screechGain.gain.setValueAtTime(0, this.ctx.currentTime);

        whiteNoise.connect(screechFilter);
        screechFilter.connect(this.screechGain);
        this.screechGain.connect(this.ctx.destination);
        whiteNoise.start();

        // --- Sintetizador de Nitro ---
        const nitroNoise = this.ctx.createBufferSource();
        nitroNoise.buffer = noiseBuffer;
        nitroNoise.loop = true;

        const nitroFilter = this.ctx.createBiquadFilter();
        nitroFilter.type = 'highpass';
        nitroFilter.frequency.setValueAtTime(800, this.ctx.currentTime);

        this.nitroGain = this.ctx.createGain();
        this.nitroGain.gain.setValueAtTime(0, this.ctx.currentTime);

        nitroNoise.connect(nitroFilter);
        nitroFilter.connect(this.nitroGain);
        this.nitroGain.connect(this.ctx.destination);
        nitroNoise.start();

        this.isReady = true;
      } catch (e) {
        console.warn('Web Audio API não pôde ser inicializada:', e);
      }
    }

    update(speedKmh, isDrifting, isNitro, throttle) {
      if (!this.isReady || state.audioMuted) return;

      const normSpeed = Math.min(speedKmh / 280, 1.0);
      
      // Frequência do motor: varia de 60Hz a 420Hz conforme RPM/Velocidade
      const baseFreq = 60 + normSpeed * 320 + (throttle ? 30 : 0);
      this.engineOsc.frequency.setTargetAtTime(baseFreq, this.ctx.currentTime, 0.05);

      // Filtro e ganho do motor
      const filterFreq = 300 + normSpeed * 1800 + (throttle ? 600 : 0);
      this.engineFilter.frequency.setTargetAtTime(filterFreq, this.ctx.currentTime, 0.08);
      this.engineGain.gain.setTargetAtTime(throttle ? 0.08 : 0.04, this.ctx.currentTime, 0.1);

      // Guincho de pneus no drift
      const targetScreech = isDrifting ? Math.min(0.12, (speedKmh / 160) * 0.12) : 0;
      this.screechGain.gain.setTargetAtTime(targetScreech, this.ctx.currentTime, 0.05);

      // Efeito de sopro do Nitro
      const targetNitro = isNitro ? 0.15 : 0;
      this.nitroGain.gain.setTargetAtTime(targetNitro, this.ctx.currentTime, 0.08);
    }

    playCheckpointChime() {
      if (!this.isReady || state.audioMuted) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, this.ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, this.ctx.currentTime + 0.1); // A5
      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.5);
    }

    playCollisionSound() {
      if (!this.isReady || state.audioMuted) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.25);
    }

    toggleMute() {
      state.audioMuted = !state.audioMuted;
      if (this.ctx) {
        if (state.audioMuted) {
          this.ctx.suspend();
        } else {
          this.ctx.resume();
        }
      }
      return state.audioMuted;
    }
  }

  const soundEngine = new SoundEngine();

  // =================================================================
  // 2. INICIALIZAÇÃO DA CENA THREE.JS
  // =================================================================
  function initEngine() {
    const container = document.getElementById('game-container');

    // Cena & Fog Atmosférico
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060913, 0.0028);

    // Câmera
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1200);

    // Renderizador WebGL
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    clock = new THREE.Clock();

    // Redimensionamento
    window.addEventListener('resize', onWindowResize);

    // Construção do Mundo
    setupLights();
    buildSkyAndEnvironment();
    buildRacetrack();
    buildCity();
    buildCar();
    initParticleSystems();

    // Setup de Eventos de Input e UI
    setupInputs();
    setupUI();
  }

  function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  // =================================================================
  // 3. ILUMINAÇÃO & AMBIENTAÇÃO
  // =================================================================
  function setupLights() {
    // Luz ambiente suave
    const ambientLight = new THREE.AmbientLight(0x1a233a, 1.2);
    scene.add(ambientLight);
    envLights.push(ambientLight);

    // Luz Direcional (Simulando Luar / Horizonte Neon)
    const moonLight = new THREE.DirectionalLight(0x00f0ff, 1.8);
    moonLight.position.set(150, 250, 100);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.width = 2048;
    moonLight.shadow.mapSize.height = 2048;
    moonLight.shadow.camera.near = 10;
    moonLight.shadow.camera.far = 600;
    const shadowDist = 120;
    moonLight.shadow.camera.left = -shadowDist;
    moonLight.shadow.camera.right = shadowDist;
    moonLight.shadow.camera.top = shadowDist;
    moonLight.shadow.camera.bottom = -shadowDist;
    moonLight.shadow.bias = -0.0005;
    scene.add(moonLight);
    envLights.push(moonLight);

    // Luz hemisférica para contraste de cor
    const hemiLight = new THREE.HemisphereLight(0x00f0ff, 0x1a0033, 0.6);
    scene.add(hemiLight);
    envLights.push(hemiLight);
  }

  function buildSkyAndEnvironment() {
    skyGroup = new THREE.Group();

    // Estrelas cintilantes
    const starCount = 1600;
    const starGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      const radius = 600 + Math.random() * 200;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 0.9 + 0.1);
      starPositions[i] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[i + 1] = radius * Math.cos(phi);
      starPositions[i + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1.8,
      transparent: true,
      opacity: 0.85
    });
    const stars = new THREE.Points(starGeo, starMat);
    skyGroup.add(stars);

    // Lua Cibernética Gigante no Horizonte
    const moonGeo = new THREE.CircleGeometry(45, 48);
    const moonMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide
    });
    const moon = new THREE.Mesh(moonGeo, moonMat);
    moon.position.set(220, 180, -450);
    moon.lookAt(0, 180, 0);
    skyGroup.add(moon);

    // Anel externo da lua
    const ringGeo = new THREE.RingGeometry(50, 56, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xff0055,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(moon.position);
    ring.rotation.copy(moon.rotation);
    skyGroup.add(ring);

    // Plano de chão infinito refletivo (Asfalto molhado / grade neon)
    const groundGeo = new THREE.PlaneGeometry(1600, 1600);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x05070c,
      roughness: 0.4,
      metalness: 0.85
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.15;
    ground.receiveShadow = true;
    skyGroup.add(ground);

    // Grid cibernético no solo distante
    const gridHelper = new THREE.GridHelper(1400, 70, 0x00f0ff, 0x112233);
    gridHelper.position.y = -0.1;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.25;
    skyGroup.add(gridHelper);

    scene.add(skyGroup);
  }

  // =================================================================
  // 4. CIRCUITO DE CORRIDA & CHECKPOINTS
  // =================================================================
  function buildRacetrack() {
    // Pontos de controle que definem um circuito completo, divertido e com curvas desafiadoras
    const trackPoints = [
      new THREE.Vector3(0, 0, 0),        // Reta principal (largada)
      new THREE.Vector3(0, 0, 120),
      new THREE.Vector3(40, 0, 200),      // Curva 1 suave à direita
      new THREE.Vector3(120, 0, 250),
      new THREE.Vector3(220, 0, 210),     // Curva fechada para drift
      new THREE.Vector3(260, 0, 130),
      new THREE.Vector3(210, 0, 30),      // Chicane
      new THREE.Vector3(260, 0, -80),
      new THREE.Vector3(230, 0, -200),    // Curva 3 para a esquerda
      new THREE.Vector3(130, 0, -280),    // Grande reta dos fundos
      new THREE.Vector3(0, 0, -320),
      new THREE.Vector3(-140, 0, -290),   // Gancho de alta velocidade
      new THREE.Vector3(-240, 0, -180),
      new THREE.Vector3(-270, 0, -60),
      new THREE.Vector3(-220, 0, 60),     // Curva em S final
      new THREE.Vector3(-120, 0, 80),
      new THREE.Vector3(-40, 0, 40)
    ];

    trackSpline = new THREE.CatmullRomCurve3(trackPoints, true, 'catmullrom', 0.25);

    // Pré-computa linha central densa para cálculo exato de limites e física contínua
    trackCenterline = [];
    const numCenterline = 600;
    for (let i = 0; i <= numCenterline; i++) {
      const t = (i % numCenterline) / numCenterline;
      trackCenterline.push(trackSpline.getPointAt(t));
    }

    // Geração procedural da geometria da pista com asfalto e zebras
    const segments = CONFIG.trackSegments;
    const roadWidth = CONFIG.trackWidth;
    const halfWidth = roadWidth / 2;

    const roadGeo = new THREE.BufferGeometry();
    const positions = [];
    const uvs = [];
    const normals = [];
    const indices = [];

    // Linhas de guardrail
    const leftBarrierPoints = [];
    const rightBarrierPoints = [];

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const point = trackSpline.getPointAt(t);
      const tangent = trackSpline.getTangentAt(t).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const normal = new THREE.Vector3().crossVectors(tangent, up).normalize();

      // Vértice esquerdo e direito da pista
      const leftPoint = new THREE.Vector3().copy(point).addScaledVector(normal, -halfWidth);
      const rightPoint = new THREE.Vector3().copy(point).addScaledVector(normal, halfWidth);

      positions.push(leftPoint.x, leftPoint.y, leftPoint.z);
      positions.push(rightPoint.x, rightPoint.y, rightPoint.z);

      uvs.push(0, t * 40);
      uvs.push(1, t * 40);

      normals.push(0, 1, 0);
      normals.push(0, 1, 0);

      leftBarrierPoints.push(new THREE.Vector3().copy(leftPoint).add(new THREE.Vector3(0, 0.6, 0)));
      rightBarrierPoints.push(new THREE.Vector3().copy(rightPoint).add(new THREE.Vector3(0, 0.6, 0)));

      if (i < segments) {
        const base = i * 2;
        indices.push(base, base + 1, base + 2);
        indices.push(base + 1, base + 3, base + 2);
      }
    }

    roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    roadGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    roadGeo.setIndex(indices);

    // Textura procedural de asfalto com faixas neon e zebras
    const roadCanvas = document.createElement('canvas');
    roadCanvas.width = 512;
    roadCanvas.height = 512;
    const ctx = roadCanvas.getContext('2d');

    // Fundo asfalto escuro
    ctx.fillStyle = '#11151e';
    ctx.fillRect(0, 0, 512, 512);

    // Textura de grão de asfalto
    for (let i = 0; i < 2000; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? '#171c26' : '#0c0f16';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }

    // Linhas neon de borda (zebras cibernéticas)
    ctx.fillStyle = '#ff0055';
    ctx.fillRect(0, 0, 24, 512);
    ctx.fillRect(512 - 24, 0, 24, 512);

    // Faixas brancas de limite
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(26, 0, 8, 512);
    ctx.fillRect(512 - 34, 0, 8, 512);

    // Linha pontilhada central neon cyan
    ctx.fillStyle = '#00f0ff';
    for (let y = 0; y < 512; y += 64) {
      ctx.fillRect(252, y, 8, 36);
    }

    const roadTexture = new THREE.CanvasTexture(roadCanvas);
    roadTexture.wrapS = THREE.ClampToEdgeWrapping;
    roadTexture.wrapT = THREE.RepeatWrapping;
    roadTexture.repeat.set(1, 40);

    const roadMaterial = new THREE.MeshStandardMaterial({
      map: roadTexture,
      roughness: 0.6,
      metalness: 0.3
    });

    trackMesh = new THREE.Mesh(roadGeo, roadMaterial);
    trackMesh.receiveShadow = true;
    scene.add(trackMesh);

    // Guardrails com fitas de neon brilhantes
    buildNeonBarriers(leftBarrierPoints, 0x00f0ff);
    buildNeonBarriers(rightBarrierPoints, 0xff0055);

    // Criação dos Arcos de Checkpoints ao longo da pista
    buildCheckpoints();
  }

  function buildNeonBarriers(points, neonColor) {
    const curve = new THREE.CatmullRomCurve3(points, true);
    const tubeGeo = new THREE.TubeGeometry(curve, CONFIG.trackSegments, 0.28, 8, true);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: neonColor,
      emissive: neonColor,
      emissiveIntensity: 0.8,
      roughness: 0.2,
      metalness: 0.8
    });
    const barrier = new THREE.Mesh(tubeGeo, tubeMat);
    scene.add(barrier);
  }

  function buildCheckpoints() {
    checkpoints = [];
    const count = CONFIG.numCheckpoints;

    for (let i = 0; i < count; i++) {
      const t = i / count;
      const pos = trackSpline.getPointAt(t);
      const tangent = trackSpline.getTangentAt(t).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const normal = new THREE.Vector3().crossVectors(tangent, up).normalize();

      const cpGroup = new THREE.Group();
      cpGroup.position.copy(pos);

      // Arco do Checkpoint
      const archWidth = CONFIG.trackWidth + 2;
      const archHeight = 8;

      // Colunas laterais
      const pillarGeo = new THREE.BoxGeometry(1.2, archHeight, 1.2);
      const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1a233a, metalness: 0.8 });

      const leftPillar = new THREE.Mesh(pillarGeo, pillarMat);
      leftPillar.position.set(-normal.x * (archWidth / 2), archHeight / 2, -normal.z * (archWidth / 2));
      cpGroup.add(leftPillar);

      const rightPillar = new THREE.Mesh(pillarGeo, pillarMat);
      rightPillar.position.set(normal.x * (archWidth / 2), archHeight / 2, normal.z * (archWidth / 2));
      cpGroup.add(rightPillar);

      // Viga superior transversal
      const beamGeo = new THREE.BoxGeometry(archWidth, 1.2, 1.2);
      const isStartLine = (i === 0);
      const beamMat = new THREE.MeshStandardMaterial({
        color: isStartLine ? 0xffe600 : 0x00f0ff,
        emissive: isStartLine ? 0xffe600 : 0x00f0ff,
        emissiveIntensity: 0.7
      });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.y = archHeight;
      beam.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), normal);
      cpGroup.add(beam);

      // Luz de passagem suave no portal
      const gateLight = new THREE.PointLight(isStartLine ? 0xffe600 : 0x00f0ff, 2, 35);
      gateLight.position.set(0, archHeight - 1, 0);
      cpGroup.add(gateLight);

      scene.add(cpGroup);

      checkpoints.push({
        index: i,
        t: t,
        position: pos.clone(),
        normal: normal.clone(),
        passed: false,
        light: gateLight,
        beamMesh: beam
      });
    }
  }

  // =================================================================
  // 5. METRÓPOLE CIBERNÉTICA PROCEDURAL (SKYSCRAPERS & BILLBOARDS)
  // =================================================================
  function buildCity() {
    cityGroup = new THREE.Group();

    // Canvas procedural de textura de janelas iluminadas
    const winCanvas = document.createElement('canvas');
    winCanvas.width = 128;
    winCanvas.height = 256;
    const wCtx = winCanvas.getContext('2d');
    wCtx.fillStyle = '#0a0d14';
    wCtx.fillRect(0, 0, 128, 256);

    for (let y = 10; y < 246; y += 14) {
      for (let x = 8; x < 120; x += 12) {
        if (Math.random() > 0.4) {
          const colors = ['#00f0ff', '#ff0055', '#ffe600', '#ffffff', '#00ff88'];
          wCtx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
          wCtx.fillRect(x, y, 6, 8);
        }
      }
    }

    const windowTexture = new THREE.CanvasTexture(winCanvas);
    windowTexture.wrapS = THREE.RepeatWrapping;
    windowTexture.wrapT = THREE.RepeatWrapping;

    const bldgMat = new THREE.MeshStandardMaterial({
      map: windowTexture,
      roughness: 0.4,
      metalness: 0.7
    });

    // Gera 160 prédios ao redor do circuito
    const numBuildings = 160;
    for (let i = 0; i < numBuildings; i++) {
      const angle = (i / numBuildings) * Math.PI * 2;
      const radius = 180 + Math.random() * 260;
      const x = Math.cos(angle) * radius + (Math.random() - 0.5) * 80;
      const z = Math.sin(angle) * radius + (Math.random() - 0.5) * 80;

      // Não colocar prédios no meio da pista
      const testPoint = new THREE.Vector3(x, 0, z);
      let tooClose = false;
      for (let t = 0; t < 1; t += 0.05) {
        if (trackSpline.getPointAt(t).distanceTo(testPoint) < (CONFIG.trackWidth / 2 + 15)) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;

      const width = 20 + Math.random() * 28;
      const height = 40 + Math.random() * 110;
      const depth = 20 + Math.random() * 28;

      const bldgGeo = new THREE.BoxGeometry(width, height, depth);
      const bldg = new THREE.Mesh(bldgGeo, bldgMat);
      bldg.position.set(x, height / 2, z);
      bldg.castShadow = true;
      bldg.receiveShadow = true;
      cityGroup.add(bldg);

      // Luz de beacon vermelho nos topos dos prédios mais altos
      if (height > 90) {
        const beaconGeo = new THREE.SphereGeometry(1.2, 8, 8);
        const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff0033 });
        const beacon = new THREE.Mesh(beaconGeo, beaconMat);
        beacon.position.set(x, height + 1.5, z);
        cityGroup.add(beacon);
      }
    }

    scene.add(cityGroup);
  }

  // =================================================================
  // 6. SUPERCARRO 3D PROCEDURAL & CUSTOMIZÁVEL
  // =================================================================
  function buildCar() {
    carGroup = new THREE.Group();

    // Materiais automotivos com alto padrão estético
    const paintMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(state.bodyColor),
      metalness: 0.85,
      roughness: 0.18,
      envMapIntensity: 1.5
    });
    carBodyMesh = paintMaterial;

    const carbonMaterial = new THREE.MeshStandardMaterial({
      color: 0x14161d,
      roughness: 0.5,
      metalness: 0.4
    });

    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x050a12,
      metalness: 0.2,
      roughness: 0.1,
      transparent: true,
      opacity: 0.85
    });

    // --- Chassi / Corpo Principal do Carro ---
    const chassisGeo = new THREE.BoxGeometry(2.1, 0.65, 4.5);
    const chassis = new THREE.Mesh(chassisGeo, paintMaterial);
    chassis.position.y = 0.55;
    chassis.castShadow = true;
    carGroup.add(chassis);

    // Capô inclinado aerodinâmico
    const hoodGeo = new THREE.BoxGeometry(2.0, 0.35, 1.6);
    const hood = new THREE.Mesh(hoodGeo, paintMaterial);
    hood.position.set(0, 0.68, 1.4);
    hood.rotation.x = -0.12;
    hood.castShadow = true;
    carGroup.add(hood);

    // Cabine com teto e para-brisas
    const cabinGeo = new THREE.BoxGeometry(1.75, 0.65, 2.2);
    const cabin = new THREE.Mesh(cabinGeo, glassMaterial);
    cabin.position.set(0, 1.1, -0.2);
    cabin.castShadow = true;
    carGroup.add(cabin);

    // Teto pintado
    const roofGeo = new THREE.BoxGeometry(1.65, 0.08, 1.6);
    const roof = new THREE.Mesh(roofGeo, paintMaterial);
    roof.position.set(0, 1.44, -0.2);
    carGroup.add(roof);

    // Saias laterais e difusor traseiro
    const skirtGeo = new THREE.BoxGeometry(2.18, 0.18, 4.3);
    const skirts = new THREE.Mesh(skirtGeo, carbonMaterial);
    skirts.position.y = 0.28;
    carGroup.add(skirts);

    // Aerofólio esportivo traseiro (Spoiler)
    const wingGeo = new THREE.BoxGeometry(2.2, 0.08, 0.5);
    const wing = new THREE.Mesh(wingGeo, carbonMaterial);
    wing.position.set(0, 1.25, -2.1);
    wing.rotation.x = 0.08;
    carGroup.add(wing);

    // Hastes do aerofólio
    const strutGeo = new THREE.BoxGeometry(0.08, 0.45, 0.2);
    const leftStrut = new THREE.Mesh(strutGeo, carbonMaterial);
    leftStrut.position.set(-0.65, 1.0, -2.1);
    const rightStrut = new THREE.Mesh(strutGeo, carbonMaterial);
    rightStrut.position.set(0.65, 1.0, -2.1);
    carGroup.add(leftStrut);
    carGroup.add(rightStrut);

    // Grade frontal e divisor de ar
    const splitterGeo = new THREE.BoxGeometry(2.2, 0.1, 0.8);
    const splitter = new THREE.Mesh(splitterGeo, carbonMaterial);
    splitter.position.set(0, 0.22, 2.25);
    carGroup.add(splitter);

    // --- Faróis Dianteiros LED com Feixes na Pista ---
    const headlightGeo = new THREE.BoxGeometry(0.4, 0.14, 0.1);
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });

    const leftHL = new THREE.Mesh(headlightGeo, headlightMat);
    leftHL.position.set(-0.75, 0.65, 2.26);
    const rightHL = new THREE.Mesh(headlightGeo, headlightMat);
    rightHL.position.set(0.75, 0.65, 2.26);
    carGroup.add(leftHL);
    carGroup.add(rightHL);

    // Spotlights dos faróis projetando luz no asfalto à frente
    const leftSpot = new THREE.SpotLight(0x00f0ff, 3.5, 45, Math.PI / 6, 0.35, 1);
    leftSpot.position.set(-0.75, 0.65, 2.3);
    const leftTarget = new THREE.Object3D();
    leftTarget.position.set(-0.75, 0, 25);
    carGroup.add(leftTarget);
    leftSpot.target = leftTarget;
    carGroup.add(leftSpot);
    headlights.push(leftSpot);

    const rightSpot = new THREE.SpotLight(0x00f0ff, 3.5, 45, Math.PI / 6, 0.35, 1);
    rightSpot.position.set(0.75, 0.65, 2.3);
    const rightTarget = new THREE.Object3D();
    rightTarget.position.set(0.75, 0, 25);
    carGroup.add(rightTarget);
    rightSpot.target = rightTarget;
    carGroup.add(rightSpot);
    headlights.push(rightSpot);

    // --- Lanternas Traseiras Neon ---
    const tailGeo = new THREE.BoxGeometry(1.8, 0.12, 0.1);
    taillightMesh = new THREE.MeshBasicMaterial({ color: 0xff0044 });
    const taillight = new THREE.Mesh(tailGeo, taillightMesh);
    taillight.position.set(0, 0.65, -2.26);
    carGroup.add(taillight);

    // Escapamentos duplos para o Nitro
    const exhaustGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.3, 12);
    exhaustGeo.rotateX(Math.PI / 2);
    const exhaustMat = new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.9 });
    const leftExhaust = new THREE.Mesh(exhaustGeo, exhaustMat);
    leftExhaust.position.set(-0.45, 0.35, -2.3);
    const rightExhaust = new THREE.Mesh(exhaustGeo, exhaustMat);
    rightExhaust.position.set(0.45, 0.35, -2.3);
    carGroup.add(leftExhaust);
    carGroup.add(rightExhaust);

    // --- Rodas Esportivas com Pneus e Calotas ---
    wheelMeshes = [];
    const wheelPositions = [
      { x: -1.05, y: 0.38, z: 1.35, isFront: true },  // Dianteira Esquerda
      { x: 1.05, y: 0.38, z: 1.35, isFront: true },   // Dianteira Direita
      { x: -1.05, y: 0.38, z: -1.35, isFront: false },// Traseira Esquerda
      { x: 1.05, y: 0.38, z: -1.35, isFront: false }  // Traseira Direita
    ];

    const tireGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.35, 24);
    tireGeo.rotateZ(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 });

    const rimGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.36, 16);
    rimGeo.rotateZ(Math.PI / 2);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.9, roughness: 0.2 });

    const brakeGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.37, 12);
    brakeGeo.rotateZ(Math.PI / 2);
    const brakeMat = new THREE.MeshBasicMaterial({ color: 0xff0055 });

    wheelPositions.forEach((wp) => {
      const wGroup = new THREE.Group();
      wGroup.position.set(wp.x, wp.y, wp.z);

      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.castShadow = true;
      wGroup.add(tire);

      const rim = new THREE.Mesh(rimGeo, rimMat);
      wGroup.add(rim);

      const brake = new THREE.Mesh(brakeGeo, brakeMat);
      wGroup.add(brake);

      carGroup.add(wGroup);
      wheelMeshes.push({ group: wGroup, isFront: wp.isFront });
    });

    // --- Neon Underglow (Iluminação Embaixo do Chassi) ---
    carUnderglowLight = new THREE.PointLight(state.underglowColor, 3.5, 6);
    carUnderglowLight.position.set(0, 0.15, 0);
    carGroup.add(carUnderglowLight);

    // Posiciona o carro no início da reta da pista
    const startPoint = trackSpline.getPointAt(0);
    const startTangent = trackSpline.getTangentAt(0).normalize();
    carGroup.position.copy(startPoint);
    carGroup.position.y = 0.2;
    carGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), startTangent);

    scene.add(carGroup);
  }

  // =================================================================
  // 7. SISTEMA DE PARTÍCULAS (FUMAÇA DE DRIFT, NITRO & FAÍSCAS)
  // =================================================================
  function initParticleSystems() {
    // Fumaça de Drift
    const smokeCount = 120;
    const smokeGeo = new THREE.BufferGeometry();
    const smokePos = new Float32Array(smokeCount * 3);
    const smokeLife = new Float32Array(smokeCount);
    for (let i = 0; i < smokeCount; i++) {
      smokePos[i * 3 + 1] = -100;
      smokeLife[i] = 0;
    }
    smokeGeo.setAttribute('position', new THREE.BufferAttribute(smokePos, 3));
    const smokeMat = new THREE.PointsMaterial({
      color: 0x99bbdd,
      size: 1.8,
      transparent: true,
      opacity: 0.45,
      blending: THREE.NormalBlending
    });
    particleSystems.smoke = {
      mesh: new THREE.Points(smokeGeo, smokeMat),
      positions: smokePos,
      life: smokeLife,
      index: 0
    };
    scene.add(particleSystems.smoke.mesh);

    // Labaredas de Nitro (Exhaust Flames)
    const nitroCount = 60;
    const nitroGeo = new THREE.BufferGeometry();
    const nitroPos = new Float32Array(nitroCount * 3);
    const nitroLife = new Float32Array(nitroCount);
    for (let i = 0; i < nitroCount; i++) {
      nitroPos[i * 3 + 1] = -100;
      nitroLife[i] = 0;
    }
    nitroGeo.setAttribute('position', new THREE.BufferAttribute(nitroPos, 3));
    const nitroMat = new THREE.PointsMaterial({
      color: 0x00f0ff,
      size: 1.2,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });
    particleSystems.nitroFlames = {
      mesh: new THREE.Points(nitroGeo, nitroMat),
      positions: nitroPos,
      life: nitroLife,
      index: 0
    };
    scene.add(particleSystems.nitroFlames.mesh);
  }

  function emitDriftSmoke(wheelPos) {
    const s = particleSystems.smoke;
    const idx = s.index;
    s.positions[idx * 3] = wheelPos.x + (Math.random() - 0.5) * 0.4;
    s.positions[idx * 3 + 1] = wheelPos.y + 0.15;
    s.positions[idx * 3 + 2] = wheelPos.z + (Math.random() - 0.5) * 0.4;
    s.life[idx] = 1.0;
    s.index = (s.index + 1) % s.life.length;
  }

  function emitNitroParticles() {
    const n = particleSystems.nitroFlames;
    const rearPos = new THREE.Vector3(0, 0.35, -2.4).applyMatrix4(carGroup.matrixWorld);
    for (let i = 0; i < 2; i++) {
      const idx = n.index;
      n.positions[idx * 3] = rearPos.x + (Math.random() - 0.5) * 0.5;
      n.positions[idx * 3 + 1] = rearPos.y + (Math.random() - 0.5) * 0.2;
      n.positions[idx * 3 + 2] = rearPos.z + (Math.random() - 0.5) * 0.5;
      n.life[idx] = 1.0;
      n.index = (n.index + 1) % n.life.length;
    }
  }

  function updateParticles(dt) {
    // Atualiza fumaça
    const s = particleSystems.smoke;
    if (s) {
      for (let i = 0; i < s.life.length; i++) {
        if (s.life[i] > 0) {
          s.life[i] -= dt * 1.5;
          s.positions[i * 3 + 1] += dt * 0.8; // Sobe suavemente
          if (s.life[i] <= 0) s.positions[i * 3 + 1] = -100;
        }
      }
      s.mesh.geometry.attributes.position.needsUpdate = true;
    }

    // Atualiza chamas de nitro
    const n = particleSystems.nitroFlames;
    if (n) {
      for (let i = 0; i < n.life.length; i++) {
        if (n.life[i] > 0) {
          n.life[i] -= dt * 4.0;
          if (n.life[i] <= 0) n.positions[i * 3 + 1] = -100;
        }
      }
      n.mesh.geometry.attributes.position.needsUpdate = true;
    }
  }

  // =================================================================
  // 8. FÍSICA DO VEÍCULO & CONTROLES ARCADE
  // =================================================================
  function updatePhysics(dt) {
    if (!state.started || state.raceFinished) return;

    const c = CONFIG.car;

    // --- 1. Aceleração, Frenagem e Ré ---
    const isAccelerating = keys.forward;
    const isBraking = keys.backward;
    const isHandbrake = keys.handbrake;
    const wantsNitro = keys.nitro && state.nitroAmount > 5;

    // Gerenciamento de Nitro
    if (wantsNitro && isAccelerating && state.speed > 5) {
      state.isNitro = true;
      state.nitroAmount = Math.max(0, state.nitroAmount - dt * 25);
      emitNitroParticles();
    } else {
      state.isNitro = false;
      // Recarrega nitro lentamente quando não estiver usando (mais rápido no drift)
      const regenRate = state.isDrifting ? 14 : 5;
      state.nitroAmount = Math.min(100, state.nitroAmount + dt * regenRate);
    }

    const currentMaxSpeed = state.isNitro ? c.maxNitroSpeed : c.maxSpeed;
    const currentAccel = state.isNitro ? c.nitroAccel : c.accel;

    // Luz de freio na lanterna traseira
    if (isBraking) {
      taillightMesh.color.setHex(0xff0000);
    } else {
      taillightMesh.color.setHex(0xaa0033);
    }

    if (isAccelerating) {
      if (state.speed < 0) {
        state.speed += c.brake * dt; // Se estiver em ré, freia primeiro
      } else {
        state.speed = Math.min(currentMaxSpeed, state.speed + currentAccel * dt);
      }
    } else if (isBraking) {
      if (state.speed > 0.5) {
        state.speed = Math.max(0, state.speed - c.brake * dt);
      } else {
        // Marcha à Ré
        state.speed = Math.max(-c.reverseMaxSpeed, state.speed - c.accel * 0.6 * dt);
      }
    } else {
      // Desaceleração natural / inércia
      if (state.speed > 0) {
        state.speed = Math.max(0, state.speed - c.coastFriction * dt);
      } else if (state.speed < 0) {
        state.speed = Math.min(0, state.speed + c.coastFriction * dt);
      }
    }

    // --- 2. Esterçamento e Direção ---
    let targetSteer = 0;
    if (keys.left) targetSteer += c.maxSteer;
    if (keys.right) targetSteer -= c.maxSteer;

    // Em velocidades mais altas, reduz levemente a sensibilidade para manter estabilidade
    const speedRatio = Math.min(Math.abs(state.speed) / c.maxSpeed, 1.0);
    const steerFactor = 1.0 - speedRatio * 0.35;
    state.steerAngle += (targetSteer * steerFactor - state.steerAngle) * c.steerRate * dt * 4;

    // Giro visual das rodas dianteiras
    wheelMeshes.forEach(w => {
      if (w.isFront) {
        w.group.rotation.y = state.steerAngle;
      }
      // Rotação de rolamento de todas as rodas
      w.group.rotation.x += (state.speed * dt) / 0.4;
    });

    // --- 3. Mecânica de Drift & Derrapagem Lateral ---
    const speedKmh = Math.abs(state.speed) * 3.6;
    const wantsDrift = (isHandbrake || (keys.left || keys.right)) && (speedKmh > 45 && isHandbrake);

    if (wantsDrift && Math.abs(state.steerAngle) > 0.15) {
      state.isDrifting = true;
      // Ângulo de derrapagem do chassi
      state.driftAngle += (state.steerAngle * 0.85 - state.driftAngle) * dt * 5;

      // Pontua drift
      const scoreAdd = Math.floor(speedKmh * Math.abs(state.driftAngle) * dt * 10);
      state.driftScoreCurrent += scoreAdd;
      state.driftMultiplier = Math.min(3.0, state.driftMultiplier + dt * 0.2);

      // Emite fumaça nas duas rodas traseiras
      wheelMeshes.forEach(w => {
        if (!w.isFront) {
          const wWorldPos = new THREE.Vector3().copy(w.group.position).applyMatrix4(carGroup.matrixWorld);
          emitDriftSmoke(wWorldPos);
        }
      });
    } else {
      if (state.isDrifting) {
        // Finaliza o combo de drift
        if (state.driftScoreCurrent > 50) {
          state.driftScore += Math.floor(state.driftScoreCurrent * state.driftMultiplier);
          showDriftBanner(Math.floor(state.driftScoreCurrent * state.driftMultiplier), state.driftMultiplier);
        }
        state.driftScoreCurrent = 0;
        state.driftMultiplier = 1.0;
      }
      state.isDrifting = false;
      state.driftAngle *= Math.max(0, 1 - dt * 6);
    }

    // --- 4. Movimento e Rotação do Carro no Mundo ---
    // Faz o carro girar baseado na direção e velocidade
    if (Math.abs(state.speed) > 0.1) {
      const turnMultiplier = (state.speed > 0 ? 1 : -1) * (state.isDrifting ? 1.4 : 1.0);
      carGroup.rotation.y += state.steerAngle * turnMultiplier * (state.speed / c.maxSpeed) * dt * 2.8;
    }

    // Vetor frontal do carro
    const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), carGroup.rotation.y);
    carGroup.position.addScaledVector(forward, state.speed * dt);

    // Efeito de rolagem da suspensão (inclinação da carroceria)
    carGroup.rotation.z = -state.steerAngle * (speedRatio) * c.suspensionRoll;
    carGroup.rotation.x = (isAccelerating ? -1 : (isBraking ? 1.5 : 0)) * c.suspensionPitch * speedRatio;

    // Atualiza simulação de marchas e RPM
    updateGearAndRpm(speedKmh);

    // --- 5. Detecção de Limites de Pista & Colisão com Guardrail ---
    checkTrackBounds();

    // --- 6. Checagem de Checkpoints & Voltas ---
    checkCheckpoints();

    // Atualiza Sons do Motor e Drift
    soundEngine.update(speedKmh, state.isDrifting, state.isNitro, isAccelerating);

    // Salva velocidade máxima registrada
    if (speedKmh > state.maxSpeedRecorded) {
      state.maxSpeedRecorded = Math.floor(speedKmh);
    }
  }

  function updateGearAndRpm(speedKmh) {
    if (state.speed < -0.5) {
      state.currentGear = 'R';
      state.rpm = 1200 + Math.abs(speedKmh) * 120;
    } else if (speedKmh < 1) {
      state.currentGear = 'P';
      state.rpm = 800;
    } else if (speedKmh < 45) {
      state.currentGear = 1;
      state.rpm = 1000 + (speedKmh / 45) * 5000;
    } else if (speedKmh < 90) {
      state.currentGear = 2;
      state.rpm = 2500 + ((speedKmh - 45) / 45) * 4500;
    } else if (speedKmh < 140) {
      state.currentGear = 3;
      state.rpm = 3000 + ((speedKmh - 90) / 50) * 4500;
    } else if (speedKmh < 195) {
      state.currentGear = 4;
      state.rpm = 3500 + ((speedKmh - 140) / 55) * 4500;
    } else if (speedKmh < 245) {
      state.currentGear = 5;
      state.rpm = 4000 + ((speedKmh - 195) / 50) * 4200;
    } else {
      state.currentGear = 6;
      state.rpm = 4800 + ((speedKmh - 245) / 60) * 3500;
    }
  }

  function checkTrackBounds() {
    if (!carGroup || !trackCenterline || trackCenterline.length === 0) return;

    const carPos = carGroup.position;
    const numPts = trackCenterline.length - 1;
    let closestDistSq = Infinity;
    let closestProj = null;
    let bestIndex = lastTrackIndex;

    // Busca local eficiente ao redor da última posição do carro (janela de 45 pontos)
    const searchWindow = 45;
    const startIdx = Math.max(0, lastTrackIndex - searchWindow);
    const endIdx = Math.min(numPts, lastTrackIndex + searchWindow);

    function testSegment(i) {
      const p1 = trackCenterline[i];
      const p2 = trackCenterline[i + 1];

      const abX = p2.x - p1.x;
      const abZ = p2.z - p1.z;
      const apX = carPos.x - p1.x;
      const apZ = carPos.z - p1.z;

      const abLenSq = abX * abX + abZ * abZ;
      if (abLenSq < 0.0001) return;

      let h = (apX * abX + apZ * abZ) / abLenSq;
      if (h < 0) h = 0;
      else if (h > 1) h = 1;

      const projX = p1.x + abX * h;
      const projZ = p1.z + abZ * h;

      const dx = carPos.x - projX;
      const dz = carPos.z - projZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < closestDistSq) {
        closestDistSq = distSq;
        closestProj = { x: projX, z: projZ, dx: dx, dz: dz };
        bestIndex = i;
      }
    }

    for (let i = startIdx; i < endIdx; i++) {
      testSegment(i);
    }

    // Se estiver muito longe (ex: teletransporte), faz busca completa
    if (closestDistSq > 1600) {
      closestDistSq = Infinity;
      for (let i = 0; i < numPts; i++) {
        testSegment(i);
      }
    }

    lastTrackIndex = bestIndex;

    if (!closestProj) return;

    const actualDist = Math.sqrt(closestDistSq);
    const maxAllowedDist = (CONFIG.trackWidth / 2) - 1.2; // ~11.8m

    if (actualDist > maxAllowedDist && actualDist > 0.001) {
      // O carro encostou na barreira: ajusta APENAS a coordenada lateral
      // A posição longitudinal na pista é 100% PRESERVADA (sem teleportar ou voltar ao início!)
      const factor = maxAllowedDist / actualDist;
      carPos.x = closestProj.x + closestProj.dx * factor;
      carPos.z = closestProj.z + closestProj.dz * factor;

      // Desaceleração suave por atrito na lateral da pista
      state.speed *= 0.96;

      const now = performance.now();
      if (now - lastCollisionSoundTime > 350) {
        soundEngine.playCollisionSound();
        lastCollisionSoundTime = now;
      }
    }
  }

  function checkCheckpoints() {
    const carPos = carGroup.position;
    const nextCpIndex = (state.currentCheckpoint + 1) % CONFIG.numCheckpoints;
    const nextCp = checkpoints[nextCpIndex];

    const dist = carPos.distanceTo(nextCp.position);
    if (dist < (CONFIG.trackWidth / 2 + 6)) {
      // Passou pelo checkpoint correto!
      state.currentCheckpoint = nextCpIndex;
      soundEngine.playCheckpointChime();
      flashCheckpointGate(nextCp);
      showCheckpointNotification(`CHECKPOINT ${nextCpIndex + 1}/${CONFIG.numCheckpoints}`);

      // Se completou a volta completa (voltou ao checkpoint 0 após passar por todos)
      if (nextCpIndex === 0) {
        completeLap();
      }
    }
  }

  function flashCheckpointGate(cp) {
    if (!cp.beamMesh) return;
    const origColor = cp.beamMesh.material.color.getHex();
    cp.beamMesh.material.color.setHex(0x00ff88);
    cp.beamMesh.material.emissive.setHex(0x00ff88);
    setTimeout(() => {
      cp.beamMesh.material.color.setHex(origColor);
      cp.beamMesh.material.emissive.setHex(origColor);
    }, 600);
  }

  function completeLap() {
    const now = performance.now();
    const lapDuration = now - state.currentLapStartTime;
    state.currentLapStartTime = now;

    if (!state.bestLapTime || lapDuration < state.bestLapTime) {
      state.bestLapTime = lapDuration;
      saveBestLap(lapDuration);
    }

    if (state.lap >= CONFIG.totalLaps) {
      // VENCEU A CORRIDA!
      finishRace();
    } else {
      state.lap++;
      showCheckpointNotification(`VOLTA ${state.lap} INICIADA!`);
    }
  }

  function finishRace() {
    state.raceFinished = true;
    state.totalRaceTime = performance.now() - state.raceStartTime;

    const modal = document.getElementById('victory-modal');
    document.getElementById('v-total-time').innerText = formatTime(state.totalRaceTime);
    document.getElementById('v-best-lap').innerText = state.bestLapTime ? formatTime(state.bestLapTime) : '--:--.--';
    document.getElementById('v-max-speed').innerText = `${state.maxSpeedRecorded} KM/H`;
    document.getElementById('v-drift-points').innerText = `${state.driftScore.toLocaleString()} PTS`;
    modal.classList.remove('hidden');
  }

  function resetCarToTrack() {
    const cp = checkpoints[state.currentCheckpoint] || checkpoints[0];
    const tangent = trackSpline.getTangentAt(cp.t).normalize();
    carGroup.position.copy(cp.position);
    carGroup.position.y = 0.2;
    carGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent);
    state.speed = 0;
    state.steerAngle = 0;
    state.driftAngle = 0;
    if (trackCenterline && trackCenterline.length > 0) {
      lastTrackIndex = Math.floor(cp.t * (trackCenterline.length - 1));
    }
  }

  // =================================================================
  // 9. CÂMERAS DINÂMICAS & CHASE CAM COM LERP
  // =================================================================
  function updateCamera(dt) {
    if (!carGroup) return;

    const carPos = carGroup.position;
    const speedRatio = Math.min(Math.abs(state.speed) / CONFIG.car.maxSpeed, 1.0);

    if (state.cameraMode === 0) {
      // --- Câmera 3ª Pessoa (Chase Cam Suave) ---
      // A distância aumenta conforme o carro ganha velocidade
      const chaseDistance = 8.5 + speedRatio * 2.8;
      const chaseHeight = 3.2 + speedRatio * 0.8;

      const backOffset = new THREE.Vector3(0, chaseHeight, -chaseDistance)
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), carGroup.rotation.y + state.driftAngle * 0.4);

      const targetCamPos = new THREE.Vector3().copy(carPos).add(backOffset);
      camera.position.lerp(targetCamPos, dt * 7.5);

      const lookTarget = new THREE.Vector3().copy(carPos).add(new THREE.Vector3(0, 1.4, 0));
      camera.lookAt(lookTarget);

      // Efeito de dilatação de FOV no nitro
      const targetFov = state.isNitro ? 74 : 60;
      camera.fov += (targetFov - camera.fov) * dt * 4;
      camera.updateProjectionMatrix();

    } else if (state.cameraMode === 1) {
      // --- Câmera do Capô / Cockpit ---
      const hoodOffset = new THREE.Vector3(0, 1.1, 0.6).applyAxisAngle(new THREE.Vector3(0, 1, 0), carGroup.rotation.y);
      camera.position.copy(carPos).add(hoodOffset);

      const lookOffset = new THREE.Vector3(0, 0.9, 15).applyAxisAngle(new THREE.Vector3(0, 1, 0), carGroup.rotation.y);
      camera.lookAt(new THREE.Vector3().copy(carPos).add(lookOffset));

    } else if (state.cameraMode === 2) {
      // --- Câmera Aérea Estilo Arcade ---
      const topOffset = new THREE.Vector3(0, 28, -14).applyAxisAngle(new THREE.Vector3(0, 1, 0), carGroup.rotation.y);
      camera.position.lerp(new THREE.Vector3().copy(carPos).add(topOffset), dt * 6);
      camera.lookAt(new THREE.Vector3().copy(carPos).add(new THREE.Vector3(0, 0, 4)));
    }
  }

  function cycleCamera() {
    state.cameraMode = (state.cameraMode + 1) % 3;
    const names = ['3ª PESSOA', 'CAPÔ', 'AÉREA'];
    const camNameEl = document.getElementById('cam-name');
    if (camNameEl) camNameEl.innerText = names[state.cameraMode];
  }

  // =================================================================
  // 10. MINI-MAPA (RADAR) EM TEMPO REAL
  // =================================================================
  function updateMinimap() {
    const canvas = document.getElementById('minimap-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Escala e centralização da pista no radar
    const scale = 0.22;
    const cx = w / 2;
    const cy = h / 2 + 10;

    // Desenha o traçado da pista
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const p = trackSpline.getPointAt(i / 60);
      const mx = cx + p.x * scale;
      const my = cy + p.z * scale;
      if (i === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    }
    ctx.closePath();
    ctx.stroke();

    // Desenha os checkpoints
    checkpoints.forEach((cp, i) => {
      const mx = cx + cp.position.x * scale;
      const my = cy + cp.position.z * scale;
      ctx.fillStyle = (i === (state.currentCheckpoint + 1) % CONFIG.numCheckpoints) ? '#ffe600' : '#00f0ff';
      ctx.beginPath();
      ctx.arc(mx, my, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Desenha o marcador do jogador (seta orientada)
    const carP = carGroup.position;
    const px = cx + carP.x * scale;
    const py = cy + carP.z * scale;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-carGroup.rotation.y + Math.PI);

    ctx.fillStyle = '#ff0055';
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(-4, -5);
    ctx.lineTo(4, -5);
    ctx.closePath();
    ctx.fill();

    // Ponto brilhante central
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // =================================================================
  // 11. ATUALIZAÇÃO DO HUD & FORMATAÇÃO DE TEMPOS
  // =================================================================
  function formatTime(ms) {
    if (!ms || isNaN(ms)) return '--:--.--';
    const totalSecs = Math.floor(ms / 1000);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    const millis = Math.floor((ms % 1000) / 10);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(millis).padStart(2, '0')}`;
  }

  function updateHUD() {
    const speedKmh = Math.floor(Math.abs(state.speed) * 3.6);

    // Velocímetro Digital & Marcha
    const speedEl = document.getElementById('hud-speed');
    const gearEl = document.getElementById('hud-gear');
    if (speedEl) speedEl.innerText = speedKmh;
    if (gearEl) gearEl.innerText = state.currentGear;

    // Arco do Velocímetro SVG (Circunferência do círculo r=80 é ~502)
    const gaugeFill = document.getElementById('gauge-fill');
    if (gaugeFill) {
      const maxDisplaySpeed = 300;
      const ratio = Math.min(speedKmh / maxDisplaySpeed, 1.0);
      const totalOffset = 377;
      const targetOffset = totalOffset - (ratio * (totalOffset - 100));
      gaugeFill.style.strokeDashoffset = targetOffset;

      if (ratio > 0.85) {
        gaugeFill.style.stroke = 'var(--neon-magenta)';
      } else if (ratio > 0.6) {
        gaugeFill.style.stroke = 'var(--neon-yellow)';
      } else {
        gaugeFill.style.stroke = 'var(--neon-cyan)';
      }
    }

    // Indicador de Drift no velocímetro
    const handbrakeEl = document.getElementById('hud-handbrake');
    if (handbrakeEl) {
      if (state.isDrifting || keys.handbrake) {
        handbrakeEl.classList.remove('hidden');
      } else {
        handbrakeEl.classList.add('hidden');
      }
    }

    // Barra de Nitro
    const nitroBar = document.getElementById('nitro-bar');
    if (nitroBar) {
      nitroBar.style.width = `${state.nitroAmount}%`;
    }

    // Informações de Corrida (Voltas, Tempo, Checkpoint)
    const lapEl = document.getElementById('hud-lap');
    if (lapEl) lapEl.innerHTML = `${state.lap} <span class="sub">/ ${CONFIG.totalLaps}</span>`;

    const cpEl = document.getElementById('hud-checkpoint');
    if (cpEl) cpEl.innerHTML = `${state.currentCheckpoint + 1} <span class="sub">/ ${CONFIG.numCheckpoints}</span>`;

    if (state.started && !state.raceFinished) {
      const currentLapDuration = performance.now() - state.currentLapStartTime;
      const timeEl = document.getElementById('hud-time');
      if (timeEl) timeEl.innerText = formatTime(currentLapDuration);
    }
  }

  function showCheckpointNotification(text) {
    const el = document.getElementById('checkpoint-notification');
    if (!el) return;
    el.innerText = text;
    el.classList.remove('hidden');
    clearTimeout(el.dataset.timeout);
    el.dataset.timeout = setTimeout(() => {
      el.classList.add('hidden');
    }, 1800);
  }

  function showDriftBanner(score, combo) {
    const el = document.getElementById('drift-notification');
    const scoreVal = document.getElementById('drift-score-val');
    const comboVal = document.getElementById('drift-combo-val');
    if (!el || !scoreVal) return;

    scoreVal.innerText = `+${score.toLocaleString()} PTS`;
    if (comboVal) comboVal.innerText = `x${combo.toFixed(1)}`;
    el.classList.remove('hidden');

    clearTimeout(state.driftTimeout);
    state.driftTimeout = setTimeout(() => {
      el.classList.add('hidden');
    }, 1600);
  }

  function saveBestLap(timeMs) {
    try {
      localStorage.setItem('cyberdrive_best_lap', timeMs);
      const bestEl = document.getElementById('hud-best-time');
      if (bestEl) bestEl.innerText = formatTime(timeMs);
    } catch (e) {}
  }

  function loadBestLap() {
    try {
      const saved = localStorage.getItem('cyberdrive_best_lap');
      if (saved) {
        state.bestLapTime = parseFloat(saved);
        const bestEl = document.getElementById('hud-best-time');
        if (bestEl) bestEl.innerText = formatTime(state.bestLapTime);
      }
    } catch (e) {}
  }

  // =================================================================
  // 12. CONTROLES DE INPUT (TECLADO & TOUCH MOBILE)
  // =================================================================
  function setupInputs() {
    // Teclado
    window.addEventListener('keydown', (e) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          keys.forward = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
        case 'KeyR': // Tecla R para Ré (Reverse) para conveniência
          keys.backward = true;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keys.left = true;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keys.right = true;
          break;
        case 'Space':
          keys.handbrake = true;
          e.preventDefault();
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          keys.nitro = true;
          e.preventDefault();
          break;
        case 'KeyC':
          cycleCamera();
          break;
        case 'Backspace':
        case 'Delete':
          resetCarToTrack();
          break;
        case 'KeyM':
          toggleMuteUI();
          break;
      }
    });

    window.addEventListener('keyup', (e) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          keys.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
        case 'KeyR':
          keys.backward = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keys.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keys.right = false;
          break;
        case 'Space':
          keys.handbrake = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          keys.nitro = false;
          break;
      }
    });

    // Controles Touch na Tela (Mobile & Tablets)
    const bindTouch = (id, keyName) => {
      const btn = document.getElementById(id);
      if (!btn) return;

      const press = (e) => {
        e.preventDefault();
        keys[keyName] = true;
        btn.classList.add('pressed');
      };

      const release = (e) => {
        e.preventDefault();
        keys[keyName] = false;
        btn.classList.remove('pressed');
      };

      btn.addEventListener('touchstart', press, { passive: false });
      btn.addEventListener('touchend', release, { passive: false });
      btn.addEventListener('touchcancel', release, { passive: false });
      btn.addEventListener('mousedown', press);
      btn.addEventListener('mouseup', release);
      btn.addEventListener('mouseleave', release);
    };

    bindTouch('touch-gas', 'forward');
    bindTouch('touch-brake', 'backward');
    bindTouch('touch-steer-left', 'left');
    bindTouch('touch-steer-right', 'right');
    bindTouch('touch-handbrake', 'handbrake');
    bindTouch('touch-nitro', 'nitro');
  }

  // =================================================================
  // 13. INTERFACE DO USUÁRIO & MODAIS DE GARAGEM E AJUDA
  // =================================================================
  function setupUI() {
    loadBestLap();

    // Botão Iniciar Corrida
    const btnStart = document.getElementById('btn-start-game');
    if (btnStart) {
      btnStart.addEventListener('click', () => {
        soundEngine.init();
        const startScreen = document.getElementById('start-screen');
        if (startScreen) {
          startScreen.style.opacity = '0';
          setTimeout(() => startScreen.classList.add('hidden'), 500);
        }
        startRaceCountdown();
      });
    }

    // Botões de Top Actions
    document.getElementById('btn-camera')?.addEventListener('click', cycleCamera);
    document.getElementById('btn-sound')?.addEventListener('click', toggleMuteUI);

    // Modal Garagem
    const garageModal = document.getElementById('garage-modal');
    document.getElementById('btn-garage')?.addEventListener('click', () => {
      garageModal?.classList.remove('hidden');
    });
    document.getElementById('btn-close-garage')?.addEventListener('click', () => {
      garageModal?.classList.add('hidden');
    });
    document.getElementById('btn-apply-garage')?.addEventListener('click', () => {
      garageModal?.classList.add('hidden');
    });

    // Customização de Cor da Lataria
    const paintChips = document.querySelectorAll('#paint-options .color-chip');
    paintChips.forEach(chip => {
      chip.addEventListener('click', () => {
        paintChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const color = chip.getAttribute('data-color');
        state.bodyColor = color;
        if (carBodyMesh) carBodyMesh.color.set(color);
      });
    });

    // Customização de Cor do Neon Underglow
    const neonChips = document.querySelectorAll('#neon-options .color-chip');
    neonChips.forEach(chip => {
      chip.addEventListener('click', () => {
        neonChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const neon = chip.getAttribute('data-neon');
        if (neon === 'off') {
          carUnderglowLight.intensity = 0;
        } else {
          carUnderglowLight.intensity = 3.5;
          carUnderglowLight.color.set(neon);
        }
      });
    });

    // Customização de Ambiente / Horário
    const envBtns = document.querySelectorAll('#env-options .env-btn');
    envBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        envBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const env = btn.getAttribute('data-env');
        setEnvironmentTheme(env);
      });
    });

    // Modal de Ajuda
    const helpModal = document.getElementById('help-modal');
    document.getElementById('btn-help')?.addEventListener('click', () => {
      helpModal?.classList.remove('hidden');
    });
    document.getElementById('btn-close-help')?.addEventListener('click', () => {
      helpModal?.classList.add('hidden');
    });
    document.getElementById('btn-close-help-confirm')?.addEventListener('click', () => {
      helpModal?.classList.add('hidden');
    });

    // Reiniciar Corrida
    document.getElementById('btn-restart-race')?.addEventListener('click', () => {
      document.getElementById('victory-modal')?.classList.add('hidden');
      restartRace();
    });
  }

  function setEnvironmentTheme(theme) {
    state.currentEnv = theme;
    if (theme === 'neon') {
      scene.fog.color.setHex(0x060913);
      renderer.setClearColor(0x060913);
      envLights[1].color.setHex(0x00f0ff);
    } else if (theme === 'sunset') {
      scene.fog.color.setHex(0x280e22);
      renderer.setClearColor(0x280e22);
      envLights[1].color.setHex(0xffaa33);
    } else if (theme === 'storm') {
      scene.fog.color.setHex(0x06181a);
      renderer.setClearColor(0x06181a);
      envLights[1].color.setHex(0x00ff88);
    }
  }

  function toggleMuteUI() {
    const isMuted = soundEngine.toggleMute();
    const iconOn = document.getElementById('sound-icon-on');
    const iconOff = document.getElementById('sound-icon-off');
    if (isMuted) {
      iconOn?.classList.add('hidden');
      iconOff?.classList.remove('hidden');
    } else {
      iconOn?.classList.remove('hidden');
      iconOff?.classList.add('hidden');
    }
  }

  function startRaceCountdown() {
    const banner = document.getElementById('countdown-banner');
    if (!banner) {
      beginRace();
      return;
    }

    banner.classList.remove('hidden');
    let count = 3;
    banner.innerText = count;

    const interval = setInterval(() => {
      count--;
      if (count > 0) {
        banner.innerText = count;
      } else if (count === 0) {
        banner.innerText = 'GO!';
        banner.style.color = 'var(--neon-green)';
        beginRace();
      } else {
        clearInterval(interval);
        banner.classList.add('hidden');
        banner.style.color = '#fff';
      }
    }, 850);
  }

  function beginRace() {
    state.started = true;
    state.raceFinished = false;
    state.raceStartTime = performance.now();
    state.currentLapStartTime = performance.now();
    state.lap = 1;
    state.currentCheckpoint = 0;
  }

  function restartRace() {
    resetCarToTrack();
    state.driftScore = 0;
    state.driftScoreCurrent = 0;
    state.maxSpeedRecorded = 0;
    startRaceCountdown();
  }

  // =================================================================
  // 14. LOOP PRINCIPAL DE RENDERIZAÇÃO (60 FPS)
  // =================================================================
  function animate() {
    requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.1); // Trava delta time para evitar teletransporte em lag

    // 1. Atualiza Física do Carro
    updatePhysics(dt);

    // 2. Atualiza Partículas (Fumaça & Nitro)
    updateParticles(dt);

    // 3. Atualiza Câmera
    updateCamera(dt);

    // 4. Atualiza Mini-Mapa
    updateMinimap();

    // 5. Atualiza HUD
    updateHUD();

    // 6. Renderiza Cena 3D
    renderer.render(scene, camera);
  }

  // Inicialização no Carregamento do DOM
  window.addEventListener('DOMContentLoaded', () => {
    initEngine();
    animate();
  });

})();
