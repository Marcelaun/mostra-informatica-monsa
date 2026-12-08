/* ==========================================================
   MUNDO FASHION DA BARBIE - MOTOR PRINCIPAL DO JOGO
   Desenvolvido especialmente para Kemilly & Sofia 💖
   ========================================================== */

// --- ESTADO GLOBAL DO JOGO ---
const gameState = {
  currentModel: 'kemilly', // 'kemilly', 'sofia', 'barbie_classic'
  currentPose: 'fashion',  // 'fashion', 'wave', 'peace'
  activeTab: 'hair',
  currentBackdrop: 'bg-dreamhouse',
  
  // Customizações atuais
  doll: {
    hairStyle: 'wavy_long',
    hairColor: '#ffe066', // Loiro inicial
    makeupEyeshadow: '#ff80bf',
    makeupLipstick: '#ff1493',
    makeupBlush: '#ff66a3',
    makeupEyeColor: '#4a2c00', // Castanho para Kemilly inicial
    
    // Roupas
    outfitType: 'dress', // 'dress' ou 'combo' (top + bottom)
    dress: 'princess_glam',
    top: null,
    bottom: null,
    shoes: 'stiletto_pink',
    
    // Acessórios
    headwear: 'crown_gold',
    jewelry: 'heart_pearls',
    handheld: 'quilted_bag',
    
    // Pet companheiro
    pet: 'poodle'
  },
  
  // Fotos e figurinhas
  photoFilter: 'none',
  placedStickers: [],
  musicPlaying: false
};

// Paletas de cores para seleção
const colorPalettes = {
  hair: [
    { name: 'Loiro Dourado', color: '#ffe066' },
    { name: 'Loiro Platinado', color: '#fff9d6' },
    { name: 'Rosa Chiclete', color: '#ff3399' },
    { name: 'Rosa Pastel', color: '#ffb3d9' },
    { name: 'Castanho Chocolate', color: '#593315' },
    { name: 'Preto Ébano', color: '#232023' },
    { name: 'Lilás Mágico', color: '#ba68c8' },
    { name: 'Ruivo Vibrante', color: '#e65100' },
    { name: 'Azul Sonho', color: '#38bdf8' }
  ],
  makeup: [
    { name: 'Rosa Barbie', color: '#ff1493' },
    { name: 'Vermelho Paixão', color: '#e50914' },
    { name: 'Nude Brilhante', color: '#e09873' },
    { name: 'Coral Radiante', color: '#ff6b6b' },
    { name: 'Roxo Estiloso', color: '#8e24aa' },
    { name: 'Glitter Dourado', color: '#ffd700' }
  ]
};

// Modelos especiais
const modelPresets = {
  kemilly: {
    name: 'Kemilly 🌸',
    skinColor: '#fcd3b6',
    skinShadow: '#f0ad88',
    eyeColor: '#4e2a09',
    hairStyle: 'curls_princess',
    hairColor: '#593315',
    makeupLipstick: '#ff3385'
  },
  sofia: {
    name: 'Sofia 💖',
    skinColor: '#ffdfd3',
    skinShadow: '#f8bba7',
    eyeColor: '#1e88e5',
    hairStyle: 'wavy_long',
    hairColor: '#ffe066',
    makeupLipstick: '#ff1493'
  },
  barbie_classic: {
    name: 'Barbie Clássica ✨',
    skinColor: '#fedbbb',
    skinShadow: '#f4b890',
    eyeColor: '#0284c7',
    hairStyle: 'ponytail_high',
    hairColor: '#fff9d6',
    makeupLipstick: '#ff007f'
  }
};

// Catálogo completo de itens do guarda-roupa
const wardrobeCatalog = {
  hair: [
    { id: 'wavy_long', name: 'Ondulado Glamour', icon: '💇' },
    { id: 'curls_princess', name: 'Cachos de Princesa', icon: '✨' },
    { id: 'ponytail_high', name: 'Rabo de Cavalo Alto', icon: '🎀' },
    { id: 'bun_chic', name: 'Coque de Gala', icon: '👑' },
    { id: 'straight_bangs', name: 'Liso com Franja', icon: '⭐' },
    { id: 'braids_side', name: 'Tranças Fashion', icon: '🌸' }
  ],
  makeup: [
    { id: 'lips_pink', type: 'lip', name: 'Batom Barbie Pink', color: '#ff1493' },
    { id: 'lips_red', type: 'lip', name: 'Batom Vermelho Gala', color: '#e60026' },
    { id: 'lips_nude', type: 'lip', name: 'Gloss Nude Brilhante', color: '#e29774' },
    { id: 'lips_purple', type: 'lip', name: 'Batom Lilás Pop', color: '#b537f2' },
    { id: 'shadow_pink', type: 'shadow', name: 'Sombra Rosa Glitter', color: '#ff80bf' },
    { id: 'shadow_gold', type: 'shadow', name: 'Sombra Dourada Glow', color: '#ffd700' },
    { id: 'shadow_blue', type: 'shadow', name: 'Sombra Céu Estrelado', color: '#00e5ff' },
    { id: 'shadow_purple', type: 'shadow', name: 'Sombra Violeta Chic', color: '#9c27b0' }
  ],
  dresses: [
    { id: 'princess_glam', name: 'Vestido Baile Encantado', color: '#ff3399', icon: '👗' },
    { id: 'mermaid_sparkle', name: 'Vestido Sereia Glow', color: '#00e5ff', icon: '🧜‍♀️' },
    { id: 'barbiecore_mini', name: 'Vestido Curto Barbiecore', color: '#ff007f', icon: '💖' },
    { id: 'galaxy_violet', name: 'Vestido Noite Mágica', color: '#7b1fa2', icon: '✨' },
    { id: 'sunshine_floral', name: 'Vestido Sol de Malibu', color: '#ffd700', icon: '🌼' }
  ],
  tops: [
    { id: 'top_glitter_crop', name: 'Cropped Glitter Prata', color: '#e0e7ff', icon: '👚' },
    { id: 'top_pink_biker', name: 'Jaqueta Biker Rosa', color: '#ff1493', icon: '🧥' },
    { id: 'top_ruffle_chiffon', name: 'Blusa Babados Romântica', color: '#ffb3d9', icon: '🌸' },
    { id: 'top_hoodie_star', name: 'Moletom Street Chic', color: '#9333ea', icon: '⭐' }
  ],
  bottoms: [
    { id: 'skirt_pleated_pink', name: 'Minisaia Tenista Pink', color: '#ff1493', icon: '🩳' },
    { id: 'pants_flare_glam', name: 'Calça Flare com Strass', color: '#4338ca', icon: '👖' },
    { id: 'shorts_denim_sparkle', name: 'Shorts Jeans Brilhoso', color: '#38bdf8', icon: '🩳' },
    { id: 'skirt_tulle_fairy', name: 'Saia Longa de Tule Fada', color: '#f472b6', icon: '🧚‍♀️' }
  ],
  shoes: [
    { id: 'stiletto_pink', name: 'Salto Clássico Rosa', color: '#ff007f', icon: '👠' },
    { id: 'sandals_gold', name: 'Sandália Gladiadora Ouro', color: '#ffd700', icon: '👡' },
    { id: 'sneakers_platform', name: 'Tênis Plataforma Chic', color: '#ffffff', icon: '👟' },
    { id: 'boots_patent_purple', name: 'Botas Verniz Fashion', color: '#9333ea', icon: '👢' }
  ],
  accessories: [
    { id: 'crown_gold', type: 'head', name: 'Coroa de Diamantes', icon: '👑' },
    { id: 'sunglasses_heart', type: 'head', name: 'Óculos Coração Pink', icon: '🕶️' },
    { id: 'ribbon_bow', type: 'head', name: 'Laço Gigante Barbie', icon: '🎀' },
    { id: 'heart_pearls', type: 'jewelry', name: 'Gargantilha de Pérolas', icon: '📿' },
    { id: 'gold_choker', type: 'jewelry', name: 'Colar de Ouro Estrela', icon: '⭐' },
    { id: 'quilted_bag', type: 'handheld', name: 'Bolsa de Mão Luxo', icon: '👜' },
    { id: 'glitter_clutch', type: 'handheld', name: 'Clutch Glitter Prata', icon: '👛' }
  ],
  pets: [
    { id: 'poodle', name: 'Poodle Fofa Rosa', icon: '🐩' },
    { id: 'kitten', name: 'Gatinha Branca Luxo', icon: '🐱' },
    { id: 'unicorn', name: 'Unicórnio Bebê Mágico', icon: '🦄' },
    { id: 'bunny', name: 'Coelhinha Algodão Doce', icon: '🐰' },
    { id: 'none', name: 'Sem Pet', icon: '❌' }
  ],
  backdrops: [
    { id: 'bg-dreamhouse', name: 'Casa dos Sonhos', icon: '🏠', color: '#ffd1e8' },
    { id: 'bg-runway', name: 'Semana de Moda VIP', icon: '👠', color: '#4a0044' },
    { id: 'bg-malibu', name: 'Praia de Malibu', icon: '🏖️', color: '#ffdda1' },
    { id: 'bg-castle', name: 'Castelo Encantado', icon: '🏰', color: '#d4b5ff' },
    { id: 'bg-disco', name: 'Festa Neon Glow', icon: '🪩', color: '#6200ea' }
  ]
};

