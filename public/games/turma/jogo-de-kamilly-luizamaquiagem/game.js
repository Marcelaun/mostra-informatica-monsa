/**
 * Kamilly Luiza: Glamour Makeup Studio
 * Core Game Engine, SVG Layering, SPA Interactivity, & Photo Studio
 */

// Model Facial Landmarks & Calibration
const MODEL_CONFIGS = {
  model1: {
    id: 'model1',
    name: 'Kamilly Morena',
    image: 'assets/model1.jpg',
    eyes: {
      left: { cx: 409, cy: 428, r: 24, irisR: 19 },
      right: { cx: 588, cy: 428, r: 24, irisR: 19 },
      leftLash: 'M 370 425 Q 409 408 448 425',
      rightLash: 'M 548 425 Q 588 408 626 425',
    },
    cheeks: {
      left: { cx: 355, cy: 510, rx: 75, ry: 48 },
      right: { cx: 645, cy: 510, rx: 75, ry: 48 }
    },
    brows: {
      left: 'M 345 375 Q 405 355 458 375',
      right: 'M 540 375 Q 595 355 655 375'
    },
    lips: {
      cx: 498, cy: 605,
      upperPath: 'M 425 600 C 455 580 480 582 498 588 C 516 582 541 580 572 600 C 545 605 520 606 498 606 C 476 606 452 605 425 600 Z',
      lowerPath: 'M 425 600 C 455 606 480 607 498 607 C 516 607 541 606 572 600 C 560 635 528 642 498 642 C 468 642 436 635 425 600 Z',
      highlight: { cx: 498, cy: 620, rx: 25, ry: 7 }
    },
    acne: [
      { id: 'p1', x: 440, y: 490, size: 20 },
      { id: 'p2', x: 550, y: 515, size: 22 },
      { id: 'p3', x: 498, y: 350, size: 24 }
    ],
    cucumbers: {
      left: { cx: 409, cy: 428, r: 38 },
      right: { cx: 588, cy: 428, r: 38 }
    }
  },
  model2: {
    id: 'model2',
    name: 'Luiza Loira',
    image: 'assets/model2.jpg',
    eyes: {
      left: { cx: 412, cy: 390, r: 24, irisR: 19 },
      right: { cx: 588, cy: 390, r: 24, irisR: 19 },
      leftLash: 'M 374 387 Q 412 370 450 387',
      rightLash: 'M 550 387 Q 588 370 626 387',
    },
    cheeks: {
      left: { cx: 360, cy: 475, rx: 75, ry: 48 },
      right: { cx: 640, cy: 475, rx: 75, ry: 48 }
    },
    brows: {
      left: 'M 350 340 Q 405 320 458 340',
      right: 'M 540 340 Q 595 320 650 340'
    },
    lips: {
      cx: 498, cy: 568,
      upperPath: 'M 425 565 C 455 545 480 547 498 553 C 516 547 541 545 572 565 C 545 570 520 571 498 571 C 476 571 452 570 425 565 Z',
      lowerPath: 'M 425 565 C 455 571 480 572 498 572 C 516 572 541 571 572 565 C 560 600 528 607 498 607 C 468 607 436 600 425 565 Z',
      highlight: { cx: 498, cy: 585, rx: 25, ry: 7 }
    },
    acne: [
      { id: 'p1', x: 440, y: 455, size: 20 },
      { id: 'p2', x: 550, y: 475, size: 22 },
      { id: 'p3', x: 498, y: 310, size: 24 }
    ],
    cucumbers: {
      left: { cx: 412, cy: 390, r: 38 },
      right: { cx: 588, cy: 390, r: 38 }
    }
  }
};

// Initial state
const state = {
  currentModelId: 'model1',
  activeMainTab: 'makeup',
  activeSubTab: 'lipstick',
  
  // SPA State
  spa: {
    activeTool: 'foam', // 'foam', 'rinse', 'pimple', 'cucumber', 'mask'
    poppedPimples: {},
    cucumbersPlaced: false,
    maskApplied: false,
    faceCleaned: false,
    foamBubbles: []
  },

  // Makeup State
  makeup: {
    skinTone: 'original',
    skinWarmth: 100,
    skinGlow: 0,
    
    // Eyes
    lenses: 'none', // 'sapphire', 'emerald', 'hazel', 'violet', 'crystal_grey', 'anime_sparkle'
    eyeshadowColor: '#ff758c',
    eyeshadowStyle: 'smoky', // 'none', 'soft', 'smoky', 'cutcrease', 'halo', 'neon'
    eyeshadowGlitter: false,
    eyeshadowOpacity: 0.65,
    
    eyelinerStyle: 'wing', // 'none', 'subtle', 'wing', 'cat', 'fox', 'graphic'
    eyelinerColor: '#1a1016',
    
    lashesStyle: 'flutter', // 'none', 'natural', 'flutter', 'volume', 'doll', 'manga'
    
    // Brows
    browsColor: '#4a2e2b',
    browsStyle: 'defined', // 'none', 'soft', 'defined', 'feathered'
    
    // Cheeks
    blushColor: '#ff5c8a',
    blushStyle: 'apples', // 'none', 'apples', 'sculpted', 'sunkissed'
    blushOpacity: 0.45,
    highlighter: true,
    
    // Lips
    lipstickColor: '#d62858',
    lipstickFinish: 'glossy', // 'matte', 'glossy', 'glitter', 'ombre'
    lipstickOpacity: 0.75,
    lipLiner: true,
    
    // Face Art & Gems
    faceArt: 'none', // 'none', 'freckles', 'gems_eyes', 'heart_stamp', 'butterfly', 'stars'
  },

  // Hair & Fashion
  fashion: {
    hairStyle: 'glam_waves', // 'none', 'glam_waves', 'high_bun', 'chic_bob', 'long_bangs', 'afro_puffs'
    hairColor: '#3a2012',
    jewelryEarrings: 'diamond_drops', // 'none', 'diamond_drops', 'gold_hoops', 'pearl_studs', 'star_dangles'
    jewelryNecklace: 'diamond_choker', // 'none', 'diamond_choker', 'pearl_strand', 'gold_chains'
    hairAccessory: 'princess_tiara', // 'none', 'princess_tiara', 'pearl_clips', 'sunglasses', 'floral_crown'
    outfit: 'red_gown', // 'robe', 'red_gown', 'pink_sequins', 'chic_blazer', 'pearl_corset'
    background: 'vanity' // 'vanity', 'redcarpet', 'paris_night', 'clouds', 'salon'
  }
};

// Undo History
let historyStack = [];

function saveHistoryState() {
  if (historyStack.length > 25) historyStack.shift();
  historyStack.push(JSON.parse(JSON.stringify(state)));
}

function undoState() {
  if (historyStack.length > 0) {
    const prevState = historyStack.pop();
    Object.assign(state.makeup, prevState.makeup);
    Object.assign(state.fashion, prevState.fashion);
    renderAll();
    window.sound.playClick();
    showToast('Ação desfeita!');
  }
}

// Master Render Function
function renderAll() {
  renderMakeup();
  renderHair();
  renderAccessories();
  renderSpa();
  updateBackground();
}

// -------------------------------------------------------------
// RENDER MAKEUP (SVG LAYERS)
// -------------------------------------------------------------
function renderMakeup() {
  const model = MODEL_CONFIGS[state.currentModelId];
  const svg = document.getElementById('makeupSvg');
  if (!svg) return;

  const mk = state.makeup;
  let defs = '';
  let content = '';

  // Defs for gradients & filters
  defs += `
    <defs>
      <!-- Soft blur filter for eyeshadow and blush -->
      <filter id="softBlurEyes" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="8" />
      </filter>
      <filter id="blushBlur" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="15" />
      </filter>
      <filter id="lipSoft" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="1.2" />
      </filter>
      <filter id="highlighterGlow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="7" />
      </filter>

      <!-- Lens Radial Gradient -->
      <radialGradient id="irisGradL" cx="45%" cy="45%" r="50%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.7"/>
        <stop offset="25%" stop-color="${getLensColor(mk.lenses)}"/>
        <stop offset="85%" stop-color="${getLensColor(mk.lenses, true)}"/>
        <stop offset="100%" stop-color="#111111"/>
      </radialGradient>
      <radialGradient id="irisGradR" cx="45%" cy="45%" r="50%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.7"/>
        <stop offset="25%" stop-color="${getLensColor(mk.lenses)}"/>
        <stop offset="85%" stop-color="${getLensColor(mk.lenses, true)}"/>
        <stop offset="100%" stop-color="#111111"/>
      </radialGradient>

      <!-- Blush Radial Gradients -->
      <radialGradient id="blushGradLeft" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${mk.blushColor}" stop-opacity="${mk.blushOpacity * 1.2}"/>
        <stop offset="65%" stop-color="${mk.blushColor}" stop-opacity="${mk.blushOpacity * 0.6}"/>
        <stop offset="100%" stop-color="${mk.blushColor}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="blushGradRight" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${mk.blushColor}" stop-opacity="${mk.blushOpacity * 1.2}"/>
        <stop offset="65%" stop-color="${mk.blushColor}" stop-opacity="${mk.blushOpacity * 0.6}"/>
        <stop offset="100%" stop-color="${mk.blushColor}" stop-opacity="0"/>
      </radialGradient>

      <!-- Lip Gloss Specular Gradient -->
      <linearGradient id="lipGlossShine" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.85"/>
        <stop offset="50%" stop-color="#ffffff" stop-opacity="0.2"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </linearGradient>

      <!-- Eyeshadow Gradient -->
      <linearGradient id="eyeshadowGrad" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stop-color="${mk.eyeshadowColor}" stop-opacity="${mk.eyeshadowOpacity}"/>
        <stop offset="70%" stop-color="${mk.eyeshadowColor}" stop-opacity="${mk.eyeshadowOpacity * 0.6}"/>
        <stop offset="100%" stop-color="${mk.eyeshadowColor}" stop-opacity="0"/>
      </linearGradient>
    </defs>
  `;

  // 1. CONTACT LENSES
  if (mk.lenses !== 'none') {
    const leftEye = model.eyes.left;
    const rightEye = model.eyes.right;
    content += `
      <!-- Left Lens -->
      <g class="lenses-group">
        <ellipse cx="${leftEye.cx}" cy="${leftEye.cy}" rx="${leftEye.irisR}" ry="${leftEye.irisR}" 
                 fill="url(#irisGradL)" style="mix-blend-mode: overlay; opacity: 0.9;" />
        <ellipse cx="${leftEye.cx}" cy="${leftEye.cy}" rx="7" ry="7" fill="#080808" />
        <circle cx="${leftEye.cx - 5}" cy="${leftEye.cy - 5}" r="3" fill="#ffffff" opacity="0.9" />
        <circle cx="${leftEye.cx + 4}" cy="${leftEye.cy + 3}" r="1.5" fill="#ffffff" opacity="0.7" />

        <!-- Right Lens -->
        <ellipse cx="${rightEye.cx}" cy="${rightEye.cy}" rx="${rightEye.irisR}" ry="${rightEye.irisR}" 
                 fill="url(#irisGradR)" style="mix-blend-mode: overlay; opacity: 0.9;" />
        <ellipse cx="${rightEye.cx}" cy="${rightEye.cy}" rx="7" ry="7" fill="#080808" />
        <circle cx="${rightEye.cx - 5}" cy="${rightEye.cy - 5}" r="3" fill="#ffffff" opacity="0.9" />
        <circle cx="${rightEye.cx + 4}" cy="${rightEye.cy + 3}" r="1.5" fill="#ffffff" opacity="0.7" />
      </g>
    `;
  }

  // 2. EYESHADOW
  if (mk.eyeshadowStyle !== 'none') {
    const eyeL = model.eyes.left;
    const eyeR = model.eyes.right;

    // Shadow shapes arching over lids
    const leftShadowPath = `
      M ${eyeL.cx - 42} ${eyeL.cy - 2} 
      Q ${eyeL.cx} ${eyeL.cy - 36} ${eyeL.cx + 42} ${eyeL.cy - 2}
      Q ${eyeL.cx} ${eyeL.cy - 12} ${eyeL.cx - 42} ${eyeL.cy - 2} Z
    `;
    const rightShadowPath = `
      M ${eyeR.cx - 42} ${eyeR.cy - 2} 
      Q ${eyeR.cx} ${eyeR.cy - 36} ${eyeR.cx + 42} ${eyeR.cy - 2}
      Q ${eyeR.cx} ${eyeR.cy - 12} ${eyeR.cx - 42} ${eyeR.cy - 2} Z
    `;

    content += `
      <g class="eyeshadow-group" filter="url(#softBlurEyes)" style="mix-blend-mode: multiply;">
        <path d="${leftShadowPath}" fill="url(#eyeshadowGrad)" />
        <path d="${rightShadowPath}" fill="url(#eyeshadowGrad)" />
      </g>
    `;

    // Glitter Particles on eyelids
    if (mk.eyeshadowGlitter) {
      content += `
        <g class="eyeshadow-glitter" style="mix-blend-mode: screen;">
          ${generateGlitter(eyeL.cx, eyeL.cy - 16, 20)}
          ${generateGlitter(eyeR.cx, eyeR.cy - 16, 20)}
        </g>
      `;
    }
  }

  // 3. EYELINER
  if (mk.eyelinerStyle !== 'none') {
    content += renderEyelinerSvg(model, mk.eyelinerStyle, mk.eyelinerColor);
  }

  // 4. EYELASHES
  if (mk.lashesStyle !== 'none') {
    content += renderEyelashesSvg(model, mk.lashesStyle);
  }

  // 5. BLUSH & HIGHLIGHTER
  if (mk.blushStyle !== 'none') {
    const chkL = model.cheeks.left;
    const chkR = model.cheeks.right;
    content += `
      <g class="blush-group" filter="url(#blushBlur)" style="mix-blend-mode: multiply;">
        <ellipse cx="${chkL.cx}" cy="${chkL.cy}" rx="${chkL.rx}" ry="${chkL.ry}" fill="url(#blushGradLeft)" />
        <ellipse cx="${chkR.cx}" cy="${chkR.cy}" rx="${chkR.rx}" ry="${chkR.ry}" fill="url(#blushGradRight)" />
      </g>
    `;

    // Sun-kissed bridge of nose blush
    if (mk.blushStyle === 'sunkissed') {
      content += `
        <ellipse cx="500" cy="${chkL.cy - 10}" rx="65" ry="24" fill="url(#blushGradLeft)" filter="url(#blushBlur)" style="mix-blend-mode: multiply;" />
      `;
    }
  }

  // Highlighter Glow on cheekbones and tip of nose
  if (mk.highlighter) {
    const chkL = model.cheeks.left;
    const chkR = model.cheeks.right;
    content += `
      <g class="highlighter-group" filter="url(#highlighterGlow)" style="mix-blend-mode: screen;">
        <!-- Cheekbones -->
        <ellipse cx="${chkL.cx + 10}" cy="${chkL.cy - 25}" rx="32" ry="12" fill="#fff5ea" opacity="0.65" />
        <ellipse cx="${chkR.cx - 10}" cy="${chkR.cy - 25}" rx="32" ry="12" fill="#fff5ea" opacity="0.65" />
        <!-- Tip of nose -->
        <circle cx="498" cy="${chkL.cy + 8}" r="8" fill="#ffffff" opacity="0.6" />
        <!-- Cupid's bow -->
        <ellipse cx="498" cy="${model.lips.cy - 24}" rx="10" ry="4" fill="#ffffff" opacity="0.5" />
      </g>
    `;
  }

  // 6. LIPSTICK & GLOSS
  if (mk.lipstickOpacity > 0.05) {
    const lips = model.lips;
    const lipBlendMode = mk.lipstickFinish === 'matte' ? 'multiply' : 'multiply';

    content += `
      <!-- Base Lip Color -->
      <g class="lipstick-group" filter="url(#lipSoft)">
        <path d="${lips.upperPath}" fill="${mk.lipstickColor}" opacity="${mk.lipstickOpacity}" style="mix-blend-mode: ${lipBlendMode};" />
        <path d="${lips.lowerPath}" fill="${mk.lipstickColor}" opacity="${mk.lipstickOpacity}" style="mix-blend-mode: ${lipBlendMode};" />
      </g>
    `;

    // Lip Liner
    if (mk.lipLiner) {
      content += `
        <g class="lipliner-group" style="mix-blend-mode: multiply;">
          <path d="${lips.upperPath}" fill="none" stroke="${mk.lipstickColor}" stroke-width="2.5" opacity="${mk.lipstickOpacity * 0.9}" />
          <path d="${lips.lowerPath}" fill="none" stroke="${mk.lipstickColor}" stroke-width="2.5" opacity="${mk.lipstickOpacity * 0.9}" />
        </g>
      `;
    }

    // Gloss / Specular Shine
    if (mk.lipstickFinish === 'glossy' || mk.lipstickFinish === 'glitter') {
      content += `
        <g class="lipgloss-shine" style="mix-blend-mode: screen;">
          <!-- Lower Lip Juicy Reflection -->
          <ellipse cx="${lips.highlight.cx}" cy="${lips.highlight.cy}" rx="${lips.highlight.rx}" ry="${lips.highlight.ry}" 
                   fill="url(#lipGlossShine)" opacity="0.8" />
          <!-- Upper Lip Center Highlights -->
          <ellipse cx="488" cy="${lips.cy - 12}" rx="8" ry="3" fill="#ffffff" opacity="0.75" />
          <ellipse cx="508" cy="${lips.cy - 12}" rx="8" ry="3" fill="#ffffff" opacity="0.75" />
        </g>
      `;
    }

    // Glitter Lips
    if (mk.lipstickFinish === 'glitter') {
      content += `
        <g class="lip-glitter" style="mix-blend-mode: screen;">
          ${generateGlitter(lips.cx, lips.cy + 10, 16)}
          ${generateGlitter(lips.cx - 20, lips.cy - 10, 8)}
          ${generateGlitter(lips.cx + 20, lips.cy - 10, 8)}
        </g>
      `;
    }
  }

  // 7. FACE ART & STICKERS
  if (mk.faceArt !== 'none') {
    content += renderFaceArtSvg(model, mk.faceArt);
  }

  svg.innerHTML = defs + content;
}

