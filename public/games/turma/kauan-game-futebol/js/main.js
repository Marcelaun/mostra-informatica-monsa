/**
 * Orquestrador da Interface, Eventos de Entrada e Ciclo de Vida do Jogo
 * Gerencia navegação entre telas, controles analógicos touch, teclado e modais.
 */

class AppController {
  constructor() {
    this.gameMode = 'quick'; // 'quick', 'tournament', 'practice'
    this.selectedPlayerTeam = 'brazil';
    this.selectedCpuTeam = 'argentina';
    this.selectedDifficulty = 'normal';
    this.selectedDuration = 180;

    // Componentes
    this.game = null;
    this.tournament = new TournamentManager();

    // Cache de elementos do DOM
    this.screens = {
      menu: document.getElementById('screen-main-menu'),
      teamSelect: document.getElementById('screen-team-select'),
      matchSettings: document.getElementById('screen-match-settings'),
      tournament: document.getElementById('screen-tournament'),
      gameplay: document.getElementById('screen-gameplay')
    };

    this.modals = {
      pause: document.getElementById('modal-pause'),
      halftime: document.getElementById('modal-halftime'),
      matchEnd: document.getElementById('modal-match-end'),
      champion: document.getElementById('modal-champion'),
      controls: document.getElementById('modal-controls')
    };

    this.canvas = document.getElementById('game-canvas');
    this.rafId = null;
    this.isLoopRunning = false;

    this.init();
  }

  init() {
    this.game = new SoccerGame(this.canvas);
    this.setupGameCallbacks();
    this.setupEventListeners();
    this.setupInputListeners();
    this.setupTouchJoystick();
    this.renderTeamCards();

    // Redimensionamento de janela
    window.addEventListener('resize', () => {
      if (this.game) {
        this.game.resizeCanvas();
      }
    });

    // Auto-ativação do áudio no primeiro clique do usuário
    const unlockAudio = () => {
      audioManager.ensureContext();
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };
    window.addEventListener('click', unlockAudio);
    window.addEventListener('keydown', unlockAudio);
    window.addEventListener('touchstart', unlockAudio);
  }

  // Troca suave entre as telas da aplicação
  showScreen(screenKey) {
    Object.values(this.screens).forEach(s => s.classList.remove('active'));
    if (this.screens[screenKey]) {
      this.screens[screenKey].classList.add('active');
    }
  }

  // Abre e fecha modais
  openModal(modalKey) {
    if (this.modals[modalKey]) {
      this.modals[modalKey].classList.add('active');
    }
  }

  closeModal(modalKey) {
    if (this.modals[modalKey]) {
      this.modals[modalKey].classList.remove('active');
    }
  }

  closeAllModals() {
    Object.values(this.modals).forEach(m => m.classList.remove('active'));
  }

  // Callbacks disparados pelo motor do jogo
  setupGameCallbacks() {
    // Atualização de placar em tempo real
    this.game.onScoreUpdate = (scoreLeft, scoreRight, scorerName, scoringTeam) => {
      document.getElementById('hud-score-left').textContent = scoreLeft;
      document.getElementById('hud-score-right').textContent = scoreRight;
    };

    // Atualização do cronômetro da partida
    this.game.onTimeUpdate = (minutes, half) => {
      const minStr = String(minutes).padStart(2, '0');
      document.getElementById('hud-clock').textContent = `${minStr}:00`;
      document.getElementById('hud-half').textContent = `${half}º TEMPO`;

      // Pausa para o intervalo
      if (this.game.state === 'HALFTIME') {
        const scoreL = this.game.scoreLeft;
        const scoreR = this.game.scoreRight;
        const tL = this.game.teamLeft;
        const tR = this.game.teamRight;
        document.getElementById('halftime-score-display').innerHTML = `
          <span>${tL.flag} ${tL.shortName} ${scoreL}</span>
          <span style="color: var(--text-dim); margin: 0 10px;">x</span>
          <span>${scoreR} ${tR.shortName} ${tR.flag}</span>
        `;
        this.openModal('halftime');
      }
    };

    // Fim dos 90 minutos
    this.game.onMatchEnd = (data) => {
      this.handleMatchEnded(data);
    };
  }

