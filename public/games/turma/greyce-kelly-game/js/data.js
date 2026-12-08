/**
 * Greyce Kelly - Haute Couture & Royal Glamour
 * Game Data & Asset Catalog
 */

const GAME_DATA = {
  skinTones: [
    { id: 'porcelain', name: 'Porcelana Real', hex: '#FDF1E7', shadow: '#E8D3C4', blush: 'rgba(235, 130, 140, 0.28)' },
    { id: 'fair', name: 'Bege Acetinado', hex: '#FCE6D6', shadow: '#E2C2AB', blush: 'rgba(230, 115, 125, 0.3)' },
    { id: 'golden', name: 'Dourado Riviera', hex: '#F3CEB1', shadow: '#D6A683', blush: 'rgba(220, 105, 100, 0.32)' },
    { id: 'bronze', name: 'Bronze Caramelo', hex: '#D89E78', shadow: '#B57750', blush: 'rgba(190, 85, 75, 0.35)' },
    { id: 'espresso', name: 'Ébano Soberano', hex: '#7D4E37', shadow: '#583220', blush: 'rgba(140, 50, 45, 0.4)' }
  ],

  hairColors: [
    { id: 'champagne_blonde', name: 'Loiro Champagne', base: '#F4DE98', shade: '#C8A858', highlight: '#FFF8DD' },
    { id: 'platinum', name: 'Platinado Imperial', base: '#ECE9E2', shade: '#BCB6AA', highlight: '#FFFFFF' },
    { id: 'honey_brunette', name: 'Castanho Mel', base: '#825434', shade: '#53311B', highlight: '#AC774F' },
    { id: 'dark_chocolate', name: 'Chocolate Profundo', base: '#3D2519', shade: '#23130B', highlight: '#603B2A' },
    { id: 'auburn_cooper', name: 'Cobre Veneziano', base: '#9B3D22', shade: '#69230E', highlight: '#C55A37' },
    { id: 'raven_black', name: 'Preto Ônix', base: '#1C1B1F', shade: '#0D0C0E', highlight: '#3C3B43' }
  ],

  eyeColors: [
    { id: 'sapphire_blue', name: 'Azul Safira', iris: '#3A7DA8', pupil: '#112233', ring: '#214D6B' },
    { id: 'emerald_green', name: 'Verde Esmeralda', iris: '#3D8C61', pupil: '#0E2919', ring: '#1E5837' },
    { id: 'amber_honey', name: 'Âmbar Dourado', iris: '#B87A28', pupil: '#2B1A04', ring: '#6B420C' },
    { id: 'velvet_brown', name: 'Castanho Aveludado', iris: '#5B371E', pupil: '#1F1108', ring: '#382010' },
    { id: 'violet_mist', name: 'Violeta Raro', iris: '#7B5C9E', pupil: '#1F142D', ring: '#4D3666' }
  ],

  lipsticks: [
    { id: 'carmine_red', name: 'Vermelho Hollywood', hex: '#BA1828', gloss: 'rgba(255, 200, 200, 0.65)' },
    { id: 'royal_burgundy', name: 'Vinho Borgonha Real', hex: '#771328', gloss: 'rgba(255, 180, 190, 0.55)' },
    { id: 'vintage_rose', name: 'Rosa Vintage', hex: '#C9657A', gloss: 'rgba(255, 220, 230, 0.7)' },
    { id: 'nude_silk', name: 'Nude Acetinado', hex: '#BD7B6D', gloss: 'rgba(255, 230, 225, 0.6)' },
    { id: 'coral_sunset', name: 'Coral Riviera', hex: '#E05A47', gloss: 'rgba(255, 210, 190, 0.7)' },
    { id: 'plum_velvet', name: 'Ameixa Alta Costura', hex: '#581F38', gloss: 'rgba(240, 190, 220, 0.5)' }
  ],

  eyeshadows: [
    { id: 'glam_gold', name: 'Ouro Cintilante', color: '#D4AF37', intensity: 0.65 },
    { id: 'smokey_noir', name: 'Esfumado Noir', color: '#2B2B36', intensity: 0.75 },
    { id: 'champagne_shimmer', name: 'Champagne Brilhante', color: '#F0E2C8', intensity: 0.5 },
    { id: 'emerald_luxe', name: 'Esmeralda Mística', color: '#1B4D3E', intensity: 0.6 },
    { id: 'rose_petal', name: 'Pétalas de Rosa', color: '#C47885', intensity: 0.55 }
  ],

  colorPalette: [
    { name: 'Ouro Imperial', hex: '#D4AF37', secondary: '#F7E7A9' },
    { name: 'Vermelho Rubi', hex: '#9E1325', secondary: '#D93248' },
    { name: 'Verde Esmeralda', hex: '#0F523B', secondary: '#248564' },
    { name: 'Azul Meia-Noite', hex: '#162846', secondary: '#325287' },
    { name: 'Branco Pérola', hex: '#FAF7F2', secondary: '#E3DFD5' },
    { name: 'Preto Ônix', hex: '#18171B', secondary: '#34333B' },
    { name: 'Rosa Champagne', hex: '#E8A598', secondary: '#F7CFC6' },
    { name: 'Lavanda Real', hex: '#7E638D', secondary: '#B397C2' },
    { name: 'Azul Tiffany', hex: '#3ABBB2', secondary: '#8EEBE3' },
    { name: 'Prata Espelhada', hex: '#D1D7DC', secondary: '#FFFFFF' }
  ],

  hairstyles: [
    {
      id: 'hollywood_waves',
      name: 'Ondas Clássicas de Hollywood',
      category: 'Penteado',
      desc: 'Ondulado escultural impecável, assinatura eterna das divas de cinema dos anos 50.',
      icon: '🌊'
    },
    {
      id: 'royal_chignon',
      name: 'Coque Imperial com Tiara',
      category: 'Penteado',
      desc: 'Coque alto majestoso trabalhado com mechas polidas para coroas e diademas reais.',
      icon: '👑'
    },
    {
      id: 'chic_bob',
      name: 'Chanel Retrô Elegance',
      category: 'Penteado',
      desc: 'Corte curto sofisticado com pontas viradas para dentro, emoldurando o rosto com graça.',
      icon: '✨'
    },
    {
      id: 'glam_ponytail',
      name: 'Rabo de Cavalo Alta Costura',
      category: 'Penteado',
      desc: 'Rabo de cavalo alto e polido com acabamento envolto em mecha e ondas sedosas.',
      icon: '💫'
    },
    {
      id: 'half_up_romantic',
      name: 'Semi-Preso Riviera Romântico',
      category: 'Penteado',
      desc: 'Cachos fluidos com volume suave no topo e mechas delicadamente presas atrás.',
      icon: '🌸'
    }
  ],

  outfits: [
    {
      id: 'gala_imperial',
      name: 'Baile Imperial de Mônaco',
      category: 'Vestidos de Gala',
      desc: 'Vestido de baile suntuoso com corpete estruturado, decote coração e saia rodada em cascata.',
      defaultColor: '#D4AF37',
      stylePoints: { glamour: 10, royalty: 10, classic: 9 },
      icon: '👗'
    },
    {
      id: 'royal_lace_wedding',
      name: 'Renda Real Histórica',
      category: 'Alta Costura Nupcial',
      desc: 'Inspirado no lendário vestido de casamento principesco com gola alta de renda e cauda real.',
      defaultColor: '#FAF7F2',
      stylePoints: { glamour: 10, royalty: 10, classic: 10 },
      icon: '👰'
    },
    {
      id: 'cannes_siren',
      name: 'Sirene do Festival de Cannes',
      category: 'Tapete Vermelho',
      desc: 'Silhueta sereia esculpida, decote profundo e fenda vertiginosa com brilho cintilante.',
      defaultColor: '#9E1325',
      stylePoints: { glamour: 10, royalty: 7, modern: 9 },
      icon: '💃'
    },
    {
      id: 'bateau_evening',
      name: 'Pretinho Básico Haute Joaillerie',
      category: 'Elegância Clássica',
      desc: 'Decote canoa minimalista e caimento reto impecável, a quintessência do bom gosto.',
      defaultColor: '#18171B',
      stylePoints: { glamour: 8, royalty: 8, classic: 10 },
      icon: '🖤'
    },
    {
      id: 'couture_power_suit',
      name: 'Tailleur Marfim Riviera',
      category: 'Alfaiataria de Luxo',
      desc: 'Paletó trespassado com lapela em cetim e calça de alfaiataria fina, puro poder feminino.',
      defaultColor: '#FAF7F2',
      stylePoints: { glamour: 8, modern: 10, classic: 8 },
      icon: '🧥'
    },
    {
      id: 'riviera_cocktail',
      name: 'Vestido Rodado Riviera Francesa',
      category: 'Cocktail & Passeio',
      desc: 'Vestido midi rodado com decote ombro a ombro e cintura marcada por cinto de seda.',
      defaultColor: '#3ABBB2',
      stylePoints: { glamour: 7, romance: 9, classic: 8 },
      icon: '👒'
    },
    {
      id: 'riviera_noir',
      name: 'Riviera Noir Secreta',
      category: 'Espionagem & Tapete Vermelho',
      desc: 'Vestido de veludo noir com fenda vertiginosa e broche de diamante. Recompensa do Modo Aventura.',
      defaultColor: '#18171B',
      stylePoints: { glamour: 10, mystery: 10, classic: 9 },
      icon: '🕵️‍♀️',
      adventureReward: true
    },
    {
      id: 'rose_ball_gala',
      name: 'Gala Imperial do Baile da Rosa',
      category: 'Alta Costura Principesca',
      desc: 'Suntuoso vestido com saia em camadas e bordados dourados de rosas de Mônaco. Recompensa da Aventura.',
      defaultColor: '#E8A598',
      stylePoints: { royalty: 10, romance: 10, glamour: 10 },
      icon: '🌹',
      adventureReward: true
    }
  ],

  jewelryNeck: [
    { id: 'none', name: 'Nenhum', desc: 'Pescoço livre para decote limpo', icon: '❌' },
    {
      id: 'pearl_necklace_triple',
      name: 'Três Voltas de Pérolas Naturais',
      desc: 'O icônico colar de pérolas que marcou a nobreza e o cinema dos anos 50.',
      stylePoints: { royalty: 10, classic: 10 },
      icon: '📿'
    },
    {
      id: 'diamond_riviere',
      name: 'Rivière de Diamantes Lapidados',
      desc: 'Fileira contínua de diamantes cintilantes com reflexo de arco-íris.',
      stylePoints: { glamour: 10, royalty: 9 },
      icon: '💎'
    },
    {
      id: 'sapphire_choker',
      name: 'Gargantilha de Safira Real',
      desc: 'Gargantilha de veludo negro com suntuosa gema central de safira azul marinho.',
      stylePoints: { royalty: 10, drama: 9 },
      icon: '💠'
    },
    {
      id: 'gold_pendant',
      name: 'Medalhão Barroco em Ouro 18k',
      desc: 'Corrente delicada em ouro com medalhão gravado em alto relevo.',
      stylePoints: { classic: 8, elegance: 8 },
      icon: '🪙'
    },
    {
      id: 'ocean_sapphire',
      name: 'A Lágrima do Oceano (Safira Real)',
      desc: 'A lendária joia real recuperada no Modo Aventura. Safira lapidada com pavê de diamantes.',
      stylePoints: { royalty: 10, glamour: 10, legend: 10 },
      icon: '💎',
      adventureReward: true
    }
  ],

  jewelryHead: [
    { id: 'none', name: 'Nenhum', desc: 'Sem acessório de cabeça', icon: '❌' },
    {
      id: 'royal_tiara',
      name: 'Tiara Imperial de Diamantes',
      desc: 'A majestosa coroa que coroa a rainha da alta costura com brilho celestial.',
      stylePoints: { royalty: 10, glamour: 10 },
      icon: '👑'
    },
    {
      id: 'riviera_secret_mask',
      name: 'Máscara de Cristais do Baile',
      desc: 'Máscara veneziana delicada bordada com microcristais. Recompensa do Modo Aventura.',
      stylePoints: { mystery: 10, glamour: 10 },
      icon: '🎭',
      adventureReward: true
    },
    {
      id: 'pearl_headband',
      name: 'Arco de Pérolas e Cristais',
      desc: 'Tiara fina e graciosa salpicada de micropérolas para penteados soltos ou presos.',
      stylePoints: { classic: 9, romance: 9 },
      icon: '✨'
    },
    {
      id: 'floral_pin',
      name: 'Orquídea de Seda e Platina',
      desc: 'Adorno lateral delicado com pétalas esculpidas para um ar romântico.',
      stylePoints: { romance: 10, glamour: 7 },
      icon: '🌺'
    }
  ],

  eyewear: [
    { id: 'none', name: 'Nenhum', desc: 'Sem óculos', icon: '❌' },
    {
      id: 'cateye_vintage',
      name: 'Óculos Cat-Eye Glamour 1955',
      desc: 'Armação gatinho em acetato tartaruga dourado, o mistério das estrelas de cinema.',
      stylePoints: { modern: 8, classic: 10 },
      icon: '🕶️'
    },
    {
      id: 'diva_oversized',
      name: 'Óculos Oversized Paparazzi',
      desc: 'Armação redonda grande preta degradê para passeios discretos pela Riviera.',
      stylePoints: { glamour: 9, modern: 9 },
      icon: '👓'
    }
  ],

  gloves: [
    { id: 'none', name: 'Nenhum', desc: 'Mãos livres com anéis', icon: '❌' },
    {
      id: 'opera_white_silk',
      name: 'Luvas de Ópera em Seda Marfim',
      desc: 'Luvas longas até o bíceps em seda nobre, indispensáveis para bailes de gala reais.',
      color: '#FAF7F2',
      stylePoints: { royalty: 10, classic: 10 },
      icon: '🧤'
    },
    {
      id: 'opera_black_satin',
      name: 'Luvas de Cetim Preto Meia-Noite',
      desc: 'O ápice da sofisticação dramática em noites de estreia no teatro e cinema.',
      color: '#18171B',
      stylePoints: { glamour: 10, drama: 9 },
      icon: '🖤'
    },
    {
      id: 'lace_short_wrist',
      name: 'Luvinhas Curtas em Renda Chantilly',
      desc: 'Luvas até o pulso com acabamento rendado e botões de madrepérola.',
      color: '#FFFFFF',
      stylePoints: { vintage: 10, romance: 9 },
      icon: '🤍'
    }
  ],

  bags: [
    { id: 'none', name: 'Nenhuma', desc: 'Sem bolsa', icon: '❌' },
    {
      id: 'kelly_bag_leather',
      name: 'A Lendária Bolsa Kelly',
      desc: 'A célebre bolsa estruturada em couro de bezerro com fecho dourado que se tornou lenda mundial.',
      color: '#2A1810',
      accent: '#D4AF37',
      stylePoints: { royalty: 10, classic: 10 },
      icon: '👜'
    },
    {
      id: 'crystal_clutch',
      name: 'Clutch Minaudière de Cristais',
      desc: 'Bolsa de mão rígida banhada a ouro e coberta de cristais austríacos refletivos.',
      color: '#E6C687',
      accent: '#FFF',
      stylePoints: { glamour: 10, royalty: 8 },
      icon: '👝'
    },
    {
      id: 'quilted_evening',
      name: 'Bolsa Matelassê Corrente Dourada',
      desc: 'Clássico atemporal acolchoado com alça de corrente entrelaçada em couro.',
      color: '#1C1B1F',
      accent: '#D4AF37',
      stylePoints: { classic: 9, modern: 9 },
      icon: '👛'
    }
  ],

  stoles: [
    { id: 'none', name: 'Nenhuma', desc: 'Sem capa ou estola', icon: '❌' },
    {
      id: 'white_mink_stole',
      name: 'Estola de Pele Branca Nobre',
      desc: 'Envolvente estola acetinada de toque aveludado que repousa sobre os ombros.',
      stylePoints: { glamour: 10, royalty: 9 },
      icon: '🧣'
    },
    {
      id: 'royal_velvet_cape',
      name: 'Capa Imperial de Veludo com Arminho',
      desc: 'Capa solene longa forrada em cetim para ocasiões de estado e coroações.',
      stylePoints: { royalty: 10, drama: 10 },
      icon: '🧥'
    },
    {
      id: 'silk_chiffon_shawl',
      name: 'Echarpe Esvoaçante de Chiffon',
      desc: 'Véu translúcido com brilho dourado que dança com a brisa do mar.',
      stylePoints: { romance: 9, elegance: 9 },
      icon: '🪶'
    }
  ],

  shoes: [
    {
      id: 'crystal_stiletto',
      name: 'Scarpin de Cristais Cinderela',
      desc: 'Salto agulha com bico fino e pavê de cristais que capturam a luz de cada passo.',
      color: '#D4AF37',
      icon: '👠'
    },
    {
      id: 'classic_satin_pump',
      name: 'Pump Clássico em Cetim de Seda',
      desc: 'O sapato essencial da nobreza europeia com curvas perfeitas e salto confortável.',
      color: '#18171B',
      icon: '🥿'
    },
    {
      id: 'strappy_heel',
      name: 'Sandália Strappy Red Carpet',
      desc: 'Tiras ultrafinas que abraçam o tornozelo com fecho de diamante.',
      color: '#9E1325',
      icon: '👡'
    }
  ],

  backgrounds: [
    {
      id: 'monaco_terrace',
      name: 'Terraço Imperial de Mônaco',
      tagline: 'Pôr do Sol Dourado no Mar Mediterrâneo',
      file: 'assets/backgrounds/monaco_terrace.jpg',
      themeColor: '#DDA076',
      icon: '🌅'
    },
    {
      id: 'cannes_redcarpet',
      name: 'Tapete Vermelho de Cannes',
      tagline: 'Gala Internacional & Flash dos Paparazzi',
      file: 'assets/backgrounds/cannes_redcarpet.jpg',
      themeColor: '#B0182D',
      icon: '📸'
    },
    {
      id: 'paris_penthouse',
      name: 'Suíte Penthouse Parisiense',
      tagline: 'Boudoir de Alta Costura com Vista da Torre Eiffel',
      file: 'assets/backgrounds/paris_penthouse.jpg',
      themeColor: '#E6D3C2',
      icon: '🗼'
    },
    {
      id: 'royal_ballroom',
      name: 'Salão de Baile Real de Mônaco',
      tagline: 'Lustres de Cristal e Paredes Folheadas a Ouro',
      file: 'assets/backgrounds/royal_ballroom.jpg',
      themeColor: '#F5C86C',
      icon: '🏰'
    }
  ],

  magazineCovers: [
    {
      id: 'vogue_monaco',
      title: 'VOGUE',
      subtitle: 'ÉDITION SPÉCIALE MONACO',
      banner: 'A LENDA DA ELEGÂNCIA ETERNA',
      taglines: [
        'ALTA COSTURA: OS SEGREDOS DO GUARDA-ROUPA REAL',
        'GLAMOUR DE HOLLYWOOD NA RIVIERA',
        'EXCLUSIVO: O LOOK MAIS DESEJADO DA TEMPORADA'
      ],
      goldAccent: true
    },
    {
      id: 'lofficiel',
      title: "L'OFFICIEL",
      subtitle: 'DE LA COUTURE ET DU STYLE',
      banner: 'ÍCONE DE BELEZA & DISTINÇÃO',
      taglines: [
        'JOALHERIA REAL: DIAMANTES & PÉROLAS RARAS',
        'O TRIUNFO DA SILHUETA FEMININA',
        'ENTREVISTA COM A MUSA DA ESTAÇÃO'
      ],
      goldAccent: true
    },
    {
      id: 'harpers_bazaar',
      title: 'BAZAAR',
      subtitle: 'ROYAL GLAMOUR ISSUE',
      banner: 'SOBERANA DO TAPETE VERMELHO',
      taglines: [
        'OS DETALHES QUE DEFINEM O VERDADEIRO LUXO',
        'TENDÊNCIAS: DA PASSARELA AO PALÁCIO',
        'PONTUAÇÃO MÁXIMA DA CRÍTICA DE MODA'
      ],
      goldAccent: true
    },
    {
      id: 'vogue_riviera_mystery',
      title: 'VOGUE',
      subtitle: 'ÉDITION SECRÈTE DE LA RIVIERA',
      banner: 'A DAMA DO MISTÉRIO DE MÔNACO',
      taglines: [
        'A LENDA DA SAFIRA PERDIDA: O TRIUNFO DE GREYCE',
        'ALTA COSTURA SOB O LUAR DO MEDITERRÂNEO',
        'CRÍTICA MUNDIAL: A COROAÇÃO DA ELEGÂNCIA'
      ],
      goldAccent: true,
      adventureReward: true
    },
    {
      id: 'none',
      title: '',
      subtitle: '',
      banner: '',
      taglines: [],
      goldAccent: false
    }
  ],

  photoFilters: [
    { id: 'normal', name: 'Natural Puro', filter: 'none' },
    { id: 'golden_hour', name: 'Luz Dourada', filter: 'sepia(0.2) saturate(1.3) contrast(1.05) brightness(1.03)' },
    { id: 'vintage_50s', name: 'Vintage 1955', filter: 'sepia(0.45) contrast(1.1) brightness(0.96) hue-rotate(-10deg)' },
    { id: 'film_noir', name: 'Film Noir P&B', filter: 'grayscale(1) contrast(1.3) brightness(0.95)' },
    { id: 'haute_glow', name: 'Glow Editorial', filter: 'brightness(1.08) contrast(1.02) saturate(1.15)' }
  ],

  criticsQuotes: [
    {
      minScore: 9.5,
      title: 'Perfeição Absoluta da Alta Costura!',
      status: 'Ícone Eterno da Elegância',
      quote: '“Uma harmonia arrebatadora entre nobreza e cinema. Cada pérola, o caimento do vestido e o porte digno de uma verdadeira princesa de Mônaco. A crítica mundial se curva diante de tanta distinção!”'
    },
    {
      minScore: 8.5,
      title: 'Diva Incontestável do Tapete Vermelho!',
      status: 'Musa da Moda Internacional',
      quote: '“Uma presença magnética que rouba todos os flashes. O equilíbrio entre as cores e os acessórios demonstra um refinamento digno dos grandes ateliês parisienses.”'
    },
    {
      minScore: 7.0,
      title: 'Elegância Charmosa e Radiante!',
      status: 'Estrela em Ascensão',
      quote: '“Um look belíssimo e cheio de personalidade. Com apenas um pequeno toque a mais de ousadia nas joias ou na maquiagem, este visual entrará para os anais da alta moda!”'
    },
    {
      minScore: 5.0,
      title: 'Beleza Espontânea em Construção',
      status: 'Promissora Entusiasta do Estilo',
      quote: '“Há uma graciosidade evidente, mas os críticos recomendam experimentar novas combinações de joias ou uma paleta de cores mais contrastante para atingir o topo!”'
    }
  ]
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = GAME_DATA;
}
