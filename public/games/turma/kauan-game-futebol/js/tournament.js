/**
 * Gerenciador do Torneio - Copa do Mundo das Estrelas
 * Chaveamento mata-mata completo de 8 seleções:
 * Quartas de final -> Semifinais -> Grande Final & Cerimônia do Troféu de Ouro!
 */

class TournamentManager {
  constructor() {
    this.playerTeam = null;
    this.rounds = {
      quarters: [],
      semis: [],
      final: null
    };
    this.currentRound = 'quarters'; // 'quarters', 'semis', 'final', 'completed'
    this.currentMatchIndex = 0;
    this.winner = null;
  }

  start(playerTeamId) {
    this.playerTeam = playerTeamId;
    this.winner = null;
    this.currentRound = 'quarters';

    // Lista de todas as 8 seleções
    const allTeams = Object.keys(TEAMS_DATA);
    
    // Embaralha os outros times mantendo o player em posição chave
    const otherTeams = allTeams.filter(id => id !== playerTeamId);
    for (let i = otherTeams.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [otherTeams[i], otherTeams[j]] = [otherTeams[j], otherTeams[i]];
    }

    // Configuração das Quartas de Final
    // Jogo 1: Jogador vs 1º adversário sorteado
    // Jogos 2, 3, 4: Demais confrontos
    this.rounds.quarters = [
      { id: 'q1', teamA: playerTeamId, teamB: otherTeams[0], scoreA: null, scoreB: null, winner: null, isPlayerMatch: true },
      { id: 'q2', teamA: otherTeams[1], teamB: otherTeams[2], scoreA: null, scoreB: null, winner: null, isPlayerMatch: false },
      { id: 'q3', teamA: otherTeams[3], teamB: otherTeams[4], scoreA: null, scoreB: null, winner: null, isPlayerMatch: false },
      { id: 'q4', teamA: otherTeams[5], teamB: otherTeams[6], scoreA: null, scoreB: null, winner: null, isPlayerMatch: false }
    ];

    this.rounds.semis = [
      { id: 's1', teamA: null, teamB: null, scoreA: null, scoreB: null, winner: null, isPlayerMatch: false },
      { id: 's2', teamA: null, teamB: null, scoreA: null, scoreB: null, winner: null, isPlayerMatch: false }
    ];

    this.rounds.final = { id: 'f1', teamA: null, teamB: null, scoreA: null, scoreB: null, winner: null, isPlayerMatch: false };
  }

  // Simula uma partida entre dois times de IA baseando-se nos atributos de força
  simulateMatch(teamAId, teamBId) {
    const tA = TEAMS_DATA[teamAId];
    const tB = TEAMS_DATA[teamBId];

    const ovrA = tA ? tA.stats.overall : 88;
    const ovrB = tB ? tB.stats.overall : 88;

    const diff = (ovrA - ovrB) / 10;
    let scoreA = Math.max(0, Math.floor(Math.random() * 3 + (diff > 0 ? 1 : 0)));
    let scoreB = Math.max(0, Math.floor(Math.random() * 3 + (diff < 0 ? 1 : 0)));

    // Em mata-mata não há empate
    if (scoreA === scoreB) {
      if (Math.random() + diff * 0.1 >= 0.5) {
        scoreA += 1;
      } else {
        scoreB += 1;
      }
    }

    const winner = scoreA > scoreB ? teamAId : teamBId;
    return { scoreA, scoreB, winner };
  }

  // Retorna a próxima partida do jogador
  getPlayerCurrentMatch() {
    if (this.currentRound === 'quarters') {
      return this.rounds.quarters.find(m => m.isPlayerMatch);
    } else if (this.currentRound === 'semis') {
      return this.rounds.semis.find(m => m.isPlayerMatch);
    } else if (this.currentRound === 'final') {
      return this.rounds.final.isPlayerMatch ? this.rounds.final : null;
    }
    return null;
  }

  // Registra o resultado da partida do jogador e simula as demais partidas da rodada
  recordMatchResult(scorePlayer, scoreOpponent) {
    if (this.currentRound === 'quarters') {
      const pMatch = this.rounds.quarters[0];
      pMatch.scoreA = scorePlayer;
      pMatch.scoreB = scoreOpponent;
      pMatch.winner = scorePlayer > scoreOpponent ? pMatch.teamA : pMatch.teamB;

      // Se o jogador perdeu, foi eliminado
      if (pMatch.winner !== this.playerTeam) {
        this.winner = pMatch.winner;
        return { advanced: false, eliminated: true };
      }

      // Simula os outros confrontos das quartas
      for (let i = 1; i < 4; i++) {
        const m = this.rounds.quarters[i];
        const res = this.simulateMatch(m.teamA, m.teamB);
        m.scoreA = res.scoreA;
        m.scoreB = res.scoreB;
        m.winner = res.winner;
      }

      // Preenche as Semifinais
      this.rounds.semis[0].teamA = this.rounds.quarters[0].winner; // Jogador
      this.rounds.semis[0].teamB = this.rounds.quarters[1].winner;
      this.rounds.semis[0].isPlayerMatch = true;

      this.rounds.semis[1].teamA = this.rounds.quarters[2].winner;
      this.rounds.semis[1].teamB = this.rounds.quarters[3].winner;
      this.rounds.semis[1].isPlayerMatch = false;

      this.currentRound = 'semis';
      return { advanced: true, nextRound: 'semis' };

    } else if (this.currentRound === 'semis') {
      const pMatch = this.rounds.semis[0];
      pMatch.scoreA = scorePlayer;
      pMatch.scoreB = scoreOpponent;
      pMatch.winner = scorePlayer > scoreOpponent ? pMatch.teamA : pMatch.teamB;

      if (pMatch.winner !== this.playerTeam) {
        this.winner = pMatch.winner;
        return { advanced: false, eliminated: true };
      }

      // Simula a outra semifinal
      const otherSemi = this.rounds.semis[1];
      const res = this.simulateMatch(otherSemi.teamA, otherSemi.teamB);
      otherSemi.scoreA = res.scoreA;
      otherSemi.scoreB = res.scoreB;
      otherSemi.winner = res.winner;

      // Monta a Grande Final
      this.rounds.final.teamA = this.rounds.semis[0].winner; // Jogador
      this.rounds.final.teamB = this.rounds.semis[1].winner;
      this.rounds.final.isPlayerMatch = true;

      this.currentRound = 'final';
      return { advanced: true, nextRound: 'final' };

    } else if (this.currentRound === 'final') {
      const fMatch = this.rounds.final;
      fMatch.scoreA = scorePlayer;
      fMatch.scoreB = scoreOpponent;
      fMatch.winner = scorePlayer > scoreOpponent ? fMatch.teamA : fMatch.teamB;

      if (fMatch.winner === this.playerTeam) {
        this.winner = this.playerTeam;
        this.currentRound = 'completed';
        return { champion: true, winnerTeam: this.playerTeam };
      } else {
        this.winner = fMatch.winner;
        this.currentRound = 'completed';
        return { champion: false, eliminated: true, runnerUp: true };
      }
    }
  }
}
