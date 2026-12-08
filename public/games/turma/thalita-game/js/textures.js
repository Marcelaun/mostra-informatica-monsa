// Procedural Canvas Texture Generator for TVD 3D Game
const TVDTextures = {
    // Cobblestone Street
    createCobblestones: function() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Dark damp mortar background
        ctx.fillStyle = '#1c1c22';
        ctx.fillRect(0, 0, 512, 512);

        const rows = 16;
        const cols = 16;
        const h = 512 / rows;
        const w = 512 / cols;

        for (let r = 0; r < rows; r++) {
            const offset = (r % 2) * (w / 2);
            for (let c = -1; c <= cols; c++) {
                const x = c * w + offset + (Math.random() * 4 - 2);
                const y = r * h + (Math.random() * 4 - 2);
                const stoneW = w - 4;
                const stoneH = h - 4;

                // Subtle variations in stone tone (cool grey, wet slate)
                const shade = 35 + Math.floor(Math.random() * 25);
                const blueTint = Math.floor(Math.random() * 10);
                ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 6 + blueTint})`;

                // Rounded stone
                ctx.beginPath();
                ctx.roundRect(x + 2, y + 2, stoneW, stoneH, 6);
                ctx.fill();

                // Highlight edge
                ctx.strokeStyle = `rgba(255, 255, 255, 0.08)`;
                ctx.lineWidth = 1.5;
                ctx.stroke();

                // Inner noise/grit
                for (let n = 0; n < 8; n++) {
                    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.06)';
                    ctx.fillRect(x + 6 + Math.random() * (stoneW - 12), y + 6 + Math.random() * (stoneH - 12), 2, 2);
                }
            }
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(8, 8);
        return texture;
    },

    // Weathered Red/Brown Brick (Clock Tower & Buildings)
    createBricks: function() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#2b2320'; // Mortar
        ctx.fillRect(0, 0, 512, 512);

        const rows = 32;
        const h = 512 / rows;
        const w = 32;

        for (let r = 0; r < rows; r++) {
            const offset = (r % 2) * (w / 2);
            for (let c = -1; c < 18; c++) {
                const x = c * w + offset;
                const y = r * h;

                // Weathered dark red/terracotta TVD brick tone
                const rVal = 70 + Math.floor(Math.random() * 45);
                const gVal = 25 + Math.floor(Math.random() * 20);
                const bVal = 20 + Math.floor(Math.random() * 15);
                ctx.fillStyle = `rgb(${rVal}, ${gVal}, ${bVal})`;

                ctx.fillRect(x + 1, y + 1, w - 2, h - 2);

                // Weathered texture
                if (Math.random() > 0.4) {
                    ctx.fillStyle = 'rgba(0,0,0,0.25)';
                    ctx.fillRect(x + 2, y + 2, Math.random() * (w - 4), Math.random() * (h - 3));
                }
            }
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(4, 8);
        return texture;
    },

    // Aged Gothic Wood Planks (Grill Tavern & Salvatore Roofs)
    createWoodPlanks: function() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#1c1510';
        ctx.fillRect(0, 0, 512, 512);

        const planks = 12;
        const plankH = 512 / planks;

        for (let i = 0; i < planks; i++) {
            const y = i * plankH;
            const woodTone = 38 + Math.floor(Math.random() * 20);
            ctx.fillStyle = `rgb(${woodTone + 15}, ${woodTone + 5}, ${woodTone - 5})`;
            ctx.fillRect(0, y + 1, 512, plankH - 2);

            // Wood grain lines
            ctx.strokeStyle = 'rgba(15, 10, 5, 0.45)';
            ctx.lineWidth = 1;
            for (let g = 0; g < 6; g++) {
                const gy = y + 4 + Math.random() * (plankH - 8);
                ctx.beginPath();
                ctx.moveTo(0, gy);
                ctx.bezierCurveTo(150, gy + Math.random() * 4 - 2, 350, gy + Math.random() * 4 - 2, 512, gy);
                ctx.stroke();
            }

            // Nails
            ctx.fillStyle = '#0a0805';
            ctx.beginPath();
            ctx.arc(24, y + plankH / 2, 2.5, 0, Math.PI * 2);
            ctx.arc(488, y + plankH / 2, 2.5, 0, Math.PI * 2);
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(2, 2);
        return texture;
    },

    // Clock Face with Roman Numerals (Iconic Mystic Falls Clock Tower)
    createClockFace: function() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Outer ornate gold/brass rim
        ctx.fillStyle = '#221a0f';
        ctx.fillRect(0, 0, 512, 512);

        // Dial face background (creamy antique parchment)
        ctx.beginPath();
        ctx.arc(256, 256, 230, 0, Math.PI * 2);
        ctx.fillStyle = '#f5eedb';
        ctx.fill();
        ctx.lineWidth = 14;
        ctx.strokeStyle = '#d4af37'; // Antique gold
        ctx.stroke();

        ctx.lineWidth = 4;
        ctx.strokeStyle = '#3d2e14';
        ctx.stroke();

        // Numerals
        ctx.fillStyle = '#11100e';
        ctx.font = 'bold 36px "Cinzel", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
        for (let i = 0; i < 12; i++) {
            const angle = (i * 30 - 90) * (Math.PI / 180);
            const x = 256 + Math.cos(angle) * 170;
            const y = 256 + Math.sin(angle) * 170;
            ctx.fillText(numerals[i], x, y);
        }

        // Minute tick marks
        for (let m = 0; m < 60; m++) {
            const angle = (m * 6 - 90) * (Math.PI / 180);
            const rInner = m % 5 === 0 ? 195 : 205;
            const rOuter = 212;
            ctx.beginPath();
            ctx.moveTo(256 + Math.cos(angle) * rInner, 256 + Math.sin(angle) * rInner);
            ctx.lineTo(256 + Math.cos(angle) * rOuter, 256 + Math.sin(angle) * rOuter);
            ctx.lineWidth = m % 5 === 0 ? 3 : 1.5;
            ctx.strokeStyle = '#11100e';
            ctx.stroke();
        }

        // Mystic Falls text in center
        ctx.font = '14px "Cinzel", serif';
        ctx.fillStyle = '#5c4826';
        ctx.fillText('MYSTIC FALLS', 256, 195);
        ctx.font = '10px "Cinzel", serif';
        ctx.fillText('EST. 1860', 256, 315);

        // Clock Hands (Set at Midnight 12:00 for TVD theme!)
        ctx.strokeStyle = '#11100e';
        ctx.lineWidth = 8;
        ctx.beginPath(); // Hour hand pointing to XII
        ctx.moveTo(256, 256);
        ctx.lineTo(256, 120);
        ctx.stroke();

        ctx.lineWidth = 5;
        ctx.beginPath(); // Minute hand pointing slightly past XII (12:05)
        ctx.moveTo(256, 256);
        ctx.lineTo(275, 80);
        ctx.stroke();

        // Center pinion
        ctx.beginPath();
        ctx.arc(256, 256, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#d4af37';
        ctx.fill();
        ctx.stroke();

        return new THREE.CanvasTexture(canvas);
    },

    // Stained Glass / Crypt Window
    createStainedGlass: function() {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#150505';
        ctx.fillRect(0, 0, 256, 512);

        // Gothic Arch Glass
        const colors = ['#7f1d1d', '#991b1b', '#1e3a8a', '#1e40af', '#581c87', '#b45309'];
        for (let y = 30; y < 480; y += 45) {
            for (let x = 20; x < 236; x += 40) {
                ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
                ctx.fillRect(x + 2, y + 2, 36, 41);

                // Lead framing
                ctx.strokeStyle = '#050505';
                ctx.lineWidth = 4;
                ctx.strokeRect(x, y, 40, 45);
            }
        }

        const texture = new THREE.CanvasTexture(canvas);
        return texture;
    },

    // Weathered Ancient Tombstone / Crypt Stone
    createCryptStone: function() {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');

        // Dark grey weathered granite
        ctx.fillStyle = '#2d3135';
        ctx.fillRect(0, 0, 256, 256);

        // Cracks and moss
        ctx.fillStyle = '#1c211e';
        for (let i = 0; i < 400; i++) {
            ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
        }

        // Greenish moss patches
        ctx.fillStyle = 'rgba(34, 60, 36, 0.4)';
        for (let m = 0; m < 8; m++) {
            ctx.beginPath();
            ctx.arc(Math.random() * 256, Math.random() * 256, 15 + Math.random() * 25, 0, Math.PI * 2);
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(2, 2);
        return texture;
    },

    // Moon Texture
    createMoonTexture: function() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Bright luminous sphere surface
        ctx.fillStyle = '#e8ecf2';
        ctx.fillRect(0, 0, 512, 512);

        // Maria (Dark lunar plains)
        ctx.fillStyle = 'rgba(150, 160, 175, 0.45)';
        for (let i = 0; i < 25; i++) {
            ctx.beginPath();
            ctx.arc(Math.random() * 512, Math.random() * 512, 30 + Math.random() * 80, 0, Math.PI * 2);
            ctx.fill();
        }

        // Craters
        for (let c = 0; c < 50; c++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            const r = 4 + Math.random() * 16;
            ctx.strokeStyle = 'rgba(110, 120, 135, 0.6)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.stroke();
        }

        return new THREE.CanvasTexture(canvas);
    }
};

window.TVDTextures = TVDTextures;
