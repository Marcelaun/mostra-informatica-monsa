// Rancho do Boiadeiro 3D - Motor Principal do Jogo (Three.js)

(function () {
  'use strict';

  // Variáveis Globais de Cena e Renderização
  let scene, camera, renderer, clock;
  let dirLight, hemiLight, ambientLight;
  let playerObj, playerVelocity, isGrounded;
  let cameraMode = 'third_person'; // 'third_person' ou 'drone'
  let orbitControls = null;
  let cameraAngleY = Math.PI;
  let cameraPitch = 0.22;
  let isPointerDragging = false;
  let prevMousePos = { x: 0, y: 0 };

  // Objetos do Rancho
  let windmillObj = null;
  let tractorObj = null;
  let troughFeedObj = null;
  let troughWaterObj = null;
  let truckObj = null;
  let horseObj = null;
  let isRidingHorse = false;
  let scaleObj = null;
  let lassoLine = null;

  // Coleções
  const cows3D = [];
  const obstacles = []; // Áreas de colisão simples
  const interactables = [];
  let particleGroup = null;

  // Teclado e Entrada
  const keys = {};
  const touchJoystick = { x: 0, y: 0, active: false };

  // Raycaster para seleção de gado
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  // ==========================================
  // 1. INICIALIZAÇÃO DA CENA THREE.JS
  // ==========================================
  function init() {
    const container = document.getElementById('game-container');
    clock = new THREE.Clock();

    // Cena
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb); // Céu azul
    scene.fog = new THREE.FogExp2(0xa3e635, 0.007); // Neblina suave de pasto

    // Câmera
    camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 3.5, 17);

    // Renderizador com Sombras Realistas
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    // OrbitControls para Modo Drone
    if (window.THREE.OrbitControls) {
      orbitControls = new THREE.OrbitControls(camera, renderer.domElement);
      orbitControls.enableDamping = true;
      orbitControls.dampingFactor = 0.05;
      orbitControls.maxPolarAngle = Math.PI / 2 - 0.05;
      orbitControls.minDistance = 5;
      orbitControls.maxDistance = 120;
      orbitControls.enabled = false; // Começa em 3ª pessoa
    }

    // Iluminação Dinâmica
    setupLighting();

    // Construção do Cenário do Rancho
    buildRanchEnvironment();

    // Criação do Peão / Jogador
    setupPlayer();

    // Criação do Rebanho Inicial
    setupInitialHerd();

    // Sistema de Partículas de Pétalas de Ipê
    setupPetalParticles();

    // Eventos de Entrada e Interface
    setupEventListeners();
    setupUI();

    // Atualiza HUD Inicial
    window.farmState.updateHUD();

    // Loop de Animação
    animate();
  }

  // ==========================================
  // 2. ILUMINAÇÃO & CICLO DE SOL / NOITE
  // ==========================================
  function setupLighting() {
    ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    hemiLight = new THREE.HemisphereLight(0xfff7ed, 0x3f6212, 0.45);
    scene.add(hemiLight);

    dirLight = new THREE.DirectionalLight(0xffedd5, 1.25);
    dirLight.position.set(40, 60, 40);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 180;
    const d = 50;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.bias = -0.0005;
    scene.add(dirLight);
  }

  function updateDayNightLighting() {
    const time = window.farmState.timeOfDay;
    // Ângulo do sol (0h = meia-noite, 6h = nascer, 12h = meio-dia, 18h = pôr do sol)
    const sunAngle = ((time - 6) / 24) * Math.PI * 2;
    const sunDistance = 70;

    const sunX = Math.cos(sunAngle) * sunDistance;
    const sunY = Math.sin(sunAngle) * sunDistance;
    const sunZ = 20;

    dirLight.position.set(sunX, Math.max(sunY, -10), sunZ);

    if (sunY > 0) {
      // Dia
      const dayIntensity = THREE.MathUtils.clamp(sunY / 30, 0.2, 1.3);
      dirLight.intensity = dayIntensity;
      dirLight.color.set(time > 16.5 || time < 7.5 ? 0xfb923c : 0xfffae0); // Dourado nas extremidades
      scene.background.set(time > 16.5 || time < 7.5 ? 0xfdba74 : 0x7dd3fc);
      scene.fog.color.set(time > 16.5 || time < 7.5 ? 0xfbbf24 : 0x86efac);
    } else {
      // Noite
      dirLight.intensity = 0.08;
      dirLight.color.set(0x93c5fd); // Luar prateado azulado
      scene.background.set(0x0a1118);
      scene.fog.color.set(0x0f172a);
    }
  }

  // ==========================================
  // 3. CONSTRUÇÃO DO CENÁRIO DA FAZENDA
  // ==========================================
  function buildRanchEnvironment() {
    // Terreno Principal com Textura de Grama Suave
    const groundGeo = new THREE.PlaneGeometry(200, 200, 40, 40);
    const groundMat = new THREE.MeshLambertMaterial({ color: 0x4d8c3f });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Estradas de Terra Batida conectando os currais
    const roadMat = new THREE.MeshLambertMaterial({ color: 0x9c7a52 });
    
    // Estrada Principal Norte-Sul
    const mainRoad = new THREE.Mesh(new THREE.PlaneGeometry(7, 90), roadMat);
    mainRoad.rotation.x = -Math.PI / 2;
    mainRoad.position.set(0, 0.02, 10);
    mainRoad.receiveShadow = true;
    scene.add(mainRoad);

    // Estrada Leste-Oeste até o Celeiro
    const crossRoad = new THREE.Mesh(new THREE.PlaneGeometry(60, 6), roadMat);
    crossRoad.rotation.x = -Math.PI / 2;
    crossRoad.position.set(10, 0.03, -15);
    crossRoad.receiveShadow = true;
    scene.add(crossRoad);

    // 1. Celeiro Rústico (Barn)
    const barn = RanchModels.createBarn();
    barn.position.set(28, 0, -15);
    scene.add(barn);
    obstacles.push({ x: 28, z: -15, radius: 8 });

    // 2. Moinho de Vento (Windmill)
    windmillObj = RanchModels.createWindmill();
    windmillObj.mesh.position.set(-28, 0, -22);
    scene.add(windmillObj.mesh);
    obstacles.push({ x: -28, z: -22, radius: 3 });

    // 3. Caminhão Boiadeiro na Entrada do Rancho
    truckObj = RanchModels.createCattleTruck();
    truckObj.position.set(0, 0, 46);
    truckObj.rotation.y = Math.PI;
    scene.add(truckObj);
    obstacles.push({ x: 0, z: 46, radius: 5 });

    interactables.push({
      type: 'truck',
      mesh: truckObj,
      pos: new THREE.Vector3(0, 0, 40),
      radius: 6,
      prompt: '[V] Embarque no Caminhão Boiadeiro',
      key: 'V',
      action: () => openTruckModal()
    });

    // 4. Trator Agrícola Fazendeiro
    tractorObj = RanchModels.createTractor();
    tractorObj.position.set(20, 0, -2);
    tractorObj.rotation.y = -Math.PI / 6;
    scene.add(tractorObj);
    // Se o trator foi comprado, fica visível, senão deixamos translúcido ou no rancho
    tractorObj.visible = true;

    // 5. Cochos de Ração e Água dentro do Curral Principal
    troughFeedObj = RanchModels.createTrough('feed');
    troughFeedObj.mesh.position.set(-10, 0, -5);
    scene.add(troughFeedObj.mesh);

    interactables.push({
      type: 'trough',
      mesh: troughFeedObj.mesh,
      pos: new THREE.Vector3(-10, 0, -5),
      radius: 4,
      prompt: '[E] Abastecer Cocho de Ração',
      key: 'E',
      action: () => fillFeedTrough()
    });

    troughWaterObj = RanchModels.createWaterTrough();
    troughWaterObj.mesh.position.set(-18, 0, -5);
    scene.add(troughWaterObj.mesh);

    interactables.push({
      type: 'water',
      mesh: troughWaterObj.mesh,
      pos: new THREE.Vector3(-18, 0, -5),
      radius: 4,
      prompt: '[E] Limpar e Encher Bebedouro',
      key: 'E',
      action: () => fillWaterTrough()
    });

    // 6. Currais de Madeira (Cercas do Piquete Principal)
    buildFencedCorral();

    // 7. Lago / Açude com Patos e Margem de Pedras
    buildRanchPond();

    // 8. Árvores Brasileiras (Ipês Amarelos e Rosas)
    buildTrees();

    // 9. Cavalo Crioulo Boiadeiro (Pronto para montar)
    horseObj = RanchModels.createHorse();
    horseObj.mesh.position.set(5, 0, 8);
    horseObj.mesh.rotation.y = Math.PI; // Olhando para o pasto
    scene.add(horseObj.mesh);

    // 10. Balança / Tronco de Pesagem de Gado com Painel Digital
    scaleObj = RanchModels.createScale();
    scaleObj.mesh.position.set(16, 0, 5);
    scene.add(scaleObj.mesh);
    obstacles.push({ x: 16, z: 5, radius: 2.5 });

    // 11. Corda de Laço 3D Dinâmica
    const lassoGeo = new THREE.BufferGeometry();
    const lassoPos = new Float32Array(6);
    lassoGeo.setAttribute('position', new THREE.BufferAttribute(lassoPos, 3));
    const lassoMat = new THREE.LineBasicMaterial({ color: 0xd97706, linewidth: 3 });
    lassoLine = new THREE.Line(lassoGeo, lassoMat);
    lassoLine.visible = false;
    scene.add(lassoLine);
  }

  // Constrói o cercado do curral
  function buildFencedCorral() {
    const fenceGroup = new THREE.Group();
    const l = 6;

    // Linha frontal (deixando vão para porteira central)
    for (let x = -30; x <= 30; x += l) {
      if (Math.abs(x) < 4) continue; // Vão da porteira
      const fence = RanchModels.createFenceSection(l);
      fence.position.set(x, 0, 15);
      fenceGroup.add(fence);
    }

    // Linha traseira
    for (let x = -30; x <= 30; x += l) {
      const fence = RanchModels.createFenceSection(l);
      fence.position.set(x, 0, -35);
      fenceGroup.add(fence);
    }

    // Laterais
    for (let z = -35; z <= 15; z += l) {
      const fenceL = RanchModels.createFenceSection(l);
      fenceL.position.set(-30, 0, z);
      fenceL.rotation.y = Math.PI / 2;
      fenceGroup.add(fenceL);

      const fenceR = RanchModels.createFenceSection(l);
      fenceR.position.set(30, 0, z);
      fenceR.rotation.y = Math.PI / 2;
      fenceGroup.add(fenceR);
    }

    // Porteira de Madeira Rústica
    const gatePostL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3, 0.4), RanchModels.materials.woodDark);
    gatePostL.position.set(-3.5, 1.5, 15);
    fenceGroup.add(gatePostL);
    const gatePostR = gatePostL.clone();
    gatePostR.position.x = 3.5;
    fenceGroup.add(gatePostR);

    // Viga superior com placa do Rancho
    const beam = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.35, 0.35), RanchModels.materials.woodDark);
    beam.position.set(0, 3.0, 15);
    fenceGroup.add(beam);

    const sign = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.7, 0.08), RanchModels.materials.woodPlank);
    sign.position.set(0, 2.8, 15.2);
    fenceGroup.add(sign);

    scene.add(fenceGroup);
  }

  // Constrói o lago da fazenda
  function buildRanchPond() {
    const pondGeo = new THREE.CylinderGeometry(14, 14, 0.4, 24);
    const pond = new THREE.Mesh(pondGeo, RanchModels.materials.water);
    pond.position.set(-45, 0.1, 15);
    pond.receiveShadow = true;
    scene.add(pond);

    // Margem com pedras arredondadas
    const stoneGeo = new THREE.DodecahedronGeometry(0.8, 1);
    const stoneMat = new THREE.MeshLambertMaterial({ color: 0x78716c });
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const stone = new THREE.Mesh(stoneGeo, stoneMat);
      stone.position.set(-45 + Math.cos(angle) * 14.2, 0.4, 15 + Math.sin(angle) * 14.2);
      stone.scale.set(1 + Math.random() * 0.4, 0.6, 1 + Math.random() * 0.4);
      scene.add(stone);
    }

    obstacles.push({ x: -45, z: 15, radius: 13 });
  }

  // Planta Ipês Amarelos e Rosas na paisagem
  function buildTrees() {
    const treePositions = [
      { x: -35, z: -10, type: 'yellow' },
      { x: -22, z: 28, type: 'yellow' },
      { x: 38, z: 18, type: 'pink' },
      { x: 42, z: -30, type: 'yellow' },
      { x: -50, z: -35, type: 'green' },
      { x: 15, z: 32, type: 'yellow' },
      { x: -12, z: 38, type: 'pink' }
    ];

    treePositions.forEach(p => {
      const tree = RanchModels.createTree(p.type);
      tree.position.set(p.x, 0, p.z);
      const scale = 0.85 + Math.random() * 0.35;
      tree.scale.set(scale, scale, scale);
      scene.add(tree);
      obstacles.push({ x: p.x, z: p.z, radius: 1.5 });
    });
  }

  // ==========================================
  // 4. CRIAÇÃO DO PEÃO / PLAYER
  // ==========================================
  function setupPlayer() {
    playerObj = RanchModels.createPlayer();
    playerObj.mesh.position.set(0, 0, 9); // Começa perto da entrada olhando para o pasto
    playerObj.mesh.rotation.y = Math.PI;   // Vira para o interior do rancho
    scene.add(playerObj.mesh);

    cameraAngleY = Math.PI; // Câmera posicionada atrás do peão olhando o pasto
    playerVelocity = new THREE.Vector3();
    isGrounded = true;
  }

  // ==========================================
  // 5. REBANHO DE GADO (NELORE, ANGUS, ETC.)
  // ==========================================
  function setupInitialHerd() {
    // 5 animais iniciais posicionados à frente do peão
    const initialHerd = [
      { breed: 'nelore', x: -3, z: -3 },
      { breed: 'angus', x: 5, z: -5 },
      { breed: 'dairy', x: -7, z: 1 },
      { breed: 'champion', x: 2, z: -10 },
      { breed: 'calf', x: -1, z: 2 }
    ];

    initialHerd.forEach(item => {
      spawnCow(item.breed, item.x, item.z);
    });
  }

  function spawnCow(breed, x, z) {
    const cowData = window.farmState.createCowData(breed);
    const cowModel = RanchModels.createCow(breed);
    
    cowModel.mesh.position.set(x, 0, z);
    cowModel.mesh.rotation.y = Math.random() * Math.PI * 2;
    scene.add(cowModel.mesh);

    cowData.model = cowModel;
    cowData.position = cowModel.mesh.position;
    cowData.targetPos = new THREE.Vector3(x, 0, z);

    window.farmState.cows.push(cowData);
    cows3D.push(cowData);

    return cowData;
  }

  // ==========================================
  // 6. SISTEMA DE PARTÍCULAS (PÉTALAS DE IPÊ)
  // ==========================================
  function setupPetalParticles() {
    const particleCount = 120;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const speeds = [];

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 120;
      positions[i * 3 + 1] = Math.random() * 14 + 1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 120;

      speeds.push({
        x: (Math.random() - 0.2) * 1.5,
        y: -0.5 - Math.random() * 0.8,
        z: (Math.random() - 0.5) * 1.5,
        osc: Math.random() * Math.PI * 2
      });
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const pMat = new THREE.PointsMaterial({
      color: 0xfacc15,
      size: 0.35,
      transparent: true,
      opacity: 0.85
    });

    particleGroup = {
      points: new THREE.Points(geometry, pMat),
      speeds: speeds,
      count: particleCount
    };
    scene.add(particleGroup.points);
  }

  function updatePetalParticles(delta) {
    if (!particleGroup) return;
    const pos = particleGroup.points.geometry.attributes.position.array;
    for (let i = 0; i < particleGroup.count; i++) {
      const s = particleGroup.speeds[i];
      s.osc += delta * 2;

      pos[i * 3] += s.x * delta + Math.sin(s.osc) * 0.05;
      pos[i * 3 + 1] += s.y * delta;
      pos[i * 3 + 2] += s.z * delta;

      if (pos[i * 3 + 1] < 0.2) {
        pos[i * 3 + 1] = 14;
        pos[i * 3] = (Math.random() - 0.5) * 120;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 120;
      }
    }
    particleGroup.points.geometry.attributes.position.needsUpdate = true;
  }

  // ==========================================
  // 7. LÓGICA DE MOVIMENTO DO PEÃO & CAVALO
  // ==========================================
  function updatePlayer(delta) {
    if (cameraMode === 'drone') return; // Câmera drone não move o peão

    const moveDir = new THREE.Vector3();
    const isRunning = keys['ShiftLeft'] || keys['ShiftRight'];
    
    // Velocidade muito maior se estiver montado a cavalo
    let speed = isRidingHorse ? (isRunning ? 18.0 : 12.0) : (isRunning ? 9.5 : 5.0);

    // Entrada de Teclado
    if (keys['KeyW'] || keys['ArrowUp']) moveDir.z -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) moveDir.z += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) moveDir.x -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) moveDir.x += 1;

    // Entrada do Joystick Touch
    if (touchJoystick.active) {
      moveDir.x = touchJoystick.x;
      moveDir.z = touchJoystick.y;
    }

    const isMoving = moveDir.lengthSq() > 0.01;

    if (isMoving) {
      moveDir.normalize();

      // Alinha com o ângulo da câmera
      moveDir.applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraAngleY);

      // Desloca o peão
      playerObj.mesh.position.x += moveDir.x * speed * delta;
      playerObj.mesh.position.z += moveDir.z * speed * delta;

      // Rotaciona o peão na direção do movimento
      const targetRotation = Math.atan2(moveDir.x, moveDir.z);
      playerObj.mesh.rotation.y = targetRotation;

      if (isRidingHorse && horseObj) {
        // Sincroniza posição e rotação do cavalo com o peão
        horseObj.mesh.position.copy(playerObj.mesh.position);
        horseObj.mesh.position.y = 0;
        horseObj.mesh.rotation.y = targetRotation;

        // O peão fica sentado erguido na sela do cavalo
        playerObj.mesh.position.y = 1.35;
        playerObj.legs[0].rotation.x = 0.6; // Pernas flexionadas na sela
        playerObj.legs[1].rotation.x = 0.6;
        playerObj.arms[0].rotation.x = -0.4; // Segurando as rédeas
        playerObj.arms[1].rotation.x = -0.4;

        // Animação de galope quadrupedal do cavalo
        const gallopFreq = isRunning ? 18 : 12;
        const gallopAngle = Math.sin(clock.getElapsedTime() * gallopFreq) * 0.75;
        horseObj.legs[0].rotation.x = gallopAngle;
        horseObj.legs[1].rotation.x = -gallopAngle;
        horseObj.legs[2].rotation.x = -gallopAngle * 0.85;
        horseObj.legs[3].rotation.x = gallopAngle * 0.85;
        horseObj.tail.rotation.x = -0.3 + Math.sin(clock.getElapsedTime() * 10) * 0.25;

        // Som de cascos de cavalo (clip-clop)
        if (Math.random() < 0.28) {
          window.ranchAudio?.playHoofStep();
        }
      } else {
        // A pé: animação de caminhada/corrida dos membros humanos
        const walkFreq = isRunning ? 14 : 9;
        const legAngle = Math.sin(clock.getElapsedTime() * walkFreq) * (isRunning ? 0.8 : 0.5);
        
        playerObj.legs[0].rotation.x = legAngle;
        playerObj.legs[1].rotation.x = -legAngle;
        playerObj.arms[0].rotation.x = -legAngle * 0.8;
        playerObj.arms[1].rotation.x = legAngle * 0.8;

        // Som de passos periódicos
        window.ranchAudio?.playFootstep();
      }
    } else {
      // Repouso
      if (isRidingHorse && horseObj) {
        horseObj.mesh.position.copy(playerObj.mesh.position);
        horseObj.mesh.position.y = 0;
        horseObj.mesh.rotation.y = playerObj.mesh.rotation.y;
        playerObj.mesh.position.y = 1.35;
        playerObj.legs[0].rotation.x = 0.6;
        playerObj.legs[1].rotation.x = 0.6;
        playerObj.arms[0].rotation.x = -0.4;
        playerObj.arms[1].rotation.x = -0.4;
        horseObj.legs.forEach(l => l.rotation.x = 0);
      } else {
        playerObj.legs[0].rotation.x = 0;
        playerObj.legs[1].rotation.x = 0;
        playerObj.arms[0].rotation.x = 0;
        playerObj.arms[1].rotation.x = 0;
      }
    }

    // Pulo simples
    if (keys['Space'] && isGrounded && !isRidingHorse) {
      playerVelocity.y = 7.0;
      isGrounded = false;
    }

    // Gravidade simples
    if (!isGrounded && !isRidingHorse) {
      playerVelocity.y -= 20.0 * delta;
      playerObj.mesh.position.y += playerVelocity.y * delta;
      if (playerObj.mesh.position.y <= 0) {
        playerObj.mesh.position.y = 0;
        playerVelocity.y = 0;
        isGrounded = true;
      }
    }

    // Limites da Fazenda (200x200m)
    playerObj.mesh.position.x = THREE.MathUtils.clamp(playerObj.mesh.position.x, -90, 90);
    playerObj.mesh.position.z = THREE.MathUtils.clamp(playerObj.mesh.position.z, -90, 90);

    // Se o peão está conduzindo um boi pelo laço, arrasta o boi junto
    if (window.farmState.ledCow) {
      const led = window.farmState.ledCow;
      const dist = led.position.distanceTo(playerObj.mesh.position);
      if (dist > 3.8) {
        const pullDir = new THREE.Vector3().subVectors(playerObj.mesh.position, led.position).normalize();
        led.position.addScaledVector(pullDir, speed * 0.9 * delta);
        led.model.mesh.rotation.y = Math.atan2(pullDir.x, pullDir.z);
      }
    }
  }

  // Função para Montar e Desmontar do Cavalo
  function toggleHorseMount() {
    const btnHorse = document.getElementById('btn-action-horse');
    const btnHorseText = document.getElementById('btn-horse-text');

    if (!isRidingHorse) {
      isRidingHorse = true;
      window.ranchAudio?.playHorseWhinny();
      window.farmState.showToast('🐎 <strong>Você montou no Cavalo Crioulo!</strong> Galope rápido pelo pasto.', 'success');
      if (btnHorse) btnHorse.classList.add('riding');
      if (btnHorseText) btnHorseText.textContent = 'Desmontar';
    } else {
      isRidingHorse = false;
      playerObj.mesh.position.y = 0;
      if (horseObj) {
        horseObj.mesh.position.copy(playerObj.mesh.position);
        playerObj.mesh.position.x += 1.8; // Passo para o lado ao apear
      }
      window.farmState.showToast('Você apeou do cavalo.', 'info');
      if (btnHorse) btnHorse.classList.remove('riding');
      if (btnHorseText) btnHorseText.textContent = 'Montar Cavalo';
    }
  }

  // ==========================================
  // 8. CÂMERA DE 3ª PESSOA SUAVE
  // ==========================================
  function updateCamera() {
    if (cameraMode === 'drone') {
      if (orbitControls) orbitControls.update();
      return;
    }

    const targetPos = playerObj.mesh.position.clone();
    targetPos.y += 1.8; // Foco nos ombros/cabeça do peão

    const camDistance = 8.0;
    const camHeight = Math.sin(cameraPitch) * camDistance + 1.2;
    const horizontalDist = Math.cos(cameraPitch) * camDistance;

    const desiredCamPos = new THREE.Vector3(
      targetPos.x - Math.sin(cameraAngleY) * horizontalDist,
      targetPos.y + camHeight,
      targetPos.z - Math.cos(cameraAngleY) * horizontalDist
    );

    camera.position.lerp(desiredCamPos, 0.1);
    camera.lookAt(targetPos);
  }

  // ==========================================
  // 9. INTELIGÊNCIA ARTIFICIAL DO REBANHO (IA)
  // ==========================================
  function updateCows(delta) {
    const farm = window.farmState;
    const curralBounds = { minX: -26, maxX: 26, minZ: -31, maxZ: 12 };

    cows3D.forEach(cow => {
      const mesh = cow.model.mesh;
      cow.stateTimer -= delta;

      // Abanar o rabo para espantar moscas (swish)
      if (cow.model.tail) {
        cow.model.tail.rotation.z = Math.sin(clock.getElapsedTime() * 4 + cow.id) * 0.45;
      }

      // Máquina de Estados da IA
      if (cow.state === 'grazing') {
        // Abaixa a cabeça para comer capim
        cow.model.neck.rotation.x = THREE.MathUtils.lerp(cow.model.neck.rotation.x, -0.65, 0.05);

        if (cow.stateTimer <= 0) {
          // Decide próximo passo: andar ou buscar água/comida
          if (cow.hunger < 50 && farm.troughs.feed.current > 0) {
            cow.state = 'eating_trough';
            cow.targetPos.set(-10 + (Math.random() - 0.5) * 3, 0, -4);
          } else if (cow.thirst < 50 && farm.troughs.water.current > 0) {
            cow.state = 'drinking';
            cow.targetPos.set(-18 + (Math.random() - 0.5) * 3, 0, -4);
          } else {
            // Passear para ponto aleatório dentro do pasto
            cow.state = 'walking';
            cow.targetPos.set(
              THREE.MathUtils.randFloat(curralBounds.minX, curralBounds.maxX),
              0,
              THREE.MathUtils.randFloat(curralBounds.minZ, curralBounds.maxZ)
            );
          }
          cow.stateTimer = 4 + Math.random() * 8;
        }
      } 
      else if (cow.state === 'walking' || cow.state === 'following') {
        // Levanta a cabeça para caminhar
        cow.model.neck.rotation.x = THREE.MathUtils.lerp(cow.model.neck.rotation.x, -0.2, 0.05);

        // Se está seguindo o berrante, o alvo é o peão
        if (cow.state === 'following') {
          cow.targetPos.copy(playerObj.mesh.position);
          cow.targetPos.x += (Math.random() - 0.5) * 5;
          cow.targetPos.z += (Math.random() - 0.5) * 5;
        }

        const toTarget = new THREE.Vector3().subVectors(cow.targetPos, mesh.position);
        toTarget.y = 0;
        const dist = toTarget.length();

        if (dist > 0.8) {
          toTarget.normalize();
          mesh.position.addScaledVector(toTarget, cow.speed * delta);

          // Rotação suave em direção ao alvo
          const targetAngle = Math.atan2(toTarget.x, toTarget.z);
          mesh.rotation.y = THREE.MathUtils.lerp(mesh.rotation.y, targetAngle, 0.1);

          // Animação de patas (walk cycle quadrúpede)
          cow.walkCycle += delta * cow.speed * 4;
          const legSwing = Math.sin(cow.walkCycle) * 0.45;
          cow.model.legs[0].rotation.x = legSwing;
          cow.model.legs[1].rotation.x = -legSwing;
          cow.model.legs[2].rotation.x = -legSwing;
          cow.model.legs[3].rotation.x = legSwing;

          // Som esporádico de chocalho ao andar
          if (Math.random() < 0.003) {
            window.ranchAudio?.playCowbell();
          }
        } else {
          // Chegou ao destino, começa a pastar
          cow.state = 'grazing';
          cow.stateTimer = 5 + Math.random() * 10;
          // Zera rotação das pernas
          cow.model.legs.forEach(l => l.rotation.x = 0);
        }
      }
      else if (cow.state === 'eating_trough') {
        // Alimentando no cocho de madeira
        cow.model.neck.rotation.x = -0.5;
        if (farm.troughs.feed.current > 0) {
          farm.troughs.feed.current = Math.max(0, farm.troughs.feed.current - delta * 0.8);
          cow.hunger = Math.min(100, cow.hunger + delta * 3.5);
        }
        if (cow.stateTimer <= 0 || cow.hunger >= 95 || farm.troughs.feed.current <= 0) {
          cow.state = 'grazing';
          cow.stateTimer = 6 + Math.random() * 6;
        }
      }
      else if (cow.state === 'drinking') {
        // Bebendo água
        cow.model.neck.rotation.x = -0.6;
        if (farm.troughs.water.current > 0) {
          farm.troughs.water.current = Math.max(0, farm.troughs.water.current - delta * 0.9);
          cow.thirst = Math.min(100, cow.thirst + delta * 4.0);
        }
        if (cow.stateTimer <= 0 || cow.thirst >= 95 || farm.troughs.water.current <= 0) {
          cow.state = 'grazing';
          cow.stateTimer = 6 + Math.random() * 6;
        }
      }

      // Mugido aleatório ocasional
      if (Math.random() < 0.0008) {
        window.ranchAudio?.playMoo(1.0, cow.breed === 'calf');
      }
    });
  }

  // ==========================================
  // 10. INTERAÇÕES & PONTO DE CONTATO
  // ==========================================
  function checkInteractions() {
    const promptEl = document.getElementById('interaction-prompt');
    const promptKeyEl = document.getElementById('prompt-key');
    const promptMsgEl = document.getElementById('prompt-message');
    const playerPos = playerObj.mesh.position;

    let activeInteractable = null;
    let minDist = 999;

    interactables.forEach(item => {
      const dist = playerPos.distanceTo(item.pos);
      if (dist < item.radius && dist < minDist) {
        minDist = dist;
        activeInteractable = item;
      }
    });

    // Também verifica se está colado a um boi leiteiro para ordenha
    let nearbyMilkingCow = null;
    cows3D.forEach(cow => {
      if (cow.breed === 'dairy' && cow.milkReady >= 5) {
        if (playerPos.distanceTo(cow.position) < 3.2) {
          nearbyMilkingCow = cow;
        }
      }
    });

    if (nearbyMilkingCow) {
      promptEl.classList.remove('hidden');
      promptKeyEl.textContent = 'F';
      promptMsgEl.textContent = `Tirar Leite da ${nearbyMilkingCow.name} (${Math.floor(nearbyMilkingCow.milkReady)}L)`;
      if (keys['KeyF']) {
        milkCow(nearbyMilkingCow);
        keys['KeyF'] = false;
      }
      return;
    }

    if (activeInteractable) {
      promptEl.classList.remove('hidden');
      promptKeyEl.textContent = activeInteractable.key;
      promptMsgEl.textContent = activeInteractable.prompt.replace(/\[\w+\]\s*/, '');

      // Acionamento pela tecla
      if (keys[`Key${activeInteractable.key}`]) {
        activeInteractable.action();
        keys[`Key${activeInteractable.key}`] = false;
      }
    } else {
      promptEl.classList.add('hidden');
    }
  }

  // Abastecer Cocho de Ração
  function fillFeedTrough() {
    const farm = window.farmState;
    if (farm.feedBags <= 0) {
      farm.showToast('⚠️ Você não tem sacos de ração! Compre mais na Casa do Colono [B].', 'warn');
      return;
    }

    farm.feedBags--;
    farm.troughs.feed.current = Math.min(farm.troughs.feed.max, farm.troughs.feed.current + 35);
    window.ranchAudio?.playFeed();
    farm.showToast('🌾 Cocho de ração abastecido! Os bois vão adorar.', 'success');
    farm.triggerQuestEvent('fill_trough');
    farm.updateHUD();
  }

  // Encher Bebedouro de Água
  function fillWaterTrough() {
    const farm = window.farmState;
    farm.troughs.water.current = farm.troughs.water.max;
    window.ranchAudio?.playFeed();
    farm.showToast('💧 Bebedouro limpo e cheio de água fresca!', 'success');
    farm.updateHUD();
  }

  // Tirar Leite da Vaca
  function milkCow(cow) {
    if (!cow || cow.milkReady < 2) return;
    const milkExtracted = Math.floor(cow.milkReady);
    cow.milkReady = 0;
    window.farmState.milk += milkExtracted;
    window.ranchAudio?.playMilking();
    window.farmState.showToast(`🥛 Você ordenhou <strong>${milkExtracted} Litros</strong> de leite fresco da ${cow.name}!`, 'success');
    window.farmState.triggerQuestEvent('milk_cow');
    window.farmState.updateHUD();
  }

  // Tocar o Berrante (Chama todo o gado!)
  function blowBerrante() {
    window.ranchAudio?.playBerrante();
    window.farmState.showToast('📯 <strong>O Berrante ecoou pela fazenda!</strong> A boiada está vindo!', 'info');

    // Todos os bois viram a cabeça e começam a trotar em direção ao peão
    cows3D.forEach(cow => {
      cow.state = 'following';
      cow.stateTimer = 12; // Segue o peão por 12 segundos
      cow.speed = 3.2; // Anda mais ligeiro ao som do berrante
    });

    window.farmState.triggerQuestEvent('berrante');
  }

  // ==========================================
  // 11. MODAIS & EVENTOS DE UI
  // ==========================================
  function setupUI() {
    // Botão Berrante
    document.getElementById('btn-action-berrante').addEventListener('click', blowBerrante);
    document.getElementById('m-btn-berrante')?.addEventListener('click', blowBerrante);

    // Botão Tratar Cocho
    document.getElementById('btn-action-fill-trough').addEventListener('click', fillFeedTrough);

    // Botão Montar a Cavalo
    document.getElementById('btn-action-horse')?.addEventListener('click', toggleHorseMount);

    // Botão Loja / Casa do Colono
    document.getElementById('btn-action-shop').addEventListener('click', openShopModal);
    document.getElementById('btn-close-shop').addEventListener('click', () => {
      document.getElementById('modal-shop').classList.add('hidden');
    });

    // Botão Caminhão / Vendas
    document.getElementById('btn-action-truck').addEventListener('click', openTruckModal);
    document.getElementById('btn-close-truck').addEventListener('click', () => {
      document.getElementById('modal-truck').classList.add('hidden');
    });

    // Botão Ajuda
    document.getElementById('btn-help-modal').addEventListener('click', () => {
      document.getElementById('modal-help').classList.remove('hidden');
    });
    document.getElementById('btn-close-help').addEventListener('click', () => {
      document.getElementById('modal-help').classList.add('hidden');
    });

    // Botão Som
    document.getElementById('btn-sound-toggle').addEventListener('click', () => {
      const enabled = window.ranchAudio.toggleSound();
      document.getElementById('sound-icon').textContent = enabled ? '🔊' : '🔇';
    });

    // Botão Câmera (Alternar 3ª Pessoa / Drone)
    document.getElementById('btn-camera-toggle').addEventListener('click', toggleCameraMode);

    // Fechar Card do Boi
    document.getElementById('btn-close-cow-card').addEventListener('click', () => {
      document.getElementById('cow-card').classList.add('hidden');
      window.farmState.selectedCow = null;
    });

    // Ações do Card do Boi
    document.getElementById('btn-pet-cow').addEventListener('click', () => {
      if (window.farmState.selectedCow) {
        window.farmState.showToast(`💖 Você fez um afago carinhoso no ${window.farmState.selectedCow.name}!`, 'success');
        window.ranchAudio?.playMoo(1.1);
        window.farmState.triggerQuestEvent('pet_cow');
      }
    });

    document.getElementById('btn-feed-cow').addEventListener('click', () => {
      if (window.farmState.selectedCow) {
        if (window.farmState.feedBags > 0) {
          window.farmState.feedBags--;
          window.farmState.selectedCow.hunger = 100;
          window.farmState.showToast(`🌾 Você deu ração na mão para ${window.farmState.selectedCow.name}!`, 'success');
          window.ranchAudio?.playFeed();
          window.farmState.updateHUD();
        } else {
          window.farmState.showToast('Sem sacos de ração no estoque!', 'warn');
        }
      }
    });

    document.getElementById('btn-milk-cow').addEventListener('click', () => {
      if (window.farmState.selectedCow) {
        milkCow(window.farmState.selectedCow);
      }
    });

    document.getElementById('btn-lead-cow').addEventListener('click', () => {
      if (window.farmState.selectedCow) {
        if (window.farmState.ledCow === window.farmState.selectedCow) {
          window.farmState.ledCow = null;
          document.getElementById('btn-lead-cow').textContent = '🪢 Laçar / Conduzir';
          window.farmState.showToast('Você soltou o laço do boi.', 'info');
        } else {
          window.farmState.ledCow = window.farmState.selectedCow;
          document.getElementById('btn-lead-cow').textContent = '🪢 Soltar Boi';
          window.farmState.showToast(`🪢 ${window.farmState.selectedCow.name} foi laçado! Ele vai te acompanhar.`, 'success');
        }
      }
    });

    // Abas da Loja
    document.querySelectorAll('.shop-tab').forEach(tab => {
      tab.addEventListener('click', (e) => {
        document.querySelectorAll('.shop-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.shop-tab-pane').forEach(p => p.classList.remove('active'));

        const targetTab = e.currentTarget.getAttribute('data-tab');
        e.currentTarget.classList.add('active');
        document.getElementById(`tab-${targetTab}`).classList.add('active');
      });
    });

    // Compras na Loja
    document.querySelectorAll('.buy-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        handleShopPurchase(e.currentTarget.getAttribute('data-buy'));
      });
    });

    // Venda de Leite no Caminhão
    document.getElementById('btn-sell-milk').addEventListener('click', () => {
      const milk = window.farmState.milk;
      if (milk <= 0) {
        window.farmState.showToast('Nenhum litro de leite para vender no momento.', 'warn');
        return;
      }
      const payout = Math.floor(milk * 4.5);
      window.farmState.milk = 0;
      window.farmState.money += payout;
      window.ranchAudio?.playCash();
      window.farmState.showToast(`💰 <strong>Venda de Leite Realizada!</strong> Você recebeu R$ ${payout.toLocaleString('pt-BR')}`, 'success');
      updateTruckModalUI();
      window.farmState.updateHUD();
    });

    // Confirmação de Venda de Gado no Caminhão
    document.getElementById('btn-confirm-truck-sale').addEventListener('click', handleTruckCattleSale);

    // Controles Mobile Virtuais
    setupMobileControls();
  }

  function toggleCameraMode() {
    if (cameraMode === 'third_person') {
      cameraMode = 'drone';
      document.getElementById('btn-camera-toggle').querySelector('.btn-txt').textContent = 'Modo Peão';
      if (orbitControls) {
        orbitControls.enabled = true;
        orbitControls.target.set(0, 0, 0);
      }
      window.farmState.showToast('🎥 <strong>Visão Aérea / Drone ativada!</strong> Arraste e dê zoom para ver o rancho.', 'info');
    } else {
      cameraMode = 'third_person';
      document.getElementById('btn-camera-toggle').querySelector('.btn-txt').textContent = 'Modo Drone';
      if (orbitControls) {
        orbitControls.enabled = false;
      }
      window.farmState.showToast('🤠 <strong>Visão em 3ª Pessoa ativada!</strong>', 'info');
    }
  }

  // ==========================================
  // 12. COMPRAS NA CASA DO COLONO (LOJA)
  // ==========================================
  function openShopModal() {
    document.getElementById('modal-shop').classList.remove('hidden');
  }

  function handleShopPurchase(itemKey) {
    const farm = window.farmState;

    const prices = {
      calf_nelore: 2800,
      steer_angus: 4200,
      cow_dairy: 3500,
      bull_champion: 9500,
      feed_5: 350,
      feed_10: 800,
      feed_25: 1800,
      upgrade_windmill: 3000,
      upgrade_troughs: 2200,
      upgrade_tractor: 7500
    };

    const cost = prices[itemKey];
    if (farm.money < cost) {
      farm.showToast('❌ Saldo insuficiente para realizar esta compra!', 'warn');
      return;
    }

    farm.money -= cost;
    window.ranchAudio?.playCash();

    // Aplicação dos efeitos da compra
    if (itemKey === 'calf_nelore') {
      spawnCow('calf', (Math.random() - 0.5) * 15, (Math.random() - 0.5) * 15);
      farm.showToast('🐂 Bezerro Nelore entregue no pasto!', 'success');
      farm.triggerQuestEvent('buy_animal');
    } else if (itemKey === 'steer_angus') {
      spawnCow('angus', (Math.random() - 0.5) * 15, (Math.random() - 0.5) * 15);
      farm.showToast('🐃 Garrote Black Angus adquirido!', 'success');
      farm.triggerQuestEvent('buy_animal');
    } else if (itemKey === 'cow_dairy') {
      spawnCow('dairy', (Math.random() - 0.5) * 15, (Math.random() - 0.5) * 15);
      farm.showToast('🐄 Vaca Girolando no curral de ordenha!', 'success');
      farm.triggerQuestEvent('buy_animal');
    } else if (itemKey === 'bull_champion') {
      spawnCow('champion', 0, 0);
      farm.showToast('👑 Grande Touro Reprodutor PO chegou ao rancho!', 'success');
      farm.triggerQuestEvent('buy_animal');
    } else if (itemKey === 'feed_5') {
      farm.feedBags += 5;
      farm.showToast('🌾 5 Sacos de feno estocados!', 'success');
    } else if (itemKey === 'feed_10') {
      farm.feedBags += 10;
      farm.showToast('🧂 10 Sacos de Sal Mineral estocados!', 'success');
    } else if (itemKey === 'feed_25') {
      farm.feedBags += 25;
      farm.showToast('🌽 25 Sacos de Ração Concentrada estocados!', 'success');
    } else if (itemKey === 'upgrade_windmill') {
      farm.upgrades.windmill = true;
      document.getElementById('upgrade-windmill-status').textContent = 'Instalado ✅';
      document.getElementById('btn-buy-windmill').disabled = true;
      farm.showToast('💨 Moinho Turbinado funcionando! Bebedouros agora enchem sozinhos.', 'success');
    } else if (itemKey === 'upgrade_troughs') {
      farm.upgrades.largeTroughs = true;
      farm.troughs.feed.max = 200;
      farm.troughs.salt.max = 200;
      document.getElementById('upgrade-troughs-status').textContent = 'Instalado ✅';
      document.getElementById('btn-buy-troughs').disabled = true;
      farm.showToast('🪵 Cochos ampliados! O gado agora engorda 40% mais rápido.', 'success');
    } else if (itemKey === 'upgrade_tractor') {
      farm.upgrades.tractor = true;
      document.getElementById('upgrade-tractor-status').textContent = 'Na Garagem ✅';
      document.getElementById('btn-buy-tractor').disabled = true;
      tractorObj.visible = true;
      farm.showToast('🚜 Trator Fazendeiro pronto para o trabalho no rancho!', 'success');
    }

    farm.updateHUD();
  }

  // ==========================================
  // 13. CAMINHÃO BOIADEIRO & VENDA DE GADO
  // ==========================================
  let selectedCowsForSale = new Set();

  function openTruckModal() {
    selectedCowsForSale.clear();
    updateTruckModalUI();
    document.getElementById('modal-truck').classList.remove('hidden');
  }

  function updateTruckModalUI() {
    const farm = window.farmState;
    // Estoque de leite
    const milkStockEl = document.getElementById('truck-milk-stock');
    const milkPayoutEl = document.getElementById('truck-milk-payout');
    if (milkStockEl) milkStockEl.textContent = `Disponível: ${Math.floor(farm.milk)} Litros`;
    if (milkPayoutEl) milkPayoutEl.textContent = `R$ ${Math.floor(farm.milk * 4.5).toLocaleString('pt-BR')}`;

    // Lista de animais
    const listContainer = document.getElementById('truck-cows-list');
    listContainer.innerHTML = '';

    farm.cows.forEach(cow => {
      const item = document.createElement('div');
      item.className = `truck-cow-item ${selectedCowsForSale.has(cow.id) ? 'selected' : ''}`;
      
      const arrobas = (cow.weight / 30).toFixed(1);
      item.innerHTML = `
        <div class="truck-cow-info">
          <h5>${cow.name}</h5>
          <span>${Math.floor(cow.weight)} kg (${arrobas} @) • Engorda: ${Math.floor(cow.growth)}%</span>
        </div>
        <div class="truck-cow-value">R$ ${Math.floor(cow.price).toLocaleString('pt-BR')}</div>
      `;

      item.addEventListener('click', () => {
        if (selectedCowsForSale.has(cow.id)) {
          selectedCowsForSale.delete(cow.id);
          item.classList.remove('selected');
        } else {
          selectedCowsForSale.add(cow.id);
          item.classList.add('selected');
        }
        recalcTruckTotal();
      });

      listContainer.appendChild(item);
    });

    recalcTruckTotal();
  }

  function recalcTruckTotal() {
    let total = 0;
    window.farmState.cows.forEach(cow => {
      if (selectedCowsForSale.has(cow.id)) {
        total += cow.price;
      }
    });

    const totalEl = document.getElementById('truck-total-payout');
    const confirmBtn = document.getElementById('btn-confirm-truck-sale');
    
    if (totalEl) totalEl.textContent = `R$ ${Math.floor(total).toLocaleString('pt-BR')}`;
    if (confirmBtn) {
      confirmBtn.disabled = selectedCowsForSale.size === 0;
      confirmBtn.textContent = `Embarcar ${selectedCowsForSale.size} ${selectedCowsForSale.size === 1 ? 'Boi' : 'Bois'} e Receber`;
    }
  }

  function handleTruckCattleSale() {
    if (selectedCowsForSale.size === 0) return;

    let totalPayout = 0;
    const remainingCows = [];

    window.farmState.cows.forEach(cow => {
      if (selectedCowsForSale.has(cow.id)) {
        totalPayout += cow.price;
        // Remove a malha 3D da cena
        scene.remove(cow.model.mesh);
        // Remove da lista de render
        const idx = cows3D.indexOf(cow);
        if (idx !== -1) cows3D.splice(idx, 1);
        if (window.farmState.selectedCow === cow) {
          window.farmState.selectedCow = null;
          document.getElementById('cow-card').classList.add('hidden');
        }
        if (window.farmState.ledCow === cow) {
          window.farmState.ledCow = null;
        }
      } else {
        remainingCows.push(cow);
      }
    });

    window.farmState.cows = remainingCows;
    window.farmState.money += totalPayout;

    window.ranchAudio?.playCash();
    window.farmState.showToast(`🚛 <strong>Lote de Gado Embarcado com Sucesso!</strong> Você recebeu R$ ${Math.floor(totalPayout).toLocaleString('pt-BR')}!`, 'success');
    window.farmState.triggerQuestEvent('sell_cow');

    selectedCowsForSale.clear();
    document.getElementById('modal-truck').classList.add('hidden');
    window.farmState.updateHUD();
  }

  // ==========================================
  // 14. SELEÇÃO DE ANIMAIS VIA CLIQUE (RAYCAST)
  // ==========================================
  function onPointerDown(e) {
    if (e.target.closest('#hud-top') || e.target.closest('#hud-bottom') || 
        e.target.closest('.modal-overlay') || e.target.closest('#cow-card') ||
        e.target.closest('#mobile-controls')) {
      return;
    }

    isPointerDragging = true;
    prevMousePos.x = e.clientX;
    prevMousePos.y = e.clientY;

    // Converte coordenadas do mouse para normalizado (-1 a +1)
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    // Testa interseção com os bois
    const cowMeshes = cows3D.map(c => c.model.mesh);
    const intersects = raycaster.intersectObjects(cowMeshes, true);

    if (intersects.length > 0) {
      let hitMesh = intersects[0].object;
      while (hitMesh.parent && !cowMeshes.includes(hitMesh)) {
        hitMesh = hitMesh.parent;
      }

      const foundCow = cows3D.find(c => c.model.mesh === hitMesh);
      if (foundCow) {
        window.farmState.selectedCow = foundCow;
        document.getElementById('cow-card').classList.remove('hidden');
        window.farmState.updateCowCard(foundCow);
        window.ranchAudio?.playCowbell();
      }
    }
  }

  function onPointerMove(e) {
    if (!isPointerDragging || cameraMode === 'drone') return;

    const deltaX = e.clientX - prevMousePos.x;
    const deltaY = e.clientY - prevMousePos.y;

    cameraAngleY += deltaX * 0.005;
    // Mantém a câmera com visão frontal dos bois sem apontar para o chão
    cameraPitch = THREE.MathUtils.clamp(cameraPitch + deltaY * 0.002, 0.08, 0.45);

    prevMousePos.x = e.clientX;
    prevMousePos.y = e.clientY;
  }

  function onPointerUp() {
    isPointerDragging = false;
  }

  // ==========================================
  // 15. CONTROLES MOBILE VIRTUAIS
  // ==========================================
  function setupMobileControls() {
    const joystickZone = document.getElementById('joystick-zone');
    const joystickKnob = document.getElementById('joystick-knob');
    if (!joystickZone) return;

    let touchId = null;
    let zoneRect = null;

    joystickZone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const touch = e.changedTouches[0];
      touchId = touch.identifier;
      zoneRect = joystickZone.getBoundingClientRect();
      handleJoystickTouch(touch);
    }, { passive: false });

    joystickZone.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === touchId) {
          handleJoystickTouch(e.changedTouches[i]);
          break;
        }
      }
    }, { passive: false });

    const endTouch = (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === touchId) {
          touchId = null;
          touchJoystick.active = false;
          touchJoystick.x = 0;
          touchJoystick.y = 0;
          joystickKnob.style.transform = `translate(-50%, -50%)`;
          break;
        }
      }
    };

    joystickZone.addEventListener('touchend', endTouch);
    joystickZone.addEventListener('touchcancel', endTouch);

    function handleJoystickTouch(touch) {
      const centerX = zoneRect.left + zoneRect.width / 2;
      const centerY = zoneRect.top + zoneRect.height / 2;

      let dx = touch.clientX - centerX;
      let dy = touch.clientY - centerY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const maxRadius = zoneRect.width / 2;

      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }

      joystickKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;

      touchJoystick.active = true;
      touchJoystick.x = dx / maxRadius;
      touchJoystick.y = dy / maxRadius;
    }

    // Botões mobile
    document.getElementById('m-btn-jump')?.addEventListener('click', () => {
      if (isGrounded) {
        playerVelocity.y = 7.0;
        isGrounded = false;
      }
    });

    document.getElementById('m-btn-interact')?.addEventListener('click', () => {
      // Dispara interação contextual mais próxima
      checkInteractions();
      const promptEl = document.getElementById('interaction-prompt');
      if (!promptEl.classList.contains('hidden')) {
        const key = document.getElementById('prompt-key').textContent;
        if (key === 'E') fillFeedTrough();
        else if (key === 'V') openTruckModal();
      }
    });
  }

  // ==========================================
  // 16. EVENTOS DE TECLADO E REDIMENSIONAMENTO
  // ==========================================
  function setupEventListeners() {
    window.addEventListener('keydown', (e) => {
      keys[e.code] = true;
      
      // Atalhos rápidos
      if (e.code === 'KeyH') blowBerrante();
      if (e.code === 'KeyR') toggleHorseMount();
      if (e.code === 'KeyB') openShopModal();
      if (e.code === 'KeyV') openTruckModal();
      if (e.code === 'KeyC') toggleCameraMode();
    });

    window.addEventListener('keyup', (e) => {
      keys[e.code] = false;
    });

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  // ==========================================
  // 17. LOOP PRINCIPAL DE ANIMAÇÃO (60 FPS)
  // ==========================================
  function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.1);

    // 1. Atualizar Simulação Econômica e Tempo
    window.farmState.updateSimulation(delta);

    // 2. Atualizar Iluminação de Sol/Lua
    updateDayNightLighting();

    // 3. Atualizar Movimentação do Peão
    updatePlayer(delta);

    // 4. Atualizar Câmera
    updateCamera();

    // 5. Atualizar Inteligência Artificial do Gado
    updateCows(delta);

    // 6. Girar as Pás do Moinho de Vento
    if (windmillObj && windmillObj.blades) {
      windmillObj.blades.rotation.z -= delta * 1.5;
    }

    // 7. Atualizar Partículas de Pétalas
    updatePetalParticles(delta);

    // 8. Checar Interações de Proximidade (Prompt)
    checkInteractions();

    // 9. Atualizar Linha do Laço 3D Dinâmica
    if (lassoLine) {
      if (window.farmState.ledCow) {
        lassoLine.visible = true;
        const pos = lassoLine.geometry.attributes.position.array;
        const p1 = playerObj.mesh.position;
        const p2 = window.farmState.ledCow.position;
        pos[0] = p1.x;
        pos[1] = p1.y + (isRidingHorse ? 1.8 : 1.2);
        pos[2] = p1.z;
        pos[3] = p2.x;
        pos[4] = p2.y + 1.4;
        pos[5] = p2.z;
        lassoLine.geometry.attributes.position.needsUpdate = true;
      } else {
        lassoLine.visible = false;
      }
    }

    // 10. Atualizar Balança de Pesagem de Gado
    if (scaleObj) {
      let cowOnScale = null;
      for (let i = 0; i < cows3D.length; i++) {
        const c = cows3D[i];
        const distToScale = c.position.distanceTo(new THREE.Vector3(16, 0, 5));
        if (distToScale < 2.5) {
          cowOnScale = c;
          break;
        }
      }
      if (cowOnScale) {
        scaleObj.updateWeightDisplay(cowOnScale.weight);
      }
    }

    // 11. Renderizar Cena
    renderer.render(scene, camera);
  }

  // Inicializa o jogo assim que a página estiver pronta
  window.addEventListener('DOMContentLoaded', init);
})();
