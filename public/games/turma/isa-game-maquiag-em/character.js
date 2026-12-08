// Motor de Renderização Vetorial da Modelo Glam Fashion Studio
// Sistema de camadas SVG de alta definição com gradientes, efeitos e shaders de maquiagem

const SKIN_TONES = [
    { id: 'porcelain', name: 'Porcelana', base: '#fdf0ea', shadow: '#eecbc0', contour: '#d9a89b', blushBase: '#e5989b' },
    { id: 'fair', name: 'Claro Bege', base: '#fae3d9', shadow: '#e8c4b8', contour: '#cfa293', blushBase: '#de8985' },
    { id: 'medium', name: 'Médio Dourado', base: '#ebbe9b', shadow: '#cf9e78', contour: '#b07954', blushBase: '#c96f61' },
    { id: 'tan', name: 'Bronze Quente', base: '#d1976a', shadow: '#b27749', contour: '#8e562d', blushBase: '#ab5345' },
    { id: 'deep', name: 'Caramelo Intenso', base: '#995d3a', shadow: '#774223', contour: '#562c13', blushBase: '#873429' },
    { id: 'espresso', name: 'Ébano Radiante', base: '#5a3622', shadow: '#402313', contour: '#2d160a', blushBase: '#5e1e17' }
];

const EYE_COLORS = [
    { id: 'amber', name: 'Castanho Mel', primary: '#8d5b28', secondary: '#c98a3c', dark: '#42250d' },
    { id: 'emerald', name: 'Verde Esmeralda', primary: '#2d7a4f', secondary: '#52b788', dark: '#143d25' },
    { id: 'sapphire', name: 'Azul Safira', primary: '#2b6cb0', secondary: '#63b3ed', dark: '#1a365d' },
    { id: 'violet', name: 'Ametista Glam', primary: '#6b46c1', secondary: '#b794f4', dark: '#321a60' },
    { id: 'hazel', name: 'Avelã & Ouro', primary: '#706429', secondary: '#d69e2e', dark: '#3b3310' },
    { id: 'obsidian', name: 'Preto Ônix', primary: '#2d3748', secondary: '#4a5568', dark: '#111317' }
];

const HAIR_STYLES = [
    { id: 'waves', name: 'Ondulado Glam' },
    { id: 'glamBun', name: 'Coque de Gala' },
    { id: 'straight', name: 'Liso Sedoso' },
    { id: 'bob', name: 'Bob Moderno' },
    { id: 'curls', name: 'Cachos Volumosos' },
    { id: 'ponytail', name: 'Rabo de Cavalo Alto' }
];

const HAIR_COLORS = [
    { id: 'noir', name: 'Preto Ébano', base: '#151515', highlight: '#3a3a3a' },
    { id: 'chocolate', name: 'Castanho Chocolate', base: '#3d2314', highlight: '#6e432a' },
    { id: 'honey', name: 'Loiro Mel', base: '#b58941', highlight: '#e2ba6f' },
    { id: 'platinum', name: 'Loiro Platinado', base: '#dfd7cc', highlight: '#fff9f0' },
    { id: 'copper', name: 'Ruivo Cobre', base: '#993d19', highlight: '#d96c3d' },
    { id: 'roseGold', name: 'Rosa Pastel Chic', base: '#b8607e', highlight: '#f3a9bf' },
    { id: 'burgundy', name: 'Vinho Marsala', base: '#541527', highlight: '#8a2745' }
];

class CharacterRenderer {
    constructor() {
        this.defaultState = {
            model: 'real', // 'real' = foto realista | 'ilustrada' = boneca vetorial
            skinTone: 'fair',
            eyeColor: 'amber',
            eyebrows: { style: 'arched', color: '#3d2314' },
            eyeshadow: { style: 'glamWing', primary: '#b83280', secondary: '#ecc94b', glitter: true, intensity: 0.9 },
            eyeliner: { style: 'cat', color: '#111111' },
            lashes: { style: 'glam' },
            blush: { color: '#f56565', intensity: 0.7, placement: 'cheeks' },
            highlighter: { color: '#fff8db', intensity: 0.8 },
            lips: { color: '#c53030', finish: 'gloss', ombreColor: '#fbb6ce' },
            faceGems: { style: 'freckles' },
            hair: { style: 'waves', color: '#3d2314' },
            accessories: { earrings: 'goldHoops', necklace: 'goldChain', glasses: 'none', hairclip: 'none' },
            outfit: { style: 'galaDress', color: '#800020' },
            background: { theme: 'vanity' }
        };

        this.state = JSON.parse(JSON.stringify(this.defaultState));
    }

    reset() {
        this.state = JSON.parse(JSON.stringify(this.defaultState));
    }

    clearMakeup() {
        this.state.eyeshadow = { style: 'none', primary: '#e28743', secondary: '#ecc94b', glitter: false, intensity: 0 };
        this.state.eyeliner = { style: 'none', color: '#111111' };
        this.state.lashes = { style: 'natural' };
        this.state.blush = { color: '#f56565', intensity: 0, placement: 'cheeks' };
        this.state.highlighter = { color: '#fff8db', intensity: 0 };
        this.state.lips = { color: '#e8a598', finish: 'matte', ombreColor: '#fff' };
        this.state.faceGems = { style: 'none' };
    }

    getSkinObj() {
        return SKIN_TONES.find(s => s.id === this.state.skinTone) || SKIN_TONES[1];
    }

    getEyeObj() {
        return EYE_COLORS.find(e => e.id === this.state.eyeColor) || EYE_COLORS[0];
    }

    getHairObj() {
        const found = HAIR_COLORS.find(h => h.base === this.state.hair.color);
        if (found) return found;
        return { base: this.state.hair.color, highlight: '#ffffff88' };
    }

