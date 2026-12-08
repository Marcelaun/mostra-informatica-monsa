import * as THREE from '../libs/three.module.js';

// Procedural textures generator using Canvas
export class TextureGenerator {
    // Generate Grass Pitch with regulation soccer markings
    static createFieldTexture(width = 2048, height = 1024) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        // Grass Stripes (Lawn Mower alternating patterns)
        const stripes = 20;
        const stripeWidth = width / stripes;
        for (let i = 0; i < stripes; i++) {
            ctx.fillStyle = (i % 2 === 0) ? '#246b2b' : '#2d7c35';
            ctx.fillRect(i * stripeWidth, 0, stripeWidth, height);
            
            // Subtle grass blade noise
            ctx.fillStyle = (i % 2 === 0) ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)';
            for (let k = 0; k < 15; k++) {
                ctx.fillRect(i * stripeWidth + Math.random() * stripeWidth, 0, 1 + Math.random() * 2, height);
            }
        }

        // White Soccer Lines
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const margin = 60;
        const fieldW = width - margin * 2;
        const fieldH = height - margin * 2;
        const left = margin;
        const right = width - margin;
        const top = margin;
        const bottom = height - margin;
        const centerX = width / 2;
        const centerY = height / 2;

        // Outer boundary touchlines
        ctx.strokeRect(left, top, fieldW, fieldH);

        // Halfway line
        ctx.beginPath();
        ctx.moveTo(centerX, top);
        ctx.lineTo(centerX, bottom);
        ctx.stroke();

        // Center circle (radius ~ 9.15m scaled)
        const centerRadius = fieldH * 0.18;
        ctx.beginPath();
        ctx.arc(centerX, centerY, centerRadius, 0, Math.PI * 2);
        ctx.stroke();

        // Center spot
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
        ctx.fill();

        // Penalty boxes and Goal areas
        const penBoxW = fieldW * 0.16;
        const penBoxH = fieldH * 0.52;
        const goalAreaW = fieldW * 0.06;
        const goalAreaH = fieldH * 0.28;

        // Left Penalty Box (Team A)
        ctx.strokeRect(left, centerY - penBoxH / 2, penBoxW, penBoxH);
        // Left Goal Area (6-yard)
        ctx.strokeRect(left, centerY - goalAreaH / 2, goalAreaW, goalAreaH);
        // Left Penalty Spot
        const leftPenSpotX = left + penBoxW * 0.65;
        ctx.beginPath();
        ctx.arc(leftPenSpotX, centerY, 7, 0, Math.PI * 2);
        ctx.fill();
        // Left Penalty Arc
        ctx.beginPath();
        ctx.arc(leftPenSpotX, centerY, centerRadius * 0.8, -0.7, 0.7);
        ctx.stroke();

        // Right Penalty Box (Team B)
        ctx.strokeRect(right - penBoxW, centerY - penBoxH / 2, penBoxW, penBoxH);
        // Right Goal Area
        ctx.strokeRect(right - goalAreaW, centerY - goalAreaH / 2, goalAreaW, goalAreaH);
        // Right Penalty Spot
        const rightPenSpotX = right - penBoxW * 0.65;
        ctx.beginPath();
        ctx.arc(rightPenSpotX, centerY, 7, 0, Math.PI * 2);
        ctx.fill();
        // Right Penalty Arc
        ctx.beginPath();
        ctx.arc(rightPenSpotX, centerY, centerRadius * 0.8, Math.PI - 0.7, Math.PI + 0.7);
        ctx.stroke();

        // Corner Arcs
        const cornerR = 25;
        // Top-left
        ctx.beginPath();
        ctx.arc(left, top, cornerR, 0, Math.PI / 2);
        ctx.stroke();
        // Bottom-left
        ctx.beginPath();
        ctx.arc(left, bottom, cornerR, -Math.PI / 2, 0);
        ctx.stroke();
        // Top-right
        ctx.beginPath();
        ctx.arc(right, top, cornerR, Math.PI / 2, Math.PI);
        ctx.stroke();
        // Bottom-right
        ctx.beginPath();
        ctx.arc(right, bottom, cornerR, Math.PI, Math.PI * 1.5);
        ctx.stroke();

        const texture = new THREE.CanvasTexture(canvas);
        texture.anisotropy = 8;
        return texture;
    }

    // Classic Soccer Ball Pattern (Pentagons & Hexagons)
    static createBallTexture(size = 512) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        // White leather background with subtle gradient
        ctx.fillStyle = '#f8f9fa';
        ctx.fillRect(0, 0, size, size);

        // Draw regular grid of soccer pentagons/hexagons
        ctx.strokeStyle = '#222222';
        ctx.lineWidth = 4;
        ctx.fillStyle = '#111317';

        const drawPolygon = (x, y, radius, sides, filled = false) => {
            ctx.beginPath();
            for (let i = 0; i < sides; i++) {
                const angle = (i * 2 * Math.PI) / sides - Math.PI / 2;
                const px = x + radius * Math.cos(angle);
                const py = y + radius * Math.sin(angle);
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            if (filled) {
                ctx.fill();
            }
            ctx.stroke();
        };

        const cols = 5;
        const rows = 4;
        const dx = size / cols;
        const dy = size / rows;

        for (let r = 0; r <= rows; r++) {
            for (let c = 0; c <= cols; c++) {
                const cx = c * dx + (r % 2 === 1 ? dx / 2 : 0);
                const cy = r * dy;
                const isBlack = (r + c) % 2 === 0;
                drawPolygon(cx, cy, 38, isBlack ? 5 : 6, isBlack);
            }
        }

        // Texture bump seams
        ctx.strokeStyle = 'rgba(0,0,0,0.15)';
        ctx.lineWidth = 2;
        for (let y = 0; y < size; y += 40) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(size, y);
            ctx.stroke();
        }

        const texture = new THREE.CanvasTexture(canvas);
        return texture;
    }

    // Semi-transparent Goal Net Texture
    static createNetTexture(size = 256) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        // Clear background
        ctx.clearRect(0, 0, size, size);

        // White diamond netting
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 2.5;

        const step = 24;
        for (let x = -size; x < size * 2; x += step) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x + size, size);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(x + size, 0);
            ctx.lineTo(x, size);
            ctx.stroke();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(4, 2);
        return texture;
    }

    // Dynamic LED Advertising Stadium Boards
    static createAdBoardTexture(text = 'X1 FUTEBOL PRO ★ CHAMPIONS LEAGUE ★ BRASIL ★ 2026', bgColor = '#0f172a', accentColor = '#38bdf8') {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        // Gradient background
        const grad = ctx.createLinearGradient(0, 0, 1024, 0);
        grad.addColorStop(0, bgColor);
        grad.addColorStop(0.5, '#1e293b');
        grad.addColorStop(1, bgColor);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1024, 128);

        // Glowing top/bottom borders
        ctx.fillStyle = accentColor;
        ctx.fillRect(0, 0, 1024, 6);
        ctx.fillRect(0, 122, 1024, 6);

        // Text
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 38px "Outfit", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = 15;
        ctx.fillText(text, 512, 64);

        const texture = new THREE.CanvasTexture(canvas);
        return texture;
    }

    // Jersey texture with number and stripes
    static createJerseyTexture(baseColor = '#2563eb', stripeColor = '#ffffff', number = '10') {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');

        // Base color
        ctx.fillStyle = baseColor;
        ctx.fillRect(0, 0, 256, 256);

        // Vertical stripes
        ctx.fillStyle = stripeColor;
        const stripeW = 28;
        for (let x = 32; x < 256; x += 64) {
            ctx.fillRect(x, 0, stripeW, 256);
        }

        // Chest Shield / Logo
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(65, 80, 16, 0, Math.PI * 2);
        ctx.fill();

        // Number on back
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 6;
        ctx.font = 'bold 80px "Outfit", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeText(number, 160, 130);
        ctx.fillText(number, 160, 130);

        return new THREE.CanvasTexture(canvas);
    }
}
