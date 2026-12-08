/* ==========================================================================
   Cozy Farm 3D - Crop Definitions & Economy Configuration
   ========================================================================== */

const CROP_TYPES = {
    carrot: {
        id: 'carrot',
        name: 'Cenoura',
        emoji: '🥕',
        seedPrice: 5,
        sellPrice: 12,
        xp: 15,
        unlockLevel: 1,
        stages: 4, // 0: Seed/Sprout, 1: Small Greenery, 2: Bushy Top, 3: Mature & ready
        stageDuration: 4.0, // seconds per stage when watered
        color: 0xff7b25,
        foliageColor: 0x48bb78,
        description: 'Cresce rápido e é ótima para iniciantes!'
    },
    corn: {
        id: 'corn',
        name: 'Milho',
        emoji: '🌽',
        seedPrice: 12,
        sellPrice: 28,
        xp: 25,
        unlockLevel: 1,
        stages: 4,
        stageDuration: 6.0,
        color: 0xf6e05e,
        foliageColor: 0x38a169,
        description: 'Espigas douradas e saborosas.'
    },
    strawberry: {
        id: 'strawberry',
        name: 'Morango',
        emoji: '🍓',
        seedPrice: 20,
        sellPrice: 48,
        xp: 40,
        unlockLevel: 2,
        stages: 4,
        stageDuration: 7.0,
        color: 0xe53e3e,
        foliageColor: 0x2f855a,
        description: 'Frutas vermelhas suculentas e muito valorizadas.'
    },
    pumpkin: {
        id: 'pumpkin',
        name: 'Abóbora',
        emoji: '🎃',
        seedPrice: 35,
        sellPrice: 90,
        xp: 70,
        unlockLevel: 3,
        stages: 4,
        stageDuration: 9.0,
        color: 0xdd6b20,
        foliageColor: 0x276749,
        description: 'Demora mais para crescer, mas rende muitas moedas!'
    },
    sunflower: {
        id: 'sunflower',
        name: 'Girassol',
        emoji: '🌻',
        seedPrice: 50,
        sellPrice: 130,
        xp: 110,
        unlockLevel: 4,
        stages: 4,
        stageDuration: 11.0,
        color: 0xd69e2e,
        foliageColor: 0x319795,
        description: 'A flor mais radiante do campo, dá bastante experiência.'
    },
    watermelon: {
        id: 'watermelon',
        name: 'Melancia',
        emoji: '🍉',
        seedPrice: 80,
        sellPrice: 220,
        xp: 180,
        unlockLevel: 5,
        stages: 4,
        stageDuration: 13.0,
        color: 0x38a169,
        foliageColor: 0x22543d,
        description: 'A iguaria suprema dos grandes mestres fazendeiros!'
    }
};

const FARM_ITEMS = {
    fertilizer: {
        id: 'fertilizer',
        name: 'Super Fertilizante',
        emoji: '🧪',
        price: 25,
        description: 'Acelera o crescimento imediato da planta!',
        unlockLevel: 2
    },
    sprinkler: {
        id: 'sprinkler',
        name: 'Irrigador Automático',
        emoji: '🚿',
        price: 150,
        description: 'Rega automaticamente os 8 canteiros ao redor todo dia!',
        unlockLevel: 3
    }
};

// Quests / Pedidos da Vila
const VILLAGE_QUESTS = [
    {
        id: 'quest_1',
        title: 'Primeira Colheita da Vila',
        description: 'O padeiro local precisa de 3 Cenouras frescas.',
        targetCrop: 'carrot',
        targetAmount: 3,
        rewardCoins: 50,
        rewardXP: 60,
        completed: false
    },
    {
        id: 'quest_2',
        title: 'Festival do Milho Doce',
        description: 'Ajude na festa colhendo 4 Milhos suculentos.',
        targetCrop: 'corn',
        targetAmount: 4,
        rewardCoins: 120,
        rewardXP: 100,
        completed: false
    },
    {
        id: 'quest_3',
        title: 'Doces de Morango',
        description: 'A confeiteira precisa de 5 Morangos maduros.',
        targetCrop: 'strawberry',
        targetAmount: 5,
        rewardCoins: 250,
        rewardXP: 220,
        completed: false
    },
    {
        id: 'quest_4',
        title: 'Decoração de Outono',
        description: 'Entregue 3 Abóboras grandes para a praça.',
        targetCrop: 'pumpkin',
        targetAmount: 3,
        rewardCoins: 350,
        rewardXP: 300,
        completed: false
    },
    {
        id: 'quest_5',
        title: 'O Jardim Radiante',
        description: 'Colha 4 Girassóis brilhantes.',
        targetCrop: 'sunflower',
        targetAmount: 4,
        rewardCoins: 600,
        rewardXP: 500,
        completed: false
    },
    {
        id: 'quest_6',
        title: 'Materiais para a Ponte',
        description: 'O carpinteiro precisa de 8 Pedras e 6 Madeiras.',
        targetResource: 'stone',
        targetAmount: 8,
        rewardCoins: 180,
        rewardXP: 140,
        completed: false
    },
    {
        id: 'quest_7',
        title: 'Fornalha do Ferreiro',
        description: 'Entregue 4 Minérios de Ferro da mina.',
        targetResource: 'iron',
        targetAmount: 4,
        rewardCoins: 280,
        rewardXP: 220,
        completed: false
    }
];