// Helper: Eyeliner paths generator
function renderEyelinerSvg(model, style, color) {
  const eyeL = model.eyes.left;
  const eyeR = model.eyes.right;
  let paths = '';

  if (style === 'subtle') {
    paths = `
      <path d="${model.eyes.leftLash}" stroke="${color}" stroke-width="3" stroke-linecap="round" fill="none" />
      <path d="${model.eyes.rightLash}" stroke="${color}" stroke-width="3" stroke-linecap="round" fill="none" />
    `;
  } else if (style === 'wing') {
    paths = `
      <!-- Left Eye Wing -->
      <path d="${model.eyes.leftLash}" stroke="${color}" stroke-width="3.5" stroke-linecap="round" fill="none" />
      <path d="M ${eyeL.cx - 38} ${eyeL.cy - 3} Q ${eyeL.cx - 52} ${eyeL.cy - 12} ${eyeL.cx - 62} ${eyeL.cy - 20} Q ${eyeL.cx - 48} ${eyeL.cy - 4} ${eyeL.cx - 30} ${eyeL.cy - 1} Z" fill="${color}" />
      <!-- Right Eye Wing -->
      <path d="${model.eyes.rightLash}" stroke="${color}" stroke-width="3.5" stroke-linecap="round" fill="none" />
      <path d="M ${eyeR.cx + 38} ${eyeR.cy - 3} Q ${eyeR.cx + 52} ${eyeR.cy - 12} ${eyeR.cx + 62} ${eyeR.cy - 20} Q ${eyeR.cx + 48} ${eyeR.cy - 4} ${eyeR.cx + 30} ${eyeR.cy - 1} Z" fill="${color}" />
    `;
  } else if (style === 'cat' || style === 'fox') {
    const wingY = style === 'fox' ? eyeL.cy - 28 : eyeL.cy - 22;
    paths = `
      <!-- Cat/Fox Left -->
      <path d="${model.eyes.leftLash}" stroke="${color}" stroke-width="4.5" stroke-linecap="round" fill="none" />
      <!-- Outer Wing -->
      <path d="M ${eyeL.cx - 36} ${eyeL.cy - 3} Q ${eyeL.cx - 55} ${eyeL.cy - 14} ${eyeL.cx - 70} ${wingY} Q ${eyeL.cx - 50} ${eyeL.cy - 2} ${eyeL.cx - 26} ${eyeL.cy - 1} Z" fill="${color}" />
      <!-- Inner Corner Sharp Point -->
      <path d="M ${eyeL.cx + 38} ${eyeL.cy - 3} L ${eyeL.cx + 46} ${eyeL.cy - 1} L ${eyeL.cx + 39} ${eyeL.cy + 1} Z" fill="${color}" />

      <!-- Cat/Fox Right -->
      <path d="${model.eyes.rightLash}" stroke="${color}" stroke-width="4.5" stroke-linecap="round" fill="none" />
      <!-- Outer Wing -->
      <path d="M ${eyeR.cx + 36} ${eyeR.cy - 3} Q ${eyeR.cx + 55} ${eyeR.cy - 14} ${eyeR.cx + 70} ${wingY} Q ${eyeR.cx + 50} ${eyeR.cy - 2} ${eyeR.cx + 26} ${eyeR.cy - 1} Z" fill="${color}" />
      <!-- Inner Corner Sharp Point -->
      <path d="M ${eyeR.cx - 38} ${eyeR.cy - 3} L ${eyeR.cx - 46} ${eyeR.cy - 1} L ${eyeR.cx - 39} ${eyeR.cy + 1} Z" fill="${color}" />
    `;
  } else if (style === 'graphic') {
    paths = `
      <!-- Classic wing + floating crease line -->
      <path d="${model.eyes.leftLash}" stroke="${color}" stroke-width="3.5" stroke-linecap="round" fill="none" />
      <path d="M ${eyeL.cx - 38} ${eyeL.cy - 3} Q ${eyeL.cx - 52} ${eyeL.cy - 14} ${eyeL.cx - 64} ${eyeL.cy - 22} Q ${eyeL.cx - 48} ${eyeL.cy - 4} ${eyeL.cx - 30} ${eyeL.cy - 1} Z" fill="${color}" />
      <!-- Floating Crease -->
      <path d="M ${eyeL.cx - 50} ${eyeL.cy - 22} Q ${eyeL.cx} ${eyeL.cy - 35} ${eyeL.cx + 30} ${eyeL.cy - 20}" stroke="${color}" stroke-width="2.5" fill="none" stroke-linecap="round" />

      <path d="${model.eyes.rightLash}" stroke="${color}" stroke-width="3.5" stroke-linecap="round" fill="none" />
      <path d="M ${eyeR.cx + 38} ${eyeR.cy - 3} Q ${eyeR.cx + 52} ${eyeR.cy - 14} ${eyeR.cx + 64} ${eyeR.cy - 22} Q ${eyeR.cx + 48} ${eyeR.cy - 4} ${eyeR.cx + 30} ${eyeR.cy - 1} Z" fill="${color}" />
      <!-- Floating Crease -->
      <path d="M ${eyeR.cx + 50} ${eyeR.cy - 22} Q ${eyeR.cx} ${eyeR.cy - 35} ${eyeR.cx - 30} ${eyeR.cy - 20}" stroke="${color}" stroke-width="2.5" fill="none" stroke-linecap="round" />
    `;
  }

  return `<g class="eyeliner-group">${paths}</g>`;
}

// Helper: Eyelashes generator
function renderEyelashesSvg(model, style) {
  const eyeL = model.eyes.left;
  const eyeR = model.eyes.right;
  let lashes = '';

  const lashCount = style === 'volume' || style === 'doll' ? 14 : 9;
  const lashLen = style === 'volume' ? 18 : (style === 'doll' ? 22 : 14);

  // Generate fan of lashes along eye lid curve
  for (let i = 0; i <= lashCount; i++) {
    const pct = i / lashCount;
    // Angle from left (-140 deg) to right (-40 deg)
    const angleL = (-145 + pct * 105) * (Math.PI / 180);
    const originLx = eyeL.cx + Math.cos(angleL) * 32;
    const originLy = eyeL.cy - 4 + Math.sin(angleL) * 12;
    const endLx = originLx + Math.cos(angleL) * lashLen * (0.8 + Math.sin(pct * Math.PI) * 0.4);
    const endLy = originLy + Math.sin(angleL) * lashLen * (0.8 + Math.sin(pct * Math.PI) * 0.4);

    lashes += `<path d="M ${originLx} ${originLy} Q ${originLx - 4} ${originLy - 6} ${endLx} ${endLy}" stroke="#140a10" stroke-width="${style === 'volume' ? 3 : 2}" stroke-linecap="round" fill="none" />`;

    // Symmetrical right eye
    const angleR = (-35 - pct * 105) * (Math.PI / 180);
    const originRx = eyeR.cx + Math.cos(angleR) * 32;
    const originRy = eyeR.cy - 4 + Math.sin(angleR) * 12;
    const endRx = originRx + Math.cos(angleR) * lashLen * (0.8 + Math.sin(pct * Math.PI) * 0.4);
    const endRy = originRy + Math.sin(angleR) * lashLen * (0.8 + Math.sin(pct * Math.PI) * 0.4);

    lashes += `<path d="M ${originRx} ${originRy} Q ${originRx + 4} ${originRy - 6} ${endRx} ${endRy}" stroke="#140a10" stroke-width="${style === 'volume' ? 3 : 2}" stroke-linecap="round" fill="none" />`;
  }

  return `<g class="lashes-group">${lashes}</g>`;
}

