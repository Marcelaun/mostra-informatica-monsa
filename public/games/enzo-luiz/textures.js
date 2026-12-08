/**
 * Procedural Canvas Texture Generator for Three.js
 * Creates crisp, beautiful stylized textures with zero external asset loading!
 */

const TextureGenerator = {
    // Terreno de Grama Estilizada Fantasia
    createGrassTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Fundo verde musgo / floresta
        const grad = ctx.createLinearGradient(0, 0, 512, 512);
        grad.addColorStop(0, '#15803d');
        grad.addColorStop(0.5, '#166534');
        grad.addColorStop(1, '#14532d');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 512);

        // Lâminas de grama e manchas texturizadas
        for (let i = 0; i < 3000; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            const len = 3 + Math.random() * 7;
            const angle = Math.random() * Math.PI;

            ctx.strokeStyle = Math.random() > 0.4 ? 'rgba(74, 222, 128, 0.25)' : 'rgba(21, 128, 61, 0.3)';
            ctx.lineWidth = 1 + Math.random() * 1.5;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
            ctx.stroke();
        }

        // Pequenas flores místicas azuis e douradas
        for (let i = 0; i < 40; i++) {
            const fx = Math.random() * 512;
            const fy = Math.random() * 512;
            ctx.fillStyle = Math.random() > 0.5 ? '#38bdf8' : '#fef08a';
            ctx.beginPath();
            ctx.arc(fx, fy, 2, 0, Math.PI * 2);
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(12, 12);
        return texture;
    },

    // Calçada de Pedra / Ruínas Antigas
    createCobbleTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#334155';
        ctx.fillRect(0, 0, 512, 512);

        const rows = 8;
        const cols = 8;
        const w = 512 / cols;
        const h = 512 / rows;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const offsetX = (r % 2) * (w / 2);
                const x = (c * w + offsetX) % 512;
                const y = r * h;

                const brightness = 60 + Math.floor(Math.random() * 40);
                ctx.fillStyle = `rgb(${brightness}, ${brightness + 5}, ${brightness + 12})`;
                ctx.fillRect(x + 2, y + 2, w - 4, h - 4);

                // Highlight
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
                ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
            }
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(6, 6);
        return texture;
    },

    // Círculo Sagrado / Santuário de Cura
    createSanctuaryRuneTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');
        const cx = 256;
        const cy = 256;

        ctx.clearRect(0, 0, 512, 512);

        // Anéis concêntricos brilhantes
        ctx.strokeStyle = '#00f0ff';
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 15;

        // Anel Externo
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, 230, 0, Math.PI * 2);
        ctx.stroke();

        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 210, 0, Math.PI * 2);
        ctx.stroke();

        // Estrela de 8 pontas mística
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = (i * Math.PI) / 4;
            const r1 = 200;
            const r2 = 90;
            const x1 = cx + Math.cos(angle) * r1;
            const y1 = cy + Math.sin(angle) * r1;
            const x2 = cx + Math.cos(angle + Math.PI / 8) * r2;
            const y2 = cy + Math.sin(angle + Math.PI / 8) * r2;
            if (i === 0) ctx.moveTo(x1, y1);
            else ctx.lineTo(x1, y1);
            ctx.lineTo(x2, y2);
        }
        ctx.closePath();
        ctx.stroke();

        // Anel Central
        ctx.beginPath();
        ctx.arc(cx, cy, 70, 0, Math.PI * 2);
        ctx.stroke();

        // Símbolos arcanos decorativos
        ctx.fillStyle = '#a855f7';
        for (let i = 0; i < 12; i++) {
            const angle = (i * Math.PI) / 6;
            const rx = cx + Math.cos(angle) * 150;
            const ry = cy + Math.sin(angle) * 150;
            ctx.beginPath();
            ctx.arc(rx, ry, 6, 0, Math.PI * 2);
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);
        return texture;
    },

    // Textura Vulcânica Rachada para o Boss Golem
    createGolemVolcanicTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');

        // Pedra escura de basalto
        ctx.fillStyle = '#1c1917';
        ctx.fillRect(0, 0, 256, 256);

        // Fissuras de lava ardente
        ctx.strokeStyle = '#ef4444';
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 10;
        ctx.lineWidth = 3;

        for (let i = 0; i < 14; i++) {
            let x = Math.random() * 256;
            let y = Math.random() * 256;
            ctx.beginPath();
            ctx.moveTo(x, y);
            for (let step = 0; step < 5; step++) {
                x += (Math.random() - 0.5) * 60;
                y += (Math.random() - 0.5) * 60;
                ctx.lineTo(x, y);
            }
            ctx.stroke();
        }

        // Núcleos amarelos quentes no centro das fissuras
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1;
        for (let i = 0; i < 8; i++) {
            let x = Math.random() * 256;
            let y = Math.random() * 256;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + (Math.random() - 0.5) * 40, y + (Math.random() - 0.5) * 40);
            ctx.stroke();
        }

        return new THREE.CanvasTexture(canvas);
    },

    // Sprite de Partícula Brilhante (Glow Point / Flare)
    createParticleGlowTexture(colorHex = '#ffffff') {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');

        const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, colorHex);
        grad.addColorStop(0.3, 'rgba(255, 255, 255, 0.7)');
        grad.addColorStop(0.6, 'rgba(0, 240, 255, 0.3)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);

        return new THREE.CanvasTexture(canvas);
    },

    // Sprite de Fogo para Projéteis
    createFireParticleTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');

        const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        grad.addColorStop(0, '#fef08a');
        grad.addColorStop(0.25, '#f97316');
        grad.addColorStop(0.6, '#dc2626');
        grad.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);

        return new THREE.CanvasTexture(canvas);
    },

    // Céu Celestial Místico com Estrelas e Nebulosa (Impede que o mundo fique preto!)
    createSkyTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Gradiente do Céu (Cúpula Cósmica)
        const grad = ctx.createLinearGradient(0, 0, 0, 512);
        grad.addColorStop(0, '#020617'); // Topo: Espaço profundo
        grad.addColorStop(0.4, '#0f172a'); // Meio: Nebulosa Índigo
        grad.addColorStop(0.7, '#1e1b4b'); // Roxo místico
        grad.addColorStop(1, '#090d16'); // Horizonte místico
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1024, 512);

        // Estrelas cintilantes de vários tamanhos
        for (let i = 0; i < 400; i++) {
            const x = Math.random() * 1024;
            const y = Math.random() * 380; // Principalmente no céu
            const r = Math.random() * 1.5;
            const alpha = 0.4 + Math.random() * 0.6;
            ctx.fillStyle = Math.random() > 0.3 ? `rgba(255, 255, 255, ${alpha})` : `rgba(56, 189, 248, ${alpha})`;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }

        // Névoa brilhante de poeira estelar
        for (let i = 0; i < 8; i++) {
            const cx = Math.random() * 1024;
            const cy = 80 + Math.random() * 200;
            const rad = 60 + Math.random() * 120;
            const nebGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
            nebGrad.addColorStop(0, 'rgba(168, 85, 247, 0.15)');
            nebGrad.addColorStop(0.5, 'rgba(0, 240, 255, 0.08)');
            nebGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = nebGrad;
            ctx.beginPath();
            ctx.arc(cx, cy, rad, 0, Math.PI * 2);
            ctx.fill();
        }

        return new THREE.CanvasTexture(canvas);
    },

    // Barreira Mágica Rúnica Circular
    createBarrierTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = 'rgba(0, 240, 255, 0.03)';
        ctx.fillRect(0, 0, 256, 256);

        // Linhas de energia em grade hexagonal
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.35)';
        ctx.lineWidth = 2;
        for (let y = 0; y < 256; y += 32) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(256, y);
            ctx.stroke();
        }
        for (let x = 0; x < 256; x += 32) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, 256);
            ctx.stroke();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(24, 4);
        return texture;
    },

    // Terreno de Areia Dourada do Deserto Escaldante
    createDesertSandTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Gradiente base de areia dourada
        const grad = ctx.createLinearGradient(0, 0, 512, 512);
        grad.addColorStop(0, '#d97706'); // Âmbar quente
        grad.addColorStop(0.5, '#b45309'); // Ouro queimado
        grad.addColorStop(1, '#92400e'); // Marrom dourado
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 512);

        // Ondulações de dunas de areia (sand dunes ripples)
        for (let y = 0; y < 512; y += 12) {
            ctx.strokeStyle = (y % 24 === 0) ? 'rgba(254, 215, 170, 0.35)' : 'rgba(120, 53, 15, 0.3)';
            ctx.lineWidth = 2 + Math.random() * 2;
            ctx.beginPath();
            ctx.moveTo(0, y);
            for (let x = 0; x <= 512; x += 32) {
                const waveY = y + Math.sin(x * 0.04) * 5 + Math.cos(x * 0.02) * 3;
                ctx.lineTo(x, waveY);
            }
            ctx.stroke();
        }

        // Grãos de areia cintilantes ao sol
        for (let i = 0; i < 4000; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            const isSparkle = Math.random() > 0.85;
            ctx.fillStyle = isSparkle ? 'rgba(255, 251, 235, 0.6)' : 'rgba(245, 158, 11, 0.25)';
            ctx.fillRect(x, y, 1.5, 1.5);
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(16, 16);
        return texture;
    },

    // Céu do Deserto: Pôr do Sol Escaldante com Névoa de Poeira
    createDesertSkyTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        const grad = ctx.createLinearGradient(0, 0, 0, 512);
        grad.addColorStop(0, '#451a03'); // Marrom escuro no zênite
        grad.addColorStop(0.3, '#7c2d12'); // Vermelho tijolo
        grad.addColorStop(0.65, '#ea580c'); // Laranja incandescente
        grad.addColorStop(0.9, '#f59e0b'); // Dourado brilhante no horizonte
        grad.addColorStop(1, '#78350f'); // Poeira avermelhada do solo
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1024, 512);

        // Sol Poente Escaldante Gigante
        const sunGrad = ctx.createRadialGradient(512, 380, 10, 512, 380, 180);
        sunGrad.addColorStop(0, '#ffffff');
        sunGrad.addColorStop(0.2, '#fef08a');
        sunGrad.addColorStop(0.6, 'rgba(249, 115, 22, 0.7)');
        sunGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = sunGrad;
        ctx.beginPath();
        ctx.arc(512, 380, 180, 0, Math.PI * 2);
        ctx.fill();

        // Névoa de calor e partículas de areia no horizonte
        for (let i = 0; i < 200; i++) {
            const x = Math.random() * 1024;
            const y = 300 + Math.random() * 180;
            ctx.fillStyle = 'rgba(254, 215, 170, 0.2)';
            ctx.beginPath();
            ctx.arc(x, y, 1 + Math.random() * 2, 0, Math.PI * 2);
            ctx.fill();
        }

        return new THREE.CanvasTexture(canvas);
    },

    // Terreno Glacial: Folha de Gelo Cristalino com Rachaduras
    createIceGlacierTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Fundo azul ciano profundo e translúcido
        const grad = ctx.createLinearGradient(0, 0, 512, 512);
        grad.addColorStop(0, '#0c4a6e'); // Azul oceano profundo
        grad.addColorStop(0.5, '#0284c7'); // Azul glacial
        grad.addColorStop(1, '#38bdf8'); // Ciano brilhante
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 512);

        // Rachaduras e fissuras no gelo
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.75)';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 18; i++) {
            let cx = Math.random() * 512;
            let cy = Math.random() * 512;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            for (let j = 0; j < 5; j++) {
                cx += (Math.random() - 0.5) * 80;
                cy += (Math.random() - 0.5) * 80;
                ctx.lineTo(cx, cy);
            }
            ctx.stroke();
        }

        // Cristais de neve e geada brilhantes
        for (let i = 0; i < 2500; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            ctx.fillStyle = Math.random() > 0.4 ? 'rgba(255, 255, 255, 0.55)' : 'rgba(186, 230, 253, 0.4)';
            ctx.fillRect(x, y, 1.5, 1.5);
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(14, 14);
        return texture;
    },

    // Céu Glacial: Aurora Boreal Noturna Cintilante
    createIceSkyTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Noite polar índigo profunda
        const grad = ctx.createLinearGradient(0, 0, 0, 512);
        grad.addColorStop(0, '#020617'); // Preto azulado profundo
        grad.addColorStop(0.5, '#082f49'); // Azul noite do ártico
        grad.addColorStop(1, '#0e7490'); // Ciano no horizonte de gelo
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1024, 512);

        // Faixas ondulantes de Aurora Boreal (Verde Esmeralda e Ciano Turquesa)
        for (let a = 0; a < 4; a++) {
            const yBase = 120 + a * 50;
            const color = a % 2 === 0 ? 'rgba(52, 211, 153, 0.28)' : 'rgba(6, 182, 212, 0.25)';
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(0, yBase);
            for (let x = 0; x <= 1024; x += 40) {
                const yOff = Math.sin(x * 0.008 + a) * 45 + Math.cos(x * 0.015) * 25;
                ctx.lineTo(x, yBase + yOff);
            }
            ctx.lineTo(1024, yBase + 120);
            ctx.lineTo(0, yBase + 120);
            ctx.closePath();
            ctx.fill();
        }

        // Estrelas frias e cadentes do ártico
        for (let i = 0; i < 450; i++) {
            const x = Math.random() * 1024;
            const y = Math.random() * 400;
            ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(165, 243, 252, 0.8)';
            ctx.beginPath();
            ctx.arc(x, y, 1.2, 0, Math.PI * 2);
            ctx.fill();
        }

        return new THREE.CanvasTexture(canvas);
    },

    // Terreno Cósmico do Espaço Sideral: Basalto Obsidiano com Runas Estelares
    createCosmicVoidTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Basalto escuro do vácuo espacial
        const grad = ctx.createLinearGradient(0, 0, 512, 512);
        grad.addColorStop(0, '#020617');
        grad.addColorStop(0.5, '#0f172a');
        grad.addColorStop(1, '#1e1b4b');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 512);

        // Linhas de constelação e circuitos celestiais
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.35)';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 20; i++) {
            const x1 = Math.random() * 512;
            const y1 = Math.random() * 512;
            const x2 = x1 + (Math.random() - 0.5) * 100;
            const y2 = y1 + (Math.random() - 0.5) * 100;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();

            // Ponto estelar nas junções
            ctx.fillStyle = '#00f0ff';
            ctx.beginPath();
            ctx.arc(x1, y1, 2, 0, Math.PI * 2);
            ctx.fill();
        }

        // Poeira estelar e nebulas incrustadas na rocha
        for (let i = 0; i < 3000; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            ctx.fillStyle = Math.random() > 0.6 ? 'rgba(0, 240, 255, 0.4)' : 'rgba(216, 180, 254, 0.35)';
            ctx.fillRect(x, y, 1.2, 1.2);
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(12, 12);
        return texture;
    },

    // Céu do Espaço Sideral: Nebulosas Cósmicas, Galáxias e Aglomerados
    createSpaceSkyTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Vácuo absoluto
        ctx.fillStyle = '#030014';
        ctx.fillRect(0, 0, 1024, 512);

        // Grande Nebulosa Galáctica Magenta e Roxa
        const neb1 = ctx.createRadialGradient(320, 200, 30, 320, 200, 260);
        neb1.addColorStop(0, 'rgba(236, 72, 153, 0.35)'); // Magenta
        neb1.addColorStop(0.4, 'rgba(147, 51, 234, 0.25)'); // Roxo cósmico
        neb1.addColorStop(0.8, 'rgba(59, 130, 246, 0.1)'); // Azul profundo
        neb1.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = neb1;
        ctx.beginPath();
        ctx.arc(320, 200, 260, 0, Math.PI * 2);
        ctx.fill();

        // Segunda Nebulosa Ciano e Esmeralda no outro lado
        const neb2 = ctx.createRadialGradient(780, 260, 20, 780, 260, 240);
        neb2.addColorStop(0, 'rgba(6, 182, 212, 0.32)'); // Ciano vivo
        neb2.addColorStop(0.5, 'rgba(56, 189, 248, 0.18)');
        neb2.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = neb2;
        ctx.beginPath();
        ctx.arc(780, 260, 240, 0, Math.PI * 2);
        ctx.fill();

        // Milhares de estrelas brilhantes e gigantes cósmicas
        for (let i = 0; i < 800; i++) {
            const x = Math.random() * 1024;
            const y = Math.random() * 512;
            const r = Math.random() < 0.05 ? 2.5 : (Math.random() < 0.25 ? 1.5 : 0.8);
            const colorRand = Math.random();
            let c = '#ffffff';
            if (colorRand > 0.7) c = '#38bdf8';
            else if (colorRand > 0.5) c = '#f472b6';
            else if (colorRand > 0.3) c = '#fef08a';

            ctx.fillStyle = c;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }

        return new THREE.CanvasTexture(canvas);
    },

    // Textura do Vórtice do Portal Dimensional (Interdimensional Swirling Rift)
    createPortalTexture(primaryColor = '#00f0ff', secondaryColor = '#7c3aed') {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');
        const cx = 256;
        const cy = 256;

        ctx.fillStyle = '#050314';
        ctx.fillRect(0, 0, 512, 512);

        // Vórtice espiral
        for (let r = 240; r > 10; r -= 14) {
            const angleOffset = (240 - r) * 0.08;
            const grad = ctx.createLinearGradient(
                cx + Math.cos(angleOffset) * r,
                cy + Math.sin(angleOffset) * r,
                cx - Math.cos(angleOffset) * r,
                cy - Math.sin(angleOffset) * r
            );
            grad.addColorStop(0, primaryColor);
            grad.addColorStop(0.5, secondaryColor);
            grad.addColorStop(1, '#ffffff');

            ctx.strokeStyle = grad;
            ctx.lineWidth = 9;
            ctx.beginPath();
            ctx.arc(cx, cy, r, angleOffset, angleOffset + Math.PI * 1.6);
            ctx.stroke();
        }

        // Núcleo brilhante cósmico central
        const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 75);
        coreGrad.addColorStop(0, '#ffffff');
        coreGrad.addColorStop(0.4, primaryColor);
        coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, 75, 0, Math.PI * 2);
        ctx.fill();

        return new THREE.CanvasTexture(canvas);
    }
};

window.TextureGenerator = TextureGenerator;
