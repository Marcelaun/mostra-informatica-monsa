// UI, HUD, Confetti, Floating Notifications & Interaction Manager
class UIManager {
    constructor(game) {
        this.game = game;

        this.scoreEl = document.getElementById('score-val');
        this.streakEl = document.getElementById('streak-val');
        this.shotsListEl = document.getElementById('shots-indicator');
        this.floatingTextEl = document.getElementById('floating-banner');
        this.powerMeterBar = document.getElementById('power-bar');
        this.curveIndicator = document.getElementById('curve-indicator');
        this.modalEl = document.getElementById('instructions-modal');

        this.initConfetti();
        this.bindEvents();
    }

    bindEvents() {
        // Mode buttons
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const mode = btn.dataset.mode;
                this.game.setGameMode(mode);
            });
        });

        // Wall toggle
        const wallBtn = document.getElementById('btn-wall');
        if (wallBtn) {
            wallBtn.addEventListener('click', () => {
                const isActive = this.game.toggleWall();
                wallBtn.innerHTML = isActive ? '🧱 Barreira: ATIVA' : '🧱 Barreira: DESATIVADA';
                wallBtn.classList.toggle('muted', !isActive);
            });
        }

        // Audio toggle
        const audioBtn = document.getElementById('btn-sound');
        if (audioBtn) {
            audioBtn.addEventListener('click', () => {
                const isEnabled = this.game.soundEngine.toggle();
                audioBtn.innerHTML = isEnabled ? '🔊 Som: LIGADO' : '🔇 Som: MUTADO';
                audioBtn.classList.toggle('muted', !isEnabled);
            });
        }

        // Restart button
        const restartBtn = document.getElementById('btn-restart');
        if (restartBtn) {
            restartBtn.addEventListener('click', () => {
                this.game.restartRound();
            });
        }

        // Help button
        const helpBtn = document.getElementById('btn-help');
        if (helpBtn) {
            helpBtn.addEventListener('click', () => {
                this.modalEl.classList.toggle('hidden');
            });
        }

        const closeModalBtn = document.getElementById('btn-close-modal');
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => {
                this.modalEl.classList.add('hidden');
            });
        }
    }

    updateHUD(score, streak, shotHistory, maxShots) {
        if (this.scoreEl) this.scoreEl.textContent = score;
        if (this.streakEl) this.streakEl.textContent = `${streak}x`;

        // Update Round Shot Indicators (Dots)
        if (this.shotsListEl) {
            this.shotsListEl.innerHTML = '';
            for (let i = 0; i < maxShots; i++) {
                const dot = document.createElement('div');
                dot.className = 'shot-dot';
                if (i < shotHistory.length) {
                    const result = shotHistory[i];
                    if (result === 'goal') {
                        dot.classList.add('goal');
                        dot.innerHTML = '✓';
                    } else {
                        dot.classList.add('miss');
                        dot.innerHTML = '✕';
                    }
                } else if (i === shotHistory.length) {
                    dot.classList.add('current');
                }
                this.shotsListEl.appendChild(dot);
            }
        }
    }

    showBanner(text, subtext = '', type = 'goal') {
        if (!this.floatingTextEl) return;

        this.floatingTextEl.className = `floating-banner show ${type}`;
        this.floatingTextEl.innerHTML = `
            <div class="banner-title">${text}</div>
            ${subtext ? `<div class="banner-subtitle">${subtext}</div>` : ''}
        `;

        if (type === 'goal') {
            this.launchConfetti();
        }

        clearTimeout(this.bannerTimeout);
        this.bannerTimeout = setTimeout(() => {
            this.floatingTextEl.classList.remove('show');
        }, 2200);
    }

    updatePowerPreview(power, curve) {
        if (this.powerMeterBar) {
            this.powerMeterBar.style.height = `${Math.min(100, power * 100)}%`;
            if (power > 0.85) {
                this.powerMeterBar.style.background = 'linear-gradient(to top, #ffd600, #ff1744)';
            } else {
                this.powerMeterBar.style.background = 'linear-gradient(to top, #00e676, #ffd600)';
            }
        }

        if (this.curveIndicator) {
            const curvePct = (curve + 1) * 50; // Map -1..1 to 0..100%
            this.curveIndicator.style.left = `${curvePct}%`;
        }
    }

    initConfetti() {
        this.confettiCanvas = document.getElementById('confetti-canvas');
        if (!this.confettiCanvas) return;
        this.confettiCtx = this.confettiCanvas.getContext('2d');
        this.confettiParticles = [];
        this.resizeConfetti();
        window.addEventListener('resize', () => this.resizeConfetti());
    }

    resizeConfetti() {
        if (!this.confettiCanvas) return;
        this.confettiCanvas.width = window.innerWidth;
        this.confettiCanvas.height = window.innerHeight;
    }

    launchConfetti() {
        if (!this.confettiCanvas) return;
        const colors = ['#ffd700', '#00e676', '#2979ff', '#ff1744', '#ffffff', '#ff9100'];
        this.confettiParticles = [];

        for (let i = 0; i < 90; i++) {
            this.confettiParticles.push({
                x: window.innerWidth * 0.5 + (Math.random() - 0.5) * 200,
                y: window.innerHeight * 0.35,
                vx: (Math.random() - 0.5) * 16,
                vy: (Math.random() - 0.9) * 14,
                size: 7 + Math.random() * 8,
                color: colors[Math.floor(Math.random() * colors.length)],
                rotation: Math.random() * 360,
                vRot: (Math.random() - 0.5) * 12,
                life: 1.0
            });
        }

        this.animateConfetti();
    }

    animateConfetti() {
        if (!this.confettiCtx) return;
        const ctx = this.confettiCtx;
        ctx.clearRect(0, 0, this.confettiCanvas.width, this.confettiCanvas.height);

        let activeCount = 0;

        this.confettiParticles.forEach(p => {
            if (p.life > 0) {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.4; // Gravity
                p.rotation += p.vRot;
                p.life -= 0.015;
                activeCount++;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.fillStyle = p.color;
                ctx.globalAlpha = Math.max(0, p.life);
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
                ctx.restore();
            }
        });

        if (activeCount > 0) {
            requestAnimationFrame(() => this.animateConfetti());
        } else {
            ctx.clearRect(0, 0, this.confettiCanvas.width, this.confettiCanvas.height);
        }
    }
}

window.UIManager = UIManager;
