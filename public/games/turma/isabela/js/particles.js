// Particle & Visual Effects Engine for note hits, combos, and victory celebrations

class ParticleEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
        this.particles = [];
        this.floatingTexts = [];
        this.ripples = [];
        this.active = true;

        if (this.canvas) {
            this.resize();
            window.addEventListener('resize', () => this.resize());
            this.loop();
        }
    }

    resize() {
        if (!this.canvas) return;
        const rect = this.canvas.parentElement.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
    }

    // Trigger visual blast when note is struck
    createHitBlast(x, y, rating = 'perfect', noteName = '') {
        if (!this.canvas || !this.ctx) return;

        let primaryColor, secondaryColor, count;
        if (rating === 'perfect') {
            primaryColor = '#00ffff'; // Electric Cyan
            secondaryColor = '#ffd700'; // Gold
            count = 28;
        } else if (rating === 'great') {
            primaryColor = '#ff007f'; // Magenta
            secondaryColor = '#b026ff'; // Purple
            count = 18;
        } else {
            primaryColor = '#00e676'; // Neon Green
            secondaryColor = '#76ff03';
            count = 12;
        }

        // 1. Expanding Glow Ripple
        this.ripples.push({
            x,
            y,
            radius: 5,
            maxRadius: 75,
            alpha: 0.9,
            color: primaryColor,
            decay: 0.03
        });

        // 2. High-speed Spark Particles
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
            const speed = 2.5 + Math.random() * 5.5;
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1.5,
                radius: 2 + Math.random() * 3.5,
                color: Math.random() > 0.4 ? primaryColor : secondaryColor,
                alpha: 1,
                decay: 0.02 + Math.random() * 0.025,
                gravity: 0.12,
                type: 'spark'
            });
        }

        // 3. Occasional musical note glyph float
        if (Math.random() > 0.3) {
            const symbols = ['♪', '♫', '★', '✨'];
            const sym = symbols[Math.floor(Math.random() * symbols.length)];
            this.particles.push({
                x: x + (Math.random() - 0.5) * 20,
                y: y - 10,
                vx: (Math.random() - 0.5) * 1.5,
                vy: -2.5 - Math.random() * 2,
                symbol: sym,
                color: secondaryColor,
                alpha: 1,
                decay: 0.02,
                size: 16 + Math.random() * 8,
                type: 'symbol'
            });
        }

        // 4. Floating Hit Text ("PERFECT +100")
        let text, textColor;
        if (rating === 'perfect') {
            text = 'PERFEITO!';
            textColor = '#00ffff';
        } else if (rating === 'great') {
            text = 'MUITO BOM!';
            textColor = '#ff007f';
        } else if (rating === 'good') {
            text = 'BOM!';
            textColor = '#00e676';
        } else {
            text = 'ERROU!';
            textColor = '#ff3344';
        }

        this.floatingTexts.push({
            x,
            y: y - 20,
            text,
            color: textColor,
            alpha: 1,
            scale: 1.4,
            vy: -1.8,
            decay: 0.025
        });
    }

    // Confetti explosion for victory
    createVictoryConfetti() {
        if (!this.canvas) return;
        const colors = ['#00ffff', '#ffd700', '#ff007f', '#00e676', '#b026ff', '#ffffff'];
        const width = this.canvas.width;
        const height = this.canvas.height;

        for (let i = 0; i < 120; i++) {
            this.particles.push({
                x: Math.random() * width,
                y: -10 - Math.random() * 100,
                vx: (Math.random() - 0.5) * 4,
                vy: 2 + Math.random() * 5,
                radius: 4 + Math.random() * 5,
                color: colors[Math.floor(Math.random() * colors.length)],
                alpha: 1,
                decay: 0.005,
                rotation: Math.random() * Math.PI * 2,
                vRot: (Math.random() - 0.5) * 0.15,
                type: 'confetti',
                w: 7 + Math.random() * 6,
                h: 12 + Math.random() * 8
            });
        }
    }

    loop() {
        if (!this.active) return;
        requestAnimationFrame(() => this.loop());

        if (!this.ctx || !this.canvas) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Render Ripples
        for (let i = this.ripples.length - 1; i >= 0; i--) {
            const r = this.ripples[i];
            r.radius += (r.maxRadius - r.radius) * 0.15;
            r.alpha -= r.decay;

            if (r.alpha <= 0) {
                this.ripples.splice(i, 1);
                continue;
            }

            this.ctx.save();
            this.ctx.beginPath();
            this.ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
            this.ctx.strokeStyle = r.color;
            this.ctx.globalAlpha = Math.max(0, r.alpha);
            this.ctx.lineWidth = 3;
            this.ctx.shadowColor = r.color;
            this.ctx.shadowBlur = 12;
            this.ctx.stroke();
            this.ctx.restore();
        }

        // Render Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            if (p.gravity) p.vy += p.gravity;
            p.alpha -= p.decay;

            if (p.alpha <= 0 || p.y > this.canvas.height + 50) {
                this.particles.splice(i, 1);
                continue;
            }

            this.ctx.save();
            this.ctx.globalAlpha = Math.max(0, p.alpha);

            if (p.type === 'spark') {
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                this.ctx.fillStyle = p.color;
                this.ctx.shadowColor = p.color;
                this.ctx.shadowBlur = 10;
                this.ctx.fill();
            } else if (p.type === 'symbol') {
                this.ctx.font = `bold ${p.size}px 'Outfit', sans-serif`;
                this.ctx.fillStyle = p.color;
                this.ctx.shadowColor = p.color;
                this.ctx.shadowBlur = 12;
                this.ctx.fillText(p.symbol, p.x, p.y);
            } else if (p.type === 'confetti') {
                p.rotation += p.vRot;
                this.ctx.translate(p.x, p.y);
                this.ctx.rotate(p.rotation);
                this.ctx.fillStyle = p.color;
                this.ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            }

            this.ctx.restore();
        }

        // Render Floating Texts
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.y += ft.vy;
            ft.alpha -= ft.decay;
            if (ft.scale > 1.0) ft.scale -= 0.04;

            if (ft.alpha <= 0) {
                this.floatingTexts.splice(i, 1);
                continue;
            }

            this.ctx.save();
            this.ctx.globalAlpha = Math.max(0, ft.alpha);
            this.ctx.translate(ft.x, ft.y);
            this.ctx.scale(ft.scale, ft.scale);
            this.ctx.font = `900 18px 'Outfit', sans-serif`;
            this.ctx.textAlign = 'center';
            this.ctx.fillStyle = ft.color;
            this.ctx.shadowColor = ft.color;
            this.ctx.shadowBlur = 14;
            this.ctx.fillText(ft.text, 0, 0);
            this.ctx.restore();
        }
    }
}
