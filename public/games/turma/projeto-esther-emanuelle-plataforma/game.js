/**
 * Sky Hopper 3D - Jogo de Salto em Plataforma com Three.js
 * Desenvolvido com mecânica precisa de salto parabólico, detecção de colisão,
 * estética 3D moderna, múltiplos personagens jogáveis e efeitos de partículas.
 */

// ==========================================
// CONFIGURAÇÕES GERAIS DO JOGO
// ==========================================
const CONFIG = {
  gravity: 34,
  minChargeTime: 0.08,   // Segundos mínimos
  maxChargeTime: 1.5,    // Segundos máximos para carga cheia
  minDistance: 4.8,      // Distância mínima da próxima plataforma
  maxDistance: 8.8,      // Distância máxima da próxima plataforma
  jumpHeight: 3.6,       // Altura máxima do arco parabólico
  platformHeight: 1.8,   // Altura visual das plataformas
  platformSize: 2.6,     // Largura padrão da plataforma
  characterSize: 0.85,   // Tamanho do mascote
  themeNight: false,
};

// Paleta de cores vibrantes para plataformas
const PLATFORM_COLORS = [
  { top: 0xFF6B6B, body: 0xEE5253 }, // Coral
  { top: 0x4E65FF, body: 0x3A4BDC }, // Azul Real
  { top: 0x05D550, body: 0x04B343 }, // Esmeralda
  { top: 0xFFA000, body: 0xE68A00 }, // Dourado
  { top: 0x9B51E0, body: 0x7E35C6 }, // Roxo Mágico
  { top: 0x00D2D3, body: 0x01A3A4 }, // Ciano
  { top: 0xFF7675, body: 0xD63031 }, // Rosa Claro
  { top: 0x2ECC71, body: 0x27AE60 }, // Verde Menta
];

// ==========================================
// GALERIA DE PERSONAGENS 3D (SKINS)
// ==========================================
const CHARACTERS = [
  {
    id: 'robot',
    name: 'Robô Hopper',
    icon: '🤖',
    tag: 'Clássico',
    tagColor: '#4E65FF',
    desc: 'Visor LED com olhinhos digitais, fones de estúdio e antena neon.',
    color: 0xFF5252,
    avatarBg: 'linear-gradient(135deg, #FF6B6B, #FF8E53)',
  },
  {
    id: 'neko',
    name: 'Neko Kitty',
    icon: '🐱',
    tag: 'Fofo',
    tagColor: '#FF6B8B',
    desc: 'Orelhinhas de gatinho, sininho dourado no peito, bochechas rosadas e rabinho.',
    color: 0xFFB6C1,
    avatarBg: 'linear-gradient(135deg, #FFB6C1, #FF758C)',
  },
  {
    id: 'ninja',
    name: 'Cyber Ninja',
    icon: '🥷',
    tag: 'Ágil',
    tagColor: '#D63031',
    desc: 'Faixa vermelha com laço na nuca, olhos furtivos e katana dourada nas costas.',
    color: 0x2D3436,
    avatarBg: 'linear-gradient(135deg, #2D3436, #D63031)',
  },
  {
    id: 'astronaut',
    name: 'Astro Spaceman',
    icon: '🚀',
    tag: 'Cósmico',
    tagColor: '#00CEC9',
    desc: 'Traje espacial com visor dourado panorâmico e propulsores a jato azuis.',
    color: 0xDFE6E9,
    avatarBg: 'linear-gradient(135deg, #00CEC9, #0984E3)',
  },
  {
    id: 'king',
    name: 'Rei Dourado',
    icon: '👑',
    tag: 'Lendário',
    tagColor: '#F39C12',
    desc: 'Coroa de ouro nobre com rubis vermelhos incrustados e capa carmesim.',
    color: 0xF1C40F,
    metalness: 0.8,
    roughness: 0.2,
    avatarBg: 'linear-gradient(135deg, #F1C40F, #E67E22)',
  },
  {
    id: 'wizard',
    name: 'Mago Arcano',
    icon: '🧙‍♂️',
    tag: 'Místico',
    tagColor: '#9B59B6',
    desc: 'Chapéu clássico de feiticeiro com fivela de ouro e orbe mágico flutuante.',
    color: 0x6C5CE7,
    avatarBg: 'linear-gradient(135deg, #6C5CE7, #8E44AD)',
  },
  {
    id: 'froggy',
    name: 'Froggy Sapinho',
    icon: '🐸',
    tag: 'Saltador',
    tagColor: '#2ECC71',
    desc: 'Olhos esbugalhados no topo da cabeça, bochechas rosadas e sorriso sapeca.',
    color: 0x2ED573,
    avatarBg: 'linear-gradient(135deg, #2ED573, #10AC84)',
  },
  {
    id: 'punk',
    name: 'Cyberpunk Neon',
    icon: '⚡',
    tag: 'Neon',
    tagColor: '#00F2FE',
    desc: 'Moicano 3D neon magenta brilhante e óculos futuristas espelhados.',
    color: 0x0984E3,
    avatarBg: 'linear-gradient(135deg, #0984E3, #FF007F)',
  },
];

