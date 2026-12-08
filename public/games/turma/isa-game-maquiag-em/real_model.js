// Modo "Pessoa Real" do Isa Glam Studio
// Renderiza uma foto realista da modelo e aplica a maquiagem por cima usando
// modos de mesclagem (multiply / color / screen) para um resultado natural.
// Todas as coordenadas abaixo estão no espaço da foto original (1024 x 1024).

(function () {
    const P = CharacterRenderer.prototype;

    // Posição da foto dentro do viewBox 650x820 do jogo
    const PHOTO_TRANSFORM = 'translate(-117,-20) scale(0.85)';

    // Pontos de referência do rosto na foto
    const FACE = {
        leftEye: 'M310 480 C335 455 400 448 442 482 C410 505 345 508 310 480 Z',
        rightEye: 'M582 484 C620 450 690 452 714 478 C685 505 615 508 582 484 Z',
        leftLash: [[310, 480], [335, 455], [400, 448], [442, 482]],
        rightLash: [[714, 478], [690, 452], [620, 450], [582, 484]],
        leftIris: { cx: 373, cy: 480, r: 27 },
        rightIris: { cx: 630, cy: 480, r: 27 },
        face: 'M520 168 C640 165 720 230 740 330 C752 420 752 560 740 660 C728 760 680 860 610 920 C580 945 550 958 520 958 C470 958 420 935 360 890 C290 830 220 760 195 680 C178 600 180 480 205 380 C230 280 380 170 520 168 Z',
        neck: 'M330 880 L650 880 L660 1024 L320 1024 Z',
        hairOuter: 'M0 1024 L0 300 C30 120 230 0 480 0 C720 0 830 150 865 330 C890 520 860 800 890 1024 Z',
        upperLip: 'M412 766 C440 750 470 730 495 727 C505 726 513 731 521 734 C530 729 540 725 552 727 C578 732 600 750 616 763 C590 762 560 758 520 760 C480 758 440 762 412 766 Z',
        lowerLip: 'M412 766 C440 765 480 768 520 768 C560 767 595 765 616 763 C605 790 570 813 516 813 C462 813 425 793 412 766 Z'
    };

    function luminance(hex) {
        const h = (hex || '#000').replace('#', '');
        const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h.slice(0, 6);
        const n = parseInt(full, 16);
        const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
        return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    }

    function bezier(pts, t) {
        const [p0, p1, p2, p3] = pts;
        const u = 1 - t;
        return [
            u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
            u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]
        ];
    }

    const blend = (mode) => `style="mix-blend-mode:${mode}"`;

    P.renderRealSVG = function () {
        const s = this.state;
        const eye = this.getEyeObj();

        return `
        <svg id="glam-svg" viewBox="0 0 650 820" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
            <defs>
                <filter id="rBlur1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.4" /></filter>
                <filter id="rBlur3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.5" /></filter>
                <filter id="rBlur8" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="8" /></filter>
                <filter id="rBlur14" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="14" /></filter>
                <filter id="rBlur28" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="28" /></filter>
                <filter id="rGlow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="3" result="b" />
                    <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>

                <!-- Máscara suave para fundir a foto com o cenário -->
                <radialGradient id="rPhotoFade" cx="490" cy="560" r="640" gradientUnits="userSpaceOnUse" gradientTransform="translate(490 560) scale(0.85 1) translate(-490 -560)">
                    <stop offset="0.72" stop-color="#fff" />
                    <stop offset="1" stop-color="#000" />
                </radialGradient>
                <mask id="rPhotoMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
                    <rect width="1024" height="1024" fill="url(#rPhotoFade)" />
                </mask>

                <!-- Máscara da pele (rosto + pescoço sem os olhos) -->
                <mask id="rSkinMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
                    <g filter="url(#rBlur14)">
                        <path d="${FACE.face}" fill="#fff" />
                        <path d="${FACE.neck}" fill="#fff" />
                    </g>
                    <path d="${FACE.leftEye}" fill="#000" filter="url(#rBlur3)" />
                    <path d="${FACE.rightEye}" fill="#000" filter="url(#rBlur3)" />
                </mask>

                <!-- Máscara do cabelo (silhueta menos o rosto) -->
                <mask id="rHairMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
                    <g filter="url(#rBlur8)">
                        <path d="${FACE.hairOuter}" fill="#fff" />
                        <path d="${FACE.face}" fill="#000" transform="translate(520 560) scale(1.02) translate(-520 -560)" />
                        <path d="${FACE.neck}" fill="#000" />
                    </g>
                </mask>

                <clipPath id="rLeftEyeClip"><path d="${FACE.leftEye}" /></clipPath>
                <clipPath id="rRightEyeClip"><path d="${FACE.rightEye}" /></clipPath>

                <radialGradient id="rIrisGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="${eye.secondary}" />
                    <stop offset="55%" stop-color="${eye.secondary}" />
                    <stop offset="85%" stop-color="${eye.primary}" />
                    <stop offset="100%" stop-color="${eye.dark}" />
                </radialGradient>

                <linearGradient id="rShadowGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stop-color="${s.eyeshadow.primary}" />
                    <stop offset="60%" stop-color="${s.eyeshadow.secondary}" />
                    <stop offset="100%" stop-color="${s.eyeshadow.secondary}" stop-opacity="0" />
                </linearGradient>
                <radialGradient id="rHaloGrad" cx="50%" cy="60%" r="55%">
                    <stop offset="0%" stop-color="${s.eyeshadow.secondary}" />
                    <stop offset="45%" stop-color="${s.eyeshadow.secondary}" />
                    <stop offset="100%" stop-color="${s.eyeshadow.primary}" />
                </radialGradient>
                <radialGradient id="rLipOmbre" cx="50%" cy="50%" r="55%">
                    <stop offset="0%" stop-color="${s.lips.finish === 'ombre' ? s.lips.ombreColor : s.lips.color}" />
                    <stop offset="45%" stop-color="${s.lips.finish === 'ombre' ? s.lips.ombreColor : s.lips.color}" />
                    <stop offset="100%" stop-color="${s.lips.color}" />
                </radialGradient>

                <pattern id="rGlitter" width="16" height="16" patternUnits="userSpaceOnUse">
                    <circle cx="3" cy="3" r="1.3" fill="#ffffff" opacity="0.95" />
                    <circle cx="10" cy="7" r="1.6" fill="#fff7b2" opacity="0.9" />
                    <circle cx="13" cy="13" r="1.1" fill="#ffffff" opacity="0.9" />
                    <circle cx="5" cy="12" r="1.4" fill="#ffe2f3" opacity="0.85" />
                </pattern>
            </defs>

            <!-- 1. CENÁRIO -->
            ${this.renderBackground()}

            <!-- 2. FOTO DA MODELO + MAQUIAGEM (espaço da foto) -->
            <g id="real-model" transform="${PHOTO_TRANSFORM}">
                <g mask="url(#rPhotoMask)">
                    <g style="isolation:isolate">
                        <image href="${window.REAL_MODEL_IMG}" xlink:href="${window.REAL_MODEL_IMG}" x="0" y="0" width="1024" height="1024" preserveAspectRatio="none" />
                        ${this.realSkin()}
                        ${this.realHair()}
                        ${this.realEyeColor()}
                        ${this.realBlush()}
                        ${this.realHighlighter()}
                        ${this.realFaceGems()}
                        ${this.realEyeshadow()}
                        ${this.realEyeliner()}
                        ${this.realLashes()}
                        ${this.realEyebrows()}
                        ${this.realLips()}
                    </g>
                </g>
                ${this.realEarrings()}
                ${this.realHairclip()}
                ${this.realGlasses()}
            </g>

            <!-- 3. BRILHO AMBIENTE -->
            <g id="sparkle-layer">
                <circle cx="120" cy="150" r="2.5" fill="#fff" opacity="0.7" />
                <path d="M120 144 L120 156 M114 150 L126 150" stroke="#fff" stroke-width="0.8" opacity="0.6" />
                <circle cx="560" cy="300" r="2" fill="#fff" opacity="0.75" />
                <path d="M560 295 L560 305 M555 300 L565 300" stroke="#fff" stroke-width="0.8" opacity="0.65" />
            </g>
        </svg>
        `;
    };

    // Base / tom de pele (aplicado como uma "base" sobre a pele real)
    P.realSkin = function () {
        const skin = this.getSkinObj();
        const settings = {
            porcelain: { mode: 'screen', color: '#ffffff', op: 0.18 },
            fair: null,
            medium: { mode: 'multiply', color: skin.base, op: 0.55 },
            tan: { mode: 'multiply', color: skin.base, op: 0.75 },
            deep: { mode: 'multiply', color: skin.base, op: 0.85 },
            espresso: { mode: 'multiply', color: skin.base, op: 0.95 }
        }[skin.id];
        if (!settings) return '';
        return `
        <g id="real-skin" mask="url(#rSkinMask)">
            <rect width="1024" height="1024" fill="${settings.color}" opacity="${settings.op}" ${blend(settings.mode)} />
            ${settings.mode === 'multiply' ? `<rect width="1024" height="1024" fill="${skin.base}" opacity="0.25" ${blend('color')} />` : ''}
        </g>`;
    };

    // Cor do cabelo (tingimento por mesclagem)
    P.realHair = function () {
        const color = this.state.hair.color;
        const lum = luminance(color);
        let extra = '';
        if (lum < 0.18) extra = `<rect width="1024" height="1024" fill="${color}" opacity="0.55" ${blend('multiply')} />`;
        else if (lum > 0.6) extra = `<rect width="1024" height="1024" fill="${color}" opacity="0.55" ${blend('screen')} />`;
        else extra = `<rect width="1024" height="1024" fill="${color}" opacity="0.3" ${blend('soft-light')} />`;
        return `
        <g id="real-hair" mask="url(#rHairMask)">
            <rect width="1024" height="1024" fill="${color}" opacity="0.8" ${blend('color')} />
            ${extra}
        </g>`;
    };

    // Lentes de contato (cor dos olhos)
    P.realEyeColor = function () {
        const L = FACE.leftIris, R = FACE.rightIris;
        const iris = (c, clip) => `
            <g clip-path="url(#${clip})">
                <circle cx="${c.cx}" cy="${c.cy}" r="${c.r}" fill="url(#rIrisGrad)" opacity="0.85" ${blend('color')} />
                <circle cx="${c.cx}" cy="${c.cy}" r="${c.r}" fill="url(#rIrisGrad)" opacity="0.35" ${blend('soft-light')} />
            </g>`;
        return `<g id="real-eyecolor" filter="url(#rBlur1)">${iris(L, 'rLeftEyeClip')}${iris(R, 'rRightEyeClip')}</g>`;
    };

    P.realBlush = function () {
        const b = this.state.blush;
        if (!b || b.intensity <= 0.05) return '';
        let shapes;
        if (b.placement === 'high') {
            shapes = `<ellipse cx="300" cy="600" rx="80" ry="42" transform="rotate(-18 300 600)" /><ellipse cx="712" cy="600" rx="80" ry="42" transform="rotate(18 712 600)" />`;
        } else if (b.placement === 'sun') {
            shapes = `<ellipse cx="510" cy="610" rx="240" ry="50" />`;
        } else {
            shapes = `<ellipse cx="305" cy="645" rx="88" ry="58" /><ellipse cx="712" cy="645" rx="88" ry="58" />`;
        }
        return `
        <g id="real-blush" fill="${b.color}" filter="url(#rBlur28)" opacity="${b.intensity * 0.6}" ${blend('multiply')}>${shapes}</g>`;
    };

    P.realHighlighter = function () {
        const h = this.state.highlighter;
        if (!h || h.intensity <= 0.05) return '';
        return `
        <g id="real-highlighter" fill="${h.color}" opacity="${h.intensity * 0.75}" ${blend('screen')}>
            <g filter="url(#rBlur8)">
                <ellipse cx="305" cy="568" rx="55" ry="18" transform="rotate(-20 305 568)" />
                <ellipse cx="718" cy="568" rx="55" ry="18" transform="rotate(20 718 568)" />
                <ellipse cx="520" cy="910" rx="26" ry="14" />
                <ellipse cx="520" cy="300" rx="60" ry="22" opacity="0.6" />
            </g>
            <line x1="523" y1="520" x2="523" y2="625" stroke="${h.color}" stroke-width="12" stroke-linecap="round" filter="url(#rBlur3)" />
            <path d="M505 718 Q520 712 536 718" stroke="${h.color}" stroke-width="5" fill="none" filter="url(#rBlur3)" />
            <circle cx="524" cy="640" r="6" filter="url(#rBlur3)" />
        </g>`;
    };

    P.realFaceGems = function () {
        const style = this.state.faceGems.style;
        if (style === 'freckles') {
            const dots = [
                [395, 600, 2.4], [420, 590, 2], [445, 605, 2.6], [470, 585, 2], [500, 598, 2.3], [540, 596, 2.1],
                [570, 588, 2.4], [600, 604, 2], [625, 592, 2.5], [650, 606, 2.2], [380, 625, 2], [410, 622, 2.5],
                [640, 625, 2.3], [668, 618, 2], [455, 625, 1.8], [590, 627, 1.9], [520, 580, 1.8], [360, 610, 2.1]
            ];
            return `<g id="real-freckles" fill="#7a4a3a" opacity="0.5" filter="url(#rBlur1)" ${blend('multiply')}>${dots.map(d => `<circle cx="${d[0]}" cy="${d[1]}" r="${d[2]}" />`).join('')}</g>`;
        } else if (style === 'tears') {
            const gem = (x, y, r, stroke) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" stroke="${stroke}" stroke-width="1.5" />`;
            return `<g id="real-gems-tears" filter="url(#rGlow)">
                ${gem(360, 540, 7, '#c084fc')}${gem(352, 562, 5, '#e879f9')}${gem(346, 580, 3.5, '#c084fc')}
                ${gem(645, 540, 7, '#c084fc')}${gem(653, 562, 5, '#e879f9')}${gem(659, 580, 3.5, '#c084fc')}
            </g>`;
        } else if (style === 'brows') {
            const gem = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fef08a" stroke="#ca8a04" stroke-width="1.4" />`;
            return `<g id="real-gems-brows" filter="url(#rGlow)">
                ${gem(280, 392, 6)}${gem(298, 380, 4.5)}${gem(314, 371, 3.5)}
                ${gem(718, 392, 6)}${gem(700, 380, 4.5)}${gem(684, 371, 3.5)}
            </g>`;
        } else if (style === 'star') {
            const cx = 300, cy = 640, R = 18, r = 7.5;
            const pts = [];
            for (let i = 0; i < 10; i++) {
                const a = -Math.PI / 2 + i * Math.PI / 5;
                const rad = i % 2 === 0 ? R : r;
                pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
            }
            return `<g id="real-gems-star"><polygon points="${pts.join(' ')}" fill="#fbbf24" stroke="#d97706" stroke-width="1.2" filter="url(#rGlow)" /></g>`;
        }
        return '';
    };

    P.realEyeshadow = function () {
        const sh = this.state.eyeshadow;
        if (!sh || sh.style === 'none' || sh.intensity <= 0.05) return '';
        const I = sh.intensity;
        let shapes = '';

        if (sh.style === 'smokey') {
            const lid = `
                <path d="M298 482 C310 425 420 405 452 472 C405 448 335 455 298 482 Z" />
                <path d="M572 472 C605 405 715 425 726 482 C690 455 620 448 572 472 Z" />`;
            const lower = `
                <path d="M310 484 C345 512 410 510 442 486" fill="none" stroke="${sh.primary}" stroke-width="10" />
                <path d="M584 488 C615 510 685 508 714 482" fill="none" stroke="${sh.primary}" stroke-width="10" />`;
            shapes = `
                <g fill="url(#rShadowGrad)" filter="url(#rBlur8)" opacity="${I * 0.9}" ${blend('multiply')}>${lid}</g>
                <g fill="${sh.primary}" filter="url(#rBlur3)" opacity="${I * 0.75}" ${blend('multiply')}>
                    <path d="M305 482 C330 450 405 445 446 476 C405 460 340 462 305 482 Z" />
                    <path d="M578 476 C620 445 695 450 719 480 C685 462 620 460 578 476 Z" />
                </g>
                <g filter="url(#rBlur3)" opacity="${I * 0.7}" ${blend('multiply')}>${lower}</g>
                <g fill="url(#rShadowGrad)" filter="url(#rBlur8)" opacity="${I * 0.25}">${lid}</g>`;
        } else if (sh.style === 'glamWing') {
            const wing = `
                <path d="M300 478 L262 450 C300 418 412 408 452 470 C405 448 335 455 300 478 Z" />
                <path d="M572 470 C612 408 724 418 762 450 L724 478 C690 455 620 448 572 470 Z" />`;
            shapes = `
                <g fill="url(#rShadowGrad)" filter="url(#rBlur3)" opacity="${I * 0.85}" ${blend('multiply')}>${wing}</g>
                <g fill="url(#rShadowGrad)" filter="url(#rBlur3)" opacity="${I * 0.35}">${wing}</g>
                <g fill="none" stroke="${sh.secondary}" stroke-width="4" filter="url(#rBlur1)" opacity="${I * 0.8}" ${blend('screen')}>
                    <path d="M262 450 C285 470 300 478 318 482" />
                    <path d="M762 450 C740 470 724 478 706 482" />
                </g>`;
        } else if (sh.style === 'cutCrease') {
            shapes = `
                <g fill="none" stroke="${sh.primary}" stroke-width="16" filter="url(#rBlur8)" opacity="${I * 0.9}" ${blend('multiply')}>
                    <path d="M300 478 C318 438 410 425 448 462" />
                    <path d="M576 462 C612 425 705 438 724 478" />
                </g>
                <g fill="${sh.secondary}" filter="url(#rBlur1)" opacity="${I * 0.6}">
                    <path d="M312 478 C330 452 405 446 440 474 C405 458 340 460 312 478 Z" />
                    <path d="M584 474 C620 446 695 452 712 478 C684 460 620 458 584 474 Z" />
                </g>`;
        } else if (sh.style === 'halo') {
            shapes = `
                <g fill="url(#rHaloGrad)" filter="url(#rBlur8)" opacity="${I * 0.85}" ${blend('multiply')}>
                    <ellipse cx="376" cy="458" rx="78" ry="30" />
                    <ellipse cx="648" cy="458" rx="78" ry="30" />
                </g>
                <g fill="${sh.secondary}" filter="url(#rBlur3)" opacity="${I * 0.45}">
                    <ellipse cx="376" cy="462" rx="22" ry="12" />
                    <ellipse cx="648" cy="462" rx="22" ry="12" />
                </g>`;
        } else {
            // Lavado suave (sunset)
            shapes = `
                <g fill="url(#rShadowGrad)" filter="url(#rBlur8)" opacity="${I * 0.7}" ${blend('multiply')}>
                    <ellipse cx="376" cy="458" rx="76" ry="28" />
                    <ellipse cx="648" cy="458" rx="76" ry="28" />
                </g>`;
        }

        const glitter = sh.glitter ? `
            <g fill="url(#rGlitter)" opacity="0.85" filter="url(#rBlur1)">
                <path d="M312 478 C330 448 405 442 440 474 C405 456 340 458 312 478 Z" />
                <path d="M584 474 C620 442 695 448 712 478 C684 458 620 456 584 474 Z" />
            </g>` : '';

        return `<g id="real-eyeshadow">${shapes}${glitter}</g>`;
    };

    P.realEyeliner = function () {
        const style = this.state.eyeliner.style;
        const color = this.state.eyeliner.color || '#111';
        if (style === 'none') return '';

        const upperL = 'M310 480 C335 455 400 448 442 482';
        const upperR = 'M582 484 C620 450 690 452 714 478';
        const wingL = 'M322 470 L262 446 L312 484 Z';
        const wingR = 'M702 468 L762 444 L712 482 Z';
        let content = '';

        if (style === 'thin') {
            content = `<path d="${upperL}" stroke-width="4" /><path d="${upperR}" stroke-width="4" />`;
        } else if (style === 'cat') {
            content = `<path d="${upperL}" stroke-width="6" /><path d="${upperR}" stroke-width="6" />
                       <path d="${wingL}" fill="${color}" stroke-width="2" /><path d="${wingR}" fill="${color}" stroke-width="2" />`;
        } else if (style === 'bold') {
            content = `<path d="${upperL}" stroke-width="10" /><path d="${upperR}" stroke-width="10" />
                       <path d="M328 466 L252 440 L312 486 Z" fill="${color}" /><path d="M696 464 L772 438 L712 484 Z" fill="${color}" />
                       <path d="M314 486 C345 508 410 506 440 488" stroke-width="3.5" opacity="0.85" />
                       <path d="M584 490 C615 506 685 504 712 484" stroke-width="3.5" opacity="0.85" />`;
        } else if (style === 'graphic') {
            content = `<path d="${upperL}" stroke-width="6" /><path d="${upperR}" stroke-width="6" />
                       <path d="${wingL}" fill="${color}" /><path d="${wingR}" fill="${color}" />
                       <path d="M262 446 C300 418 405 412 446 456" stroke-width="4" />
                       <path d="M762 444 C724 416 620 412 578 456" stroke-width="4" />`;
        }
        return `<g id="real-eyeliner" stroke="${color}" fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#rBlur1)" opacity="0.95">${content}</g>`;
    };

    P.realLashes = function () {
        const style = this.state.lashes.style;
        if (style === 'natural') return '';
        const count = style === 'dramatic' ? 16 : 12;
        const baseLen = style === 'dramatic' ? 30 : 20;
        const width = style === 'dramatic' ? 3 : 2.3;

        const build = (pts, dirX) => {
            let out = '';
            for (let i = 0; i < count; i++) {
                const t = 0.04 + (i / (count - 1)) * 0.9;
                const [x, y] = bezier(pts, t);
                // Cílios mais longos no canto externo (t baixo = canto externo)
                const len = baseLen * (0.65 + (1 - t) * 0.6);
                const ang = (-90 - dirX * (30 + (1 - t) * 35)) * Math.PI / 180;
                const ex = x + Math.cos(ang) * len;
                const ey = y + Math.sin(ang) * len;
                const cx = x + Math.cos(ang) * len * 0.5 - dirX * 2;
                const cy = y + Math.sin(ang) * len * 0.5 + 4;
                out += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" />`;
            }
            return out;
        };

        return `<g id="real-lashes" stroke="#0b0b0b" stroke-width="${width}" fill="none" stroke-linecap="round" opacity="0.92">
            ${build(FACE.leftLash, 1)}${build(FACE.rightLash, -1)}
        </g>`;
    };

    P.realEyebrows = function () {
        const brows = this.state.eyebrows;
        const color = brows.color || '#3d2314';
        const style = brows.style || 'arched';
        // Ajuste do arco e espessura conforme o estilo
        const lift = { arched: -6, straight: 10, soft: 4, fluffy: -2 }[style] ?? 0;
        const thick = style === 'fluffy' ? 6 : 0;

        const left = `M263 418 C300 ${398 + lift} 345 ${386 + lift} 385 ${390 + lift} C420 ${393 + lift / 2} 450 ${400 - thick} 472 ${412 - thick} L470 ${432 + thick} C445 420 415 ${412 + thick} 385 ${410 + thick} C345 408 300 412 263 420 Z`;
        const right = `M583 ${414 - thick} C610 ${402 + lift / 2} 635 ${396 + lift} 662 ${393 + lift} C695 ${390 + lift} 718 400 732 415 C715 410 695 ${408 + thick} 662 ${410 + thick} C635 412 608 422 585 ${434 + thick} Z`;

        return `<g id="real-eyebrows" fill="${color}" filter="url(#rBlur1)">
            <g opacity="0.55" ${blend('multiply')}><path d="${left}" /><path d="${right}" /></g>
            <g opacity="0.25" ${blend('color')}><path d="${left}" /><path d="${right}" /></g>
        </g>`;
    };

    P.realLips = function () {
        const lips = this.state.lips;
        // Lábios "sem make" (estado limpo): mantém a boca natural da foto
        if (lips.color === '#e8a598' && lips.finish === 'matte') return '';

        const color = lips.color || '#c53030';
        const fill = lips.finish === 'ombre' ? 'url(#rLipOmbre)' : color;
        const shape = `<path d="${FACE.upperLip}" /><path d="${FACE.lowerLip}" />`;
        const lum = luminance(color);

        const gloss = lips.finish === 'gloss' ? `
            <g fill="#ffffff" ${blend('screen')}>
                <ellipse cx="505" cy="786" rx="34" ry="8" opacity="0.65" filter="url(#rBlur3)" />
                <ellipse cx="545" cy="782" rx="14" ry="4" opacity="0.8" filter="url(#rBlur1)" />
                <ellipse cx="490" cy="742" rx="10" ry="3" opacity="0.6" filter="url(#rBlur1)" />
                <ellipse cx="555" cy="740" rx="9" ry="3" opacity="0.55" filter="url(#rBlur1)" />
            </g>` : '';

        const glitter = lips.finish === 'glitter' ? `
            <g fill="url(#rGlitter)" opacity="0.9">${shape}</g>` : '';

        return `
        <g id="real-lips">
            <g fill="${fill}" filter="url(#rBlur1)">
                <g opacity="0.9" ${blend('color')}>${shape}</g>
                <g opacity="${lum < 0.35 ? 0.7 : 0.45}" ${blend('multiply')}>${shape}</g>
                ${lips.finish === 'matte' ? `<g opacity="0.25">${shape}</g>` : ''}
            </g>
            <path d="M414 766 C470 760 560 762 614 763" stroke="#2a0606" stroke-width="2.5" fill="none" opacity="0.35" filter="url(#rBlur1)" />
            ${gloss}
            ${glitter}
        </g>`;
    };

    P.realEarrings = function () {
        const style = this.state.accessories.earrings;
        if (style === 'none') return '';
        const L = [170, 712], R = [768, 712];
        if (style === 'goldHoops') {
            const hoop = ([x, y]) => `
                <circle cx="${x}" cy="${y + 42}" r="42" fill="none" stroke="#b8902a" stroke-width="7" />
                <circle cx="${x}" cy="${y + 42}" r="42" fill="none" stroke="#fff3b0" stroke-width="2" opacity="0.8" stroke-dasharray="40 30" />`;
            return `<g id="real-earrings" filter="drop-shadow(0 4px 4px rgba(0,0,0,0.35))">${hoop(L)}${hoop(R)}</g>`;
        } else if (style === 'pearlDrop') {
            const pearl = ([x, y]) => `
                <line x1="${x}" y1="${y}" x2="${x}" y2="${y + 38}" stroke="#d4af37" stroke-width="3" />
                <circle cx="${x}" cy="${y + 54}" r="16" fill="#fbfaf5" stroke="#d6d3c8" stroke-width="1.5" />
                <circle cx="${x - 5}" cy="${y + 48}" r="5" fill="#ffffff" />`;
            return `<g id="real-earrings" filter="drop-shadow(0 4px 4px rgba(0,0,0,0.35))">${pearl(L)}${pearl(R)}</g>`;
        } else if (style === 'crystalChandelier') {
            const ch = ([x, y]) => `
                <polygon points="${x},${y} ${x - 12},${y + 30} ${x + 12},${y + 30}" fill="#f43f5e" opacity="0.9" />
                <polygon points="${x},${y + 34} ${x - 20},${y + 70} ${x + 20},${y + 70}" fill="#fbcfe8" opacity="0.95" />
                <polygon points="${x},${y + 74} ${x - 9},${y + 100} ${x + 9},${y + 100}" fill="#f43f5e" />`;
            return `<g id="real-earrings" filter="drop-shadow(0 4px 6px rgba(244,63,94,0.5))">${ch(L)}${ch(R)}</g>`;
        }
        return '';
    };

    P.realHairclip = function () {
        const style = this.state.accessories.hairclip;
        if (style === 'tiara') {
            return `
            <g id="real-tiara" filter="drop-shadow(0 3px 4px rgba(0,0,0,0.4))">
                <path d="M300 128 Q490 40 690 118" stroke="#d4af37" stroke-width="7" fill="none" />
                <path d="M300 128 Q490 40 690 118" stroke="#fff3b0" stroke-width="2" fill="none" opacity="0.8" />
                <polygon points="492,30 480,72 504,72" fill="#ffffff" stroke="#d4af37" stroke-width="2" />
                <polygon points="420,52 411,84 429,84" fill="#ffffff" stroke="#d4af37" stroke-width="1.6" />
                <polygon points="565,50 556,82 574,82" fill="#ffffff" stroke="#d4af37" stroke-width="1.6" />
                <circle cx="492" cy="78" r="6" fill="#f472b6" />
            </g>`;
        } else if (style === 'pearlPins') {
            return `
            <g id="real-pearlpins" filter="drop-shadow(0 2px 3px rgba(0,0,0,0.4))">
                <circle cx="250" cy="240" r="11" fill="#fbfaf5" stroke="#d6d3c8" stroke-width="1.5" />
                <circle cx="280" cy="216" r="9.5" fill="#fbfaf5" stroke="#d6d3c8" stroke-width="1.5" />
                <circle cx="310" cy="196" r="8" fill="#fbfaf5" stroke="#d6d3c8" stroke-width="1.5" />
                <circle cx="246" cy="236" r="3.5" fill="#fff" /><circle cx="277" cy="212" r="3" fill="#fff" />
            </g>`;
        }
        return '';
    };

    P.realGlasses = function () {
        const style = this.state.accessories.glasses;
        if (style === 'catEye') {
            return `
            <g id="real-glasses" filter="drop-shadow(0 6px 6px rgba(0,0,0,0.35))">
                <path d="M262 468 L280 432 C335 418 425 425 458 462 C448 528 340 540 282 502 Z" fill="rgba(15,23,42,0.42)" stroke="#09090b" stroke-width="9" stroke-linejoin="round" />
                <path d="M762 466 L744 430 C689 416 599 423 566 460 C576 526 684 538 742 500 Z" fill="rgba(15,23,42,0.42)" stroke="#09090b" stroke-width="9" stroke-linejoin="round" />
                <path d="M458 458 Q512 438 566 456" stroke="#d4af37" stroke-width="6" fill="none" />
                <line x1="300" y1="448" x2="360" y2="518" stroke="#fff" stroke-width="4" opacity="0.35" />
                <line x1="600" y1="446" x2="660" y2="516" stroke="#fff" stroke-width="4" opacity="0.35" />
            </g>`;
        } else if (style === 'retroRound') {
            return `
            <g id="real-glasses" filter="drop-shadow(0 6px 6px rgba(0,0,0,0.3))">
                <circle cx="376" cy="480" r="78" fill="rgba(244,114,182,0.22)" stroke="#d4af37" stroke-width="6" />
                <circle cx="648" cy="480" r="78" fill="rgba(244,114,182,0.22)" stroke="#d4af37" stroke-width="6" />
                <path d="M454 470 Q512 452 570 470" stroke="#d4af37" stroke-width="6" fill="none" />
                <line x1="330" y1="430" x2="390" y2="510" stroke="#fff" stroke-width="4" opacity="0.4" />
                <line x1="602" y1="430" x2="662" y2="510" stroke="#fff" stroke-width="4" opacity="0.4" />
            </g>`;
        }
        return '';
    };

    // Seleção do modo: 'real' (foto) ou 'ilustrada' (vetorial original)
    const originalRender = P.renderSVG;
    P.renderSVG = function () {
        if (this.state.model === 'real' && window.REAL_MODEL_IMG) {
            return this.renderRealSVG();
        }
        return originalRender.call(this);
    };
})();