// ==========================================================
// SISTEMA DE ÁUDIO & EFEITOS SONOROS (WEB AUDIO API)
// ==========================================================
class SoundFX {
  constructor() {
    this.ctx = null;
    this.bgOscs = [];
    this.isPlayingBg = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Som fofo de sparkle/brilho
  playSparkle() {
    this.init();
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51]; // C5, E5, G5, C6, E6
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.05);
      gain.gain.setValueAtTime(0.12, now + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.35);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.35);
    });
  }

  // Som de clique de câmera fotográfica
  playCameraClick() {
    this.init();
    const now = this.ctx.currentTime;
    // Clique inicial
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.08);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.08);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);

    // Flash / Recarga mecânica fofa
    setTimeout(() => {
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1200, this.ctx.currentTime);
      gain2.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain2.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      osc2.start();
      osc2.stop(this.ctx.currentTime + 0.25);
    }, 90);
  }

  // Fanfarra alegre ao salvar ou gerar look
  playFanfare() {
    this.init();
    const notes = [
      { f: 523.25, d: 0.15 }, // C5
      { f: 659.25, d: 0.15 }, // E5
      { f: 783.99, d: 0.15 }, // G5
      { f: 1046.50, d: 0.4 }  // C6
    ];
    let time = this.ctx.currentTime;
    notes.forEach((n) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, time);
      gain.gain.setValueAtTime(0.18, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + n.d);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(time);
      osc.stop(time + n.d);
      time += n.d * 0.85;
    });
  }

  // Música Pop Fashion da Barbie em loop
  toggleBGM(onStateChange) {
    this.init();
    if (this.isPlayingBg) {
      this.stopBGM();
      if (onStateChange) onStateChange(false);
      return;
    }

    this.isPlayingBg = true;
    if (onStateChange) onStateChange(true);

    const melody = [
      523.25, 659.25, 783.99, 880.00, 783.99, 659.25, 523.25, 587.33,
      659.25, 783.99, 1046.50, 880.00, 783.99, 659.25, 587.33, 523.25
    ];
    let step = 0;

    this.bgTimer = setInterval(() => {
      if (!this.isPlayingBg) return;
      const freq = melody[step % melody.length];
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);

      step++;
    }, 240);
  }

  stopBGM() {
    this.isPlayingBg = false;
    if (this.bgTimer) clearInterval(this.bgTimer);
  }
}

const sounds = new SoundFX();

// ==========================================================
// RENDERIZADOR SVG DA BONECA BARBIE
// ==========================================================
class DollRenderer {
  constructor() {
    this.layers = {
      hairBack: document.getElementById('layer-hair-back'),
      body: document.getElementById('layer-body'),
      face: document.getElementById('layer-face'),
      shoes: document.getElementById('layer-shoes'),
      bottom: document.getElementById('layer-bottom'),
      top: document.getElementById('layer-top'),
      jewelry: document.getElementById('layer-jewelry'),
      hairFront: document.getElementById('layer-hair-front'),
      headwear: document.getElementById('layer-headwear'),
      handheld: document.getElementById('layer-handheld')
    };
    this.petContainer = document.getElementById('pet-companion');
    this.glitterContainer = document.getElementById('glitter-container');
    this.stageBackdrop = document.getElementById('stage-backdrop');
    this.dollWrapper = document.getElementById('doll-wrapper');
  }

  // Renderiza toda a boneca com os detalhes atuais
  renderAll() {
    const model = modelPresets[gameState.currentModel];
    const doll = gameState.doll;

    // 1. Cabelo de fundo
    this.renderHairBack(doll.hairStyle, doll.hairColor);

    // 2. Corpo e Pele
    this.renderBody(model.skinColor, model.skinShadow, gameState.currentPose);

    // 3. Rosto e Maquiagem
    this.renderFace(model.eyeColor, doll.makeupEyeshadow, doll.makeupLipstick, doll.makeupBlush);

    // 4. Sapatos
    this.renderShoes(doll.shoes);

    // 5 & 6. Roupas (Vestido completo OU Top + Saia/Calça)
    this.renderOutfit(doll);

    // 7. Joias / Colares
    this.renderJewelry(doll.jewelry);

    // 8. Cabelo frontal e franja
    this.renderHairFront(doll.hairStyle, doll.hairColor);

    // 9. Acessórios de cabeça (Coroa, Tiara, Óculos)
    this.renderHeadwear(doll.headwear);

    // 10. Acessórios de mão (Bolsa)
    this.renderHandheld(doll.handheld);

    // 11. Pet companheiro
    this.renderPet(doll.pet);

    // 12. Atualiza pose no wrapper
    this.dollWrapper.className = `doll-wrapper pose-${gameState.currentPose}`;

    // 13. Cenário
    this.stageBackdrop.className = `stage-backdrop ${gameState.currentBackdrop}`;
  }

  // Desenha o corpo da Barbie
  renderBody(skinColor, skinShadow, pose) {
    let armLeft = '';
    let armRight = '';

    if (pose === 'wave') {
      // Braço direito acenando alegremente
      armRight = `
        <!-- Braço direito levantado acenando -->
        <path d="M 235 220 Q 285 190 290 130 Q 280 120 270 125 Q 260 170 220 235 Z" fill="${skinColor}" stroke="${skinShadow}" stroke-width="1.5" />
        <!-- Mãozinha com pulseira de ouro -->
        <circle cx="292" cy="120" r="14" fill="${skinColor}" />
        <circle cx="282" cy="138" r="4" fill="#ffd700" />
      `;
      // Braço esquerdo na cintura
      armLeft = `
        <path d="M 165 220 Q 120 255 130 310 Q 140 310 148 290 Q 155 255 180 235 Z" fill="${skinColor}" stroke="${skinShadow}" stroke-width="1.5" />
      `;
    } else if (pose === 'peace') {
      // Braço direito com sinal de paz / coração
      armRight = `
        <path d="M 235 220 Q 280 230 265 160 Q 255 155 245 165 Q 248 215 220 235 Z" fill="${skinColor}" stroke="${skinShadow}" stroke-width="1.5" />
        <!-- Dedinhos paz e amor -->
        <circle cx="260" cy="150" r="12" fill="${skinColor}" />
      `;
      armLeft = `
        <path d="M 165 220 Q 120 255 130 310 Q 140 310 148 290 Q 155 255 180 235 Z" fill="${skinColor}" stroke="${skinShadow}" stroke-width="1.5" />
      `;
    } else {
      // Pose elegante padrão de passarela de moda
      armLeft = `
        <path d="M 165 220 Q 130 260 140 330 Q 150 330 156 300 Q 160 260 180 235 Z" fill="${skinColor}" stroke="${skinShadow}" stroke-width="1.5" />
        <circle cx="140" cy="335" r="9" fill="${skinColor}" />
      `;
      armRight = `
        <path d="M 235 220 Q 270 260 260 330 Q 250 330 244 300 Q 240 260 220 235 Z" fill="${skinColor}" stroke="${skinShadow}" stroke-width="1.5" />
        <circle cx="260" cy="335" r="9" fill="${skinColor}" />
      `;
    }

    this.layers.body.innerHTML = `
      <!-- Pernas esbeltas de passarela -->
      <path d="M 172 380 Q 168 470 170 570 Q 175 620 172 650 L 192 650 Q 196 615 194 565 Q 196 470 196 380 Z" fill="${skinColor}" stroke="${skinShadow}" stroke-width="1" />
      <path d="M 204 380 Q 204 470 206 565 Q 204 615 208 650 L 228 650 Q 225 620 230 570 Q 232 470 228 380 Z" fill="${skinColor}" stroke="${skinShadow}" stroke-width="1" />

      <!-- Tronco e Silhueta elegante da Barbie -->
      <path d="M 170 215 Q 160 270 175 320 Q 168 350 170 395 L 230 395 Q 232 350 225 320 Q 240 270 230 215 Z" fill="${skinColor}" stroke="${skinShadow}" stroke-width="1" />
      
      <!-- Linhas de contorno da clavícula e decote elegante -->
      <path d="M 185 210 Q 200 218 215 210" stroke="${skinShadow}" stroke-width="1.5" fill="none" opacity="0.6"/>

      <!-- Braços -->
      ${armLeft}
      ${armRight}

      <!-- Pescoço gracioso -->
      <path d="M 191 165 L 191 212 Q 200 215 209 212 L 209 165 Z" fill="${skinColor}" stroke="${skinShadow}" stroke-width="1" />

      <!-- Rosto / Cabeça -->
      <ellipse cx="200" cy="140" rx="36" ry="46" fill="${skinColor}" stroke="${skinShadow}" stroke-width="1.2" />

      <!-- Orelhas com brincos fofos -->
      <ellipse cx="163" cy="142" rx="5" ry="9" fill="${skinColor}" />
      <circle cx="164" cy="147" r="3" fill="#ffd700" />
      <ellipse cx="237" cy="142" rx="5" ry="9" fill="${skinColor}" />
      <circle cx="236" cy="147" r="3" fill="#ffd700" />
    `;
  }