    // Gera o SVG completo de renderização
    renderSVG() {
        const skin = this.getSkinObj();
        const eye = this.getEyeObj();
        const hair = this.getHairObj();
        const s = this.state;

        return `
        <svg id="glam-svg" viewBox="0 0 650 820" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <!-- Filtros para Blur e Glow -->
                <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
                <filter id="blushBlur" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="16" />
                </filter>
                <filter id="shadowBlur" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="7" />
                </filter>
                <filter id="lipGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="2.5" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>

                <!-- Gradientes da Pele -->
                <linearGradient id="skinGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="${skin.base}" />
                    <stop offset="70%" stop-color="${skin.base}" />
                    <stop offset="100%" stop-color="${skin.shadow}" />
                </linearGradient>

                <linearGradient id="neckGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="${skin.shadow}" />
                    <stop offset="35%" stop-color="${skin.base}" />
                    <stop offset="100%" stop-color="${skin.contour}" />
                </linearGradient>

                <!-- Gradiente de Cabelo -->
                <linearGradient id="hairGrad" x1="0%" y1="0%" x2="70%" y2="100%">
                    <stop offset="0%" stop-color="${hair.highlight}" />
                    <stop offset="50%" stop-color="${hair.base}" />
                    <stop offset="100%" stop-color="${hair.base}" />
                </linearGradient>

                <!-- Gradiente da Íris -->
                <radialGradient id="irisGrad" cx="40%" cy="40%" r="55%">
                    <stop offset="0%" stop-color="${eye.secondary}" />
                    <stop offset="65%" stop-color="${eye.primary}" />
                    <stop offset="100%" stop-color="${eye.dark}" />
                </radialGradient>

                <!-- Gradientes de Sombra dos Olhos -->
                <linearGradient id="shadowGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stop-color="${s.eyeshadow.primary}" stop-opacity="${s.eyeshadow.intensity}" />
                    <stop offset="75%" stop-color="${s.eyeshadow.secondary}" stop-opacity="${s.eyeshadow.intensity * 0.85}" />
                    <stop offset="100%" stop-color="${s.eyeshadow.secondary}" stop-opacity="0" />
                </linearGradient>

                <radialGradient id="haloGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="${s.eyeshadow.secondary}" stop-opacity="${s.eyeshadow.intensity}" />
                    <stop offset="70%" stop-color="${s.eyeshadow.primary}" stop-opacity="${s.eyeshadow.intensity * 0.9}" />
                    <stop offset="100%" stop-color="${s.eyeshadow.primary}" stop-opacity="0" />
                </radialGradient>

                <!-- Batom Finish: Gloss Highlight -->
                <linearGradient id="glossGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="#ffffff" stop-opacity="0.85" />
                    <stop offset="60%" stop-color="#ffffff" stop-opacity="0.1" />
                    <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
                </linearGradient>

                <!-- Batom Ombre -->
                <radialGradient id="lipOmbre" cx="50%" cy="45%" r="55%">
                    <stop offset="0%" stop-color="${s.lips.finish === 'ombre' ? s.lips.ombreColor : s.lips.color}" />
                    <stop offset="70%" stop-color="${s.lips.color}" />
                    <stop offset="100%" stop-color="${s.lips.color}" />
                </radialGradient>

                <!-- Padrão de Glitter -->
                <pattern id="glitterPattern" width="12" height="12" patternUnits="userSpaceOnUse">
                    <circle cx="2" cy="2" r="0.9" fill="#ffffff" opacity="0.95" />
                    <circle cx="7" cy="5" r="1.2" fill="#fff7b2" opacity="0.9" />
                    <circle cx="10" cy="10" r="0.8" fill="#ffffff" opacity="0.9" />
                    <circle cx="4" cy="9" r="1.1" fill="#ffe2f3" opacity="0.85" />
                </pattern>

                <!-- ClipPaths dos Olhos -->
                <clipPath id="leftEyeClip">
                    <path d="M232 292 C252 274 288 274 308 292 C288 308 252 308 232 292 Z" />
                </clipPath>
                <clipPath id="rightEyeClip">
                    <path d="M342 292 C362 274 398 274 418 292 C398 308 362 308 342 292 Z" />
                </clipPath>
            </defs>

            <!-- 1. CAMADA DE CENÁRIO (BACKGROUND) -->
            ${this.renderBackground()}

            <!-- 2. CABELO - PARTE DE TRÁS -->
            ${this.renderHairBack()}

            <!-- 3. PESCOÇO, CLAVÍCULA E CORPO -->
            ${this.renderBody(skin)}

            <!-- 4. ROUPA / DECOTE -->
            ${this.renderOutfit()}

            <!-- 5. CABEÇA / BASE DO ROSTO -->
            ${this.renderHead(skin)}

            <!-- 6. ORELHAS & BRINCOS -->
            ${this.renderEars(skin)}
            ${this.renderEarrings()}

            <!-- 7. CONTORNO DO NARIZ E ROSTO -->
            ${this.renderContours(skin)}

            <!-- 8. BLUSH & ILUMINADOR -->
            ${this.renderBlush()}
            ${this.renderHighlighter()}

            <!-- 9. SARDAS / CRISTAIS / PINTA DE BELEZA -->
            ${this.renderFaceGems()}

            <!-- 10. OLHOS (ESCLERA, ÍRIS, BRILHOS) -->
            ${this.renderEyes()}

            <!-- 11. SOMBRAS DE OLHO -->
            ${this.renderEyeshadow()}

            <!-- 12. DELINEADOR -->
            ${this.renderEyeliner()}

            <!-- 13. CÍLIOS POSTIÇOS -->
            ${this.renderLashes()}

            <!-- 14. SOBRANCELHAS -->
            ${this.renderEyebrows()}

            <!-- 15. BOCA & BATOM (COM GLOSS E TEXTURA) -->
            ${this.renderLips()}

            <!-- 16. CABELO - PARTE DA FRENTE -->
            ${this.renderHairFront()}

            <!-- 17. ACESSÓRIOS DE CABEÇA / COLARES / ÓCULOS -->
            ${this.renderNecklace()}
            ${this.renderHairclip()}
            ${this.renderGlasses()}

            <!-- 18. BRILHO DE LUZ AMBIENTE (SPARKLE OVERLAY) -->
            <g id="sparkle-layer">
                <circle cx="220" cy="270" r="2.5" fill="#fff" opacity="0.7" />
                <path d="M220 264 L220 276 M214 270 L226 270" stroke="#fff" stroke-width="0.8" opacity="0.6" />
                <circle cx="420" cy="340" r="2" fill="#fff" opacity="0.75" />
                <path d="M420 335 L420 345 M415 340 L425 340" stroke="#fff" stroke-width="0.8" opacity="0.65" />
            </g>
        </svg>
        `;
    }

