// ============================================================
// GRANDE PRÊMIO DOS CAMPEÕES - JOGO DE CAVALO
// Engine de Corrida & Hipismo com Canvas 2D
// ============================================================

const HORSES_DATA = [
    {
        id: 'relampago',
        name: 'Relâmpago Negro',
        breed: 'Puro-Sangue Inglês',
        coatColor: '#1e293b',
        maneColor: '#0f172a',
        jockeyColor: '#ef4444',
        accentColor: '#f59e0b',
        speed: 5,
        stamina: 3,
        jump: 4,
        desc: 'Velocidade máxima avassaladora nas retas.'
    },
    {
        id: 'trovao',
        name: 'Trovão Dourado',
        breed: 'Alazão Palomino',
        coatColor: '#d97706',
        maneColor: '#fef3c7',
        jockeyColor: '#0284c7',
        accentColor: '#38bdf8',
        speed: 4,
        stamina: 5,
        jump: 3,
        desc: 'Grande fôlego para manter o galope forte até o fim.'
    },
    {
        id: 'estrela',
        name: 'Estrela Branca',
        breed: 'Tordilho Espanhol',
        coatColor: '#e2e8f0',
        maneColor: '#94a3b8',
        jockeyColor: '#10b981',
        accentColor: '#34d399',
        speed: 3,
        stamina: 4,
        jump: 5,
        desc: 'Salto atlético e gracioso sobre qualquer obstáculo.'
    },
    {
        id: 'tornado',
        name: 'Tornado Castanho',
        breed: 'Quarto de Milha',
        coatColor: '#78350f',
        maneColor: '#451a03',
        jockeyColor: '#8b5cf6',
        accentColor: '#a78bfa',
        speed: 4,
        stamina: 4,
        jump: 4,
        desc: 'Equilíbrio ideal entre impulsão, velocidade e fôlego.'
    }
];