// Helper: Face Art & Stickers
function renderFaceArtSvg(model, artType) {
  const eyeL = model.eyes.left;
  const eyeR = model.eyes.right;
  const chkL = model.cheeks.left;
  const chkR = model.cheeks.right;
  let res = '';

  if (artType === 'freckles') {
    // Cute sun-kissed freckles on cheeks and nose bridge
    const dots = [
      [490, chkL.cy - 12], [510, chkL.cy - 10], [500, chkL.cy - 5], [480, chkL.cy - 8], [520, chkL.cy - 7],
      [440, chkL.cy - 14], [430, chkL.cy - 6], [420, chkL.cy - 18], [455, chkL.cy - 4], [465, chkL.cy - 20],
      [560, chkR.cy - 14], [570, chkR.cy - 6], [580, chkR.cy - 18], [545, chkR.cy - 4], [535, chkR.cy - 20]
    ];
    let dStr = '';
    dots.forEach(([x, y]) => {
      dStr += `<circle cx="${x}" cy="${y}" r="${Math.random() * 1.5 + 1.2}" fill="#8b5238" opacity="0.68" />`;
    });
    res = `<g class="freckles-group">${dStr}</g>`;
  } else if (artType === 'gems_eyes') {
    // Rhinestones / Crystals (Euphoria style)
    const crystals = [
      [eyeL.cx - 46, eyeL.cy - 8], [eyeL.cx - 56, eyeL.cy - 16], [eyeL.cx - 64, eyeL.cy - 24],
      [eyeR.cx + 46, eyeR.cy - 8], [eyeR.cx + 56, eyeR.cy - 16], [eyeR.cx + 64, eyeR.cy - 24],
      [498, eyeL.cy - 42] // Forehead center bindi gem
    ];
    let cStr = '';
    crystals.forEach(([x, y]) => {
      cStr += `
        <circle cx="${x}" cy="${y}" r="4" fill="#ffffff" stroke="#c0d8f0" stroke-width="1" />
        <circle cx="${x - 1}" cy="${y - 1}" r="1.5" fill="#ffffff" />
        <circle cx="${x}" cy="${y}" r="6" fill="none" stroke="rgba(255,255,255,0.8)" stroke-width="0.8" opacity="0.7"/>
      `;
    });
    res = `<g class="gems-group">${cStr}</g>`;
  } else if (artType === 'heart_stamp') {
    // Cute hearts on upper cheeks
    res = `
      <g class="heart-stamp" fill="#ff4d79" opacity="0.85">
        <path d="M ${chkL.cx - 10} ${chkL.cy - 24} A 6 6 0 0 0 ${chkL.cx - 20} ${chkL.cy - 24} Q ${chkL.cx - 15} ${chkL.cy - 12} ${chkL.cx - 15} ${chkL.cy - 8} Q ${chkL.cx - 15} ${chkL.cy - 12} ${chkL.cx - 10} ${chkL.cy - 24} Z" transform="scale(1.4) translate(-${chkL.cx * 0.28}, -${(chkL.cy - 24) * 0.28})" />
        <path d="M ${chkR.cx + 10} ${chkR.cy - 24} A 6 6 0 0 0 ${chkR.cx} ${chkR.cy - 24} Q ${chkR.cx + 5} ${chkR.cy - 12} ${chkR.cx + 5} ${chkR.cy - 8} Q ${chkR.cx + 5} ${chkR.cy - 12} ${chkR.cx + 10} ${chkR.cy - 24} Z" transform="scale(1.4) translate(-${(chkR.cx + 10) * 0.28}, -${(chkR.cy - 24) * 0.28})" />
      </g>
    `;
  } else if (artType === 'stars') {
    // Star glitters below eyes
    const renderStar = (cx, cy, r) => `
      <polygon points="${cx},${cy - r} ${cx + r*0.3},${cy - r*0.3} ${cx + r},${cy} ${cx + r*0.3},${cy + r*0.3} ${cx},${cy + r} ${cx - r*0.3},${cy + r*0.3} ${cx - r},${cy} ${cx - r*0.3},${cy - r*0.3}" fill="#ffe066" stroke="#ffffff" stroke-width="0.8" />
    `;
    res = `
      <g class="stars-group">
        ${renderStar(chkL.cx - 15, chkL.cy - 30, 8)}
        ${renderStar(chkL.cx + 15, chkL.cy - 38, 5)}
        ${renderStar(chkR.cx + 15, chkR.cy - 30, 8)}
        ${renderStar(chkR.cx - 15, chkR.cy - 38, 5)}
      </g>
    `;
  }

  return res;
}

// -------------------------------------------------------------
// RENDER HAIR (SVG OVERLAY)
// -------------------------------------------------------------
function renderHair() {
  const svg = document.getElementById('hairSvg');
  if (!svg) return;
  const style = state.fashion.hairStyle;
  const color = state.fashion.hairColor;

  if (style === 'none') {
    svg.innerHTML = '';
    return;
  }

  let hairHtml = '';
  const defs = `
    <defs>
      <linearGradient id="hairGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${color}" stop-opacity="1"/>
        <stop offset="40%" stop-color="${adjustBrightness(color, 25)}" stop-opacity="1"/>
        <stop offset="100%" stop-color="${adjustBrightness(color, -20)}" stop-opacity="1"/>
      </linearGradient>
      <filter id="hairShadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="rgba(0,0,0,0.3)"/>
      </filter>
    </defs>
  `;

  if (style === 'glam_waves') {
    // Hollywood Waves cascading on both sides and framing face
    hairHtml = `
      <g filter="url(#hairShadow)">
        <!-- Top volume crown -->
        <path d="M 270 260 C 270 90 730 90 730 260 C 690 190 310 190 270 260 Z" fill="url(#hairGrad)" />
        <!-- Left Side cascading waves -->
        <path d="M 280 220 C 240 280 200 420 220 560 C 235 660 210 780 180 860 C 230 870 270 810 290 700 C 310 590 315 420 300 270 Z" fill="url(#hairGrad)" />
        <!-- Right Side cascading waves -->
        <path d="M 720 220 C 760 280 800 420 780 560 C 765 660 790 780 820 860 C 770 870 730 810 710 700 C 690 590 685 420 700 270 Z" fill="url(#hairGrad)" />
        <!-- Hair strands highlights -->
        <path d="M 250 340 Q 230 460 255 580" stroke="rgba(255,255,255,0.25)" stroke-width="4" fill="none" stroke-linecap="round" />
        <path d="M 750 340 Q 770 460 745 580" stroke="rgba(255,255,255,0.25)" stroke-width="4" fill="none" stroke-linecap="round" />
      </g>
    `;
  } else if (style === 'high_bun') {
    // High chic bun topknot with wispy baby hairs
    hairHtml = `
      <g filter="url(#hairShadow)">
        <!-- Top Bun -->
        <ellipse cx="500" cy="115" rx="140" ry="115" fill="url(#hairGrad)" />
        <ellipse cx="500" cy="125" rx="115" ry="90" fill="${adjustBrightness(color, -15)}" />
        <ellipse cx="500" cy="110" rx="90" ry="70" fill="url(#hairGrad)" />
        <!-- Bun wraps & strands -->
        <path d="M 400 130 Q 500 80 600 130" stroke="rgba(255,255,255,0.3)" stroke-width="6" fill="none" />
        <!-- Sleek pull-back hair over headband -->
        <path d="M 300 240 C 330 180 440 180 500 180 C 560 180 670 180 700 240 C 650 200 350 200 300 240 Z" fill="url(#hairGrad)" />
        <!-- Face wisps -->
        <path d="M 320 270 Q 300 380 310 460" stroke="${color}" stroke-width="4" fill="none" stroke-linecap="round" />
        <path d="M 680 270 Q 700 380 690 460" stroke="${color}" stroke-width="4" fill="none" stroke-linecap="round" />
      </g>
    `;
  } else if (style === 'chic_bob') {
    // Modern French Chic Bob
    hairHtml = `
      <g filter="url(#hairShadow)">
        <path d="M 280 250 C 270 120 730 120 720 250 C 760 380 770 540 730 620 C 700 640 680 580 680 500 C 680 320 660 210 500 210 C 340 210 320 320 320 500 C 320 580 300 640 270 620 C 230 540 240 380 280 250 Z" fill="url(#hairGrad)" />
        <!-- Soft curtain bangs framing forehead -->
        <path d="M 360 220 Q 420 270 450 310 Q 430 250 380 220 Z" fill="${adjustBrightness(color, 15)}" />
        <path d="M 640 220 Q 580 270 550 310 Q 570 250 620 220 Z" fill="${adjustBrightness(color, 15)}" />
      </g>
    `;
  } else if (style === 'long_bangs') {
    // Sleek long hair with chic straight bangs
    hairHtml = `
      <g filter="url(#hairShadow)">
        <!-- Top Crown -->
        <path d="M 270 240 C 280 110 720 110 730 240 C 680 190 320 190 270 240 Z" fill="url(#hairGrad)" />
        <!-- Straight Bangs across forehead -->
        <path d="M 345 230 L 655 230 L 650 310 Q 500 325 350 310 Z" fill="url(#hairGrad)" />
        <line x1="420" y1="230" x2="420" y2="310" stroke="rgba(255,255,255,0.2)" stroke-width="2" />
        <line x1="500" y1="230" x2="500" y2="315" stroke="rgba(255,255,255,0.25)" stroke-width="2" />
        <line x1="580" y1="230" x2="580" y2="310" stroke="rgba(255,255,255,0.2)" stroke-width="2" />
        <!-- Long Straight Sides -->
        <path d="M 285 240 L 250 780 Q 280 810 310 780 L 320 310 Z" fill="url(#hairGrad)" />
        <path d="M 715 240 L 750 780 Q 720 810 690 780 L 680 310 Z" fill="url(#hairGrad)" />
      </g>
    `;
  } else if (style === 'afro_puffs') {
    // Cute Double Afro Puffs with golden hair ties
    hairHtml = `
      <g filter="url(#hairShadow)">
        <!-- Left Puff -->
        <circle cx="280" cy="180" r="110" fill="url(#hairGrad)" />
        <circle cx="290" cy="170" r="85" fill="${adjustBrightness(color, 15)}" opacity="0.6"/>
        <!-- Right Puff -->
        <circle cx="720" cy="180" r="110" fill="url(#hairGrad)" />
        <circle cx="710" cy="170" r="85" fill="${adjustBrightness(color, 15)}" opacity="0.6"/>
        <!-- Golden ties -->
        <rect x="330" y="240" width="30" height="15" rx="5" fill="#f59e0b" transform="rotate(-30 345 247)" />
        <rect x="640" y="240" width="30" height="15" rx="5" fill="#f59e0b" transform="rotate(30 655 247)" />
        <!-- Sleek center crown -->
        <path d="M 330 250 C 370 190 630 190 670 250 C 610 215 390 215 330 250 Z" fill="url(#hairGrad)" />
      </g>
    `;
  }

  svg.innerHTML = defs + hairHtml;
}