  handleMatchEnded(data) {
    const isPlayerWin = data.scoreLeft > data.scoreRight;
    const isDraw = data.scoreLeft === data.scoreRight;

    const titleEl = document.getElementById('end-match-title');
    const badgeEl = document.getElementById('end-match-status-badge');
    const continueBtn = document.getElementById('btn-end-match-continue');

    if (isPlayerWin) {
      titleEl.textContent = 'VITÓRIA HISTÓRICA!';
      titleEl.style.color = 'var(--primary)';
      badgeEl.textContent = 'TRIUNFO NO APITO FINAL';
    } else if (isDraw) {
      titleEl.textContent = 'EMPATE ELETRIZANTE!';
      titleEl.style.color = 'var(--gold)';
      badgeEl.textContent = 'FIM DE JOGO EQUILIBRADO';
    } else {
      titleEl.textContent = 'DERROTA NO GRAMADO';
      titleEl.style.color = 'var(--danger)';
      badgeEl.textContent = 'NÃO FOI DESSA VEZ';
    }

    // Exibe placar
    const scoreBoardEl = document.getElementById('end-match-scoreboard');
    scoreBoardEl.innerHTML = `
      <div>${data.teamLeft.flag} ${data.teamLeft.name} <strong>${data.scoreLeft}</strong></div>
      <div style="color: var(--text-dim); font-size: 20px;">VS</div>
      <div><strong>${data.scoreRight}</strong> ${data.teamRight.name} ${data.teamRight.flag}</div>
    `;

    // Preenche tabela comparativa de estatísticas
    const stats = data.stats;
    const statsTableEl = document.getElementById('end-match-stats-table');
    statsTableEl.innerHTML = `
      ${this.renderStatRow('Posse de Bola', `${stats.possessionLeft}%`, `${stats.possessionRight}%`, stats.possessionLeft, stats.possessionRight)}
      ${this.renderStatRow('Finalizações', stats.shotsLeft, stats.shotsRight, stats.shotsLeft, stats.shotsRight)}
      ${this.renderStatRow('Chutes no Alvo', stats.shotsOnTargetLeft, stats.shotsOnTargetRight, stats.shotsOnTargetLeft, stats.shotsOnTargetRight)}
      ${this.renderStatRow('Passes Tentados', stats.passesLeft, stats.passesRight, stats.passesLeft, stats.passesRight)}
      ${this.renderStatRow('Desarmes / Botes', stats.tacklesLeft, stats.tacklesRight, stats.tacklesLeft, stats.tacklesRight)}
    `;

    // Se estiver no Modo Torneio da Copa
    if (this.gameMode === 'tournament') {
      const tourneyResult = this.tournament.recordMatchResult(data.scoreLeft, data.scoreRight);

      if (tourneyResult.champion) {
        continueBtn.textContent = 'Ver Troféu de Campeão! 🏆';
        continueBtn.onclick = () => {
          this.closeAllModals();
          this.openModal('champion');
        };
      } else if (tourneyResult.advanced) {
        continueBtn.textContent = 'Avançar no Chaveamento ➡';
        continueBtn.onclick = () => {
          this.closeAllModals();
          this.updateTournamentScreen();
          this.showScreen('tournament');
        };
      } else {
        continueBtn.textContent = 'Eliminado da Copa ✖';
        continueBtn.onclick = () => {
          this.closeAllModals();
          this.showScreen('menu');
        };
      }
    } else {
      continueBtn.textContent = 'Jogar Novamente 🔄';
      continueBtn.onclick = () => {
        this.closeAllModals();
        this.startMatch(this.selectedPlayerTeam, this.selectedCpuTeam);
      };
    }

    this.openModal('matchEnd');
  }