// Mining & Gathering Resources
const RESOURCE_TYPES = {
    wood: {
        id: 'wood',
        name: 'Madeira',
        emoji: '🪵',
        sellPrice: 5,
        description: 'Troncos e lenha para construções e melhorias.'
    },
    stone: {
        id: 'stone',
        name: 'Pedra',
        emoji: '🪨',
        sellPrice: 4,
        description: 'Pedra bruta extraída das rochas da pedreira.'
    },
    copper: {
        id: 'copper',
        name: 'Cobre',
        emoji: '🥉',
        sellPrice: 18,
        description: 'Minério avermelhado usado em equipamentos.'
    },
    iron: {
        id: 'iron',
        name: 'Ferro',
        emoji: '🥈',
        sellPrice: 35,
        description: 'Minério resistente para estruturas sólidas.'
    },
    gold: {
        id: 'gold',
        name: 'Ouro',
        emoji: '🥇',
        sellPrice: 85,
        description: 'Pepitas de ouro nobre muito valiosas!'
    },
    diamond: {
        id: 'diamond',
        name: 'Diamante',
        emoji: '💎',
        sellPrice: 220,
        description: 'Gema cristalina cintilante e rara.'
    },
    egg: {
        id: 'egg',
        name: 'Ovo Caipira',
        emoji: '🥚',
        sellPrice: 20,
        description: 'Ovo fresco recolhido no galinheiro.'
    },
    milk: {
        id: 'milk',
        name: 'Leite Fresco',
        emoji: '🥛',
        sellPrice: 40,
        description: 'Balde de leite cremoso da vaquinha Mimosa.'
    }
};

// Mining Nodes Configuration
const MINE_NODE_TYPES = {
    stone: {
        id: 'stone',
        name: 'Rocha de Pedra',
        hp: 3,
        drops: [{ id: 'stone', min: 2, max: 4 }],
        xp: 10,
        color: 0x90a4ae,
        scale: 1.0,
        description: 'Rocha comum da ilha.'
    },
    copper: {
        id: 'copper',
        name: 'Rocha de Cobre',
        hp: 4,
        drops: [{ id: 'stone', min: 1, max: 2 }, { id: 'copper', min: 1, max: 3 }],
        xp: 22,
        color: 0xd87d4a,
        scale: 1.1,
        description: 'Contém veios reluzentes de cobre.'
    },
    iron: {
        id: 'iron',
        name: 'Rocha de Ferro',
        hp: 5,
        drops: [{ id: 'stone', min: 1, max: 2 }, { id: 'iron', min: 1, max: 2 }],
        xp: 35,
        color: 0x607d8b,
        scale: 1.15,
        description: 'Rocha densa com minério de ferro.'
    },
    gold: {
        id: 'gold',
        name: 'Veio de Ouro',
        hp: 5,
        drops: [{ id: 'gold', min: 1, max: 2 }],
        xp: 75,
        color: 0xffca28,
        scale: 1.1,
        description: 'Brilha intensamente com ouro puro!'
    },
    diamond: {
        id: 'diamond',
        name: 'Geodo de Diamante',
        hp: 6,
        drops: [{ id: 'diamond', min: 1, max: 2 }],
        xp: 150,
        color: 0x4fc3f7,
        scale: 1.25,
        description: 'Geodo raríssimo de cristal luminoso!'
    },
    stump: {
        id: 'stump',
        name: 'Tronco de Carvalho',
        hp: 3,
        drops: [{ id: 'wood', min: 3, max: 5 }],
        xp: 12,
        color: 0x6d4c41,
        scale: 0.9,
        isTree: true,
        description: 'Tronco de madeira para corte com machado.'
    }
};