class SkyHopperGame {
  constructor() {
    this.score = 0;
    this.highScore = parseInt(localStorage.getItem('skyhopper_highscore') || '0', 10);
    this.selectedCharacter = localStorage.getItem('skyhopper_selected_character') || 'robot';
    this.combo = 0;
    this.gameState = 'START'; // 'START' | 'IDLE' | 'CHARGING' | 'JUMPING' | 'FALLING' | 'GAMEOVER'
    
    // Controle de carga do salto
    this.chargeStartTime = 0;
    this.currentChargeRatio = 0;
    this.jumpProgress = 0;
    this.jumpDuration = 0.52;
    
    // Posições de Salto
    this.jumpStartPos = new THREE.Vector3();
    this.jumpTargetPos = new THREE.Vector3();
    this.nextDirection = new THREE.Vector3(1, 0, 0);
    
    // Elementos da cena
    this.platforms = [];
    this.particles = [];
    this.clouds = [];
    
    // Referências animáveis do personagem atual
    this.antennaLight = null;
    this.tailMesh = null;
    this.magicOrb = null;
    this.headbandTies = null;

    this.cameraOffset = new THREE.Vector3(12, 14, 12);
    this.cameraLookTarget = new THREE.Vector3(0, 0, 0);

    this.initDOM();
    this.initThree();
    this.initLights();
    this.initEnvironment();
    this.createCharacter();
    this.initEvents();
    
    // Inicia loop de renderização
    this.clock = new THREE.Clock();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  // ==========================================
  // INICIALIZAÇÃO DO DOM E HUD
  // ==========================================
  initDOM() {
    this.container = document.getElementById('game-container');
    this.scoreDisplay = document.getElementById('score-display');
    this.scoreContainer = document.querySelector('.score-container');
    this.comboDisplay = document.getElementById('combo-display');
    this.chargeMeter = document.getElementById('charge-meter-container');
    this.chargeFill = document.getElementById('charge-bar-fill');
    
    this.startScreen = document.getElementById('start-screen');
    this.startBtn = document.getElementById('start-btn');
    this.startHighScore = document.getElementById('start-highscore');
    
    this.gameOverScreen = document.getElementById('game-over-screen');
    this.restartBtn = document.getElementById('restart-btn');
    this.finalScoreEl = document.getElementById('final-score');
    this.bestScoreEl = document.getElementById('best-score');
    this.newRecordAlert = document.getElementById('new-record-alert');
    
    this.soundBtn = document.getElementById('sound-btn');
    this.themeBtn = document.getElementById('theme-btn');

    // Elementos de Personagem
    this.charBtn = document.getElementById('char-btn');
    this.charModal = document.getElementById('character-modal');
    this.closeCharModalBtn = document.getElementById('close-char-modal-btn');
    this.openCharModalStart = document.getElementById('open-char-modal-start');
    this.openCharModalGameover = document.getElementById('open-char-modal-gameover');
    this.charactersGrid = document.getElementById('characters-grid');
    this.startCharIcon = document.getElementById('start-char-icon');
    this.startCharName = document.getElementById('start-char-name');

    this.startHighScore.textContent = this.highScore;
    this.updateSoundBtnUI();
    this.renderCharacterGallery();
    this.updateCharacterUI();
  }

  // ==========================================
  // INICIALIZAÇÃO DO THREE.JS (CENA, CÂMERA, RENDERER)
  // ==========================================
  initThree() {
    this.scene = new THREE.Scene();
    
    const aspect = window.innerWidth / window.innerHeight;
    const d = 9.5;
    this.camera = new THREE.OrthographicCamera(-d * aspect, d * aspect, d, -d, 0.1, 120);
    this.camera.position.copy(this.cameraOffset);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.scene.fog = new THREE.FogExp2(0xA0D8EF, 0.015);
  }

  // ==========================================
  // ILUMINAÇÃO
  // ==========================================
  initLights() {
    this.ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.65);
    this.scene.add(this.ambientLight);

    this.dirLight = new THREE.DirectionalLight(0xFFFFFF, 0.85);
    this.dirLight.position.set(16, 28, 12);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.width = 2048;
    this.dirLight.shadow.mapSize.height = 2048;
    this.dirLight.shadow.camera.near = 0.5;
    this.dirLight.shadow.camera.far = 70;
    
    const shadowD = 16;
    this.dirLight.shadow.camera.left = -shadowD;
    this.dirLight.shadow.camera.right = shadowD;
    this.dirLight.shadow.camera.top = shadowD;
    this.dirLight.shadow.camera.bottom = -shadowD;
    this.dirLight.shadow.bias = -0.0005;

    this.scene.add(this.dirLight);

    this.hemiLight = new THREE.HemisphereLight(0xFFFFFF, 0xD4C4FB, 0.4);
    this.scene.add(this.hemiLight);
  }