    renderBackground() {
        const theme = this.state.background.theme;
        if (theme === 'vanity') {
            return `
            <g id="bg-vanity">
                <rect width="650" height="820" fill="#18131d" />
                <circle cx="325" cy="380" r="320" fill="radial-gradient(circle, #3d2338 0%, #161019 100%)" opacity="0.9" />
                <!-- Vanity Mirror Frame Glow -->
                <circle cx="325" cy="380" r="290" fill="none" stroke="#e0a96d" stroke-width="3" opacity="0.4" />
                <!-- Ring Lights / Lâmpadas de Camarim Glam -->
                ${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(deg => {
                    const rad = (deg * Math.PI) / 180;
                    const cx = 325 + 290 * Math.cos(rad);
                    const cy = 380 + 290 * Math.sin(rad);
                    return `
                    <circle cx="${cx}" cy="${cy}" r="14" fill="#ffeed9" opacity="0.15" />
                    <circle cx="${cx}" cy="${cy}" r="8" fill="#fff7eb" opacity="0.85" />
                    <circle cx="${cx}" cy="${cy}" r="4" fill="#ffffff" />
                    `;
                }).join('')}
            </g>
            `;
        } else if (theme === 'runway') {
            return `
            <g id="bg-runway">
                <defs>
                    <linearGradient id="runwayGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stop-color="#090a0f" />
                        <stop offset="60%" stop-color="#1b1d36" />
                        <stop offset="100%" stop-color="#3b2b52" />
                    </linearGradient>
                </defs>
                <rect width="650" height="820" fill="url(#runwayGrad)" />
                <!-- Runway Spotlight Beams -->
                <polygon points="50,0 200,820 0,820" fill="#a78bfa" opacity="0.08" />
                <polygon points="600,0 450,820 650,820" fill="#f472b6" opacity="0.08" />
                <circle cx="325" cy="200" r="160" fill="#fbcfe8" opacity="0.05" />
            </g>
            `;
        } else if (theme === 'neonPenthouse') {
            return `
            <g id="bg-neon">
                <rect width="650" height="820" fill="#0d0814" />
                <!-- Neon City Skyline Windows -->
                <rect x="60" y="240" width="100" height="400" fill="#1b122c" opacity="0.6" />
                <rect x="490" y="200" width="120" height="450" fill="#1b122c" opacity="0.6" />
                <circle cx="325" cy="350" r="230" fill="none" stroke="#f43f5e" stroke-width="2" stroke-dasharray="12,12" opacity="0.4" />
                <circle cx="325" cy="350" r="245" fill="none" stroke="#06b6d4" stroke-width="1.5" opacity="0.35" />
            </g>
            `;
        } else if (theme === 'pastelDream') {
            return `
            <g id="bg-pastel">
                <defs>
                    <linearGradient id="pastelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="#fce7f3" />
                        <stop offset="50%" stop-color="#ede9fe" />
                        <stop offset="100%" stop-color="#cffafe" />
                    </linearGradient>
                </defs>
                <rect width="650" height="820" fill="url(#pastelGrad)" />
                <circle cx="325" cy="360" r="260" fill="#ffffff" opacity="0.5" />
                <circle cx="325" cy="360" r="275" fill="none" stroke="#f472b6" stroke-width="2" stroke-dasharray="6,8" opacity="0.4" />
            </g>
            `;
        } else {
            // parisCafe
            return `
            <g id="bg-paris">
                <defs>
                    <linearGradient id="parisGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stop-color="#2d221e" />
                        <stop offset="70%" stop-color="#4d3b33" />
                        <stop offset="100%" stop-color="#6e5549" />
                    </linearGradient>
                </defs>
                <rect width="650" height="820" fill="url(#parisGrad)" />
                <circle cx="325" cy="360" r="250" fill="#fdf2e9" opacity="0.08" />
                <!-- Bokeh bubbles -->
                <circle cx="120" cy="180" r="50" fill="#f6d365" opacity="0.12" />
                <circle cx="520" cy="220" r="70" fill="#fda085" opacity="0.1" />
                <circle cx="180" cy="620" r="45" fill="#f6d365" opacity="0.1" />
                <circle cx="480" cy="580" r="55" fill="#fda085" opacity="0.12" />
            </g>
            `;
        }
    }

    renderBody(skin) {
        return `
        <g id="model-body">
            <!-- Ombros e Clavícula -->
            <path d="M120 720 Q200 600 270 540 L380 540 Q450 600 530 720 L530 820 L120 820 Z" fill="url(#neckGrad)" />
            <!-- Pescoço -->
            <path d="M272 450 Q268 530 262 570 L388 570 Q382 530 378 450 Z" fill="url(#skinGrad)" />
            <!-- Sombra embaixo do Queixo -->
            <ellipse cx="325" cy="460" rx="65" ry="24" fill="${skin.contour}" opacity="0.55" filter="url(#shadowBlur)" />
            <!-- Linhas sutis da clavícula -->
            <path d="M260 630 Q325 650 390 630" stroke="${skin.contour}" stroke-width="2.5" fill="none" opacity="0.4" stroke-linecap="round" />
            <path d="M280 632 Q325 646 370 632" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.3" stroke-linecap="round" />
        </g>
        `;
    }

    renderHead(skin) {
        return `
        <g id="model-head">
            <!-- Cabeça com contorno fashion glam -->
            <!-- Curva graciosa de mandíbula e queixo delicado -->
            <path d="M210 320 C200 230 250 150 325 150 C400 150 450 230 440 320 C436 385 415 440 370 470 C345 486 305 486 280 470 C235 440 214 385 210 320 Z" fill="url(#skinGrad)" />
            <!-- Sombra lateral sutil para esculpir o rosto (contour) -->
            <path d="M214 330 C218 395 245 445 285 470 C250 435 228 385 222 330 Z" fill="${skin.contour}" opacity="0.25" filter="url(#shadowBlur)" />
            <path d="M436 330 C432 395 405 445 365 470 C400 435 422 385 428 330 Z" fill="${skin.contour}" opacity="0.25" filter="url(#shadowBlur)" />
        </g>
        `;
    }

    renderEars(skin) {
        return `
        <g id="model-ears">
            <!-- Orelha Esquerda -->
            <path d="M212 320 C195 325 190 355 198 385 C204 405 215 410 220 405" fill="${skin.base}" stroke="${skin.shadow}" stroke-width="1.5" />
            <path d="M207 345 C202 360 205 380 212 385" stroke="${skin.contour}" stroke-width="1.5" fill="none" opacity="0.6" />
            
            <!-- Orelha Direita -->
            <path d="M438 320 C455 325 460 355 452 385 C446 405 435 410 430 405" fill="${skin.base}" stroke="${skin.shadow}" stroke-width="1.5" />
            <path d="M443 345 C448 360 445 380 438 385" stroke="${skin.contour}" stroke-width="1.5" fill="none" opacity="0.6" />
        </g>
        `;
    }

    renderEarrings() {
        const style = this.state.accessories.earrings;
        if (style === 'none') return '';
        if (style === 'goldHoops') {
            return `
            <g id="acc-earrings">
                <circle cx="203" cy="410" r="26" fill="none" stroke="#d4af37" stroke-width="4.5" />
                <circle cx="203" cy="410" r="26" fill="none" stroke="#fff3b0" stroke-width="1.5" opacity="0.8" />
                <circle cx="447" cy="410" r="26" fill="none" stroke="#d4af37" stroke-width="4.5" />
                <circle cx="447" cy="410" r="26" fill="none" stroke="#fff3b0" stroke-width="1.5" opacity="0.8" />
            </g>
            `;
        } else if (style === 'pearlDrop') {
            return `
            <g id="acc-earrings">
                <line x1="208" y1="400" x2="208" y2="425" stroke="#e2e8f0" stroke-width="2" />
                <circle cx="208" cy="432" r="9" fill="#ffffff" stroke="#cbd5e1" stroke-width="1" />
                <circle cx="206" cy="430" r="3" fill="#ffffff" opacity="0.9" />

                <line x1="442" y1="400" x2="442" y2="425" stroke="#e2e8f0" stroke-width="2" />
                <circle cx="442" cy="432" r="9" fill="#ffffff" stroke="#cbd5e1" stroke-width="1" />
                <circle cx="440" cy="430" r="3" fill="#ffffff" opacity="0.9" />
            </g>
            `;
        } else if (style === 'crystalChandelier') {
            return `
            <g id="acc-earrings">
                <!-- Brinco Esquerdo -->
                <polygon points="208,400 200,420 216,420" fill="#f43f5e" opacity="0.85" />
                <polygon points="208,422 195,445 221,445" fill="#fbcfe8" opacity="0.9" />
                <polygon points="208,447 202,465 214,465" fill="#f43f5e" />
                <!-- Brinco Direito -->
                <polygon points="442,400 434,420 450,420" fill="#f43f5e" opacity="0.85" />
                <polygon points="442,422 429,445 455,445" fill="#fbcfe8" opacity="0.9" />
                <polygon points="442,447 436,465 448,465" fill="#f43f5e" />
            </g>
            `;
        }
        return '';
    }

