/**
 * Fashion Runway 3D - Modular Doll Layer Renderer
 * Renders every element of the fashion doll independently on high-DPI Canvas
 * (Hair, Skin, Eyes, Lips, Tops, Bottoms, Dresses, Shoes, Accessories)
 */

class GlamDollRenderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) {
            console.error("Doll canvas not found: " + canvasId);
            return;
        }
        this.ctx = this.canvas.getContext('2d');

        // Current style state (Every element is completely separated and swappable!)
        this.style = {
            skinTone: '#D9A066', // Porcelana, Bronze, Morena, Ébano
            eyeColor: '#2d6a4f', // Verde Esmeralda, Azul, Castanho, Mel
            lipstickColor: '#C41E3A', // Red Carpet, Nude, Vinho, Rosa, Ouro
            hairStyle: 'waves', // waves, bun, bob, afro, pony, braids
            hairColor: '#4a2511', // Castanho, Platinado, Preto, Ruivo, Rosa, Azul
            clothingType: 'separates', // 'separates' (top + bottom) or 'dress' (full gown)
            dressId: null, // 'mermaid_gold', 'femme_red', 'princess_pink', 'cyber_mini'
            topId: 'lace_crop', // 'lace_crop', 'gold_corset', 'velvet_bustier', 'cyber_top', 'noir_silk'
            bottomId: 'lilac_shorts', // 'lilac_shorts', 'gold_skirt', 'red_slit', 'princess_tulle', 'palazzo_pants'
            shoesId: 'stiletto_gold', // 'stiletto_gold', 'scarpin_red', 'crystal_sandal', 'boots_black'
            accessories: {
                tiara: false,
                wings: false,
                jewelry: true,
                glasses: false,
                clutch: false
            }
        };

        this.render();
    }

    render() {
        if (!this.ctx) return;
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.clearRect(0, 0, w, h);

        // Center origin coordinates for the doll
        const cx = w * 0.5; // 320px
        const cy = h * 0.5; // 460px

        // 1. Floor Contact Soft Shadow
        this.drawShadow(ctx, cx, h - 35);

        // 2. Wings (drawn behind body if enabled)
        if (this.style.accessories.wings) {
            this.drawWings(ctx, cx, cy - 80);
        }

        // 3. Hair Back Strands (drawn behind back and shoulders)
        this.drawHairBack(ctx, cx, cy - 250);

        // 4. Mannequin Body (Legs, Torso, Arms, Hands, Head)
        this.drawBody(ctx, cx, cy);

        // 5. Footwear / Shoes
        this.drawShoes(ctx, cx, h - 45);

        // 6. Clothing (Separates or Full Gown)
        if (this.style.clothingType === 'dress' && this.style.dressId) {
            this.drawFullDress(ctx, cx, cy);
        } else {
            // Draw Bottom first, then Top
            this.drawBottom(ctx, cx, cy);
            this.drawTop(ctx, cx, cy);
        }

        // 7. Facial Features (Eyes, Eyebrows, Blush, Glossy Lips)
        this.drawFace(ctx, cx, cy - 275);

        // 8. Jewelry (Choker, Earrings)
        if (this.style.accessories.jewelry) {
            this.drawJewelry(ctx, cx, cy - 235);
        }

        // 9. Hair Front Waves & Bangs (cascading over shoulders)
        this.drawHairFront(ctx, cx, cy - 250);

        // 10. Tiara / Crown (on top of hair)
        if (this.style.accessories.tiara) {
            this.drawTiara(ctx, cx, cy - 365);
        }

        // 11. Sunglasses (over eyes)
        if (this.style.accessories.glasses) {
            this.drawSunglasses(ctx, cx, cy - 280);
        }

        // 12. Hand Clutch Bag
        if (this.style.accessories.clutch) {
            this.drawClutch(ctx, cx - 125, cy + 50);
        }
    }

    // ================= 1. FLOOR SHADOW =================
    drawShadow(ctx, x, y) {
        ctx.save();
        const grad = ctx.createRadialGradient(x, y, 10, x, y, 130);
        grad.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
        grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.2)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(x, y, 140, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // ================= 2. ANGEL WINGS =================
    drawWings(ctx, cx, cy) {
        ctx.save();
        // Golden Victoria's Secret Fashion Show Feathered Wings
        [-1, 1].forEach(side => {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(side, 1);

            // Wing frame
            for (let f = 0; f < 9; f++) {
                const angle = -0.4 + f * 0.16;
                const len = 180 + f * 18;
                ctx.save();
                ctx.rotate(angle);

                const grad = ctx.createLinearGradient(0, 0, len, 0);
                grad.addColorStop(0, '#ffd700');
                grad.addColorStop(0.5, '#fff4cc');
                grad.addColorStop(1, '#e5c07b');

                ctx.fillStyle = grad;
                ctx.strokeStyle = '#b8941f';
                ctx.lineWidth = 2;

                ctx.beginPath();
                ctx.moveTo(30, -10);
                ctx.quadraticCurveTo(len * 0.5, -35, len, 0);
                ctx.quadraticCurveTo(len * 0.6, 25, 30, 15);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Specular feather glitter
                ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
                ctx.beginPath();
                ctx.ellipse(len * 0.6, -5, 25, 4, 0, 0, Math.PI * 2);
                ctx.fill();

                ctx.restore();
            }
            ctx.restore();
        });
        ctx.restore();
    }

    // ================= 3. HAIR BACK =================
    drawHairBack(ctx, cx, cy) {
        if (this.style.hairStyle === 'bun' || this.style.hairStyle === 'bob') return;

        ctx.save();
        ctx.fillStyle = this.style.hairColor;
        ctx.strokeStyle = this.darkenColor(this.style.hairColor, 30);
        ctx.lineWidth = 3;

        // Long locks cascading behind shoulders
        ctx.beginPath();
        ctx.moveTo(cx - 70, cy + 20);
        ctx.quadraticCurveTo(cx - 150, cy + 120, cx - 110, cy + 260);
        ctx.quadraticCurveTo(cx - 60, cy + 280, cx - 30, cy + 230);
        ctx.lineTo(cx + 30, cy + 230);
        ctx.quadraticCurveTo(cx + 60, cy + 280, cx + 110, cy + 260);
        ctx.quadraticCurveTo(cx + 150, cy + 120, cx + 70, cy + 20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }

    // ================= 4. BODY BASE =================
    drawBody(ctx, cx, cy) {
        ctx.save();
        const skin = this.style.skinTone;
        const skinShadow = this.darkenColor(skin, 22);
        const skinHighlight = this.lightenColor(skin, 18);

        ctx.fillStyle = skin;
        ctx.strokeStyle = skinShadow;
        ctx.lineWidth = 1.5;

        // --- LEGS ---
        // Left Leg
        const lGrad = ctx.createLinearGradient(cx - 55, cy + 60, cx - 35, cy + 380);
        lGrad.addColorStop(0, skinHighlight);
        lGrad.addColorStop(0.5, skin);
        lGrad.addColorStop(1, skinShadow);

        ctx.fillStyle = lGrad;
        ctx.beginPath();
        ctx.moveTo(cx - 50, cy + 60); // Thigh
        ctx.quadraticCurveTo(cx - 70, cy + 160, cx - 55, cy + 220); // Knee
        ctx.quadraticCurveTo(cx - 65, cy + 290, cx - 50, cy + 360); // Calf & Ankle
        ctx.lineTo(cx - 32, cy + 360);
        ctx.quadraticCurveTo(cx - 38, cy + 290, cx - 35, cy + 220);
        ctx.quadraticCurveTo(cx - 30, cy + 160, cx - 20, cy + 60);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Right Leg
        ctx.beginPath();
        ctx.moveTo(cx + 20, cy + 60);
        ctx.quadraticCurveTo(cx + 30, cy + 160, cx + 35, cy + 220);
        ctx.quadraticCurveTo(cx + 38, cy + 290, cx + 32, cy + 360);
        ctx.lineTo(cx + 50, cy + 360);
        ctx.quadraticCurveTo(cx + 65, cy + 290, cx + 55, cy + 220);
        ctx.quadraticCurveTo(cx + 70, cy + 160, cx + 50, cy + 60);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Knee Contours
        ctx.strokeStyle = skinShadow;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx - 44, cy + 215, 8, 0.2, Math.PI - 0.2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 44, cy + 215, 8, 0.2, Math.PI - 0.2);
        ctx.stroke();

        // --- HIPS & TORSO ---
        const torsoGrad = ctx.createLinearGradient(cx - 60, cy - 140, cx + 60, cy + 60);
        torsoGrad.addColorStop(0, skinHighlight);
        torsoGrad.addColorStop(0.5, skin);
        torsoGrad.addColorStop(1, skinShadow);
        ctx.fillStyle = torsoGrad;

        ctx.beginPath();
        ctx.moveTo(cx - 58, cy - 120); // Left shoulder
        ctx.quadraticCurveTo(cx - 32, cy - 40, cx - 34, cy + 10); // Waist curve
        ctx.quadraticCurveTo(cx - 58, cy + 40, cx - 55, cy + 70); // Hip flare
        ctx.lineTo(cx + 55, cy + 70);
        ctx.quadraticCurveTo(cx + 58, cy + 40, cx + 34, cy + 10); // Right waist
        ctx.quadraticCurveTo(cx + 32, cy - 40, cx + 58, cy - 120); // Right shoulder
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Navel (Umbigo)
        ctx.fillStyle = skinShadow;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 32, 2.5, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Clavicle / Collarbones
        ctx.strokeStyle = skinShadow;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(cx - 42, cy - 110);
        ctx.quadraticCurveTo(cx - 15, cy - 105, cx - 4, cy - 98);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + 42, cy - 110);
        ctx.quadraticCurveTo(cx + 15, cy - 105, cx + 4, cy - 98);
        ctx.stroke();

        // --- ARMS & HANDS ---
        // Left Arm (relaxed outwards matching reference)
        ctx.beginPath();
        ctx.moveTo(cx - 58, cy - 115);
        ctx.quadraticCurveTo(cx - 95, cy - 30, cx - 115, cy + 50); // Forearm
        ctx.lineTo(cx - 135, cy + 115); // Hand
        ctx.lineTo(cx - 120, cy + 120);
        ctx.quadraticCurveTo(cx - 98, cy + 50, cx - 80, cy - 30);
        ctx.quadraticCurveTo(cx - 55, cy - 80, cx - 45, cy - 110);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Right Arm
        ctx.beginPath();
        ctx.moveTo(cx + 58, cy - 115);
        ctx.quadraticCurveTo(cx + 95, cy - 30, cx + 115, cy + 50);
        ctx.lineTo(cx + 135, cy + 115);
        ctx.lineTo(cx + 120, cy + 120);
        ctx.quadraticCurveTo(cx + 98, cy + 50, cx + 80, cy - 30);
        ctx.quadraticCurveTo(cx + 55, cy - 80, cx + 45, cy - 110);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // --- NECK & HEAD OVAL ---
        // Neck
        ctx.beginPath();
        ctx.moveTo(cx - 18, cy - 115);
        ctx.lineTo(cx - 16, cy - 180);
        ctx.lineTo(cx + 16, cy - 180);
        ctx.lineTo(cx + 18, cy - 115);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Head Shape (Sculpted haute-couture chin & cheeks)
        ctx.beginPath();
        ctx.moveTo(cx, cy - 200); // Chin
        ctx.quadraticCurveTo(cx - 42, cy - 225, cx - 48, cy - 280); // Left jaw
        ctx.quadraticCurveTo(cx - 52, cy - 340, cx, cy - 350); // Cranium top
        ctx.quadraticCurveTo(cx + 52, cy - 340, cx + 48, cy - 280); // Right jaw
        ctx.quadraticCurveTo(cx + 42, cy - 225, cx, cy - 200); // Chin
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Ears
        [-48, 48].forEach(xOff => {
            ctx.beginPath();
            ctx.ellipse(cx + xOff, cy - 275, 7, 16, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        });

        ctx.restore();
    }

    // ================= 5. FOOTWEAR / SHOES =================
    drawShoes(ctx, cx, feetY) {
        ctx.save();
        const shoeColors = {
            'stiletto_gold': { base: '#D4AF37', sole: '#cc0000', trim: '#fff3a8' },
            'scarpin_red': { base: '#B8001F', sole: '#111111', trim: '#ff3355' },
            'crystal_sandal': { base: '#E5E4E2', sole: '#cc0000', trim: '#ffffff' },
            'boots_black': { base: '#151515', sole: '#cc0000', trim: '#333333' }
        };
        const conf = shoeColors[this.style.shoesId] || shoeColors['stiletto_gold'];

        [-41, 41].forEach(x => {
            ctx.save();
            // Pointed shoe toe
            ctx.fillStyle = conf.base;
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 1;

            ctx.beginPath();
            ctx.ellipse(x + (x < 0 ? -4 : 4), feetY + 12, 12, 18, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Iconic Red Sole bottom
            ctx.fillStyle = conf.sole;
            ctx.beginPath();
            ctx.ellipse(x + (x < 0 ? -4 : 4), feetY + 24, 8, 4, 0, 0, Math.PI * 2);
            ctx.fill();

            // Stiletto Needle Heel
            ctx.fillStyle = conf.base;
            ctx.fillRect(x + (x < 0 ? -7 : 5), feetY + 5, 4, 22);

            // Ankle Strap with buckle
            ctx.strokeStyle = conf.trim;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(x, feetY - 6, 12, 0, Math.PI);
            ctx.stroke();

            ctx.restore();
        });
        ctx.restore();
    }

    // ================= 6. BOTTOM GARMENTS =================
    drawBottom(ctx, cx, cy) {
        ctx.save();
        switch (this.style.bottomId) {
            case 'lilac_shorts': {
                // High-waisted tailored pleated shorts (matching reference!)
                ctx.fillStyle = '#b39ddb';
                ctx.strokeStyle = '#7e57c2';
                ctx.lineWidth = 2;

                ctx.beginPath();
                ctx.moveTo(cx - 36, cy + 10);
                ctx.lineTo(cx + 36, cy + 10);
                ctx.quadraticCurveTo(cx + 62, cy + 45, cx + 58, cy + 85);
                ctx.lineTo(cx + 12, cy + 85); // Inseam
                ctx.lineTo(cx, cy + 62);
                ctx.lineTo(cx - 12, cy + 85);
                ctx.lineTo(cx - 58, cy + 85);
                ctx.quadraticCurveTo(cx - 62, cy + 45, cx - 36, cy + 10);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Pleats & Stitching
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(cx - 18, cy + 15);
                ctx.lineTo(cx - 24, cy + 80);
                ctx.moveTo(cx + 18, cy + 15);
                ctx.lineTo(cx + 24, cy + 80);
                ctx.stroke();
                break;
            }

            case 'gold_skirt': {
                // Mermaid Tail Gold Skirt with Flounced Train
                const grad = ctx.createLinearGradient(cx - 50, cy, cx + 50, cy + 350);
                grad.addColorStop(0, '#D4AF37');
                grad.addColorStop(0.5, '#FFE885');
                grad.addColorStop(1, '#8C6B12');
                ctx.fillStyle = grad;
                ctx.strokeStyle = '#B8941F';
                ctx.lineWidth = 2;

                ctx.beginPath();
                ctx.moveTo(cx - 35, cy + 8);
                ctx.lineTo(cx + 35, cy + 8);
                ctx.quadraticCurveTo(cx + 56, cy + 40, cx + 45, cy + 120);
                ctx.quadraticCurveTo(cx + 25, cy + 200, cx + 120, cy + 360); // Flared train
                ctx.lineTo(cx - 120, cy + 360);
                ctx.quadraticCurveTo(cx - 25, cy + 200, cx - 45, cy + 120);
                ctx.quadraticCurveTo(cx - 56, cy + 40, cx - 35, cy + 8);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                break;
            }

            case 'red_slit': {
                // Crimson Velvet Slit Skirt
                ctx.fillStyle = '#99001f';
                ctx.strokeStyle = '#4a000e';
                ctx.lineWidth = 2;

                ctx.beginPath();
                ctx.moveTo(cx - 35, cy + 8);
                ctx.lineTo(cx + 35, cy + 8);
                ctx.quadraticCurveTo(cx + 56, cy + 40, cx + 45, cy + 120);
                ctx.lineTo(cx + 18, cy + 180); // High Slit cut!
                ctx.lineTo(cx + 35, cy + 360);
                ctx.lineTo(cx - 95, cy + 360);
                ctx.quadraticCurveTo(cx - 55, cy + 200, cx - 45, cy + 120);
                ctx.quadraticCurveTo(cx - 56, cy + 40, cx - 35, cy + 8);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                break;
            }

            case 'princess_tulle': {
                // Huge layered pink tulle ballroom skirt
                const tGrad = ctx.createLinearGradient(cx, cy, cx, cy + 360);
                tGrad.addColorStop(0, '#f8bbd0');
                tGrad.addColorStop(0.5, '#f48fb1');
                tGrad.addColorStop(1, '#e91e63');
                ctx.fillStyle = tGrad;
                ctx.strokeStyle = '#c2185b';
                ctx.lineWidth = 2;

                ctx.beginPath();
                ctx.moveTo(cx - 35, cy + 8);
                ctx.lineTo(cx + 35, cy + 8);
                ctx.quadraticCurveTo(cx + 140, cy + 160, cx + 180, cy + 360);
                ctx.lineTo(cx - 180, cy + 360);
                ctx.quadraticCurveTo(cx - 140, cy + 160, cx - 35, cy + 8);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Sparkles on skirt
                ctx.fillStyle = '#ffffff';
                for (let i = 0; i < 20; i++) {
                    const sx = cx - 140 + Math.random() * 280;
                    const sy = cy + 50 + Math.random() * 290;
                    ctx.beginPath();
                    ctx.arc(sx, sy, 2 + Math.random() * 3, 0, Math.PI * 2);
                    ctx.fill();
                }
                break;
            }

            case 'palazzo_pants': {
                // Wide silk trousers
                ctx.fillStyle = '#263238';
                ctx.strokeStyle = '#37474f';
                ctx.lineWidth = 2;

                // Left Leg
                ctx.beginPath();
                ctx.moveTo(cx - 35, cy + 8);
                ctx.lineTo(cx - 4, cy + 8);
                ctx.lineTo(cx - 12, cy + 60);
                ctx.lineTo(cx - 5, cy + 360);
                ctx.lineTo(cx - 75, cy + 360);
                ctx.quadraticCurveTo(cx - 55, cy + 160, cx - 35, cy + 8);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Right Leg
                ctx.beginPath();
                ctx.moveTo(cx + 4, cy + 8);
                ctx.lineTo(cx + 35, cy + 8);
                ctx.quadraticCurveTo(cx + 55, cy + 160, cx + 75, cy + 360);
                ctx.lineTo(cx + 5, cy + 360);
                ctx.lineTo(cx + 12, cy + 60);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                break;
            }
        }
        ctx.restore();
    }

    // ================= 7. TOP GARMENTS =================
    drawTop(ctx, cx, cy) {
        ctx.save();
        switch (this.style.topId) {
            case 'lace_crop': {
                // Rose Pink Lace Crop Bralette (matching reference!)
                ctx.fillStyle = '#e57373';
                ctx.strokeStyle = '#c62828';
                ctx.lineWidth = 1.5;

                // Bodice
                ctx.beginPath();
                ctx.moveTo(cx - 34, cy + 8);
                ctx.lineTo(cx + 34, cy + 8);
                ctx.quadraticCurveTo(cx + 42, cy - 50, cx + 38, cy - 80);
                ctx.quadraticCurveTo(cx, cy - 50, cx - 38, cy - 80);
                ctx.quadraticCurveTo(cx - 42, cy - 50, cx - 34, cy + 8);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Delicate Straps
                ctx.strokeStyle = '#e57373';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.moveTo(cx - 26, cy - 78);
                ctx.lineTo(cx - 38, cy - 110);
                ctx.moveTo(cx + 26, cy - 78);
                ctx.lineTo(cx + 38, cy - 110);
                ctx.stroke();

                // Floral Lace Texture Overlay
                ctx.strokeStyle = 'rgba(255, 230, 235, 0.65)';
                ctx.lineWidth = 1.2;
                for (let y = cy - 70; y < cy + 5; y += 10) {
                    ctx.beginPath();
                    ctx.moveTo(cx - 30, y);
                    ctx.quadraticCurveTo(cx, y + 6, cx + 30, y);
                    ctx.stroke();
                }
                break;
            }

            case 'gold_corset': {
                // Imperial Gold Embroidered Sweetheart Corset
                const grad = ctx.createLinearGradient(cx - 35, cy - 90, cx + 35, cy + 10);
                grad.addColorStop(0, '#D4AF37');
                grad.addColorStop(0.5, '#FFE885');
                grad.addColorStop(1, '#8C6B12');
                ctx.fillStyle = grad;
                ctx.strokeStyle = '#B8941F';
                ctx.lineWidth = 2;

                ctx.beginPath();
                ctx.moveTo(cx - 34, cy + 10);
                ctx.lineTo(cx + 34, cy + 10);
                ctx.quadraticCurveTo(cx + 45, cy - 40, cx + 42, cy - 88);
                ctx.lineTo(cx, cy - 65);
                ctx.lineTo(cx - 42, cy - 88);
                ctx.quadraticCurveTo(cx - 45, cy - 40, cx - 34, cy + 10);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                break;
            }

            case 'velvet_bustier': {
                // Deep Crimson Velvet Bustier
                ctx.fillStyle = '#b71c1c';
                ctx.strokeStyle = '#7f0000';
                ctx.lineWidth = 2;

                ctx.beginPath();
                ctx.moveTo(cx - 34, cy + 10);
                ctx.lineTo(cx + 34, cy + 10);
                ctx.quadraticCurveTo(cx + 45, cy - 40, cx + 42, cy - 88);
                ctx.lineTo(cx, cy - 68);
                ctx.lineTo(cx - 42, cy - 88);
                ctx.quadraticCurveTo(cx - 45, cy - 40, cx - 34, cy + 10);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                break;
            }

            case 'cyber_top': {
                // Avant-Garde Holographic Crop with Neon trim
                ctx.fillStyle = '#1a237e';
                ctx.strokeStyle = '#00f0ff';
                ctx.lineWidth = 3;

                ctx.beginPath();
                ctx.moveTo(cx - 34, cy + 10);
                ctx.lineTo(cx + 34, cy + 10);
                ctx.lineTo(cx + 45, cy - 85);
                ctx.lineTo(cx - 45, cy - 85);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                break;
            }

            case 'noir_silk': {
                // Noir Silk Bustier with gold trim
                ctx.fillStyle = '#111111';
                ctx.strokeStyle = '#ffd700';
                ctx.lineWidth = 2;

                ctx.beginPath();
                ctx.moveTo(cx - 34, cy + 10);
                ctx.lineTo(cx + 34, cy + 10);
                ctx.quadraticCurveTo(cx + 45, cy - 40, cx + 42, cy - 88);
                ctx.lineTo(cx, cy - 65);
                ctx.lineTo(cx - 42, cy - 88);
                ctx.quadraticCurveTo(cx - 45, cy - 40, cx - 34, cy + 10);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                break;
            }
        }
        ctx.restore();
    }

    // ================= 8. FULL DRESS =================
    drawFullDress(ctx, cx, cy) {
        ctx.save();
        if (this.style.dressId === 'mermaid_gold') {
            this.style.topId = 'gold_corset';
            this.style.bottomId = 'gold_skirt';
            this.drawBottom(ctx, cx, cy);
            this.drawTop(ctx, cx, cy);
        } else if (this.style.dressId === 'femme_red') {
            this.style.topId = 'velvet_bustier';
            this.style.bottomId = 'red_slit';
            this.drawBottom(ctx, cx, cy);
            this.drawTop(ctx, cx, cy);
        } else if (this.style.dressId === 'princess_pink') {
            this.style.topId = 'lace_crop';
            this.style.bottomId = 'princess_tulle';
            this.drawBottom(ctx, cx, cy);
            this.drawTop(ctx, cx, cy);
        }
        ctx.restore();
    }

    // ================= 9. FACIAL FEATURES =================
    drawFace(ctx, cx, faceY) {
        ctx.save();

        // 1. Soft Cheek Blush
        const blushL = ctx.createRadialGradient(cx - 24, faceY + 12, 2, cx - 24, faceY + 12, 18);
        blushL.addColorStop(0, 'rgba(255, 80, 120, 0.38)');
        blushL.addColorStop(1, 'rgba(255, 80, 120, 0)');
        ctx.fillStyle = blushL;
        ctx.beginPath();
        ctx.arc(cx - 24, faceY + 12, 18, 0, Math.PI * 2);
        ctx.fill();

        const blushR = ctx.createRadialGradient(cx + 24, faceY + 12, 2, cx + 24, faceY + 12, 18);
        blushR.addColorStop(0, 'rgba(255, 80, 120, 0.38)');
        blushR.addColorStop(1, 'rgba(255, 80, 120, 0)');
        ctx.fillStyle = blushR;
        ctx.beginPath();
        ctx.arc(cx + 24, faceY + 12, 18, 0, Math.PI * 2);
        ctx.fill();

        // 2. Eyes (Almond shape matching reference)
        [-19, 19].forEach((ex, idx) => {
            ctx.save();
            // Eye White
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.ellipse(cx + ex, faceY, 11, 7, (idx === 0 ? -0.1 : 0.1), 0, Math.PI * 2);
            ctx.fill();

            // Iris
            ctx.fillStyle = this.style.eyeColor;
            ctx.beginPath();
            ctx.arc(cx + ex, faceY, 5.5, 0, Math.PI * 2);
            ctx.fill();

            // Pupil
            ctx.fillStyle = '#0a0a0a';
            ctx.beginPath();
            ctx.arc(cx + ex, faceY, 3, 0, Math.PI * 2);
            ctx.fill();

            // Specular Glint
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(cx + ex + 1.8, faceY - 1.8, 1.8, 0, Math.PI * 2);
            ctx.fill();

            // Eyeliner & Lashes
            ctx.strokeStyle = '#111111';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(cx + ex, faceY, 11, Math.PI + 0.2, Math.PI * 2 - 0.2);
            ctx.stroke();

            // Cat-eye wing
            ctx.lineWidth = 2;
            ctx.beginPath();
            if (idx === 0) {
                ctx.moveTo(cx + ex - 10, faceY);
                ctx.lineTo(cx + ex - 14, faceY - 3);
            } else {
                ctx.moveTo(cx + ex + 10, faceY);
                ctx.lineTo(cx + ex + 14, faceY - 3);
            }
            ctx.stroke();

            // Eyebrows
            ctx.strokeStyle = '#2b1b17';
            ctx.lineWidth = 2.5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            if (idx === 0) {
                ctx.moveTo(cx + ex - 12, faceY - 14);
                ctx.quadraticCurveTo(cx + ex - 3, faceY - 18, cx + ex + 8, faceY - 14);
            } else {
                ctx.moveTo(cx + ex + 12, faceY - 14);
                ctx.quadraticCurveTo(cx + ex + 3, faceY - 18, cx + ex - 8, faceY - 14);
            }
            ctx.stroke();

            ctx.restore();
        });

        // 3. Delicate Nose
        ctx.strokeStyle = this.darkenColor(this.style.skinTone, 25);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx, faceY - 4);
        ctx.lineTo(cx - 2, faceY + 18);
        ctx.quadraticCurveTo(cx, faceY + 22, cx + 4, faceY + 20);
        ctx.stroke();

        // 4. Glossy Lips (Contoured, plump)
        const lipColor = this.style.lipstickColor;
        ctx.fillStyle = lipColor;
        ctx.strokeStyle = this.darkenColor(lipColor, 25);
        ctx.lineWidth = 1.2;

        // Upper lip
        ctx.beginPath();
        ctx.moveTo(cx - 15, faceY + 38);
        ctx.quadraticCurveTo(cx - 6, faceY + 32, cx, faceY + 35); // Cupid bow
        ctx.quadraticCurveTo(cx + 6, faceY + 32, cx + 15, faceY + 38);
        ctx.quadraticCurveTo(cx, faceY + 41, cx - 15, faceY + 38);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Lower lip
        ctx.beginPath();
        ctx.moveTo(cx - 15, faceY + 38);
        ctx.quadraticCurveTo(cx, faceY + 49, cx + 15, faceY + 38);
        ctx.quadraticCurveTo(cx, faceY + 40, cx - 15, faceY + 38);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Lip Gloss Highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.beginPath();
        ctx.ellipse(cx, faceY + 42, 5, 2, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // ================= 10. JEWELRY =================
    drawJewelry(ctx, cx, neckY) {
        ctx.save();
        // Tennis Choker Necklace
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, neckY + 15, 20, 0.2, Math.PI - 0.2);
        ctx.stroke();

        // Gem Pendant
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, neckY + 35, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Chandelier Earrings
        [-48, 48].forEach(ex => {
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#ffd700';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(cx + ex, neckY - 25);
            ctx.lineTo(cx + ex - 3, neckY - 10);
            ctx.lineTo(cx + ex + 3, neckY - 10);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        });
        ctx.restore();
    }

    // ================= 11. HAIR FRONT =================
    drawHairFront(ctx, cx, cy) {
        ctx.save();
        const color = this.style.hairColor;
        const shadow = this.darkenColor(color, 25);
        const shine = this.lightenColor(color, 35);

        ctx.fillStyle = color;
        ctx.strokeStyle = shadow;
        ctx.lineWidth = 2;

        switch (this.style.hairStyle) {
            case 'waves': {
                // Voluminous Hollywood Wavy Hair (matching reference!)
                // Cranium volume
                ctx.beginPath();
                ctx.arc(cx, cy - 25, 54, Math.PI * 0.9, Math.PI * 2.1);
                ctx.fill();

                // Left wavy lock over shoulder
                ctx.beginPath();
                ctx.moveTo(cx - 30, cy - 70);
                ctx.quadraticCurveTo(cx - 85, cy + 20, cx - 60, cy + 120);
                ctx.quadraticCurveTo(cx - 35, cy + 180, cx - 55, cy + 230);
                ctx.quadraticCurveTo(cx - 85, cy + 160, cx - 75, cy + 80);
                ctx.quadraticCurveTo(cx - 95, cy, cx - 45, cy - 70);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Right wavy lock over shoulder
                ctx.beginPath();
                ctx.moveTo(cx + 30, cy - 70);
                ctx.quadraticCurveTo(cx + 85, cy + 20, cx + 60, cy + 120);
                ctx.quadraticCurveTo(cx + 35, cy + 180, cx + 55, cy + 230);
                ctx.quadraticCurveTo(cx + 85, cy + 160, cx + 75, cy + 80);
                ctx.quadraticCurveTo(cx + 95, cy, cx + 45, cy - 70);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Highlights
                ctx.strokeStyle = shine;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(cx - 15, cy - 50, 30, Math.PI * 1.2, Math.PI * 1.6);
                ctx.stroke();
                break;
            }

            case 'bun': {
                // High Glam Topknot Bun
                ctx.beginPath();
                ctx.arc(cx, cy - 35, 50, 0, Math.PI * 2);
                ctx.fill();

                // Top Knot Donut
                ctx.beginPath();
                ctx.ellipse(cx, cy - 110, 38, 28, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                // Gold Hairpin
                ctx.strokeStyle = '#ffd700';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.moveTo(cx - 40, cy - 125);
                ctx.lineTo(cx + 40, cy - 95);
                ctx.stroke();
                break;
            }

            case 'bob': {
                // French Geometric Bob
                ctx.beginPath();
                ctx.arc(cx, cy - 25, 52, Math.PI * 0.9, Math.PI * 2.1);
                ctx.lineTo(cx + 52, cy + 45);
                ctx.lineTo(cx + 32, cy + 45);
                ctx.lineTo(cx + 25, cy - 30);
                ctx.lineTo(cx - 25, cy - 30);
                ctx.lineTo(cx - 32, cy + 45);
                ctx.lineTo(cx - 52, cy + 45);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Straight bangs
                ctx.fillRect(cx - 30, cy - 50, 60, 20);
                break;
            }

            case 'afro': {
                // Royal Afro Puffs
                ctx.beginPath();
                ctx.arc(cx, cy - 25, 48, 0, Math.PI * 2);
                ctx.fill();

                // Puffs
                [-55, 55].forEach(px => {
                    ctx.beginPath();
                    ctx.arc(cx + px, cy - 75, 40, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();

                    // Golden band
                    ctx.strokeStyle = '#ffd700';
                    ctx.lineWidth = 6;
                    ctx.beginPath();
                    ctx.arc(cx + px, cy - 75, 38, 0.5, 1.8);
                    ctx.stroke();
                });
                break;
            }

            case 'pony': {
                // Snatched High Ponytail
                ctx.beginPath();
                ctx.arc(cx, cy - 25, 50, 0, Math.PI * 2);
                ctx.fill();

                // Ponytail tail cascading behind right side
                ctx.beginPath();
                ctx.moveTo(cx + 10, cy - 90);
                ctx.quadraticCurveTo(cx + 110, cy - 40, cx + 90, cy + 180);
                ctx.quadraticCurveTo(cx + 70, cy + 80, cx + 25, cy - 80);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                break;
            }

            case 'braids': {
                // Double Long Braids
                ctx.beginPath();
                ctx.arc(cx, cy - 25, 50, 0, Math.PI * 2);
                ctx.fill();

                [-45, 45].forEach(bx => {
                    for (let b = 0; b < 10; b++) {
                        ctx.beginPath();
                        ctx.ellipse(cx + bx, cy + 20 + b * 22, 10, 14, 0, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.stroke();
                    }
                });
                break;
            }
        }

        ctx.restore();
    }

    // ================= 12. TIARA =================
    drawTiara(ctx, cx, crownY) {
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 2.5;

        // Base band
        ctx.beginPath();
        ctx.arc(cx, crownY + 30, 42, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();

        // Diamond spikes
        [-28, -14, 0, 14, 28].forEach(sx => {
            const h = 28 - Math.abs(sx) * 0.5;
            ctx.beginPath();
            ctx.moveTo(cx + sx - 5, crownY + 22);
            ctx.lineTo(cx + sx, crownY + 22 - h);
            ctx.lineTo(cx + sx + 5, crownY + 22);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        });

        // Top Gem Sparkle
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(cx, crownY - 10, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // ================= 13. SUNGLASSES =================
    drawSunglasses(ctx, cx, eyeY) {
        ctx.save();
        ctx.fillStyle = '#111111';
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 2;

        [-19, 19].forEach((gx, idx) => {
            ctx.beginPath();
            if (idx === 0) {
                ctx.moveTo(cx + gx - 16, eyeY - 8);
                ctx.lineTo(cx + gx + 12, eyeY - 8);
                ctx.lineTo(cx + gx + 8, eyeY + 12);
                ctx.lineTo(cx + gx - 12, eyeY + 10);
            } else {
                ctx.moveTo(cx + gx - 12, eyeY - 8);
                ctx.lineTo(cx + gx + 16, eyeY - 8);
                ctx.lineTo(cx + gx + 12, eyeY + 10);
                ctx.lineTo(cx + gx - 8, eyeY + 12);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        });

        // Bridge
        ctx.beginPath();
        ctx.moveTo(cx - 7, eyeY - 6);
        ctx.lineTo(cx + 7, eyeY - 6);
        ctx.stroke();

        ctx.restore();
    }

    // ================= 14. HANDBAG CLUTCH =================
    drawClutch(ctx, x, y) {
        ctx.save();
        const grad = ctx.createLinearGradient(x - 20, y - 15, x + 20, y + 15);
        grad.addColorStop(0, '#ffd700');
        grad.addColorStop(0.5, '#fff2a8');
        grad.addColorStop(1, '#8c6b12');
        ctx.fillStyle = grad;
        ctx.strokeStyle = '#5c4505';
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.roundRect(x - 24, y - 16, 48, 32, 6);
        ctx.fill();
        ctx.stroke();

        // Lock clasp
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(x, y - 6, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // Color helpers
    darkenColor(hex, percent) {
        let num = parseInt(hex.replace('#', ''), 16);
        let r = Math.max(0, (num >> 16) - Math.round(255 * (percent / 100)));
        let g = Math.max(0, ((num >> 8) & 0x00FF) - Math.round(255 * (percent / 100)));
        let b = Math.max(0, (num & 0x0000FF) - Math.round(255 * (percent / 100)));
        return `rgb(${r},${g},${b})`;
    }

    lightenColor(hex, percent) {
        let num = parseInt(hex.replace('#', ''), 16);
        let r = Math.min(255, (num >> 16) + Math.round(255 * (percent / 100)));
        let g = Math.min(255, ((num >> 8) & 0x00FF) + Math.round(255 * (percent / 100)));
        let b = Math.min(255, (num & 0x0000FF) + Math.round(255 * (percent / 100)));
        return `rgb(${r},${g},${b})`;
    }
}

window.GlamDollRenderer = GlamDollRenderer;