const TRACKS_DATA = {
    haras: {
        name: 'Haras da Colina',
        distance: 1200,
        skyGradient: ['#38bdf8', '#bae6fd', '#f0fdf4'],
        groundColor: '#15803d',
        trackColor: '#b45309',
        obstacleFrequency: 140,
        bgHills: '#166534',
        timeOfDay: 'day'
    },
    por_do_sol: {
        name: 'Pôr do Sol Dourado',
        distance: 1500,
        skyGradient: ['#4c1d95', '#c026d3', '#f97316', '#fef08a'],
        groundColor: '#7c2d12',
        trackColor: '#9a3412',
        obstacleFrequency: 110,
        bgHills: '#3b0764',
        timeOfDay: 'sunset'
    },
    campeonato: {
        name: 'Arena Real de Saltos',
        distance: 1800,
        skyGradient: ['#020617', '#0f172a', '#1e1b4b'],
        groundColor: '#064e3b',
        trackColor: '#854d0e',
        obstacleFrequency: 90,
        bgHills: '#020617',
        timeOfDay: 'night'
    }
};

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        this.selectedHorseId = 'relampago';
        this.selectedTrackId = 'haras';

        this.state = 'MENU'; // 'MENU', 'RACING', 'PODIUM'
        this.cameraX = 0;
        this.width = window.innerWidth || 1280;
        this.height = window.innerHeight || 720;
        this.groundY = this.height * 0.74;
        this.trackTotalMeters = 1200;
        this.finishLineX = 1200 * 24;

        // Entidades
        this.player = null;
        this.rivals = [];
        this.obstacles = [];
        this.collectibles = [];
        this.particles = [];
        this.confetti = [];

        // Estatísticas da rodada
        this.startTime = 0;
        this.coinsCollected = 0;
        this.perfectJumps = 0;
        this.totalJumpsAttempted = 0;
        this.raceFinished = false;

        // Teclas
        this.keys = {
            jump: false,
            sprint: false,
            brake: false
        };

        this.resize();
        this.initDOM();
        window.addEventListener('resize', () => this.resize());
        this.setupInputs();

        // Loop principal
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    initDOM() {
        // Renderizar opções de cavalos
        const horsesGrid = document.getElementById('horses-selector');
        horsesGrid.innerHTML = '';
        HORSES_DATA.forEach(horse => {
            const card = document.createElement('div');
            card.className = `horse-card ${horse.id === this.selectedHorseId ? 'selected' : ''}`;
            card.dataset.id = horse.id;

            let spPips = '';
            for (let i = 1; i <= 5; i++) spPips += `<span class="pip ${i <= horse.speed ? 'active' : ''}"></span>`;
            let stPips = '';
            for (let i = 1; i <= 5; i++) stPips += `<span class="pip ${i <= horse.stamina ? 'active' : ''}"></span>`;
            let jmPips = '';
            for (let i = 1; i <= 5; i++) jmPips += `<span class="pip ${i <= horse.jump ? 'active' : ''}"></span>`;

            card.innerHTML = `
                <div class="horse-card-preview" style="background: radial-gradient(circle, ${horse.coatColor} 40%, #000 100%);">
                    <span style="font-size: 28px;">🐎</span>
                </div>
                <div class="horse-name">${horse.name}</div>
                <div class="horse-stats-mini">
                    <div class="mini-stat-row">
                        <span>Velocidade</span>
                        <div class="stat-pips">${spPips}</div>
                    </div>
                    <div class="mini-stat-row">
                        <span>Estamina</span>
                        <div class="stat-pips">${stPips}</div>
                    </div>
                    <div class="mini-stat-row">
                        <span>Salto</span>
                        <div class="stat-pips">${jmPips}</div>
                    </div>
                </div>
            `;

            card.addEventListener('click', () => {
                document.querySelectorAll('.horse-card').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                this.selectedHorseId = horse.id;
                sounds.playCoin();
            });

            horsesGrid.appendChild(card);
        });

        // Seleção de pistas
        const trackChips = document.querySelectorAll('.track-chip');
        trackChips.forEach(chip => {
            chip.addEventListener('click', () => {
                trackChips.forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                this.selectedTrackId = chip.dataset.track;
                sounds.playCoin();
            });
        });

        // Botões de Ação
        document.getElementById('btn-start').addEventListener('click', () => {
            this.startRace();
        });

        document.getElementById('btn-restart').addEventListener('click', () => {
            this.startRace();
        });

        document.getElementById('btn-menu').addEventListener('click', () => {
            this.returnToMenu();
        });

        document.getElementById('btn-toggle-sound').addEventListener('click', (e) => {
            const on = sounds.toggle();
            e.target.textContent = on ? '🔊 Som: Ligado' : '🔇 Som: Desligado';
        });

        // Controles de Toque Móvel
        const btnTouchJump = document.getElementById('btn-touch-jump');
        const btnTouchWhip = document.getElementById('btn-touch-whip');

        const triggerJump = (e) => {
            e.preventDefault();
            this.keys.jump = true;
            if (this.player && this.player.canJump()) {
                this.player.jump(this);
            }
        };
        btnTouchJump.addEventListener('touchstart', triggerJump, { passive: false });
        btnTouchJump.addEventListener('mousedown', triggerJump);

        const endJump = (e) => {
            e.preventDefault();
            this.keys.jump = false;
        };
        btnTouchJump.addEventListener('touchend', endJump, { passive: false });
        btnTouchJump.addEventListener('mouseup', endJump);

        const triggerWhip = (e) => {
            e.preventDefault();
            this.keys.sprint = true;
        };
        btnTouchWhip.addEventListener('touchstart', triggerWhip, { passive: false });
        btnTouchWhip.addEventListener('mousedown', triggerWhip);

        const endWhip = (e) => {
            e.preventDefault();
            this.keys.sprint = false;
        };
        btnTouchWhip.addEventListener('touchend', endWhip, { passive: false });
        btnTouchWhip.addEventListener('mouseup', endWhip);
    }

    setupInputs() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
                if (this.state === 'RACING' && this.player && this.player.canJump()) {
                    this.player.jump(this);
                }
                this.keys.jump = true;
                e.preventDefault();
            }
            if (e.code === 'ArrowRight' || e.code === 'KeyD') {
                this.keys.sprint = true;
            }
            if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
                this.keys.brake = true;
            }
        });

        window.addEventListener('keyup', (e) => {
            if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
                this.keys.jump = false;
            }
            if (e.code === 'ArrowRight' || e.code === 'KeyD') {
                this.keys.sprint = false;
            }
            if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
                this.keys.brake = false;
            }
        });
    }

    resize() {
        this.width = window.innerWidth || 1280;
        this.height = window.innerHeight || 720;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.groundY = this.height * 0.74;

        if (this.player) {
            this.player.baseY = this.groundY;
            if (this.player.isGrounded) this.player.y = this.groundY;
        }
        if (this.rivals) {
            this.rivals.forEach((r, idx) => {
                r.baseY = this.groundY - (idx + 1) * 16;
                if (r.isGrounded) r.y = r.baseY;
            });
        }
        if (this.obstacles) {
            this.obstacles.forEach(obs => {
                obs.groundY = this.groundY;
            });
        }
    }

    startRace() {
        const horseData = HORSES_DATA.find(h => h.id === this.selectedHorseId) || HORSES_DATA[0];
        const trackData = TRACKS_DATA[this.selectedTrackId] || TRACKS_DATA.haras;

        this.groundY = this.height * 0.74;
        this.trackTotalMeters = trackData.distance;
        this.finishLineX = this.trackTotalMeters * 24;

        // Esconder menus e mostrar HUD
        const menuScreen = document.getElementById('menu-screen');
        const podiumScreen = document.getElementById('podium-screen');
        const hud = document.getElementById('game-hud');

        menuScreen.classList.add('hidden');
        podiumScreen.classList.add('hidden');
        hud.classList.remove('hidden');

        this.state = 'RACING';
        this.raceFinished = false;
        this.coinsCollected = 0;
        this.perfectJumps = 0;
        this.totalJumpsAttempted = 0;
        this.startTime = performance.now();
        this.cameraX = 0;

        // Criar Jogador
        this.player = new Horse({
            x: 100,
            y: this.groundY,
            data: horseData,
            isPlayer: true,
            laneOffset: 0
        });

        // Criar Rivais IA
        this.rivals = [];
        const otherHorses = HORSES_DATA.filter(h => h.id !== this.selectedHorseId);
        otherHorses.forEach((rData, idx) => {
            this.rivals.push(new Horse({
                x: 60 + idx * 25,
                y: this.groundY - (idx + 1) * 16,
                data: rData,
                isPlayer: false,
                laneOffset: (idx + 1) * -16,
                skillFactor: 0.92 + Math.random() * 0.16
            }));
        });

        // Gerar Obstáculos e Coletáveis ao longo da pista
        this.generateTrackElements(trackData);

        sounds.ensureContext();
        sounds.playWhinny();
        sounds.startBgm();
        this.showToast('LARGADA!', 'perfect');
    }

    generateTrackElements(trackData) {
        this.obstacles = [];
        this.collectibles = [];
        this.particles = [];
        this.confetti = [];

        let curX = 650;
        const obstacleGap = trackData.obstacleFrequency * 16;

        while (curX < this.finishLineX - 400) {
            const type = Math.random() > 0.45 ? 'fence' : 'hay';
            this.obstacles.push(new Obstacle(curX, this.groundY, type));

            // Coletável
            if (Math.random() > 0.3) {
                const isCarrot = Math.random() > 0.65;
                this.collectibles.push(new Collectible(
                    curX + 60 + Math.random() * 80,
                    this.groundY - 65 - Math.random() * 35,
                    isCarrot ? 'carrot' : 'coin'
                ));
            }

            curX += obstacleGap + (Math.random() * 100 - 50);
        }

        // Moedas adicionais nas retas
        for (let x = 400; x < this.finishLineX - 200; x += 200) {
            if (!this.obstacles.some(o => Math.abs(o.x - x) < 80)) {
                this.collectibles.push(new Collectible(x, this.groundY - 32, 'coin'));
            }
        }
    }

    returnToMenu() {
        sounds.stopBgm();
        this.state = 'MENU';
        document.getElementById('podium-screen').classList.add('hidden');
        document.getElementById('game-hud').classList.add('hidden');
        document.getElementById('menu-screen').classList.remove('hidden');
    }

    showToast(text, styleClass = '') {
        const toastLayer = document.getElementById('toast-layer');
        if (!toastLayer) return;
        const toast = document.createElement('div');
        toast.className = `game-toast ${styleClass}`;
        toast.textContent = text;
        toastLayer.appendChild(toast);
        setTimeout(() => toast.remove(), 1100);
    }

    finishRace() {
        if (this.raceFinished) return;
        this.raceFinished = true;
        sounds.stopBgm();
        sounds.playVictory();

        const totalTimeSeconds = (performance.now() - this.startTime) / 1000;
        const mins = Math.floor(totalTimeSeconds / 60).toString().padStart(2, '0');
        const secs = (totalTimeSeconds % 60).toFixed(2).padStart(5, '0');
        const formattedTime = `${mins}:${secs}`;

        // Determinar classificação
        const allRacers = [this.player, ...this.rivals];
        allRacers.sort((a, b) => b.x - a.x);
        const playerRank = allRacers.findIndex(r => r.isPlayer) + 1;

        // Pontuação
        const baseScore = Math.max(1000, 10000 - Math.floor(totalTimeSeconds * 60));
        const rankBonus = playerRank === 1 ? 5000 : playerRank === 2 ? 3000 : playerRank === 3 ? 1500 : 500;
        const finalScore = baseScore + rankBonus + (this.coinsCollected * 150) + (this.perfectJumps * 400);

        // Confetes
        for (let i = 0; i < 120; i++) {
            this.confetti.push(new ConfettiParticle(this.width / 2, this.height * 0.3));
        }

        setTimeout(() => {
            this.showPodium(playerRank, formattedTime, finalScore, allRacers);
        }, 1200);
    }

    showPodium(rank, timeStr, score, allRacers) {
        this.state = 'PODIUM';
        document.getElementById('game-hud').classList.add('hidden');
        const podiumScreen = document.getElementById('podium-screen');
        podiumScreen.classList.remove('hidden');

        const banner = document.getElementById('podium-banner');
        const icon = document.getElementById('podium-icon');
        const title = document.getElementById('podium-title');
        const sub = document.getElementById('podium-subtitle');

        if (rank === 1) {
            banner.className = 'podium-banner win';
            icon.textContent = '🏆';
            title.textContent = 'CAMPEÃO INVICTO!';
            sub.textContent = 'Você cruzou a linha de chegada em 1º Lugar com maestria!';
        } else if (rank === 2) {
            banner.className = 'podium-banner win';
            icon.textContent = '🥈';
            title.textContent = 'VICE-CAMPEÃO!';
            sub.textContent = 'Corrida espetacular! Você garantiu o 2º Lugar no pódio!';
        } else if (rank === 3) {
            banner.className = 'podium-banner win';
            icon.textContent = '🥉';
            title.textContent = '3º LUGAR NO PÓDIO!';
            sub.textContent = 'Grande desempenho! Você subiu ao pódio dos campeões!';
        } else {
            banner.className = 'podium-banner';
            icon.textContent = '🐎';
            title.textContent = 'CORRIDA CONCLUÍDA!';
            sub.textContent = `Você terminou em ${rank}º lugar. Tente novamente para alcançar o topo!`;
        }

        document.getElementById('stat-final-time').textContent = timeStr;
        document.getElementById('stat-final-coins').textContent = `🪙 ${this.coinsCollected}`;
        document.getElementById('stat-final-jumps').textContent = `${this.perfectJumps}/${Math.max(1, this.totalJumpsAttempted)}`;
        document.getElementById('stat-final-score').textContent = `${score.toLocaleString('pt-BR')} pts`;

        // Lista de classificação
        const rankList = document.getElementById('podium-ranking-list');
        rankList.innerHTML = '';
        allRacers.forEach((racer, idx) => {
            const li = document.createElement('li');
            li.className = `ranking-item ${racer.isPlayer ? 'is-player' : ''}`;
            const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '4º';
            const mCovered = Math.min(this.trackTotalMeters, Math.floor(racer.x / 24));
            li.innerHTML = `
                <span>${medal} ${racer.data.name} ${racer.isPlayer ? '(Você)' : ''}</span>
                <span>${mCovered}m</span>
            `;
            rankList.appendChild(li);
        });
    }

    updateHUD() {
        if (!this.player || this.state !== 'RACING') return;

        // Posição no ranking
        const all = [this.player, ...this.rivals].sort((a, b) => b.x - a.x);
        const rank = all.findIndex(r => r.isPlayer) + 1;
        const posEl = document.getElementById('pos-display');
        if (posEl) posEl.textContent = `${rank}º`;

        // Distância restante
        const metersLeft = Math.max(0, Math.floor((this.finishLineX - this.player.x) / 24));
        const distEl = document.getElementById('dist-display');
        if (distEl) distEl.textContent = `${metersLeft}m restantes`;

        // Progresso
        const progress = Math.min(100, Math.max(0, (this.player.x / this.finishLineX) * 100));
        const progFill = document.getElementById('progress-fill');
        if (progFill) progFill.style.width = `${progress}%`;

        // Velocidade real em km/h (40 a 75 km/h)
        const speedRatio = this.player.topSpeed > 0 ? (this.player.vx / this.player.topSpeed) : 0.8;
        const kmh = Math.floor(36 + (speedRatio * 24) + (this.player.boostTimer > 0 ? 12 : 0));
        const spEl = document.getElementById('speed-display');
        if (spEl) spEl.innerHTML = `${kmh} <small>km/h</small>`;

        const coinsEl = document.getElementById('coins-display');
        if (coinsEl) coinsEl.textContent = `🪙 ${this.coinsCollected}`;

        // Barra de estamina
        const stamPct = Math.floor(this.player.stamina);
        const stamBar = document.getElementById('stamina-bar');
        const stamText = document.getElementById('stamina-percent');
        if (stamBar) stamBar.style.width = `${stamPct}%`;
        if (stamText) stamText.textContent = `${stamPct}%`;

        if (stamBar) {
            if (stamPct < 25) {
                stamBar.classList.add('tired');
            } else {
                stamBar.classList.remove('tired');
            }
        }

        // Indicador de Turbo
        const boostBadge = document.getElementById('boost-indicator');
        if (boostBadge) {
            if (this.player.boostTimer > 0) {
                boostBadge.classList.remove('hidden');
            } else {
                boostBadge.classList.add('hidden');
            }
        }
    }

    gameLoop(timestamp) {
        try {
            const dt = Math.min((timestamp - this.lastTime) / 1000, 0.08);
            this.lastTime = timestamp;

            this.update(dt);
            this.draw();
        } catch (err) {
            console.error('Erro no loop do jogo:', err);
        }

        requestAnimationFrame((t) => this.gameLoop(t));
    }

    update(dt) {
        if (this.state === 'RACING') {
            // Atualizar Jogador
            if (this.player) {
                this.player.update(dt, this.keys, this);

                // Chegada
                if (this.player.x >= this.finishLineX) {
                    this.finishRace();
                }

                // Câmera suave
                const targetCamX = this.player.x - this.width * 0.28;
                this.cameraX += (targetCamX - this.cameraX) * 0.12;
            }

            // Atualizar Rivais
            this.rivals.forEach(rival => rival.updateAI(dt, this));

            // Coletáveis & Obstáculos
            this.collectibles.forEach(col => {
                if (!col.collected && this.player && col.checkCollision(this.player)) {
                    col.collected = true;
                    if (col.type === 'coin') {
                        this.coinsCollected++;
                        sounds.playCoin();
                        this.showToast('+1 FERRADURA 🪙');
                    } else if (col.type === 'carrot') {
                        this.player.stamina = Math.min(100, this.player.stamina + 40);
                        this.player.boostTimer = 2.2;
                        sounds.playWhinny();
                        this.showToast('CENOURA TURBO! 🥕⚡', 'perfect');
                    }
                }
            });

            this.obstacles.forEach(obs => {
                if (this.player) obs.checkHorsePass(this.player, this);
                this.rivals.forEach(r => obs.checkHorsePass(r, this));
            });

            this.updateHUD();
        }

        // Atualizar partículas
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update(dt);
            if (this.particles[i].life <= 0) this.particles.splice(i, 1);
        }

        // Atualizar confetes
        for (let i = this.confetti.length - 1; i >= 0; i--) {
            this.confetti[i].update(dt);
            if (this.confetti[i].y > this.height + 20) this.confetti.splice(i, 1);
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        const trackData = TRACKS_DATA[this.selectedTrackId] || TRACKS_DATA.haras;

        // 1. Céu em degradê dinâmico
        const skyH = Math.max(200, this.height * 0.75);
        const skyGrad = this.ctx.createLinearGradient(0, 0, 0, skyH);
        trackData.skyGradient.forEach((color, idx) => {
            const stop = idx / (trackData.skyGradient.length - 1);
            skyGrad.addColorStop(Math.min(1, Math.max(0, stop)), color);
        });
        this.ctx.fillStyle = skyGrad;
        this.ctx.fillRect(0, 0, this.width, this.height);

        // 2. Sol / Lua / Iluminação
        this.drawCelestialBody(trackData);

        // 3. Montanhas ao fundo (Parallax distante 0.05)
        this.drawParallaxMountains(0.05, trackData.bgHills, 0.45);

        // 4. Árvores e Colinas médias (Parallax 0.18)
        this.drawParallaxMidground(0.18, trackData);

        // 5. Cerca branca do haras (Parallax 0.45)
        this.drawFence(0.45);

        // 6. Chão e Pista de Turfe / Areia
        this.drawTrack(trackData);

        // 7. Linha de Chegada / Portal
        this.drawFinishLine();

        // 8. Obstáculos e Coletáveis
        this.obstacles.forEach(obs => obs.draw(this.ctx, this.cameraX));
        this.collectibles.forEach(col => col.draw(this.ctx, this.cameraX));

        // 9. Competidores e Jogador
        const allHorses = [];
        if (this.player) allHorses.push(this.player);
        this.rivals.forEach(r => allHorses.push(r));
        allHorses.sort((a, b) => a.y - b.y);

        allHorses.forEach(h => h.draw(this.ctx, this.cameraX));

        // 10. Partículas
        this.particles.forEach(p => p.draw(this.ctx, this.cameraX));

        // 11. Confetes do pódio
        this.confetti.forEach(c => c.draw(this.ctx));
    }

    drawCelestialBody(trackData) {
        this.ctx.save();
        if (trackData.timeOfDay === 'day') {
            this.ctx.fillStyle = '#fef08a';
            this.ctx.shadowColor = '#facc15';
            this.ctx.shadowBlur = 40;
            this.ctx.beginPath();
            this.ctx.arc(this.width * 0.75, this.height * 0.22, 45, 0, Math.PI * 2);
            this.ctx.fill();
        } else if (trackData.timeOfDay === 'sunset') {
            const grad = this.ctx.createRadialGradient(this.width * 0.65, this.height * 0.42, 10, this.width * 0.65, this.height * 0.42, 85);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.3, '#f59e0b');
            grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
            this.ctx.fillStyle = grad;
            this.ctx.beginPath();
            this.ctx.arc(this.width * 0.65, this.height * 0.42, 85, 0, Math.PI * 2);
            this.ctx.fill();
        } else {
            this.ctx.fillStyle = '#f8fafc';
            this.ctx.shadowColor = '#38bdf8';
            this.ctx.shadowBlur = 25;
            this.ctx.beginPath();
            this.ctx.arc(this.width * 0.8, this.height * 0.18, 35, 0, Math.PI * 2);
            this.ctx.fill();

            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
            for (let i = 0; i < 3; i++) {
                const x = ((i * 400 - this.cameraX * 0.1) % this.width + this.width) % this.width;
                this.ctx.beginPath();
                this.ctx.moveTo(x, 0);
                this.ctx.lineTo(x - 90, this.height);
                this.ctx.lineTo(x + 90, this.height);
                this.ctx.fill();
            }
        }
        this.ctx.restore();
    }

    drawParallaxMountains(factor, color, heightRatio) {
        this.ctx.save();
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        const baseH = this.height * heightRatio;
        const offset = (this.cameraX * factor) % 600;

        this.ctx.moveTo(0, this.height);
        for (let x = -600; x <= this.width + 600; x += 300) {
            const rx = x - offset;
            this.ctx.quadraticCurveTo(rx + 150, baseH - 120, rx + 300, baseH);
        }
        this.ctx.lineTo(this.width, this.height);
        this.ctx.lineTo(0, this.height);
        this.ctx.fill();
        this.ctx.restore();
    }

    drawParallaxMidground(factor, trackData) {
        this.ctx.save();
        this.ctx.fillStyle = trackData.timeOfDay === 'night' ? '#064e3b' : '#15803d';
        const offset = (this.cameraX * factor) % 400;
        const groundLevel = this.groundY - 30;

        this.ctx.beginPath();
        this.ctx.moveTo(0, this.height);
        for (let x = -400; x <= this.width + 400; x += 200) {
            const rx = x - offset;
            this.ctx.quadraticCurveTo(rx + 100, groundLevel - 50, rx + 200, groundLevel);
        }
        this.ctx.lineTo(this.width, this.height);
        this.ctx.lineTo(0, this.height);
        this.ctx.fill();

        // Árvores decorativas
        for (let x = -400; x <= this.width + 400; x += 180) {
            const tx = x - offset + 60;
            const ty = groundLevel - 40;
            this.ctx.fillStyle = '#451a03';
            this.ctx.fillRect(tx - 3, ty, 6, 40);
            this.ctx.fillStyle = trackData.timeOfDay === 'night' ? '#022c22' : '#047857';
            this.ctx.beginPath();
            this.ctx.arc(tx, ty - 12, 22, 0, Math.PI * 2);
            this.ctx.fill();
        }
        this.ctx.restore();
    }

    drawFence(factor) {
        this.ctx.save();
        this.ctx.fillStyle = '#f8fafc';
        this.ctx.strokeStyle = '#e2e8f0';
        this.ctx.lineWidth = 3;

        const fenceY = this.groundY - 55;
        const postSpacing = 90;
        const offset = (this.cameraX * factor) % postSpacing;

        // Réguas horizontais
        this.ctx.beginPath();
        this.ctx.moveTo(0, fenceY + 8);
        this.ctx.lineTo(this.width, fenceY + 8);
        this.ctx.moveTo(0, fenceY + 28);
        this.ctx.lineTo(this.width, fenceY + 28);
        this.ctx.stroke();

        // Mourões verticais
        for (let x = -postSpacing; x <= this.width + postSpacing; x += postSpacing) {
            const px = x - offset;
            this.ctx.fillRect(px - 4, fenceY, 8, 48);
        }
        this.ctx.restore();
    }

    drawTrack(trackData) {
        this.ctx.save();
        // Gramado de base
        this.ctx.fillStyle = trackData.groundColor;
        this.ctx.fillRect(0, this.groundY - 15, this.width, Math.max(10, this.height - (this.groundY - 15)));

        // Pista de Corrida de Terra/Turfe
        const trackHeight = Math.max(10, this.height - (this.groundY - 10));
        const grad = this.ctx.createLinearGradient(0, this.groundY - 10, 0, this.height);
        grad.addColorStop(0, trackData.trackColor);
        grad.addColorStop(1, '#451a03');

        this.ctx.fillStyle = grad;
        this.ctx.fillRect(0, this.groundY - 8, this.width, trackHeight);

        // Faixas de demarcação sutil na pista
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([25, 25]);
        this.ctx.lineDashOffset = -this.cameraX;

        this.ctx.beginPath();
        this.ctx.moveTo(0, this.groundY + 15);
        this.ctx.lineTo(this.width, this.groundY + 15);
        this.ctx.moveTo(0, this.groundY + 38);
        this.ctx.lineTo(this.width, this.groundY + 38);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
        this.ctx.restore();
    }

    drawFinishLine() {
        if (!this.finishLineX) return;
        const screenX = this.finishLineX - this.cameraX;
        if (screenX < -200 || screenX > this.width + 200) return;

        this.ctx.save();
        this.ctx.fillStyle = '#f59e0b';
        this.ctx.fillRect(screenX - 10, this.groundY - 180, 20, 220);

        this.ctx.fillStyle = '#1e293b';
        this.ctx.fillRect(screenX - 10, this.groundY - 180, 20, 40);

        // Faixa de chegada no chão (xadrez)
        const squareSize = 16;
        for (let row = 0; row < 6; row++) {
            for (let col = 0; col < 2; col++) {
                this.ctx.fillStyle = (row + col) % 2 === 0 ? '#ffffff' : '#0f172a';
                this.ctx.fillRect(screenX + col * squareSize - squareSize, this.groundY - 10 + row * squareSize, squareSize, squareSize);
            }
        }

        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 16px "Outfit", sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('🏁 CHEGADA', screenX, this.groundY - 195);
        this.ctx.restore();
    }
}

