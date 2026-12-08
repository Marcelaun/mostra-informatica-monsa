/**
 * Script de empacotamento que gera standalone.html
 * Permite abrir e jogar com duplo clique direto no arquivo HTML sem precisar de servidor HTTP!
 */

const fs = require('fs');
const path = require('path');

const audioCode = fs.readFileSync(path.join(__dirname, 'js', 'audio.js'), 'utf8')
  .replace(/export const sound =/g, 'const sound =')
  .replace(/export class/g, 'class');

const blocksCode = fs.readFileSync(path.join(__dirname, 'js', 'blocks.js'), 'utf8')
  .replace(/import \* as THREE from 'three';/g, '')
  .replace(/export function getBlockMaterial/g, 'function getBlockMaterial');

const physicsCode = fs.readFileSync(path.join(__dirname, 'js', 'physics.js'), 'utf8')
  .replace(/export class BoxCollider/g, 'class BoxCollider')
  .replace(/export class PhysicsEngine/g, 'class PhysicsEngine');

const playerCode = fs.readFileSync(path.join(__dirname, 'js', 'player.js'), 'utf8')
  .replace(/import \* as THREE from 'three';/g, '')
  .replace(/import \{ sound \} from '\.\/audio\.js';/g, '')
  .replace(/export class Player/g, 'class Player');

const levelsCode = fs.readFileSync(path.join(__dirname, 'js', 'levels.js'), 'utf8')
  .replace(/export const LEVELS =/g, 'const LEVELS =');

const worldCode = fs.readFileSync(path.join(__dirname, 'js', 'world.js'), 'utf8')
  .replace(/import \* as THREE from 'three';/g, '')
  .replace(/import \{ getBlockMaterial \} from '\.\/blocks\.js';/g, '')
  .replace(/import \{ BoxCollider \} from '\.\/physics\.js';/g, '')
  .replace(/import \{ sound \} from '\.\/audio\.js';/g, '')
  .replace(/export class WorldManager/g, 'class WorldManager');

const gameCode = fs.readFileSync(path.join(__dirname, 'js', 'game.js'), 'utf8')
  .replace(/import \* as THREE from 'three';/g, '')
  .replace(/import \{ sound \} from '\.\/audio\.js';/g, '')
  .replace(/import \{ PhysicsEngine \} from '\.\/physics\.js';/g, '')
  .replace(/import \{ Player \} from '\.\/player\.js';/g, '')
  .replace(/import \{ WorldManager \} from '\.\/world\.js';/g, '')
  .replace(/import \{ LEVELS \} from '\.\/levels\.js';/g, '');

const cssCode = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');

const htmlTemplate = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

// Monta o arquivo standalone
let standalone = htmlTemplate
  .replace('<link rel="stylesheet" href="./style.css">', `<style>\n${cssCode}\n</style>`)
  .replace('<script type="module" src="./js/game.js"></script>', `
  <script type="module">
    import * as THREE from 'three';

    // === AUDIO SYSTEM ===
    ${audioCode}

    // === BLOCKS SYSTEM ===
    ${blocksCode}

    // === PHYSICS SYSTEM ===
    ${physicsCode}

    // === PLAYER SYSTEM ===
    ${playerCode}

    // === LEVELS SYSTEM ===
    ${levelsCode}

    // === WORLD SYSTEM ===
    ${worldCode}

    // === GAME SYSTEM ===
    ${gameCode}
  </script>
`);

fs.writeFileSync(path.join(__dirname, 'standalone.html'), standalone, 'utf8');
console.log('✅ standalone.html gerado com sucesso!');