  // Rosto, olhos expressivos de boneca, cílios longos e maquiagem
  renderFace(eyeColor, eyeshadow, lipstick, blush) {
    this.layers.face.innerHTML = `
      <!-- Sombra dos Olhos Glamour -->
      <ellipse cx="185" cy="132" rx="13" ry="8" fill="${eyeshadow}" opacity="0.5" />
      <ellipse cx="215" cy="132" rx="13" ry="8" fill="${eyeshadow}" opacity="0.5" />

      <!-- Olhos da Barbie (Olho Esquerdo) -->
      <ellipse cx="185" cy="135" rx="9" ry="7" fill="#ffffff" />
      <circle cx="185" cy="135" r="5.2" fill="${eyeColor}" />
      <circle cx="185" cy="135" r="2.8" fill="#111111" />
      <!-- Brilho no olhar -->
      <circle cx="183" cy="133" r="2" fill="#ffffff" />
      <circle cx="187" cy="137" r="1.1" fill="#ffffff" />
      <!-- Cílios longos e delineador gatinho -->
      <path d="M 174 133 Q 185 125 196 133" stroke="#222" stroke-width="2" fill="none" />
      <path d="M 173 133 L 168 128" stroke="#222" stroke-width="1.8" />
      <path d="M 176 130 L 172 124" stroke="#222" stroke-width="1.5" />

      <!-- Olhos da Barbie (Olho Direito) -->
      <ellipse cx="215" cy="135" rx="9" ry="7" fill="#ffffff" />
      <circle cx="215" cy="135" r="5.2" fill="${eyeColor}" />
      <circle cx="215" cy="135" r="2.8" fill="#111111" />
      <!-- Brilho no olhar -->
      <circle cx="213" cy="133" r="2" fill="#ffffff" />
      <circle cx="217" cy="137" r="1.1" fill="#ffffff" />
      <!-- Cílios -->
      <path d="M 204 133 Q 215 125 226 133" stroke="#222" stroke-width="2" fill="none" />
      <path d="M 227 133 L 232 128" stroke="#222" stroke-width="1.8" />
      <path d="M 224 130 L 228 124" stroke="#222" stroke-width="1.5" />

      <!-- Sobrancelhas bem arqueadas e elegantes -->
      <path d="M 174 122 Q 185 116 195 122" stroke="#5a3825" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M 205 122 Q 215 116 226 122" stroke="#5a3825" stroke-width="2" fill="none" stroke-linecap="round"/>

      <!-- Nariz delicado arrebitado -->
      <path d="M 199 143 Q 200 151 204 151" stroke="#d49272" stroke-width="1.5" fill="none" stroke-linecap="round"/>

      <!-- Blush nas bochechas -->
      <ellipse cx="174" cy="148" rx="10" ry="6" fill="${blush}" opacity="0.45" />
      <ellipse cx="226" cy="148" rx="10" ry="6" fill="${blush}" opacity="0.45" />

      <!-- Lábios / Batom com sorriso radiante -->
      <path d="M 190 162 Q 200 157 210 162 Q 200 173 190 162 Z" fill="${lipstick}" stroke="#c2005a" stroke-width="0.7" />
      <path d="M 193 163 Q 200 165 207 163" stroke="#ffffff" stroke-width="1.2" fill="none" opacity="0.7" />
    `;
  }

  // Cabelo de fundo (atrás dos ombros)
  renderHairBack(style, color) {
    let svg = '';
    const shade = this.adjustColor(color, -25);

    switch (style) {
      case 'wavy_long':
        svg = `
          <!-- Cabelo ondulado longo caindo pelos ombros -->
          <path d="M 160 130 Q 120 200 135 340 Q 150 400 165 460 Q 200 480 235 460 Q 250 400 265 340 Q 280 200 240 130 Z" fill="${color}" stroke="${shade}" stroke-width="2" />
          <path d="M 140 250 Q 120 350 145 440" stroke="${shade}" stroke-width="2.5" fill="none" opacity="0.6" />
          <path d="M 260 250 Q 280 350 255 440" stroke="${shade}" stroke-width="2.5" fill="none" opacity="0.6" />
        `;
        break;
      case 'curls_princess':
        svg = `
          <!-- Cachos volumosos de princesa -->
          <path d="M 150 130 Q 90 220 115 360 Q 140 450 180 470 Q 200 475 220 470 Q 260 450 285 360 Q 310 220 250 130 Z" fill="${color}" stroke="${shade}" stroke-width="2"/>
          <!-- Ondas de cachos -->
          <circle cx="120" cy="360" r="22" fill="${color}" stroke="${shade}" stroke-width="1.5"/>
          <circle cx="140" cy="420" r="24" fill="${color}" stroke="${shade}" stroke-width="1.5"/>
          <circle cx="280" cy="360" r="22" fill="${color}" stroke="${shade}" stroke-width="1.5"/>
          <circle cx="260" cy="420" r="24" fill="${color}" stroke="${shade}" stroke-width="1.5"/>
        `;
        break;
      case 'ponytail_high':
        svg = `
          <!-- Rabo de cavalo alto elegante caindo para o lado -->
          <path d="M 215 105 Q 275 80 280 180 Q 285 280 265 380 Q 250 350 255 260 Q 250 160 205 125 Z" fill="${color}" stroke="${shade}" stroke-width="2" />
        `;
        break;
      case 'bun_chic':
        svg = `
          <!-- Coque alto redondo com tiara -->
          <ellipse cx="200" cy="85" rx="36" ry="32" fill="${color}" stroke="${shade}" stroke-width="2" />
          <path d="M 175 85 Q 200 65 225 85" stroke="${shade}" stroke-width="2" fill="none" />
        `;
        break;
      case 'straight_bangs':
        svg = `
          <!-- Cabelo liso ultra longo chic -->
          <path d="M 160 130 L 140 430 Q 170 450 200 440 Q 230 450 260 430 L 240 130 Z" fill="${color}" stroke="${shade}" stroke-width="2"/>
        `;
        break;
      case 'braids_side':
        svg = `
          <!-- Tranças laterais fashion -->
          <path d="M 155 140 Q 120 250 135 380 Q 145 420 140 460 L 150 460 Q 155 420 145 380 Q 145 250 170 140 Z" fill="${color}" stroke="${shade}" stroke-width="1.5"/>
          <path d="M 245 140 Q 280 250 265 380 Q 255 420 260 460 L 250 460 Q 245 420 255 380 Q 255 250 230 140 Z" fill="${color}" stroke="${shade}" stroke-width="1.5"/>
        `;
        break;
      default:
        svg = '';
    }

    this.layers.hairBack.innerHTML = svg;
  }

  // Cabelo frontal e mechas na frente do rosto
  renderHairFront(style, color) {
    const shade = this.adjustColor(color, -25);
    const highlight = this.adjustColor(color, 25);
    let svg = '';

    switch (style) {
      case 'wavy_long':
        svg = `
          <!-- Franja e mechas laterais onduladas caindo -->
          <path d="M 165 135 Q 160 90 200 90 Q 240 90 235 135 Q 220 110 200 112 Q 180 110 165 135 Z" fill="${color}" stroke="${shade}" stroke-width="1.5" />
          <path d="M 166 125 Q 155 175 160 250 Q 165 220 170 170 Z" fill="${color}" />
          <path d="M 234 125 Q 245 175 240 250 Q 235 220 230 170 Z" fill="${color}" />
          <path d="M 180 98 Q 200 93 220 98" stroke="${highlight}" stroke-width="2.5" fill="none" opacity="0.6"/>
        `;
        break;
      case 'curls_princess':
        svg = `
          <!-- Cachos frontais com volume luxuoso -->
          <path d="M 162 130 Q 160 85 200 85 Q 240 85 238 130 Q 215 105 200 108 Q 185 105 162 130 Z" fill="${color}" stroke="${shade}" stroke-width="1.5" />
          <circle cx="166" cy="160" r="12" fill="${color}" stroke="${shade}" stroke-width="1"/>
          <circle cx="234" cy="160" r="12" fill="${color}" stroke="${shade}" stroke-width="1"/>
        `;
        break;
      case 'ponytail_high':
        svg = `
          <!-- Franjinha desfiada moderna e laço do rabo -->
          <path d="M 165 125 Q 165 95 200 95 Q 235 95 235 125 Q 218 105 200 108 Q 182 105 165 125 Z" fill="${color}" stroke="${shade}" stroke-width="1.5" />
          <circle cx="215" cy="103" r="8" fill="#ff007f" />
        `;
        break;
      case 'bun_chic':
        svg = `
          <!-- Coque frontal e franja sofisticada -->
          <path d="M 165 125 Q 165 95 200 95 Q 235 95 235 125 Q 218 108 200 110 Q 182 108 165 125 Z" fill="${color}" stroke="${shade}" stroke-width="1.5" />
          <!-- Mecha delicada caindo -->
          <path d="M 166 128 Q 160 170 162 195" stroke="${color}" stroke-width="3" fill="none" stroke-linecap="round"/>
        `;
        break;
      case 'straight_bangs':
        svg = `
          <!-- Franja reta clássica estilosa -->
          <path d="M 164 125 Q 162 90 200 90 Q 238 90 236 125 Q 236 120 200 120 Q 164 120 164 125 Z" fill="${color}" stroke="${shade}" stroke-width="1.5" />
          <path d="M 164 125 L 160 230 L 168 230 L 170 130 Z" fill="${color}" />
          <path d="M 236 125 L 240 230 L 232 230 L 230 130 Z" fill="${color}" />
        `;
        break;
      case 'braids_side':
        svg = `
          <path d="M 165 125 Q 165 95 200 95 Q 235 95 235 125 Q 218 105 200 108 Q 182 105 165 125 Z" fill="${color}" stroke="${shade}" stroke-width="1.5" />
          <circle cx="140" cy="460" r="5" fill="#ff1493" />
          <circle cx="260" cy="460" r="5" fill="#ff1493" />
        `;
        break;
      default:
        svg = '';
    }

    this.layers.hairFront.innerHTML = svg;
  }