    renderContours(skin) {
        return `
        <g id="model-contours">
            <!-- Nariz Esculpido & Delicado -->
            <path d="M320 280 L320 365 Q320 376 325 376 Q330 376 330 365 L330 280" fill="none" stroke="${skin.contour}" stroke-width="1.8" opacity="0.35" />
            <!-- Narinas delicadas -->
            <path d="M312 372 C315 370 318 376 325 377 C332 376 335 370 338 372" fill="none" stroke="${skin.contour}" stroke-width="2.2" stroke-linecap="round" opacity="0.6" />
            <!-- Ponto de luz no nariz (Iluminador natural) -->
            <circle cx="325" cy="370" r="3.2" fill="#ffffff" opacity="0.6" filter="url(#softGlow)" />
            <line x1="325" y1="290" x2="325" y2="350" stroke="#ffffff" stroke-width="2.5" opacity="0.35" stroke-linecap="round" />
        </g>
        `;
    }

    renderBlush() {
        const blush = this.state.blush;
        if (!blush || blush.intensity <= 0.05) return '';

        let leftCx = 245, rightCx = 405, cy = 365, rx = 42, ry = 28;
        if (blush.placement === 'high') {
            leftCx = 240; rightCx = 410; cy = 345; rx = 38; ry = 22;
        } else if (blush.placement === 'sun') {
            return `
            <g id="model-blush" filter="url(#blushBlur)" opacity="${blush.intensity}">
                <ellipse cx="325" cy="360" rx="100" ry="24" fill="${blush.color}" />
            </g>
            `;
        }

        return `
        <g id="model-blush" filter="url(#blushBlur)" opacity="${blush.intensity}">
            <ellipse cx="${leftCx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${blush.color}" />
            <ellipse cx="${rightCx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${blush.color}" />
        </g>
        `;
    }

    renderHighlighter() {
        const hl = this.state.highlighter;
        if (!hl || hl.intensity <= 0.05) return '';

        return `
        <g id="model-highlighter" opacity="${hl.intensity}">
            <!-- Maçãs do rosto altas -->
            <ellipse cx="238" cy="342" rx="20" ry="10" transform="rotate(-15 238 342)" fill="${hl.color}" opacity="0.5" filter="url(#softGlow)" />
            <ellipse cx="412" cy="342" rx="20" ry="10" transform="rotate(15 412 342)" fill="${hl.color}" opacity="0.5" filter="url(#softGlow)" />
            <!-- Arco do cupido (acima do lábio) -->
            <path d="M322 418 Q325 416 328 418" stroke="${hl.color}" stroke-width="2.5" fill="none" opacity="0.75" />
            <!-- Ponta do queixo -->
            <circle cx="325" cy="466" r="6" fill="${hl.color}" opacity="0.35" filter="url(#softGlow)" />
        </g>
        `;
    }

    renderFaceGems() {
        const style = this.state.faceGems.style;
        if (style === 'freckles') {
            return `
            <g id="face-freckles" fill="#8d5b4c" opacity="0.6">
                <circle cx="280" cy="360" r="1.2" /><circle cx="295" cy="358" r="1" /><circle cx="310" cy="362" r="1.3" />
                <circle cx="325" cy="359" r="1.1" /><circle cx="340" cy="362" r="1.2" /><circle cx="355" cy="358" r="1" /><circle cx="370" cy="361" r="1.3" />
                <circle cx="260" cy="368" r="1.1" /><circle cx="275" cy="370" r="1.3" /><circle cx="375" cy="370" r="1.2" /><circle cx="390" cy="368" r="1.1" />
            </g>
            `;
        } else if (style === 'tears') {
            return `
            <g id="face-gems-tears" filter="url(#softGlow)">
                <!-- Cristais sob os olhos estilo euphoria -->
                <circle cx="270" cy="336" r="3" fill="#ffffff" stroke="#c084fc" stroke-width="1" />
                <circle cx="270" cy="346" r="2.2" fill="#ffffff" stroke="#e879f9" stroke-width="0.8" />
                <circle cx="380" cy="336" r="3" fill="#ffffff" stroke="#c084fc" stroke-width="1" />
                <circle cx="380" cy="346" r="2.2" fill="#ffffff" stroke="#e879f9" stroke-width="0.8" />
            </g>
            `;
        } else if (style === 'brows') {
            return `
            <g id="face-gems-brows" filter="url(#softGlow)">
                <circle cx="240" cy="242" r="2.5" fill="#fef08a" stroke="#ca8a04" stroke-width="0.8" />
                <circle cx="248" cy="238" r="2" fill="#fef08a" stroke="#ca8a04" stroke-width="0.8" />
                <circle cx="410" cy="242" r="2.5" fill="#fef08a" stroke="#ca8a04" stroke-width="0.8" />
                <circle cx="402" cy="238" r="2" fill="#fef08a" stroke="#ca8a04" stroke-width="0.8" />
            </g>
            `;
        } else if (style === 'star') {
            return `
            <g id="face-gems-star">
                <!-- Estrela no topo da maçã esquerda -->
                <polygon points="230,345 233,353 241,353 234,357 237,365 230,360 223,365 226,357 219,353 227,353" fill="#fbbf24" stroke="#d97706" stroke-width="0.6" filter="url(#softGlow)" />
            </g>
            `;
        }
        return '';
    }