  renderStatRow(label, valL, valR, numL, numR) {
    const total = (numL + numR) || 1;
    const pctL = Math.max(8, Math.min(92, (numL / total) * 100));
    const pctR = 100 - pctL;

    return `
      <div class="stat-item-row">
        <div class="stat-val-left">${valL}</div>
        <div class="stat-bar-container">
          <div class="stat-title">${label}</div>
          <div class="dual-bar">
            <div class="dual-bar-left" style="width: ${pctL}%;"></div>
            <div class="dual-bar-right" style="width: ${pctR}%;"></div>
          </div>
        </div>
        <div class="stat-val-right">${valR}</div>
      </div>
    `;
  }

  // Configuração dos Botões e Eventos de UI
  setupEventListeners() {
    // Header
    document.getElementById('btn-sound-toggle').addEventListener('click', () => {
      const isMuted = audioManager.toggleMute();
      document.getElementById('sound-icon').textContent = isMuted ? '🔇' : '🔊';
    });

    document.getElementById('btn-fullscreen').addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });

    // Menu Principal
    document.getElementById('btn-mode-quick').addEventListener('click', () => {
      audioManager.playClick();
      this.gameMode = 'quick';
      document.getElementById('team-select-title').textContent = 'ESCOLHA SUA SELEÇÃO';
      document.getElementById('team-select-badge').textContent = 'Selecione seu Time';
      this.showScreen('teamSelect');
    });

    document.getElementById('btn-mode-tournament').addEventListener('click', () => {
      audioManager.playClick();
      this.gameMode = 'tournament';
      document.getElementById('team-select-title').textContent = 'COPA DO MUNDO: ESCOLHA SUA SELEÇÃO';
      document.getElementById('team-select-badge').textContent = 'Rumo ao Título Mundial';
      this.showScreen('teamSelect');
    });

    document.getElementById('btn-mode-practice').addEventListener('click', () => {
      audioManager.playClick();
      this.gameMode = 'practice';
      // Inicia treino imediatamente com Brasil vs Argentina
      this.startMatch(this.selectedPlayerTeam, 'argentina', { difficulty: 'easy', durationSeconds: 600 });
    });

    document.getElementById('btn-open-controls').addEventListener('click', () => {
      audioManager.playClick();
      this.openModal('controls');
    });

    document.getElementById('btn-close-controls').addEventListener('click', () => {
      audioManager.playClick();
      this.closeModal('controls');
    });

    document.getElementById('btn-dismiss-controls').addEventListener('click', () => {
      audioManager.playClick();
      this.closeModal('controls');
    });

    // Seleção de Times
    document.getElementById('btn-back-to-menu').addEventListener('click', () => {
      audioManager.playClick();
      this.showScreen('menu');
    });

    document.getElementById('btn-confirm-team').addEventListener('click', () => {
      audioManager.playClick();
      if (this.gameMode === 'tournament') {
        this.tournament.start(this.selectedPlayerTeam);
        this.updateTournamentScreen();
        this.showScreen('tournament');
      } else {
        // Modo Partida Rápida: sorteia rival ou vai para configurações
        const availableRivals = Object.keys(TEAMS_DATA).filter(id => id !== this.selectedPlayerTeam);
        this.selectedCpuTeam = availableRivals[Math.floor(Math.random() * availableRivals.length)];
        this.updateMatchSettingsScreen();
        this.showScreen('matchSettings');
      }
    });

    // Configurações da Partida
    document.getElementById('btn-back-to-teams').addEventListener('click', () => {
      audioManager.playClick();
      this.showScreen('teamSelect');
    });

    // Pílulas de Dificuldade
    document.querySelectorAll('#difficulty-options .pill-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        audioManager.playClick();
        document.querySelectorAll('#difficulty-options .pill-btn').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        this.selectedDifficulty = e.currentTarget.dataset.diff;
      });
    });

    // Pílulas de Duração
    document.querySelectorAll('#duration-options .pill-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        audioManager.playClick();
        document.querySelectorAll('#duration-options .pill-btn').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        this.selectedDuration = parseInt(e.currentTarget.dataset.duration, 10);
      });
    });

    document.getElementById('btn-start-quick-match').addEventListener('click', () => {
      audioManager.playClick();
      this.startMatch(this.selectedPlayerTeam, this.selectedCpuTeam, {
        difficulty: this.selectedDifficulty,
        durationSeconds: this.selectedDuration
      });
    });

    // Torneio
    document.getElementById('btn-tournament-exit').addEventListener('click', () => {
      audioManager.playClick();
      this.showScreen('menu');
    });

    document.getElementById('btn-play-tournament-match').addEventListener('click', () => {
      audioManager.playClick();
      const currentMatch = this.tournament.getPlayerCurrentMatch();
      if (currentMatch) {
        const oppTeamId = currentMatch.teamA === this.selectedPlayerTeam ? currentMatch.teamB : currentMatch.teamA;
        this.startMatch(this.selectedPlayerTeam, oppTeamId, {
          difficulty: this.tournament.currentRound === 'final' ? 'hard' : 'normal',
          durationSeconds: 180
        });
      }
    });

    // Modais de Jogo
    document.getElementById('btn-pause-game').addEventListener('click', () => {
      this.pauseGame();
    });

    document.getElementById('btn-resume-game').addEventListener('click', () => {
      this.resumeGame();
    });

    document.getElementById('btn-restart-game').addEventListener('click', () => {
      audioManager.playClick();
      this.closeModal('pause');
      this.startMatch(this.game.teamLeft.id, this.game.teamRight.id, {
        difficulty: this.selectedDifficulty,
        durationSeconds: this.selectedDuration
      });
    });

    document.getElementById('btn-pause-controls').addEventListener('click', () => {
      this.openModal('controls');
    });

    document.getElementById('btn-quit-to-menu').addEventListener('click', () => {
      audioManager.playClick();
      this.stopGameLoop();
      this.closeAllModals();
      this.showScreen('menu');
    });

    // Intervalo
    document.getElementById('btn-start-2nd-half').addEventListener('click', () => {
      audioManager.playClick();
      this.closeModal('halftime');
      this.game.startSecondHalf();
    });

    // Fim de Partida
    document.getElementById('btn-end-match-menu').addEventListener('click', () => {
      audioManager.playClick();
      this.closeAllModals();
      this.showScreen('menu');
    });

    // Campeão do Mundo
    document.getElementById('btn-champion-menu').addEventListener('click', () => {
      audioManager.playClick();
      this.closeAllModals();
      this.showScreen('menu');
    });
  }

  // Renderiza os Cards de Seleção de Times
  renderTeamCards() {
    const gridEl = document.getElementById('teams-grid');
    gridEl.innerHTML = '';

    Object.values(TEAMS_DATA).forEach(t => {
      const card = document.createElement('div');
      card.className = `team-card ${t.id === this.selectedPlayerTeam ? 'selected' : ''}`;
      card.dataset.id = t.id;

      card.innerHTML = `
        <div class="team-card-header">
          <span class="team-flag">${t.flag}</span>
          <div class="team-info">
            <span class="team-name">${t.name}</span>
            <span class="team-style">${t.style}</span>
          </div>
          <div class="team-overall-badge">${t.stats.overall}</div>
        </div>

        <div class="team-stats-mini">
          <div class="stat-row">
            <span>Velocidade</span>
            <div class="stat-bar-bg"><div class="stat-bar-fill" style="width: ${t.stats.speed}%;"></div></div>
            <span>${t.stats.speed}</span>
          </div>
          <div class="stat-row">
            <span>Finalização</span>
            <div class="stat-bar-bg"><div class="stat-bar-fill" style="width: ${t.stats.shooting}%;"></div></div>
            <span>${t.stats.shooting}</span>
          </div>
          <div class="stat-row">
            <span>Passes</span>
            <div class="stat-bar-bg"><div class="stat-bar-fill" style="width: ${t.stats.passing}%;"></div></div>
            <span>${t.stats.passing}</span>
          </div>
        </div>

        <div class="team-star-player">
          <span>⭐ Craque: ${t.starPlayer}</span>
        </div>
      `;

      card.addEventListener('click', () => {
        audioManager.playClick();
        document.querySelectorAll('.team-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        this.selectedPlayerTeam = t.id;
        document.getElementById('btn-confirm-team').removeAttribute('disabled');
      });

      gridEl.appendChild(card);
    });

    document.getElementById('btn-confirm-team').removeAttribute('disabled');
  }

  updateMatchSettingsScreen() {
    const playerT = TEAMS_DATA[this.selectedPlayerTeam];
    const cpuT = TEAMS_DATA[this.selectedCpuTeam];

    document.getElementById('vs-player-team').innerHTML = `
      <span class="versus-flag">${playerT.flag}</span>
      <span class="versus-name">${playerT.name}</span>
      <span class="versus-star">⭐ ${playerT.starPlayer}</span>
    `;

    document.getElementById('vs-cpu-team').innerHTML = `
      <span class="versus-flag">${cpuT.flag}</span>
      <span class="versus-name">${cpuT.name}</span>
      <span class="versus-star">⭐ ${cpuT.starPlayer}</span>
    `;
  }

  // Atualiza a visualização do chaveamento do torneio
  updateTournamentScreen() {
    const roundBadge = document.getElementById('tournament-round-badge');
    if (this.tournament.currentRound === 'quarters') roundBadge.textContent = 'Quartas de Final';
    if (this.tournament.currentRound === 'semis') roundBadge.textContent = 'Semifinais';
    if (this.tournament.currentRound === 'final') roundBadge.textContent = 'Grande Final 🏆';

    // Quartas
    const qMatchesEl = document.getElementById('bracket-matches-quarters');
    qMatchesEl.innerHTML = this.tournament.rounds.quarters.map(m => this.renderBracketMatchBox(m)).join('');

    // Semis
    const sMatchesEl = document.getElementById('bracket-matches-semis');
    sMatchesEl.innerHTML = this.tournament.rounds.semis.map(m => this.renderBracketMatchBox(m)).join('');

    // Final
    const fMatchesEl = document.getElementById('bracket-matches-final');
    fMatchesEl.innerHTML = this.renderBracketMatchBox(this.tournament.rounds.final);
  }

  renderBracketMatchBox(match) {
    if (!match || !match.teamA || !match.teamB) {
      return `
        <div class="match-box">
          <div class="match-team-row" style="opacity: 0.5;"><span>A definir...</span></div>
          <div class="match-team-row" style="opacity: 0.5;"><span>A definir...</span></div>
        </div>
      `;
    }

    const tA = TEAMS_DATA[match.teamA];
    const tB = TEAMS_DATA[match.teamB];
    const isCompleted = match.winner !== null;
    const isPlayerMatch = match.isPlayerMatch;

    return `
      <div class="match-box ${isPlayerMatch && !isCompleted ? 'active-match' : ''}">
        <div class="match-team-row ${match.winner === match.teamA ? 'winner' : ''}">
          <span>${tA.flag} ${tA.shortName}</span>
          <span class="match-score">${match.scoreA !== null ? match.scoreA : '-'}</span>
        </div>
        <div class="match-team-row ${match.winner === match.teamB ? 'winner' : ''}">
          <span>${tB.flag} ${tB.shortName}</span>
          <span class="match-score">${match.scoreB !== null ? match.scoreB : '-'}</span>
        </div>
      </div>
    `;
  }

  // Inicia uma partida no gramado
  startMatch(teamLeftId, teamRightId, options = {}) {
    const teamLeft = TEAMS_DATA[teamLeftId];
    const teamRight = TEAMS_DATA[teamRightId];

    document.getElementById('hud-flag-left').textContent = teamLeft.flag;
    document.getElementById('hud-name-left').textContent = teamLeft.shortName;
    document.getElementById('hud-score-left').textContent = '0';

    document.getElementById('hud-flag-right').textContent = teamRight.flag;
    document.getElementById('hud-name-right').textContent = teamRight.shortName;
    document.getElementById('hud-score-right').textContent = '0';

    document.getElementById('hud-clock').textContent = '00:00';
    document.getElementById('hud-half').textContent = '1º TEMPO';

    this.showScreen('gameplay');
    this.closeAllModals();

    this.game.setupMatch(teamLeft, teamRight, options);
    this.startGameLoop();
  }

  pauseGame() {
    if (this.game && this.game.state === 'PLAYING') {
      this.game.state = 'PAUSED';
      this.openModal('pause');
    }
  }

  resumeGame() {
    if (this.game && this.game.state === 'PAUSED') {
      this.game.state = 'PLAYING';
      this.closeModal('pause');
    }
  }

  // Loop de Animação a 60 FPS com delta time
  startGameLoop() {
    this.isLoopRunning = true;
    let lastTime = performance.now();

    const loop = (currentTime) => {
      if (!this.isLoopRunning) return;

      const dt = Math.min(2.0, (currentTime - lastTime) / 16.666);
      lastTime = currentTime;

      this.game.update(dt);
      this.game.render();

      this.rafId = requestAnimationFrame(loop);
    };

    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame(loop);
  }

  stopGameLoop() {
    this.isLoopRunning = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  // Eventos de Teclado
  setupInputListeners() {
    window.addEventListener('keydown', (e) => {
      // Teclas reservadas para gameplay que não devem rolar a página
      const preventKeys = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
      if (preventKeys.includes(e.code) && this.screens.gameplay.classList.contains('active')) {
        e.preventDefault();
      }

      this.game.keys[e.code] = true;

      // Atalho de pausa
      if ((e.code === 'KeyP' || e.code === 'Escape') && this.screens.gameplay.classList.contains('active')) {
        if (this.game.state === 'PLAYING') {
          this.pauseGame();
        } else if (this.game.state === 'PAUSED') {
          this.resumeGame();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.game.keys[e.code] = false;
    });
  }

  // Controles Analógicos Touch no Celular/Tablet
  setupTouchJoystick() {
    const zone = document.getElementById('virtual-joystick-zone');
    const thumb = document.getElementById('joystick-thumb');
    let touchId = null;
    let startX = 0;
    let startY = 0;
    const maxRadius = 45;

    zone.addEventListener('touchstart', (e) => {
      if (touchId !== null) return;
      const touch = e.changedTouches[0];
      touchId = touch.identifier;
      const rect = zone.getBoundingClientRect();
      startX = rect.left + rect.width / 2;
      startY = rect.top + rect.height / 2;
      this.handleJoystickMove(touch.clientX, touch.clientY, startX, startY, maxRadius, thumb);
    }, { passive: false });

    window.addEventListener('touchmove', (e) => {
      if (touchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        if (touch.identifier === touchId) {
          this.handleJoystickMove(touch.clientX, touch.clientY, startX, startY, maxRadius, thumb);
          break;
        }
      }
    }, { passive: false });

    const endJoystick = (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === touchId) {
          touchId = null;
          thumb.style.transform = 'translate(0px, 0px)';
          this.game.touchInput.moveX = 0;
          this.game.touchInput.moveY = 0;
          break;
        }
      }
    };

    window.addEventListener('touchend', endJoystick);
    window.addEventListener('touchcancel', endJoystick);

    // Botões de Ação Touch
    this.bindTouchButton('btn-touch-shoot', 'shoot');
    this.bindTouchButton('btn-touch-pass', 'pass');
    this.bindTouchButton('btn-touch-lob', 'lob');
    this.bindTouchButton('btn-touch-sprint', 'sprint');
  }

  handleJoystickMove(clientX, clientY, startX, startY, maxRadius, thumb) {
    let dx = clientX - startX;
    let dy = clientY - startY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }

    thumb.style.transform = `translate(${dx}px, ${dy}px)`;
    this.game.touchInput.moveX = dx / maxRadius;
    this.game.touchInput.moveY = dy / maxRadius;
  }

  bindTouchButton(elementId, actionKey) {
    const btn = document.getElementById(elementId);
    if (!btn) return;

    btn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.game.touchInput[actionKey] = true;
      btn.classList.add('active');
    }, { passive: false });

    const release = (e) => {
      e.preventDefault();
      this.game.touchInput[actionKey] = false;
      btn.classList.remove('active');
    };

    btn.addEventListener('touchend', release);
    btn.addEventListener('touchcancel', release);
  }
}

// Inicializa a aplicação quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
  window.app = new AppController();
});
