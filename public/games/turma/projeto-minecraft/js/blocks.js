/**
 * Definição dos Blocos do Minecraft
 * Mapeamento de IDs, propriedades físicas, sonoras e materiais do Three.js
 */

const BLOCKS = {
  AIR: 0,
  GRASS: 1,
  DIRT: 2,
  STONE: 3,
  COBBLESTONE: 4,
  OAK_LOG: 5,
  OAK_LEAVES: 6,
  OAK_PLANKS: 7,
  SAND: 8,
  GLASS: 9,
  BRICKS: 10,
  DIAMOND_ORE: 11,
  GOLD_ORE: 12,
  IRON_ORE: 13,
  TNT: 14,
  BOOKSHELF: 15,
  CRAFTING_TABLE: 16,
  BEDROCK: 17,
  WATER: 18,
  TORCH: 19,
  DIAMOND_SWORD: 20,
  IRON_SWORD: 21,
  DIAMOND_PICKAXE: 22
};

class BlockManager {
  constructor(textureGen) {
    this.textureGen = textureGen;
    this.textures = textureGen.loadAllTextures();
    this.materials = {};
    this.definitions = {};
    this.initDefinitions();
    this.initMaterials();
  }

  // Cria material Three.js Lambert (com suporte a luz solar e tochas)
  createMaterial(textureKey, options = {}) {
    const tex = this.textures[textureKey];
    return new THREE.MeshLambertMaterial({
      map: tex,
      transparent: options.transparent || false,
      opacity: options.opacity !== undefined ? options.opacity : 1.0,
      alphaTest: options.alphaTest || 0.0,
      side: options.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
      roughness: 0.9,
      ...options
    });
  }