// ============================================================
// CLASSE CAVALO & CAVALEIRO
// ============================================================
class Horse {
    constructor({ x, y, data, isPlayer, laneOffset = 0, skillFactor = 1 }) {
        this.x = x || 100;
        this.y = y || 450;
        this.baseY = y || 450;
        this.data = data;
        this.isPlayer = isPlayer;
        this.laneOffset = laneOffset;
        this.skillFactor = skillFactor;

        // Físicas
        this.vx = 0;
        this.vy = 0;
        this.gravity = 1400;
        this.isGrounded = true;

        // Atributos
        this.topSpeed = 380 + (data.speed * 28);
        this.accel = 240 + (data.speed * 20);
        this.jumpForce = -(620 + data.jump * 35);
        this.stamina = 100;
        this.maxStamina = 80 + data.stamina * 25;
        this.staminaDrain = 14 - (data.stamina * 1.5);
        this.staminaRecover = 8 + (data.stamina * 1.8);

        // Animação
        this.gallopPhase = Math.random() * Math.PI * 2;
        this.boostTimer = 0;
        this.stumbleTimer = 0;
        this.stepAudioTimer = 0;

        // IA
        this.aiWhipCooldown = 1.5 + Math.random() * 2;
    }

    canJump() {
        return this.isGrounded && this.stumbleTimer <= 0;
    }

