window.PG2 = window.PG2 || {};

window.PG2.BIKES = [
  {
    id: 'cg160',
    name: 'CG 160 Titan',
    subtitle: '162cc • Monocilíndrica • Rainha do Grau',
    className: 'STREET 160CC',
    price: 0,
    style: 'street',
    cylinders: 1,
    gears: 5,
    gearRatios: [0, 3.05, 2.05, 1.48, 1.15, 0.94],
    finalDrive: 3.1,
    idleRpm: 1400,
    redlineRpm: 9500,
    maxRpm: 10400,
    maxSpeedKmh: 138,
    enginePower: 1.0,
    wheelieTorque: 1.12,
    wheelieControl: 1.15,
    mass: 117,
    wheelbase: 1.32,
    seatHeight: 0.79,
    forkLength: 0.74,
    frontWheelR: 0.30,
    rearWheelR: 0.30,
    rearTireW: 0.11,
    frontTireW: 0.09,
    defaultColor: '#d91e26',
    stats: { power: 42, torque: 68, control: 95 }
  },
  {
    id: 'xre300',
    name: 'XRE 300 Sahara',
    subtitle: '291cc • Trail Alta • Suspensão Longa',
    className: 'TRAIL 300CC',
    price: 3500,
    style: 'trail',
    cylinders: 1,
    gears: 5,
    gearRatios: [0, 3.15, 2.1, 1.5, 1.16, 0.95],
    finalDrive: 3.0,
    idleRpm: 1350,
    redlineRpm: 9000,
    maxRpm: 9800,
    maxSpeedKmh: 158,
    enginePower: 1.25,
    wheelieTorque: 1.32,
    wheelieControl: 1.05,
    mass: 148,
    wheelbase: 1.42,
    seatHeight: 0.87,
    forkLength: 0.90,
    frontWheelR: 0.34,
    rearWheelR: 0.31,
    rearTireW: 0.13,
    frontTireW: 0.095,
    defaultColor: '#1b6be0',
    stats: { power: 58, torque: 84, control: 88 }
  },
  {
    id: 'xj6',
    name: 'XJ6 N',
    subtitle: '600cc • 4 Cilindros • Ronco Clássico',
    className: 'NAKED 600CC',
    price: 9500,
    style: 'naked',
    cylinders: 4,
    gears: 6,
    gearRatios: [0, 2.85, 2.08, 1.62, 1.34, 1.15, 1.0],
    finalDrive: 2.85,
    idleRpm: 1300,
    redlineRpm: 12000,
    maxRpm: 13200,
    maxSpeedKmh: 224,
    enginePower: 1.65,
    wheelieTorque: 1.36,
    wheelieControl: 0.96,
    mass: 205,
    wheelbase: 1.44,
    seatHeight: 0.80,
    forkLength: 0.78,
    frontWheelR: 0.31,
    rearWheelR: 0.31,
    rearTireW: 0.17,
    frontTireW: 0.12,
    defaultColor: '#f2f4f8',
    stats: { power: 82, torque: 80, control: 80 }
  },
  {
    id: 'hornet',
    name: 'CB 600F Hornet',
    subtitle: '600cc • 4 Cilindros • Corte Nervoso',
    className: 'NAKED 600CC',
    price: 15000,
    style: 'naked',
    cylinders: 4,
    gears: 6,
    gearRatios: [0, 2.9, 2.12, 1.65, 1.36, 1.16, 1.01],
    finalDrive: 2.8,
    idleRpm: 1350,
    redlineRpm: 13000,
    maxRpm: 14200,
    maxSpeedKmh: 242,
    enginePower: 1.88,
    wheelieTorque: 1.50,
    wheelieControl: 0.92,
    mass: 198,
    wheelbase: 1.43,
    seatHeight: 0.80,
    forkLength: 0.78,
    frontWheelR: 0.31,
    rearWheelR: 0.31,
    rearTireW: 0.18,
    frontTireW: 0.125,
    defaultColor: '#e6b800',
    stats: { power: 92, torque: 90, control: 78 }
  },
  {
    id: 'gs1250',
    name: 'R 1250 GS Trophy',
    subtitle: '1254cc • Big Trail Boxer • Rainha da Avenida',
    className: 'BIG TRAIL 1250CC',
    price: 26000,
    style: 'bigtrail',
    cylinders: 2,
    gears: 6,
    gearRatios: [0, 2.7, 1.98, 1.54, 1.26, 1.07, 0.92],
    finalDrive: 2.75,
    idleRpm: 1150,
    redlineRpm: 9000,
    maxRpm: 9800,
    maxSpeedKmh: 232,
    enginePower: 2.05,
    wheelieTorque: 1.62,
    wheelieControl: 1.02,
    mass: 249,
    wheelbase: 1.51,
    seatHeight: 0.88,
    forkLength: 0.88,
    frontWheelR: 0.33,
    rearWheelR: 0.31,
    rearTireW: 0.175,
    frontTireW: 0.125,
    defaultColor: '#132f7a',
    stats: { power: 98, torque: 100, control: 86 }
  }
];