  // ==========================================
  // AMBIENTE (NUVENS FLUTUANTES)
  // ==========================================
  initEnvironment() {
    this.cloudsGroup = new THREE.Group();
    this.scene.add(this.cloudsGroup);

    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      roughness: 0.3,
      transparent: true,
      opacity: 0.85,
    });

    for (let i = 0; i < 15; i++) {
      const cloud = this.createCloudMesh(cloudMat);
      cloud.position.set(
        (Math.random() - 0.5) * 65,
        -2.5 - Math.random() * 4,
        (Math.random() - 0.5) * 65
      );
      cloud.userData = { speed: 0.35 + Math.random() * 0.65 };
      this.cloudsGroup.add(cloud);
      this.clouds.push(cloud);
    }
  }

  createCloudMesh(material) {
    const cloud = new THREE.Group();
    const count = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const radius = 1.3 + Math.random() * 1.5;
      const geom = new THREE.SphereGeometry(radius, 12, 12);
      const puff = new THREE.Mesh(geom, material);
      puff.position.set(
        (i - count / 2) * 1.6,
        (Math.random() - 0.5) * 0.5,
        (Math.random() - 0.5) * 0.8
      );
      puff.scale.set(1, 0.65, 0.9);
      cloud.add(puff);
    }
    return cloud;
  }

  // ==========================================
  // CRIAÇÃO DA ESTRUTURA DO PERSONAGEM
  // ==========================================
  createCharacter() {
    this.characterGroup = new THREE.Group();

    // Sombra projetada no chão
    const shadowGeo = new THREE.PlaneGeometry(1.3, 1.3);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    this.charShadow = new THREE.Mesh(shadowGeo, shadowMat);
    this.charShadow.rotation.x = -Math.PI / 2;
    this.charShadow.position.y = 0.02;
    this.scene.add(this.charShadow);

    // Grupo visual interno (controla squash, stretch e cambalhota local)
    this.charVisual = new THREE.Group();
    this.characterGroup.add(this.charVisual);

    // Monta o modelo 3D do personagem selecionado
    this.buildCharacterMesh(this.selectedCharacter);

    this.scene.add(this.characterGroup);
  }

  // ==========================================
  // CONSTRUTOR DE SKINS 3D DINÂMICAS
  // ==========================================
  buildCharacterMesh(charId) {
    // Limpa malhas anteriores do charVisual
    while (this.charVisual.children.length > 0) {
      this.charVisual.remove(this.charVisual.children[0]);
    }

    this.antennaLight = null;
    this.tailMesh = null;
    this.magicOrb = null;
    this.headbandTies = null;

    const charData = CHARACTERS.find(c => c.id === charId) || CHARACTERS[0];

    // Corpo cúbico padrão
    const bodyGeo = new THREE.BoxGeometry(0.85, 0.95, 0.85);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: charData.color,
      roughness: charData.roughness !== undefined ? charData.roughness : 0.25,
      metalness: charData.metalness !== undefined ? charData.metalness : 0.1,
    });
    this.charBody = new THREE.Mesh(bodyGeo, bodyMat);
    this.charBody.castShadow = true;
    this.charBody.receiveShadow = true;
    this.charBody.position.y = 0.475;
    this.charVisual.add(this.charBody);

    switch (charId) {
      case 'robot': {
        // Robô Hopper
        const visorGeo = new THREE.BoxGeometry(0.65, 0.35, 0.1);
        const visorMat = new THREE.MeshStandardMaterial({ color: 0x1E272E, roughness: 0.1 });
        const visor = new THREE.Mesh(visorGeo, visorMat);
        visor.position.set(0, 0.55, 0.43);
        this.charVisual.add(visor);

        const eyeGeo = new THREE.BoxGeometry(0.12, 0.16, 0.05);
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0x00F2FE });
        const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
        leftEye.position.set(-0.16, 0.55, 0.48);
        this.charVisual.add(leftEye);
        const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
        rightEye.position.set(0.16, 0.55, 0.48);
        this.charVisual.add(rightEye);

        const poleGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.28);
        const poleMat = new THREE.MeshStandardMaterial({ color: 0xDCDDE1 });
        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.set(0, 1.05, 0);
        this.charVisual.add(pole);

        const tipGeo = new THREE.SphereGeometry(0.1, 12, 12);
        const tipMat = new THREE.MeshBasicMaterial({ color: 0xFFD200 });
        this.antennaLight = new THREE.Mesh(tipGeo, tipMat);
        this.antennaLight.position.set(0, 1.22, 0);
        this.charVisual.add(this.antennaLight);

        const earGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.12, 16);
        const earMat = new THREE.MeshStandardMaterial({ color: 0x2C3E50 });
        const leftEar = new THREE.Mesh(earGeo, earMat);
        leftEar.rotation.z = Math.PI / 2;
        leftEar.position.set(-0.46, 0.55, 0);
        this.charVisual.add(leftEar);
        const rightEar = new THREE.Mesh(earGeo, earMat);
        rightEar.rotation.z = Math.PI / 2;
        rightEar.position.set(0.46, 0.55, 0);
        this.charVisual.add(rightEar);
        break;
      }

      case 'neko': {
        // Neko Kitty
        const earOuterGeo = new THREE.ConeGeometry(0.22, 0.38, 4);
        const earOuterMat = new THREE.MeshStandardMaterial({ color: 0xFFB6C1 });
        const earInnerGeo = new THREE.ConeGeometry(0.14, 0.26, 4);
        const earInnerMat = new THREE.MeshStandardMaterial({ color: 0xFF69B4 });

        const leftEarOuter = new THREE.Mesh(earOuterGeo, earOuterMat);
        leftEarOuter.position.set(-0.28, 1.08, 0.05);
        leftEarOuter.rotation.y = Math.PI / 4;
        leftEarOuter.rotation.z = 0.15;
        this.charVisual.add(leftEarOuter);

        const leftEarInner = new THREE.Mesh(earInnerGeo, earInnerMat);
        leftEarInner.position.set(-0.28, 1.08, 0.12);
        leftEarInner.rotation.y = Math.PI / 4;
        this.charVisual.add(leftEarInner);

        const rightEarOuter = new THREE.Mesh(earOuterGeo, earOuterMat);
        rightEarOuter.position.set(0.28, 1.08, 0.05);
        rightEarOuter.rotation.y = Math.PI / 4;
        rightEarOuter.rotation.z = -0.15;
        this.charVisual.add(rightEarOuter);

        const rightEarInner = new THREE.Mesh(earInnerGeo, earInnerMat);
        rightEarInner.position.set(0.28, 1.08, 0.12);
        rightEarInner.rotation.y = Math.PI / 4;
        this.charVisual.add(rightEarInner);

        const eyeMat = new THREE.MeshBasicMaterial({ color: 0x2C3E50 });
        const shineMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
        
        const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.04), eyeMat);
        leftEye.position.set(-0.18, 0.52, 0.44);
        this.charVisual.add(leftEye);
        const leftShine = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.02), shineMat);
        leftShine.position.set(-0.16, 0.56, 0.465);
        this.charVisual.add(leftShine);

        const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.04), eyeMat);
        rightEye.position.set(0.18, 0.52, 0.44);
        this.charVisual.add(rightEye);
        const rightShine = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.02), shineMat);
        rightShine.position.set(0.20, 0.56, 0.465);
        this.charVisual.add(rightShine);

        const noseGeo = new THREE.ConeGeometry(0.06, 0.08, 3);
        const noseMat = new THREE.MeshBasicMaterial({ color: 0xFF69B4 });
        const nose = new THREE.Mesh(noseGeo, noseMat);
        nose.rotation.z = Math.PI;
        nose.position.set(0, 0.42, 0.44);
        this.charVisual.add(nose);

        const cheekMat = new THREE.MeshBasicMaterial({ color: 0xFFAAA6, transparent: true, opacity: 0.85 });
        const leftCheek = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.02), cheekMat);
        leftCheek.position.set(-0.28, 0.40, 0.435);
        this.charVisual.add(leftCheek);
        const rightCheek = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.02), cheekMat);
        rightCheek.position.set(0.28, 0.40, 0.435);
        this.charVisual.add(rightCheek);

        const bellGeo = new THREE.SphereGeometry(0.09, 12, 12);
        const bellMat = new THREE.MeshStandardMaterial({ color: 0xFFD700, metalness: 0.8, roughness: 0.2 });
        const bell = new THREE.Mesh(bellGeo, bellMat);
        bell.position.set(0, 0.15, 0.44);
        this.charVisual.add(bell);

        const tailGroup = new THREE.Group();
        tailGroup.position.set(0, 0.2, -0.42);
        const tailGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.4, 8);
        const tailMat = new THREE.MeshStandardMaterial({ color: 0xFFB6C1 });
        const tailMesh = new THREE.Mesh(tailGeo, tailMat);
        tailMesh.rotation.x = -Math.PI / 4;
        tailMesh.position.set(0, 0.15, -0.12);
        tailGroup.add(tailMesh);
        this.charVisual.add(tailGroup);
        this.tailMesh = tailGroup;
        break;
      }

      case 'ninja': {
        // Cyber Ninja
        const headbandGeo = new THREE.BoxGeometry(0.88, 0.18, 0.88);
        const headbandMat = new THREE.MeshStandardMaterial({ color: 0xD63031 });
        const headband = new THREE.Mesh(headbandGeo, headbandMat);
        headband.position.set(0, 0.68, 0);
        this.charVisual.add(headband);

        const plateGeo = new THREE.BoxGeometry(0.28, 0.12, 0.04);
        const plateMat = new THREE.MeshStandardMaterial({ color: 0xDCDDE1, metalness: 0.8, roughness: 0.3 });
        const plate = new THREE.Mesh(plateGeo, plateMat);
        plate.position.set(0, 0.68, 0.46);
        this.charVisual.add(plate);

        const tieGroup = new THREE.Group();
        tieGroup.position.set(0, 0.68, -0.45);
        const tieGeo = new THREE.BoxGeometry(0.08, 0.4, 0.02);
        const tieMat = new THREE.MeshStandardMaterial({ color: 0xD63031 });
        const tie1 = new THREE.Mesh(tieGeo, tieMat);
        tie1.position.set(-0.06, -0.15, 0);
        tie1.rotation.z = 0.2;
        const tie2 = new THREE.Mesh(tieGeo, tieMat);
        tie2.position.set(0.06, -0.18, 0);
        tie2.rotation.z = -0.15;
        tieGroup.add(tie1);
        tieGroup.add(tie2);
        this.charVisual.add(tieGroup);
        this.headbandTies = tieGroup;

        const eyeGeo = new THREE.BoxGeometry(0.16, 0.07, 0.04);
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0xFF4757 });
        const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
        leftEye.position.set(-0.16, 0.48, 0.44);
        this.charVisual.add(leftEye);
        const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
        rightEye.position.set(0.16, 0.48, 0.44);
        this.charVisual.add(rightEye);

        const swordGroup = new THREE.Group();
        swordGroup.position.set(0, 0.5, -0.44);
        swordGroup.rotation.z = Math.PI / 4;
        const sheathGeo = new THREE.BoxGeometry(0.1, 0.9, 0.06);
        const sheathMat = new THREE.MeshStandardMaterial({ color: 0x1E272E });
        const sheath = new THREE.Mesh(sheathGeo, sheathMat);
        swordGroup.add(sheath);
        const hiltGeo = new THREE.BoxGeometry(0.14, 0.22, 0.08);
        const hiltMat = new THREE.MeshStandardMaterial({ color: 0xF1C40F, metalness: 0.7 });
        const hilt = new THREE.Mesh(hiltGeo, hiltMat);
        hilt.position.y = 0.5;
        swordGroup.add(hilt);
        this.charVisual.add(swordGroup);
        break;
      }

      case 'astronaut': {
        // Astro Spaceman
        const visorGeo = new THREE.BoxGeometry(0.68, 0.42, 0.2);
        const visorMat = new THREE.MeshStandardMaterial({
          color: 0xF1C40F,
          metalness: 0.9,
          roughness: 0.1,
        });
        const visor = new THREE.Mesh(visorGeo, visorMat);
        visor.position.set(0, 0.52, 0.38);
        this.charVisual.add(visor);

        const packGeo = new THREE.BoxGeometry(0.55, 0.65, 0.25);
        const packMat = new THREE.MeshStandardMaterial({ color: 0xBDC3C7, roughness: 0.3 });
        const pack = new THREE.Mesh(packGeo, packMat);
        pack.position.set(0, 0.48, -0.48);
        this.charVisual.add(pack);

        const tankGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.5, 12);
        const tankMat = new THREE.MeshStandardMaterial({ color: 0xECF0F1 });
        const tankL = new THREE.Mesh(tankGeo, tankMat);
        tankL.position.set(-0.16, 0.48, -0.58);
        this.charVisual.add(tankL);
        const tankR = new THREE.Mesh(tankGeo, tankMat);
        tankR.position.set(0.16, 0.48, -0.58);
        this.charVisual.add(tankR);

        const nozzleGeo = new THREE.CylinderGeometry(0.08, 0.05, 0.15, 12);
        const nozzleMat = new THREE.MeshBasicMaterial({ color: 0x00F2FE });
        const nozL = new THREE.Mesh(nozzleGeo, nozzleMat);
        nozL.position.set(-0.16, 0.18, -0.58);
        this.charVisual.add(nozL);
        const nozR = new THREE.Mesh(nozzleGeo, nozzleMat);
        nozR.position.set(0.16, 0.18, -0.58);
        this.charVisual.add(nozR);
        break;
      }

      case 'king': {
        // Rei Dourado
        const crownBaseGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.14, 16);
        const crownMat = new THREE.MeshStandardMaterial({ color: 0xF1C40F, metalness: 0.85, roughness: 0.15 });
        const crownBase = new THREE.Mesh(crownBaseGeo, crownMat);
        crownBase.position.set(0, 1.02, 0);
        this.charVisual.add(crownBase);

        const spikeGeo = new THREE.ConeGeometry(0.12, 0.28, 4);
        const rubyGeo = new THREE.SphereGeometry(0.055, 8, 8);
        const rubyMat = new THREE.MeshBasicMaterial({ color: 0xE74C3C });

        [-0.26, 0, 0.26].forEach((xOffset) => {
          const spike = new THREE.Mesh(spikeGeo, crownMat);
          spike.position.set(xOffset, 1.22, 0.2);
          this.charVisual.add(spike);

          const ruby = new THREE.Mesh(rubyGeo, rubyMat);
          ruby.position.set(xOffset, 1.15, 0.32);
          this.charVisual.add(ruby);
        });

        const capeGeo = new THREE.BoxGeometry(0.78, 0.88, 0.08);
        const capeMat = new THREE.MeshStandardMaterial({ color: 0xC0392B, roughness: 0.6 });
        const cape = new THREE.Mesh(capeGeo, capeMat);
        cape.position.set(0, 0.42, -0.46);
        this.charVisual.add(cape);

        const eyeGeo = new THREE.BoxGeometry(0.12, 0.14, 0.04);
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0x2C3E50 });
        const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
        leftEye.position.set(-0.16, 0.52, 0.44);
        this.charVisual.add(leftEye);
        const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
        rightEye.position.set(0.16, 0.52, 0.44);
        this.charVisual.add(rightEye);
        break;
      }

      case 'wizard': {
        // Mago Arcano
        const brimGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.06, 24);
        const hatMat = new THREE.MeshStandardMaterial({ color: 0x341F97, roughness: 0.4 });
        const brim = new THREE.Mesh(brimGeo, hatMat);
        brim.position.set(0, 0.98, 0);
        this.charVisual.add(brim);

        const coneGeo = new THREE.ConeGeometry(0.38, 0.85, 16);
        const cone = new THREE.Mesh(coneGeo, hatMat);
        cone.position.set(0, 1.4, -0.05);
        cone.rotation.x = -0.15;
        this.charVisual.add(cone);

        const ribbonGeo = new THREE.CylinderGeometry(0.40, 0.40, 0.1, 20);
        const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xF1C40F, metalness: 0.7 });
        const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
        ribbon.position.set(0, 1.05, 0);
        this.charVisual.add(ribbon);

        const eyeGeo = new THREE.BoxGeometry(0.12, 0.14, 0.04);
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0xFFD200 });
        const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
        leftEye.position.set(-0.16, 0.52, 0.44);
        this.charVisual.add(leftEye);
        const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
        rightEye.position.set(0.16, 0.52, 0.44);
        this.charVisual.add(rightEye);

        const orbGeo = new THREE.SphereGeometry(0.12, 16, 16);
        const orbMat = new THREE.MeshBasicMaterial({ color: 0x00F2FE });
        this.magicOrb = new THREE.Mesh(orbGeo, orbMat);
        this.magicOrb.position.set(0.48, 1.1, 0.35);
        this.charVisual.add(this.magicOrb);
        break;
      }

      case 'froggy': {
        // Froggy Sapinho
        const eyeBallGeo = new THREE.SphereGeometry(0.24, 16, 16);
        const eyeBallMat = new THREE.MeshStandardMaterial({ color: 0x2ED573 });
        
        const leftBall = new THREE.Mesh(eyeBallGeo, eyeBallMat);
        leftBall.position.set(-0.26, 1.05, 0.15);
        this.charVisual.add(leftBall);
        const rightBall = new THREE.Mesh(eyeBallGeo, eyeBallMat);
        rightBall.position.set(0.26, 1.05, 0.15);
        this.charVisual.add(rightBall);

        const pupilGeo = new THREE.SphereGeometry(0.14, 12, 12);
        const pupilMat = new THREE.MeshBasicMaterial({ color: 0x1E272E });
        const leftPupil = new THREE.Mesh(pupilGeo, pupilMat);
        leftPupil.position.set(-0.26, 1.08, 0.28);
        this.charVisual.add(leftPupil);
        const rightPupil = new THREE.Mesh(pupilGeo, pupilMat);
        rightPupil.position.set(0.26, 1.08, 0.28);
        this.charVisual.add(rightPupil);

        const shineGeo = new THREE.SphereGeometry(0.045, 8, 8);
        const shineMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
        const leftShine = new THREE.Mesh(shineGeo, shineMat);
        leftShine.position.set(-0.22, 1.13, 0.38);
        this.charVisual.add(leftShine);
        const rightShine = new THREE.Mesh(shineGeo, shineMat);
        rightShine.position.set(0.30, 1.13, 0.38);
        this.charVisual.add(rightShine);

        const cheekMat = new THREE.MeshBasicMaterial({ color: 0xFFAAA6, transparent: true, opacity: 0.85 });
        const cheekL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.02), cheekMat);
        cheekL.position.set(-0.28, 0.42, 0.44);
        this.charVisual.add(cheekL);
        const cheekR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.02), cheekMat);
        cheekR.position.set(0.28, 0.42, 0.44);
        this.charVisual.add(cheekR);

        const mouthGeo = new THREE.BoxGeometry(0.26, 0.05, 0.02);
        const mouthMat = new THREE.MeshBasicMaterial({ color: 0x1E272E });
        const mouth = new THREE.Mesh(mouthGeo, mouthMat);
        mouth.position.set(0, 0.32, 0.44);
        this.charVisual.add(mouth);
        break;
      }

      case 'punk': {
        // Cyberpunk Neon
        const mohawkGroup = new THREE.Group();
        const mohawkMat = new THREE.MeshBasicMaterial({ color: 0xFF007F });
        [-0.25, -0.08, 0.08, 0.25].forEach((zPos, idx) => {
          const height = idx === 1 || idx === 2 ? 0.36 : 0.24;
          const spike = new THREE.Mesh(new THREE.BoxGeometry(0.14, height, 0.14), mohawkMat);
          spike.position.set(0, 0.95 + height / 2, zPos);
          mohawkGroup.add(spike);
        });
        this.charVisual.add(mohawkGroup);

        const shadesGeo = new THREE.BoxGeometry(0.72, 0.24, 0.1);
        const shadesMat = new THREE.MeshStandardMaterial({
          color: 0x00F2FE,
          metalness: 0.85,
          roughness: 0.15,
        });
        const shades = new THREE.Mesh(shadesGeo, shadesMat);
        shades.position.set(0, 0.55, 0.43);
        this.charVisual.add(shades);

        const earGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.12, 16);
        const earMat = new THREE.MeshBasicMaterial({ color: 0xFF007F });
        const earL = new THREE.Mesh(earGeo, earMat);
        earL.rotation.z = Math.PI / 2;
        earL.position.set(-0.46, 0.55, 0);
        this.charVisual.add(earL);
        const earR = new THREE.Mesh(earGeo, earMat);
        earR.rotation.z = Math.PI / 2;
        earR.position.set(0.46, 0.55, 0);
        this.charVisual.add(earR);
        break;
      }
    }
  }

  // ==========================================
  // SELEÇÃO E GALERIA DE PERSONAGENS
  // ==========================================
  renderCharacterGallery() {
    if (!this.charactersGrid) return;
    this.charactersGrid.innerHTML = '';

    CHARACTERS.forEach(char => {
      const isSelected = char.id === this.selectedCharacter;
      const card = document.createElement('div');
      card.className = `char-card ${isSelected ? 'selected' : ''}`;
      card.dataset.id = char.id;

      card.innerHTML = `
        <div class="char-avatar" style="background: ${char.avatarBg}">
          ${char.icon}
        </div>
        <div class="char-details">
          <div class="char-header-line">
            <span class="char-name">${char.name}</span>
            <span class="char-tag" style="background: ${char.tagColor}22; color: ${char.tagColor}">
              ${char.tag}
            </span>
          </div>
          <p class="char-desc">${char.desc}</p>
          <span class="char-check-badge">EQUIPADO ✓</span>
        </div>
      `;

      card.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectCharacter(char.id);
        window.soundManager.playSelectSound();
      });

      this.charactersGrid.appendChild(card);
    });
  }

  selectCharacter(charId) {
    this.selectedCharacter = charId;
    localStorage.setItem('skyhopper_selected_character', charId);
    this.buildCharacterMesh(charId);
    this.renderCharacterGallery();
    this.updateCharacterUI();

    // Pulinho comemorativo ao selecionar
    if (this.gameState === 'IDLE' || this.gameState === 'START') {
      const startY = this.characterGroup.position.y;
      const startTime = performance.now();
      const jumpBounce = () => {
        const elapsed = (performance.now() - startTime) / 1000;
        const t = Math.min(elapsed / 0.45, 1.0);
        this.characterGroup.position.y = startY + Math.sin(t * Math.PI) * 0.9;
        this.charVisual.rotation.y = t * Math.PI * 2;
        if (t < 1.0) {
          requestAnimationFrame(jumpBounce);
        } else {
          this.characterGroup.position.y = startY;
          this.charVisual.rotation.y = 0;
        }
      };
      requestAnimationFrame(jumpBounce);
    }
  }

  updateCharacterUI() {
    const char = CHARACTERS.find(c => c.id === this.selectedCharacter) || CHARACTERS[0];
    if (this.startCharIcon) this.startCharIcon.textContent = char.icon;
    if (this.startCharName) this.startCharName.textContent = char.name;
  }

  openCharModal() {
    this.renderCharacterGallery();
    this.charModal.classList.add('active');
  }

  closeCharModal() {
    this.charModal.classList.remove('active');
  }

  // ==========================================
  // GERAÇÃO DE PLATAFORMAS PROCEDURAIS
  // ==========================================
  spawnPlatform(x, z, animate = false) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const colorConfig = PLATFORM_COLORS[Math.floor(Math.random() * PLATFORM_COLORS.length)];
    const isCylinder = Math.random() > 0.65;
    const size = CONFIG.platformSize;
    const height = CONFIG.platformHeight;

    let bodyMesh;
    let topMesh;

    if (isCylinder) {
      const bodyGeo = new THREE.CylinderGeometry(size / 2, size / 2, height, 32);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: colorConfig.body,
        roughness: 0.3,
        metalness: 0.1,
      });
      bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
      bodyMesh.position.y = -height / 2;
      bodyMesh.castShadow = true;
      bodyMesh.receiveShadow = true;
      group.add(bodyMesh);

      const topGeo = new THREE.CylinderGeometry(size / 2 * 0.96, size / 2 * 0.96, 0.12, 32);
      const topMat = new THREE.MeshStandardMaterial({
        color: colorConfig.top,
        roughness: 0.2,
      });
      topMesh = new THREE.Mesh(topGeo, topMat);
      topMesh.position.y = 0.06;
      topMesh.receiveShadow = true;
      group.add(topMesh);

      const targetGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.14, 24);
      const targetMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
      const targetMesh = new THREE.Mesh(targetGeo, targetMat);
      targetMesh.position.y = 0.08;
      group.add(targetMesh);
    } else {
      const bodyGeo = new THREE.BoxGeometry(size, height, size);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: colorConfig.body,
        roughness: 0.3,
        metalness: 0.1,
      });
      bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
      bodyMesh.position.y = -height / 2;
      bodyMesh.castShadow = true;
      bodyMesh.receiveShadow = true;
      group.add(bodyMesh);

      const topGeo = new THREE.BoxGeometry(size * 0.96, 0.12, size * 0.96);
      const topMat = new THREE.MeshStandardMaterial({
        color: colorConfig.top,
        roughness: 0.2,
      });
      topMesh = new THREE.Mesh(topGeo, topMat);
      topMesh.position.y = 0.06;
      topMesh.receiveShadow = true;
      group.add(topMesh);

      const targetGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.14, 24);
      const targetMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
      const targetMesh = new THREE.Mesh(targetGeo, targetMat);
      targetMesh.position.y = 0.08;
      group.add(targetMesh);
    }

    if (animate) {
      group.position.y = 8;
      group.userData = {
        targetY: 0,
        dropping: true,
        dropVelocity: 0,
      };
    } else {
      group.position.y = 0;
      group.userData = { dropping: false };
    }

    group.userData.size = size;
    group.userData.isCylinder = isCylinder;
    group.userData.radius = size / 2;

    this.scene.add(group);
    this.platforms.push(group);
    return group;
  }

  // ==========================================
  // PREPARAÇÃO DA PRÓXIMA PLATAFORMA
  // ==========================================
  prepareNextStep() {
    const currentPlatform = this.platforms[this.platforms.length - 1];
    
    const goX = Math.random() > 0.5;
    this.nextDirection.set(goX ? 1 : 0, 0, goX ? 0 : -1);

    const distance = CONFIG.minDistance + Math.random() * (CONFIG.maxDistance - CONFIG.minDistance);
    
    const nextX = currentPlatform.position.x + this.nextDirection.x * distance;
    const nextZ = currentPlatform.position.z + this.nextDirection.z * distance;

    this.spawnPlatform(nextX, nextZ, true);

    const targetAngle = goX ? Math.PI / 2 : Math.PI;
    this.characterGroup.rotation.y = targetAngle;
  }

  // ==========================================
  // EVENTOS E INTERAÇÃO
  // ==========================================
  initEvents() {
    window.addEventListener('resize', () => this.onWindowResize());

    // UI Buttons
    this.startBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      window.soundManager.playClickSound();
      this.startGame();
    });

    this.restartBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      window.soundManager.playClickSound();
      this.restartGame();
    });

    this.soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isMuted = window.soundManager.toggleMute();
      this.soundBtn.querySelector('.btn-icon').textContent = isMuted ? '🔇' : '🔊';
    });

    this.themeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleTheme();
    });

    // Abrir Modal de Personagens
    this.charBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      window.soundManager.playClickSound();
      this.openCharModal();
    });

    if (this.openCharModalStart) {
      this.openCharModalStart.addEventListener('click', (e) => {
        e.stopPropagation();
        window.soundManager.playClickSound();
        this.openCharModal();
      });
    }

    if (this.openCharModalGameover) {
      this.openCharModalGameover.addEventListener('click', (e) => {
        e.stopPropagation();
        window.soundManager.playClickSound();
        this.openCharModal();
      });
    }

    if (this.closeCharModalBtn) {
      this.closeCharModalBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.closeCharModal();
      });
    }

    // Fechar ao clicar no fundo do modal
    this.charModal.addEventListener('click', (e) => {
      if (e.target === this.charModal) {
        this.closeCharModal();
      }
    });

    // MOUSE: Segurar e Soltar
    window.addEventListener('mousedown', (e) => this.handlePointerDown(e));
    window.addEventListener('mouseup', (e) => this.handlePointerUp(e));

    // TOUCH: Mobile / Tablet
    window.addEventListener('touchstart', (e) => this.handlePointerDown(e), { passive: false });
    window.addEventListener('touchend', (e) => this.handlePointerUp(e), { passive: false });

    // TECLADO: Barra de Espaço
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        this.handlePointerDown(e);
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        this.handlePointerUp(e);
      }
    });
  }

  handlePointerDown(e) {
    if (this.gameState === 'START' || this.gameState === 'GAMEOVER') return;
    if (this.charModal.classList.contains('active')) return;
    if (e.target && e.target.closest && (e.target.closest('.hud-actions') || e.target.closest('.card-modal'))) {
      return;
    }

    if (this.gameState === 'IDLE') {
      this.gameState = 'CHARGING';
      this.chargeStartTime = performance.now();
      this.currentChargeRatio = 0;
      this.chargeMeter.classList.add('active');
      this.chargeFill.style.width = '0%';
      window.soundManager.startChargingSound();
    }
  }

  handlePointerUp(e) {
    if (this.gameState === 'CHARGING') {
      window.soundManager.stopChargingSound();
      this.executeJump();
    }
  }

  updateSoundBtnUI() {
    const isMuted = window.soundManager.isMuted();
    this.soundBtn.querySelector('.btn-icon').textContent = isMuted ? '🔇' : '🔊';
  }

  toggleTheme() {
    CONFIG.themeNight = !CONFIG.themeNight;
    document.body.classList.toggle('theme-night', CONFIG.themeNight);
    this.themeBtn.querySelector('.btn-icon').textContent = CONFIG.themeNight ? '☀️' : '🌙';

    if (CONFIG.themeNight) {
      this.scene.fog.color.setHex(0x0F0C29);
      this.ambientLight.intensity = 0.35;
      this.dirLight.intensity = 0.65;
      this.hemiLight.color.setHex(0x4E65FF);
    } else {
      this.scene.fog.color.setHex(0xA0D8EF);
      this.ambientLight.intensity = 0.65;
      this.dirLight.intensity = 0.85;
      this.hemiLight.color.setHex(0xFFFFFF);
    }
  }

  // ==========================================
  // INICIAR / REINICIAR
  // ==========================================
  startGame() {
    this.startScreen.classList.remove('active');
    this.resetWorld();
    this.gameState = 'IDLE';
  }

  restartGame() {
    this.gameOverScreen.classList.remove('active');
    this.resetWorld();
    this.gameState = 'IDLE';
  }

  resetWorld() {
    this.platforms.forEach(p => this.scene.remove(p));
    this.platforms = [];

    this.particles.forEach(p => this.scene.remove(p.mesh));
    this.particles = [];

    this.score = 0;
    this.combo = 0;
    this.scoreDisplay.textContent = '0';
    this.chargeMeter.classList.remove('active');
    this.chargeFill.style.width = '0%';

    // Plataforma Inicial
    this.spawnPlatform(0, 0, false);
    
    // Posiciona Mascote no topo da plataforma inicial
    this.characterGroup.position.set(0, 0, 0);
    this.characterGroup.rotation.set(0, 0, 0);
    this.charVisual.scale.set(1, 1, 1);
    this.charVisual.rotation.set(0, 0, 0);

    this.charShadow.position.set(0, 0.02, 0);
    this.charShadow.scale.set(1, 1, 1);

    // Posiciona Câmera
    this.cameraLookTarget.set(0, 0, 0);
    this.camera.position.copy(this.cameraOffset);

    // Prepara próximo bloco
    this.prepareNextStep();
  }

  // ==========================================
  // EXECUÇÃO DO SALTO FÍSICO
  // ==========================================
  executeJump() {
    this.gameState = 'JUMPING';
    this.chargeMeter.classList.remove('active');

    const chargeDuration = (performance.now() - this.chargeStartTime) / 1000;
    const ratio = Math.min(Math.max(chargeDuration, CONFIG.minChargeTime), CONFIG.maxChargeTime) / CONFIG.maxChargeTime;
    
    const minReach = CONFIG.minDistance * 0.72;
    const maxReach = CONFIG.maxDistance * 1.25;
    const jumpDistance = minReach + ratio * (maxReach - minReach);

    this.jumpStartPos.copy(this.characterGroup.position);
    this.jumpTargetPos.copy(this.jumpStartPos).addScaledVector(this.nextDirection, jumpDistance);

    this.jumpProgress = 0;
    this.jumpDuration = 0.52;
    
    this.charVisual.scale.set(1, 1, 1);

    window.soundManager.playJumpSound();
    this.spawnDustEffect(this.characterGroup.position.x, 0, this.characterGroup.position.z, 8);
  }

  // ==========================================
  // DETECÇÃO DE ATERRISSAGEM E COLISÃO
  // ==========================================
  onLanded() {
    const landedPos = this.characterGroup.position;
    const targetPlatform = this.platforms[this.platforms.length - 1];
    const prevPlatform = this.platforms[this.platforms.length - 2];

    const targetCenter = targetPlatform.position;
    const distToCenter = Math.hypot(landedPos.x - targetCenter.x, landedPos.z - targetCenter.z);
    const platRadius = targetPlatform.userData.radius;

    // Aterrissagem com sucesso
    if (distToCenter <= platRadius * 0.95) {
      this.charVisual.scale.set(1.25, 0.7, 1.25);

      const isPerfect = distToCenter <= 0.6;

      if (isPerfect) {
        this.combo++;
        const bonus = this.combo * 2;
        this.score += bonus;
        window.soundManager.playPerfectSound(this.combo);
        this.showComboBanner(`PERFEITO! +${bonus}`);
        this.spawnConfettiEffect(targetCenter.x, 0.2, targetCenter.z, 28);
      } else {
        this.combo = 0;
        this.score += 1;
        window.soundManager.playLandSound();
        this.spawnDustEffect(landedPos.x, 0, landedPos.z, 10);
      }

      this.updateScoreUI();

      this.cameraLookTarget.copy(targetCenter);

      if (this.platforms.length > 5) {
        const oldPlat = this.platforms.shift();
        this.animatePlatformFall(oldPlat);
      }

      this.prepareNextStep();
      this.gameState = 'IDLE';

    } else {
      const distToPrev = Math.hypot(landedPos.x - prevPlatform.position.x, landedPos.z - prevPlatform.position.z);
      if (distToPrev <= prevPlatform.userData.radius * 0.9) {
        window.soundManager.playLandSound();
        this.gameState = 'IDLE';
        return;
      }

      this.triggerGameOver(distToCenter > platRadius ? "Você saltou com muita força e passou direto!" : "Você saltou com pouca força e caiu no abismo!");
    }
  }

  // ==========================================
  // GAME OVER
  // ==========================================
  triggerGameOver(reason) {
    this.gameState = 'FALLING';
    window.soundManager.playFallSound();

    document.getElementById('game-over-reason').textContent = reason;

    const startY = this.characterGroup.position.y;
    const fallDuration = 1000;
    const startTime = performance.now();

    const fallAnim = () => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(elapsed / fallDuration, 1);
      
      this.characterGroup.position.y = startY - Math.pow(progress, 2) * 16;
      this.charVisual.rotation.x += 0.15;
      this.charVisual.rotation.z += 0.15;
      this.charShadow.material.opacity = Math.max(0, 0.28 * (1 - progress * 2));

      if (progress < 1) {
        requestAnimationFrame(fallAnim);
      } else {
        this.gameState = 'GAMEOVER';
        this.showGameOverModal();
      }
    };
    requestAnimationFrame(fallAnim);
  }

  showGameOverModal() {
    let isNewRecord = false;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('skyhopper_highscore', this.highScore);
      isNewRecord = true;
    }

    this.finalScoreEl.textContent = this.score;
    this.bestScoreEl.textContent = this.highScore;
    this.startHighScore.textContent = this.highScore;
    
    if (isNewRecord && this.score > 0) {
      this.newRecordAlert.classList.add('active');
    } else {
      this.newRecordAlert.classList.remove('active');
    }

    this.gameOverScreen.classList.add('active');
  }

  // ==========================================
  // ATUALIZAÇÃO DA UI
  // ==========================================
  updateScoreUI() {
    this.scoreDisplay.textContent = this.score;
    this.scoreContainer.classList.add('punch');
    setTimeout(() => {
      this.scoreContainer.classList.remove('punch');
    }, 200);
  }

  showComboBanner(text) {
    this.comboDisplay.textContent = text;
    this.comboDisplay.classList.add('show');
    setTimeout(() => {
      this.comboDisplay.classList.remove('show');
    }, 1200);
  }

  // ==========================================
  // SISTEMA DE PARTÍCULAS
  // ==========================================
  spawnDustEffect(x, y, z, count = 8) {
    const geo = new THREE.SphereGeometry(0.1, 6, 6);
    const mat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.8 });

    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, mat.clone());
      mesh.position.set(x, y + 0.1, z);
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.2 + Math.random() * 2.0;

      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(angle) * speed, 1.2 + Math.random() * 1.5, Math.sin(angle) * speed),
        life: 1.0,
        decay: 2.2 + Math.random() * 1.0,
      });
    }
  }

  spawnConfettiEffect(x, y, z, count = 26) {
    const colors = [0xFFD200, 0xFF6B6B, 0x00F2FE, 0x05D550, 0xFF7675];
    const geo = new THREE.BoxGeometry(0.12, 0.12, 0.02);

    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colors[Math.floor(Math.random() * colors.length)],
        transparent: true,
        opacity: 1.0,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y + 0.2, z);
      
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 3.5;

      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(angle) * speed, 3.5 + Math.random() * 3.0, Math.sin(angle) * speed),
        rotVel: new THREE.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8),
        life: 1.0,
        decay: 1.2 + Math.random() * 0.8,
      });
    }
  }

  animatePlatformFall(plat) {
    const startY = plat.position.y;
    const startTime = performance.now();
    const duration = 800;

    const fall = () => {
      const progress = (performance.now() - startTime) / duration;
      if (progress < 1) {
        plat.position.y = startY - Math.pow(progress, 2) * 14;
        requestAnimationFrame(fall);
      } else {
        this.scene.remove(plat);
      }
    };
    requestAnimationFrame(fall);
  }

  // ==========================================
  // LOOP PRINCIPAL DE ANIMAÇÃO (60 FPS)
  // ==========================================
  animate() {
    requestAnimationFrame(this.animate);
    const delta = Math.min(this.clock.getDelta(), 0.1);
    const time = this.clock.getElapsedTime();

    // 1. CARREGAMENTO (SQUASH)
    if (this.gameState === 'CHARGING') {
      const elapsed = (performance.now() - this.chargeStartTime) / 1000;
      this.currentChargeRatio = Math.min(elapsed / CONFIG.maxChargeTime, 1.0);
      
      this.chargeFill.style.width = `${Math.round(this.currentChargeRatio * 100)}%`;

      const squashY = THREE.MathUtils.lerp(1.0, 0.55, this.currentChargeRatio);
      const expandXZ = THREE.MathUtils.lerp(1.0, 1.35, this.currentChargeRatio);
      this.charVisual.scale.set(expandXZ, squashY, expandXZ);

      const currentPlat = this.platforms[this.platforms.length - 2];
      if (currentPlat) {
        currentPlat.scale.y = THREE.MathUtils.lerp(1.0, 0.88, this.currentChargeRatio);
      }
    }

    // 2. SALTO PARABÓLICO & CAMBALHOTA LOCAL
    if (this.gameState === 'JUMPING') {
      this.jumpProgress += delta / this.jumpDuration;
      const t = Math.min(this.jumpProgress, 1.0);

      this.characterGroup.position.x = THREE.MathUtils.lerp(this.jumpStartPos.x, this.jumpTargetPos.x, t);
      this.characterGroup.position.z = THREE.MathUtils.lerp(this.jumpStartPos.z, this.jumpTargetPos.z, t);

      const arc = Math.sin(t * Math.PI) * CONFIG.jumpHeight;
      this.characterGroup.position.y = arc;

      this.charVisual.rotation.x = -t * Math.PI * 2;

      if (t < 0.45) {
        this.charVisual.scale.set(0.85, 1.25, 0.85);
      } else {
        this.charVisual.scale.set(1.0, 1.0, 1.0);
      }

      this.charShadow.position.x = this.characterGroup.position.x;
      this.charShadow.position.z = this.characterGroup.position.z;
      const shadowScale = Math.max(0.3, 1.0 - (arc / (CONFIG.jumpHeight * 1.4)));
      this.charShadow.scale.set(shadowScale, shadowScale, shadowScale);
      this.charShadow.material.opacity = Math.max(0.08, 0.28 * shadowScale);

      if (t >= 1.0) {
        this.characterGroup.position.y = 0;
        this.charVisual.rotation.set(0, 0, 0);
        this.onLanded();
      }
    }

    // 3. IDLE / RECUPERAÇÃO DO IMPACTO
    if (this.gameState === 'IDLE' || this.gameState === 'START') {
      this.charVisual.scale.lerp(new THREE.Vector3(1, 1, 1), 0.16);
      
      this.platforms.forEach(p => {
        p.scale.y = THREE.MathUtils.lerp(p.scale.y, 1.0, 0.2);
      });

      const bob = Math.sin(time * 3.5) * 0.04;
      this.characterGroup.position.y = bob;
      this.charShadow.scale.set(1 - bob, 1 - bob, 1 - bob);

      // Micro-animações dos acessórios específicos de cada skin
      if (this.antennaLight) {
        this.antennaLight.scale.setScalar(1 + Math.sin(time * 6) * 0.15);
      }
      if (this.tailMesh) {
        this.tailMesh.rotation.z = Math.sin(time * 5) * 0.2;
      }
      if (this.magicOrb) {
        this.magicOrb.position.y = 1.1 + Math.sin(time * 4) * 0.06;
      }
      if (this.headbandTies) {
        this.headbandTies.rotation.z = Math.sin(time * 4) * 0.12;
      }
    }

    // 4. QUEDA DE NOVAS PLATAFORMAS (DROP BOUNCE)
    this.platforms.forEach(p => {
      if (p.userData.dropping) {
        p.userData.dropVelocity += CONFIG.gravity * delta * 1.2;
        p.position.y -= p.userData.dropVelocity * delta;

        if (p.position.y <= 0) {
          p.position.y = 0;
          p.userData.dropping = false;
          p.scale.y = 0.75;
          this.spawnDustEffect(p.position.x, 0, p.position.z, 6);
        }
      }
    });

    // 5. ATUALIZAÇÃO DE PARTÍCULAS
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= delta * p.decay;

      p.mesh.position.addScaledVector(p.vel, delta);
      p.vel.y -= CONFIG.gravity * 0.55 * delta;
      
      if (p.rotVel) {
        p.mesh.rotation.x += p.rotVel.x * delta;
        p.mesh.rotation.y += p.rotVel.y * delta;
      }

      p.mesh.material.opacity = Math.max(0, p.life);
      p.mesh.scale.setScalar(Math.max(0.01, p.life));

      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
      }
    }

    // 6. MOVIMENTO DAS NUVENS
    this.clouds.forEach(cloud => {
      cloud.position.x += cloud.userData.speed * delta;
      if (cloud.position.x > 38) {
        cloud.position.x = -38;
      }
    });

    // 7. CÂMERA SUAVE COM INTERPOLAÇÃO (LERP)
    const targetCamPos = this.cameraLookTarget.clone().add(this.cameraOffset);
    this.camera.position.lerp(targetCamPos, 0.065);
    this.dirLight.position.set(
      this.cameraLookTarget.x + 16,
      28,
      this.cameraLookTarget.z + 12
    );

    this.renderer.render(this.scene, this.camera);
  }

  onWindowResize() {
    const aspect = window.innerWidth / window.innerHeight;
    const d = 9.5;
    this.camera.left = -d * aspect;
    this.camera.right = d * aspect;
    this.camera.top = d;
    this.camera.bottom = -d;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }
}

// Inicia o jogo assim que a página carregar
window.addEventListener('DOMContentLoaded', () => {
  window.game = new SkyHopperGame();
});