    jump(gameRef) {
        if (!this.canJump()) return;
        this.vy = this.jumpForce;
        this.isGrounded = false;
        sounds.playJump();

        if (this.isPlayer && gameRef) {
            gameRef.totalJumpsAttempted++;
        }
    }

    stumble() {
        this.stumbleTimer = 0.8;
        this.vx *= 0.45;
        this.vy = -180;
        this.stamina = Math.max(0, this.stamina - 18);
        sounds.playHit();
    }

    update(dt, keys, gameRef) {
        if (this.boostTimer > 0) this.boostTimer -= dt;
        if (this.stumbleTimer > 0) this.stumbleTimer -= dt;

        const isSprinting = (keys.sprint || this.boostTimer > 0) && this.stamina > 2 && this.stumbleTimer <= 0;
        const isBraking = keys.brake && !isSprinting;

        let targetSpeed = this.topSpeed * 0.85;

        if (this.boostTimer > 0) {
            targetSpeed = this.topSpeed * 1.35;
        } else if (isSprinting) {
            targetSpeed = this.topSpeed * 1.15;
            this.stamina = Math.max(0, this.stamina - this.staminaDrain * dt);
        } else if (isBraking) {
            targetSpeed = this.topSpeed * 0.5;
            this.stamina = Math.min(100, this.stamina + this.staminaRecover * 1.8 * dt);
        } else {
            this.stamina = Math.min(100, this.stamina + this.staminaRecover * dt);
        }

        if (this.stumbleTimer > 0) {
            targetSpeed *= 0.5;
        }

        if (this.vx < targetSpeed) {
            this.vx = Math.min(targetSpeed, this.vx + this.accel * dt);
        } else {
            this.vx = Math.max(targetSpeed, this.vx - this.accel * 1.2 * dt);
        }

        this.x += this.vx * dt;

        // Gravidade e Pulo
        if (!this.isGrounded) {
            this.vy += this.gravity * dt;
            this.y += this.vy * dt;

            if (this.y >= this.baseY) {
                this.y = this.baseY;
                this.vy = 0;
                this.isGrounded = true;
                sounds.playGallop(1.4);
                this.spawnHoofDust(gameRef, 8);
            }
        }

        // Animação de ciclo de galope
        const speedRatio = Math.max(0.2, this.vx / this.topSpeed);
        this.gallopPhase += dt * 14 * speedRatio;

        // Sons de passos
        if (this.isGrounded && this.vx > 60) {
            this.stepAudioTimer += dt * speedRatio;
            if (this.stepAudioTimer >= 0.28) {
                this.stepAudioTimer = 0;
                sounds.playGallop(speedRatio);
                this.spawnHoofDust(gameRef, 2);
            }
        }
    }

