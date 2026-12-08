/**
 * Moto Xtreme 3D - Gerenciador de Interface de Usuário (HUD, Menus, Controles)
 */
class UIManager {
    constructor() {
        // Elementos do HUD
        this.speedIndicator = document.getElementById('speed-indicator');
        this.gearIndicator = document.getElementById('gear-indicator');
        this.rpmBar = document.getElementById('rpm-bar');
        this.nitroBarFill = document.getElementById('nitro-bar-fill');
        this.nitroPct = document.getElementById('nitro-pct');
        this.hudDistance = document.getElementById('hud-distance');
        this.hudScore = document.getElementById('hud-score');
        this.hudModeName = document.getElementById('hud-mode-name');
        this.coinsCount = document.getElementById('coins-count');

        // Notificações e Overlays
        this.stuntToast = document.getElementById('stunt-toast');
        this.stuntTitle = document.getElementById('stunt-title');
        this.stuntPts = document.getElementById('stunt-pts');
        this.crashOverlay = document.getElementById('crash-overlay');
        this.speedLines = document.getElementById('speed-lines');

        // Menus e Telas
        this.startScreen = document.getElementById('start-screen');
        this.gameOverScreen = document.getElementById('game-over-screen');
        this.pauseScreen = document.getElementById('pause-screen');

        // Estatísticas Finais
        this.statFinalDistance = document.getElementById('stat-final-distance');
        this.statTopSpeed = document.getElementById('stat-top-speed');
        this.statCoins = document.getElementById('stat-coins');
        this.statFinalScore = document.getElementById('stat-final-score');
        this.gameOverReason = document.getElementById('game-over-reason');

        // Botões de Ação
        this.btnStartGame = document.getElementById('btn-start-game');
        this.btnRestart = document.getElementById('btn-restart');
        this.btnMenu = document.getElementById('btn-menu');
        this.btnResume = document.getElementById('btn-resume');
        this.btnPauseMenu = document.getElementById('btn-pause-menu');
        this.btnCamera = document.getElementById('btn-camera');
        this.btnSound = document.getElementById('btn-sound');
        this.soundIcon = document.getElementById('sound-icon');
        this.btnPause = document.getElementById('btn-pause');

        // Opções de Menu
        this.modeButtons = document.querySelectorAll('.mode-card');
        this.colorButtons = document.querySelectorAll('.color-circle');

        // Controles Touch
        this.touchControls = document.getElementById('touch-controls');

        this.toastTimeout = null;
        this.setupEventListeners();
        this.detectTouchDevice();
    }

    detectTouchDevice() {
        if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
            this.touchControls.style.display = 'flex';
        }
    }

    setupEventListeners() {
        // Seleção de Modo
        this.modeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                this.modeButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const mode = btn.dataset.mode;
                const modeNames = {
                    highway: 'RODOVIA',
                    stunt: 'MANOBRAS',
                    sunset: 'PÔR DO SOL'
                };
                this.hudModeName.textContent = modeNames[mode] || 'CORRIDA';
                if (window.game) window.game.setMode(mode);
            });
        });

        // Seleção de Cor
        this.colorButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                this.colorButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const colorHex = parseInt(btn.dataset.color.replace('#', '0x'));
                if (window.game && window.game.bike) {
                    window.game.bike.setColor(colorHex);
                }
            });
        });

        // Botão de Iniciar Jogo
        this.btnStartGame.addEventListener('click', () => {
            this.startScreen.classList.add('hidden');
            if (window.game) window.game.startGame();
        });

        // Botão Reiniciar
        this.btnRestart.addEventListener('click', () => {
            this.gameOverScreen.classList.add('hidden');
            if (window.game) window.game.restartGame();
        });

        // Botão Voltar ao Menu
        const returnToMenu = () => {
            this.gameOverScreen.classList.add('hidden');
            this.pauseScreen.classList.add('hidden');
            this.startScreen.classList.remove('hidden');
            if (window.game) window.game.returnToMenu();
        };

        this.btnMenu.addEventListener('click', returnToMenu);
        this.btnPauseMenu.addEventListener('click', returnToMenu);

        // Retomar do Pause
        this.btnResume.addEventListener('click', () => {
            this.pauseScreen.classList.add('hidden');
            if (window.game) window.game.togglePause();
        });

        // Alternar Câmera
        this.btnCamera.addEventListener('click', () => {
            if (window.game) window.game.switchCamera();
        });

        // Alternar Som
        this.btnSound.addEventListener('click', () => {
            if (window.soundSystem) {
                const muted = window.soundSystem.toggleMute();
                this.soundIcon.textContent = muted ? '🔇' : '🔊';
            }
        });

        // Pausar
        this.btnPause.addEventListener('click', () => {
            if (window.game) {
                const isPaused = window.game.togglePause();
                if (isPaused) {
                    this.pauseScreen.classList.remove('hidden');
                } else {
                    this.pauseScreen.classList.add('hidden');
                }
            }
        });
    }

    updateHUD(data) {
        // Velocímetro e Marcha
        this.speedIndicator.textContent = data.speedKmh;
        this.gearIndicator.textContent = data.gear;
        this.rpmBar.style.width = `${Math.min(100, Math.round(data.rpmRatio * 100))}%`;

        // Barra de Nitro
        this.nitroBarFill.style.width = `${Math.round(data.nitroAmount)}%`;
        this.nitroPct.textContent = `${Math.round(data.nitroAmount)}%`;

        // Distância e Pontuação
        this.hudDistance.innerHTML = `${Math.round(data.distance)} <small>m</small>`;
        this.hudScore.textContent = data.score;
        this.coinsCount.textContent = data.coins;

        // Efeito de Linhas de Velocidade / Nitro
        if (data.isNitro || data.speedKmh > 230) {
            this.speedLines.classList.add('active');
        } else {
            this.speedLines.classList.remove('active');
        }
    }

    showStuntToast(title, points) {
        if (this.toastTimeout) clearTimeout(this.toastTimeout);

        this.stuntTitle.textContent = title;
        this.stuntPts.textContent = `+${points} PTS`;
        this.stuntToast.classList.remove('hidden');

        this.toastTimeout = setTimeout(() => {
            this.stuntToast.classList.add('hidden');
        }, 1600);
    }

    triggerCrashFlash() {
        this.crashOverlay.classList.add('active');
        setTimeout(() => {
            this.crashOverlay.classList.remove('active');
        }, 500);
    }

    showGameOver(stats, reason = "Você colidiu no trânsito!") {
        this.gameOverReason.textContent = reason;
        this.statFinalDistance.textContent = `${Math.round(stats.distance)} m`;
        this.statTopSpeed.textContent = `${Math.round(stats.topSpeed)} km/h`;
        this.statCoins.textContent = stats.coins;
        this.statFinalScore.textContent = stats.score;

        this.gameOverScreen.classList.remove('hidden');
    }
}

window.UIManager = UIManager;