  // Renderiza roupas (Vestido Inteiro OU Top + Parte de Baixo)
  renderOutfit(doll) {
    if (doll.outfitType === 'dress' && doll.dress) {
      // Limpa top e bottom separados
      this.layers.bottom.innerHTML = '';
      this.layers.top.innerHTML = this.getDressSVG(doll.dress);
    } else {
      // Renderiza Top e Bottom combinados
      this.layers.top.innerHTML = doll.top ? this.getTopSVG(doll.top) : '';
      this.layers.bottom.innerHTML = doll.bottom ? this.getBottomSVG(doll.bottom) : '';
    }
  }

  // Vestidos Maravilhosos de Gala e Passarela
  getDressSVG(dressId) {
    switch (dressId) {
      case 'princess_glam':
        return `
          <!-- Vestido Baile de Princesa com corpete coração e saia rodada com glitter -->
          <!-- Saia Rodada -->
          <path d="M 175 320 Q 80 430 90 590 Q 200 620 310 590 Q 320 430 225 320 Z" fill="url(#sparkleGrad)" stroke="#ff007f" stroke-width="2" />
          <!-- Camada de tule transparente com estrelas -->
          <path d="M 180 340 Q 110 440 120 570 Q 200 595 280 570 Q 290 440 220 340 Z" fill="#ffffff" opacity="0.3" />
          <!-- Corpete Sweetheart decote coração -->
          <path d="M 172 235 Q 185 245 200 238 Q 215 245 228 235 L 225 325 Q 200 330 175 325 Z" fill="#ff007f" stroke="#d80064" stroke-width="1.5" />
          <!-- Cinto de laço com joia rosa -->
          <rect x="173" y="318" width="54" height="8" rx="3" fill="#ffd700" />
          <circle cx="200" cy="322" r="6" fill="#ff007f" stroke="#ffffff" stroke-width="1" />
        `;
      case 'mermaid_sparkle':
        return `
          <!-- Vestido Sereia Glamour Ajustado com Cauda Aberta -->
          <path d="M 173 230 Q 165 280 175 340 Q 170 420 180 510 L 140 600 Q 200 610 260 600 L 220 510 Q 230 420 225 340 Q 235 280 227 230 Z" fill="#00e5ff" stroke="#00b4d8" stroke-width="2" />
          <!-- Escamas de glitter e brilho holográfico -->
          <path d="M 176 250 Q 200 260 224 250" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.8" />
          <path d="M 174 300 Q 200 310 226 300" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.8" />
          <path d="M 178 370 Q 200 380 222 370" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.8" />
          <path d="M 182 450 Q 200 460 218 450" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.8" />
          <path d="M 140 600 Q 200 580 260 600" stroke="#ffffff" stroke-width="3" fill="none" />
        `;
      case 'barbiecore_mini':
        return `
          <!-- Vestido Curto Barbiecore com babados rodados -->
          <path d="M 172 230 Q 185 240 200 235 Q 215 240 228 230 L 226 315 L 174 315 Z" fill="#ff007f" stroke="#c2005a" stroke-width="1.5" />
          <!-- Babado 1 -->
          <path d="M 170 315 Q 150 360 155 385 Q 200 395 245 385 Q 250 360 230 315 Z" fill="#ff3399" stroke="#d80064" stroke-width="1.5" />
          <!-- Babado 2 -->
          <path d="M 152 380 Q 140 420 148 450 Q 200 465 252 450 Q 260 420 248 380 Z" fill="#ff66b2" stroke="#d80064" stroke-width="1.5" />
          <!-- Laço no decote -->
          <circle cx="200" cy="245" r="4" fill="#ffffff" />
        `;
      case 'galaxy_violet':
        return `
          <!-- Vestido Galáxia Violeta Noite Mágica com fenda elegante -->
          <path d="M 172 225 L 228 225 L 225 330 Q 245 420 270 590 L 170 590 Q 168 450 175 330 Z" fill="#6a1b9a" stroke="#4a148c" stroke-width="2" />
          <!-- Brilhos e estrelas cadentes desenhadas -->
          <circle cx="190" cy="400" r="3" fill="#ffffff" />
          <circle cx="230" cy="450" r="4" fill="#ffeb3b" />
          <circle cx="205" cy="520" r="2.5" fill="#ffffff" />
          <!-- Alça única estilosa e moderna -->
          <path d="M 172 225 L 195 208 L 205 210 L 180 230 Z" fill="#4a148c" />
        `;
      case 'sunshine_floral':
        return `
          <!-- Vestido Sol de Malibu Floral e fresco -->
          <path d="M 174 235 L 226 235 L 224 320 Q 260 400 280 500 Q 200 520 120 500 Q 140 400 176 320 Z" fill="#ffd54f" stroke="#f57f17" stroke-width="2" />
          <!-- Estampas de flores fofas da Barbie -->
          <circle cx="180" cy="380" r="6" fill="#ff4081" />
          <circle cx="220" cy="420" r="7" fill="#ff4081" />
          <circle cx="160" cy="460" r="8" fill="#ff4081" />
          <circle cx="240" cy="470" r="6" fill="#ff4081" />
        `;
      default:
        return '';
    }
  }

  // Tops e Blusas
  getTopSVG(topId) {
    switch (topId) {
      case 'top_glitter_crop':
        return `
          <path d="M 172 230 L 228 230 L 224 290 L 176 290 Z" fill="#e0e7ff" stroke="#a5b4fc" stroke-width="1.5" />
          <path d="M 175 235 L 225 285" stroke="#ffffff" stroke-width="2" opacity="0.6" />
          <circle cx="200" cy="260" r="5" fill="#ffd700" />
        `;
      case 'top_pink_biker':
        return `
          <!-- Jaqueta de couro pink biker -->
          <path d="M 165 215 L 235 215 L 230 310 L 170 310 Z" fill="#ff007f" stroke="#b30059" stroke-width="2" />
          <!-- Gola aberta estilosa e zíper prateado -->
          <path d="M 180 215 L 195 260 L 200 310" stroke="#ffffff" stroke-width="2" fill="none" />
          <path d="M 220 215 L 205 260" stroke="#ffffff" stroke-width="1.5" fill="none" />
          <rect x="175" y="302" width="50" height="7" rx="2" fill="#333" />
        `;
      case 'top_ruffle_chiffon':
        return `
          <!-- Blusa romântica de babados rosa suave -->
          <path d="M 170 220 L 230 220 L 225 305 L 175 305 Z" fill="#ffb3d9" stroke="#ff66b2" stroke-width="1.5" />
          <path d="M 165 240 Q 200 255 235 240" stroke="#ffffff" stroke-width="3" fill="none" />
          <path d="M 168 270 Q 200 285 232 270" stroke="#ffffff" stroke-width="3" fill="none" />
        `;
      case 'top_hoodie_star':
        return `
          <!-- Moletom Street Fashion com capuz e estrela -->
          <path d="M 165 215 L 235 215 L 230 320 L 170 320 Z" fill="#9333ea" stroke="#6b21a8" stroke-width="2" />
          <path d="M 190 270 L 200 250 L 210 270 L 185 258 L 215 258 Z" fill="#ffd700" />
        `;
      default:
        return '';
    }
  }