    updateAI(dt, gameRef) {
        if (this.boostTimer > 0) this.boostTimer -= dt;
        if (this.stumbleTimer > 0) this.stumbleTimer -= dt;

        const sightDistance = 140 * this.skillFactor;
        const upcomingObs = gameRef.obstacles.find(o => o.x > this.x && o.x < this.x + sightDistance);

        if (upcomingObs && this.canJump()) {
            if (upcomingObs.x - this.x < 110) {
                this.jump(gameRef);
            }
        }

        this.aiWhipCooldown -= dt;
        if (this.aiWhipCooldown <= 0 && this.stamina > 45 && Math.random() < 0.4) {
            this.boostTimer = 1.8;
            this.aiWhipCooldown = 3 + Math.random() * 4;
        }

        let targetSpeed = this.topSpeed * (0.82 * this.skillFactor);
        if (this.boostTimer > 0) {
            targetSpeed = this.topSpeed * (1.18 * this.skillFactor);
            this.stamina = Math.max(0, this.stamina - this.staminaDrain * dt);
        } else {
            this.stamina = Math.min(100, this.stamina + this.staminaRecover * dt);
        }

        if (this.stumbleTimer > 0) targetSpeed *= 0.5;

        if (this.vx < targetSpeed) {
            this.vx = Math.min(targetSpeed, this.vx + this.accel * dt);
        } else {
            this.vx = Math.max(targetSpeed, this.vx - this.accel * dt);
        }

        this.x += this.vx * dt;

        if (!this.isGrounded) {
            this.vy += this.gravity * dt;
            this.y += this.vy * dt;
            if (this.y >= this.baseY) {
                this.y = this.baseY;
                this.vy = 0;
                this.isGrounded = true;
                this.spawnHoofDust(gameRef, 4);
            }
        }

        const speedRatio = Math.max(0.2, this.vx / this.topSpeed);
        this.gallopPhase += dt * 14 * speedRatio;
    }