// -------------------------------------------------------------
// RENDER ACCESSORIES (EARINGS, JEWELRY, GLASSES, OUTFITS)
// -------------------------------------------------------------
function renderAccessories() {
  const svg = document.getElementById('accessoriesSvg');
  if (!svg) return;
  const f = state.fashion;

  let accHtml = `
    <defs>
      <linearGradient id="goldAccGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fff4cc"/>
        <stop offset="50%" stop-color="#e5b061"/>
        <stop offset="100%" stop-color="#996515"/>
      </linearGradient>
      <linearGradient id="silverAccGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="50%" stop-color="#d0d7de"/>
        <stop offset="100%" stop-color="#8c959f"/>
      </linearGradient>
      <filter id="accGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="rgba(0,0,0,0.35)"/>
      </filter>
    </defs>
  `;

  // 1. OUTFITS (at the bottom chest area)
  if (f.outfit === 'red_gown') {
    accHtml += `
      <!-- Glamour Red Carpet Gown -->
      <g filter="url(#accGlow)">
        <path d="M 180 820 Q 500 780 820 820 L 920 1024 L 80 1024 Z" fill="#b91c1c" />
        <path d="M 340 810 Q 500 870 660 810 L 640 1024 L 360 1024 Z" fill="#991b1b" />
        <path d="M 480 840 Q 500 855 520 840 L 520 1024 L 480 1024 Z" fill="#7f1d1d" />
        <!-- Gold Trim -->
        <path d="M 180 820 Q 500 780 820 820" stroke="url(#goldAccGrad)" stroke-width="5" fill="none" />
      </g>
    `;
  } else if (f.outfit === 'pink_sequins') {
    accHtml += `
      <!-- Barbie Pink Sparkly Top -->
      <g filter="url(#accGlow)">
        <path d="M 200 830 Q 500 820 800 830 L 890 1024 L 110 1024 Z" fill="#ec4899" />
        <!-- Sequins texture glitter -->
        ${generateGlitter(500, 920, 25)}
        ${generateGlitter(350, 930, 18)}
        ${generateGlitter(650, 930, 18)}
      </g>
    `;
  } else if (f.outfit === 'chic_blazer') {
    accHtml += `
      <!-- Velvet Black Blazer with Silk Lapels -->
      <g filter="url(#accGlow)">
        <path d="M 150 820 L 320 820 L 460 990 L 500 1024 L 100 1024 Z" fill="#18181b" />
        <path d="M 850 820 L 680 820 L 540 990 L 500 1024 L 900 1024 Z" fill="#18181b" />
        <!-- Satin Lapels -->
        <path d="M 320 820 L 470 960 L 440 970 L 340 820 Z" fill="#27272a" />
        <path d="M 680 820 L 530 960 L 560 970 L 660 820 Z" fill="#27272a" />
        <!-- Golden Button -->
        <circle cx="500" cy="990" r="10" fill="url(#goldAccGrad)" stroke="#664614" stroke-width="2" />
      </g>
    `;
  } else if (f.outfit === 'pearl_corset') {
    accHtml += `
      <g filter="url(#accGlow)">
        <path d="M 240 830 Q 500 850 760 830 L 840 1024 L 160 1024 Z" fill="#faf5ff" />
        <!-- Pearl embroidery lines -->
        <path d="M 380 840 L 400 1024" stroke="#e9d5ff" stroke-width="4" stroke-dasharray="8 8" fill="none" />
        <path d="M 500 850 L 500 1024" stroke="#e9d5ff" stroke-width="4" stroke-dasharray="8 8" fill="none" />
        <path d="M 620 840 L 600 1024" stroke="#e9d5ff" stroke-width="4" stroke-dasharray="8 8" fill="none" />
      </g>
    `;
  }

  // 2. NECKLACES
  if (f.jewelryNecklace === 'diamond_choker') {
    accHtml += `
      <g filter="url(#accGlow)">
        <path d="M 390 735 Q 500 780 610 735" stroke="url(#silverAccGrad)" stroke-width="12" fill="none" stroke-linecap="round" />
        <!-- Diamond pendant teardrop -->
        <polygon points="500,770 514,792 500,816 486,792" fill="#ffffff" stroke="#93c5fd" stroke-width="2" />
        <circle cx="500" cy="790" r="4" fill="#ffffff" />
      </g>
    `;
  } else if (f.jewelryNecklace === 'pearl_strand') {
    let pearls = '';
    for (let i = 0; i <= 14; i++) {
      const pct = i / 14;
      const x = 385 + pct * 230;
      const y = 730 + Math.sin(pct * Math.PI) * 45;
      pearls += `<circle cx="${x}" cy="${y}" r="9" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5" />
                 <circle cx="${x - 2}" cy="${y - 3}" r="3" fill="#ffffff" />`;
    }
    accHtml += `<g filter="url(#accGlow)">${pearls}</g>`;
  } else if (f.jewelryNecklace === 'gold_chains') {
    accHtml += `
      <g filter="url(#accGlow)">
        <!-- Layer 1 -->
        <path d="M 400 730 Q 500 765 600 730" stroke="url(#goldAccGrad)" stroke-width="5" fill="none" />
        <!-- Layer 2 with coin -->
        <path d="M 385 735 Q 500 795 615 735" stroke="url(#goldAccGrad)" stroke-width="4" fill="none" />
        <circle cx="500" cy="795" r="14" fill="url(#goldAccGrad)" stroke="#78350f" stroke-width="1.5" />
        <circle cx="500" cy="795" r="9" fill="none" stroke="#78350f" stroke-width="1" />
      </g>
    `;
  }

  // 3. EARRINGS
  if (f.jewelryEarrings === 'diamond_drops') {
    accHtml += `
      <g filter="url(#accGlow)">
        <!-- Left Earring -->
        <circle cx="310" cy="510" r="6" fill="#ffffff" stroke="#93c5fd" stroke-width="1.5" />
        <line x1="310" y1="516" x2="310" y2="538" stroke="url(#silverAccGrad)" stroke-width="2.5" />
        <polygon points="310,538 322,558 310,578 298,558" fill="#ffffff" stroke="#60a5fa" stroke-width="2" />
        
        <!-- Right Earring -->
        <circle cx="690" cy="510" r="6" fill="#ffffff" stroke="#93c5fd" stroke-width="1.5" />
        <line x1="690" y1="516" x2="690" y2="538" stroke="url(#silverAccGrad)" stroke-width="2.5" />
        <polygon points="690,538 702,558 690,578 678,558" fill="#ffffff" stroke="#60a5fa" stroke-width="2" />
      </g>
    `;
  } else if (f.jewelryEarrings === 'gold_hoops') {
    accHtml += `
      <g filter="url(#accGlow)">
        <ellipse cx="308" cy="530" rx="14" ry="24" fill="none" stroke="url(#goldAccGrad)" stroke-width="5" />
        <ellipse cx="692" cy="530" rx="14" ry="24" fill="none" stroke="url(#goldAccGrad)" stroke-width="5" />
      </g>
    `;
  } else if (f.jewelryEarrings === 'pearl_studs') {
    accHtml += `
      <g filter="url(#accGlow)">
        <circle cx="312" cy="510" r="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" />
        <circle cx="309" cy="507" r="3" fill="#ffffff" />
        <circle cx="688" cy="510" r="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" />
        <circle cx="685" cy="507" r="3" fill="#ffffff" />
      </g>
    `;
  }

  // 4. HAIR ACCESSORIES / TIARAS / SUNGLASSES
  if (f.hairAccessory === 'princess_tiara') {
    accHtml += `
      <g filter="url(#accGlow)">
        <!-- Tiara Arch -->
        <path d="M 350 200 Q 500 160 650 200" stroke="url(#silverAccGrad)" stroke-width="6" fill="none" />
        <!-- Peaks & Crystals -->
        <polygon points="500,105 520,175 480,175" fill="#ffffff" stroke="url(#silverAccGrad)" stroke-width="2" />
        <polygon points="440,135 458,185 422,185" fill="#ffffff" stroke="url(#silverAccGrad)" stroke-width="2" />
        <polygon points="560,135 578,185 542,185" fill="#ffffff" stroke="url(#silverAccGrad)" stroke-width="2" />
        <!-- Jewels -->
        <circle cx="500" cy="115" r="7" fill="#f43f5e" stroke="#ffffff" stroke-width="1.5" />
        <circle cx="440" cy="142" r="5" fill="#3b82f6" stroke="#ffffff" stroke-width="1.5" />
        <circle cx="560" cy="142" r="5" fill="#3b82f6" stroke="#ffffff" stroke-width="1.5" />
      </g>
    `;
  } else if (f.hairAccessory === 'sunglasses') {
    accHtml += `
      <!-- Chic Cat-Eye Sunglasses perched on hair or eyes -->
      <g filter="url(#accGlow)">
        <!-- Perched on head above forehead -->
        <path d="M 330 250 L 470 260 L 490 270 L 510 270 L 530 260 L 670 250 L 685 220 L 640 215 L 500 230 L 360 215 L 315 220 Z" fill="#09090b" stroke="#f59e0b" stroke-width="3" />
        <polygon points="340,248 465,258 450,230 355,225" fill="#27272a" opacity="0.9" />
        <polygon points="660,248 535,258 550,230 645,225" fill="#27272a" opacity="0.9" />
      </g>
    `;
  }

  svg.innerHTML = accHtml;
}

// -------------------------------------------------------------
// RENDER SPA LAYER (PIMPLES, FOAM, CUCUMBERS, SHEET MASK)
// -------------------------------------------------------------
function renderSpa() {
  const spaLayer = document.getElementById('spaInteractiveLayer');
  if (!spaLayer) return;

  const model = MODEL_CONFIGS[state.currentModelId];
  let html = '';

  // 1. Pimples to pop
  model.acne.forEach(p => {
    const isPopped = state.spa.poppedPimples[p.id];
    if (!isPopped) {
      html += `
        <div class="pimple-target" 
             style="position: absolute; left: ${p.x - p.size/2}px; top: ${p.y - p.size/2}px; width: ${p.size}px; height: ${p.size}px;"
             onclick="popPimple('${p.id}', ${p.x}, ${p.y}, event)">
          <svg viewBox="0 0 40 40" width="100%" height="100%">
            <circle cx="20" cy="20" r="14" fill="#fca5a5" stroke="#ef4444" stroke-width="3" />
            <circle cx="20" cy="20" r="6" fill="#fef08a" />
          </svg>
        </div>
      `;
    } else {
      // Cute soothing heart patch over popped area
      html += `
        <div style="position: absolute; left: ${p.x - 14}px; top: ${p.y - 14}px; pointer-events: none; animation: popPimple 0.3s ease;">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="#fda4af">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </div>
      `;
    }
  });

  // 2. Cucumbers on eyes
  if (state.spa.cucumbersPlaced) {
    const c = model.cucumbers;
    html += `
      <div class="cucumber-slice" onclick="toggleCucumbers()" 
           style="position: absolute; left: ${c.left.cx - c.left.r}px; top: ${c.left.cy - c.left.r}px; width: ${c.left.r * 2}px; height: ${c.left.r * 2}px;">
        <svg viewBox="0 0 80 80" width="100%" height="100%">
          <circle cx="40" cy="40" r="38" fill="#4ade80" stroke="#16a34a" stroke-width="5" />
          <circle cx="40" cy="40" r="28" fill="#bbf7d0" />
          <!-- Seeds -->
          <circle cx="40" cy="26" r="3" fill="#15803d" />
          <circle cx="50" cy="34" r="3" fill="#15803d" />
          <circle cx="46" cy="48" r="3" fill="#15803d" />
          <circle cx="34" cy="48" r="3" fill="#15803d" />
          <circle cx="30" cy="34" r="3" fill="#15803d" />
        </svg>
      </div>

      <div class="cucumber-slice" onclick="toggleCucumbers()" 
           style="position: absolute; left: ${c.right.cx - c.right.r}px; top: ${c.right.cy - c.right.r}px; width: ${c.right.r * 2}px; height: ${c.right.r * 2}px;">
        <svg viewBox="0 0 80 80" width="100%" height="100%">
          <circle cx="40" cy="40" r="38" fill="#4ade80" stroke="#16a34a" stroke-width="5" />
          <circle cx="40" cy="40" r="28" fill="#bbf7d0" />
          <!-- Seeds -->
          <circle cx="40" cy="26" r="3" fill="#15803d" />
          <circle cx="50" cy="34" r="3" fill="#15803d" />
          <circle cx="46" cy="48" r="3" fill="#15803d" />
          <circle cx="34" cy="48" r="3" fill="#15803d" />
          <circle cx="30" cy="34" r="3" fill="#15803d" />
        </svg>
      </div>
    `;
  }

  // 3. Hydrating Gold Glow Sheet Mask
  if (state.spa.maskApplied) {
    html += `
      <div onclick="removeGoldMask()" title="Clique para retirar a máscara dourada!"
           style="position: absolute; inset: 0; cursor: pointer; animation: fadeIn 0.4s ease;">
        <svg viewBox="0 0 1024 1024" width="100%" height="100%">
          <defs>
            <radialGradient id="goldMaskGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#fef08a" stop-opacity="0.85"/>
              <stop offset="60%" stop-color="#eab308" stop-opacity="0.75"/>
              <stop offset="100%" stop-color="#ca8a04" stop-opacity="0.85"/>
            </radialGradient>
            <mask id="maskHoles">
              <rect width="1024" height="1024" fill="#ffffff" />
              <!-- Eye holes -->
              <ellipse cx="${model.eyes.left.cx}" cy="${model.eyes.left.cy}" rx="32" ry="18" fill="#000000" />
              <ellipse cx="${model.eyes.right.cx}" cy="${model.eyes.right.cy}" rx="32" ry="18" fill="#000000" />
              <!-- Mouth hole -->
              <ellipse cx="${model.lips.cx}" cy="${model.lips.cy}" rx="50" ry="25" fill="#000000" />
              <!-- Nostrils -->
              <ellipse cx="498" cy="${model.cheeks.left.cy + 10}" rx="18" ry="10" fill="#000000" />
            </mask>
          </defs>
          <path d="M 300 240 C 320 180 680 180 700 240 C 740 400 740 650 640 760 C 580 810 420 810 360 760 C 260 650 260 400 300 240 Z"
                fill="url(#goldMaskGlow)" mask="url(#maskHoles)" style="filter: drop-shadow(0 4px 15px rgba(234, 179, 8, 0.4));" />
        </svg>
      </div>
    `;
  }

  spaLayer.innerHTML = html;
}

