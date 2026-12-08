// Teams & Players Database for Super Carlos Futebol
const TEAMS = [
    {
        id: 'carlos_fc',
        name: 'Carlos FC',
        shortName: 'CAR',
        flag: '👑',
        rating: 5.0,
        colors: {
            primary: '#FFD700', // Gold
            secondary: '#111111', // Black
            shorts: '#111111',
            socks: '#FFD700',
            number: '#111111'
        },
        gkColors: {
            primary: '#00E5FF',
            secondary: '#00363A',
            shorts: '#00363A',
            socks: '#00E5FF',
            number: '#FFFFFF'
        },
        stats: { speed: 96, shot: 98, defense: 92 },
        players: [
            { id: 1, name: 'Paredão', role: 'GK', number: 1, speed: 85, shot: 60, tackle: 92 },
            { id: 2, name: 'Muralha', role: 'DF', number: 3, speed: 90, shot: 75, tackle: 95 },
            { id: 3, name: 'Zagueirão', role: 'DF', number: 4, speed: 89, shot: 72, tackle: 93 },
            { id: 4, name: 'Maestro', role: 'MF', number: 8, speed: 94, shot: 92, tackle: 88 },
            { id: 5, name: 'Carlos (C)', role: 'FW', number: 10, speed: 99, shot: 99, tackle: 85 }
        ]
    },
    {
        id: 'brasil',
        name: 'Brasil',
        shortName: 'BRA',
        flag: '🇧🇷',
        rating: 5.0,
        colors: {
            primary: '#FFDF00',
            secondary: '#009B3A',
            shorts: '#002776',
            socks: '#FFFFFF',
            number: '#009B3A'
        },
        gkColors: {
            primary: '#002776',
            secondary: '#FFFFFF',
            shorts: '#002776',
            socks: '#002776',
            number: '#FFFFFF'
        },
        stats: { speed: 95, shot: 96, defense: 88 },
        players: [
            { id: 1, name: 'Alisson', role: 'GK', number: 1, speed: 82, shot: 50, tackle: 90 },
            { id: 2, name: 'Marquinhos', role: 'DF', number: 4, speed: 88, shot: 68, tackle: 92 },
            { id: 3, name: 'Militão', role: 'DF', number: 3, speed: 89, shot: 65, tackle: 90 },
            { id: 4, name: 'Casemiro', role: 'MF', number: 5, speed: 85, shot: 88, tackle: 93 },
            { id: 5, name: 'Vini Jr', role: 'FW', number: 10, speed: 98, shot: 95, tackle: 70 }
        ]
    },
    {
        id: 'argentina',
        name: 'Argentina',
        shortName: 'ARG',
        flag: '🇦🇷',
        rating: 4.9,
        colors: {
            primary: '#75AADB',
            secondary: '#FFFFFF',
            shorts: '#000000',
            socks: '#FFFFFF',
            number: '#000000'
        },
        gkColors: {
            primary: '#FF1744',
            secondary: '#000000',
            shorts: '#000000',
            socks: '#FF1744',
            number: '#FFFFFF'
        },
        stats: { speed: 91, shot: 97, defense: 89 },
        players: [
            { id: 1, name: 'Dibu M.', role: 'GK', number: 23, speed: 82, shot: 55, tackle: 92 },
            { id: 2, name: 'Romero', role: 'DF', number: 13, speed: 87, shot: 60, tackle: 94 },
            { id: 3, name: 'Otamendi', role: 'DF', number: 19, speed: 84, shot: 64, tackle: 91 },
            { id: 4, name: 'De Paul', role: 'MF', number: 7, speed: 88, shot: 85, tackle: 89 },
            { id: 5, name: 'Messi (C)', role: 'FW', number: 10, speed: 93, shot: 99, tackle: 68 }
        ]
    },
    {
        id: 'franca',
        name: 'França',
        shortName: 'FRA',
        flag: '🇫🇷',
        rating: 4.9,
        colors: {
            primary: '#0B2341',
            secondary: '#D29D47',
            shorts: '#FFFFFF',
            socks: '#FF0000',
            number: '#D29D47'
        },
        gkColors: {
            primary: '#E65100',
            secondary: '#FFFFFF',
            shorts: '#E65100',
            socks: '#E65100',
            number: '#FFFFFF'
        },
        stats: { speed: 96, shot: 94, defense: 90 },
        players: [
            { id: 1, name: 'Maignan', role: 'GK', number: 16, speed: 83, shot: 50, tackle: 91 },
            { id: 2, name: 'Saliba', role: 'DF', number: 4, speed: 89, shot: 60, tackle: 93 },
            { id: 3, name: 'Upamecano', role: 'DF', number: 5, speed: 88, shot: 62, tackle: 90 },
            { id: 4, name: 'Griezmann', role: 'MF', number: 7, speed: 89, shot: 92, tackle: 80 },
            { id: 5, name: 'Mbappé (C)', role: 'FW', number: 10, speed: 99, shot: 96, tackle: 65 }
        ]
    },
    {
        id: 'flamengo',
        name: 'Flamengo',
        shortName: 'FLA',
        flag: '🔴⚫',
        rating: 4.7,
        colors: {
            primary: '#C4122D',
            secondary: '#000000',
            shorts: '#FFFFFF',
            socks: '#C4122D',
            number: '#FFFFFF'
        },
        gkColors: {
            primary: '#2E7D32',
            secondary: '#000000',
            shorts: '#000000',
            socks: '#2E7D32',
            number: '#FFFFFF'
        },
        stats: { speed: 90, shot: 92, defense: 86 },
        players: [
            { id: 1, name: 'Rossi', role: 'GK', number: 1, speed: 80, shot: 45, tackle: 88 },
            { id: 2, name: 'Fabrício B.', role: 'DF', number: 15, speed: 88, shot: 62, tackle: 89 },
            { id: 3, name: 'Léo Pereira', role: 'DF', number: 4, speed: 84, shot: 70, tackle: 88 },
            { id: 4, name: 'Arrascaeta', role: 'MF', number: 14, speed: 88, shot: 93, tackle: 75 },
            { id: 5, name: 'Pedro (C)', role: 'FW', number: 9, speed: 87, shot: 95, tackle: 66 }
        ]
    },
    {
        id: 'palmeiras',
        name: 'Palmeiras',
        shortName: 'PAL',
        flag: '🟢⚪',
        rating: 4.7,
        colors: {
            primary: '#006437',
            secondary: '#FFFFFF',
            shorts: '#FFFFFF',
            socks: '#006437',
            number: '#FFFFFF'
        },
        gkColors: {
            primary: '#424242',
            secondary: '#00E676',
            shorts: '#424242',
            socks: '#424242',
            number: '#00E676'
        },
        stats: { speed: 89, shot: 88, defense: 94 },
        players: [
            { id: 1, name: 'Weverton', role: 'GK', number: 21, speed: 83, shot: 50, tackle: 92 },
            { id: 2, name: 'Gómez (C)', role: 'DF', number: 15, speed: 86, shot: 72, tackle: 95 },
            { id: 3, name: 'Murilo', role: 'DF', number: 26, speed: 85, shot: 68, tackle: 92 },
            { id: 4, name: 'R. Veiga', role: 'MF', number: 23, speed: 87, shot: 92, tackle: 78 },
            { id: 5, name: 'Estêvão', role: 'FW', number: 41, speed: 96, shot: 91, tackle: 68 }
        ]
    },
    {
        id: 'saopaulo',
        name: 'São Paulo',
        shortName: 'SAO',
        flag: '🔴⚪⚫',
        rating: 4.5,
        colors: {
            primary: '#FFFFFF',
            secondary: '#C4122D',
            shorts: '#FFFFFF',
            socks: '#FFFFFF',
            number: '#C4122D'
        },
        gkColors: {
            primary: '#FFD600',
            secondary: '#000000',
            shorts: '#000000',
            socks: '#FFD600',
            number: '#000000'
        },
        stats: { speed: 87, shot: 89, defense: 87 },
        players: [
            { id: 1, name: 'Rafael', role: 'GK', number: 23, speed: 81, shot: 48, tackle: 88 },
            { id: 2, name: 'Arboleda', role: 'DF', number: 5, speed: 85, shot: 65, tackle: 91 },
            { id: 3, name: 'Alan Franco', role: 'DF', number: 28, speed: 84, shot: 60, tackle: 88 },
            { id: 4, name: 'Lucas Moura', role: 'MF', number: 7, speed: 93, shot: 90, tackle: 74 },
            { id: 5, name: 'Calleri (C)', role: 'FW', number: 9, speed: 86, shot: 92, tackle: 70 }
        ]
    },
    {
        id: 'corinthians',
        name: 'Corinthians',
        shortName: 'COR',
        flag: '⚪⚫',
        rating: 4.5,
        colors: {
            primary: '#FFFFFF',
            secondary: '#111111',
            shorts: '#111111',
            socks: '#FFFFFF',
            number: '#111111'
        },
        gkColors: {
            primary: '#00E5FF',
            secondary: '#000000',
            shorts: '#000000',
            socks: '#00E5FF',
            number: '#FFFFFF'
        },
        stats: { speed: 88, shot: 89, defense: 86 },
        players: [
            { id: 1, name: 'H. Souza', role: 'GK', number: 1, speed: 81, shot: 45, tackle: 88 },
            { id: 2, name: 'André R.', role: 'DF', number: 25, speed: 85, shot: 62, tackle: 90 },
            { id: 3, name: 'F. Torres', role: 'DF', number: 5, speed: 86, shot: 60, tackle: 89 },
            { id: 4, name: 'Garro', role: 'MF', number: 8, speed: 88, shot: 90, tackle: 76 },
            { id: 5, name: 'Memphis', role: 'FW', number: 94, speed: 92, shot: 93, tackle: 68 }
        ]
    },
    {
        id: 'real_madrid',
        name: 'Real Madrid',
        shortName: 'RMA',
        flag: '👑⚪',
        rating: 5.0,
        colors: {
            primary: '#FFFFFF',
            secondary: '#D4AF37',
            shorts: '#FFFFFF',
            socks: '#FFFFFF',
            number: '#1A237E'
        },
        gkColors: {
            primary: '#00E676',
            secondary: '#000000',
            shorts: '#000000',
            socks: '#00E676',
            number: '#000000'
        },
        stats: { speed: 97, shot: 96, defense: 93 },
        players: [
            { id: 1, name: 'Courtois', role: 'GK', number: 1, speed: 84, shot: 50, tackle: 94 },
            { id: 2, name: 'Rüdiger', role: 'DF', number: 22, speed: 92, shot: 68, tackle: 95 },
            { id: 3, name: 'Militão', role: 'DF', number: 3, speed: 90, shot: 65, tackle: 92 },
            { id: 4, name: 'Bellingham', role: 'MF', number: 5, speed: 92, shot: 94, tackle: 88 },
            { id: 5, name: 'Vinicius Jr', role: 'FW', number: 7, speed: 99, shot: 96, tackle: 70 }
        ]
    },
    {
        id: 'barcelona',
        name: 'Barcelona',
        shortName: 'BAR',
        flag: '🔵🔴',
        rating: 4.8,
        colors: {
            primary: '#004D98',
            secondary: '#A50044',
            shorts: '#004D98',
            socks: '#A50044',
            number: '#EDBB00'
        },
        gkColors: {
            primary: '#43A047',
            secondary: '#000000',
            shorts: '#000000',
            socks: '#43A047',
            number: '#FFFFFF'
        },
        stats: { speed: 93, shot: 94, defense: 87 },
        players: [
            { id: 1, name: 'Ter Stegen', role: 'GK', number: 1, speed: 82, shot: 55, tackle: 90 },
            { id: 2, name: 'Koundé', role: 'DF', number: 23, speed: 89, shot: 64, tackle: 91 },
            { id: 3, name: 'Cubarsí', role: 'DF', number: 2, speed: 86, shot: 62, tackle: 90 },
            { id: 4, name: 'Pedri', role: 'MF', number: 8, speed: 89, shot: 90, tackle: 82 },
            { id: 5, name: 'L. Yamal', role: 'FW', number: 19, speed: 97, shot: 93, tackle: 65 }
        ]
    }
];