  // Saias e Calças
  getBottomSVG(bottomId) {
    switch (bottomId) {
      case 'skirt_pleated_pink':
        return `
          <!-- Minisaia plissada pink colegial -->
          <path d="M 174 315 L 226 315 L 245 400 L 155 400 Z" fill="#ff1493" stroke="#b30059" stroke-width="1.5" />
          <!-- Pregas da saia -->
          <line x1="175" y1="315" x2="170" y2="400" stroke="#d80064" stroke-width="1.5" />
          <line x1="190" y1="315" x2="190" y2="400" stroke="#d80064" stroke-width="1.5" />
          <line x1="205" y1="315" x2="205" y2="400" stroke="#d80064" stroke-width="1.5" />
          <line x1="220" y1="315" x2="225" y2="400" stroke="#d80064" stroke-width="1.5" />
        `;
      case 'pants_flare_glam':
        return `
          <!-- Calça Flare Glamour cintura alta com boca de sino -->
          <path d="M 172 315 L 228 315 L 226 390 L 245 590 L 208 590 L 204 430 L 196 430 L 192 590 L 155 590 L 174 390 Z" fill="#312e81" stroke="#1e1b4b" stroke-width="2" />
          <!-- Cinto de fivela de coração dourada -->
          <rect x="174" y="316" width="52" height="7" rx="2" fill="#ffd700" />
          <circle cx="200" cy="319" r="5" fill="#ff007f" />
        `;
      case 'shorts_denim_sparkle':
        return `
          <!-- Shorts jeans estilizado com strass -->
          <path d="M 174 315 L 226 315 L 230 380 L 204 380 L 200 370 L 196 380 L 170 380 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="1.5" />
          <line x1="172" y1="375" x2="228" y2="375" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="2,2" />
        `;
      case 'skirt_tulle_fairy':
        return `
          <!-- Saia longa de tule das fadas com estrelas -->
          <path d="M 174 315 L 226 315 Q 260 450 280 580 Q 200 600 120 580 Q 140 450 174 315 Z" fill="#f472b6" opacity="0.85" stroke="#db2777" stroke-width="1.5" />
          <circle cx="160" cy="450" r="4" fill="#ffffff" />
          <circle cx="230" cy="500" r="5" fill="#fff59d" />
        `;
      default:
        return '';
    }
  }

  // Sapatos e Sandálias
  renderShoes(shoesId) {
    let svg = '';
    switch (shoesId) {
      case 'stiletto_pink':
        svg = `
          <!-- Salto Alto Agulha Rosa Pink Clássico da Barbie -->
          <path d="M 170 645 L 193 645 L 195 665 L 175 665 L 168 655 Z" fill="#ff007f" stroke="#b30059" stroke-width="1"/>
          <line x1="172" y1="655" x2="170" y2="675" stroke="#ff007f" stroke-width="2.5" />
          
          <path d="M 207 645 L 230 645 L 232 665 L 212 665 L 205 655 Z" fill="#ff007f" stroke="#b30059" stroke-width="1"/>
          <line x1="209" y1="655" x2="207" y2="675" stroke="#ff007f" stroke-width="2.5" />
        `;
        break;
      case 'sandals_gold':
        svg = `
          <!-- Sandálias Gladiadoras Douradas com tiras reluzentes -->
          <path d="M 170 645 L 193 645 L 195 660 L 170 660 Z" fill="#ffd700" stroke="#b45309" stroke-width="1"/>
          <line x1="171" y1="620" x2="192" y2="635" stroke="#ffd700" stroke-width="2"/>
          <line x1="171" y1="635" x2="192" y2="620" stroke="#ffd700" stroke-width="2"/>
          
          <path d="M 207 645 L 230 645 L 232 660 L 207 660 Z" fill="#ffd700" stroke="#b45309" stroke-width="1"/>
          <line x1="208" y1="620" x2="229" y2="635" stroke="#ffd700" stroke-width="2"/>
          <line x1="208" y1="635" x2="229" y2="620" stroke="#ffd700" stroke-width="2"/>
        `;
        break;
      case 'sneakers_platform':
        svg = `
          <!-- Tênis Plataforma Brancos com cadarço pink -->
          <rect x="168" y="640" width="26" height="24" rx="6" fill="#ffffff" stroke="#ff66b2" stroke-width="1.5" />
          <rect x="167" y="658" width="28" height="8" rx="2" fill="#ff99cc" />
          <line x1="174" y1="646" x2="188" y2="646" stroke="#ff007f" stroke-width="2" />

          <rect x="206" y="640" width="26" height="24" rx="6" fill="#ffffff" stroke="#ff66b2" stroke-width="1.5" />
          <rect x="205" y="658" width="28" height="8" rx="2" fill="#ff99cc" />
          <line x1="212" y1="646" x2="226" y2="646" stroke="#ff007f" stroke-width="2" />
        `;
        break;
      case 'boots_patent_purple':
        svg = `
          <!-- Botas Cano Alto de Verniz Roxo VIP -->
          <path d="M 168 540 L 195 540 L 195 665 L 170 665 Z" fill="#7e22ce" stroke="#581c87" stroke-width="1.5" />
          <path d="M 172 550 L 172 650" stroke="#ffffff" stroke-width="1.5" opacity="0.6" />
          
          <path d="M 205 540 L 232 540 L 232 665 L 207 665 Z" fill="#7e22ce" stroke="#581c87" stroke-width="1.5" />
          <path d="M 209 550 L 209 650" stroke="#ffffff" stroke-width="1.5" opacity="0.6" />
        `;
        break;
      default:
        svg = '';
    }
    this.layers.shoes.innerHTML = svg;
  }

  // Acessórios de cabeça (Coroa, Tiara, Óculos de Sol)
  renderHeadwear(headId) {
    let svg = '';
    switch (headId) {
      case 'crown_gold':
        svg = `
          <!-- Coroa de Princesa Diamante em Ouro -->
          <path d="M 175 102 L 180 82 L 190 95 L 200 75 L 210 95 L 220 82 L 225 102 Z" fill="url(#goldGrad)" stroke="#b45309" stroke-width="1.5" />
          <circle cx="200" cy="80" r="3.5" fill="#ff007f" />
          <circle cx="180" cy="87" r="2.5" fill="#00e5ff" />
          <circle cx="220" cy="87" r="2.5" fill="#00e5ff" />
        `;
        break;
      case 'sunglasses_heart':
        svg = `
          <!-- Óculos Coração Pink Fashion da Barbie -->
          <path d="M 174 135 C 168 126 182 122 186 130 C 190 122 204 126 198 135 C 194 142 186 148 186 148 C 186 148 178 142 174 135 Z" fill="#ff007f" opacity="0.88" stroke="#ffffff" stroke-width="1.5" />
          <path d="M 202 135 C 196 126 210 122 214 130 C 218 122 232 126 226 135 C 222 142 214 148 214 148 C 214 148 206 142 202 135 Z" fill="#ff007f" opacity="0.88" stroke="#ffffff" stroke-width="1.5" />
          <line x1="198" y1="130" x2="202" y2="130" stroke="#ffffff" stroke-width="2" />
        `;
        break;
      case 'ribbon_bow':
        svg = `
          <!-- Laço Gigante Barbiecore na cabeça -->
          <circle cx="200" cy="95" r="7" fill="#ff007f" />
          <path d="M 200 95 Q 165 75 168 100 Q 185 105 200 95 Z" fill="#ff3399" stroke="#b30059" stroke-width="1.5" />
          <path d="M 200 95 Q 235 75 232 100 Q 215 105 200 95 Z" fill="#ff3399" stroke="#b30059" stroke-width="1.5" />
        `;
        break;
      default:
        svg = '';
    }
    this.layers.headwear.innerHTML = svg;
  }

  // Joias (Colares, Pérolas, Gargantilhas)
  renderJewelry(jewelId) {
    let svg = '';
    switch (jewelId) {
      case 'heart_pearls':
        svg = `
          <!-- Gargantilha de Pérolas com Coração de Diamante -->
          <path d="M 188 205 Q 200 215 212 205" stroke="#ffffff" stroke-width="4" stroke-dasharray="4,4" fill="none" />
          <!-- Pingente Coração -->
          <path d="M 197 214 C 194 210 200 208 200 212 C 200 208 206 210 203 214 L 200 219 Z" fill="#ff007f" stroke="#ffffff" stroke-width="0.8" />
        `;
        break;
      case 'gold_choker':
        svg = `
          <!-- Colar de Ouro com Estrela da Barbie -->
          <path d="M 186 205 Q 200 218 214 205" stroke="#ffd700" stroke-width="2.5" fill="none" />
          <polygon points="200,212 202,217 207,217 203,220 205,225 200,222 195,225 197,220 193,217 198,217" fill="#ffd700" />
        `;
        break;
      default:
        svg = '';
    }
    this.layers.jewelry.innerHTML = svg;
  }