// Interactive SPA Action: Pimple Pop
window.popPimple = function(id, x, y, evt) {
  if (evt) evt.stopPropagation();
  saveHistoryState();
  state.spa.poppedPimples[id] = true;
  window.sound.playPop();

  // Burst bubbles/hearts
  createParticleBurst(x, y, '✨');
  renderSpa();

  // Check if all pimples cleared
  const model = MODEL_CONFIGS[state.currentModelId];
  const allPopped = model.acne.every(p => state.spa.poppedPimples[p.id]);
  if (allPopped) {
    setTimeout(() => {
      window.sound.playSuccess();
      showToast('🎉 Todas as espinhas tratadas com sucesso!');
    }, 400);
  }
};

// Interactive SPA: Toggle Cucumbers
window.toggleCucumbers = function() {
  saveHistoryState();
  state.spa.cucumbersPlaced = !state.spa.cucumbersPlaced;
  if (state.spa.cucumbersPlaced) {
    window.sound.playClick();
    showToast('🥒 Rodelas de pepino refrescantes colocadas!');
  } else {
    window.sound.playBrush();
    showToast('Pepinos removidos.');
  }
  renderSpa();
};

// Interactive SPA: Apply & Remove Gold Mask
window.applyGoldMask = function() {
  saveHistoryState();
  state.spa.maskApplied = true;
  window.sound.playSparkle();
  renderSpa();
  showToast('✨ Máscara de Ouro Iluminadora aplicada! Toque no rosto para remover.');
};

window.removeGoldMask = function() {
  saveHistoryState();
  state.spa.maskApplied = false;
  window.sound.playSparkle();
  state.makeup.highlighter = true;
  state.makeup.skinGlow = 1;
  renderSpa();
  renderMakeup();
  showToast('🌟 Pele limpa, ultra radiante e hidratada!');
};

// SPA: Mouse Drag Cleanser Bubbles
let isCleaning = false;
const spaInteractive = document.getElementById('spaInteractiveLayer');

if (spaInteractive) {
  spaInteractive.addEventListener('pointerdown', (e) => {
    if (state.activeMainTab === 'spa' && (state.spa.activeTool === 'foam' || state.spa.activeTool === 'rinse')) {
      isCleaning = true;
      handleCleanPoint(e);
    }
  });

  window.addEventListener('pointermove', (e) => {
    if (isCleaning && state.activeMainTab === 'spa') {
      handleCleanPoint(e);
    }
  });

  window.addEventListener('pointerup', () => {
    isCleaning = false;
  });
}

function handleCleanPoint(e) {
  const rect = spaInteractive.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  if (state.spa.activeTool === 'foam') {
    window.sound.playBrush();
    createSoapBubble(x, y);
  } else if (state.spa.activeTool === 'rinse') {
    window.sound.playSpray();
    // Clear soap bubbles near x,y
    const bubbles = document.querySelectorAll('.soap-bubble');
    bubbles.forEach(b => {
      const bx = parseFloat(b.style.left);
      const by = parseFloat(b.style.top);
      if (Math.hypot(bx - x, by - y) < 60) {
        b.remove();
      }
    });
  }
}

function createSoapBubble(x, y) {
  const b = document.createElement('div');
  b.className = 'soap-bubble';
  const size = Math.random() * 24 + 18;
  b.style.width = size + 'px';
  b.style.height = size + 'px';
  b.style.left = (x - size / 2) + 'px';
  b.style.top = (y - size / 2) + 'px';
  spaInteractive.appendChild(b);

  setTimeout(() => {
    if (b.parentNode) b.remove();
  }, 2200);
}

// -------------------------------------------------------------
// BACKGROUND SCENERY HANDLER
// -------------------------------------------------------------
function updateBackground() {
  const vp = document.getElementById('mirrorViewport');
  if (!vp) return;

  const bg = state.fashion.background;
  if (bg === 'vanity') {
    vp.style.background = 'radial-gradient(circle at 50% 30%, #fff7ed 0%, #fed7aa 60%, #fdba74 100%)';
  } else if (bg === 'redcarpet') {
    vp.style.background = 'radial-gradient(circle at 50% 40%, #7f1d1d 0%, #450a0a 70%, #1c0303 100%)';
  } else if (bg === 'paris_night') {
    vp.style.background = 'linear-gradient(180deg, #09090b 0%, #1e1b4b 60%, #312e81 100%)';
  } else if (bg === 'clouds') {
    vp.style.background = 'linear-gradient(135deg, #fbcfe8 0%, #c4b5fd 50%, #93c5fd 100%)';
  } else if (bg === 'salon') {
    vp.style.background = 'radial-gradient(circle at 50% 30%, #fdf2f8 0%, #fce7f3 50%, #fbcfe8 100%)';
  }
}

// Helper: Colors & Brightness
function getLensColor(name, isDark = false) {
  const colors = {
    sapphire: isDark ? '#1e3a8a' : '#38bdf8',
    emerald: isDark ? '#064e3b' : '#34d399',
    hazel: isDark ? '#78350f' : '#fbbf24',
    violet: isDark ? '#4c1d95' : '#a78bfa',
    crystal_grey: isDark ? '#334155' : '#94a3b8',
    anime_sparkle: isDark ? '#831843' : '#f472b6'
  };
  return colors[name] || '#38bdf8';
}

function adjustBrightness(hex, percent) {
  let num = parseInt(hex.replace('#', ''), 16),
      amt = Math.round(2.55 * percent),
      R = (num >> 16) + amt,
      G = (num >> 8 & 0x00FF) + amt,
      B = (num & 0x0000FF) + amt;
  return '#' + (0x1000000 + (R<255?R<1?0:R:255)*0x10000 + (G<255?G<1?0:G:255)*0x100 + (B<255?B<1?0:B:255)).toString(16).slice(1);
}

function generateGlitter(cx, cy, count) {
  let res = '';
  for (let i = 0; i < count; i++) {
    const rx = cx + (Math.random() - 0.5) * 45;
    const ry = cy + (Math.random() - 0.5) * 20;
    const r = Math.random() * 1.8 + 0.8;
    res += `<circle cx="${rx}" cy="${ry}" r="${r}" fill="#ffffff" opacity="${Math.random() * 0.7 + 0.3}" />`;
  }
  return res;
}

function createParticleBurst(x, y, emoji = '✨') {
  for (let i = 0; i < 6; i++) {
    const p = document.createElement('div');
    p.textContent = emoji;
    p.style.cssText = `
      position: absolute;
      left: ${x}px;
      top: ${y}px;
      font-size: 1.2rem;
      pointer-events: none;
      z-index: 100;
      transition: all 0.5s ease-out;
      transform: translate(0, 0) scale(1);
      opacity: 1;
    `;
    spaInteractive.appendChild(p);

    const angle = (i / 6) * Math.PI * 2;
    const dist = 35 + Math.random() * 25;
    requestAnimationFrame(() => {
      p.style.transform = `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px) scale(0)`;
      p.style.opacity = '0';
    });

    setTimeout(() => p.remove(), 600);
  }
}