    spawnHoofDust(gameRef, count = 3) {
        if (!gameRef || !gameRef.particles) return;
        for (let i = 0; i < count; i++) {
            gameRef.particles.push(new DustParticle(
                this.x - 20 - Math.random() * 30,
                this.baseY + 10 + Math.random() * 6
            ));
        }
    }

    draw(ctx, cameraX) {
        const screenX = this.x - cameraX;
        const screenY = this.y;

        ctx.save();
        ctx.translate(screenX, screenY);

        // Sombra suave no chão
        ctx.save();
        const heightAboveGround = Math.max(0, this.baseY - this.y);
        const shadowScale = Math.max(0.3, Math.min(1, 1 - heightAboveGround / 220));
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.beginPath();
        ctx.ellipse(0, heightAboveGround + 12, Math.max(4, 45 * shadowScale), Math.max(2, 10 * shadowScale), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Piscar se tropeçou
        if (this.stumbleTimer > 0 && Math.floor(Date.now() / 80) % 2 === 0) {
            ctx.filter = 'brightness(1.5) sepia(1) hue-rotate(-50deg)';
        }

        const bodyBob = this.isGrounded ? Math.sin(this.gallopPhase) * 6 : 0;
        let tilt = this.isGrounded ? Math.sin(this.gallopPhase) * 0.08 : (this.vy * 0.0006);

        ctx.translate(0, bodyBob);
        ctx.rotate(tilt);

        // 1. Pernas de trás
        this.drawLegs(ctx, true);

        // 2. Rabo
        this.drawTail(ctx);

        // 3. Tronco
        this.drawTorso(ctx);

        // 4. Sela
        this.drawSaddle(ctx);

        // 5. Cavaleiro
        this.drawJockey(ctx);

        // 6. Pernas da frente
        this.drawLegs(ctx, false);

        // 7. Pescoço, Cabeça e Crina
        this.drawHeadAndNeck(ctx);

        // Indicador "VOCÊ"
        if (this.isPlayer) {
            ctx.save();
            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 12px "Outfit", sans-serif';
            ctx.textAlign = 'center';
            ctx.shadowColor = '#000';
            ctx.shadowBlur = 4;
            ctx.fillText('▼ VOCÊ', 0, -85);
            ctx.restore();
        }

        ctx.restore();
    }

    drawTorso(ctx) {
        ctx.save();
        ctx.fillStyle = this.data.coatColor;
        ctx.beginPath();
        ctx.ellipse(0, -28, 38, 19, 0.04, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(26, -26, 17, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(-26, -28, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    drawLegs(ctx, isBackLayer) {
        ctx.save();
        const legColor = isBackLayer ? this.shadeColor(this.data.coatColor, -30) : this.data.coatColor;
        ctx.fillStyle = legColor;
        ctx.strokeStyle = legColor;
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';

        const phase = this.gallopPhase + (isBackLayer ? Math.PI * 0.45 : 0);

        // Perna Traseira
        const hipX = -24;
        const hipY = -22;
        let hockAngle = Math.sin(phase) * 0.65;
        let hoofAngle = Math.cos(phase) * 0.5;

        if (!this.isGrounded) {
            hockAngle = 0.8;
            hoofAngle = -0.5;
        }

        const hockX = hipX - 12 + Math.sin(hockAngle) * 22;
        const hockY = hipY + Math.cos(hockAngle) * 22;
        const backHoofX = hockX + Math.sin(hoofAngle) * 20;
        const backHoofY = hockY + Math.cos(hoofAngle) * 20;

        ctx.beginPath();
        ctx.moveTo(hipX, hipY);
        ctx.lineTo(hockX, hockY);
        ctx.lineTo(backHoofX, backHoofY);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(backHoofX - 4, backHoofY, 8, 5);

        // Perna Dianteira
        const shoulderX = 24;
        const shoulderY = -20;
        let kneeAngle = Math.cos(phase) * 0.75;
        let frontHoofAngle = Math.sin(phase) * 0.6;

        if (!this.isGrounded) {
            kneeAngle = -0.7;
            frontHoofAngle = 0.9;
        }

        const kneeX = shoulderX + 8 + Math.sin(kneeAngle) * 20;
        const kneeY = shoulderY + Math.cos(kneeAngle) * 20;
        const frontHoofX = kneeX + Math.sin(frontHoofAngle) * 20;
        const frontHoofY = kneeY + Math.cos(frontHoofAngle) * 20;

        ctx.fillStyle = legColor;
        ctx.beginPath();
        ctx.moveTo(shoulderX, shoulderY);
        ctx.lineTo(kneeX, kneeY);
        ctx.lineTo(frontHoofX, frontHoofY);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(frontHoofX - 4, frontHoofY, 8, 5);

        ctx.restore();
    }

    drawHeadAndNeck(ctx) {
        ctx.save();
        const neckBob = this.isGrounded ? Math.sin(this.gallopPhase + 0.3) * 0.1 : -0.15;

        ctx.translate(22, -26);
        ctx.rotate(neckBob);

        // Pescoço
        ctx.fillStyle = this.data.coatColor;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(16, -32);
        ctx.lineTo(28, -28);
        ctx.lineTo(12, 10);
        ctx.closePath();
        ctx.fill();

        // Cabeça
        ctx.beginPath();
        ctx.ellipse(22, -32, 12, 8, -0.4, 0, Math.PI * 2);
        ctx.fill();

        // Focinho
        ctx.beginPath();
        ctx.arc(32, -28, 6, 0, Math.PI * 2);
        ctx.fill();

        // Orelhas
        ctx.beginPath();
        ctx.moveTo(14, -40);
        ctx.lineTo(18, -48);
        ctx.lineTo(22, -40);
        ctx.closePath();
        ctx.fill();

        // Olho
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(22, -34, 2, 0, Math.PI * 2);
        ctx.fill();

        // Crina
        ctx.fillStyle = this.data.maneColor;
        const maneWave = Math.sin(this.gallopPhase * 2) * 5;
        ctx.beginPath();
        ctx.moveTo(14, -38);
        ctx.quadraticCurveTo(4 - maneWave, -26, 0 - maneWave, -4);
        ctx.lineTo(8, -4);
        ctx.quadraticCurveTo(10, -20, 18, -32);
        ctx.closePath();
        ctx.fill();

        // Rédea
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(30, -28);
        ctx.quadraticCurveTo(5, -20, -12, -42);
        ctx.stroke();

        ctx.restore();
    }

    drawTail(ctx) {
        ctx.save();
        ctx.fillStyle = this.data.maneColor;
        const tailSway = Math.sin(this.gallopPhase * 1.5) * 8;
        ctx.beginPath();
        ctx.moveTo(-34, -30);
        ctx.quadraticCurveTo(-50 + tailSway, -25, -60 + tailSway * 1.5, -8);
        ctx.quadraticCurveTo(-45 + tailSway, -8, -32, -22);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    drawSaddle(ctx) {
        ctx.save();
        ctx.fillStyle = this.data.accentColor;
        ctx.fillRect(-12, -40, 24, 14);

        ctx.fillStyle = '#451a03';
        ctx.beginPath();
        ctx.ellipse(0, -40, 12, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, -36);
        ctx.lineTo(-2, -18);
        ctx.arc(-2, -16, 3, 0, Math.PI);
        ctx.stroke();
        ctx.restore();
    }

    drawJockey(ctx) {
        ctx.save();
        ctx.translate(-2, -46);

        ctx.fillStyle = this.data.jockeyColor;
        ctx.beginPath();
        ctx.ellipse(4, -10, 9, 7, 0.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = this.data.accentColor;
        ctx.beginPath();
        ctx.arc(10, -19, 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(12, -19, 6, 3);

        ctx.strokeStyle = this.data.jockeyColor;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(4, -8);
        ctx.lineTo(12, -4);
        ctx.lineTo(6, 4);
        ctx.stroke();

        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(12, -4);
        ctx.lineTo(16, -14);
        ctx.stroke();

        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, -5);
        ctx.lineTo(4, 8);
        ctx.lineTo(0, 14);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-2, 14, 6, 4);

        ctx.restore();
    }

    shadeColor(hex, percent) {
        if (!hex || typeof hex !== 'string') return '#333333';
        let c = hex.replace('#', '');
        if (c.length === 3) c = c.split('').map(x => x + x).join('');
        const num = parseInt(c, 16);
        if (isNaN(num)) return hex;
        const amt = Math.round(2.55 * percent);
        const r = Math.min(255, Math.max(0, (num >> 16) + amt));
        const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amt));
        const b = Math.min(255, Math.max(0, (num & 0xff) + amt));
        return `rgb(${r},${g},${b})`;
    }
}

// ============================================================
// CLASSE OBSTÁCULOS
// ============================================================
class Obstacle {
    constructor(x, groundY, type = 'fence') {
        this.x = x;
        this.groundY = groundY;
        this.type = type;
        this.cleared = false;
        this.knocked = false;

        this.width = type === 'fence' ? 36 : 46;
        this.height = type === 'fence' ? 58 : 42;
    }

    checkHorsePass(horse, gameRef) {
        if (this.cleared || this.knocked) return;

        const horseBox = {
            left: horse.x - 25,
            right: horse.x + 25,
            bottom: horse.y,
            top: horse.y - 70
        };

        const obsBox = {
            left: this.x - this.width / 2,
            right: this.x + this.width / 2,
            top: this.groundY - this.height,
            bottom: this.groundY
        };

        if (horse.x > this.x + this.width / 2) {
            this.cleared = true;
            if (horse.isPlayer) {
                if (!horse.isGrounded) {
                    gameRef.perfectJumps++;
                    horse.boostTimer = 1.4;
                    sounds.playPerfectJump();
                    gameRef.showToast('SALTO PERFEITO! +500 PTS 🌟', 'perfect');
                }
            }
            return;
        }

        const isCollidingX = horseBox.right > obsBox.left && horseBox.left < obsBox.right;
        const isCollidingY = horseBox.bottom > obsBox.top;

        if (isCollidingX && isCollidingY) {
            this.knocked = true;
            horse.stumble();
            if (horse.isPlayer) {
                gameRef.showToast('TROPEÇOU! -ESTAMINA', 'danger');
            }
        }
    }

    draw(ctx, cameraX) {
        const screenX = this.x - cameraX;
        if (screenX < -100 || screenX > ctx.canvas.width + 100) return;

        ctx.save();
        ctx.translate(screenX, this.groundY);

        if (this.type === 'fence') {
            const postHeight = this.height;

            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(-this.width / 2, -postHeight, 8, postHeight);
            ctx.fillRect(this.width / 2 - 8, -postHeight, 8, postHeight);

            ctx.beginPath();
            ctx.moveTo(-this.width / 2 - 8, 0);
            ctx.lineTo(-this.width / 2 + 4, -16);
            ctx.lineTo(-this.width / 2 + 16, 0);
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(this.width / 2 - 16, 0);
            ctx.lineTo(this.width / 2 - 4, -16);
            ctx.lineTo(this.width / 2 + 8, 0);
            ctx.fill();

            if (this.knocked) {
                ctx.save();
                ctx.rotate(0.3);
                this.drawBar(ctx, -this.width / 2, -10, this.width, 8);
                ctx.restore();
            } else {
                this.drawBar(ctx, -this.width / 2, -postHeight + 8, this.width, 8);
                this.drawBar(ctx, -this.width / 2, -postHeight + 26, this.width, 8);
                this.drawBar(ctx, -this.width / 2, -postHeight + 44, this.width, 8);
            }

            ctx.fillStyle = '#10b981';
            ctx.beginPath();
            ctx.arc(-this.width / 2 + 4, -2, 7, 0, Math.PI * 2);
            ctx.arc(this.width / 2 - 4, -2, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(-this.width / 2 + 4, -5, 4, 0, Math.PI * 2);
            ctx.arc(this.width / 2 - 4, -5, 4, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillStyle = '#d97706';
            ctx.fillRect(-this.width / 2, -this.height, this.width, this.height);

            ctx.strokeStyle = '#78350f';
            ctx.lineWidth = 2;
            ctx.strokeRect(-this.width / 2, -this.height, this.width, this.height);

            ctx.strokeStyle = '#fef08a';
            ctx.beginPath();
            ctx.moveTo(-this.width / 2 + 12, -this.height);
            ctx.lineTo(-this.width / 2 + 12, 0);
            ctx.moveTo(this.width / 2 - 12, -this.height);
            ctx.lineTo(this.width / 2 - 12, 0);
            ctx.stroke();
        }

        ctx.restore();
    }

    drawBar(ctx, x, y, w, h) {
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, y, w, h);

        ctx.fillStyle = '#ef4444';
        const stripeW = 10;
        for (let sx = x + stripeW; sx < x + w; sx += stripeW * 2) {
            ctx.fillRect(sx, y, stripeW, h);
        }
        ctx.restore();
    }
}

// ============================================================
// CLASSE COLETÁVEIS
// ============================================================
class Collectible {
    constructor(x, y, type = 'coin') {
        this.x = x;
        this.y = y;
        this.baseY = y;
        this.type = type;
        this.collected = false;
        this.bobOffset = Math.random() * Math.PI * 2;
    }

    checkCollision(horse) {
        const dx = (horse.x) - this.x;
        const dy = (horse.y - 35) - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        return dist < 45;
    }

    draw(ctx, cameraX) {
        if (this.collected) return;
        const screenX = this.x - cameraX;
        if (screenX < -50 || screenX > ctx.canvas.width + 50) return;

        this.y = this.baseY + Math.sin(Date.now() * 0.005 + this.bobOffset) * 6;

        ctx.save();
        ctx.translate(screenX, this.y);

        if (this.type === 'coin') {
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 12;

            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(0, 0, 11, Math.PI * 0.2, Math.PI * 0.8, true);
            ctx.stroke();

            ctx.fillStyle = '#f59e0b';
            ctx.fillRect(-9, -2, 4, 4);
            ctx.fillRect(5, -2, 4, 4);
        } else {
            ctx.font = '24px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 14;
            ctx.fillText('🥕', 0, 0);
        }

        ctx.restore();
    }
}

// ============================================================
// PARTÍCULAS
// ============================================================
class DustParticle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = -(60 + Math.random() * 80);
        this.vy = -(15 + Math.random() * 30);
        this.radius = 3 + Math.random() * 4;
        this.life = 1.0;
        this.decay = 2.0 + Math.random() * 1.5;
    }

    update(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.life -= this.decay * dt;
        this.radius += dt * 6;
    }

    draw(ctx, cameraX) {
        const sx = this.x - cameraX;
        ctx.save();
        ctx.fillStyle = `rgba(217, 119, 6, ${Math.max(0, this.life * 0.45)})`;
        ctx.beginPath();
        ctx.arc(sx, this.y, Math.max(1, this.radius), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class ConfettiParticle {
    constructor(x, y) {
        this.x = x + (Math.random() * 300 - 150);
        this.y = y;
        this.vx = (Math.random() - 0.5) * 260;
        this.vy = -(120 + Math.random() * 200);
        this.gravity = 350;
        this.color = ['#f59e0b', '#ef4444', '#10b981', '#38bdf8', '#a855f7'][Math.floor(Math.random() * 5)];
        this.size = 6 + Math.random() * 6;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotSpeed = (Math.random() - 0.5) * 10;
    }

    update(dt) {
        this.vy += this.gravity * dt;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.rotation += this.rotSpeed * dt;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        ctx.restore();
    }
}

// Inicializar
let game;
window.addEventListener('load', () => {
    game = new Game();
});