    renderEyes() {
        return `
        <g id="model-eyes">
            <!-- Olho Esquerdo (Almond Fashion Shape) -->
            <!-- Esclera (Branco do olho com gradiente sombreado) -->
            <path d="M232 292 C252 274 288 274 308 292 C288 308 252 308 232 292 Z" fill="#fbfbfc" stroke="#e2e8f0" stroke-width="0.8" />
            <!-- Sombra da pálpebra superior -->
            <path d="M232 292 C252 276 288 276 308 292 C288 283 252 283 232 292 Z" fill="#1e293b" opacity="0.25" />
            
            <!-- Íris Esquerda -->
            <g clip-path="url(#leftEyeClip)">
                <circle cx="270" cy="292" r="14.5" fill="url(#irisGrad)" stroke="#1a202c" stroke-width="1.2" />
                <!-- Pupila -->
                <circle cx="270" cy="292" r="6" fill="#0f172a" />
                <!-- Brilhos nos olhos (Catchlights de boneca glam) -->
                <circle cx="266" cy="287" r="3" fill="#ffffff" />
                <circle cx="274" cy="296" r="1.5" fill="#ffffff" opacity="0.8" />
            </g>

            <!-- Olho Direito -->
            <path d="M342 292 C362 274 398 274 418 292 C398 308 362 308 342 292 Z" fill="#fbfbfc" stroke="#e2e8f0" stroke-width="0.8" />
            <!-- Sombra da pálpebra superior -->
            <path d="M342 292 C362 276 398 276 418 292 C398 283 362 283 342 292 Z" fill="#1e293b" opacity="0.25" />
            
            <!-- Íris Direita -->
            <g clip-path="url(#rightEyeClip)">
                <circle cx="380" cy="292" r="14.5" fill="url(#irisGrad)" stroke="#1a202c" stroke-width="1.2" />
                <!-- Pupila -->
                <circle cx="380" cy="292" r="6" fill="#0f172a" />
                <!-- Brilhos nos olhos -->
                <circle cx="376" cy="287" r="3" fill="#ffffff" />
                <circle cx="384" cy="296" r="1.5" fill="#ffffff" opacity="0.8" />
            </g>

            <!-- Linha da Pálpebra / Côncavo Delicado -->
            <path d="M236 280 Q270 268 304 282" fill="none" stroke="#64748b" stroke-width="1.2" opacity="0.4" />
            <path d="M346 282 Q380 268 414 280" fill="none" stroke="#64748b" stroke-width="1.2" opacity="0.4" />
        </g>
        `;
    }

    renderEyeshadow() {
        const shadow = this.state.eyeshadow;
        if (!shadow || shadow.style === 'none' || shadow.intensity <= 0.05) return '';

        let content = '';
        if (shadow.style === 'smokey') {
            content = `
            <!-- Olho Esquerdo Smokey -->
            <path d="M226 295 C235 258 295 255 314 290 C295 315 235 315 226 295 Z" fill="url(#shadowGrad)" opacity="${shadow.intensity}" />
            <path d="M228 292 C238 270 290 270 308 292" stroke="${shadow.primary}" stroke-width="6" fill="none" opacity="${shadow.intensity * 0.9}" filter="url(#shadowBlur)" />
            <!-- Olho Direito Smokey -->
            <path d="M336 290 C355 255 415 258 424 295 C415 315 355 315 336 290 Z" fill="url(#shadowGrad)" opacity="${shadow.intensity}" />
            <path d="M342 292 C360 270 412 270 422 292" stroke="${shadow.primary}" stroke-width="6" fill="none" opacity="${shadow.intensity * 0.9}" filter="url(#shadowBlur)" />
            `;
        } else if (shadow.style === 'glamWing') {
            content = `
            <!-- Olho Esquerdo Glam Wing -->
            <path d="M220 286 L208 270 C240 252 290 258 312 288 C290 298 250 298 220 286 Z" fill="url(#shadowGrad)" opacity="${shadow.intensity}" />
            <path d="M208 270 C220 280 230 288 240 290" stroke="${shadow.secondary}" stroke-width="3" fill="none" opacity="${shadow.intensity}" />
            <!-- Olho Direito Glam Wing -->
            <path d="M338 288 C360 258 410 252 442 270 L430 286 C400 298 360 298 338 288 Z" fill="url(#shadowGrad)" opacity="${shadow.intensity}" />
            <path d="M442 270 C430 280 420 288 410 290" stroke="${shadow.secondary}" stroke-width="3" fill="none" opacity="${shadow.intensity}" />
            `;
        } else if (shadow.style === 'cutCrease') {
            content = `
            <!-- Cut Crease Esquerdo -->
            <path d="M228 290 C238 255 292 255 310 288 L305 288 C290 268 250 268 238 288 Z" fill="${shadow.primary}" opacity="${shadow.intensity}" />
            <path d="M238 288 C250 268 290 268 305 288 C285 295 255 295 238 288 Z" fill="${shadow.secondary}" opacity="${shadow.intensity * 0.9}" />
            <!-- Cut Crease Direito -->
            <path d="M340 288 C358 255 412 255 422 290 L412 288 C400 268 360 268 345 288 Z" fill="${shadow.primary}" opacity="${shadow.intensity}" />
            <path d="M345 288 C360 268 400 268 412 288 C395 295 365 295 345 288 Z" fill="${shadow.secondary}" opacity="${shadow.intensity * 0.9}" />
            `;
        } else if (shadow.style === 'halo') {
            content = `
            <!-- Halo Eyeshadow Esquerdo -->
            <ellipse cx="270" cy="282" rx="36" ry="16" fill="url(#haloGrad)" opacity="${shadow.intensity}" />
            <!-- Halo Eyeshadow Direito -->
            <ellipse cx="380" cy="282" rx="36" ry="16" fill="url(#haloGrad)" opacity="${shadow.intensity}" />
            `;
        } else {
            // Sunset / Soft Wash
            content = `
            <ellipse cx="270" cy="280" rx="34" ry="14" fill="url(#shadowGrad)" opacity="${shadow.intensity}" />
            <ellipse cx="380" cy="280" rx="34" ry="14" fill="url(#shadowGrad)" opacity="${shadow.intensity}" />
            `;
        }

        const glitterOverlay = shadow.glitter ? `
            <g fill="url(#glitterPattern)">
                <ellipse cx="270" cy="282" rx="30" ry="12" opacity="0.85" />
                <ellipse cx="380" cy="282" rx="30" ry="12" opacity="0.85" />
            </g>
        ` : '';

        return `<g id="eyeshadow-layer">${content}${glitterOverlay}</g>`;
    }

    renderEyeliner() {
        const style = this.state.eyeliner.style;
        const color = this.state.eyeliner.color || '#111';
        if (style === 'none') return '';

        if (style === 'thin') {
            return `
            <g id="eyeliner-layer">
                <path d="M232 292 C252 274 288 274 308 292" stroke="${color}" stroke-width="2.2" fill="none" stroke-linecap="round" />
                <path d="M342 292 C362 274 398 274 418 292" stroke="${color}" stroke-width="2.2" fill="none" stroke-linecap="round" />
            </g>
            `;
        } else if (style === 'cat') {
            return `
            <g id="eyeliner-layer">
                <!-- Delineado Gatinho Esquerdo -->
                <path d="M214 280 L230 289 C252 273 288 273 308 292 C288 275 250 275 224 286 Z" fill="${color}" />
                <!-- Delineado Gatinho Direito -->
                <path d="M436 280 L420 289 C398 273 362 273 342 292 C362 275 400 275 426 286 Z" fill="${color}" />
            </g>
            `;
        } else if (style === 'bold') {
            return `
            <g id="eyeliner-layer">
                <path d="M208 274 L228 288 C252 270 288 270 308 292 C288 272 250 272 222 284 Z" fill="${color}" />
                <path d="M232 292 C252 304 288 304 308 292" stroke="${color}" stroke-width="2.2" fill="none" />
                
                <path d="M442 274 L422 288 C398 270 362 270 342 292 C362 272 400 272 428 284 Z" fill="${color}" />
                <path d="M342 292 C362 304 398 304 418 292" stroke="${color}" stroke-width="2.2" fill="none" />
            </g>
            `;
        } else if (style === 'graphic') {
            return `
            <g id="eyeliner-layer">
                <!-- Gatinho Clássico -->
                <path d="M212 278 L230 289 C252 273 288 273 308 292 C288 275 250 275 224 286 Z" fill="${color}" />
                <!-- Linha Flutuante Gráfica no Côncavo -->
                <path d="M228 270 Q270 254 305 272" stroke="${color}" stroke-width="2.2" fill="none" stroke-linecap="round" />
                <path d="M212 278 L228 270" stroke="${color}" stroke-width="2.2" fill="none" stroke-linecap="round" />

                <!-- Direito -->
                <path d="M438 278 L420 289 C398 273 362 273 342 292 C362 275 400 275 426 286 Z" fill="${color}" />
                <path d="M422 270 Q380 254 345 272" stroke="${color}" stroke-width="2.2" fill="none" stroke-linecap="round" />
                <path d="M438 278 L422 270" stroke="${color}" stroke-width="2.2" fill="none" stroke-linecap="round" />
            </g>
            `;
        }
        return '';
    }

