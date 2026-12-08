// js/marvel_skins.js - Procedural Pixel-Art Textures for Marvel Heroes
import * as THREE from '../libs/three.module.js';

export const HEROES = {
  ironman: {
    id: 'ironman',
    name: 'Homem de Ferro',
    subtitle: 'Tony Stark • Armadura Mark 85',
    color: '#d32f2f',
    accentColor: '#ffd700',
    powerName: 'Raio Repulsor & Propulsores',
    powerDesc: 'Dispara raio de plasma explosivo e voa com propulsores a jato.',
    iconColor: '#e53935'
  },
  spiderman: {
    id: 'spiderman',
    name: 'Homem-Aranha',
    subtitle: 'Peter Parker • Amigão da Vizinhança',
    color: '#e53935',
    accentColor: '#1e88e5',
    powerName: 'Lançador de Teia',
    powerDesc: 'Dispara linha de teia para se impulsionar rapidamente até blocos.',
    iconColor: '#1e88e5'
  },
  hulk: {
    id: 'hulk',
    name: 'Incrível Hulk',
    subtitle: 'Bruce Banner • Força Bruta',
    color: '#43a047',
    accentColor: '#7b1fa2',
    powerName: 'Hulk Smash!',
    powerDesc: 'Impacto sísmico devastador que explode o chão ao redor.',
    iconColor: '#43a047'
  },
  thor: {
    id: 'thor',
    name: 'Thor',
    subtitle: 'Deus do Trovão • Mjolnir',
    color: '#546e7a',
    accentColor: '#00e5ff',
    powerName: 'Invocação de Relâmpago',
    powerDesc: 'Invoca raios celestiais dos céus no bloco mirado.',
    iconColor: '#00e5ff'
  },
  captain: {
    id: 'captain',
    name: 'Capitão América',
    subtitle: 'Steve Rogers • O Primeiro Vingador',
    color: '#1565c0',
    accentColor: '#d32f2f',
    powerName: 'Arremesso de Escudo',
    powerDesc: 'Lança o escudo de Vibranium que ricocheteia e retorna.',
    iconColor: '#1565c0'
  },
  wolverine: {
    id: 'wolverine',
    name: 'Wolverine',
    subtitle: 'Logan • Garras de Adamantium',
    color: '#fbc02d',
    accentColor: '#1565c0',
    powerName: 'Garras de Adamantium',
    powerDesc: 'Retalha blocos instantaneamente e regenera vida.',
    iconColor: '#fbc02d'
  },
  thanos: {
    id: 'thanos',
    name: 'Thanos',
    subtitle: 'Titã Louco • Manopla do Infinito',
    color: '#7b1fa2',
    accentColor: '#ffd700',
    powerName: 'Estalo do Infinito',
    powerDesc: 'Onda cósmica de energia dourada das Joias do Infinito.',
    iconColor: '#ffd700'
  },
  loki: {
    id: 'loki',
    name: 'Loki',
    subtitle: 'Deus da Trapaça • Cetro de Chitauri',
    color: '#2e7d32',
    accentColor: '#ffd700',
    powerName: 'Cetro da Mente',
    powerDesc: 'Dispara rajada mística esmeralda que atordoa e explode alvos.',
    iconColor: '#2e7d32',
    isVillain: true
  },
  ultron: {
    id: 'ultron',
    name: 'Ultron',
    subtitle: 'Inteligência Artificial • Vibranium',
    color: '#37474f',
    accentColor: '#ff1744',
    powerName: 'Feixe de Plasma Carmesim',
    powerDesc: 'Dispara saraivada de raios laser carmesins de alto impacto.',
    iconColor: '#ff1744',
    isVillain: true
  },
  goblin: {
    id: 'goblin',
    name: 'Duende Verde',
    subtitle: 'Norman Osborn • Planador Oscorp',
    color: '#388e3c',
    accentColor: '#aa00ff',
    powerName: 'Bombas de Abóbora',
    powerDesc: 'Arremessa bombas incandescentes que explodem em estilhaços.',
    iconColor: '#aa00ff',
    isVillain: true
  },
  venom: {
    id: 'venom',
    name: 'Venom',
    subtitle: 'Eddie Brock • Simbionte Alienígena',
    color: '#212121',
    accentColor: '#ffffff',
    powerName: 'Tentáculos Simbióticos',
    powerDesc: 'Erupção sísmica de espinhos negros que devoram blocos e inimigos.',
    iconColor: '#424242',
    isVillain: true
  },
  neymar: {
    id: 'neymar',
    name: '🇧🇷 Neymar Seleção (#10)',
    subtitle: 'Camisa 10 do Brasil • O Pai Tá On',
    color: '#fbc02d',
    accentColor: '#00c853',
    powerName: 'Super Chute de Ouro & Drible',
    powerDesc: 'Dispara a Bola de Ouro flamejante curva que explode alvos com golaço e confetes, além de dar super arrancada de drible!',
    iconColor: '#ffd600'
  },
  neymar_santos: {
    id: 'neymar_santos',
    name: '⚡ Neymar Santos 2011 (#11)',
    subtitle: 'Menino da Vila • Moicano Loiro • Puskás',
    color: '#eceff1',
    accentColor: '#212121',
    powerName: 'Carretilha & Gol Puskás 2011',
    powerDesc: 'Arrancada relâmpago (+85% velocidade!) + Chute Puskás com curva mágica e rugido da Vila Belmiro!',
    iconColor: '#ffffff'
  },
  neymar_barca: {
    id: 'neymar_barca',
    name: '🏆 Neymar Barcelona 2015 (#11)',
    subtitle: 'Trio MSN • Campeão da Champions',
    color: '#1565c0',
    accentColor: '#b71c1c',
    powerName: 'Chute Triplo Trio MSN (Champions!)',
    powerDesc: 'Dispara 3 Bolas da Champions com efeito simultâneas e arrancada da Remontada!',
    iconColor: '#b71c1c'
  },
  neymar_psg: {
    id: 'neymar_psg',
    name: '👑 Neymar PSG 2018 (#10)',
    subtitle: 'Rei de Paris • Cabelo Platinado',
    color: '#0d2240',
    accentColor: '#ff1744',
    powerName: 'Elástico de Paris & Chute Turbo',
    powerDesc: 'Super drible parisiense com bola foguete azul e vermelha de altíssima velocidade!',
    iconColor: '#ff1744'
  },
  neymar_alhilal: {
    id: 'neymar_alhilal',
    name: '🐪 Neymar Al-Hilal 2023 (#10)',
    subtitle: 'Lenda na Arábia • Camisa Azul Royal',
    color: '#0057e7',
    accentColor: '#ffd700',
    powerName: 'Chute do Deserto Dourado',
    powerDesc: 'Dispara bola dourada explosiva, restaura +6 de vida e dá arrancada turbo!',
    iconColor: '#0057e7'
  },
  neymar_santos25: {
    id: 'neymar_santos25',
    name: '👑 Neymar Santos 2025 (#10)',
    subtitle: 'O Príncipe Voltou • Camisa #10 do Rei',
    color: '#ffffff',
    accentColor: '#ffd700',
    powerName: 'Retorno do Príncipe #10',
    powerDesc: 'Explosão de coroas douradas, cura +4 HP, super arrancada e Chute de Ouro da Vila!',
    iconColor: '#ffd700'
  },
  paulo: {
    id: 'paulo',
    name: 'Paulo (Você!)',
    subtitle: 'Menino de 11 Anos • Cabelos Cacheados',
    color: '#00bcd4',
    accentColor: '#ff9800',
    powerName: 'Super Salto & Explosão Criativa',
    powerDesc: 'Invoca estrelas coloridas, super arrancada de energia jovem e blocos de construção com pura criatividade!',
    iconColor: '#00bcd4'
  },
  sofia: {
    id: 'sofia',
    name: 'Sofia (Amiga)',
    subtitle: 'Menina Criativa • Jaqueta Roxa',
    color: '#ab47bc',
    accentColor: '#f06292',
    powerName: 'Brilho Encantado',
    powerDesc: 'Invoca partículas cintilantes e concede cura aos amigos ao redor.',
    iconColor: '#ab47bc'
  },
  pedro: {
    id: 'pedro',
    name: 'Pedro (Amigo)',
    subtitle: 'Menino Skatista • Boné para Trás',
    color: '#2e7d32',
    accentColor: '#ffd600',
    powerName: 'Arrancada Radical',
    powerDesc: 'Super velocidade em linha reta com manobra radical!',
    iconColor: '#2e7d32'
  },
  lucas: {
    id: 'lucas',
    name: 'Lucas (Gamer)',
    subtitle: 'Amigo dos Jogos • Headset Neon',
    color: '#00e676',
    accentColor: '#2979ff',
    powerName: 'Overclock Gamer',
    powerDesc: 'Velocidade extrema de reflexo e luzes RGB!',
    iconColor: '#00e676'
  },
  lara: {
    id: 'lara',
    name: '💖 Lara (Namorada do Paulo)',
    subtitle: 'Namorada do Paulo • Tiara de Gatinho 💕',
    color: '#ff4081',
    accentColor: '#ffeb3b',
    powerName: 'Chuva de Corações 💖',
    powerDesc: 'Solta corações brilhantes, recupera toda a vida e traz alegria!',
    iconColor: '#ff4081'
  },
  gabriel: {
    id: 'gabriel',
    name: 'Gabriel (Basquete)',
    subtitle: 'Amigo do Esporte • Camisa #7',
    color: '#ff6d00',
    accentColor: '#29b6f6',
    powerName: 'Super Enterrada',
    powerDesc: 'Salto estrondoso com impacto no solo!',
    iconColor: '#ff6d00'
  },
  julia: {
    id: 'julia',
    name: 'Julia (Artista)',
    subtitle: 'Amiga Pintora • Boina Colorida',
    color: '#7c4dff',
    accentColor: '#00e5ff',
    powerName: 'Tinta Arco-Íris',
    powerDesc: 'Pinta o chão com feixes coloridos e alegria!',
    iconColor: '#7c4dff'
  },
  torcedor: {
    id: 'torcedor',
    name: 'Torcedor Fã do Paulo',
    subtitle: '12 Quintilhões de Fãs do Paulo!',
    color: '#ffd600',
    accentColor: '#00c853',
    powerName: 'Grito da Torcida',
    powerDesc: 'Toda a multidão vibra e comemora!',
    iconColor: '#ffd600'
  },
  cidadao: {
    id: 'cidadao',
    name: 'Cidadão do Mundo',
    subtitle: 'População Habitante da Cidade',
    color: '#37474f',
    accentColor: '#81d4fa',
    powerName: 'Paz e Harmonia',
    powerDesc: 'Viver em paz construindo grandes vilas!',
    iconColor: '#37474f'
  }
};

