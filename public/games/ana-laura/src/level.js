window.Parkour = window.Parkour || {};

window.Parkour.Levels = (() => {
  const COURSES = [
    {
      id: 'rooftop',
      name: 'FASE 1: ROOFTOP RUN',
      shortName: 'Rooftop Run',
      difficulty: 'FÁCIL',
      desc: 'Aprenda saltos, slide por baixo de barreiras, wall-run e jump pads.',
      skyColor: 0x8ecae6,
      fogColor: 0xa8dadc,
      ambientColor: 0xffffff,
      spawn: { x: 0, y: 2, z: 0, yaw: 0 },
      fallY: -18,
      blocks: [
        // Start platform
        { x: 0, y: 0, z: 0, w: 8, h: 2, d: 14, type: 'platform', accent: true },
        // Gap 1 (5m gap)
        { x: 0, y: 0.5, z: -14, w: 7, h: 2, d: 10, type: 'platform' },
        // Slide barrier on platform 2 (bottom at y=2.55 -> top of platform is y=1.5, clearance = 1.05m)
        { x: 0, y: 3.3, z: -14, w: 7, h: 1.5, d: 1.2, type: 'hazard' },
        // Gap 2 -> Wall run section
        { x: 0, y: 1, z: -28, w: 6, h: 2, d: 10, type: 'platform', accent: true },
        // Wall-run right wall spanning z=-33 to z=-49
        { x: 4.5, y: 4, z: -41, w: 1.2, h: 7, d: 16, type: 'wallrun' },
        // Landing after wall-run
        { x: 0, y: 1.5, z: -55, w: 8, h: 2, d: 10, type: 'platform', accent: true },
        // Boost pad platform
        { x: 0, y: 1.5, z: -68, w: 6, h: 2, d: 8, type: 'platform' },
        { x: 0, y: 2.6, z: -70, w: 3, h: 0.3, d: 3, type: 'boost', power: 19 },
        // High landing after boost
        { x: 0, y: 6.5, z: -86, w: 9, h: 2, d: 12, type: 'platform', accent: true },
        // Stepping stones
        { x: -3.5, y: 7, z: -98, w: 4.5, h: 2, d: 6, type: 'platform' },
        { x: 3.5, y: 7.5, z: -108, w: 4.5, h: 2, d: 6, type: 'platform' },
        // Finish platform
        { x: 0, y: 8, z: -124, w: 10, h: 2, d: 14, type: 'platform', accent: true },
      ],
      checkpoints: [
        { x: 0, y: 2.0, z: -26 },
        { x: 0, y: 2.5, z: -55 },
        { x: 0, y: 7.5, z: -85 },
      ],
      finish: { x: 0, y: 9.0, z: -127 },
    },

    {
      id: 'canyon',
      name: 'FASE 2: NEON CANYON',
      shortName: 'Neon Canyon',
      difficulty: 'MÉDIO',
      desc: 'Wall-runs encadeados, saltos com Air Dash e velocidade constante.',
      skyColor: 0x0f172a,
      fogColor: 0x1e1b4b,
      ambientColor: 0xc7d2fe,
      spawn: { x: 0, y: 2, z: 0, yaw: 0 },
      fallY: -20,
      blocks: [
        // Start
        { x: 0, y: 0, z: 0, w: 7, h: 2, d: 12, type: 'platform', accent: true },
        // Wall-run 1 (Left)
        { x: -4.2, y: 3.5, z: -14, w: 1.2, h: 7, d: 15, type: 'wallrun' },
        // Wall-run 2 (Right - chain jump!)
        { x: 4.2, y: 4.5, z: -29, w: 1.2, h: 7, d: 15, type: 'wallrun' },
        // Mid landing
        { x: 0, y: 2.5, z: -43, w: 7, h: 2, d: 10, type: 'platform', accent: true },
        // Air Dash Gap (16m gap)
        { x: 0, y: 2.5, z: -64, w: 7, h: 2, d: 12, type: 'platform', accent: true },
        // Double slide corridor
        { x: 0, y: 5.3, z: -62, w: 7, h: 1.5, d: 1.2, type: 'hazard' },
        { x: 0, y: 5.3, z: -67, w: 7, h: 1.5, d: 1.2, type: 'hazard' },
        // Boost pad to upper deck
        { x: 0, y: 3.6, z: -69, w: 3, h: 0.3, d: 3, type: 'boost', power: 21 },
        // Upper deck
        { x: 0, y: 8.5, z: -87, w: 8, h: 2, d: 14, type: 'platform', accent: true },
        // Side-step pillars + wall run
        { x: -5, y: 9, z: -101, w: 4, h: 2, d: 6, type: 'platform' },
        { x: -8.2, y: 12.5, z: -114, w: 1.2, h: 7, d: 16, type: 'wallrun' },
        // Finish
        { x: -3, y: 10, z: -131, w: 10, h: 2, d: 14, type: 'platform', accent: true },
      ],
      checkpoints: [
        { x: 0, y: 3.5, z: -43 },
        { x: 0, y: 3.5, z: -60 },
        { x: 0, y: 9.5, z: -86 },
      ],
      finish: { x: -3, y: 11.0, z: -134 },
    },

    {
      id: 'spire',
      name: 'FASE 3: SKY SPIRE',
      shortName: 'Sky Spire',
      difficulty: 'DIFÍCIL',
      desc: 'Circuito vertical de alta velocidade. Domine cada movimento.',
      skyColor: 0x1e293b,
      fogColor: 0x334155,
      ambientColor: 0xfde68a,
      spawn: { x: 0, y: 2, z: 0, yaw: 0 },
      fallY: -22,
      blocks: [
        // Start runway
        { x: 0, y: 0, z: 0, w: 6, h: 2, d: 16, type: 'platform', accent: true },
        // Boost 1
        { x: 0, y: 1.1, z: -6, w: 3, h: 0.3, d: 3, type: 'boost', power: 18 },
        // Wall-run high right
        { x: 4.5, y: 7.5, z: -21, w: 1.2, h: 8, d: 16, type: 'wallrun' },
        // Wall-run high left
        { x: -4.5, y: 8.5, z: -37, w: 1.2, h: 8, d: 16, type: 'wallrun' },
        // Checkpoint 1 platform
        { x: 0, y: 6, z: -52, w: 7, h: 2, d: 10, type: 'platform', accent: true },
        // Narrow beam + slide
        { x: 0, y: 6.5, z: -65, w: 3.5, h: 2, d: 12, type: 'platform' },
        { x: 0, y: 9.3, z: -65, w: 4, h: 1.5, d: 1.2, type: 'hazard' },
        // Boost 2
        { x: 0, y: 7.6, z: -70, w: 2.8, h: 0.3, d: 2.8, type: 'boost', power: 22 },
        // Mid-air landing
        { x: 0, y: 13.5, z: -88, w: 7, h: 2, d: 10, type: 'platform', accent: true },
        // Diagonal wall-run + Dash
        { x: 5.0, y: 16.5, z: -103, w: 1.2, h: 8, d: 16, type: 'wallrun' },
        { x: 0, y: 14.5, z: -120, w: 6, h: 2, d: 8, type: 'platform' },
        // Final sprint & boost to summit
        { x: 0, y: 15.6, z: -122.5, w: 3, h: 0.3, d: 3, type: 'boost', power: 20 },
        { x: 0, y: 20.5, z: -142, w: 11, h: 2, d: 16, type: 'platform', accent: true },
      ],
      checkpoints: [
        { x: 0, y: 7.0, z: -52 },
        { x: 0, y: 14.5, z: -88 },
        { x: 0, y: 15.5, z: -119 },
      ],
      finish: { x: 0, y: 21.5, z: -146 },
    },

    {
      id: 'sunset',
      name: 'FASE 4: SUNSET CLIFFS',
      shortName: 'Sunset Cliffs',
      difficulty: 'MÉDIO',
      desc: 'Escalada de bordas (Ledge Grab), saltos em zigue-zague e pôr do sol.',
      skyColor: 0xf4a261,
      fogColor: 0xe76f51,
      ambientColor: 0xfff1e6,
      spawn: { x: 0, y: 2, z: 0, yaw: 0 },
      fallY: -20,
      blocks: [
        // Start
        { x: 0, y: 0, z: 0, w: 7, h: 2, d: 12, type: 'platform', accent: true },
        // Ledge Grab step-up 1 (top at y=3.6 -> 2.6m above start top y=1.0, reachable via jump + grab!)
        { x: 0, y: 2.6, z: -12, w: 6, h: 2, d: 8, type: 'platform', accent: true },
        // Ledge Grab step-up 2 (top at y=6.2)
        { x: 0, y: 5.2, z: -22, w: 6, h: 2, d: 8, type: 'platform' },
        // Slide under sunset beam
        { x: 0, y: 8.0, z: -22, w: 6, h: 1.5, d: 1.2, type: 'hazard' },
        // Zig-zag islands
        { x: -5.5, y: 5.5, z: -34, w: 4.5, h: 2, d: 7, type: 'platform' },
        { x: 5.5, y: 6.0, z: -45, w: 4.5, h: 2, d: 7, type: 'platform' },
        { x: 0, y: 6.5, z: -57, w: 7, h: 2, d: 9, type: 'platform', accent: true },
        // Long Wall-run Left
        { x: -4.8, y: 9.5, z: -72, w: 1.2, h: 7, d: 18, type: 'wallrun' },
        // Boost platform
        { x: 0, y: 7.0, z: -87, w: 6, h: 2, d: 8, type: 'platform' },
        { x: 0, y: 8.1, z: -89, w: 3, h: 0.3, d: 3, type: 'boost', power: 20 },
        // High cliff + final Ledge Grab
        { x: 0, y: 12.0, z: -106, w: 7, h: 2, d: 10, type: 'platform', accent: true },
        { x: 0, y: 14.6, z: -119, w: 9, h: 2, d: 14, type: 'platform', accent: true },
      ],
      checkpoints: [
        { x: 0, y: 6.2, z: -24 },
        { x: 0, y: 7.5, z: -57 },
        { x: 0, y: 13.0, z: -106 },
      ],
      finish: { x: 0, y: 15.6, z: -123 },
    },

    {
      id: 'cyber',
      name: 'FASE 5: CYBER TUNNEL',
      shortName: 'Cyber Tunnel',
      difficulty: 'DIFÍCIL',
      desc: 'Velocidade extrema com slides seguidos, wall-jumps e saltos de dash.',
      skyColor: 0x10002b,
      fogColor: 0x240046,
      ambientColor: 0xe0aaff,
      spawn: { x: 0, y: 2, z: 0, yaw: 0 },
      fallY: -22,
      blocks: [
        // Start speedway
        { x: 0, y: 0, z: 0, w: 6, h: 2, d: 16, type: 'platform', accent: true },
        // Triple slide gauntlet
        { x: 0, y: 2.8, z: -3, w: 6, h: 1.5, d: 1.2, type: 'hazard' },
        { x: 0, y: 2.8, z: -7, w: 6, h: 1.5, d: 1.2, type: 'hazard' },
        // Boost out of tunnel
        { x: 0, y: 1.1, z: -7.5, w: 2.8, h: 0.3, d: 2.8, type: 'boost', power: 19 },
        // Wall-run Right -> Left -> Right
        { x: 4.5, y: 7.5, z: -23, w: 1.2, h: 8, d: 16, type: 'wallrun' },
        { x: -4.5, y: 8.5, z: -39, w: 1.2, h: 8, d: 16, type: 'wallrun' },
        { x: 4.5, y: 9.5, z: -55, w: 1.2, h: 8, d: 16, type: 'wallrun' },
        // Checkpoint 1
        { x: 0, y: 7.5, z: -70, w: 7, h: 2, d: 10, type: 'platform', accent: true },
        // Air Dash gap to narrow bridge
        { x: 0, y: 8.0, z: -91, w: 3.5, h: 2, d: 14, type: 'platform' },
        { x: 0, y: 10.8, z: -92, w: 4, h: 1.5, d: 1.2, type: 'hazard' },
        // Boost jump over abyss
        { x: 0, y: 9.1, z: -97, w: 2.8, h: 0.3, d: 2.8, type: 'boost', power: 23 },
        // Checkpoint 2
        { x: 0, y: 15.0, z: -118, w: 7, h: 2, d: 10, type: 'platform', accent: true },
        // Final wall-run + Ledge Grab finish
        { x: -4.8, y: 18.0, z: -133, w: 1.2, h: 8, d: 16, type: 'wallrun' },
        { x: 0, y: 17.5, z: -150, w: 10, h: 2, d: 14, type: 'platform', accent: true },
      ],
      checkpoints: [
        { x: 0, y: 8.5, z: -70 },
        { x: 0, y: 9.0, z: -87 },
        { x: 0, y: 16.0, z: -118 },
      ],
      finish: { x: 0, y: 18.5, z: -154 },
    },

    {
      id: 'titan',
      name: 'FASE 6: TITAN SUMMIT',
      shortName: 'Titan Summit',
      difficulty: 'EXTREMO',
      desc: 'O desafio definitivo: escalada vertical, combos aéreos e precisão máxima.',
      skyColor: 0x023047,
      fogColor: 0x219ebc,
      ambientColor: 0xffffff,
      spawn: { x: 0, y: 2, z: 0, yaw: 0 },
      fallY: -24,
      blocks: [
        // Start
        { x: 0, y: 0, z: 0, w: 6, h: 2, d: 12, type: 'platform', accent: true },
        // Vertical Ledge-Grab Tower
        { x: 0, y: 2.7, z: -10, w: 5, h: 2, d: 6, type: 'platform' },
        { x: 0, y: 5.4, z: -18, w: 5, h: 2, d: 6, type: 'platform' },
        { x: 0, y: 6.5, z: -20, w: 2.8, h: 0.3, d: 2.8, type: 'boost', power: 21 },
        // Sky bridge
        { x: 0, y: 12.0, z: -38, w: 4, h: 2, d: 12, type: 'platform', accent: true },
        { x: 0, y: 14.8, z: -39, w: 4.5, h: 1.5, d: 1.2, type: 'hazard' },
        // Triple alternating wall-run over void
        { x: -5.0, y: 15.5, z: -54, w: 1.2, h: 8, d: 16, type: 'wallrun' },
        { x: 5.0, y: 16.5, z: -70, w: 1.2, h: 8, d: 16, type: 'wallrun' },
        { x: -5.0, y: 17.5, z: -86, w: 1.2, h: 8, d: 16, type: 'wallrun' },
        // Checkpoint 2
        { x: 0, y: 15.0, z: -102, w: 7, h: 2, d: 10, type: 'platform', accent: true },
        // Dash + Double Jump islands
        { x: 6, y: 15.5, z: -119, w: 4, h: 2, d: 6, type: 'platform' },
        { x: -6, y: 16.5, z: -134, w: 4, h: 2, d: 6, type: 'platform' },
        { x: -6, y: 17.6, z: -135.5, w: 2.6, h: 0.3, d: 2.6, type: 'boost', power: 22 },
        // Summit!
        { x: 0, y: 23.0, z: -155, w: 11, h: 2, d: 16, type: 'platform', accent: true },
      ],
      checkpoints: [
        { x: 0, y: 13.0, z: -35 },
        { x: 0, y: 16.0, z: -102 },
        { x: -6, y: 17.5, z: -132 },
      ],
      finish: { x: 0, y: 24.0, z: -159 },
    },

    {
      id: 'frost',
      name: 'FASE 7: FROST PEAK',
      shortName: 'Frost Peak',
      difficulty: 'MÉDIO',
      theme: 'ice',
      desc: 'Montanhas congeladas com cristais de gelo 3D, wall-runs e escaladas.',
      skyColor: 0xcaf0f8,
      fogColor: 0xade8f4,
      ambientColor: 0xffffff,
      spawn: { x: 0, y: 2, z: 0, yaw: 0 },
      fallY: -20,
      blocks: [
        { x: 0, y: 0, z: 0, w: 7, h: 2, d: 14, type: 'platform', accent: true },
        { x: 0, y: 1.5, z: -15, w: 6, h: 2, d: 9, type: 'platform' },
        { x: 0, y: 4.3, z: -15, w: 6, h: 1.5, d: 1.2, type: 'hazard' },
        // Ice wall-run
        { x: 4.6, y: 5.0, z: -30, w: 1.2, h: 7, d: 16, type: 'wallrun' },
        { x: 0, y: 2.5, z: -45, w: 7, h: 2, d: 10, type: 'platform', accent: true },
        // Ledge Grab glacial climb
        { x: 0, y: 5.1, z: -56, w: 6, h: 2, d: 8, type: 'platform' },
        { x: 0, y: 6.2, z: -58, w: 3, h: 0.3, d: 3, type: 'boost', power: 20 },
        { x: 0, y: 10.5, z: -76, w: 7, h: 2, d: 10, type: 'platform', accent: true },
        { x: -4.8, y: 13.5, z: -91, w: 1.2, h: 7, d: 16, type: 'wallrun' },
        { x: 0, y: 12.0, z: -108, w: 10, h: 2, d: 14, type: 'platform', accent: true },
      ],
      checkpoints: [
        { x: 0, y: 3.5, z: -45 },
        { x: 0, y: 11.5, z: -76 },
      ],
      finish: { x: 0, y: 13.0, z: -112 },
    },

    {
      id: 'ocean',
      name: 'FASE 8: OCEAN SURGE',
      shortName: 'Ocean Surge',
      difficulty: 'MÉDIO',
      theme: 'water',
      desc: 'Salte sobre um oceano 3D animado com ondas, pilares e boost pads.',
      skyColor: 0x38bdf8,
      fogColor: 0x0284c7,
      ambientColor: 0xe0f2fe,
      spawn: { x: 0, y: 2, z: 0, yaw: 0 },
      fallY: -14,
      blocks: [
        { x: 0, y: 0, z: 0, w: 7, h: 2, d: 12, type: 'platform', accent: true },
        { x: -4, y: 0.5, z: -14, w: 5, h: 2, d: 7, type: 'platform' },
        { x: 4, y: 1.0, z: -26, w: 5, h: 2, d: 7, type: 'platform' },
        { x: 0, y: 1.5, z: -39, w: 7, h: 2, d: 9, type: 'platform', accent: true },
        { x: 0, y: 2.6, z: -41.5, w: 3, h: 0.3, d: 3, type: 'boost', power: 20 },
        { x: 4.5, y: 8.0, z: -56, w: 1.2, h: 7, d: 16, type: 'wallrun' },
        { x: -4.5, y: 9.0, z: -72, w: 1.2, h: 7, d: 16, type: 'wallrun' },
        { x: 0, y: 6.5, z: -87, w: 7, h: 2, d: 10, type: 'platform', accent: true },
        { x: 0, y: 9.3, z: -87, w: 7, h: 1.5, d: 1.2, type: 'hazard' },
        { x: 0, y: 7.5, z: -104, w: 10, h: 2, d: 14, type: 'platform', accent: true },
      ],
      checkpoints: [
        { x: 0, y: 2.5, z: -38 },
        { x: 0, y: 7.5, z: -85 },
      ],
      finish: { x: 0, y: 8.5, z: -108 },
    },

    {
      id: 'forest',
      name: 'FASE 9: EMERALD FOREST',
      shortName: 'Emerald Forest',
      difficulty: 'DIFÍCIL',
      theme: 'forest',
      desc: 'Corra entre copas de árvores 3D, penhascos musgosos e wall-runs.',
      skyColor: 0x74c69d,
      fogColor: 0x52b788,
      ambientColor: 0xd8f3dc,
      spawn: { x: 0, y: 2, z: 0, yaw: 0 },
      fallY: -20,
      blocks: [
        { x: 0, y: 0, z: 0, w: 7, h: 2, d: 14, type: 'platform', accent: true },
        { x: -4.8, y: 3.5, z: -16, w: 1.2, h: 7, d: 16, type: 'wallrun' },
        { x: 0, y: 1.5, z: -31, w: 7, h: 2, d: 10, type: 'platform', accent: true },
        { x: 0, y: 4.3, z: -31, w: 7, h: 1.5, d: 1.2, type: 'hazard' },
        // Tree-top climb
        { x: 0, y: 4.1, z: -42, w: 5.5, h: 2, d: 7, type: 'platform' },
        { x: 0, y: 6.7, z: -52, w: 5.5, h: 2, d: 7, type: 'platform' },
        { x: 0, y: 7.8, z: -54, w: 2.8, h: 0.3, d: 2.8, type: 'boost', power: 21 },
        { x: 0, y: 12.5, z: -72, w: 7, h: 2, d: 10, type: 'platform', accent: true },
        { x: 5.0, y: 15.5, z: -87, w: 1.2, h: 8, d: 16, type: 'wallrun' },
        { x: 0, y: 13.5, z: -104, w: 10, h: 2, d: 14, type: 'platform', accent: true },
      ],
      checkpoints: [
        { x: 0, y: 2.5, z: -29 },
        { x: 0, y: 13.5, z: -72 },
      ],
      finish: { x: 0, y: 14.5, z: -108 },
    },

    {
      id: 'clouds',
      name: 'FASE 10: CLOUD KINGDOM',
      shortName: 'Cloud Kingdom',
      difficulty: 'EXTREMO',
      theme: 'clouds',
      desc: 'Acima do céu: plataformas nas nuvens 3D, saltos de fé e Air Dash.',
      skyColor: 0x60a5fa,
      fogColor: 0xbfdbfe,
      ambientColor: 0xffffff,
      spawn: { x: 0, y: 2, z: 0, yaw: 0 },
      fallY: -22,
      blocks: [
        { x: 0, y: 0, z: 0, w: 7, h: 2, d: 12, type: 'platform', accent: true },
        { x: 0, y: 1.1, z: -4.5, w: 3, h: 0.3, d: 3, type: 'boost', power: 20 },
        { x: 0, y: 6.5, z: -22, w: 6, h: 2, d: 9, type: 'platform' },
        { x: -4.8, y: 10.0, z: -37, w: 1.2, h: 7, d: 16, type: 'wallrun' },
        { x: 4.8, y: 11.0, z: -53, w: 1.2, h: 7, d: 16, type: 'wallrun' },
        { x: 0, y: 8.5, z: -68, w: 7, h: 2, d: 10, type: 'platform', accent: true },
        // Air Dash + Double Jump cloud islands
        { x: 0, y: 9.0, z: -89, w: 5.5, h: 2, d: 8, type: 'platform' },
        { x: 0, y: 10.1, z: -91, w: 2.8, h: 0.3, d: 2.8, type: 'boost', power: 22 },
        { x: 0, y: 16.0, z: -111, w: 10, h: 2, d: 14, type: 'platform', accent: true },
      ],
      checkpoints: [
        { x: 0, y: 9.5, z: -68 },
        { x: 0, y: 10.0, z: -87 },
      ],
      finish: { x: 0, y: 17.0, z: -115 },
    },
  ];

  class LevelManager {
    constructor(scene) {
      this.scene = scene;
      this.group = new THREE.Group();
      this.scene.add(this.group);

      this.colliders = []; // { minX, maxX, minY, maxY, minZ, maxZ, type, power }
      this.checkpoints = []; // { pos, mesh, ring, activated, index }
      this.boostMeshes = [];
      this.animatedClouds = [];
      this.oceanMesh = null;
      this.finishObj = null;

      // Shared textures
      const T = window.Parkour.Textures;
      this.texConcrete = T.createConcrete('#eef2f6', '#cbd5e1');
      this.texIce = T.createIce();
      this.texWater = T.createWater();
      this.texForest = T.createForest();
      this.texCloud = T.createCloud();
      this.texWallRun = T.createWallRun();
      this.texHazard = T.createHazard();
      this.texBoost = T.createBoostPad();
    }

    clear() {
      while (this.group.children.length > 0) {
        const obj = this.group.children[0];
        this.group.remove(obj);
        if (obj.geometry) obj.geometry.dispose();
      }
      this.colliders = [];
      this.checkpoints = [];
      this.boostMeshes = [];
      this.animatedClouds = [];
      this.oceanMesh = null;
      this.finishObj = null;
    }

    load(courseIndex) {
      this.clear();
      const course = COURSES[courseIndex];
      const theme = course.theme || 'city';

      // Sky & fog
      this.scene.background = new THREE.Color(course.skyColor);
      this.scene.fog = new THREE.FogExp2(course.fogColor, 0.0046);

      // Build blocks
      for (const b of course.blocks) {
        this.addBlock(b, theme);
      }

      // Build checkpoints
      course.checkpoints.forEach((cp, idx) => {
        this.addCheckpoint(cp, idx);
      });

      // Build finish portal
      this.addFinish(course.finish);

      // Build themed 3D surrounding world
      this.addScenery(course, theme);

      return course;
    }

    addBlock(b, theme = 'city') {
      const geo = new THREE.BoxGeometry(b.w, b.h, b.d);
      let mat;

      if (b.type === 'wallrun') {
        const tex = this.texWallRun.clone();
        tex.needsUpdate = true;
        tex.repeat.set(Math.max(1, Math.round(b.d / 4)), Math.max(1, Math.round(b.h / 4)));
        mat = new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.35,
          metalness: 0.25,
          emissive: 0x004d5c,
          emissiveIntensity: 0.45,
        });
      } else if (b.type === 'hazard') {
        const tex = this.texHazard.clone();
        tex.needsUpdate = true;
        tex.repeat.set(Math.max(1, Math.round(b.w / 2)), 1);
        mat = new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.5,
          emissive: 0x3b0707,
          emissiveIntensity: 0.3,
        });
      } else if (b.type === 'boost') {
        mat = new THREE.MeshStandardMaterial({
          map: this.texBoost,
          roughness: 0.2,
          emissive: 0x00f5d4,
          emissiveIntensity: 0.6,
        });
      } else {
        const baseTex =
          theme === 'ice' ? this.texIce :
          theme === 'water' ? this.texWater :
          theme === 'forest' ? this.texForest :
          theme === 'clouds' ? this.texCloud :
          this.texConcrete;
        const tex = baseTex.clone();
        tex.needsUpdate = true;
        tex.repeat.set(Math.max(1, Math.round(b.w / 3)), Math.max(1, Math.round(b.d / 3)));
        mat = new THREE.MeshStandardMaterial({
          map: tex,
          roughness: theme === 'ice' ? 0.22 : 0.72,
          metalness: theme === 'ice' ? 0.18 : 0.08,
        });
      }

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(b.x, b.y, b.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.group.add(mesh);

      if (b.type === 'boost') {
        this.boostMeshes.push(mesh);
      }

      // Parkour-red runner edge strip on accented platforms
      if (b.accent && b.type === 'platform') {
        const stripGeo = new THREE.BoxGeometry(b.w + 0.08, 0.22, b.d + 0.08);
        const stripMat = new THREE.MeshStandardMaterial({
          color: 0xff3b30,
          roughness: 0.4,
          emissive: 0x440805,
        });
        const strip = new THREE.Mesh(stripGeo, stripMat);
        strip.position.set(b.x, b.y + b.h / 2 - 0.12, b.z);
        this.group.add(strip);
      }

      // Register AABB collider
      this.colliders.push({
        minX: b.x - b.w / 2,
        maxX: b.x + b.w / 2,
        minY: b.y - b.h / 2,
        maxY: b.y + b.h / 2,
        minZ: b.z - b.d / 2,
        maxZ: b.z + b.d / 2,
        type: b.type,
        power: b.power || 18,
      });
    }

    addCheckpoint(cp, index) {
      const group = new THREE.Group();
      group.position.set(cp.x, cp.y, cp.z);

      const ringGeo = new THREE.TorusGeometry(1.5, 0.09, 12, 32);
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xffd166,
        emissive: 0xff9f1c,
        emissiveIntensity: 0.8,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.y = 1.6;
      group.add(ring);

      const padGeo = new THREE.CylinderGeometry(1.4, 1.4, 0.12, 24);
      const padMat = new THREE.MeshStandardMaterial({
        color: 0xffd166,
        emissive: 0x7a5200,
        transparent: true,
        opacity: 0.75,
      });
      const pad = new THREE.Mesh(padGeo, padMat);
      pad.position.y = 0.06;
      group.add(pad);

      this.group.add(group);
      this.checkpoints.push({
        index,
        pos: new THREE.Vector3(cp.x, cp.y + 1.0, cp.z),
        ring,
        padMat,
        ringMat,
        activated: false,
      });
    }

    addFinish(fin) {
      const group = new THREE.Group();
      group.position.set(fin.x, fin.y, fin.z);

      const torusGeo = new THREE.TorusGeometry(2.4, 0.18, 16, 40);
      const torusMat = new THREE.MeshStandardMaterial({
        color: 0x06d6a0,
        emissive: 0x06d6a0,
        emissiveIntensity: 0.9,
      });
      const torus = new THREE.Mesh(torusGeo, torusMat);
      torus.position.y = 2.4;
      group.add(torus);

      // Vertical beacon beam
      const beamGeo = new THREE.CylinderGeometry(0.45, 1.4, 45, 20, 1, true);
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0x06d6a0,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
      });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.y = 22.5;
      group.add(beam);

      this.group.add(group);
      this.finishObj = {
        pos: new THREE.Vector3(fin.x, fin.y + 1.5, fin.z),
        torus,
      };
    }

    addScenery(course, theme) {
      if (theme === 'ice') {
        this.addIceWorld();
      } else if (theme === 'water') {
        this.addWaterWorld();
      } else if (theme === 'forest') {
        this.addForestWorld();
      } else if (theme === 'clouds') {
        this.addCloudWorld();
      } else {
        this.addSkyline(course.skyColor === 0x8ecae6 ? 0x94a3b8 : 0x090d16);
      }
    }

    addSkyline(buildingColor) {
      const mat = new THREE.MeshStandardMaterial({
        color: buildingColor,
        roughness: 0.9,
        metalness: 0.1,
      });

      for (let i = 0; i < 44; i++) {
        const angle = (i / 44) * Math.PI * 2;
        const dist = 95 + (i % 5) * 28;
        const w = 14 + (i % 4) * 6;
        const d = 14 + ((i + 2) % 4) * 6;
        const h = 45 + ((i * 17) % 85);

        const geo = new THREE.BoxGeometry(w, h, d);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(
          Math.cos(angle) * dist,
          h / 2 - 45,
          Math.sin(angle) * dist - 65
        );
        this.group.add(mesh);
      }
    }

    addIceWorld() {
      // Glacial floor
      const floorGeo = new THREE.PlaneGeometry(420, 420);
      const floorMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.3, metalness: 0.1 });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(0, -24, -60);
      this.group.add(floor);

      const crystalMat = new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        roughness: 0.15,
        metalness: 0.25,
        flatShading: true,
      });
      const snowMat = new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        roughness: 0.85,
        flatShading: true,
      });

      // Surrounding snowy peaks & 3D ice crystals
      for (let i = 0; i < 40; i++) {
        const angle = (i / 40) * Math.PI * 2;
        const dist = 42 + (i % 5) * 24;
        const x = Math.cos(angle) * dist;
        const z = Math.sin(angle) * dist - 55;
        const h = 24 + ((i * 13) % 45);
        const r = 8 + (i % 4) * 4;

        const geo = new THREE.ConeGeometry(r, h, 5 + (i % 3));
        const mesh = new THREE.Mesh(geo, i % 2 === 0 ? crystalMat : snowMat);
        mesh.position.set(x, h / 2 - 24, z);
        mesh.rotation.y = i * 0.7;
        this.group.add(mesh);
      }
    }

    addWaterWorld() {
      // Animated 3D Ocean
      const oceanGeo = new THREE.PlaneGeometry(420, 420, 48, 48);
      oceanGeo.rotateX(-Math.PI / 2);
      const oceanMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        roughness: 0.18,
        metalness: 0.35,
        flatShading: true,
      });
      this.oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
      this.oceanMesh.position.set(0, -12, -55);
      this.group.add(this.oceanMesh);

      // Sea stacks / coral pillars
      const rockMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85, flatShading: true });
      const coralMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.6, flatShading: true });

      for (let i = 0; i < 32; i++) {
        const angle = (i / 32) * Math.PI * 2;
        const dist = 36 + (i % 4) * 22;
        const h = 14 + ((i * 11) % 28);
        const geo = new THREE.CylinderGeometry(2.5, 5.5, h, 6);
        const mesh = new THREE.Mesh(geo, i % 4 === 0 ? coralMat : rockMat);
        mesh.position.set(Math.cos(angle) * dist, h / 2 - 14, Math.sin(angle) * dist - 55);
        mesh.rotation.y = i * 0.5;
        this.group.add(mesh);
      }
    }

    addForestWorld() {
      // Forest floor
      const floorGeo = new THREE.PlaneGeometry(420, 420);
      const floorMat = new THREE.MeshStandardMaterial({ color: 0x1b4332, roughness: 0.95 });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(0, -22, -55);
      this.group.add(floor);

      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });
      const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.8, flatShading: true });
      const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x40916c, roughness: 0.8, flatShading: true });

      // 3D low-poly pine trees
      for (let i = 0; i < 55; i++) {
        const angle = (i / 55) * Math.PI * 2;
        const dist = 28 + (i % 6) * 18;
        const x = Math.cos(angle) * dist;
        const z = Math.sin(angle) * dist - 55;
        const scale = 1.4 + (i % 4) * 0.55;

        const tree = new THREE.Group();
        tree.position.set(x, -22, z);

        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.6 * scale, 0.9 * scale, 6 * scale, 6), trunkMat);
        trunk.position.y = 3 * scale;
        tree.add(trunk);

        const c1 = new THREE.Mesh(new THREE.ConeGeometry(3.5 * scale, 7 * scale, 6), leafMat1);
        c1.position.y = 8 * scale;
        tree.add(c1);

        const c2 = new THREE.Mesh(new THREE.ConeGeometry(2.6 * scale, 6 * scale, 6), leafMat2);
        c2.position.y = 12 * scale;
        tree.add(c2);

        this.group.add(tree);
      }
    }

    addCloudWorld() {
      const cloudMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.9,
        emissive: 0xe0f2fe,
        emissiveIntensity: 0.15,
      });

      for (let i = 0; i < 38; i++) {
        const cluster = new THREE.Group();
        const angle = (i / 38) * Math.PI * 2;
        const dist = 26 + (i % 5) * 20;
        const baseY = -14 + ((i * 7) % 34);
        cluster.position.set(Math.cos(angle) * dist, baseY, Math.sin(angle) * dist - 55);

        const puffs = 3 + (i % 3);
        for (let p = 0; p < puffs; p++) {
          const r = 3.5 + ((i + p) % 3) * 1.8;
          const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), cloudMat);
          puff.position.set((p - 1) * 3.8, (p % 2) * 1.4, ((p + i) % 2) * 1.8);
          puff.scale.y = 0.65;
          cluster.add(puff);
        }

        this.group.add(cluster);
        this.animatedClouds.push({
          mesh: cluster,
          baseY,
          speed: 0.4 + (i % 4) * 0.25,
          phase: i * 0.9,
        });
      }
    }

    update(dt, elapsed) {
      for (const cp of this.checkpoints) {
        cp.ring.rotation.y += dt * (cp.activated ? 3.5 : 1.4);
      }
      for (const bm of this.boostMeshes) {
        bm.material.emissiveIntensity = 0.5 + Math.sin(elapsed * 6) * 0.25;
      }
      if (this.finishObj) {
        this.finishObj.torus.rotation.y += dt * 1.8;
      }
      if (this.oceanMesh) {
        const pos = this.oceanMesh.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const z = pos.getZ(i);
          pos.setY(i, Math.sin(x * 0.08 + elapsed * 2.2) * 1.1 + Math.cos(z * 0.08 + elapsed * 1.7) * 1.1);
        }
        pos.needsUpdate = true;
      }
      for (const cl of this.animatedClouds) {
        cl.mesh.position.y = cl.baseY + Math.sin(elapsed * cl.speed + cl.phase) * 1.2;
      }
    }
  }

  return {
    COURSES,
    LevelManager,
  };
})();