window.PG2.PAINTS = [
  { name: 'Vermelho Ferrari', hex: '#d91e26', metalness: 0.55, roughness: 0.22 },
  { name: 'Preto Black Piano', hex: '#14171e', metalness: 0.65, roughness: 0.16 },
  { name: 'Azul Metálico', hex: '#1859d6', metalness: 0.62, roughness: 0.20 },
  { name: 'Amarelo Hornet', hex: '#efb810', metalness: 0.50, roughness: 0.22 },
  { name: 'Branco Pérola', hex: '#eef2f7', metalness: 0.28, roughness: 0.18 },
  { name: 'Verde Kawasaki', hex: '#28c42d', metalness: 0.48, roughness: 0.22 },
  { name: 'Laranja Repsol', hex: '#ff5500', metalness: 0.52, roughness: 0.20 },
  { name: 'Cinza Nardo', hex: '#6c7582', metalness: 0.25, roughness: 0.32 },
  { name: 'Roxo Camaleão', hex: '#6e23c9', metalness: 0.72, roughness: 0.18 }
];

window.PG2.EXHAUSTS = [
  { id: 'stock', name: 'Original (Silencioso)', price: 0, volume: 0.75, rasp: 0.2, popChance: 0.15 },
  { id: 'fortuna', name: 'Esportivo Estralador', price: 800, volume: 0.95, rasp: 0.65, popChance: 0.55 },
  { id: 'diretao', name: 'Só o Cano (Diretão + Fogo)', price: 1800, volume: 1.12, rasp: 1.0, popChance: 0.95 }
];

window.PG2.STORAGE_KEY = 'projeto_grau_2_save_v1';

window.PG2.loadSave = function () {
  const defaults = {
    money: 1500,
    bestScore: 0,
    ownedBikes: ['cg160'],
    ownedExhausts: ['stock'],
    selectedBike: 'cg160',
    paintHex: '#d91e26',
    exhaustId: 'fortuna',
    mirrors: false,
    plateUp: true,
    mode: 'avenida',
    timeOfDay: 'sunset',
    gearbox: 'auto'
  };
  try {
    const raw = localStorage.getItem(window.PG2.STORAGE_KEY);
    if (!raw) {
      defaults.ownedExhausts = ['stock', 'fortuna'];
      return defaults;
    }
    const parsed = JSON.parse(raw);
    const merged = Object.assign(defaults, parsed);
    if (!Array.isArray(merged.ownedBikes) || merged.ownedBikes.length === 0) merged.ownedBikes = ['cg160'];
    if (!Array.isArray(merged.ownedExhausts)) merged.ownedExhausts = ['stock', 'fortuna'];
    return merged;
  } catch (e) {
    defaults.ownedExhausts = ['stock', 'fortuna'];
    return defaults;
  }
};

window.PG2.saveGame = function (state) {
  try {
    localStorage.setItem(window.PG2.STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // ignore quota/private mode errors
  }
};

window.PG2.getBikeById = function (id) {
  return window.PG2.BIKES.find(b => b.id === id) || window.PG2.BIKES[0];
};

window.PG2.getExhaustById = function (id) {
  return window.PG2.EXHAUSTS.find(e => e.id === id) || window.PG2.EXHAUSTS[0];
};