  // Bolsas de mão e acessórios
  renderHandheld(bagId) {
    let svg = '';
    switch (bagId) {
      case 'quilted_bag':
        svg = `
          <!-- Bolsa de Mão Acolchoada Barbie com alça de corrente dourada -->
          <path d="M 255 330 Q 252 355 250 365" stroke="#ffd700" stroke-width="2" fill="none" />
          <rect x="238" y="360" width="36" height="28" rx="5" fill="#ff007f" stroke="#d80064" stroke-width="1.5" />
          <!-- Fecho de ouro -->
          <circle cx="256" cy="374" r="3.5" fill="#ffd700" />
        `;
        break;
      case 'glitter_clutch':
        svg = `
          <!-- Clutch de festa prateada -->
          <rect x="130" y="325" width="28" height="18" rx="3" fill="#e0e7ff" stroke="#a5b4fc" stroke-width="1.5" transform="rotate(15 130 325)" />
          <circle cx="144" cy="334" r="3" fill="#ffd700" />
        `;
        break;
      default:
        svg = '';
    }
    this.layers.handheld.innerHTML = svg;
  }

  // Pets companheiros fofos
  renderPet(petId) {
    let svg = '';
    switch (petId) {
      case 'poodle':
        svg = `
          <svg viewBox="0 0 100 100">
            <!-- Poodle Rosa com laço no topete -->
            <!-- Corpo e pompons de pelo -->
            <ellipse cx="50" cy="65" rx="22" ry="18" fill="#ffe0f0" stroke="#ff99cc" stroke-width="2" />
            <circle cx="28" cy="78" r="8" fill="#ffe0f0" stroke="#ff99cc" stroke-width="1.5" />
            <circle cx="72" cy="78" r="8" fill="#ffe0f0" stroke="#ff99cc" stroke-width="1.5" />
            
            <!-- Cabeça com topete fofo -->
            <circle cx="50" cy="40" r="16" fill="#ffe0f0" stroke="#ff99cc" stroke-width="2" />
            <ellipse cx="50" cy="24" rx="14" ry="12" fill="#ffb3d9" stroke="#ff66b2" stroke-width="1.5" />
            
            <!-- Orelhas caídas com pompom -->
            <ellipse cx="32" cy="44" rx="8" ry="14" fill="#ffb3d9" stroke="#ff66b2" stroke-width="1.5" />
            <ellipse cx="68" cy="44" rx="8" ry="14" fill="#ffb3d9" stroke="#ff66b2" stroke-width="1.5" />
            
            <!-- Olhinhos brilhantes e focinho -->
            <circle cx="44" cy="38" r="3" fill="#333" />
            <circle cx="56" cy="38" r="3" fill="#333" />
            <circle cx="43" cy="37" r="1" fill="#fff" />
            <circle cx="55" cy="37" r="1" fill="#fff" />
            <ellipse cx="50" cy="45" rx="3.5" ry="2.5" fill="#ff007f" />
            
            <!-- Laço pink no topete -->
            <circle cx="50" cy="22" r="3" fill="#ff007f" />
            <polygon points="46,22 41,18 41,26" fill="#ff007f" />
            <polygon points="54,22 59,18 59,26" fill="#ff007f" />
            <!-- Rabinho pompom -->
            <circle cx="75" cy="55" r="9" fill="#ffb3d9" stroke="#ff66b2" stroke-width="1.5" />
          </svg>
        `;
        break;
      case 'kitten':
        svg = `
          <svg viewBox="0 0 100 100">
            <!-- Gatinho Branco Real com coleira de strass -->
            <ellipse cx="50" cy="65" rx="20" ry="16" fill="#ffffff" stroke="#e0e0e0" stroke-width="2" />
            <circle cx="50" cy="40" r="16" fill="#ffffff" stroke="#e0e0e0" stroke-width="2" />
            <!-- Orelhinhas pontudas -->
            <polygon points="36,32 32,18 44,26" fill="#ffb3d9" stroke="#ff66b2" stroke-width="1.5" />
            <polygon points="64,32 68,18 56,26" fill="#ffb3d9" stroke="#ff66b2" stroke-width="1.5" />
            <!-- Olhos azuis brilhantes -->
            <ellipse cx="43" cy="38" rx="3.5" ry="4.5" fill="#00e5ff" />
            <ellipse cx="57" cy="38" rx="3.5" ry="4.5" fill="#00e5ff" />
            <circle cx="43" cy="37" r="1.5" fill="#fff" />
            <circle cx="57" cy="37" r="1.5" fill="#fff" />
            <!-- Focinho e bigodinhos -->
            <polygon points="48,44 52,44 50,47" fill="#ff66b2" />
            <line x1="36" y1="45" x2="26" y2="43" stroke="#888" stroke-width="1" />
            <line x1="36" y1="47" x2="26" y2="49" stroke="#888" stroke-width="1" />
            <line x1="64" y1="45" x2="74" y2="43" stroke="#888" stroke-width="1" />
            <line x1="64" y1="47" x2="74" y2="49" stroke="#888" stroke-width="1" />
            <!-- Coleira pink com sininho de ouro -->
            <rect x="42" y="52" width="16" height="4" rx="2" fill="#ff007f" />
            <circle cx="50" cy="56" r="3" fill="#ffd700" />
          </svg>
        `;
        break;
      case 'unicorn':
        svg = `
          <svg viewBox="0 0 100 100">
            <!-- Bebê Unicórnio Mágico com chifre dourado -->
            <ellipse cx="50" cy="65" rx="20" ry="16" fill="#ffffff" stroke="#e9d5ff" stroke-width="2" />
            <circle cx="50" cy="42" r="16" fill="#ffffff" stroke="#e9d5ff" stroke-width="2" />
            <!-- Chifre dourado com espiral -->
            <polygon points="50,12 46,28 54,28" fill="#ffd700" stroke="#b45309" stroke-width="1" />
            <!-- Crina arco-íris pastel -->
            <path d="M 38 28 Q 28 35 32 50" stroke="#ff80bf" stroke-width="4" fill="none" stroke-linecap="round"/>
            <path d="M 42 26 Q 34 40 36 55" stroke="#ba68c8" stroke-width="3" fill="none" stroke-linecap="round"/>
            <path d="M 44 24 Q 38 45 40 60" stroke="#38bdf8" stroke-width="3" fill="none" stroke-linecap="round"/>
            <!-- Olho com cílios fofos dormindo feliz -->
            <path d="M 46 42 Q 52 47 58 42" stroke="#4a148c" stroke-width="2" fill="none" />
            <circle cx="56" cy="46" r="3" fill="#ffb3d9" opacity="0.6" />
          </svg>
        `;
        break;
      case 'bunny':
        svg = `
          <svg viewBox="0 0 100 100">
            <!-- Coelhinha Fofinha de Algodão -->
            <ellipse cx="50" cy="68" rx="18" ry="16" fill="#fff" stroke="#ffccd5" stroke-width="2" />
            <circle cx="50" cy="44" r="15" fill="#fff" stroke="#ffccd5" stroke-width="2" />
            <!-- Orelhas compridas em pé -->
            <ellipse cx="42" cy="20" rx="6" ry="18" fill="#ffe6ea" stroke="#ff99aa" stroke-width="1.5" />
            <ellipse cx="58" cy="20" rx="6" ry="18" fill="#ffe6ea" stroke="#ff99aa" stroke-width="1.5" />
            <!-- Olhinhos -->
            <circle cx="45" cy="42" r="3" fill="#59203a" />
            <circle cx="55" cy="42" r="3" fill="#59203a" />
            <circle cx="44" cy="41" r="1" fill="#fff" />
            <circle cx="54" cy="41" r="1" fill="#fff" />
            <circle cx="50" cy="48" r="2" fill="#ff4d88" />
          </svg>
        `;
        break;
      default:
        svg = '';
    }
    this.petContainer.innerHTML = svg;
  }

  // Gera partículas de glitter na tela
  spawnGlitter(x, y) {
    const symbols = ['✨', '💖', '⭐', '🌸', '💎'];
    for (let i = 0; i < 6; i++) {
      const sparkle = document.createElement('span');
      sparkle.className = 'sparkle-dot';
      sparkle.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      const offsetX = (Math.random() - 0.5) * 80;
      const offsetY = (Math.random() - 0.5) * 80;
      sparkle.style.left = `${(x || 200) + offsetX}px`;
      sparkle.style.top = `${(y || 300) + offsetY}px`;
      this.glitterContainer.appendChild(sparkle);

      setTimeout(() => sparkle.remove(), 1200);
    }
  }

  // Utilitário para clarear ou escurecer cores hex
  adjustColor(col, amt) {
    let usePound = false;
    if (col[0] === '#') {
      col = col.slice(1);
      usePound = true;
    }
    const num = parseInt(col, 16);
    let r = (num >> 16) + amt;
    if (r > 255) r = 255; else if (r < 0) r = 0;
    let b = ((num >> 8) & 0x00FF) + amt;
    if (b > 255) b = 255; else if (b < 0) b = 0;
    let g = (num & 0x0000FF) + amt;
    if (g > 255) g = 255; else if (g < 0) g = 0;
    return (usePound ? '#' : '') + (g | (b << 8) | (r << 16)).toString(16).padStart(6, '0');
  }
}