// Buildings & Construction System
const BUILDING_TYPES = {
    chicken_coop: {
        id: 'chicken_coop',
        name: 'Galinheiro da Fazenda',
        category: 'farm',
        emoji: '🛖',
        cost: { coins: 90, wood: 15, stone: 8 },
        description: 'Abriga 3 galinhas fofas que produzem 🥚 Ovos frescos toda manhã!',
        unlockLevel: 1
    },
    cow_barn: {
        id: 'cow_barn',
        name: 'Curral da Mimosa',
        category: 'farm',
        emoji: '🐄',
        cost: { coins: 180, wood: 25, stone: 15, iron: 3 },
        description: 'Um curral com a vaquinha Mimosa que fornece 🥛 Leite diário!',
        unlockLevel: 2
    },
    silo: {
        id: 'silo',
        name: 'Silo de Grãos',
        category: 'farm',
        emoji: '🌾',
        cost: { coins: 140, stone: 20, copper: 4 },
        description: 'Armazena grãos e dá sementes extras toda manhã ao acordar.',
        unlockLevel: 2
    },
    house_tier2: {
        id: 'house_tier2',
        name: 'Chalé com Varanda',
        category: 'house',
        emoji: '🏡',
        cost: { coins: 200, wood: 30, stone: 20 },
        description: 'Melhora a casa com varanda de madeira nobre, flores e telhado reforçado!',
        unlockLevel: 2
    },
    house_tier3: {
        id: 'house_tier3',
        name: 'Mansão Rural Dourada',
        category: 'house',
        emoji: '🏰',
        cost: { coins: 450, wood: 50, stone: 40, iron: 6, gold: 2 },
        description: 'Mansão luxuosa de 2 andares, chaminé dupla e sacada!',
        unlockLevel: 3
    },
    scarecrow: {
        id: 'scarecrow',
        name: 'Espantalho Protetor',
        category: 'decor',
        emoji: '🎃',
        cost: { coins: 50, wood: 10 },
        description: 'Protege a horta e aumenta a velocidade de crescimento em 20%!',
        unlockLevel: 1
    },
    lamp_post: {
        id: 'lamp_post',
        name: 'Poste de Luz Rústico',
        category: 'decor',
        emoji: '🏮',
        cost: { coins: 35, wood: 6, copper: 2 },
        description: 'Ilumina a fazenda com uma luz aconchegante durante a noite.',
        unlockLevel: 1
    },
    wood_bench: {
        id: 'wood_bench',
        name: 'Banco de Praça',
        category: 'decor',
        emoji: '🪑',
        cost: { coins: 30, wood: 12 },
        description: 'Um belo banco de madeira para admirar a paisagem.',
        unlockLevel: 1
    }
};

