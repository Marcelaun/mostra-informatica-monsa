/**
 * BlockParkour 3D - Definição de Blocos e Texturas Procedurais
 * Gera materiais e texturas voxel de alta qualidade no próprio Canvas.
 */

import * as THREE from 'three';

// Cache de texturas e materiais
const textureCache = new Map();
const materialCache = new Map();

/**
 * Cria textura procedural em pixel art / voxel usando Canvas 2D
 */
function createVoxelCanvasTexture(type) {
  if (textureCache.has(type)) {
    return textureCache.get(type);
  }

  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  switch (type) {
    case 'grass_top':
      // Grama vibrante com textura em pequenos pixels
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(0, 0, size, size);
      for (let x = 0; x < size; x += 4) {
        for (let y = 0; y < size; y += 4) {
          const shade = (Math.random() - 0.5) * 25;
          ctx.fillStyle = `rgb(${74 + shade}, ${222 + shade}, ${128 + shade})`;
          ctx.fillRect(x, y, 4, 4);
        }
      }
      // Borda sutil de cubo
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, size - 2, size - 2);
      break;

    case 'grass_side':
      // Lado de terra com topo de grama descendo
      ctx.fillStyle = '#854d0e';
      ctx.fillRect(0, 0, size, size);
      // Ruído de terra
      for (let x = 0; x < size; x += 4) {
        for (let y = 0; y < size; y += 4) {
          const r = Math.floor(Math.random() * 20);
          ctx.fillStyle = `rgb(${133 + r}, ${77 + r}, ${14 + r})`;
          ctx.fillRect(x, y, 4, 4);
        }
      }
      // Borda de grama no topo com dentes irregulares
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(0, 0, size, 14);
      for (let x = 0; x < size; x += 8) {
        const h = 14 + (Math.random() > 0.5 ? 8 : 4);
        ctx.fillRect(x, 14, 8, h - 14);
      }
      break;

    case 'stone':
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, 0, size, size);
      // Padrão de tijolos de pedra
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.strokeRect(0, 0, size, size / 2);
      ctx.strokeRect(0, size / 2, size / 2, size / 2);
      ctx.strokeRect(size / 2, size / 2, size / 2, size / 2);
      // Ruído
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? '#cbd5e1' : '#475569';
        ctx.fillRect(Math.random() * (size - 6), Math.random() * (size - 6), 4, 4);
      }
      break;

    case 'wood':
      ctx.fillStyle = '#b45309';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#d97706';
      for (let y = 0; y < size; y += 16) {
        ctx.fillRect(0, y, size, 14);
      }
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2;
      for (let y = 0; y <= size; y += 16) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(size, y);
        ctx.stroke();
      }
      break;

    case 'ice':
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(0, 0, size, size);
      // Cristais de gelo
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(6, 6, 20, 20);
      ctx.fillRect(36, 32, 18, 18);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, size - 4, size - 4);
      break;

    case 'bounce':
      // Mola / Trampolim dourado com círculos concêntricos e seta
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, 12, 0, Math.PI * 2);
      ctx.fill();
      // Seta para cima
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(size / 2, 14);
      ctx.lineTo(size / 2 - 12, 34);
      ctx.lineTo(size / 2 + 12, 34);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(size / 2 - 4, 34, 8, 14);
      break;

    case 'boost':
      // Nitro Booster - setas luminosas neon
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#38bdf8';
      // Setas duplas chevron
      for (const yOffset of [14, 34]) {
        ctx.beginPath();
        ctx.moveTo(size / 2, yOffset);
        ctx.lineTo(size / 2 - 16, yOffset + 14);
        ctx.lineTo(size / 2 - 10, yOffset + 14);
        ctx.lineTo(size / 2, yOffset + 5);
        ctx.lineTo(size / 2 + 10, yOffset + 14);
        ctx.lineTo(size / 2 + 16, yOffset + 14);
        ctx.closePath();
        ctx.fillStyle = '#00f0ff';
        ctx.fill();
      }
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2;
      ctx.strokeRect(2, 2, size - 4, size - 4);
      break;

    case 'crumble':
      // Bloco que desmorona (areia rachada)
      ctx.fillStyle = '#d97706';
      ctx.fillRect(0, 0, size, size);
      // Rachaduras escuras
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(10, 0); ctx.lineTo(24, 28); ctx.lineTo(16, 44); ctx.lineTo(32, size);
      ctx.moveTo(size - 12, 0); ctx.lineTo(40, 24); ctx.lineTo(50, 48);
      ctx.stroke();
      break;

    case 'lava':
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 0, size, size);
      // Manchas incandescentes de magma
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(20, 20, 14, 0, Math.PI * 2);
      ctx.arc(46, 42, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(20, 20, 6, 0, Math.PI * 2);
      ctx.arc(46, 42, 7, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'neon_cyan':
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, size - 8, size - 8);
      ctx.fillStyle = 'rgba(0, 240, 255, 0.2)';
      ctx.fillRect(8, 8, size - 16, size - 16);
      break;

    case 'neon_purple':
      ctx.fillStyle = '#1e112a';
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, size - 8, size - 8);
      ctx.fillStyle = 'rgba(192, 132, 252, 0.2)';
      ctx.fillRect(8, 8, size - 16, size - 16);
      break;

    case 'checkpoint_off':
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 4;
      ctx.strokeRect(6, 6, size - 12, size - 12);
      break;

    case 'checkpoint_on':
      ctx.fillStyle = '#065f46';
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 5;
      ctx.strokeRect(6, 6, size - 12, size - 12);
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, 14, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'goal_pattern':
      // Xadrez dourado de vitória
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(0, 0, size / 2, size / 2);
      ctx.fillRect(size / 2, size / 2, size / 2, size / 2);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, size - 4, size - 4);
      break;

    default:
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter; // Mantém estética nítida de voxel/pixel art
  texture.minFilter = THREE.NearestFilter;
  textureCache.set(type, texture);
  return texture;
}

