/* ==========================================================================
   SUPER COPA DANTAS 2026 - TEAMS & ROSTERS DATA
   Customizable club and national squads with real player stats
   ========================================================================== */

const TEAMS_DATABASE = [
  {
    id: 'dantas',
    name: 'Dantas All-Stars',
    shortName: 'DAN',
    emblem: '⭐',
    primaryColor: '#ffd700', // Gold
    secondaryColor: '#002b49', // Deep navy
    numberColor: '#002b49',
    gkColor: '#ff3d00',
    starPlayer: 'Vitor Hugo Dantas (10)',
    stats: { attack: 99, defense: 92, speed: 96 },
    formation: '1-1-2-1',
    players: [
      { name: 'Alisson G.', num: 1, role: 'GK', speed: 82, shot: 55, tackle: 92, skin: '#f5c6a5', hair: '#3d2314' },
      { name: 'Thiago S.', num: 3, role: 'DEF', speed: 88, shot: 70, tackle: 94, skin: '#784d33', hair: '#1a1a1a' },
      { name: 'Kaká', num: 8, role: 'MID', speed: 92, shot: 88, tackle: 80, skin: '#eec19a', hair: '#40291d' },
      { name: 'Ronaldinho', num: 11, role: 'MID', speed: 94, shot: 93, tackle: 75, skin: '#6e4023', hair: '#111111' },
      { name: 'V. H. Dantas', num: 10, role: 'ATT', speed: 98, shot: 99, tackle: 88, skin: '#e2b388', hair: '#2a1a0f', isCaptain: true, isSuper: true }
    ]
  },
  {
    id: 'brasil',
    name: 'Brasil',
    shortName: 'BRA',
    emblem: '🇧🇷',
    primaryColor: '#fed100', // Canarinho Yellow
    secondaryColor: '#002776', // Blue shorts
    numberColor: '#009c3b', // Green numbers
    gkColor: '#000000',
    starPlayer: 'Vinicius Jr (7)',
    stats: { attack: 95, defense: 89, speed: 94 },
    formation: '1-1-2-1',
    players: [
      { name: 'Ederson', num: 1, role: 'GK', speed: 80, shot: 50, tackle: 90, skin: '#e5b38d', hair: '#2d1c13' },
      { name: 'Marquinhos', num: 4, role: 'DEF', speed: 86, shot: 68, tackle: 92, skin: '#7c5339', hair: '#111111' },
      { name: 'Casemiro', num: 5, role: 'MID', speed: 84, shot: 84, tackle: 93, skin: '#6c4329', hair: '#1c1c1c' },
      { name: 'Rodrygo', num: 11, role: 'MID', speed: 93, shot: 89, tackle: 70, skin: '#704832', hair: '#111111' },
      { name: 'Vinicius Jr', num: 7, role: 'ATT', speed: 97, shot: 92, tackle: 68, skin: '#54331e', hair: '#1a1a1a', isCaptain: true }
    ]
  },
  {
    id: 'argentina',
    name: 'Argentina',
    shortName: 'ARG',
    emblem: '🇦🇷',
    primaryColor: '#75aadb', // Albiceleste Sky Blue
    secondaryColor: '#ffffff',
    numberColor: '#000000',
    gkColor: '#ff1744',
    starPlayer: 'Lionel Messi (10)',
    stats: { attack: 94, defense: 88, speed: 89 },
    formation: '1-1-2-1',
    players: [
      { name: 'Dibu M.', num: 23, role: 'GK', speed: 81, shot: 50, tackle: 93, skin: '#eec29a', hair: '#3a271c' },
      { name: 'C. Romero', num: 13, role: 'DEF', speed: 85, shot: 65, tackle: 93, skin: '#e5b58d', hair: '#111111' },
      { name: 'De Paul', num: 7, role: 'MID', speed: 86, shot: 83, tackle: 88, skin: '#f0c6a0', hair: '#604020' },
      { name: 'Di María', num: 11, role: 'MID', speed: 90, shot: 90, tackle: 70, skin: '#f2c8a2', hair: '#2a1a0f' },
      { name: 'L. Messi', num: 10, role: 'ATT', speed: 91, shot: 97, tackle: 65, skin: '#f4cca6', hair: '#4a2f18', isCaptain: true }
    ]
  },
  {
    id: 'franca',
    name: 'França',
    shortName: 'FRA',
    emblem: '🇫🇷',
    primaryColor: '#002654', // Bleus Navy
    secondaryColor: '#ffffff',
    numberColor: '#ffffff',
    gkColor: '#ffd600',
    starPlayer: 'Kylian Mbappé (10)',
    stats: { attack: 96, defense: 87, speed: 97 },
    formation: '1-1-2-1',
    players: [
      { name: 'Maignan', num: 16, role: 'GK', speed: 83, shot: 52, tackle: 92, skin: '#4d2e1b', hair: '#111111' },
      { name: 'Saliba', num: 4, role: 'DEF', speed: 89, shot: 62, tackle: 91, skin: '#593621', hair: '#111111' },
      { name: 'Camavinga', num: 6, role: 'MID', speed: 91, shot: 82, tackle: 89, skin: '#3b2112', hair: '#1a1a1a' },
      { name: 'Griezmann', num: 7, role: 'MID', speed: 87, shot: 91, tackle: 79, skin: '#f8d2b0', hair: '#e0c068' },
      { name: 'K. Mbappé', num: 10, role: 'ATT', speed: 99, shot: 96, tackle: 62, skin: '#613b24', hair: '#111111', isCaptain: true }
    ]
  },
  {
    id: 'realmadrid',
    name: 'Real Madrid',
    shortName: 'RMA',
    emblem: '⚪',
    primaryColor: '#ffffff', // Galáctico White
    secondaryColor: '#001a40',
    numberColor: '#e0a920', // Gold trim
    gkColor: '#00e676',
    starPlayer: 'Bellingham (5)',
    stats: { attack: 95, defense: 91, speed: 93 },
    formation: '1-1-2-1',
    players: [
      { name: 'Courtois', num: 1, role: 'GK', speed: 78, shot: 48, tackle: 95, skin: '#f5c6a5', hair: '#3a271c' },
      { name: 'Rüdiger', num: 22, role: 'DEF', speed: 89, shot: 74, tackle: 94, skin: '#3a1f11', hair: '#111111' },
      { name: 'Modric', num: 10, role: 'MID', speed: 85, shot: 89, tackle: 84, skin: '#eed0b5', hair: '#bfa068' },
      { name: 'Valverde', num: 15, role: 'MID', speed: 94, shot: 94, tackle: 88, skin: '#f0c6a0', hair: '#2c1e14' },
      { name: 'Bellingham', num: 5, role: 'ATT', speed: 93, shot: 94, tackle: 87, skin: '#6e4429', hair: '#111111', isCaptain: true }
    ]
  },
  {
    id: 'barcelona',
    name: 'Barcelona',
    shortName: 'BAR',
    emblem: '🔵🔴',
    primaryColor: '#a50044', // Blaugrana
    secondaryColor: '#004d98',
    numberColor: '#edbb00', // Yellow
    gkColor: '#212121',
    starPlayer: 'Lamine Yamal (19)',
    stats: { attack: 92, defense: 87, speed: 92 },
    formation: '1-1-2-1',
    players: [
      { name: 'Ter Stegen', num: 1, role: 'GK', speed: 80, shot: 55, tackle: 92, skin: '#f7d0b2', hair: '#9a7548' },
      { name: 'Araújo', num: 4, role: 'DEF', speed: 89, shot: 68, tackle: 93, skin: '#805439', hair: '#111111' },
      { name: 'Pedri', num: 8, role: 'MID', speed: 88, shot: 86, tackle: 82, skin: '#f3c7a3', hair: '#3d2516' },
      { name: 'Lewandowski', num: 9, role: 'MID', speed: 85, shot: 95, tackle: 60, skin: '#f5cca6', hair: '#2a1a0e' },
      { name: 'L. Yamal', num: 19, role: 'ATT', speed: 96, shot: 90, tackle: 66, skin: '#6e4328', hair: '#111111', isCaptain: true }
    ]
  },
  {
    id: 'flamengo',
    name: 'Flamengo',
    shortName: 'FLA',
    emblem: '🔴⚫',
    primaryColor: '#c3281c', // Rubro-Negro Red
    secondaryColor: '#111111',
    numberColor: '#ffffff',
    gkColor: '#ffd600',
    starPlayer: 'Arrascaeta (14)',
    stats: { attack: 91, defense: 86, speed: 90 },
    formation: '1-1-2-1',
    players: [
      { name: 'Rossi', num: 1, role: 'GK', speed: 79, shot: 48, tackle: 88, skin: '#eec29a', hair: '#3a271c' },
      { name: 'Léo Ortiz', num: 3, role: 'DEF', speed: 86, shot: 65, tackle: 90, skin: '#f0c6a0', hair: '#40291d' },
      { name: 'De La Cruz', num: 18, role: 'MID', speed: 91, shot: 87, tackle: 88, skin: '#754d35', hair: '#1a1a1a' },
      { name: 'Arrascaeta', num: 14, role: 'MID', speed: 88, shot: 92, tackle: 76, skin: '#f4cca6', hair: '#2b1b10', isCaptain: true },
      { name: 'Pedro', num: 9, role: 'ATT', speed: 85, shot: 94, tackle: 62, skin: '#eed0b5', hair: '#3a2315' }
    ]
  },
  {
    id: 'palmeiras',
    name: 'Palmeiras',
    shortName: 'PAL',
    emblem: '🟢⚪',
    primaryColor: '#006437', // Alviverde Green
    secondaryColor: '#ffffff',
    numberColor: '#ffffff',
    gkColor: '#1a237e',
    starPlayer: 'Raphael Veiga (23)',
    stats: { attack: 90, defense: 91, speed: 89 },
    formation: '1-1-2-1',
    players: [
      { name: 'Weverton', num: 21, role: 'GK', speed: 80, shot: 50, tackle: 91, skin: '#84573d', hair: '#111111' },
      { name: 'G. Gómez', num: 15, role: 'DEF', speed: 85, shot: 72, tackle: 94, skin: '#80553a', hair: '#2a1a0f' },
      { name: 'Zé Rafael', num: 8, role: 'MID', speed: 86, shot: 85, tackle: 90, skin: '#f2c8a2', hair: '#604020' },
      { name: 'R. Veiga', num: 23, role: 'MID', speed: 87, shot: 94, tackle: 79, skin: '#f4cca6', hair: '#352115', isCaptain: true },
      { name: 'Flaco López', num: 42, role: 'ATT', speed: 86, shot: 90, tackle: 65, skin: '#f5cda8', hair: '#4a2f18' }
    ]
  }
];

// Helper to get team by ID
function getTeamById(id) {
  return TEAMS_DATABASE.find(t => t.id === id) || TEAMS_DATABASE[0];
}
