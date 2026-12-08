/**
 * Copa das Estrelas - Seleções Clássicas
 * Cores fiéis, formações e atributos balanceados
 */

const TEAMS_DATA = {
  brazil: {
    id: 'brazil',
    name: 'Brasil',
    shortName: 'BRA',
    flag: '🇧🇷',
    primaryColor: '#FDD835', // Amarelo canarinho
    secondaryColor: '#1E88E5', // Azul royal
    numberColor: '#004D40',
    shortsColor: '#1565C0',
    socksColor: '#FFFFFF',
    gkColor: '#2E7D32',
    crestGradient: 'linear-gradient(135deg, #009c3b 0%, #ffdf00 50%, #002776 100%)',
    stats: {
      speed: 94,
      shooting: 92,
      passing: 90,
      defense: 82,
      overall: 93
    },
    starPlayer: 'Vinicius Jr',
    style: 'Joga Bonito (Drible & Velocidade)',
    roster: [
      { id: 'gk', name: 'Alisson', number: 1, pos: 'GK', xRatio: 0.08, yRatio: 0.5 },
      { id: 'def1', name: 'Marquinhos', number: 4, pos: 'DEF', xRatio: 0.25, yRatio: 0.3 },
      { id: 'def2', name: 'Militão', number: 3, pos: 'DEF', xRatio: 0.25, yRatio: 0.7 },
      { id: 'mid', name: 'Casemiro', number: 5, pos: 'MID', xRatio: 0.50, yRatio: 0.5 },
      { id: 'att', name: 'Vini Jr', number: 7, pos: 'FWD', xRatio: 0.75, yRatio: 0.5 }
    ]
  },

  argentina: {
    id: 'argentina',
    name: 'Argentina',
    shortName: 'ARG',
    flag: '🇦🇷',
    primaryColor: '#75AADB', // Azul celeste
    secondaryColor: '#FFFFFF',
    numberColor: '#1A237E',
    shortsColor: '#1A1A1A',
    socksColor: '#FFFFFF',
    gkColor: '#D84315',
    crestGradient: 'linear-gradient(135deg, #75AADB 0%, #FFFFFF 50%, #75AADB 100%)',
    stats: {
      speed: 88,
      shooting: 95,
      passing: 94,
      defense: 85,
      overall: 92
    },
    starPlayer: 'Lionel Messi',
    style: 'Tiki-Taka & Chute Colocado',
    roster: [
      { id: 'gk', name: 'D. Martínez', number: 23, pos: 'GK', xRatio: 0.08, yRatio: 0.5 },
      { id: 'def1', name: 'Romero', number: 13, pos: 'DEF', xRatio: 0.25, yRatio: 0.3 },
      { id: 'def2', name: 'Otamendi', number: 19, pos: 'DEF', xRatio: 0.25, yRatio: 0.7 },
      { id: 'mid', name: 'De Paul', number: 7, pos: 'MID', xRatio: 0.50, yRatio: 0.5 },
      { id: 'att', name: 'Messi', number: 10, pos: 'FWD', xRatio: 0.75, yRatio: 0.5 }
    ]
  },

  france: {
    id: 'france',
    name: 'França',
    shortName: 'FRA',
    flag: '🇫🇷',
    primaryColor: '#0C2340', // Azul marinho nobre
    secondaryColor: '#E0232E', // Detalhes vermelhos
    numberColor: '#FFFFFF',
    shortsColor: '#FFFFFF',
    socksColor: '#E0232E',
    gkColor: '#455A64',
    crestGradient: 'linear-gradient(135deg, #002395 0%, #FFFFFF 50%, #ED2939 100%)',
    stats: {
      speed: 97,
      shooting: 90,
      passing: 87,
      defense: 89,
      overall: 93
    },
    starPlayer: 'Kylian Mbappé',
    style: 'Arrancada & Contragolpe Letal',
    roster: [
      { id: 'gk', name: 'Maignan', number: 16, pos: 'GK', xRatio: 0.08, yRatio: 0.5 },
      { id: 'def1', name: 'Upamecano', number: 4, pos: 'DEF', xRatio: 0.25, yRatio: 0.3 },
      { id: 'def2', name: 'Konaté', number: 24, pos: 'DEF', xRatio: 0.25, yRatio: 0.7 },
      { id: 'mid', name: 'Camavinga', number: 6, pos: 'MID', xRatio: 0.50, yRatio: 0.5 },
      { id: 'att', name: 'Mbappé', number: 10, pos: 'FWD', xRatio: 0.75, yRatio: 0.5 }
    ]
  },

  germany: {
    id: 'germany',
    name: 'Alemanha',
    shortName: 'GER',
    flag: '🇩🇪',
    primaryColor: '#F5F5F5', // Branco puro
    secondaryColor: '#111111', // Preto
    numberColor: '#111111',
    shortsColor: '#111111',
    socksColor: '#F5F5F5',
    gkColor: '#00838F',
    crestGradient: 'linear-gradient(135deg, #000000 0%, #DD0000 50%, #FFCE00 100%)',
    stats: {
      speed: 86,
      shooting: 92,
      passing: 91,
      defense: 91,
      overall: 90
    },
    starPlayer: 'Florian Wirtz',
    style: 'Pressão Alta & Potência',
    roster: [
      { id: 'gk', name: 'Neuer', number: 1, pos: 'GK', xRatio: 0.08, yRatio: 0.5 },
      { id: 'def1', name: 'Rüdiger', number: 2, pos: 'DEF', xRatio: 0.25, yRatio: 0.3 },
      { id: 'def2', name: 'Tah', number: 4, pos: 'DEF', xRatio: 0.25, yRatio: 0.7 },
      { id: 'mid', name: 'Kroos', number: 8, pos: 'MID', xRatio: 0.50, yRatio: 0.5 },
      { id: 'att', name: 'Wirtz', number: 10, pos: 'FWD', xRatio: 0.75, yRatio: 0.5 }
    ]
  },

  spain: {
    id: 'spain',
    name: 'Espanha',
    shortName: 'ESP',
    flag: '🇪🇸',
    primaryColor: '#C60B1E', // Vermelho La Roja
    secondaryColor: '#FFC400', // Dourado espanhol
    numberColor: '#FFC400',
    shortsColor: '#1A237E',
    socksColor: '#C60B1E',
    gkColor: '#43A047',
    crestGradient: 'linear-gradient(135deg, #AA151B 0%, #F1BF00 50%, #AA151B 100%)',
    stats: {
      speed: 89,
      shooting: 86,
      passing: 96,
      defense: 86,
      overall: 91
    },
    starPlayer: 'Lamine Yamal',
    style: 'Posse de Bola & Controle Máximo',
    roster: [
      { id: 'gk', name: 'Unai Simón', number: 23, pos: 'GK', xRatio: 0.08, yRatio: 0.5 },
      { id: 'def1', name: 'Laporte', number: 14, pos: 'DEF', xRatio: 0.25, yRatio: 0.3 },
      { id: 'def2', name: 'Carvajal', number: 2, pos: 'DEF', xRatio: 0.25, yRatio: 0.7 },
      { id: 'mid', name: 'Rodri', number: 16, pos: 'MID', xRatio: 0.50, yRatio: 0.5 },
      { id: 'att', name: 'Yamal', number: 19, pos: 'FWD', xRatio: 0.75, yRatio: 0.5 }
    ]
  },

  england: {
    id: 'england',
    name: 'Inglaterra',
    shortName: 'ENG',
    flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    primaryColor: '#FFFFFF',
    secondaryColor: '#002B49', // Navy
    numberColor: '#002B49',
    shortsColor: '#002B49',
    socksColor: '#FFFFFF',
    gkColor: '#FF6F00',
    crestGradient: 'linear-gradient(135deg, #FFFFFF 0%, #CE1124 50%, #FFFFFF 100%)',
    stats: {
      speed: 90,
      shooting: 92,
      passing: 88,
      defense: 88,
      overall: 91
    },
    starPlayer: 'Jude Bellingham',
    style: 'Força Física & Chutes Fortes',
    roster: [
      { id: 'gk', name: 'Pickford', number: 1, pos: 'GK', xRatio: 0.08, yRatio: 0.5 },
      { id: 'def1', name: 'Stones', number: 5, pos: 'DEF', xRatio: 0.25, yRatio: 0.3 },
      { id: 'def2', name: 'Walker', number: 2, pos: 'DEF', xRatio: 0.25, yRatio: 0.7 },
      { id: 'mid', name: 'Bellingham', number: 10, pos: 'MID', xRatio: 0.50, yRatio: 0.5 },
      { id: 'att', name: 'Harry Kane', number: 9, pos: 'FWD', xRatio: 0.75, yRatio: 0.5 }
    ]
  },

  portugal: {
    id: 'portugal',
    name: 'Portugal',
    shortName: 'POR',
    flag: '🇵🇹',
    primaryColor: '#B71C1C', // Vermelho bordô
    secondaryColor: '#004D40', // Verde bandeira
    numberColor: '#FFD54F',
    shortsColor: '#004D40',
    socksColor: '#B71C1C',
    gkColor: '#37474F',
    crestGradient: 'linear-gradient(135deg, #006600 0%, #FF0000 60%, #FFD700 100%)',
    stats: {
      speed: 91,
      shooting: 94,
      passing: 88,
      defense: 83,
      overall: 90
    },
    starPlayer: 'Cristiano Ronaldo',
    style: 'Finalização Letal & Cabeceios',
    roster: [
      { id: 'gk', name: 'Diogo Costa', number: 22, pos: 'GK', xRatio: 0.08, yRatio: 0.5 },
      { id: 'def1', name: 'Rúben Dias', number: 4, pos: 'DEF', xRatio: 0.25, yRatio: 0.3 },
      { id: 'def2', name: 'Pepe', number: 3, pos: 'DEF', xRatio: 0.25, yRatio: 0.7 },
      { id: 'mid', name: 'Bruno F.', number: 8, pos: 'MID', xRatio: 0.50, yRatio: 0.5 },
      { id: 'att', name: 'C. Ronaldo', number: 7, pos: 'FWD', xRatio: 0.75, yRatio: 0.5 }
    ]
  },

  netherlands: {
    id: 'netherlands',
    name: 'Holanda',
    shortName: 'NED',
    flag: '🇳🇱',
    primaryColor: '#FF6D00', // Laranja mecânica
    secondaryColor: '#1A237E', // Azul
    numberColor: '#FFFFFF',
    shortsColor: '#FF6D00',
    socksColor: '#FF6D00',
    gkColor: '#263238',
    crestGradient: 'linear-gradient(135deg, #FF6D00 0%, #FFFFFF 50%, #21468B 100%)',
    stats: {
      speed: 88,
      shooting: 87,
      passing: 90,
      defense: 91,
      overall: 90
    },
    starPlayer: 'Virgil van Dijk',
    style: 'Futebol Total & Zaga Imperial',
    roster: [
      { id: 'gk', name: 'Verbruggen', number: 1, pos: 'GK', xRatio: 0.08, yRatio: 0.5 },
      { id: 'def1', name: 'Van Dijk', number: 4, pos: 'DEF', xRatio: 0.25, yRatio: 0.3 },
      { id: 'def2', name: 'Aké', number: 5, pos: 'DEF', xRatio: 0.25, yRatio: 0.7 },
      { id: 'mid', name: 'Reijnders', number: 14, pos: 'MID', xRatio: 0.50, yRatio: 0.5 },
      { id: 'att', name: 'Gakpo', number: 11, pos: 'FWD', xRatio: 0.75, yRatio: 0.5 }
    ]
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { TEAMS_DATA };
}