// -------------------------------------------------------------
// UI CONTROLLERS & TABS
// -------------------------------------------------------------
function switchMainTab(tab) {
  saveHistoryState();
  state.activeMainTab = tab;
  window.sound.playClick();

  document.querySelectorAll('.cat-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });

  renderDrawerContent();
  renderAll();
}

function switchSubTab(subTab) {
  saveHistoryState();
  state.activeSubTab = subTab;
  window.sound.playClick();
  renderDrawerContent();
}

function switchModel(modelId) {
  saveHistoryState();
  state.currentModelId = modelId;
  window.sound.playClick();

  // Reset acne status for this model
  state.spa.poppedPimples = {};
  state.spa.cucumbersPlaced = false;
  state.spa.maskApplied = false;

  const img = document.getElementById('modelBase');
  if (img) {
    img.style.opacity = '0';
    setTimeout(() => {
      img.src = MODEL_CONFIGS[modelId].image;
      img.onload = () => {
        img.style.opacity = '1';
        renderAll();
      };
    }, 200);
  }

  document.querySelectorAll('.model-pill').forEach(pill => {
    pill.classList.toggle('active', pill.dataset.model === modelId);
  });

  showToast(`Modelo alterada para ${MODEL_CONFIGS[modelId].name}!`);
}

// -------------------------------------------------------------
// DRAWER CONTENT GENERATOR
// -------------------------------------------------------------
function renderDrawerContent() {
  const container = document.getElementById('drawerDynamicArea');
  const subcatScroller = document.getElementById('subcatScroller');
  if (!container) return;

  const tab = state.activeMainTab;

  // 1. TABS: SPA
  if (tab === 'spa') {
    subcatScroller.innerHTML = '';
    subcatScroller.style.display = 'none';

    container.innerHTML = `
      <div class="ctrl-group">
        <div class="ctrl-title">
          <span>Tratamento Facial Relaxante</span>
          <span class="badge">Passo a Passo</span>
        </div>
        <div class="spa-instruction-box">
          <span style="font-size: 1.4rem;">💡</span>
          <span>Selecione uma ferramenta e interaja diretamente com o rosto da modelo no espelho!</span>
        </div>

        <div class="spa-tools-shelf">
          <div class="spa-tool-card ${state.spa.activeTool === 'foam' ? 'active' : ''}" onclick="selectSpaTool('foam')">
            <span class="spa-icon">🫧</span>
            <span>Espuma de Limpeza</span>
          </div>
          <div class="spa-tool-card ${state.spa.activeTool === 'rinse' ? 'active' : ''}" onclick="selectSpaTool('rinse')">
            <span class="spa-icon">🧽</span>
            <span>Enxaguar & Secar</span>
          </div>
          <div class="spa-tool-card ${state.spa.activeTool === 'pimple' ? 'active' : ''}" onclick="selectSpaTool('pimple')">
            <span class="spa-icon">🩹</span>
            <span>Curar Espinhas</span>
          </div>
        </div>

        <div class="spa-tools-shelf" style="margin-top: 10px;">
          <div class="spa-tool-card" onclick="toggleCucumbers()">
            <span class="spa-icon">🥒</span>
            <span>${state.spa.cucumbersPlaced ? 'Remover Pepinos' : 'Pepinos nos Olhos'}</span>
          </div>
          <div class="spa-tool-card" onclick="applyGoldMask()">
            <span class="spa-icon">✨</span>
            <span>Máscara de Ouro</span>
          </div>
          <div class="spa-tool-card" onclick="advanceToMakeup()">
            <span class="spa-icon">💄</span>
            <span>Ir para Make ➔</span>
          </div>
        </div>
      </div>
    `;
    return;
  }

  // SHOW SUBCAT SCROLLER FOR OTHER TABS
  subcatScroller.style.display = 'flex';

  // 2. TABS: MAKEUP
  if (tab === 'makeup') {
    const subcats = [
      { id: 'lipstick', label: 'Lábios & Gloss' },
      { id: 'eyeshadow', label: 'Sombra' },
      { id: 'eyeliner', label: 'Delineador' },
      { id: 'lashes', label: 'Cílios' },
      { id: 'lenses', label: 'Lentes de Contato' },
      { id: 'blush', label: 'Blush & Glow' },
      { id: 'faceart', label: 'Adesivos & Strass' }
    ];

    subcatScroller.innerHTML = subcats.map(s => `
      <button class="subcat-pill ${state.activeSubTab === s.id ? 'active' : ''}" onclick="switchSubTab('${s.id}')">
        ${s.label}
      </button>
    `).join('');

    renderMakeupControls(container);
  }

  // 3. TABS: FASHION & HAIR
  else if (tab === 'fashion') {
    const subcats = [
      { id: 'hair', label: 'Penteados' },
      { id: 'haircolor', label: 'Cor do Cabelo' },
      { id: 'earrings', label: 'Brincos' },
      { id: 'necklace', label: 'Colares' },
      { id: 'accessories', label: 'Acessórios' },
      { id: 'outfits', label: 'Roupas' },
      { id: 'backgrounds', label: 'Cenários' }
    ];

    subcatScroller.innerHTML = subcats.map(s => `
      <button class="subcat-pill ${state.activeSubTab === s.id ? 'active' : ''}" onclick="switchSubTab('${s.id}')">
        ${s.label}
      </button>
    `).join('');

    renderFashionControls(container);
  }

  // 4. TABS: STUDIO & PHOTO
  else if (tab === 'studio') {
    subcatScroller.innerHTML = '';
    subcatScroller.style.display = 'none';
    renderStudioControls(container);
  }
}

// -------------------------------------------------------------
// RENDER SPECIFIC SUB-CATEGORY PANELS
// -------------------------------------------------------------
function renderMakeupControls(container) {
  const sub = state.activeSubTab;
  const mk = state.makeup;
  let html = '';

  // --- LIPS & GLOSS ---
  if (sub === 'lipstick') {
    const lipColors = [
      '#d62858', '#e63946', '#9d0208', '#d90429', '#f72585', '#b5179e', 
      '#7209b7', '#e07a5f', '#c1121f', '#800f2f', '#a37081', '#df7a86',
      '#ff85a1', '#c75146', '#d4a373', '#bb3e03', '#9b2226', '#3d0c11'
    ];

    html = `
      <div class="ctrl-group">
        <div class="ctrl-title">
          <span>Acabamento do Batom</span>
          <span class="badge">${mk.lipstickFinish.toUpperCase()}</span>
        </div>
        <div class="items-grid">
          <div class="item-card ${mk.lipstickFinish === 'matte' ? 'active' : ''}" onclick="setLipFinish('matte')">
            <span class="item-preview">💋</span>
            <span class="item-label">Matte Aveludado</span>
          </div>
          <div class="item-card ${mk.lipstickFinish === 'glossy' ? 'active' : ''}" onclick="setLipFinish('glossy')">
            <span class="item-preview">✨</span>
            <span class="item-label">Gloss Espelhado</span>
          </div>
          <div class="item-card ${mk.lipstickFinish === 'glitter' ? 'active' : ''}" onclick="setLipFinish('glitter')">
            <span class="item-preview">💎</span>
            <span class="item-label">Glitter & Brilho</span>
          </div>
        </div>
      </div>

      <div class="ctrl-group">
        <div class="ctrl-title"><span>Paleta de Cores de Batom</span></div>
        <div class="swatches-grid">
          ${lipColors.map(c => `
            <button class="swatch-btn ${mk.lipstickColor === c ? 'active' : ''}" 
                    style="background: ${c};" 
                    onclick="setLipColor('${c}')">
            </button>
          `).join('')}
        </div>
      </div>

      <div class="ctrl-group">
        <div class="slider-wrap">
          <div class="slider-label">
            <span>Intensidade / Cobertura</span>
            <span>${Math.round(mk.lipstickOpacity * 100)}%</span>
          </div>
          <input type="range" class="styled-slider" min="0" max="1" step="0.05" value="${mk.lipstickOpacity}"
                 oninput="setLipOpacity(this.value)">
        </div>
      </div>
    `;
  }

  // --- EYESHADOW ---
  else if (sub === 'eyeshadow') {
    const shadowColors = [
      '#ff758c', '#e76f51', '#f4a261', '#e9c46a', '#2a9d8f', '#264653',
      '#6a0572', '#ab83a1', '#9d4edd', '#5a189a', '#7b2cbf', '#c77dff',
      '#a5a58d', '#6b705c', '#cb997e', '#ddbea9', '#3d5a80', '#293241'
    ];

    html = `
      <div class="ctrl-group">
        <div class="ctrl-title"><span>Estilo da Sombra</span></div>
        <div class="items-grid">
          <div class="item-card ${mk.eyeshadowStyle === 'soft' ? 'active' : ''}" onclick="setShadowStyle('soft')">
            <span class="item-preview">🌸</span>
            <span class="item-label">Suave / Dia</span>
          </div>
          <div class="item-card ${mk.eyeshadowStyle === 'smoky' ? 'active' : ''}" onclick="setShadowStyle('smoky')">
            <span class="item-preview">🔥</span>
            <span class="item-label">Esfumado Glam</span>
          </div>
          <div class="item-card ${mk.eyeshadowStyle === 'none' ? 'active' : ''}" onclick="setShadowStyle('none')">
            <span class="item-preview">🚫</span>
            <span class="item-label">Sem Sombra</span>
          </div>
        </div>
      </div>

      <div class="ctrl-group">
        <div class="ctrl-title">
          <span>Partículas de Glitter Cintilante</span>
          <span class="badge">${mk.eyeshadowGlitter ? 'ATIVADO' : 'DESATIVADO'}</span>
        </div>
        <button class="tool-action-btn ${mk.eyeshadowGlitter ? 'primary' : ''}" style="width: 100%; justify-content: center;"
                onclick="toggleShadowGlitter()">
          ✨ ${mk.eyeshadowGlitter ? 'Remover Glitter' : 'Adicionar Brilho Shimmer'}
        </button>
      </div>

      <div class="ctrl-group">
        <div class="ctrl-title"><span>Paleta de Cores de Sombra</span></div>
        <div class="swatches-grid">
          ${shadowColors.map(c => `
            <button class="swatch-btn ${mk.eyeshadowColor === c ? 'active' : ''}" 
                    style="background: ${c};" 
                    onclick="setShadowColor('${c}')">
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  // --- EYELINER ---
  else if (sub === 'eyeliner') {
    html = `
      <div class="ctrl-group">
        <div class="ctrl-title"><span>Estilo de Delineado</span></div>
        <div class="items-grid">
          <div class="item-card ${mk.eyelinerStyle === 'wing' ? 'active' : ''}" onclick="setEyelinerStyle('wing')">
            <span class="item-preview">👁️</span>
            <span class="item-label">Gatinho Clássico</span>
          </div>
          <div class="item-card ${mk.eyelinerStyle === 'fox' ? 'active' : ''}" onclick="setEyelinerStyle('fox')">
            <span class="item-preview">🦊</span>
            <span class="item-label">Foxy Eyes Ousado</span>
          </div>
          <div class="item-card ${mk.eyelinerStyle === 'graphic' ? 'active' : ''}" onclick="setEyelinerStyle('graphic')">
            <span class="item-preview">⚡</span>
            <span class="item-label">Delineado Gráfico</span>
          </div>
          <div class="item-card ${mk.eyelinerStyle === 'subtle' ? 'active' : ''}" onclick="setEyelinerStyle('subtle')">
            <span class="item-preview">✍️</span>
            <span class="item-label">Fino Delicado</span>
          </div>
          <div class="item-card ${mk.eyelinerStyle === 'none' ? 'active' : ''}" onclick="setEyelinerStyle('none')">
            <span class="item-preview">🚫</span>
            <span class="item-label">Sem Delineador</span>
          </div>
        </div>
      </div>

      <div class="ctrl-group">
        <div class="ctrl-title"><span>Cor do Delineador</span></div>
        <div class="swatches-grid">
          ${['#1a1016', '#ffffff', '#e5b061', '#ff007f', '#3b82f6', '#4a2810'].map(c => `
            <button class="swatch-btn ${mk.eyelinerColor === c ? 'active' : ''}" 
                    style="background: ${c};" 
                    onclick="setEyelinerColor('${c}')">
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  // --- EYELASHES ---
  else if (sub === 'lashes') {
    html = `
      <div class="ctrl-group">
        <div class="ctrl-title"><span>Cílios Postiços</span></div>
        <div class="items-grid">
          <div class="item-card ${mk.lashesStyle === 'flutter' ? 'active' : ''}" onclick="setLashesStyle('flutter')">
            <span class="item-preview">🦋</span>
            <span class="item-label">Alongado Flutter</span>
          </div>
          <div class="item-card ${mk.lashesStyle === 'volume' ? 'active' : ''}" onclick="setLashesStyle('volume')">
            <span class="item-preview">🖤</span>
            <span class="item-label">Volume Russo</span>
          </div>
          <div class="item-card ${mk.lashesStyle === 'doll' ? 'active' : ''}" onclick="setLashesStyle('doll')">
            <span class="item-preview">🎀</span>
            <span class="item-label">Olhos de Boneca</span>
          </div>
          <div class="item-card ${mk.lashesStyle === 'natural' ? 'active' : ''}" onclick="setLashesStyle('natural')">
            <span class="item-preview">🌿</span>
            <span class="item-label">Natural Curvado</span>
          </div>
          <div class="item-card ${mk.lashesStyle === 'none' ? 'active' : ''}" onclick="setLashesStyle('none')">
            <span class="item-preview">🚫</span>
            <span class="item-label">Sem Cílios</span>
          </div>
        </div>
      </div>
    `;
  }

  // --- CONTACT LENSES ---
  else if (sub === 'lenses') {
    html = `
      <div class="ctrl-group">
        <div class="ctrl-title"><span>Lentes de Contato Coloridas</span></div>
        <div class="items-grid">
          <div class="item-card ${mk.lenses === 'sapphire' ? 'active' : ''}" onclick="setLenses('sapphire')">
            <span class="item-preview">💎</span>
            <span class="item-label">Azul Safira</span>
          </div>
          <div class="item-card ${mk.lenses === 'emerald' ? 'active' : ''}" onclick="setLenses('emerald')">
            <span class="item-preview">💚</span>
            <span class="item-label">Verde Esmeralda</span>
          </div>
          <div class="item-card ${mk.lenses === 'hazel' ? 'active' : ''}" onclick="setLenses('hazel')">
            <span class="item-preview">🍯</span>
            <span class="item-label">Mel Dourado</span>
          </div>
          <div class="item-card ${mk.lenses === 'violet' ? 'active' : ''}" onclick="setLenses('violet')">
            <span class="item-preview">🔮</span>
            <span class="item-label">Violeta Místico</span>
          </div>
          <div class="item-card ${mk.lenses === 'crystal_grey' ? 'active' : ''}" onclick="setLenses('crystal_grey')">
            <span class="item-preview">🌪️</span>
            <span class="item-label">Cinza Cristal</span>
          </div>
          <div class="item-card ${mk.lenses === 'none' ? 'active' : ''}" onclick="setLenses('none')">
            <span class="item-preview">👀</span>
            <span class="item-label">Olhos Naturais</span>
          </div>
        </div>
      </div>
    `;
  }

  // --- BLUSH & GLOW ---
  else if (sub === 'blush') {
    const blushColors = ['#ff5c8a', '#ff70a6', '#ff9770', '#e07a5f', '#f28482', '#b56576', '#d90429'];
    html = `
      <div class="ctrl-group">
        <div class="ctrl-title"><span>Estilo de Aplicação do Blush</span></div>
        <div class="items-grid">
          <div class="item-card ${mk.blushStyle === 'apples' ? 'active' : ''}" onclick="setBlushStyle('apples')">
            <span class="item-preview">🍎</span>
            <span class="item-label">Maçãs do Rosto</span>
          </div>
          <div class="item-card ${mk.blushStyle === 'sunkissed' ? 'active' : ''}" onclick="setBlushStyle('sunkissed')">
            <span class="item-preview">☀️</span>
            <span class="item-label">Sun-kissed / Praia</span>
          </div>
          <div class="item-card ${mk.blushStyle === 'none' ? 'active' : ''}" onclick="setBlushStyle('none')">
            <span class="item-preview">🚫</span>
            <span class="item-label">Sem Blush</span>
          </div>
        </div>
      </div>

      <div class="ctrl-group">
        <div class="ctrl-title"><span>Cor do Blush</span></div>
        <div class="swatches-grid">
          ${blushColors.map(c => `
            <button class="swatch-btn ${mk.blushColor === c ? 'active' : ''}" 
                    style="background: ${c};" 
                    onclick="setBlushColor('${c}')">
            </button>
          `).join('')}
        </div>
      </div>

      <div class="ctrl-group">
        <div class="ctrl-title">
          <span>Iluminador de Diamante</span>
          <span class="badge">${mk.highlighter ? 'BRILHO MÁXIMO' : 'DESATIVADO'}</span>
        </div>
        <button class="tool-action-btn ${mk.highlighter ? 'primary' : ''}" style="width: 100%; justify-content: center;"
                onclick="toggleHighlighter()">
          ✨ ${mk.highlighter ? 'Desativar Iluminador' : 'Ativar Iluminador Cintilante'}
        </button>
      </div>
    `;
  }

  // --- FACE ART & GEMS ---
  else if (sub === 'faceart') {
    html = `
      <div class="ctrl-group">
        <div class="ctrl-title"><span>Adesivos, Sardinhas & Strass</span></div>
        <div class="items-grid">
          <div class="item-card ${mk.faceArt === 'freckles' ? 'active' : ''}" onclick="setFaceArt('freckles')">
            <span class="item-preview">✨</span>
            <span class="item-label">Sardas Fofas</span>
          </div>
          <div class="item-card ${mk.faceArt === 'gems_eyes' ? 'active' : ''}" onclick="setFaceArt('gems_eyes')">
            <span class="item-preview">💎</span>
            <span class="item-label">Strass Euphoria</span>
          </div>
          <div class="item-card ${mk.faceArt === 'heart_stamp' ? 'active' : ''}" onclick="setFaceArt('heart_stamp')">
            <span class="item-preview">💖</span>
            <span class="item-label">Carimbo de Coração</span>
          </div>
          <div class="item-card ${mk.faceArt === 'stars' ? 'active' : ''}" onclick="setFaceArt('stars')">
            <span class="item-preview">⭐</span>
            <span class="item-label">Estrelinhas Glitz</span>
          </div>
          <div class="item-card ${mk.faceArt === 'none' ? 'active' : ''}" onclick="setFaceArt('none')">
            <span class="item-preview">🚫</span>
            <span class="item-label">Nenhum</span>
          </div>
        </div>
      </div>
    `;
  }

  container.innerHTML = html;
}

// -------------------------------------------------------------
// RENDER FASHION CONTROLS (HAIR, JEWELRY, OUTFITS, SCENERY)
// -------------------------------------------------------------
function renderFashionControls(container) {
  const sub = state.activeSubTab;
  const f = state.fashion;
  let html = '';

  // --- HAIRSTYLES ---
  if (sub === 'hair') {
    html = `
      <div class="ctrl-group">
        <div class="ctrl-title"><span>Penteados Modernos</span></div>
        <div class="items-grid">
          <div class="item-card ${f.hairStyle === 'glam_waves' ? 'active' : ''}" onclick="setHairStyle('glam_waves')">
            <span class="item-preview">🌊</span>
            <span class="item-label">Ondas Glamour</span>
          </div>
          <div class="item-card ${f.hairStyle === 'high_bun' ? 'active' : ''}" onclick="setHairStyle('high_bun')">
            <span class="item-preview">👑</span>
            <span class="item-label">Coque Alto Chique</span>
          </div>
          <div class="item-card ${f.hairStyle === 'chic_bob' ? 'active' : ''}" onclick="setHairStyle('chic_bob')">
            <span class="item-preview">💇‍♀️</span>
            <span class="item-label">Chanel com Franja</span>
          </div>
          <div class="item-card ${f.hairStyle === 'long_bangs' ? 'active' : ''}" onclick="setHairStyle('long_bangs')">
            <span class="item-preview">✨</span>
            <span class="item-label">Liso Longo & Franja</span>
          </div>
          <div class="item-card ${f.hairStyle === 'afro_puffs' ? 'active' : ''}" onclick="setHairStyle('afro_puffs')">
            <span class="item-preview">🎀</span>
            <span class="item-label">Afro Puffs Dourados</span>
          </div>
          <div class="item-card ${f.hairStyle === 'none' ? 'active' : ''}" onclick="setHairStyle('none')">
            <span class="item-preview">🧖‍♀️</span>
            <span class="item-label">Faixa SPA Natural</span>
          </div>
        </div>
      </div>
    `;
  }

  // --- HAIR COLOR ---
  else if (sub === 'haircolor') {
    const hairColors = [
      '#3a2012', '#1a1016', '#d4a373', '#fef08a', '#9a3412', '#b91c1c', 
      '#ec4899', '#a855f7', '#3b82f6', '#0d9488', '#e2e8f0', '#78350f'
    ];
    html = `
      <div class="ctrl-group">
        <div class="ctrl-title"><span>Coloração de Cabelo</span></div>
        <div class="swatches-grid">
          ${hairColors.map(c => `
            <button class="swatch-btn ${f.hairColor === c ? 'active' : ''}" 
                    style="background: ${c};" 
                    onclick="setHairColor('${c}')">
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  // --- EARRINGS ---
  else if (sub === 'earrings') {
    html = `
      <div class="ctrl-group">
        <div class="ctrl-title"><span>Brincos de Joalheria</span></div>
        <div class="items-grid">
          <div class="item-card ${f.jewelryEarrings === 'diamond_drops' ? 'active' : ''}" onclick="setEarrings('diamond_drops')">
            <span class="item-preview">💎</span>
            <span class="item-label">Gota de Diamante</span>
          </div>
          <div class="item-card ${f.jewelryEarrings === 'gold_hoops' ? 'active' : ''}" onclick="setEarrings('gold_hoops')">
            <span class="item-preview">🟡</span>
            <span class="item-label">Argolas de Ouro</span>
          </div>
          <div class="item-card ${f.jewelryEarrings === 'pearl_studs' ? 'active' : ''}" onclick="setEarrings('pearl_studs')">
            <span class="item-preview">⚪</span>
            <span class="item-label">Pérolas Reais</span>
          </div>
          <div class="item-card ${f.jewelryEarrings === 'none' ? 'active' : ''}" onclick="setEarrings('none')">
            <span class="item-preview">🚫</span>
            <span class="item-label">Sem Brincos</span>
          </div>
        </div>
      </div>
    `;
  }

  // --- NECKLACE ---
  else if (sub === 'necklace') {
    html = `
      <div class="ctrl-group">
        <div class="ctrl-title"><span>Colares & Gargantilhas</span></div>
        <div class="items-grid">
          <div class="item-card ${f.jewelryNecklace === 'diamond_choker' ? 'active' : ''}" onclick="setNecklace('diamond_choker')">
            <span class="item-preview">✨</span>
            <span class="item-label">Choker Diamante</span>
          </div>
          <div class="item-card ${f.jewelryNecklace === 'pearl_strand' ? 'active' : ''}" onclick="setNecklace('pearl_strand')">
            <span class="item-preview">📿</span>
            <span class="item-label">Colar de Pérolas</span>
          </div>
          <div class="item-card ${f.jewelryNecklace === 'gold_chains' ? 'active' : ''}" onclick="setNecklace('gold_chains')">
            <span class="item-preview">🥇</span>
            <span class="item-label">Correntes Douradas</span>
          </div>
          <div class="item-card ${f.jewelryNecklace === 'none' ? 'active' : ''}" onclick="setNecklace('none')">
            <span class="item-preview">🚫</span>
            <span class="item-label">Sem Colar</span>
          </div>
        </div>
      </div>
    `;
  }

  // --- HAIR ACCESSORIES ---
  else if (sub === 'accessories') {
    html = `
      <div class="ctrl-group">
        <div class="ctrl-title"><span>Tiaras & Óculos de Sol</span></div>
        <div class="items-grid">
          <div class="item-card ${f.hairAccessory === 'princess_tiara' ? 'active' : ''}" onclick="setHairAccessory('princess_tiara')">
            <span class="item-preview">👑</span>
            <span class="item-label">Coroa de Princesa</span>
          </div>
          <div class="item-card ${f.hairAccessory === 'sunglasses' ? 'active' : ''}" onclick="setHairAccessory('sunglasses')">
            <span class="item-preview">🕶️</span>
            <span class="item-label">Óculos de Sol Fashion</span>
          </div>
          <div class="item-card ${f.hairAccessory === 'none' ? 'active' : ''}" onclick="setHairAccessory('none')">
            <span class="item-preview">🚫</span>
            <span class="item-label">Sem Acessório</span>
          </div>
        </div>
      </div>
    `;
  }

  // --- OUTFITS ---
  else if (sub === 'outfits') {
    html = `
      <div class="ctrl-group">
        <div class="ctrl-title"><span>Looks & Roupas de Gala</span></div>
        <div class="items-grid">
          <div class="item-card ${f.outfit === 'red_gown' ? 'active' : ''}" onclick="setOutfit('red_gown')">
            <span class="item-preview">💃</span>
            <span class="item-label">Vestido Tapete Vermelho</span>
          </div>
          <div class="item-card ${f.outfit === 'pink_sequins' ? 'active' : ''}" onclick="setOutfit('pink_sequins')">
            <span class="item-preview">💖</span>
            <span class="item-label">Top Paetê Rosa Barbie</span>
          </div>
          <div class="item-card ${f.outfit === 'chic_blazer' ? 'active' : ''}" onclick="setOutfit('chic_blazer')">
            <span class="item-preview">🖤</span>
            <span class="item-label">Blazer Veludo Chic</span>
          </div>
          <div class="item-card ${f.outfit === 'pearl_corset' ? 'active' : ''}" onclick="setOutfit('pearl_corset')">
            <span class="item-preview">🤍</span>
            <span class="item-label">Corset de Pérolas</span>
          </div>
          <div class="item-card ${f.outfit === 'robe' ? 'active' : ''}" onclick="setOutfit('robe')">
            <span class="item-preview">🧖‍♀️</span>
            <span class="item-label">Roupão SPA Clean</span>
          </div>
        </div>
      </div>
    `;
  }

  // --- BACKGROUNDS ---
  else if (sub === 'backgrounds') {
    html = `
      <div class="ctrl-group">
        <div class="ctrl-title"><span>Cenários de Fundo</span></div>
        <div class="items-grid">
          <div class="item-card ${f.background === 'vanity' ? 'active' : ''}" onclick="setBackground('vanity')">
            <span class="item-preview">💡</span>
            <span class="item-label">Camarim Hollywood</span>
          </div>
          <div class="item-card ${f.background === 'redcarpet' ? 'active' : ''}" onclick="setBackground('redcarpet')">
            <span class="item-preview">🌟</span>
            <span class="item-label">Tapete Vermelho Gala</span>
          </div>
          <div class="item-card ${f.background === 'paris_night' ? 'active' : ''}" onclick="setBackground('paris_night')">
            <span class="item-preview">🌃</span>
            <span class="item-label">Noite em Paris</span>
          </div>
          <div class="item-card ${f.background === 'clouds' ? 'active' : ''}" onclick="setBackground('clouds')">
            <span class="item-preview">☁️</span>
            <span class="item-label">Pôr do Sol Pastel</span>
          </div>
          <div class="item-card ${f.background === 'salon' ? 'active' : ''}" onclick="setBackground('salon')">
            <span class="item-preview">🌸</span>
            <span class="item-label">Studio Aesthetic</span>
          </div>
        </div>
      </div>
    `;
  }

  container.innerHTML = html;
}

// -------------------------------------------------------------
// RENDER STUDIO & PHOTO SHOOT CONTROLS
// -------------------------------------------------------------
function renderStudioControls(container) {
  html = `
    <div class="ctrl-group">
      <div class="ctrl-title">
        <span>Estúdio Fotográfico de Capa</span>
        <span class="badge">Pronto para Foto</span>
      </div>

      <div class="spa-instruction-box" style="background: #fff7ed; border-color: #fdba74; color: #9a3412;">
        <span style="font-size: 1.4rem;">📸</span>
        <span>A transformação está impecável! Você pode comparar o Antes & Depois ou baixar a foto oficial com moldura de revista!</span>
      </div>

      <div style="display: flex; flex-direction: column; gap: 12px; margin-top: 8px;">
        <button class="tool-action-btn primary" style="padding: 14px; font-size: 1rem; justify-content: center;"
                onclick="takeStudioPhoto()">
          📸 Tirar Foto & Baixar em Alta Resolução
        </button>

        <button class="tool-action-btn" style="padding: 14px; font-size: 0.95rem; justify-content: center;"
                onclick="openCompareModal()">
          🔄 Ver Comparação Antes & Depois (Slider)
        </button>

        <button class="tool-action-btn" style="padding: 12px; font-size: 0.9rem; justify-content: center;"
                onclick="applyRandomLook()">
          🎲 Gerar Look Surpresa Aleatório!
        </button>
      </div>
    </div>
  `;
  container.innerHTML = html;
}

// -------------------------------------------------------------
// EVENT HANDLERS & STATE MUTATORS
// -------------------------------------------------------------
window.selectSpaTool = function(tool) {
  state.spa.activeTool = tool;
  window.sound.playClick();
  renderDrawerContent();
  showToast(`Ferramenta selecionada: ${tool === 'foam' ? 'Espuma de Limpeza' : (tool === 'rinse' ? 'Enxágue' : 'Cura de Espinhas')}`);
};

window.advanceToMakeup = function() {
  switchMainTab('makeup');
  showToast('💄 Hora da maquiagem glamour!');
};

// Makeup Setters
window.setLipColor = function(c) {
  saveHistoryState();
  state.makeup.lipstickColor = c;
  window.sound.playLipstick();
  renderMakeup();
  renderDrawerContent();
};

window.setLipFinish = function(f) {
  saveHistoryState();
  state.makeup.lipstickFinish = f;
  window.sound.playClick();
  renderMakeup();
  renderDrawerContent();
};

window.setLipOpacity = function(v) {
  state.makeup.lipstickOpacity = parseFloat(v);
  renderMakeup();
};

window.setShadowColor = function(c) {
  saveHistoryState();
  state.makeup.eyeshadowColor = c;
  window.sound.playBrush();
  renderMakeup();
  renderDrawerContent();
};

window.setShadowStyle = function(s) {
  saveHistoryState();
  state.makeup.eyeshadowStyle = s;
  window.sound.playClick();
  renderMakeup();
  renderDrawerContent();
};

window.toggleShadowGlitter = function() {
  saveHistoryState();
  state.makeup.eyeshadowGlitter = !state.makeup.eyeshadowGlitter;
  window.sound.playSparkle();
  renderMakeup();
  renderDrawerContent();
};

window.setEyelinerStyle = function(s) {
  saveHistoryState();
  state.makeup.eyelinerStyle = s;
  window.sound.playClick();
  renderMakeup();
  renderDrawerContent();
};

window.setEyelinerColor = function(c) {
  saveHistoryState();
  state.makeup.eyelinerColor = c;
  window.sound.playClick();
  renderMakeup();
  renderDrawerContent();
};

window.setLashesStyle = function(s) {
  saveHistoryState();
  state.makeup.lashesStyle = s;
  window.sound.playClick();
  renderMakeup();
  renderDrawerContent();
};

window.setLenses = function(l) {
  saveHistoryState();
  state.makeup.lenses = l;
  window.sound.playClick();
  renderMakeup();
  renderDrawerContent();
};

window.setBlushColor = function(c) {
  saveHistoryState();
  state.makeup.blushColor = c;
  window.sound.playBrush();
  renderMakeup();
  renderDrawerContent();
};

window.setBlushStyle = function(s) {
  saveHistoryState();
  state.makeup.blushStyle = s;
  window.sound.playClick();
  renderMakeup();
  renderDrawerContent();
};

window.toggleHighlighter = function() {
  saveHistoryState();
  state.makeup.highlighter = !state.makeup.highlighter;
  window.sound.playSparkle();
  renderMakeup();
  renderDrawerContent();
};

window.setFaceArt = function(art) {
  saveHistoryState();
  state.makeup.faceArt = art;
  window.sound.playSparkle();
  renderMakeup();
  renderDrawerContent();
};

// Fashion Setters
window.setHairStyle = function(h) {
  saveHistoryState();
  state.fashion.hairStyle = h;
  window.sound.playBrush();
  renderHair();
  renderDrawerContent();
};

window.setHairColor = function(c) {
  saveHistoryState();
  state.fashion.hairColor = c;
  window.sound.playClick();
  renderHair();
  renderDrawerContent();
};

window.setEarrings = function(e) {
  saveHistoryState();
  state.fashion.jewelryEarrings = e;
  window.sound.playSparkle();
  renderAccessories();
  renderDrawerContent();
};

window.setNecklace = function(n) {
  saveHistoryState();
  state.fashion.jewelryNecklace = n;
  window.sound.playSparkle();
  renderAccessories();
  renderDrawerContent();
};

window.setHairAccessory = function(a) {
  saveHistoryState();
  state.fashion.hairAccessory = a;
  window.sound.playSparkle();
  renderAccessories();
  renderDrawerContent();
};

window.setOutfit = function(o) {
  saveHistoryState();
  state.fashion.outfit = o;
  window.sound.playClick();
  renderAccessories();
  renderDrawerContent();
};

window.setBackground = function(b) {
  saveHistoryState();
  state.fashion.background = b;
  window.sound.playClick();
  updateBackground();
  renderDrawerContent();
};

// Random Look Generator
window.applyRandomLook = function() {
  saveHistoryState();
  const lipColors = ['#d62858', '#e63946', '#f72585', '#b5179e', '#e07a5f', '#ff85a1'];
  const shadows = ['#ff758c', '#e76f51', '#9d4edd', '#2a9d8f', '#a5a58d'];
  const hairStyles = ['glam_waves', 'high_bun', 'chic_bob', 'long_bangs', 'afro_puffs'];
  const hairColors = ['#3a2012', '#d4a373', '#fef08a', '#9a3412', '#ec4899', '#78350f'];
  const outfits = ['red_gown', 'pink_sequins', 'chic_blazer', 'pearl_corset'];

  state.makeup.lipstickColor = lipColors[Math.floor(Math.random() * lipColors.length)];
  state.makeup.lipstickFinish = Math.random() > 0.5 ? 'glossy' : 'matte';
  state.makeup.eyeshadowColor = shadows[Math.floor(Math.random() * shadows.length)];
  state.makeup.eyeshadowStyle = 'smoky';
  state.makeup.eyeshadowGlitter = Math.random() > 0.5;
  state.makeup.eyelinerStyle = 'wing';
  state.makeup.lashesStyle = 'volume';
  state.makeup.lenses = ['sapphire', 'emerald', 'hazel', 'crystal_grey'][Math.floor(Math.random() * 4)];
  state.makeup.highlighter = true;
  state.fashion.hairStyle = hairStyles[Math.floor(Math.random() * hairStyles.length)];
  state.fashion.hairColor = hairColors[Math.floor(Math.random() * hairColors.length)];
  state.fashion.outfit = outfits[Math.floor(Math.random() * outfits.length)];
  state.fashion.jewelryEarrings = 'diamond_drops';
  state.fashion.jewelryNecklace = 'diamond_choker';

  window.sound.playSparkle();
  renderAll();
  renderDrawerContent();
  showToast('✨ Look surpresa criado com sucesso!');
};

// Reset Look
window.resetAll = function() {
  saveHistoryState();
  state.makeup = {
    skinTone: 'original',
    lenses: 'none',
    eyeshadowColor: '#ff758c',
    eyeshadowStyle: 'none',
    eyeshadowGlitter: false,
    eyeshadowOpacity: 0.65,
    eyelinerStyle: 'none',
    eyelinerColor: '#1a1016',
    lashesStyle: 'none',
    browsColor: '#4a2e2b',
    browsStyle: 'none',
    blushColor: '#ff5c8a',
    blushStyle: 'none',
    blushOpacity: 0.45,
    highlighter: false,
    lipstickColor: '#d62858',
    lipstickFinish: 'matte',
    lipstickOpacity: 0,
    lipLiner: false,
    faceArt: 'none'
  };
  state.fashion = {
    hairStyle: 'none',
    hairColor: '#3a2012',
    jewelryEarrings: 'none',
    jewelryNecklace: 'none',
    hairAccessory: 'none',
    outfit: 'robe',
    background: 'vanity'
  };
  state.spa.poppedPimples = {};
  state.spa.cucumbersPlaced = false;
  state.spa.maskApplied = false;

  window.sound.playClick();
  renderAll();
  renderDrawerContent();
  showToast('Makeup resetada ao estado natural.');
};

// -------------------------------------------------------------
// PHOTO STUDIO & CAMERA FLASH & PNG DOWNLOAD
// -------------------------------------------------------------
window.takeStudioPhoto = function() {
  window.sound.playShutter();

  // Flash animation
  const flash = document.getElementById('cameraFlash');
  if (flash) {
    flash.classList.add('active');
    setTimeout(() => flash.classList.remove('active'), 120);
  }

  // Render high-res snapshot
  exportCompositeImage();
};

function exportCompositeImage() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  const baseImg = document.getElementById('modelBase');
  if (!baseImg) return;

  // 1. Draw base photo
  ctx.drawImage(baseImg, 0, 0, 1024, 1024);

  // 2. Composite SVG layers
  const svgLayers = ['makeupSvg', 'hairSvg', 'accessoriesSvg'];
  let loadedCount = 0;

  svgLayers.forEach(id => {
    const svgEl = document.getElementById(id);
    if (!svgEl) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.drawImage(img, 0, 0, 1024, 1024);
      URL.revokeObjectURL(url);
      loadedCount++;
      if (loadedCount === svgLayers.length) {
        finalizePhotoExport(canvas);
      }
    };
    img.src = url;
  });
}

function finalizePhotoExport(srcCanvas) {
  // Create beautiful Polaroid card canvas
  const cardCanvas = document.createElement('canvas');
  cardCanvas.width = 1080;
  cardCanvas.height = 1350;
  const ctx = cardCanvas.getContext('2d');

  // Background card
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1080, 1350);

  // Border & subtle drop shadow frame
  ctx.strokeStyle = '#f1e2e7';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 1060, 1330);

  // Draw model photo centered at top
  ctx.drawImage(srcCanvas, 60, 60, 960, 960);

  // Photo border
  ctx.strokeStyle = '#ebd0d9';
  ctx.lineWidth = 3;
  ctx.strokeRect(60, 60, 960, 960);

  // Magazine / Glamour Signature
  ctx.fillStyle = '#2c1a24';
  ctx.font = 'bold 56px "Playfair Display", serif';
  ctx.textAlign = 'center';
  const title = document.getElementById('photoCustomTitle') ? document.getElementById('photoCustomTitle').value : 'Kamilly Luiza Glamour';
  ctx.fillText(title || 'Kamilly Luiza: Glamour Look', 540, 1120);

  // Subtitle / Date
  ctx.fillStyle = '#ff5277';
  ctx.font = '600 28px "Outfit", sans-serif';
  ctx.fillText('✨ STUDIO DE MAQUIAGEM & BELEZA ✨', 540, 1180);

  ctx.fillStyle = '#8c707d';
  ctx.font = '22px "Outfit", sans-serif';
  const today = new Date().toLocaleDateString('pt-BR');
  ctx.fillText(`Edição Oficial de Moda • ${today}`, 540, 1230);

  // Trigger Download
  const link = document.createElement('a');
  link.download = `kamilly-luiza-makeover-${Date.now()}.png`;
  link.href = cardCanvas.toDataURL('image/png');
  link.click();

  window.sound.playSuccess();
  showToast('🌟 Foto salva e baixada com sucesso no seu computador!');
}