// ==========================================================
// CONTROLADOR DA INTERFACE E EVENTOS (UI CONTROLLER)
// ==========================================================
class UIController {
  constructor(renderer) {
    this.renderer = renderer;
    this.itemsGrid = document.getElementById('items-grid');
    this.paletteBox = document.getElementById('palette-box');
    this.paletteLabel = document.getElementById('palette-label');
    this.colorSwatches = document.getElementById('color-swatches');
    this.runwayModal = document.getElementById('runway-modal');
    this.photoCanvas = document.getElementById('photo-canvas');
    this.cameraFlash = document.getElementById('camera-flash');
    this.polaroidStickers = document.getElementById('polaroid-stickers');
    this.currentDateTag = document.getElementById('current-date-tag');
    
    this.initEvents();
    this.renderTabs();
    this.renderPalette('hair');
    this.renderCatalog(gameState.activeTab);
  }

  initEvents() {
    // 1. Alternar Modelos (Kemilly, Sofia, Barbie)
    document.querySelectorAll('.model-pill').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.model-pill').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        const modelKey = e.target.getAttribute('data-model');
        gameState.currentModel = modelKey;
        const preset = modelPresets[modelKey];
        gameState.doll.hairStyle = preset.hairStyle;
        gameState.doll.hairColor = preset.hairColor;
        gameState.doll.makeupLipstick = preset.makeupLipstick;
        
        sounds.playSparkle();
        this.renderer.renderAll();
        this.renderCatalog(gameState.activeTab);
      });
    });

    // 2. Alternar Poses
    document.querySelectorAll('.pose-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.pose-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        gameState.currentPose = e.target.getAttribute('data-pose');
        sounds.playSparkle();
        this.renderer.renderAll();
      });
    });

    // 3. Alternar Abas do Guarda-Roupa
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetBtn = e.target.closest('.tab-btn');
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        targetBtn.classList.add('active');
        const tab = targetBtn.getAttribute('data-tab');
        gameState.activeTab = tab;

        if (tab === 'hair' || tab === 'makeup') {
          this.paletteBox.style.display = 'flex';
          this.renderPalette(tab);
        } else {
          this.paletteBox.style.display = 'none';
        }

        sounds.playSparkle();
        this.renderCatalog(tab);
      });
    });

    // 4. Botão Música Ligar/Desligar
    const musicBtn = document.getElementById('btn-audio-toggle');
    const musicStateText = document.getElementById('music-state-text');
    musicBtn.addEventListener('click', () => {
      sounds.toggleBGM((isPlaying) => {
        gameState.musicPlaying = isPlaying;
        musicStateText.textContent = isPlaying ? 'Ligada 🎵' : 'Desligada';
        musicBtn.style.borderColor = isPlaying ? '#ff007f' : '#ff99cc';
      });
    });

    // 5. Botão Look Surpresa (Aleatório)
    document.getElementById('btn-random-look').addEventListener('click', () => {
      this.generateRandomLook();
    });

    // 6. Botão Despir Roupas
    document.getElementById('btn-clear-outfit').addEventListener('click', () => {
      gameState.doll.dress = null;
      gameState.doll.top = null;
      gameState.doll.bottom = null;
      sounds.playSparkle();
      this.renderer.renderAll();
      this.renderCatalog(gameState.activeTab);
    });

    // 7. Botão Salvar Look Favorito
    document.getElementById('btn-save-favorite').addEventListener('click', () => {
      localStorage.setItem('barbie_favorite_look', JSON.stringify(gameState.doll));
      sounds.playFanfare();
      this.renderer.spawnGlitter(200, 200);
      alert('✨ Parabéns Kemilly & Sofia! O seu look foi salvo como favorito com muito brilho! 💕');
    });

    // 8. Botão Abrir Desfile / Sessão de Fotos
    document.getElementById('btn-runway-mode').addEventListener('click', () => {
      this.openRunwayModal();
    });

    // 9. Fechar Modal
    document.getElementById('btn-close-modal').addEventListener('click', () => {
      this.runwayModal.style.display = 'none';
    });

    // 10. Filtros da Foto Polaroid
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        gameState.photoFilter = e.target.getAttribute('data-filter');
        sounds.playSparkle();
        this.renderPolaroidCanvas();
      });
    });

    // 11. Adicionar Figurinhas na Polaroid
    document.querySelectorAll('.add-sticker-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const stickerChar = e.target.getAttribute('data-sticker');
        this.addStickerToPolaroid(stickerChar);
      });
    });

    // 12. Botão Tirar Foto (Click com Flash)
    document.getElementById('btn-take-photo').addEventListener('click', () => {
      this.triggerCameraFlash();
    });

    // 13. Botão Baixar Foto PNG
    document.getElementById('btn-download-photo').addEventListener('click', () => {
      this.downloadPolaroidPhoto();
    });
  }

  // Gera um look criativo surpresa
  generateRandomLook() {
    const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];
    
    // Sorteia estilo de cabelo
    gameState.doll.hairStyle = pickRandom(wardrobeCatalog.hair).id;
    gameState.doll.hairColor = pickRandom(colorPalettes.hair).color;
    
    // Decide entre Vestido OU Combo Top+Saia
    if (Math.random() > 0.4) {
      gameState.doll.outfitType = 'dress';
      gameState.doll.dress = pickRandom(wardrobeCatalog.dresses).id;
      gameState.doll.top = null;
      gameState.doll.bottom = null;
    } else {
      gameState.doll.outfitType = 'combo';
      gameState.doll.dress = null;
      gameState.doll.top = pickRandom(wardrobeCatalog.tops).id;
      gameState.doll.bottom = pickRandom(wardrobeCatalog.bottoms).id;
    }

    gameState.doll.shoes = pickRandom(wardrobeCatalog.shoes).id;
    gameState.doll.headwear = Math.random() > 0.3 ? pickRandom(wardrobeCatalog.accessories.filter(a => a.type === 'head')).id : null;
    gameState.doll.jewelry = Math.random() > 0.3 ? pickRandom(wardrobeCatalog.accessories.filter(a => a.type === 'jewelry')).id : null;
    gameState.doll.handheld = Math.random() > 0.4 ? pickRandom(wardrobeCatalog.accessories.filter(a => a.type === 'handheld')).id : null;
    gameState.doll.pet = pickRandom(wardrobeCatalog.pets).id;
    gameState.currentBackdrop = pickRandom(wardrobeCatalog.backdrops).id;

    sounds.playFanfare();
    this.renderer.spawnGlitter(200, 250);
    this.renderer.renderAll();
    this.renderCatalog(gameState.activeTab);
  }

  // Renderiza a paleta de cores para cabelos ou maquiagem
  renderPalette(tab) {
    this.colorSwatches.innerHTML = '';
    const isHair = tab === 'hair';
    this.paletteLabel.textContent = isHair ? 'Cor do Cabelo:' : 'Cor do Batom:';
    const list = isHair ? colorPalettes.hair : colorPalettes.makeup;

    list.forEach(item => {
      const swatch = document.createElement('div');
      swatch.className = 'swatch';
      swatch.style.backgroundColor = item.color;
      swatch.title = item.name;

      if ((isHair && gameState.doll.hairColor === item.color) ||
          (!isHair && gameState.doll.makeupLipstick === item.color)) {
        swatch.classList.add('active');
      }

      swatch.addEventListener('click', () => {
        document.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
        swatch.classList.add('active');
        if (isHair) {
          gameState.doll.hairColor = item.color;
        } else {
          gameState.doll.makeupLipstick = item.color;
        }
        sounds.playSparkle();
        this.renderer.renderAll();
      });

      this.colorSwatches.appendChild(swatch);
    });
  }

  // Renderiza o catálogo de itens da aba ativa
  renderCatalog(tab) {
    this.itemsGrid.innerHTML = '';
    const items = wardrobeCatalog[tab] || [];

    items.forEach(item => {
      const card = document.createElement('div');
      card.className = 'item-card';

      // Verifica se está ativo
      const isSelected = this.isItemEquipped(tab, item.id);
      if (isSelected) card.classList.add('active');

      card.innerHTML = `
        <div class="item-thumb-preview">
          <span style="font-size: 2.2rem;">${item.icon || '✨'}</span>
        </div>
        <div class="item-name">${item.name}</div>
      `;

      card.addEventListener('click', (e) => {
        this.equipItem(tab, item);
        const rect = card.getBoundingClientRect();
        this.renderer.spawnGlitter(rect.left + rect.width / 2, rect.top);
        sounds.playSparkle();
        this.renderCatalog(tab);
      });

      this.itemsGrid.appendChild(card);
    });
  }

  // Verifica se o item está equipado
  isItemEquipped(tab, id) {
    const doll = gameState.doll;
    if (tab === 'hair') return doll.hairStyle === id;
    if (tab === 'dresses') return doll.outfitType === 'dress' && doll.dress === id;
    if (tab === 'tops') return doll.outfitType === 'combo' && doll.top === id;
    if (tab === 'bottoms') return doll.outfitType === 'combo' && doll.bottom === id;
    if (tab === 'shoes') return doll.shoes === id;
    if (tab === 'pets') return doll.pet === id;
    if (tab === 'backdrops') return gameState.currentBackdrop === id;
    if (tab === 'accessories') {
      return doll.headwear === id || doll.jewelry === id || doll.handheld === id;
    }
    if (tab === 'makeup') return doll.makeupEyeshadow === id || doll.makeupLipstick === id;
    return false;
  }

  // Equipa ou desequipa o item clicado
  equipItem(tab, item) {
    const doll = gameState.doll;
    switch (tab) {
      case 'hair':
        doll.hairStyle = item.id;
        break;
      case 'dresses':
        doll.outfitType = 'dress';
        doll.dress = (doll.dress === item.id) ? null : item.id;
        break;
      case 'tops':
        doll.outfitType = 'combo';
        doll.top = (doll.top === item.id) ? null : item.id;
        break;
      case 'bottoms':
        doll.outfitType = 'combo';
        doll.bottom = (doll.bottom === item.id) ? null : item.id;
        break;
      case 'shoes':
        doll.shoes = item.id;
        break;
      case 'pets':
        doll.pet = item.id;
        break;
      case 'backdrops':
        gameState.currentBackdrop = item.id;
        break;
      case 'accessories':
        if (item.type === 'head') doll.headwear = (doll.headwear === item.id) ? null : item.id;
        if (item.type === 'jewelry') doll.jewelry = (doll.jewelry === item.id) ? null : item.id;
        if (item.type === 'handheld') doll.handheld = (doll.handheld === item.id) ? null : item.id;
        break;
      case 'makeup':
        if (item.type === 'shadow') doll.makeupEyeshadow = item.color;
        if (item.type === 'lip') doll.makeupLipstick = item.color;
        break;
    }

    this.renderer.renderAll();
  }

  renderTabs() {
    // Configura data na polaroid
    const now = new Date();
    this.currentDateTag.textContent = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()}`;
  }

  // Abre a sessão de fotos na passarela
  openRunwayModal() {
    this.runwayModal.style.display = 'flex';
    sounds.playFanfare();
    this.polaroidStickers.innerHTML = '';
    gameState.placedStickers = [];
    this.renderPolaroidCanvas();
  }

  // Renderiza a boneca e o cenário completo no Canvas HTML5
  renderPolaroidCanvas() {
    const canvas = this.photoCanvas;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // 1. Limpa canvas
    ctx.clearRect(0, 0, width, height);

    // 2. Fundo com base no backdrop ativo
    const bgGradients = {
      'bg-dreamhouse': ['#ffd1e8', '#ffe6f2', '#fbd2e3'],
      'bg-runway': ['#4a0044', '#200021', '#0d000f'],
      'bg-malibu': ['#6cd8ff', '#ffdda1', '#ff82ab'],
      'bg-castle': ['#f7d5ff', '#d4b5ff', '#ffd6ea'],
      'bg-disco': ['#6200ea', '#290066', '#11002b']
    };

    const colors = bgGradients[gameState.currentBackdrop] || ['#ffe6f2', '#ff99cc'];
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, colors[0]);
    grad.addColorStop(0.5, colors[1]);
    if (colors[2]) grad.addColorStop(1, colors[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // 3. Desenha holofotes decorativos
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(0, height);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // 4. Converte o SVG da boneca para imagem e desenha no Canvas
    const svgElem = document.getElementById('doll-svg');
    const svgData = new XMLSerializer().serializeToString(svgElem);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const URL = window.URL || window.webkitURL || window;
    const blobURL = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      // Desenha a boneca centralizada
      const dollW = 340;
      const dollH = 595;
      const dollX = (width - dollW) / 2;
      const dollY = height - dollH + 20;

      ctx.drawImage(img, dollX, dollY, dollW, dollH);
      URL.revokeObjectURL(blobURL);

      // Desenha o Pet se existir
      if (gameState.doll.pet && gameState.doll.pet !== 'none') {
        const petElem = document.getElementById('pet-companion').querySelector('svg');
        if (petElem) {
          const petData = new XMLSerializer().serializeToString(petElem);
          const petBlob = new Blob([petData], { type: 'image/svg+xml;charset=utf-8' });
          const petURL = URL.createObjectURL(petBlob);
          const petImg = new Image();
          petImg.onload = () => {
            ctx.drawImage(petImg, width - 110, height - 120, 95, 95);
            URL.revokeObjectURL(petURL);
            this.applyPhotoFilters(ctx, width, height);
          };
          petImg.src = petURL;
          return;
        }
      }

      this.applyPhotoFilters(ctx, width, height);
    };
    img.src = blobURL;
  }

  // Aplica filtro de luz na foto
  applyPhotoFilters(ctx, width, height) {
    if (gameState.photoFilter === 'sparkle') {
      ctx.fillStyle = 'rgba(255, 0, 127, 0.15)';
      ctx.fillRect(0, 0, width, height);
      // Brilhos
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 20; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        ctx.beginPath();
        ctx.arc(x, y, Math.random() * 2 + 1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (gameState.photoFilter === 'vintage') {
      ctx.fillStyle = 'rgba(255, 215, 0, 0.16)';
      ctx.fillRect(0, 0, width, height);
    } else if (gameState.photoFilter === 'dream') {
      ctx.fillStyle = 'rgba(186, 104, 200, 0.18)';
      ctx.fillRect(0, 0, width, height);
    }
  }

  // Adiciona figurinha interativa na foto Polaroid
  addStickerToPolaroid(char) {
    sounds.playSparkle();
    const sticker = document.createElement('div');
    sticker.className = 'placed-sticker';
    sticker.textContent = char;
    
    // Posição aleatória na foto
    const x = Math.floor(Math.random() * 320) + 20;
    const y = Math.floor(Math.random() * 440) + 30;
    sticker.style.left = `${x}px`;
    sticker.style.top = `${y}px`;

    this.polaroidStickers.appendChild(sticker);
    gameState.placedStickers.push({ char, x, y });
  }

  // Efeito de flash da câmera e clique
  triggerCameraFlash() {
    sounds.playCameraClick();
    this.cameraFlash.classList.add('flashing');
    setTimeout(() => {
      this.cameraFlash.classList.remove('flashing');
      sounds.playSparkle();
    }, 600);
  }

  // Baixar a foto Polaroid como PNG para guardar no computador
  downloadPolaroidPhoto() {
    sounds.playFanfare();
    
    // Cria um canvas final contendo a borda branca clássica de Polaroid
    const finalCanvas = document.createElement('canvas');
    finalCanvas.width = 540;
    finalCanvas.height = 720;
    const fCtx = finalCanvas.getContext('2d');

    // Fundo branco Polaroid
    fCtx.fillStyle = '#ffffff';
    fCtx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);
    fCtx.strokeStyle = '#f0f0f0';
    fCtx.lineWidth = 2;
    fCtx.strokeRect(0, 0, finalCanvas.width, finalCanvas.height);

    // Desenha o conteúdo da foto centralizado
    fCtx.drawImage(this.photoCanvas, 35, 35, 470, 560);

    // Desenha as figurinhas
    fCtx.font = '32px sans-serif';
    gameState.placedStickers.forEach(st => {
      fCtx.fillText(st.char, st.x + 35, st.y + 60);
    });

    // Legenda e data na parte inferior
    const title = document.getElementById('photo-title-input').value || 'Look Barbie - Kemilly & Sofia 💖';
    fCtx.fillStyle = '#d80064';
    fCtx.font = 'bold 22px Fredoka, sans-serif';
    fCtx.textAlign = 'center';
    fCtx.fillText(title, finalCanvas.width / 2, 640);

    fCtx.fillStyle = '#888888';
    fCtx.font = '14px Quicksand, sans-serif';
    const now = new Date();
    const dateStr = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()} ✨ Kemilly & Sofia Fashion World`;
    fCtx.fillText(dateStr, finalCanvas.width / 2, 675);

    // Download PNG
    const link = document.createElement('a');
    link.download = `Barbie_Look_Kemilly_Sofia_${Date.now()}.png`;
    link.href = finalCanvas.toDataURL('image/png');
    link.click();
  }
}

// ==========================================================
// INICIALIZAÇÃO DO JOGO
// ==========================================================
window.addEventListener('DOMContentLoaded', () => {
  const renderer = new DollRenderer();
  new UIController(renderer);
  renderer.renderAll();
  console.log('✨ Mundo Fashion da Barbie pronto com sucesso para Kemilly & Sofia! 💖');
});