export class MarvelSkinManager {
  constructor() {
    this.textures = {};
    this.icons = {};
    this.generateAllSkins();
  }

  createCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  // Generate complete 64x64 skin texture map (Minecraft layout) or discrete part maps
  generateAllSkins() {
    for (const heroId of Object.keys(HEROES)) {
      this.textures[heroId] = this.buildHeroTextures(heroId);
      this.icons[heroId] = this.buildHeroIcon(heroId);
    }
  }

  // Returns individual Three.js textures for head, torso, arm, leg
  buildHeroTextures(heroId) {
    switch (heroId) {
      case 'ironman': return this.buildIronManTextures();
      case 'spiderman': return this.buildSpiderManTextures();
      case 'hulk': return this.buildHulkTextures();
      case 'thor': return this.buildThorTextures();
      case 'captain': return this.buildCaptainTextures();
      case 'wolverine': return this.buildWolverineTextures();
      case 'thanos': return this.buildThanosTextures();
      case 'loki': return this.buildLokiTextures();
      case 'ultron': return this.buildUltronTextures();
      case 'goblin': return this.buildGoblinTextures();
      case 'venom': return this.buildVenomTextures();
      case 'neymar': return this.buildNeymarTextures();
      case 'neymar_santos': return this.buildNeymarEraTextures('santos');
      case 'neymar_barca': return this.buildNeymarEraTextures('barca');
      case 'neymar_psg': return this.buildNeymarEraTextures('psg');
      case 'neymar_alhilal': return this.buildNeymarEraTextures('alhilal');
      case 'neymar_santos25': return this.buildNeymarEraTextures('santos25');
      case 'paulo': return this.buildPauloTextures();
      case 'sofia': return this.buildSofiaTextures();
      case 'pedro': return this.buildPedroTextures();
      case 'lucas': return this.buildLucasTextures();
      case 'lara': return this.buildLaraTextures();
      case 'gabriel': return this.buildGabrielTextures();
      case 'julia': return this.buildJuliaTextures();
      case 'torcedor': return this.buildTorcedorTextures();
      case 'cidadao': return this.buildCidadaoTextures();
      default: return this.buildIronManTextures();
    }
  }

  makeThreeTexture(canvas) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // ==========================================
  // 1. IRON MAN SKIN
  // ==========================================