    renderLashes() {
        const style = this.state.lashes.style;
        const width = style === 'dramatic' ? 2.5 : style === 'glam' ? 2.0 : 1.2;
        const count = style === 'dramatic' ? 9 : style === 'glam' ? 7 : 4;

        let leftLashes = '', rightLashes = '';
        for (let i = 0; i < count; i++) {
            const t = i / (count - 1);
            // Posição no olho esquerdo (x de 234 a 306)
            const x1 = 232 + t * 74;
            const y1 = 292 - Math.sin(t * Math.PI) * 16;
            const angle = -110 + t * 45;
            const len = style === 'dramatic' ? 14 + (1 - t) * 8 : style === 'glam' ? 10 + (1 - t) * 6 : 6;
            const x2 = x1 + Math.cos(angle * Math.PI / 180) * len;
            const y2 = y1 + Math.sin(angle * Math.PI / 180) * len;
            leftLashes += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#111" stroke-width="${width}" stroke-linecap="round" />`;

            // Posição no olho direito (x de 344 a 416)
            const rx1 = 344 + t * 74;
            const ry1 = 292 - Math.sin(t * Math.PI) * 16;
            const rangle = -70 - t * 45;
            const rlen = style === 'dramatic' ? 14 + t * 8 : style === 'glam' ? 10 + t * 6 : 6;
            const rx2 = rx1 + Math.cos(rangle * Math.PI / 180) * rlen;
            const ry2 = ry1 + Math.sin(rangle * Math.PI / 180) * rlen;
            rightLashes += `<line x1="${rx1}" y1="${ry1}" x2="${rx2}" y2="${ry2}" stroke="#111" stroke-width="${width}" stroke-linecap="round" />`;
        }

        return `<g id="lashes-layer">${leftLashes}${rightLashes}</g>`;
    }

    renderEyebrows() {
        const brows = this.state.eyebrows;
        const color = brows.color || '#3d2314';
        const style = brows.style || 'arched';

        let leftD = '', rightD = '';
        if (style === 'arched') {
            leftD = "M222 254 Q256 230 298 252 Q260 236 222 254 Z";
            rightD = "M428 254 Q394 230 352 252 Q390 236 428 254 Z";
        } else if (style === 'straight') {
            leftD = "M224 248 Q260 240 298 248 Q260 244 224 248 Z";
            rightD = "M426 248 Q390 240 352 248 Q390 244 426 248 Z";
        } else if (style === 'soft') {
            leftD = "M224 252 Q260 238 298 252 Q260 242 224 252 Z";
            rightD = "M426 252 Q390 238 352 252 Q390 242 426 252 Z";
        } else {
            // Fluffy
            leftD = "M220 252 Q258 230 298 250 Q260 234 220 252 Z";
            rightD = "M430 252 Q392 230 352 250 Q390 234 430 252 Z";
        }

        return `
        <g id="eyebrows-layer">
            <path d="${leftD}" fill="${color}" />
            <path d="${rightD}" fill="${color}" />
        </g>
        `;
    }

    renderLips() {
        const lips = this.state.lips;
        const color = lips.color || '#c53030';
        const isGloss = lips.finish === 'gloss';
        const isGlitter = lips.finish === 'glitter';
        const isOmbre = lips.finish === 'ombre';

        const fillColor = isOmbre ? 'url(#lipOmbre)' : color;

        return `
        <g id="lips-layer">
            <!-- Lábio Superior (Cupid's Bow perfeito de boneca) -->
            <path d="M284 430 C296 422 312 418 325 423 C338 418 354 422 366 430 C352 436 338 438 325 438 C312 438 298 436 284 430 Z" fill="${fillColor}" />
            
            <!-- Linha de Separação Interna da Boca -->
            <path d="M284 430 C305 436 345 436 366 430 C350 440 300 440 284 430 Z" fill="#2d0a0a" opacity="0.6" />

            <!-- Lábio Inferior (Cheio, volumoso e sensual) -->
            <path d="M284 430 C302 440 348 440 366 430 C358 456 342 466 325 466 C308 466 292 456 284 430 Z" fill="${fillColor}" />

            <!-- Sombra de volume no lábio inferior -->
            <ellipse cx="325" cy="472" rx="28" ry="6" fill="#000" opacity="0.15" filter="url(#shadowBlur)" />

            <!-- Efeito Gloss Espelhado (Brilhos de alta definição) -->
            ${isGloss ? `
            <g id="gloss-highlights" filter="url(#lipGlow)">
                <!-- Reflexo curvado no lábio inferior -->
                <path d="M305 448 C318 456 332 456 345 448 C338 452 312 452 305 448 Z" fill="#ffffff" opacity="0.75" />
                <ellipse cx="316" cy="447" rx="6" ry="2.2" fill="#ffffff" opacity="0.9" />
                <ellipse cx="334" cy="447" rx="5" ry="1.8" fill="#ffffff" opacity="0.9" />
                <!-- Reflexo no arco do cupido -->
                <circle cx="321" cy="423" r="1.5" fill="#ffffff" opacity="0.8" />
                <circle cx="329" cy="423" r="1.5" fill="#ffffff" opacity="0.8" />
            </g>
            ` : ''}

            <!-- Efeito Glitter nos Lábios -->
            ${isGlitter ? `
            <g id="lip-glitter" fill="url(#glitterPattern)">
                <path d="M286 430 C305 442 345 442 364 430 C356 454 342 464 325 464 C308 464 294 454 286 430 Z" opacity="0.8" />
            </g>
            ` : ''}
        </g>
        `;
    }