// Indoor Furniture & Decor (Craftable, Buyable, or Both)
const FURNITURE_TYPES = {
    bed: {
        id: 'bed',
        name: 'Cama Aconchegante',
        emoji: '🛏️',
        craftCost: { wood: 16 },
        buyPrice: 110,
        radius: 0.75,
        walkable: false,
        interactiveHint: 'Clique para dormir e avançar o dia',
        description: 'Cama macia com colcha colorida para descansar após a colheita.'
    },
    rug: {
        id: 'rug',
        name: 'Tapete Tecido',
        emoji: '🧶',
        craftCost: null,
        buyPrice: 45,
        radius: 0,
        walkable: true,
        interactiveHint: 'Decoração macia para o chão',
        description: 'Tapete artesanal colorido que deixa a sala mais quentinha.'
    },
    wood_chair: {
        id: 'wood_chair',
        name: 'Cadeira de Madeira',
        emoji: '🪑',
        craftCost: { wood: 6 },
        buyPrice: null,
        radius: 0.42,
        walkable: false,
        interactiveHint: 'Clique para sentar e descansar',
        description: 'Cadeira rústica feita à mão com madeira da fazenda.'
    },
    wood_table: {
        id: 'wood_table',
        name: 'Mesa Rústica',
        emoji: '🪵',
        craftCost: { wood: 12, stone: 2 },
        buyPrice: null,
        radius: 0.72,
        walkable: false,
        interactiveHint: 'Linda mesa central de carvalho',
        description: 'Mesa sólida de jantar com caneca de cerâmica.'
    },
    sofa: {
        id: 'sofa',
        name: 'Sofá Confortável',
        emoji: '🛋️',
        craftCost: null,
        buyPrice: 140,
        radius: 0.75,
        walkable: false,
        interactiveHint: 'Clique para relaxar no sofá',
        description: 'Sofá estofado azul-celeste exclusivo da loja da vila.'
    },
    bookshelf: {
        id: 'bookshelf',
        name: 'Estante de Livros',
        emoji: '📚',
        craftCost: { wood: 18, copper: 2 },
        buyPrice: 120,
        radius: 0.65,
        walkable: false,
        interactiveHint: 'Clique para ler dicas agrícolas',
        description: 'Estante repleta de almanaques rurais e livros coloridos.'
    },
    chest: {
        id: 'chest',
        name: 'Baú de Madeira',
        emoji: '🧰',
        craftCost: { wood: 14, iron: 2 },
        buyPrice: 95,
        radius: 0.52,
        walkable: false,
        interactiveHint: 'Clique para abrir o Celeiro / Inventário',
        description: 'Baú reforçado com ferro para acessar suas coisas em casa.'
    },
    workbench: {
        id: 'workbench',
        name: 'Bancada de Artesão',
        emoji: '🛠️',
        craftCost: { wood: 15, stone: 10, copper: 2 },
        buyPrice: null,
        radius: 0.68,
        walkable: false,
        interactiveHint: 'Clique para abrir o menu de Craft & Móveis',
        description: 'Mesa equipada para fabricar móveis e decorações.'
    },
    potted_plant: {
        id: 'potted_plant',
        name: 'Vaso com Planta',
        emoji: '🪴',
        craftCost: { wood: 4, stone: 4 },
        buyPrice: 40,
        radius: 0.35,
        walkable: false,
        interactiveHint: 'Traz frescor natural para dentro de casa',
        description: 'Vaso de terracota com folhagem verde vibrante.'
    },
    floor_lamp: {
        id: 'floor_lamp',
        name: 'Abajur de Chão',
        emoji: '💡',
        craftCost: { wood: 6, copper: 2 },
        buyPrice: 75,
        radius: 0.35,
        walkable: false,
        interactiveHint: 'Clique para ligar ou desligar a luz',
        description: 'Luminária elegante que espalha uma luz amarela suave.'
    },
    fireplace: {
        id: 'fireplace',
        name: 'Lareira de Pedra',
        emoji: '🔥',
        craftCost: { stone: 22, wood: 10, iron: 3 },
        buyPrice: null,
        radius: 0.78,
        walkable: false,
        interactiveHint: 'Clique para acender ou apagar o fogo',
        description: 'Lareira clássica de pedras com chamas aconchegantes!'
    },
    kitchen_stove: {
        id: 'kitchen_stove',
        name: 'Fogão Caipira',
        emoji: '🍳',
        craftCost: { stone: 12, iron: 4 },
        buyPrice: 190,
        radius: 0.65,
        walkable: false,
        interactiveHint: 'Clique para cozinhar (1 🥚 + 1 🥛 = +90 🪙)',
        description: 'Fogão à lenha com panelinha de cobre para receitas caseiras.'
    },
    tv_radio: {
        id: 'tv_radio',
        name: 'Vitrola Retrô',
        emoji: '📻',
        craftCost: null,
        buyPrice: 160,
        radius: 0.45,
        walkable: false,
        interactiveHint: 'Clique para tocar melodia ou silenciar',
        description: 'Toca-discos de madeira vintage com corneta dourada.'
    },
    painting: {
        id: 'painting',
        name: 'Cavalete de Pintura',
        emoji: '🖼️',
        craftCost: null,
        buyPrice: 85,
        radius: 0.45,
        walkable: false,
        interactiveHint: 'Obra de arte campestre feita à mão',
        description: 'Quadro encantador retratando os campos verdes da fazenda.'
    },
    gold_trophy: {
        id: 'gold_trophy',
        name: 'Troféu de Diamante',
        emoji: '🏆',
        craftCost: { gold: 3, diamond: 1, wood: 5 },
        buyPrice: null,
        radius: 0.4,
        walkable: false,
        interactiveHint: 'Clique para celebrar suas conquistas!',
        description: 'Troféu luxuoso forjado com ouro e diamante da mina!'
    }
};

window.CROP_TYPES = CROP_TYPES;
window.FARM_ITEMS = FARM_ITEMS;
window.VILLAGE_QUESTS = VILLAGE_QUESTS;
window.RESOURCE_TYPES = RESOURCE_TYPES;
window.MINE_NODE_TYPES = MINE_NODE_TYPES;
window.BUILDING_TYPES = BUILDING_TYPES;
window.FURNITURE_TYPES = FURNITURE_TYPES;