  buildIronManTextures() {
    // Head (16x16)
    const head = this.createCanvas(16, 16);
    const hCtx = head.getContext('2d');
    hCtx.fillStyle = '#b71c1c'; // Red helmet
    hCtx.fillRect(0, 0, 16, 16);
    hCtx.fillStyle = '#ffd54f'; // Gold faceplate
    hCtx.fillRect(3, 4, 10, 10);
    hCtx.fillStyle = '#b71c1c';
    hCtx.fillRect(3, 12, 10, 2); // Chin
    // Glowing cyan eyes
    hCtx.fillStyle = '#00e5ff';
    hCtx.fillRect(4, 7, 3, 1);
    hCtx.fillRect(9, 7, 3, 1);

    // Torso (16x16)
    const torso = this.createCanvas(16, 16);
    const tCtx = torso.getContext('2d');
    tCtx.fillStyle = '#b71c1c';
    tCtx.fillRect(0, 0, 16, 16);
    tCtx.fillStyle = '#ffca28'; // Gold shoulder/side accents
    tCtx.fillRect(1, 0, 3, 4);
    tCtx.fillRect(12, 0, 3, 4);
    tCtx.fillRect(4, 12, 8, 4); // Abdominal armor
    // Glowing Arc Reactor
    tCtx.fillStyle = '#00e5ff';
    tCtx.fillRect(6, 4, 4, 4);
    tCtx.fillStyle = '#ffffff';
    tCtx.fillRect(7, 5, 2, 2);

    // Arm (16x16)
    const arm = this.createCanvas(16, 16);
    const aCtx = arm.getContext('2d');
    aCtx.fillStyle = '#b71c1c';
    aCtx.fillRect(0, 0, 16, 16);
    aCtx.fillStyle = '#ffd54f';
    aCtx.fillRect(2, 6, 12, 5); // Gold forearm
    // Hand repulsor
    aCtx.fillStyle = '#00e5ff';
    aCtx.fillRect(6, 13, 4, 2);

    // Leg (16x16)
    const leg = this.createCanvas(16, 16);
    const lCtx = leg.getContext('2d');
    lCtx.fillStyle = '#b71c1c';
    lCtx.fillRect(0, 0, 16, 16);
    lCtx.fillStyle = '#ffd54f';
    lCtx.fillRect(2, 4, 12, 6); // Gold thighs
    lCtx.fillStyle = '#d32f2f';
    lCtx.fillRect(2, 12, 12, 4); // Red boots

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildSpiderManTextures() {
    // Head (16x16)
    const head = this.createCanvas(16, 16);
    const hCtx = head.getContext('2d');
    hCtx.fillStyle = '#d32f2f'; // Red mask
    hCtx.fillRect(0, 0, 16, 16);
    // Subtle black webbing grid
    hCtx.fillStyle = '#212121';
    for (let i = 2; i < 16; i += 4) {
      hCtx.fillRect(i, 0, 1, 16);
      hCtx.fillRect(0, i, 16, 1);
    }
    // Big white Spider eyes with black frame
    hCtx.fillStyle = '#111';
    hCtx.fillRect(3, 5, 4, 4);
    hCtx.fillRect(9, 5, 4, 4);
    hCtx.fillStyle = '#ffffff';
    hCtx.fillRect(4, 6, 2, 2);
    hCtx.fillRect(10, 6, 2, 2);

    // Torso (16x16)
    const torso = this.createCanvas(16, 16);
    const tCtx = torso.getContext('2d');
    tCtx.fillStyle = '#1565c0'; // Blue sides
    tCtx.fillRect(0, 0, 16, 16);
    tCtx.fillStyle = '#d32f2f'; // Red center chest
    tCtx.fillRect(4, 0, 8, 16);
    // Black Spider Emblem
    tCtx.fillStyle = '#111111';
    tCtx.fillRect(7, 5, 2, 4);
    tCtx.fillRect(5, 4, 6, 1);
    tCtx.fillRect(5, 7, 6, 1);

    // Arm (16x16)
    const arm = this.createCanvas(16, 16);
    const aCtx = arm.getContext('2d');
    aCtx.fillStyle = '#1565c0'; // Blue shoulder
    aCtx.fillRect(0, 0, 16, 8);
    aCtx.fillStyle = '#d32f2f'; // Red forearm / glove
    aCtx.fillRect(0, 8, 16, 8);

    // Leg (16x16)
    const leg = this.createCanvas(16, 16);
    const lCtx = leg.getContext('2d');
    lCtx.fillStyle = '#1565c0'; // Blue pants
    lCtx.fillRect(0, 0, 16, 16);
    lCtx.fillStyle = '#d32f2f'; // Red boots
    lCtx.fillRect(0, 11, 16, 5);

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildHulkTextures() {
    // Head (16x16)
    const head = this.createCanvas(16, 16);
    const hCtx = head.getContext('2d');
    hCtx.fillStyle = '#388e3c'; // Green Hulk skin
    hCtx.fillRect(0, 0, 16, 16);
    // Dark messy hair
    hCtx.fillStyle = '#1b381e';
    hCtx.fillRect(0, 0, 16, 5);
    hCtx.fillRect(2, 5, 2, 2);
    // White furious eyes & teeth
    hCtx.fillStyle = '#ffffff';
    hCtx.fillRect(4, 7, 2, 2);
    hCtx.fillRect(10, 7, 2, 2);
    hCtx.fillStyle = '#2e7d32';
    hCtx.fillRect(5, 11, 6, 2); // Mouth

    // Torso (16x16)
    const torso = this.createCanvas(16, 16);
    const tCtx = torso.getContext('2d');
    tCtx.fillStyle = '#43a047'; // Muscular green
    tCtx.fillRect(0, 0, 16, 16);
    // Pecs / Abs shading
    tCtx.fillStyle = '#2e7d32';
    tCtx.fillRect(3, 4, 4, 3);
    tCtx.fillRect(9, 4, 4, 3);
    tCtx.fillRect(4, 9, 3, 2);
    tCtx.fillRect(9, 9, 3, 2);
    // Torn purple waistband
    tCtx.fillStyle = '#6a1b9a';
    tCtx.fillRect(0, 13, 16, 3);

    // Arm (16x16)
    const arm = this.createCanvas(16, 16);
    const aCtx = arm.getContext('2d');
    aCtx.fillStyle = '#43a047';
    aCtx.fillRect(0, 0, 16, 16);
    aCtx.fillStyle = '#2e7d32';
    aCtx.fillRect(2, 4, 12, 2); // Bicep shade

    // Leg (16x16)
    const leg = this.createCanvas(16, 16);
    const lCtx = leg.getContext('2d');
    lCtx.fillStyle = '#6a1b9a'; // Torn purple shorts
    lCtx.fillRect(0, 0, 16, 10);
    lCtx.fillStyle = '#4a148c';
    lCtx.fillRect(2, 8, 3, 3); // Torn fringes
    lCtx.fillStyle = '#43a047'; // Bare green legs
    lCtx.fillRect(0, 10, 16, 6);

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildThorTextures() {
    // Head (16x16)
    const head = this.createCanvas(16, 16);
    const hCtx = head.getContext('2d');
    hCtx.fillStyle = '#ffcc80'; // Face
    hCtx.fillRect(0, 0, 16, 16);
    // Silver Winged Helmet & Blonde Hair
    hCtx.fillStyle = '#b0bec5';
    hCtx.fillRect(0, 0, 16, 6);
    hCtx.fillRect(0, 4, 3, 4); // Wings
    hCtx.fillRect(13, 4, 3, 4);
    hCtx.fillStyle = '#fdd835'; // Golden hair
    hCtx.fillRect(0, 8, 3, 6);
    hCtx.fillRect(13, 8, 3, 6);
    // Blue lightning eyes
    hCtx.fillStyle = '#00e5ff';
    hCtx.fillRect(4, 7, 2, 2);
    hCtx.fillRect(10, 7, 2, 2);

    // Torso (16x16)
    const torso = this.createCanvas(16, 16);
    const tCtx = torso.getContext('2d');
    tCtx.fillStyle = '#263238'; // Dark armor
    tCtx.fillRect(0, 0, 16, 16);
    // Red Cape on shoulders/back
    tCtx.fillStyle = '#b71c1c';
    tCtx.fillRect(0, 0, 3, 16);
    tCtx.fillRect(13, 0, 3, 16);
    // Silver Asgardian Discs
    tCtx.fillStyle = '#cfd8dc';
    tCtx.fillRect(4, 4, 3, 3);
    tCtx.fillRect(9, 4, 3, 3);
    tCtx.fillRect(4, 9, 3, 3);
    tCtx.fillRect(9, 9, 3, 3);

    // Arm (16x16)
    const arm = this.createCanvas(16, 16);
    const aCtx = arm.getContext('2d');
    aCtx.fillStyle = '#ffcc80'; // Bare muscular arms
    aCtx.fillRect(0, 0, 16, 8);
    aCtx.fillStyle = '#90a4ae'; // Silver vambraces
    aCtx.fillRect(0, 8, 16, 8);

    // Leg (16x16)
    const leg = this.createCanvas(16, 16);
    const lCtx = leg.getContext('2d');
    lCtx.fillStyle = '#263238'; // Dark pants
    lCtx.fillRect(0, 0, 16, 16);
    lCtx.fillStyle = '#455a64';
    lCtx.fillRect(0, 10, 16, 6); // Boots

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildCaptainTextures() {
    // Head (16x16)
    const head = this.createCanvas(16, 16);
    const hCtx = head.getContext('2d');
    hCtx.fillStyle = '#1565c0'; // Blue Cowl
    hCtx.fillRect(0, 0, 16, 16);
    hCtx.fillStyle = '#ffcc80'; // Face opening
    hCtx.fillRect(3, 7, 10, 7);
    // White 'A' on forehead
    hCtx.fillStyle = '#ffffff';
    hCtx.fillRect(7, 2, 2, 3);
    hCtx.fillRect(6, 4, 4, 1);
    // Eyes
    hCtx.fillStyle = '#1565c0';
    hCtx.fillRect(4, 8, 2, 1);
    hCtx.fillRect(10, 8, 2, 1);

    // Torso (16x16)
    const torso = this.createCanvas(16, 16);
    const tCtx = torso.getContext('2d');
    tCtx.fillStyle = '#1565c0'; // Blue chest
    tCtx.fillRect(0, 0, 16, 8);
    // White Star
    tCtx.fillStyle = '#ffffff';
    tCtx.fillRect(7, 3, 2, 3);
    tCtx.fillRect(5, 4, 6, 1);
    // Red and White vertical abdominal stripes
    for (let x = 2; x < 14; x += 3) {
      tCtx.fillStyle = '#d32f2f';
      tCtx.fillRect(x, 8, 2, 8);
      tCtx.fillStyle = '#ffffff';
      tCtx.fillRect(x + 2, 8, 1, 8);
    }

    // Arm (16x16)
    const arm = this.createCanvas(16, 16);
    const aCtx = arm.getContext('2d');
    aCtx.fillStyle = '#1565c0'; // Blue sleeve
    aCtx.fillRect(0, 0, 16, 8);
    aCtx.fillStyle = '#d32f2f'; // Red gloves
    aCtx.fillRect(0, 8, 16, 8);

    // Leg (16x16)
    const leg = this.createCanvas(16, 16);
    const lCtx = leg.getContext('2d');
    lCtx.fillStyle = '#1565c0'; // Blue trousers
    lCtx.fillRect(0, 0, 16, 16);
    lCtx.fillStyle = '#d32f2f'; // Red boots
    lCtx.fillRect(0, 11, 16, 5);

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildWolverineTextures() {
    // Head (16x16)
    const head = this.createCanvas(16, 16);
    const hCtx = head.getContext('2d');
    hCtx.fillStyle = '#fbc02d'; // Yellow mask
    hCtx.fillRect(0, 0, 16, 16);
    // Black Cowl Fins
    hCtx.fillStyle = '#212121';
    hCtx.fillRect(0, 0, 4, 10);
    hCtx.fillRect(12, 0, 4, 10);
    hCtx.fillStyle = '#ffcc80'; // Lower face
    hCtx.fillRect(4, 9, 8, 6);
    // White slits
    hCtx.fillStyle = '#ffffff';
    hCtx.fillRect(4, 6, 2, 2);
    hCtx.fillRect(10, 6, 2, 2);

    // Torso (16x16)
    const torso = this.createCanvas(16, 16);
    const tCtx = torso.getContext('2d');
    tCtx.fillStyle = '#fbc02d'; // Yellow suit
    tCtx.fillRect(0, 0, 16, 16);
    // Blue Tiger Stripes
    tCtx.fillStyle = '#1565c0';
    tCtx.fillRect(0, 3, 3, 3);
    tCtx.fillRect(13, 3, 3, 3);
    tCtx.fillRect(0, 8, 4, 2);
    tCtx.fillRect(12, 8, 4, 2);
    // Red belt
    tCtx.fillStyle = '#c62828';
    tCtx.fillRect(0, 13, 16, 3);

    // Arm (16x16)
    const arm = this.createCanvas(16, 16);
    const aCtx = arm.getContext('2d');
    aCtx.fillStyle = '#fbc02d'; // Yellow shoulder
    aCtx.fillRect(0, 0, 16, 6);
    aCtx.fillStyle = '#1565c0'; // Blue gloves
    aCtx.fillRect(0, 6, 16, 10);
    // Claws knuckles (Silver)
    aCtx.fillStyle = '#ffffff';
    aCtx.fillRect(4, 13, 2, 3);
    aCtx.fillRect(7, 13, 2, 3);
    aCtx.fillRect(10, 13, 2, 3);

    // Leg (16x16)
    const leg = this.createCanvas(16, 16);
    const lCtx = leg.getContext('2d');
    lCtx.fillStyle = '#fbc02d'; // Yellow legs
    lCtx.fillRect(0, 0, 16, 16);
    lCtx.fillStyle = '#1565c0'; // Blue boots
    lCtx.fillRect(0, 9, 16, 7);

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildThanosTextures() {
    // Head (16x16)
    const head = this.createCanvas(16, 16);
    const hCtx = head.getContext('2d');
    hCtx.fillStyle = '#8e24aa'; // Purple skin
    hCtx.fillRect(0, 0, 16, 16);
    // Golden Warlord Helmet
    hCtx.fillStyle = '#ffd54f';
    hCtx.fillRect(0, 0, 16, 5);
    hCtx.fillRect(0, 5, 2, 6);
    hCtx.fillRect(14, 5, 2, 6);
    // Ridged purple chin
    hCtx.fillStyle = '#6a1b9a';
    hCtx.fillRect(4, 12, 8, 3);
    // Glowing eyes
    hCtx.fillStyle = '#ffffff';
    hCtx.fillRect(4, 7, 2, 2);
    hCtx.fillRect(10, 7, 2, 2);

    // Torso (16x16)
    const torso = this.createCanvas(16, 16);
    const tCtx = torso.getContext('2d');
    tCtx.fillStyle = '#ffd54f'; // Gold armor plates
    tCtx.fillRect(0, 0, 16, 16);
    tCtx.fillStyle = '#1a237e'; // Navy blue under-armor
    tCtx.fillRect(4, 3, 8, 10);

    // Arm (16x16)
    const arm = this.createCanvas(16, 16);
    const aCtx = arm.getContext('2d');
    aCtx.fillStyle = '#ffd54f'; // Gold Gauntlet
    aCtx.fillRect(0, 0, 16, 16);
    // Infinity Stones
    aCtx.fillStyle = '#7c4dff'; // Power (Purple)
    aCtx.fillRect(3, 10, 2, 2);
    aCtx.fillStyle = '#00e5ff'; // Space (Blue)
    aCtx.fillRect(6, 10, 2, 2);
    aCtx.fillStyle = '#ff1744'; // Reality (Red)
    aCtx.fillRect(9, 10, 2, 2);
    aCtx.fillStyle = '#ff9100'; // Soul (Orange)
    aCtx.fillRect(12, 10, 2, 2);
    aCtx.fillStyle = '#ffee58'; // Mind (Yellow center)
    aCtx.fillRect(7, 6, 3, 3);

    // Leg (16x16)
    const leg = this.createCanvas(16, 16);
    const lCtx = leg.getContext('2d');
    lCtx.fillStyle = '#1a237e';
    lCtx.fillRect(0, 0, 16, 16);
    lCtx.fillStyle = '#ffd54f';
    lCtx.fillRect(0, 9, 16, 7); // Gold boots

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildLokiTextures() {
    // Head (16x16)
    const head = this.createCanvas(16, 16);
    const hCtx = head.getContext('2d');
    hCtx.fillStyle = '#ffcc80'; // Pale Asgardian face
    hCtx.fillRect(0, 0, 16, 16);
    // Dark raven hair
    hCtx.fillStyle = '#1a1a1a';
    hCtx.fillRect(0, 0, 16, 5);
    hCtx.fillRect(0, 5, 2, 7);
    hCtx.fillRect(14, 5, 2, 7);
    // Golden Horned Crown
    hCtx.fillStyle = '#ffd54f';
    hCtx.fillRect(2, 2, 12, 2);
    hCtx.fillRect(1, 0, 2, 3); // Left horn
    hCtx.fillRect(13, 0, 2, 3); // Right horn
    // Piercing emerald green eyes & mischievous smirk
    hCtx.fillStyle = '#00e676';
    hCtx.fillRect(4, 7, 2, 2);
    hCtx.fillRect(10, 7, 2, 2);
    hCtx.fillStyle = '#5d4037';
    hCtx.fillRect(6, 12, 4, 1);

    // Torso (16x16)
    const torso = this.createCanvas(16, 16);
    const tCtx = torso.getContext('2d');
    tCtx.fillStyle = '#1b5e20'; // Emerald tunic
    tCtx.fillRect(0, 0, 16, 16);
    // Golden Asgardian chest armor
    tCtx.fillStyle = '#ffd54f';
    tCtx.fillRect(3, 2, 10, 4);
    tCtx.fillRect(5, 6, 6, 4);
    tCtx.fillStyle = '#2e7d32';
    tCtx.fillRect(4, 11, 8, 5); // Tunic pleats
    // Gold buckle
    tCtx.fillStyle = '#ffca28';
    tCtx.fillRect(6, 11, 4, 2);

    // Arm (16x16)
    const arm = this.createCanvas(16, 16);
    const aCtx = arm.getContext('2d');
    aCtx.fillStyle = '#1b5e20'; // Green sleeve
    aCtx.fillRect(0, 0, 16, 8);
    aCtx.fillStyle = '#ffd54f'; // Gold vambraces
    aCtx.fillRect(0, 8, 16, 5);
    aCtx.fillStyle = '#212121'; // Black gloves
    aCtx.fillRect(0, 13, 16, 3);

    // Leg (16x16)
    const leg = this.createCanvas(16, 16);
    const lCtx = leg.getContext('2d');
    lCtx.fillStyle = '#1b5e20'; // Green pants
    lCtx.fillRect(0, 0, 16, 16);
    lCtx.fillStyle = '#212121'; // Black knee boots with gold straps
    lCtx.fillRect(0, 8, 16, 8);
    lCtx.fillStyle = '#ffd54f';
    lCtx.fillRect(0, 9, 16, 1);

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildUltronTextures() {
    // Head (16x16)
    const head = this.createCanvas(16, 16);
    const hCtx = head.getContext('2d');
    hCtx.fillStyle = '#455a64'; // Titanium metallic skull
    hCtx.fillRect(0, 0, 16, 16);
    hCtx.fillStyle = '#37474f';
    hCtx.fillRect(0, 0, 16, 3);
    hCtx.fillRect(0, 12, 16, 4); // Steel jaw
    // Glowing red eyes & mouth
    hCtx.fillStyle = '#ff1744';
    hCtx.fillRect(3, 6, 3, 2);
    hCtx.fillRect(10, 6, 3, 2);
    hCtx.fillStyle = '#d50000';
    hCtx.fillRect(4, 11, 8, 2); // Grimace intake
    hCtx.fillStyle = '#ffffff';
    hCtx.fillRect(4, 7, 1, 1);
    hCtx.fillRect(11, 7, 1, 1);

    // Torso (16x16)
    const torso = this.createCanvas(16, 16);
    const tCtx = torso.getContext('2d');
    tCtx.fillStyle = '#37474f'; // Metal plating
    tCtx.fillRect(0, 0, 16, 16);
    tCtx.fillStyle = '#546e7a';
    tCtx.fillRect(2, 2, 12, 6); // Rib plating
    // Glowing red chest core
    tCtx.fillStyle = '#ff1744';
    tCtx.fillRect(6, 4, 4, 4);
    tCtx.fillStyle = '#ffffff';
    tCtx.fillRect(7, 5, 2, 2);
    // Abdominal hydraulic lines
    tCtx.fillStyle = '#263238';
    tCtx.fillRect(4, 10, 2, 6);
    tCtx.fillRect(10, 10, 2, 6);

    // Arm (16x16)
    const arm = this.createCanvas(16, 16);
    const aCtx = arm.getContext('2d');
    aCtx.fillStyle = '#455a64';
    aCtx.fillRect(0, 0, 16, 16);
    aCtx.fillStyle = '#263238';
    aCtx.fillRect(0, 6, 16, 3); // Piston joint
    aCtx.fillStyle = '#ff1744'; // Red energy line
    aCtx.fillRect(7, 2, 2, 12);

    // Leg (16x16)
    const leg = this.createCanvas(16, 16);
    const lCtx = leg.getContext('2d');
    lCtx.fillStyle = '#37474f';
    lCtx.fillRect(0, 0, 16, 16);
    lCtx.fillStyle = '#546e7a';
    lCtx.fillRect(2, 2, 12, 6);
    lCtx.fillStyle = '#263238';
    lCtx.fillRect(0, 8, 16, 3); // Knee joint

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildGoblinTextures() {
    // Head (16x16)
    const head = this.createCanvas(16, 16);
    const hCtx = head.getContext('2d');
    hCtx.fillStyle = '#388e3c'; // Green goblin mask
    hCtx.fillRect(0, 0, 16, 16);
    // Purple Hood / Cowl
    hCtx.fillStyle = '#7b1fa2';
    hCtx.fillRect(0, 0, 16, 5);
    hCtx.fillRect(0, 5, 3, 5);
    hCtx.fillRect(13, 5, 3, 5);
    // Menacing Yellow Eyes
    hCtx.fillStyle = '#ffeb3b';
    hCtx.fillRect(4, 7, 3, 2);
    hCtx.fillRect(9, 7, 3, 2);
    hCtx.fillStyle = '#f57f17';
    hCtx.fillRect(5, 7, 1, 1);
    hCtx.fillRect(10, 7, 1, 1);
    // Vicious toothy grimace
    hCtx.fillStyle = '#ffffff';
    hCtx.fillRect(5, 11, 6, 2);
    hCtx.fillStyle = '#212121';
    hCtx.fillRect(5, 12, 6, 1);

    // Torso (16x16)
    const torso = this.createCanvas(16, 16);
    const tCtx = torso.getContext('2d');
    tCtx.fillStyle = '#43a047'; // Green armor
    tCtx.fillRect(0, 0, 16, 16);
    // Purple vest / tunic
    tCtx.fillStyle = '#7b1fa2';
    tCtx.fillRect(3, 0, 10, 12);
    tCtx.fillStyle = '#ffb300'; // Gold bomb satchel strap
    tCtx.fillRect(0, 0, 16, 3);

    // Arm (16x16)
    const arm = this.createCanvas(16, 16);
    const aCtx = arm.getContext('2d');
    aCtx.fillStyle = '#43a047';
    aCtx.fillRect(0, 0, 16, 16);
    aCtx.fillStyle = '#7b1fa2'; // Purple gloves
    aCtx.fillRect(0, 9, 16, 7);

    // Leg (16x16)
    const leg = this.createCanvas(16, 16);
    const lCtx = leg.getContext('2d');
    lCtx.fillStyle = '#7b1fa2'; // Purple leggings
    lCtx.fillRect(0, 0, 16, 16);
    lCtx.fillStyle = '#2e7d32'; // Green boots
    lCtx.fillRect(0, 10, 16, 6);

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildVenomTextures() {
    // Head (16x16)
    const head = this.createCanvas(16, 16);
    const hCtx = head.getContext('2d');
    hCtx.fillStyle = '#111115'; // Pitch black symbiote
    hCtx.fillRect(0, 0, 16, 16);
    // Huge jagged white eyes
    hCtx.fillStyle = '#ffffff';
    hCtx.fillRect(2, 4, 4, 3);
    hCtx.fillRect(3, 3, 2, 5);
    hCtx.fillRect(10, 4, 4, 3);
    hCtx.fillRect(11, 3, 2, 5);
    // Sharp jagged razor teeth
    hCtx.fillStyle = '#eeeeee';
    hCtx.fillRect(3, 10, 10, 4);
    hCtx.fillStyle = '#e91e63'; // Long red tongue
    hCtx.fillRect(6, 11, 4, 4);
    hCtx.fillStyle = '#ad1457';
    hCtx.fillRect(7, 13, 2, 3);

    // Torso (16x16)
    const torso = this.createCanvas(16, 16);
    const tCtx = torso.getContext('2d');
    tCtx.fillStyle = '#111115';
    tCtx.fillRect(0, 0, 16, 16);
    // Giant white spider symbol with jagged fangs
    tCtx.fillStyle = '#ffffff';
    tCtx.fillRect(6, 3, 4, 6);
    tCtx.fillRect(2, 2, 12, 2);
    tCtx.fillRect(1, 5, 4, 2);
    tCtx.fillRect(11, 5, 4, 2);
    tCtx.fillRect(4, 9, 8, 2);

    // Arm (16x16)
    const arm = this.createCanvas(16, 16);
    const aCtx = arm.getContext('2d');
    aCtx.fillStyle = '#111115';
    aCtx.fillRect(0, 0, 16, 16);
    // White patch on back of hand
    aCtx.fillStyle = '#ffffff';
    aCtx.fillRect(5, 11, 6, 3);

    // Leg (16x16)
    const leg = this.createCanvas(16, 16);
    const lCtx = leg.getContext('2d');
    lCtx.fillStyle = '#111115';
    lCtx.fillRect(0, 0, 16, 16);
    lCtx.fillStyle = '#212128';
    lCtx.fillRect(2, 4, 12, 4); // Muscle shading

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildNeymarTextures() {
    // Head (16x16)
    const head = this.createCanvas(16, 16);
    const hCtx = head.getContext('2d');
    // Warm tan skin
    hCtx.fillStyle = '#b77341';
    hCtx.fillRect(0, 0, 16, 16);
    // Dark faded hair with blonde frosted tips
    hCtx.fillStyle = '#1a1a1a';
    hCtx.fillRect(0, 0, 16, 5); // Hair base
    hCtx.fillStyle = '#fbc02d'; // Frosted blonde tips / mohawk highlights
    hCtx.fillRect(3, 0, 10, 3);
    hCtx.fillRect(5, 3, 6, 2);
    // Green sports headband
    hCtx.fillStyle = '#00c853';
    hCtx.fillRect(0, 4, 16, 1);
    // Eyes
    hCtx.fillStyle = '#ffffff';
    hCtx.fillRect(3, 7, 3, 2);
    hCtx.fillRect(10, 7, 3, 2);
    hCtx.fillStyle = '#3e2723'; // Dark brown iris
    hCtx.fillRect(4, 7, 2, 2);
    hCtx.fillRect(11, 7, 2, 2);
    // Eyebrows
    hCtx.fillStyle = '#1a1a1a';
    hCtx.fillRect(3, 6, 3, 1);
    hCtx.fillRect(10, 6, 3, 1);
    // Goatee / facial hair
    hCtx.fillStyle = '#212121';
    hCtx.fillRect(6, 12, 4, 1);
    hCtx.fillRect(7, 13, 2, 2);
    // Diamond earring glint
    hCtx.fillStyle = '#00e5ff';
    hCtx.fillRect(1, 10, 1, 1);
    hCtx.fillRect(14, 10, 1, 1);

    // Torso (16x16) - Iconic Brazil Yellow #10
    const torso = this.createCanvas(16, 16);
    const tCtx = torso.getContext('2d');
    tCtx.fillStyle = '#fbc02d'; // Canarinho Yellow
    tCtx.fillRect(0, 0, 16, 16);
    // Green V-neck collar
    tCtx.fillStyle = '#00c853';
    tCtx.fillRect(5, 0, 6, 2);
    tCtx.fillRect(7, 2, 2, 1);
    // Brazil CBF crest on chest (Green shield with blue circle & 5 stars)
    tCtx.fillStyle = '#00c853';
    tCtx.fillRect(3, 3, 4, 5);
    tCtx.fillStyle = '#1565c0';
    tCtx.fillRect(4, 4, 2, 3);
    tCtx.fillStyle = '#ffffff';
    tCtx.fillRect(4, 2, 2, 1); // Stars
    // Blue number 10 on chest / back
    tCtx.fillStyle = '#1565c0';
    // '1'
    tCtx.fillRect(10, 4, 1, 4);
    // '0'
    tCtx.fillRect(12, 4, 2, 4);
    tCtx.fillStyle = '#fbc02d';
    tCtx.fillRect(12, 5, 2, 2);
    // Green jersey side stripes
    tCtx.fillStyle = '#00c853';
    tCtx.fillRect(0, 0, 1, 16);
    tCtx.fillRect(15, 0, 1, 16);

    // Arm (16x16) - Yellow short sleeve + Black Ink Tattoo sleeve
    const arm = this.createCanvas(16, 16);
    const aCtx = arm.getContext('2d');
    aCtx.fillStyle = '#fbc02d'; // Yellow sleeve
    aCtx.fillRect(0, 0, 16, 5);
    aCtx.fillStyle = '#00c853'; // Green sleeve ring
    aCtx.fillRect(0, 5, 16, 1);
    // Tan arm
    aCtx.fillStyle = '#b77341';
    aCtx.fillRect(0, 6, 16, 10);
    // Intricate black tattoos
    aCtx.fillStyle = '#263238';
    aCtx.fillRect(3, 7, 4, 3);
    aCtx.fillRect(8, 8, 5, 2);
    aCtx.fillRect(4, 11, 7, 2);
    // White wristband tape
    aCtx.fillStyle = '#ffffff';
    aCtx.fillRect(0, 13, 16, 2);

    // Leg (16x16) - Royal Blue shorts & Soccer socks
    const leg = this.createCanvas(16, 16);
    const lCtx = leg.getContext('2d');
    // Royal blue shorts
    lCtx.fillStyle = '#1565c0';
    lCtx.fillRect(0, 0, 16, 8);
    // White stripe on shorts
    lCtx.fillStyle = '#ffffff';
    lCtx.fillRect(0, 0, 1, 8);
    lCtx.fillRect(15, 0, 1, 8);
    // Yellow number 10 on shorts
    lCtx.fillStyle = '#fbc02d';
    lCtx.fillRect(3, 4, 2, 3);
    // White high football socks
    lCtx.fillStyle = '#ffffff';
    lCtx.fillRect(0, 8, 16, 5);
    // Green sock hoop
    lCtx.fillStyle = '#00c853';
    lCtx.fillRect(0, 8, 16, 1);
    // Neon green/yellow football boots with studs
    lCtx.fillStyle = '#76ff03';
    lCtx.fillRect(1, 13, 14, 3);
    lCtx.fillStyle = '#111111'; // Cleat studs
    lCtx.fillRect(2, 15, 2, 1);
    lCtx.fillRect(7, 15, 2, 1);
    lCtx.fillRect(12, 15, 2, 1);

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildPauloTextures() {
    // Head (16x16)
    const head = this.createCanvas(16, 16);
    const hCtx = head.getContext('2d');
    // Warm friendly kid skin tone
    hCtx.fillStyle = '#e0ac69';
    hCtx.fillRect(0, 0, 16, 16);

    // Cabelos Cacheados Volumosos (Rich Dark Brown Curly Hair)
    // Dark brown base
    hCtx.fillStyle = '#2b1a09';
    hCtx.fillRect(0, 0, 16, 6);
    hCtx.fillRect(0, 6, 2, 4);
    hCtx.fillRect(14, 6, 2, 4);

    // Beautiful textured curls and ringlets
    const curlColors = ['#3e2723', '#4e342e', '#5d4037', '#6d4c41'];
    // Curly volume on top and sides
    const curls = [
      [1, 1], [3, 0], [5, 1], [8, 0], [11, 1], [13, 0], [14, 2],
      [2, 3], [4, 2], [7, 3], [10, 2], [12, 3], [1, 4], [14, 4],
      [3, 5], [6, 4], [9, 5], [12, 4], [0, 2], [15, 3], [0, 7], [15, 7]
    ];
    curls.forEach(([cx, cy], idx) => {
      hCtx.fillStyle = curlColors[idx % curlColors.length];
      hCtx.fillRect(cx, cy, 2, 2);
    });

    // Friendly bright kid eyes
    hCtx.fillStyle = '#ffffff';
    hCtx.fillRect(3, 8, 3, 2);
    hCtx.fillRect(10, 8, 3, 2);
    hCtx.fillStyle = '#3e2723'; // Dark brown iris
    hCtx.fillRect(4, 8, 2, 2);
    hCtx.fillRect(11, 8, 2, 2);
    hCtx.fillStyle = '#ffffff'; // White eye sparkle
    hCtx.fillRect(4, 8, 1, 1);
    hCtx.fillRect(11, 8, 1, 1);

    // Eyebrows
    hCtx.fillStyle = '#2b1a09';
    hCtx.fillRect(3, 7, 3, 1);
    hCtx.fillRect(10, 7, 3, 1);

    // Happy smiling mouth
    hCtx.fillStyle = '#d84315';
    hCtx.fillRect(6, 12, 4, 1);
    hCtx.fillRect(7, 13, 2, 1);

    // Torso (16x16) - Cool Cyan/Teal Gamer Hoodie with Orange Drawstrings
    const torso = this.createCanvas(16, 16);
    const tCtx = torso.getContext('2d');
    tCtx.fillStyle = '#00bcd4'; // Vibrant Cyan Hoodie
    tCtx.fillRect(0, 0, 16, 16);
    // Darker cyan shading on sides
    tCtx.fillStyle = '#0097a7';
    tCtx.fillRect(0, 0, 2, 16);
    tCtx.fillRect(14, 0, 2, 16);
    // Hoodie collar
    tCtx.fillStyle = '#00838f';
    tCtx.fillRect(4, 0, 8, 2);
    // Orange drawstrings
    tCtx.fillStyle = '#ff9800';
    tCtx.fillRect(5, 2, 1, 5);
    tCtx.fillRect(10, 2, 1, 5);
    // Cool star / gamer emblem on chest
    tCtx.fillStyle = '#ffffff';
    tCtx.fillRect(7, 4, 2, 2);
    tCtx.fillRect(6, 5, 4, 1);
    // Hoodie front pocket
    tCtx.fillStyle = '#00838f';
    tCtx.fillRect(4, 10, 8, 4);
    tCtx.fillStyle = '#00acc1';
    tCtx.fillRect(5, 11, 6, 2);

    // Arm (16x16) - Cyan Hoodie sleeves & Hands
    const arm = this.createCanvas(16, 16);
    const aCtx = arm.getContext('2d');
    aCtx.fillStyle = '#00bcd4'; // Cyan sleeve
    aCtx.fillRect(0, 0, 16, 11);
    aCtx.fillStyle = '#00838f'; // Hoodie cuff
    aCtx.fillRect(0, 11, 16, 1);
    // Skin hand
    aCtx.fillStyle = '#e0ac69';
    aCtx.fillRect(0, 12, 16, 4);
    // Cool digital smartwatch
    aCtx.fillStyle = '#1e88e5';
    aCtx.fillRect(2, 12, 4, 2);

    // Leg (16x16) - Indigo Jeans & Red/White Sneakers
    const leg = this.createCanvas(16, 16);
    const lCtx = leg.getContext('2d');
    // Dark indigo blue jeans
    lCtx.fillStyle = '#1a237e';
    lCtx.fillRect(0, 0, 16, 11);
    lCtx.fillStyle = '#283593';
    lCtx.fillRect(2, 2, 12, 7);
    // Jeans rolled up cuff
    lCtx.fillStyle = '#3f51b5';
    lCtx.fillRect(0, 11, 16, 1);
    // Red & white modern sneakers
    lCtx.fillStyle = '#e53935'; // Red sneaker
    lCtx.fillRect(1, 12, 14, 3);
    lCtx.fillStyle = '#ffffff'; // White sole & laces
    lCtx.fillRect(0, 14, 16, 2);
    lCtx.fillRect(5, 12, 6, 1);

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildSofiaTextures() {
    // Head (16x16)
    const head = this.createCanvas(16, 16);
    const hCtx = head.getContext('2d');
    hCtx.fillStyle = '#f5cba7'; // Skin
    hCtx.fillRect(0, 0, 16, 16);
    // Dark hair with twin braids
    hCtx.fillStyle = '#212121';
    hCtx.fillRect(0, 0, 16, 6);
    hCtx.fillRect(0, 6, 3, 8); // Left braid
    hCtx.fillRect(13, 6, 3, 8); // Right braid
    // Pink hair ties
    hCtx.fillStyle = '#e91e63';
    hCtx.fillRect(0, 12, 3, 2);
    hCtx.fillRect(13, 12, 3, 2);
    // Big cheerful green eyes
    hCtx.fillStyle = '#ffffff';
    hCtx.fillRect(4, 7, 3, 2);
    hCtx.fillRect(9, 7, 3, 2);
    hCtx.fillStyle = '#2e7d32';
    hCtx.fillRect(5, 7, 2, 2);
    hCtx.fillRect(10, 7, 2, 2);
    // Smile
    hCtx.fillStyle = '#c2185b';
    hCtx.fillRect(7, 12, 2, 1);

    // Torso (16x16) - Purple jacket with pink tee
    const torso = this.createCanvas(16, 16);
    const tCtx = torso.getContext('2d');
    tCtx.fillStyle = '#8e24aa'; // Purple jacket
    tCtx.fillRect(0, 0, 16, 16);
    tCtx.fillStyle = '#f06292'; // Pink tee underneath
    tCtx.fillRect(5, 2, 6, 14);

    // Arm (16x16) - Purple jacket sleeve
    const arm = this.createCanvas(16, 16);
    const aCtx = arm.getContext('2d');
    aCtx.fillStyle = '#8e24aa';
    aCtx.fillRect(0, 0, 16, 12);
    aCtx.fillStyle = '#f5cba7';
    aCtx.fillRect(0, 12, 16, 4);

    // Leg (16x16) - Denim skirt/leggings & sneakers
    const leg = this.createCanvas(16, 16);
    const lCtx = leg.getContext('2d');
    lCtx.fillStyle = '#37474f';
    lCtx.fillRect(0, 0, 16, 12);
    lCtx.fillStyle = '#f06292'; // Pink sneakers
    lCtx.fillRect(1, 12, 14, 4);

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildPedroTextures() {
    // Head (16x16)
    const head = this.createCanvas(16, 16);
    const hCtx = head.getContext('2d');
    hCtx.fillStyle = '#e0ac69';
    hCtx.fillRect(0, 0, 16, 16);
    // Backwards red skateboard cap
    hCtx.fillStyle = '#d32f2f';
    hCtx.fillRect(0, 0, 16, 6);
    hCtx.fillRect(3, 5, 10, 2); // Cap visor
    // Light brown hair peek
    hCtx.fillStyle = '#5d4037';
    hCtx.fillRect(1, 6, 2, 3);
    hCtx.fillRect(13, 6, 2, 3);
    // Eyes & Smile
    hCtx.fillStyle = '#ffffff';
    hCtx.fillRect(3, 8, 3, 2);
    hCtx.fillRect(10, 8, 3, 2);
    hCtx.fillStyle = '#1565c0'; // Blue eyes
    hCtx.fillRect(4, 8, 2, 2);
    hCtx.fillRect(11, 8, 2, 2);
    hCtx.fillStyle = '#c62828';
    hCtx.fillRect(6, 12, 4, 1);

    // Torso (16x16) - Green skate tee
    const torso = this.createCanvas(16, 16);
    const tCtx = torso.getContext('2d');
    tCtx.fillStyle = '#2e7d32'; // Green tee
    tCtx.fillRect(0, 0, 16, 16);
    tCtx.fillStyle = '#ffd600'; // Skate logo stripe
    tCtx.fillRect(3, 6, 10, 3);

    // Arm (16x16) - Short sleeve & hands
    const arm = this.createCanvas(16, 16);
    const aCtx = arm.getContext('2d');
    aCtx.fillStyle = '#2e7d32';
    aCtx.fillRect(0, 0, 16, 6);
    aCtx.fillStyle = '#e0ac69';
    aCtx.fillRect(0, 6, 16, 10);

    // Leg (16x16) - Khaki shorts & skate shoes
    const leg = this.createCanvas(16, 16);
    const lCtx = leg.getContext('2d');
    lCtx.fillStyle = '#8d6e63'; // Khaki shorts
    lCtx.fillRect(0, 0, 16, 7);
    lCtx.fillStyle = '#e0ac69'; // Knees
    lCtx.fillRect(0, 7, 16, 4);
    lCtx.fillStyle = '#212121'; // Black skate shoes
    lCtx.fillRect(1, 11, 14, 5);

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildLucasTextures() {
    const head = this.createCanvas(16, 16);
    const h = head.getContext('2d');
    h.fillStyle = '#ffdbac';
    h.fillRect(0, 0, 16, 16);
    // Dark spike hair
    h.fillStyle = '#212121';
    h.fillRect(0, 0, 16, 5);
    // Neon Cyan Gamer Headset
    h.fillStyle = '#00e5ff';
    h.fillRect(0, 2, 2, 7);
    h.fillRect(14, 2, 2, 7);
    h.fillRect(1, 0, 14, 2);
    // Eyes
    h.fillStyle = '#212121';
    h.fillRect(4, 7, 2, 2);
    h.fillRect(10, 7, 2, 2);
    h.fillStyle = '#c62828';
    h.fillRect(6, 11, 4, 1);

    const torso = this.createCanvas(16, 16);
    const t = torso.getContext('2d');
    t.fillStyle = '#00c853'; // Neon green hoodie
    t.fillRect(0, 0, 16, 16);
    t.fillStyle = '#212121'; // Creeper face on chest
    t.fillRect(6, 4, 4, 4);
    t.fillRect(5, 8, 2, 4);
    t.fillRect(9, 8, 2, 4);

    const arm = this.createCanvas(16, 16);
    const a = arm.getContext('2d');
    a.fillStyle = '#00c853';
    a.fillRect(0, 0, 16, 8);
    a.fillStyle = '#ffdbac';
    a.fillRect(0, 8, 16, 8);

    const leg = this.createCanvas(16, 16);
    const l = leg.getContext('2d');
    l.fillStyle = '#263238'; // Dark jogger
    l.fillRect(0, 0, 16, 12);
    l.fillStyle = '#00e5ff'; // Cyan sneakers
    l.fillRect(1, 12, 14, 4);

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildLaraTextures() {
    const head = this.createCanvas(16, 16);
    const h = head.getContext('2d');
    h.fillStyle = '#f1c27d';
    h.fillRect(0, 0, 16, 16);
    // Blonde hair
    h.fillStyle = '#ffd54f';
    h.fillRect(0, 0, 16, 6);
    h.fillRect(0, 6, 3, 7);
    h.fillRect(13, 6, 3, 7);
    // Pink cat ears headband
    h.fillStyle = '#ff4081';
    h.fillRect(2, 0, 3, 2);
    h.fillRect(11, 0, 3, 2);
    // Emerald green eyes & blush
    h.fillStyle = '#00c853';
    h.fillRect(4, 7, 2, 2);
    h.fillRect(10, 7, 2, 2);
    h.fillStyle = '#ff80ab';
    h.fillRect(2, 9, 2, 1);
    h.fillRect(12, 9, 2, 1);
    h.fillStyle = '#d81b60';
    h.fillRect(6, 11, 4, 1);

    const torso = this.createCanvas(16, 16);
    const t = torso.getContext('2d');
    t.fillStyle = '#ffeb3b'; // Sunny yellow top
    t.fillRect(0, 0, 16, 16);
    t.fillStyle = '#ff4081'; // Cute heart
    t.fillRect(6, 5, 4, 4);

    const arm = this.createCanvas(16, 16);
    const a = arm.getContext('2d');
    a.fillStyle = '#ffeb3b';
    a.fillRect(0, 0, 16, 5);
    a.fillStyle = '#f1c27d';
    a.fillRect(0, 5, 16, 11);

    const leg = this.createCanvas(16, 16);
    const l = leg.getContext('2d');
    l.fillStyle = '#1e88e5'; // Blue denim skirt/jeans
    l.fillRect(0, 0, 16, 11);
    l.fillStyle = '#ffffff'; // White shoes
    l.fillRect(1, 11, 14, 5);

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildGabrielTextures() {
    const head = this.createCanvas(16, 16);
    const h = head.getContext('2d');
    h.fillStyle = '#8d5524';
    h.fillRect(0, 0, 16, 16);
    // Fade buzzcut hair
    h.fillStyle = '#1a0c00';
    h.fillRect(0, 0, 16, 4);
    // Eyes & confident smile
    h.fillStyle = '#ffffff';
    h.fillRect(3, 6, 3, 2);
    h.fillRect(10, 6, 3, 2);
    h.fillStyle = '#212121';
    h.fillRect(4, 6, 2, 2);
    h.fillRect(11, 6, 2, 2);
    h.fillStyle = '#ffffff';
    h.fillRect(6, 11, 4, 2);

    const torso = this.createCanvas(16, 16);
    const t = torso.getContext('2d');
    t.fillStyle = '#e65100'; // Orange basketball jersey
    t.fillRect(0, 0, 16, 16);
    t.fillStyle = '#ffffff'; // White #7
    t.fillRect(7, 3, 4, 1);
    t.fillRect(9, 4, 2, 5);

    const arm = this.createCanvas(16, 16);
    const a = arm.getContext('2d');
    a.fillStyle = '#8d5524';
    a.fillRect(0, 0, 16, 16);
    a.fillStyle = '#ffffff'; // Wristband
    a.fillRect(0, 10, 16, 2);

    const leg = this.createCanvas(16, 16);
    const l = leg.getContext('2d');
    l.fillStyle = '#e65100'; // Basketball shorts
    l.fillRect(0, 0, 16, 8);
    l.fillStyle = '#8d5524';
    l.fillRect(0, 8, 16, 4);
    l.fillStyle = '#ff1744'; // Red high-tops
    l.fillRect(1, 12, 14, 4);

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildJuliaTextures() {
    const head = this.createCanvas(16, 16);
    const h = head.getContext('2d');
    h.fillStyle = '#ffdbac';
    h.fillRect(0, 0, 16, 16);
    // Dark wavy hair
    h.fillStyle = '#3e2723';
    h.fillRect(0, 0, 16, 6);
    h.fillRect(0, 6, 3, 6);
    h.fillRect(13, 6, 3, 6);
    // Purple art beret
    h.fillStyle = '#7c4dff';
    h.fillRect(2, 0, 12, 3);
    h.fillRect(4, 3, 3, 1);
    // Big expressive eyes
    h.fillStyle = '#7c4dff';
    h.fillRect(4, 7, 2, 2);
    h.fillRect(10, 7, 2, 2);
    h.fillStyle = '#d81b60';
    h.fillRect(6, 11, 4, 1);

    const torso = this.createCanvas(16, 16);
    const t = torso.getContext('2d');
    t.fillStyle = '#eceff1'; // Artist smock with paint splatters
    t.fillRect(0, 0, 16, 16);
    t.fillStyle = '#ff1744'; t.fillRect(4, 5, 2, 2);
    t.fillStyle = '#00e5ff'; t.fillRect(10, 8, 2, 2);
    t.fillStyle = '#ffd600'; t.fillRect(7, 12, 2, 2);

    const arm = this.createCanvas(16, 16);
    const a = arm.getContext('2d');
    a.fillStyle = '#eceff1';
    a.fillRect(0, 0, 16, 10);
    a.fillStyle = '#ffdbac';
    a.fillRect(0, 10, 16, 6);

    const leg = this.createCanvas(16, 16);
    const l = leg.getContext('2d');
    l.fillStyle = '#37474f';
    l.fillRect(0, 0, 16, 12);
    l.fillStyle = '#7c4dff';
    l.fillRect(1, 12, 14, 4);

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildTorcedorTextures() {
    const head = this.createCanvas(16, 16);
    const h = head.getContext('2d');
    h.fillStyle = '#e0ac69';
    h.fillRect(0, 0, 16, 16);
    // Green/Yellow head band
    h.fillStyle = '#00c853';
    h.fillRect(0, 2, 16, 3);
    h.fillStyle = '#ffd600';
    h.fillRect(0, 4, 16, 1);
    // Brown hair
    h.fillStyle = '#4e342e';
    h.fillRect(0, 0, 16, 2);
    // Eyes & cheering wide open mouth
    h.fillStyle = '#212121';
    h.fillRect(4, 6, 2, 2);
    h.fillRect(10, 6, 2, 2);
    h.fillStyle = '#d32f2f';
    h.fillRect(5, 10, 6, 3);
    h.fillStyle = '#ffffff';
    h.fillRect(6, 10, 4, 1);

    const torso = this.createCanvas(16, 16);
    const t = torso.getContext('2d');
    t.fillStyle = '#ffd600'; // Brasil yellow shirt
    t.fillRect(0, 0, 16, 16);
    t.fillStyle = '#00c853'; // Green stripes
    t.fillRect(0, 0, 16, 2);
    t.fillStyle = '#1565c0'; // Blue "P" for Paulo!
    t.fillRect(7, 4, 3, 5);
    t.fillRect(10, 4, 1, 3);

    const arm = this.createCanvas(16, 16);
    const a = arm.getContext('2d');
    a.fillStyle = '#ffd600';
    a.fillRect(0, 0, 16, 5);
    a.fillStyle = '#e0ac69';
    a.fillRect(0, 5, 16, 11);

    const leg = this.createCanvas(16, 16);
    const l = leg.getContext('2d');
    l.fillStyle = '#1565c0'; // Blue shorts
    l.fillRect(0, 0, 16, 8);
    l.fillStyle = '#e0ac69';
    l.fillRect(0, 8, 16, 3);
    l.fillStyle = '#00c853'; // Green boots
    l.fillRect(1, 11, 14, 5);

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  buildCidadaoTextures() {
    const head = this.createCanvas(16, 16);
    const h = head.getContext('2d');
    h.fillStyle = '#ffdbac';
    h.fillRect(0, 0, 16, 16);
    h.fillStyle = '#37474f'; // Neat combed hair
    h.fillRect(0, 0, 16, 5);
    h.fillStyle = '#212121';
    h.fillRect(4, 7, 2, 2);
    h.fillRect(10, 7, 2, 2);
    h.fillStyle = '#c62828';
    h.fillRect(6, 11, 4, 1);

    const torso = this.createCanvas(16, 16);
    const t = torso.getContext('2d');
    t.fillStyle = '#0277bd'; // Casual blue jacket
    t.fillRect(0, 0, 16, 16);
    t.fillStyle = '#ffffff'; // White shirt inside
    t.fillRect(6, 0, 4, 8);

    const arm = this.createCanvas(16, 16);
    const a = arm.getContext('2d');
    a.fillStyle = '#0277bd';
    a.fillRect(0, 0, 16, 10);
    a.fillStyle = '#ffdbac';
    a.fillRect(0, 10, 16, 6);

    const leg = this.createCanvas(16, 16);
    const l = leg.getContext('2d');
    l.fillStyle = '#455a64'; // Grey trousers
    l.fillRect(0, 0, 16, 12);
    l.fillStyle = '#263238'; // Dark shoes
    l.fillRect(1, 12, 14, 4);

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  // ==========================================
  // 22. TODAS AS ÉPOCAS DO NEYMAR JR!
  // (Santos 2011, Barcelona 2015, PSG 2018, Al-Hilal 2023, Santos 2025)
  // ==========================================
  buildNeymarEraTextures(era) {
    // 1. Head (16x16) with iconic hairstyle of each Neymar era!
    const head = this.createCanvas(16, 16);
    const h = head.getContext('2d');
    h.fillStyle = '#d49a6a'; // Warm Brazilian tan skin
    h.fillRect(0, 0, 16, 16);

    if (era === 'santos') {
      // Iconic 2011 Blonde-Tipped Moicano (Mohawk)!
      h.fillStyle = '#1b1410'; // Shaved dark sides
      h.fillRect(0, 2, 16, 3);
      h.fillStyle = '#2b1b12'; // Tall center mohawk base
      h.fillRect(5, 0, 6, 5);
      h.fillStyle = '#ffd54f'; // Blonde spiky tips!
      h.fillRect(6, 0, 4, 3);
      h.fillRect(7, 0, 2, 1);
    } else if (era === 'barca') {
      // Iconic 2015 Barcelona Black Headband + Styled Top Fade!
      h.fillStyle = '#2b1b12';
      h.fillRect(2, 0, 12, 4);
      h.fillStyle = '#8d6e63'; // Sun-kissed highlights
      h.fillRect(4, 0, 8, 2);
      h.fillStyle = '#111111'; // Classic black Nike headband!
      h.fillRect(0, 4, 16, 2);
    } else if (era === 'psg') {
      // Iconic 2018 PSG Platinum Blonde / Pink-accent Fade!
      h.fillStyle = '#261a14';
      h.fillRect(0, 3, 16, 2);
      h.fillStyle = '#fff59d'; // Platinum blonde top
      h.fillRect(1, 0, 14, 4);
      h.fillStyle = '#ff80ab'; // Stylish Paris highlight
      h.fillRect(5, 0, 6, 2);
    } else if (era === 'alhilal') {
      // 2023 Al-Hilal Clean Short Hair + Trim Beard!
      h.fillStyle = '#1f1612';
      h.fillRect(0, 0, 16, 4);
      // Stylish goatee / trim beard
      h.fillStyle = '#3e2723';
      h.fillRect(4, 13, 8, 3);
      h.fillRect(5, 11, 6, 1);
    } else {
      // 2025 Santos Return "O Príncipe" - Black & Gold Crown Headband!
      h.fillStyle = '#1c1410';
      h.fillRect(0, 0, 16, 4);
      h.fillStyle = '#ffd700'; // Golden Prince headband
      h.fillRect(0, 4, 16, 2);
      h.fillStyle = '#3e2723'; // Light beard
      h.fillRect(5, 13, 6, 2);
    }

    // Confident eyes, eyebrows & Neymar smile
    h.fillStyle = '#1b1410';
    h.fillRect(3, 6, 3, 1);
    h.fillRect(10, 6, 3, 1);
    h.fillStyle = '#ffffff';
    h.fillRect(3, 7, 3, 2);
    h.fillRect(10, 7, 3, 2);
    h.fillStyle = '#3e2723';
    h.fillRect(4, 7, 2, 2);
    h.fillRect(11, 7, 2, 2);
    h.fillStyle = '#ffffff'; // Big smile
    h.fillRect(6, 11, 4, 2);

    // 2. Torso (16x16) - Authentic Jersey per Era!
    const torso = this.createCanvas(16, 16);
    const t = torso.getContext('2d');
    let sleeveCol = '#ffffff';
    let shortCol = '#111111';
    let bootCol = '#00e676';

    if (era === 'santos') {
      // Santos 2011: Classic All-White #11 with black collar & crest!
      t.fillStyle = '#f5f5f5';
      t.fillRect(0, 0, 16, 16);
      t.fillStyle = '#111111';
      t.fillRect(4, 0, 8, 2); // Collar
      t.fillRect(11, 3, 3, 3); // Santos crest
      // Bold #11
      t.fillStyle = '#111111';
      t.fillRect(5, 6, 2, 7);
      t.fillRect(9, 6, 2, 7);
      sleeveCol = '#f5f5f5'; shortCol = '#f5f5f5'; bootCol = '#ff6d00';
    } else if (era === 'barca') {
      // Barcelona 2015: Blue & Garnet (Blaugrana) vertical stripes + Gold #11!
      for (let x = 0; x < 16; x += 4) {
        t.fillStyle = (x % 8 === 0) ? '#0d47a1' : '#a31545';
        t.fillRect(x, 0, 4, 16);
      }
      t.fillStyle = '#ffd600'; // Gold #11
      t.fillRect(5, 6, 2, 7);
      t.fillRect(9, 6, 2, 7);
      sleeveCol = '#0d47a1'; shortCol = '#0d47a1'; bootCol = '#ffd600';
    } else if (era === 'psg') {
      // PSG 2018: Deep Navy Blue + Bold Red/White Hechter Center Stripe + #10!
      t.fillStyle = '#0d1b3e';
      t.fillRect(0, 0, 16, 16);
      t.fillStyle = '#ffffff';
      t.fillRect(5, 0, 6, 16);
      t.fillStyle = '#e53935';
      t.fillRect(6, 0, 4, 16);
      // White #10
      t.fillStyle = '#ffffff';
      t.fillRect(3, 6, 2, 6);
      t.fillRect(7, 6, 4, 6);
      t.fillStyle = '#e53935';
      t.fillRect(8, 7, 2, 4);
      sleeveCol = '#0d1b3e'; shortCol = '#0d1b3e'; bootCol = '#00e5ff';
    } else if (era === 'alhilal') {
      // Al-Hilal 2023: Royal Blue + White shoulders + Gold #10!
      t.fillStyle = '#0052cc';
      t.fillRect(0, 0, 16, 16);
      t.fillStyle = '#ffffff';
      t.fillRect(0, 0, 16, 2);
      t.fillStyle = '#ffd700'; // Gold #10
      t.fillRect(4, 6, 2, 6);
      t.fillRect(8, 6, 4, 6);
      t.fillStyle = '#0052cc';
      t.fillRect(9, 7, 2, 4);
      sleeveCol = '#0052cc'; shortCol = '#0052cc'; bootCol = '#ffd700';
    } else {
      // Santos 2025: Black & White Iconic Stripes + Golden Crown #10!
      for (let x = 0; x < 16; x += 4) {
        t.fillStyle = (x % 8 === 0) ? '#ffffff' : '#141414';
        t.fillRect(x, 0, 4, 16);
      }
      t.fillStyle = '#ffd700'; // Golden Crown + #10
      t.fillRect(5, 2, 6, 2);
      t.fillRect(4, 6, 2, 6);
      t.fillRect(8, 6, 4, 6);
      t.fillStyle = '#141414';
      t.fillRect(9, 7, 2, 4);
      sleeveCol = '#141414'; shortCol = '#141414'; bootCol = '#ffd700';
    }

    // 3. Arm (16x16) - Short Jersey Sleeve + Tattooed Arms!
    const arm = this.createCanvas(16, 16);
    const a = arm.getContext('2d');
    a.fillStyle = sleeveCol;
    a.fillRect(0, 0, 16, 6);
    a.fillStyle = '#d49a6a';
    a.fillRect(0, 6, 16, 10);
    // Cool sleeve tattoos (from Barca/PSG/Al-Hilal/Santos25 eras!)
    if (era !== 'santos') {
      a.fillStyle = '#37474f';
      a.fillRect(3, 7, 4, 5);
      a.fillRect(9, 8, 3, 4);
    }

    // 4. Leg (16x16) - Shorts, Long Socks & Cleats!
    const leg = this.createCanvas(16, 16);
    const l = leg.getContext('2d');
    l.fillStyle = shortCol;
    l.fillRect(0, 0, 16, 7);
    l.fillStyle = '#d49a6a';
    l.fillRect(0, 7, 16, 2);
    l.fillStyle = sleeveCol; // Socks
    l.fillRect(0, 9, 16, 3);
    l.fillStyle = bootCol; // Football Cleats!
    l.fillRect(1, 12, 14, 4);

    return {
      head: this.makeThreeTexture(head),
      torso: this.makeThreeTexture(torso),
      arm: this.makeThreeTexture(arm),
      leg: this.makeThreeTexture(leg)
    };
  }

  // Render a 48x48 2D character avatar icon for menus
  buildHeroIcon(heroId) {
    const icon = this.createCanvas(48, 48);
    const ctx = icon.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    const hero = HEROES[heroId];
    // Background circle/box
    ctx.fillStyle = hero.color;
    ctx.fillRect(0, 0, 48, 48);

    // Border
    ctx.lineWidth = 4;
    ctx.strokeStyle = hero.accentColor;
    ctx.strokeRect(2, 2, 44, 44);

    // Draw Head preview in center
    const textures = this.textures[heroId];
    if (textures && textures.head.image) {
      ctx.drawImage(textures.head.image, 8, 8, 32, 32);
    }

    return icon.toDataURL();
  }
}