    renderHairBack() {
        const hair = this.state.hair;
        const color = hair.color;

        if (hair.style === 'glamBun') {
            return `
            <g id="hair-back">
                <!-- Coque alto luxuoso -->
                <ellipse cx="325" cy="140" rx="95" ry="85" fill="${color}" />
                <ellipse cx="325" cy="130" rx="80" ry="60" fill="url(#hairGrad)" opacity="0.4" />
            </g>
            `;
        } else if (hair.style === 'waves') {
            return `
            <g id="hair-back">
                <!-- Cabelo longo ondulado caindo pelas costas -->
                <path d="M180 260 C130 380 120 540 140 700 C155 760 210 790 240 740 C210 650 200 480 220 320 Z" fill="${color}" />
                <path d="M470 260 C520 380 530 540 510 700 C495 760 440 790 410 740 C440 650 450 480 430 320 Z" fill="${color}" />
                <!-- Volume central atrás do pescoço -->
                <path d="M200 320 C200 550 210 650 240 720 L410 720 C440 650 450 550 450 320 Z" fill="${color}" />
            </g>
            `;
        } else if (hair.style === 'curls') {
            return `
            <g id="hair-back">
                <circle cx="170" cy="280" r="85" fill="${color}" />
                <circle cx="480" cy="280" r="85" fill="${color}" />
                <circle cx="160" cy="400" r="80" fill="${color}" />
                <circle cx="490" cy="400" r="80" fill="${color}" />
                <circle cx="180" cy="520" r="75" fill="${color}" />
                <circle cx="470" cy="520" r="75" fill="${color}" />
            </g>
            `;
        } else if (hair.style === 'ponytail') {
            return `
            <g id="hair-back">
                <!-- Cauda do rabo de cavalo saindo para o lado -->
                <path d="M370 190 C460 210 520 340 480 520 C460 420 440 280 370 220 Z" fill="${color}" />
            </g>
            `;
        } else if (hair.style === 'straight') {
            return `
            <g id="hair-back">
                <!-- Cabelo liso longo nas costas -->
                <path d="M190 280 L160 720 L240 720 L230 340 Z" fill="${color}" />
                <path d="M460 280 L490 720 L410 720 L420 340 Z" fill="${color}" />
                <rect x="200" y="300" width="250" height="420" fill="${color}" />
            </g>
            `;
        }
        return '';
    }

    renderHairFront() {
        const hair = this.state.hair;
        const color = hair.color;

        if (hair.style === 'waves') {
            return `
            <g id="hair-front">
                <!-- Franja lateral glamurosa / Mechas em cascata -->
                <path d="M325 150 C260 150 200 200 190 290 C185 350 195 440 185 520 C180 560 215 560 220 520 C225 440 220 340 240 280 C260 230 300 210 325 210 Z" fill="url(#hairGrad)" />
                <path d="M325 150 C370 150 440 190 455 280 C465 350 450 450 460 540 C465 580 435 580 430 530 C425 450 435 340 415 280 C395 230 360 200 325 190 Z" fill="url(#hairGrad)" />
                <!-- Brilhos de mechas superiores -->
                <path d="M260 170 Q325 160 380 185" stroke="${hair.highlight || '#fff'}" stroke-width="2.5" fill="none" opacity="0.35" />
            </g>
            `;
        } else if (hair.style === 'glamBun') {
            return `
            <g id="hair-front">
                <!-- Mechas de acabamento puxadas para trás e duas mechinhas soltas na frente -->
                <path d="M208 280 C205 210 250 165 325 165 C400 165 445 210 442 280 C432 210 390 180 325 180 C260 180 218 210 208 280 Z" fill="${color}" />
                <!-- Mechas soltas ao redor do rosto (tendência red carpet) -->
                <path d="M230 250 Q220 320 226 390 Q228 320 234 250 Z" fill="${color}" opacity="0.9" />
                <path d="M420 250 Q430 320 424 390 Q422 320 416 250 Z" fill="${color}" opacity="0.9" />
            </g>
            `;
        } else if (hair.style === 'bob') {
            return `
            <g id="hair-front">
                <!-- Bob chic e moderno na altura do queixo -->
                <path d="M200 270 C190 350 195 440 230 460 C240 465 240 445 235 420 C220 360 225 280 240 240 Z" fill="${color}" />
                <path d="M450 270 C460 350 455 440 420 460 C410 465 410 445 415 420 C430 360 425 280 410 240 Z" fill="${color}" />
                <!-- Topo volumoso -->
                <path d="M205 270 C200 180 250 150 325 150 C400 150 450 180 445 270 C435 190 390 170 325 170 C260 170 215 190 205 270 Z" fill="url(#hairGrad)" />
            </g>
            `;
        } else if (hair.style === 'straight') {
            return `
            <g id="hair-front">
                <!-- Mechas lisas frontais -->
                <path d="M210 270 C205 350 200 480 205 600 L225 600 C220 480 225 350 235 270 Z" fill="${color}" />
                <path d="M440 270 C445 350 450 480 445 600 L425 600 C430 480 425 350 415 270 Z" fill="${color}" />
                <!-- Franja repartida no meio -->
                <path d="M205 270 C200 170 260 150 325 150 C390 150 450 170 445 270 C435 185 390 170 325 170 C260 170 215 185 205 270 Z" fill="url(#hairGrad)" />
            </g>
            `;
        } else if (hair.style === 'curls') {
            return `
            <g id="hair-front">
                <!-- Cachos frontais com textura -->
                <circle cx="210" cy="240" r="35" fill="${color}" />
                <circle cx="440" cy="240" r="35" fill="${color}" />
                <circle cx="230" cy="200" r="30" fill="${color}" />
                <circle cx="420" cy="200" r="30" fill="${color}" />
                <circle cx="325" cy="165" r="35" fill="${color}" />
                <path d="M205 280 C200 360 210 440 230 480 C220 420 220 350 235 280 Z" fill="${color}" />
                <path d="M445 280 C450 360 440 440 420 480 C430 420 430 350 415 280 Z" fill="${color}" />
            </g>
            `;
        } else {
            // Ponytail front
            return `
            <g id="hair-front">
                <!-- Cabelo puxado impecável com presilha/elástico -->
                <path d="M208 280 C205 190 250 160 325 160 C400 160 445 190 442 280 C435 195 390 175 325 175 C260 175 215 195 208 280 Z" fill="url(#hairGrad)" />
            </g>
            `;
        }
    }