  initDefinitions() {
    this.definitions[BLOCKS.GRASS] = {
      id: BLOCKS.GRASS,
      name: 'Bloco de Grama',
      category: 'nature',
      faces: {
        top: 'grass_top',
        bottom: 'dirt',
        side: 'grass_side'
      },
      sound: 'grass',
      transparent: false,
      solid: true,
      color: 0x5b8c32
    };

    this.definitions[BLOCKS.DIRT] = {
      id: BLOCKS.DIRT,
      name: 'Terra',
      category: 'nature',
      faces: {
        all: 'dirt'
      },
      sound: 'dirt',
      transparent: false,
      solid: true,
      color: 0x866043
    };

    this.definitions[BLOCKS.STONE] = {
      id: BLOCKS.STONE,
      name: 'Pedra',
      category: 'build',
      faces: {
        all: 'stone'
      },
      sound: 'stone',
      transparent: false,
      solid: true,
      color: 0x737373
    };

    this.definitions[BLOCKS.COBBLESTONE] = {
      id: BLOCKS.COBBLESTONE,
      name: 'Pedregulho',
      category: 'build',
      faces: {
        all: 'cobblestone'
      },
      sound: 'stone',
      transparent: false,
      solid: true,
      color: 0x666666
    };

    this.definitions[BLOCKS.OAK_LOG] = {
      id: BLOCKS.OAK_LOG,
      name: 'Tronco de Carvalho',
      category: 'nature',
      faces: {
        top: 'log_top',
        bottom: 'log_top',
        side: 'log_side'
      },
      sound: 'wood',
      transparent: false,
      solid: true,
      color: 0x674a29
    };

    this.definitions[BLOCKS.OAK_LEAVES] = {
      id: BLOCKS.OAK_LEAVES,
      name: 'Folhas de Carvalho',
      category: 'nature',
      faces: {
        all: 'leaves'
      },
      sound: 'grass',
      transparent: true,
      alphaTest: 0.3,
      solid: true,
      color: 0x3f8224
    };

    this.definitions[BLOCKS.OAK_PLANKS] = {
      id: BLOCKS.OAK_PLANKS,
      name: 'Tábuas de Madeira',
      category: 'build',
      faces: {
        all: 'planks'
      },
      sound: 'wood',
      transparent: false,
      solid: true,
      color: 0xb8874b
    };

    this.definitions[BLOCKS.SAND] = {
      id: BLOCKS.SAND,
      name: 'Areia',
      category: 'nature',
      faces: {
        all: 'sand'
      },
      sound: 'sand',
      transparent: false,
      solid: true,
      color: 0xd6c78a
    };

    this.definitions[BLOCKS.GLASS] = {
      id: BLOCKS.GLASS,
      name: 'Vidro',
      category: 'build',
      faces: {
        all: 'glass'
      },
      sound: 'glass',
      transparent: true,
      opacity: 0.6,
      solid: true,
      color: 0xd0f0fd
    };

    this.definitions[BLOCKS.BRICKS] = {
      id: BLOCKS.BRICKS,
      name: 'Tijolos',
      category: 'build',
      faces: {
        all: 'bricks'
      },
      sound: 'stone',
      transparent: false,
      solid: true,
      color: 0x9e3f2c
    };

    this.definitions[BLOCKS.DIAMOND_ORE] = {
      id: BLOCKS.DIAMOND_ORE,
      name: 'Minério de Diamante',
      category: 'ores',
      faces: {
        all: 'diamond_ore'
      },
      sound: 'stone',
      transparent: false,
      solid: true,
      color: 0x4dedf4
    };

    this.definitions[BLOCKS.GOLD_ORE] = {
      id: BLOCKS.GOLD_ORE,
      name: 'Minério de Ouro',
      category: 'ores',
      faces: {
        all: 'gold_ore'
      },
      sound: 'stone',
      transparent: false,
      solid: true,
      color: 0xfae343
    };

    this.definitions[BLOCKS.IRON_ORE] = {
      id: BLOCKS.IRON_ORE,
      name: 'Minério de Ferro',
      category: 'ores',
      faces: {
        all: 'iron_ore'
      },
      sound: 'stone',
      transparent: false,
      solid: true,
      color: 0xd1ab8a
    };

    this.definitions[BLOCKS.TNT] = {
      id: BLOCKS.TNT,
      name: 'TNT Dinamite',
      category: 'ores',
      faces: {
        top: 'tnt_top',
        bottom: 'tnt_bottom',
        side: 'tnt_side'
      },
      sound: 'tnt',
      transparent: false,
      solid: true,
      isTNT: true,
      color: 0xd63424
    };

    this.definitions[BLOCKS.BOOKSHELF] = {
      id: BLOCKS.BOOKSHELF,
      name: 'Estante de Livros',
      category: 'build',
      faces: {
        top: 'planks',
        bottom: 'planks',
        side: 'bookshelf'
      },
      sound: 'wood',
      transparent: false,
      solid: true,
      color: 0x8a5d2b
    };

    this.definitions[BLOCKS.CRAFTING_TABLE] = {
      id: BLOCKS.CRAFTING_TABLE,
      name: 'Bancada de Trabalho',
      category: 'build',
      faces: {
        top: 'crafting_top',
        bottom: 'planks',
        side: 'crafting_side'
      },
      sound: 'wood',
      transparent: false,
      solid: true,
      color: 0xa0743b
    };

    this.definitions[BLOCKS.BEDROCK] = {
      id: BLOCKS.BEDROCK,
      name: 'Rocha Matriz (Bedrock)',
      category: 'ores',
      faces: {
        all: 'bedrock'
      },
      sound: 'stone',
      transparent: false,
      solid: true,
      unbreakable: true,
      color: 0x181818
    };

    this.definitions[BLOCKS.WATER] = {
      id: BLOCKS.WATER,
      name: 'Água',
      category: 'nature',
      faces: {
        all: 'water'
      },
      sound: 'water',
      transparent: true,
      opacity: 0.65,
      solid: false,
      color: 0x2e6fbb
    };

    this.definitions[BLOCKS.TORCH] = {
      id: BLOCKS.TORCH,
      name: 'Tocha Iluminadora',
      category: 'ores',
      faces: {
        all: 'torch'
      },
      sound: 'wood',
      transparent: true,
      alphaTest: 0.5,
      solid: false,
      isLightSource: true,
      color: 0xffaa00
    };

    this.definitions[BLOCKS.DIAMOND_SWORD] = {
      id: BLOCKS.DIAMOND_SWORD,
      name: 'Espada de Diamante',
      category: 'ores',
      faces: {
        all: 'diamond_sword'
      },
      sound: 'wood',
      transparent: true,
      alphaTest: 0.1,
      solid: false,
      isWeapon: true,
      damage: 9,
      color: 0x4dedf4
    };

    this.definitions[BLOCKS.IRON_SWORD] = {
      id: BLOCKS.IRON_SWORD,
      name: 'Espada de Ferro',
      category: 'build',
      faces: {
        all: 'iron_sword'
      },
      sound: 'wood',
      transparent: true,
      alphaTest: 0.1,
      solid: false,
      isWeapon: true,
      damage: 6,
      color: 0xd8d8d8
    };

    this.definitions[BLOCKS.DIAMOND_PICKAXE] = {
      id: BLOCKS.DIAMOND_PICKAXE,
      name: 'Picareta de Diamante 3D',
      category: 'ores',
      faces: {
        all: 'diamond_pickaxe'
      },
      sound: 'stone',
      transparent: true,
      alphaTest: 0.1,
      solid: false,
      isTool: true,
      toolType: 'pickaxe',
      miningSpeed: 4.0,
      damage: 5,
      color: 0x4dedf4
    };
  }

  // Inicializa array de 6 materiais para cada tipo de bloco: [+X, -X, +Y, -Y, +Z, -Z]
  initMaterials() {
    for (const id in this.definitions) {
      const def = this.definitions[id];
      const opt = {
        transparent: def.transparent,
        opacity: def.opacity,
        alphaTest: def.alphaTest
      };

      let px, nx, py, ny, pz, nz;
      if (def.faces.all) {
        px = nx = py = ny = pz = nz = def.faces.all;
      } else {
        py = def.faces.top;
        ny = def.faces.bottom;
        px = nx = pz = nz = def.faces.side;
      }

      this.materials[id] = [
        this.createMaterial(px, opt), // +X right
        this.createMaterial(nx, opt), // -X left
        this.createMaterial(py, opt), // +Y top
        this.createMaterial(ny, opt), // -Y bottom
        this.createMaterial(pz, opt), // +Z front
        this.createMaterial(nz, opt)  // -Z back
      ];
    }
  }

  getDefinition(blockId) {
    return this.definitions[blockId] || null;
  }

  getMaterials(blockId) {
    return this.materials[blockId] || null;
  }

  getIconDataURL(blockId) {
    const def = this.definitions[blockId];
    if (!def) return '';
    const key = def.faces.side || def.faces.top || def.faces.all;
    return this.textures[key + '_dataURL'] || '';
  }
}

window.BLOCKS = BLOCKS;
window.BlockManager = BlockManager;
