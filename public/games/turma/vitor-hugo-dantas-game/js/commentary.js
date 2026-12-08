/* ==========================================================================
   SUPER COPA DANTAS 2026 - DYNAMIC COMMENTARY TICKER (Português)
   Authentic Brazilian sports broadcasting phrases & reactions
   ========================================================================== */

class MatchCommentary {
  constructor() {
    this.tickerElement = document.getElementById('commentary-text');
    this.history = [];
  }

  say(phrase) {
    if (this.tickerElement) {
      this.tickerElement.innerText = phrase;
      // Pulse animation
      this.tickerElement.style.opacity = '0.3';
      setTimeout(() => {
        if (this.tickerElement) this.tickerElement.style.opacity = '1';
      }, 80);
    }
    this.history.push({ text: phrase, time: Date.now() });
  }

  onKickoff(period = 1) {
    const phrases = [
      period === 1 ? "APITA O ÁRBITRO! Rola a bola para um jogão de futebol!" : "Começa o segundo tempo! Emoção pura até o apito final!",
      "Bola em jogo! Que comece o show de dribles e gols!",
      "Autoriza o juiz! Preparem suas emoções!"
    ];
    this.say(phrases[Math.floor(Math.random() * phrases.length)]);
  }

  onGoal(scorerName, teamName) {
    const golas = [
      `GOLAÇO HISTÓRICO! ${scorerName} estufa a rede com categoria pura!`,
      `GOOOOOL! ${scorerName} soltou uma verdadeira bomba indefensável!`,
      `É GOOOL DO ${teamName.toUpperCase()}! Jogada monumental finalizada por ${scorerName}!`,
      `PINTURA DE GOL! ${scorerName} mandou lá onde a coruja dorme!`,
      `EXPLODE A TORCIDA! ${scorerName} não perdoou na cara do gol!`
    ];
    this.say(golas[Math.floor(Math.random() * golas.length)]);
  }

  onPostHit() {
    const phrases = [
      "NA TRAAAAAVE! Inacreditável, o chute fez a trave estremecer!",
      "BATEU NA TRAVE! Quase um gol de placa para entrar na história!",
      "CARIMBOU O POSTE! A torcida inteira já gritava gol!"
    ];
    this.say(phrases[Math.floor(Math.random() * phrases.length)]);
  }

  onSave(gkName) {
    const phrases = [
      `DEFESAAAÇA ESPETACULAR DE ${gkName.toUpperCase()}! Pegou no reflexo puro!`,
      `MILAGRE! ${gkName} voa no canto e espalma para escanteio!`,
      `PAREDE INTRANSPONÍVEL! Grande defesa do goleirão!`
    ];
    this.say(phrases[Math.floor(Math.random() * phrases.length)]);
  }

  onTackle(playerName) {
    const phrases = [
      `Belo desarme limpo de ${playerName}! Cirúrgico na bola!`,
      `Recuperação de bola impecável na zaga!`,
      `Que corte preciso! Desarmou com classe!`
    ];
    this.say(phrases[Math.floor(Math.random() * phrases.length)]);
  }

  onSuperShot(playerName) {
    const phrases = [
      `🔥 ATENÇÃO! ${playerName.toUpperCase()} PREPARA O SUPER CHUTE DE FOGO! SEGURA O CANHÃO!`,
      `🔥 O CRAQUE ${playerName.toUpperCase()} LIGOU O MODO LENDÁRIO! VAI SOLTAR A BOMBA!`,
      `🔥 SUPER CHUTE ATIVADO! CHUTOU COM PODER MÁXIMO!`
    ];
    this.say(phrases[Math.floor(Math.random() * phrases.length)]);
  }

  onPenaltyMiss() {
    const phrases = [
      "ISSO NUNCA ACONTECEU! Chute para fora, perdeu a chance!",
      "DEFENDEU O GOLEIRO! Leu o canto com maestria!",
      "NA TRAVE E SAIU! Que drama na marca da cal!"
    ];
    this.say(phrases[Math.floor(Math.random() * phrases.length)]);
  }

  onFullTime(homeName, homeScore, awayName, awayScore) {
    if (homeScore > awayScore) {
      this.say(`FIM DE JOGO! Vitória épica e consagradora do ${homeName}!`);
    } else if (awayScore > homeScore) {
      this.say(`FIM DE PAPO! O ${awayName} conquista uma grande vitória!`);
    } else {
      this.say(`APITO FINAL! Um empate eletrizante cheio de raça e disposição!`);
    }
  }
}

window.matchCommentary = new MatchCommentary();