    renderOutfit() {
        const outfit = this.state.outfit;
        const color = outfit.color || '#800020';

        if (outfit.style === 'galaDress') {
            return `
            <g id="model-outfit">
                <!-- Vestido de Festa / Gala Acetinado -->
                <path d="M230 650 Q280 610 325 640 Q370 610 420 650 L460 820 L190 820 Z" fill="${color}" />
                <!-- Brilho do cetim -->
                <path d="M270 626 Q325 650 380 626 L395 820 L255 820 Z" fill="#ffffff" opacity="0.12" />
                <!-- Borda do decote com pedraria sutil -->
                <path d="M230 650 Q280 610 325 640 Q370 610 420 650" stroke="#fef08a" stroke-width="2" fill="none" opacity="0.7" />
            </g>
            `;
        } else if (outfit.style === 'silkCorset') {
            return `
            <g id="model-outfit">
                <!-- Corset Estruturado Fashion -->
                <path d="M240 640 L280 620 L325 640 L370 620 L410 640 L440 820 L210 820 Z" fill="${color}" />
                <!-- Barbatanas do corset -->
                <line x1="280" y1="620" x2="270" y2="820" stroke="#000" stroke-width="2" opacity="0.3" />
                <line x1="325" y1="640" x2="325" y2="820" stroke="#000" stroke-width="2" opacity="0.3" />
                <line x1="370" y1="620" x2="380" y2="820" stroke="#000" stroke-width="2" opacity="0.3" />
            </g>
            `;
        } else if (outfit.style === 'chicBlazer') {
            return `
            <g id="model-outfit">
                <!-- Blazer Alfaiataria Chic -->
                <!-- Top interno -->
                <path d="M280 640 L325 710 L370 640 L390 820 L260 820 Z" fill="#18181b" />
                <!-- Lapelas do Blazer -->
                <polygon points="170,680 280,630 320,740 240,820 150,820" fill="${color}" />
                <polygon points="480,680 370,630 330,740 410,820 500,820" fill="${color}" />
            </g>
            `;
        } else {
            // Sparkle Top
            return `
            <g id="model-outfit">
                <path d="M230 630 Q325 670 420 630 L450 820 L200 820 Z" fill="${color}" />
                <path d="M230 630 Q325 670 420 630 L450 820 L200 820 Z" fill="url(#glitterPattern)" opacity="0.75" />
            </g>
            `;
        }
    }

    renderNecklace() {
        const style = this.state.accessories.necklace;
        if (style === 'none') return '';

        if (style === 'choker') {
            return `
            <g id="acc-necklace">
                <path d="M266 525 Q325 545 384 525" stroke="#18181b" stroke-width="7" fill="none" />
                <!-- Pingente de diamante central -->
                <polygon points="325,532 331,540 325,548 319,540" fill="#ffffff" stroke="#c084fc" stroke-width="0.8" filter="url(#softGlow)" />
            </g>
            `;
        } else if (style === 'goldChain') {
            return `
            <g id="acc-necklace">
                <path d="M264 540 Q325 600 386 540" stroke="#d4af37" stroke-width="3.5" fill="none" />
                <path d="M264 540 Q325 600 386 540" stroke="#fff3b0" stroke-width="1.2" fill="none" opacity="0.7" />
                <!-- Medalhão dourado -->
                <circle cx="325" cy="582" r="7" fill="#d4af37" stroke="#fff3b0" stroke-width="1" />
            </g>
            `;
        } else if (style === 'pearls') {
            return `
            <g id="acc-necklace">
                <path d="M264 535 Q325 585 386 535" stroke="none" fill="none" id="pearlPath" />
                ${[0, 0.08, 0.16, 0.25, 0.33, 0.42, 0.5, 0.58, 0.67, 0.75, 0.84, 0.92, 1.0].map(t => {
                    // Cálculo aproximado da curva quadrática Q264,535 -> Q325,585 -> 386,535
                    const p0 = { x: 264, y: 535 }, p1 = { x: 325, y: 585 }, p2 = { x: 386, y: 535 };
                    const cx = (1-t)*(1-t)*p0.x + 2*(1-t)*t*p1.x + t*t*p2.x;
                    const cy = (1-t)*(1-t)*p0.y + 2*(1-t)*t*p1.y + t*t*p2.y;
                    return `<circle cx="${cx}" cy="${cy}" r="4.8" fill="#ffffff" stroke="#e2e8f0" stroke-width="0.8" />
                            <circle cx="${cx-1.2}" cy="${cy-1.2}" r="1.5" fill="#ffffff" />`;
                }).join('')}
            </g>
            `;
        }
        return '';
    }

    renderHairclip() {
        const style = this.state.accessories.hairclip;
        if (style === 'none') return '';

        if (style === 'tiara') {
            return `
            <g id="acc-hairclip">
                <path d="M260 175 Q325 145 390 175" stroke="#d4af37" stroke-width="3" fill="none" />
                <polygon points="325,142 320,158 330,158" fill="#ffffff" stroke="#d4af37" stroke-width="1" filter="url(#softGlow)" />
                <polygon points="295,152 291,165 299,165" fill="#ffffff" stroke="#d4af37" stroke-width="0.8" />
                <polygon points="355,152 351,165 359,165" fill="#ffffff" stroke="#d4af37" stroke-width="0.8" />
            </g>
            `;
        } else if (style === 'pearlPins') {
            return `
            <g id="acc-hairclip">
                <circle cx="230" cy="230" r="5" fill="#fff" stroke="#cbd5e1" stroke-width="1" />
                <circle cx="242" cy="224" r="4" fill="#fff" stroke="#cbd5e1" stroke-width="1" />
                <circle cx="253" cy="220" r="3.2" fill="#fff" stroke="#cbd5e1" stroke-width="1" />
            </g>
            `;
        }
        return '';
    }

    renderGlasses() {
        const style = this.state.accessories.glasses;
        if (style === 'none') return '';

        if (style === 'catEye') {
            return `
            <g id="acc-glasses">
                <!-- Armação Óculos Cat-Eye Vogue -->
                <path d="M216 280 L230 268 C256 264 286 268 296 286 C288 308 240 310 220 292 Z" fill="rgba(15, 23, 42, 0.45)" stroke="#09090b" stroke-width="3.5" />
                <path d="M434 280 L420 268 C394 264 364 268 354 286 C362 308 410 310 430 292 Z" fill="rgba(15, 23, 42, 0.45)" stroke="#09090b" stroke-width="3.5" />
                <!-- Ponte entre as lentes -->
                <path d="M296 280 Q325 274 354 280" stroke="#d4af37" stroke-width="2.5" fill="none" />
                <!-- Reflexo da lente -->
                <line x1="240" y1="274" x2="270" y2="304" stroke="#ffffff" stroke-width="2" opacity="0.4" />
                <line x1="380" y1="274" x2="410" y2="304" stroke="#ffffff" stroke-width="2" opacity="0.4" />
            </g>
            `;
        } else if (style === 'retroRound') {
            return `
            <g id="acc-glasses">
                <circle cx="270" cy="290" r="28" fill="rgba(244, 114, 182, 0.25)" stroke="#d4af37" stroke-width="2.5" />
                <circle cx="380" cy="290" r="28" fill="rgba(244, 114, 182, 0.25)" stroke="#d4af37" stroke-width="2.5" />
                <line x1="298" y1="290" x2="352" y2="290" stroke="#d4af37" stroke-width="2.5" />
                <line x1="250" y1="276" x2="280" y2="306" stroke="#ffffff" stroke-width="1.8" opacity="0.45" />
                <line x1="360" y1="276" x2="390" y2="306" stroke="#ffffff" stroke-width="1.8" opacity="0.45" />
            </g>
            `;
        }
        return '';
    }
}

window.SKIN_TONES = SKIN_TONES;
window.EYE_COLORS = EYE_COLORS;
window.HAIR_STYLES = HAIR_STYLES;
window.HAIR_COLORS = HAIR_COLORS;
window.characterRenderer = new CharacterRenderer();