// -------------------------------------------------------------
// BEFORE & AFTER COMPARISON MODAL & SLIDER
// -------------------------------------------------------------
window.openCompareModal = function() {
  window.sound.playClick();
  const modal = document.getElementById('compareModal');
  if (!modal) return;

  const beforeImg = document.getElementById('compareBeforeImg');
  const model = MODEL_CONFIGS[state.currentModelId];
  if (beforeImg) beforeImg.src = model.image;

  // Render current composite to After image
  const afterCanvas = document.createElement('canvas');
  afterCanvas.width = 800;
  afterCanvas.height = 800;
  const ctx = afterCanvas.getContext('2d');
  const baseImg = document.getElementById('modelBase');
  ctx.drawImage(baseImg, 0, 0, 800, 800);

  const svgLayers = ['makeupSvg', 'hairSvg', 'accessoriesSvg'];
  let count = 0;
  svgLayers.forEach(id => {
    const svgEl = document.getElementById(id);
    if (!svgEl) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, 800, 800);
      URL.revokeObjectURL(url);
      count++;
      if (count === svgLayers.length) {
        const afterImg = document.getElementById('compareAfterImg');
        if (afterImg) afterImg.src = afterCanvas.toDataURL();
        modal.classList.add('open');
      }
    };
    img.src = url;
  });
};