/**
 * Cria materiais MeshStandardMaterial com iluminação e sombras
 */
export function getBlockMaterial(type, options = {}) {
  const cacheKey = `${type}_${JSON.stringify(options)}`;
  if (materialCache.has(cacheKey)) {
    return materialCache.get(cacheKey);
  }

  let mat;

  switch (type) {
    case 'GRASS': {
      // Caixa com materiais diferentes nas faces (topo verde, lados terra)
      const topTex = createVoxelCanvasTexture('grass_top');
      const sideTex = createVoxelCanvasTexture('grass_side');
      const bottomTex = sideTex;

      const sideMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.9, metalness: 0.05 });
      const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.8, metalness: 0.05 });
      const botMat = new THREE.MeshStandardMaterial({ map: bottomTex, roughness: 0.95 });

      mat = [sideMat, sideMat, topMat, botMat, sideMat, sideMat];
      break;
    }

    case 'STONE': {
      const tex = createVoxelCanvasTexture('stone');
      mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, metalness: 0.1 });
      break;
    }

    case 'WOOD': {
      const tex = createVoxelCanvasTexture('wood');
      mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 });
      break;
    }

    case 'ICE': {
      const tex = createVoxelCanvasTexture('ice');
      mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.1,
        metalness: 0.2,
        transparent: true,
        opacity: 0.88
      });
      break;
    }

    case 'BOUNCE': {
      const tex = createVoxelCanvasTexture('bounce');
      mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.4,
        metalness: 0.2,
        emissive: new THREE.Color(0xf59e0b),
        emissiveIntensity: 0.25
      });
      break;
    }

    case 'BOOST': {
      const tex = createVoxelCanvasTexture('boost');
      mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.3,
        metalness: 0.3,
        emissive: new THREE.Color(0x00f0ff),
        emissiveIntensity: 0.3
      });
      break;
    }

    case 'CRUMBLE': {
      const tex = createVoxelCanvasTexture('crumble');
      mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.9,
        metalness: 0.05
      });
      break;
    }

    case 'LAVA': {
      const tex = createVoxelCanvasTexture('lava');
      mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.2,
        emissive: new THREE.Color(0xff3300),
        emissiveIntensity: 0.6
      });
      break;
    }

    case 'NEON_CYAN': {
      const tex = createVoxelCanvasTexture('neon_cyan');
      mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.3,
        emissive: new THREE.Color(0x00f0ff),
        emissiveIntensity: 0.4
      });
      break;
    }

    case 'NEON_PURPLE': {
      const tex = createVoxelCanvasTexture('neon_purple');
      mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.3,
        emissive: new THREE.Color(0xa855f7),
        emissiveIntensity: 0.4
      });
      break;
    }

    case 'CHECKPOINT_OFF': {
      const tex = createVoxelCanvasTexture('checkpoint_off');
      mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 });
      break;
    }

    case 'CHECKPOINT_ON': {
      const tex = createVoxelCanvasTexture('checkpoint_on');
      mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.3,
        emissive: new THREE.Color(0x10b981),
        emissiveIntensity: 0.6
      });
      break;
    }

    case 'GOAL': {
      const tex = createVoxelCanvasTexture('goal_pattern');
      mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.2,
        metalness: 0.4,
        emissive: new THREE.Color(0xfbbf24),
        emissiveIntensity: 0.5
      });
      break;
    }

    default:
      mat = new THREE.MeshStandardMaterial({ color: 0xcccccc });
  }

  materialCache.set(cacheKey, mat);
  return mat;
}
