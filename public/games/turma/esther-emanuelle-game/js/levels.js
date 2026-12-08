/**
 * BlockParkour 3D - Design das Fases (Levels)
 * 5 fases divertidas, progressivas e cheias de obstáculos e mecânicas variadas.
 */

export const LEVELS = [
  // ==========================================
  // FASE 1: PRIMEIROS PASSOS NAS NUVENS
  // ==========================================
  {
    id: 1,
    name: "Primeiros Passos nas Nuvens",
    subtitle: "Aprenda a pular entre as ilhas flutuantes",
    parTime: 35, // segundos para 3 estrelas
    spawn: [0, 2, 0],
    blocks: [
      // Plataforma inicial
      { pos: [0, 0, 0], size: [4, 1, 4], type: 'GRASS' },
      
      // Passos simples de aquecimento
      { pos: [0, 0, -5], size: [2, 1, 2], type: 'GRASS' },
      { pos: [0, 0.5, -9], size: [2, 1, 2], type: 'GRASS' },
      { pos: [3, 1, -12], size: [2, 1, 2], type: 'WOOD' },
      { pos: [6, 1.5, -12], size: [2, 1, 2], type: 'WOOD' },
      
      // Mini ponte de pedra
      { pos: [10, 2, -12], size: [2, 1, 2], type: 'STONE' },
      { pos: [14, 2, -12], size: [2, 1, 2], type: 'STONE' },

      // Checkpoint 1
      { pos: [18, 2, -12], size: [3, 1, 3], type: 'CHECKPOINT', checkpointId: 1 },

      // Salto com bloco de mola (BOUNCE)
      { pos: [23, 2, -12], size: [2, 1, 2], type: 'BOUNCE' },

      // Plataforma alta alcançada pela mola
      { pos: [29, 7, -12], size: [4, 1, 4], type: 'GRASS' },
      
      // Descida e reta final
      { pos: [35, 6, -12], size: [2, 1, 2], type: 'STONE' },
      { pos: [39, 5, -12], size: [2, 1, 2], type: 'STONE' },
      { pos: [43, 4, -12], size: [2, 1, 2], type: 'WOOD' },

      // Meta Final (GOAL)
      { pos: [49, 4, -12], size: [5, 1, 5], type: 'GOAL' }
    ],
    collectibles: [
      { pos: [0, 1.8, -5] },
      { pos: [6, 3.2, -12] },
      { pos: [23, 5.5, -12] },
      { pos: [29, 8.8, -12] },
      { pos: [39, 6.8, -12] }
    ]
  },

  // ==========================================
  // FASE 2: PLATAFORMAS MÓVEIS E MOLAS
  // ==========================================
  {
    id: 2,
    name: "Plataformas Móveis e Molas",
    subtitle: "Sincronize o tempo nos blocos voadores",
    parTime: 45,
    spawn: [0, 2, 0],
    blocks: [
      // Início
      { pos: [0, 0, 0], size: [4, 1, 4], type: 'NEON_CYAN' },

      // Plataforma que se move no eixo X
      { pos: [0, 0, -6], size: [2.5, 0.8, 2.5], type: 'STONE',
        moving: { axis: 'x', distance: 4.5, speed: 2.2 } },

      // Ilha de descanso
      { pos: [0, 1, -13], size: [3, 1, 3], type: 'GRASS' },

      // Plataforma que se move no eixo Z
      { pos: [0, 1.5, -19], size: [2.5, 0.8, 2.5], type: 'STONE',
        moving: { axis: 'z', distance: 3.5, speed: 2.0 } },

      // Checkpoint 1
      { pos: [0, 2, -26], size: [3.5, 1, 3.5], type: 'CHECKPOINT', checkpointId: 1 },

      // Sequência de Molas Duplas
      { pos: [0, 2, -32], size: [2, 1, 2], type: 'BOUNCE' },
      { pos: [0, 8, -39], size: [2.5, 1, 2.5], type: 'BOUNCE' },
      { pos: [0, 15, -46], size: [4, 1, 4], type: 'NEON_PURPLE' },

      // Checkpoint 2
      { pos: [6, 15, -46], size: [3, 1, 3], type: 'CHECKPOINT', checkpointId: 2 },

      // Elevador vertical (Eixo Y)
      { pos: [12, 15, -46], size: [2.5, 0.8, 2.5], type: 'STONE',
        moving: { axis: 'y', distance: 5.0, speed: 2.5 } },

      // Passarelas altas de gelo
      { pos: [18, 21, -46], size: [2, 1, 2], type: 'ICE' },
      { pos: [22, 21, -46], size: [2, 1, 2], type: 'ICE' },
      { pos: [26, 21, -46], size: [2, 1, 2], type: 'ICE' },

      // Chegada triunfal
      { pos: [33, 21, -46], size: [5, 1, 5], type: 'GOAL' }
    ],
    collectibles: [
      { pos: [0, 3.5, -13] },
      { pos: [0, 11.5, -39] },
      { pos: [0, 17.0, -46] },
      { pos: [12, 23.0, -46] },
      { pos: [24, 23.0, -46] }
    ]
  },

  // ==========================================
  // FASE 3: O CAMINHO INSTÁVEL & NITRO
  // ==========================================
  {
    id: 3,
    name: "O Caminho Instável & Nitro",
    subtitle: "Pise rápido antes que os blocos caiam!",
    parTime: 40,
    spawn: [0, 2, 0],
    blocks: [
      { pos: [0, 0, 0], size: [4, 1, 4], type: 'GRASS' },

      // Trilho de blocos quebradiços (CRUMBLE)
      { pos: [0, 0, -4], size: [1.8, 0.8, 1.8], type: 'CRUMBLE' },
      { pos: [0, 0.5, -8], size: [1.8, 0.8, 1.8], type: 'CRUMBLE' },
      { pos: [0, 1.0, -12], size: [1.8, 0.8, 1.8], type: 'CRUMBLE' },

      // Checkpoint 1
      { pos: [0, 1.5, -16], size: [3, 1, 3], type: 'CHECKPOINT', checkpointId: 1 },

      // Bloco NITRO BOOSTER (Lança o jogador em alta velocidade)
      { pos: [0, 1.5, -20], size: [2, 1, 3], type: 'BOOST' },

      // Pouso distante após o nitro
      { pos: [0, 3, -33], size: [4, 1, 4], type: 'ICE' },

      // Desafio em Zigue-zague com blocos quebradiços
      { pos: [4, 3, -37], size: [1.8, 0.8, 1.8], type: 'CRUMBLE' },
      { pos: [0, 3.5, -41], size: [1.8, 0.8, 1.8], type: 'CRUMBLE' },
      { pos: [-4, 4, -45], size: [1.8, 0.8, 1.8], type: 'CRUMBLE' },

      // Checkpoint 2
      { pos: [-4, 4.5, -50], size: [3.5, 1, 3.5], type: 'CHECKPOINT', checkpointId: 2 },

      // Salto triplo com mola e nitro combinado
      { pos: [-4, 4.5, -55], size: [2, 1, 2], type: 'BOUNCE' },
      { pos: [-4, 10.5, -62], size: [2, 1, 3], type: 'BOOST' },
      { pos: [-4, 12, -75], size: [3, 1, 3], type: 'WOOD' },

      // Meta Final
      { pos: [-4, 12, -82], size: [5, 1, 5], type: 'GOAL' }
    ],
    collectibles: [
      { pos: [0, 2.5, -8] },
      { pos: [0, 5.0, -26] },
      { pos: [0, 5.5, -41] },
      { pos: [-4, 8.5, -55] },
      { pos: [-4, 14.0, -75] }
    ]
  },

  // ==========================================
  // FASE 4: A FORTALEZA DO MAGMA
  // ==========================================
  {
    id: 4,
    name: "A Fortaleza do Magma",
    subtitle: "Cuidado! Não encoste na lava ardente",
    parTime: 50,
    spawn: [0, 2, 0],
    blocks: [
      { pos: [0, 0, 0], size: [4, 1, 4], type: 'STONE' },

      // Mar de lava perigoso abaixo
      { pos: [0, -1.5, -12], size: [14, 0.8, 18], type: 'LAVA' },

      // Pilares seguros finos cruzando a lava
      { pos: [0, 0.5, -5], size: [1.6, 1.5, 1.6], type: 'STONE' },
      { pos: [2.5, 1.0, -9], size: [1.6, 1.5, 1.6], type: 'STONE' },
      { pos: [-2.5, 1.5, -13], size: [1.6, 1.5, 1.6], type: 'STONE' },
      { pos: [0, 2.0, -17], size: [1.6, 1.5, 1.6], type: 'STONE' },

      // Checkpoint 1
      { pos: [0, 2.5, -23], size: [3.5, 1, 3.5], type: 'CHECKPOINT', checkpointId: 1 },

      // Plataforma móvel deslizando sobre lava
      { pos: [0, 2.5, -29], size: [2.5, 0.6, 2.5], type: 'STONE',
        moving: { axis: 'x', distance: 5.0, speed: 2.8 } },
      
      { pos: [0, -1.5, -34], size: [16, 0.8, 18], type: 'LAVA' },

      // Segunda plataforma móvel com eixo Z
      { pos: [0, 3.0, -36], size: [2.5, 0.6, 2.5], type: 'STONE',
        moving: { axis: 'z', distance: 3.5, speed: 2.4 } },

      // Checkpoint 2
      { pos: [0, 3.5, -44], size: [3.5, 1, 3.5], type: 'CHECKPOINT', checkpointId: 2 },

      // Rampa de lava com trampolim super salto
      { pos: [0, 3.5, -49], size: [2, 1, 2], type: 'BOUNCE' },
      { pos: [0, -1.0, -56], size: [12, 0.8, 14], type: 'LAVA' },

      // Plataforma no alto da fortaleza
      { pos: [0, 9.5, -58], size: [3, 1, 3], type: 'STONE' },

      // Corredor de precisão
      { pos: [4, 10, -58], size: [1.5, 1, 1.5], type: 'CRUMBLE' },
      { pos: [8, 10.5, -58], size: [1.5, 1, 1.5], type: 'CRUMBLE' },
      { pos: [12, 11, -58], size: [1.5, 1, 1.5], type: 'STONE' },

      // Grande Portal Final
      { pos: [18, 11, -58], size: [5, 1, 5], type: 'GOAL' }
    ],
    collectibles: [
      { pos: [0, 2.5, -5] },
      { pos: [-2.5, 3.5, -13] },
      { pos: [0, 5.0, -29] },
      { pos: [0, 13.0, -53] },
      { pos: [8, 12.5, -58] }
    ]
  },

  // ==========================================
  // FASE 5: A GRANDE TORRE DO CÉU
  // ==========================================
  {
    id: 5,
    name: "A Grande Torre do Céu",
    subtitle: "A escalada máxima dos mestres do parkour!",
    parTime: 65,
    spawn: [0, 2, 0],
    blocks: [
      // Base da torre monumental
      { pos: [0, 0, 0], size: [5, 1, 5], type: 'NEON_PURPLE' },

      // Espiral de subida ao redor da torre
      { pos: [4, 1.2, 0], size: [2, 0.8, 2], type: 'NEON_CYAN' },
      { pos: [4, 2.4, -4], size: [2, 0.8, 2], type: 'STONE' },
      { pos: [0, 3.6, -5], size: [2, 0.8, 2], type: 'CRUMBLE' },
      { pos: [-4, 4.8, -4], size: [2, 0.8, 2], type: 'STONE' },
      { pos: [-5, 6.0, 0], size: [2, 0.8, 2], type: 'CRUMBLE' },
      { pos: [-4, 7.2, 4], size: [2, 0.8, 2], type: 'STONE' },

      // Checkpoint 1 (1º Andar da Torre)
      { pos: [0, 8.0, 5], size: [3.5, 1, 3.5], type: 'CHECKPOINT', checkpointId: 1 },

      // Elevador externo desafiador
      { pos: [0, 8.5, 10], size: [2.5, 0.6, 2.5], type: 'STONE',
        moving: { axis: 'y', distance: 6.0, speed: 2.5 } },

      // Pouso 2º Andar
      { pos: [0, 15.0, 10], size: [3, 1, 3], type: 'NEON_CYAN' },

      // Salto com Super Mola
      { pos: [0, 15.0, 5], size: [2, 1, 2], type: 'BOUNCE' },

      // Checkpoint 2 (3º Andar)
      { pos: [0, 21.5, -2], size: [4, 1, 4], type: 'CHECKPOINT', checkpointId: 2 },

      // Ponte movediça com blocos que desmoronam
      { pos: [0, 21.5, -7], size: [1.8, 0.8, 1.8], type: 'CRUMBLE' },
      { pos: [0, 22.0, -11], size: [1.8, 0.8, 1.8], type: 'CRUMBLE' },
      { pos: [0, 22.5, -15], size: [1.8, 0.8, 1.8], type: 'CRUMBLE' },

      // Bloco NITRO para o salto supremo
      { pos: [0, 23.0, -20], size: [2, 1, 3], type: 'BOOST' },

      // Plataforma flutuante distante
      { pos: [0, 24.5, -34], size: [4, 1, 4], type: 'ICE' },

      // Checkpoint 3
      { pos: [0, 24.5, -40], size: [3.5, 1, 3.5], type: 'CHECKPOINT', checkpointId: 3 },

      // Último elevador orbital
      { pos: [6, 25.0, -40], size: [2.5, 0.6, 2.5], type: 'STONE',
        moving: { axis: 'x', distance: 4.5, speed: 2.8 } },

      // O Topo Supremo dos Deuses do Parkour
      { pos: [14, 27.0, -40], size: [6, 1, 6], type: 'GOAL' }
    ],
    collectibles: [
      { pos: [4, 4.0, -4] },
      { pos: [-4, 9.0, 4] },
      { pos: [0, 12.0, 10] },
      { pos: [0, 18.0, 5] },
      { pos: [0, 24.0, -11] },
      { pos: [0, 27.0, -27] },
      { pos: [10, 29.0, -40] }
    ]
  }
];