window.closeCompareModal = function() {
  window.sound.playClick();
  const modal = document.getElementById('compareModal');
  if (modal) modal.classList.remove('open');
};

// Compare Slider Dragging
let isDraggingCompare = false;

function initCompareSlider() {
  const container = document.getElementById('compareContainer');
  const overlay = document.getElementById('compareOverlay');
  const handle = document.getElementById('compareHandle');
  if (!container || !overlay || !handle) return;

  const updateSplit = (clientX) => {
    const rect = container.getBoundingClientRect();
    let posX = clientX - rect.left;
    if (posX < 0) posX = 0;
    if (posX > rect.width) posX = rect.width;
    const pct = (posX / rect.width) * 100;
    overlay.style.width = pct + '%';
    handle.style.left = pct + '%';
  };

  container.addEventListener('pointerdown', (e) => {
    isDraggingCompare = true;
    updateSplit(e.clientX);
  });

  window.addEventListener('pointermove', (e) => {
    if (isDraggingCompare) updateSplit(e.clientX);
  });

  window.addEventListener('pointerup', () => {
    isDraggingCompare = false;
  });
}

// -------------------------------------------------------------
// TOAST NOTIFICATIONS & AUDIO TOGGLES
// -------------------------------------------------------------
function showToast(msg) {
  const t = document.getElementById('toastMsg');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2600);
}

// BGM & Sound Mute Toggles
window.toggleBGM = function() {
  const btn = document.getElementById('bgmToggleBtn');
  const isPlaying = window.sound.toggleBGM();
  if (btn) {
    btn.classList.toggle('active', isPlaying);
    btn.innerHTML = isPlaying ? '🎵' : '🔇';
    btn.title = isPlaying ? 'Música: Ligada' : 'Música: Desligada';
  }
  showToast(isPlaying ? '🎵 Música Lo-Fi Relaxante Ligada' : 'Música Desligada');
};

// -------------------------------------------------------------
// INITIALIZATION
// -------------------------------------------------------------
window.addEventListener('DOMContentLoaded', () => {
  renderDrawerContent();
  renderAll();
  initCompareSlider();

  // Vanity bulb ambient twinkle
  const bulbs = document.querySelectorAll('.vanity-bulb');
  setInterval(() => {
    const randomBulb = bulbs[Math.floor(Math.random() * bulbs.length)];
    if (randomBulb) {
      randomBulb.style.opacity = (Math.random() * 0.3 + 0.7).toString();
    }
  }, 400);
});
