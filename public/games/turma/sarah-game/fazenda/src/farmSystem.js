/* ============================================================
   FAZENDA VALE VERDE 3D - SISTEMA DE AGRICULTURA E CULTIVO
   Canteiros com moldura de madeira, arar terra, plantar e colher
   ============================================================ */

import * as THREE from 'three';
import { sounds } from './audio.js';

export const CROP_DATA = {
  carrot: {
    name: 'Cenoura',
    icon: '🥕',
    seedPrice: 5,
    sellPrice: 14,
    daysToGrow: 2,
    color: 0xed8936,
    foliageColor: 0x38a169
  },
  strawberry: {
    name: 'Morango',
    icon: '🍓',
    seedPrice: 10,
    sellPrice: 28,
    daysToGrow: 2,
    color: 0xe53e3e,
    foliageColor: 0x2f855a
  },
  corn: {
    name: 'Milho',
    icon: '🌽',
    seedPrice: 15,
    sellPrice: 42,
    daysToGrow: 3,
    color: 0xecc94b,
    foliageColor: 0x48bb78
  },
  pumpkin: {
    name: 'Abóbora',
    icon: '🎃',
    seedPrice: 25,
    sellPrice: 70,
    daysToGrow: 4,
    color: 0xdd6b20,
    foliageColor: 0x276749
  },
  sunflower: {
    name: 'Girassol',
    icon: '🌻',
    seedPrice: 30,
    sellPrice: 95,
    daysToGrow: 3,
    color: 0xd69e2e,
    foliageColor: 0x38a169
  }
};

export class FarmSystem {
  constructor(scene) {
    this.scene = scene;
    this.plots = [];
    this.sparkleParticles = [];

    // Materiais compartilhados para os canteiros
    this.matGrass = new THREE.MeshStandardMaterial({ color: 0x7a5030, roughness: 0.9 }); // Terra seca fértil visível
    this.matTilled = new THREE.MeshStandardMaterial({ color: 0x5a3418, roughness: 0.85 }); // Terra arada fofa
    this.matWatered = new THREE.MeshStandardMaterial({ color: 0x2e1809, roughness: 0.35, metalness: 0.2 }); // Terra bem molhada e escura
    this.matSprout = new THREE.MeshStandardMaterial({ color: 0x68d391, roughness: 0.6 });
    this.matWoodBorder = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.8 }); // Moldura de madeira dos canteiros

    this.createGardenGrid();
  }

  createGardenGrid() {
    // Grade de 6x6 canteiros na frente da casa e celeiro (Z: 2 a 12, X: -5 a 5)
    const rows = 5;
    const cols = 6;
    const spacing = 1.8;
    const startX = -((cols - 1) * spacing) / 2;
    const startZ = 2.5;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const posX = startX + c * spacing;
        const posZ = startZ + r * spacing;

        const plotGroup = new THREE.Group();
        plotGroup.position.set(posX, 0.02, posZ);

        // Borda de madeira do canteiro (estilo horta elevada)
        const frameGeo = new THREE.BoxGeometry(1.65, 0.18, 1.65);
        const frameMesh = new THREE.Mesh(frameGeo, this.matWoodBorder);
        frameMesh.position.y = 0.09;
        frameMesh.castShadow = true;
        frameMesh.receiveShadow = true;
        plotGroup.add(frameMesh);

        // Montículo de terra interior
        const dirtGeo = new THREE.BoxGeometry(1.45, 0.16, 1.45);
        const dirtMesh = new THREE.Mesh(dirtGeo, this.matTilled);
        dirtMesh.position.y = 0.11;
        dirtMesh.receiveShadow = true;
        plotGroup.add(dirtMesh);

        // Grupo reservado para o modelo 3D do vegetal
        const plantGroup = new THREE.Group();
        plantGroup.position.y = 0.18;
        plotGroup.add(plantGroup);

        const plot = {
          id: `plot_${r}_${c}`,
          gridX: c,
          gridZ: r,
          position: new THREE.Vector3(posX, 0, posZ),
          state: 'TILLED', // Começa já arado e receptivo para facilitar a diversão!
          crop: null,
          group: plotGroup,
          dirtMesh: dirtMesh,
          plantGroup: plantGroup
        };

        plotGroup.userData = { isPlot: true, plotData: plot };

        // Inicializa alguns canteiros com cenouras maduras e morangos para o jogador já ver colheita!
        if (r === 0 && c === 2) {
          plot.crop = { type: 'carrot', stage: 3, wateredToday: true, daysPlanted: 2 };
          this.rebuildCropMesh(plot);
        } else if (r === 0 && c === 3) {
          plot.crop = { type: 'carrot', stage: 3, wateredToday: true, daysPlanted: 2 };
          this.rebuildCropMesh(plot);
        } else if (r === 1 && c === 2) {
          plot.crop = { type: 'strawberry', stage: 2, wateredToday: true, daysPlanted: 1 };
          this.rebuildCropMesh(plot);
        } else if (r === 1 && c === 3) {
          plot.crop = { type: 'corn', stage: 1, wateredToday: true, daysPlanted: 1 };
          this.rebuildCropMesh(plot);
        }

        this.plots.push(plot);
        this.scene.add(plotGroup);
      }
    }
  }

  getClosestPlot(pos, maxDist = 2.5) {
    let closest = null;
    let minDist = maxDist;

    for (const plot of this.plots) {
      const d = pos.distanceTo(plot.position);
      if (d < minDist) {
        minDist = d;
        closest = plot;
      }
    }
    return closest;
  }

  tillPlot(plot) {
    if (plot.state === 'GRASS') {
      plot.state = 'TILLED';
      plot.dirtMesh.material = this.matTilled;
      sounds.playHoe();
      this.createDirtDust(plot.position);
      return { success: true, message: 'Terra preparada para o plantio!' };
    }
    return { success: false, message: 'Este canteiro já está pronto para sementes!' };
  }

  waterPlot(plot) {
    if (plot.state === 'WATERED') {
      return { success: false, message: 'O canteiro já está bem molhado!' };
    }

    plot.state = 'WATERED';
    plot.dirtMesh.material = this.matWatered;
    if (plot.crop) {
      plot.crop.wateredToday = true;
    }
    sounds.playWater();
    this.createWaterSplashes(plot.position);
    return { success: true, message: 'Canteiro regado com sucesso! 💧' };
  }

  plantSeed(plot, cropType, seedInventory) {
    if (plot.crop) {
      return { success: false, message: 'Já existe uma planta aqui!' };
    }
    if (!seedInventory[cropType] || seedInventory[cropType] <= 0) {
      return { success: false, message: `Sem sementes de ${CROP_DATA[cropType].name}! Compre mais na Loja.` };
    }

    seedInventory[cropType]--;
    plot.crop = {
      type: cropType,
      stage: 0,
      wateredToday: plot.state === 'WATERED',
      daysPlanted: 0
    };

    this.rebuildCropMesh(plot);
    sounds.playPlant();
    return { success: true, message: `Plantou semente de ${CROP_DATA[cropType].name}! 🌱` };
  }

  harvestCrop(plot, inventory) {
    if (!plot.crop) {
      return { success: false, message: 'Não há nada para colher aqui!' };
    }
    if (plot.crop.stage < 3) {
      return { success: false, message: 'A plantinha ainda está crescendo! Regue e durma para crescer.' };
    }

    const cropType = plot.crop.type;
    const cropInfo = CROP_DATA[cropType];

    if (!inventory[cropType]) inventory[cropType] = 0;
    inventory[cropType]++;

    sounds.playHarvest();
    this.createHarvestSparkles(plot.position);

    plot.crop = null;
    plot.state = 'TILLED';
    plot.dirtMesh.material = this.matTilled;
    this.clearPlantMesh(plot);

    return {
      success: true,
      message: `Você colheu 1x ${cropInfo.name}! 🧺`,
      item: cropType
    };
  }

  rebuildCropMesh(plot) {
    this.clearPlantMesh(plot);
    if (!plot.crop) return;

    const { type, stage } = plot.crop;
    const info = CROP_DATA[type];
    const group = plot.plantGroup;

    if (stage === 0) {
      const seedMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 6, 6),
        new THREE.MeshStandardMaterial({ color: 0x8b5a2b })
      );
      seedMesh.position.y = 0.05;
      group.add(seedMesh);
    } else if (stage === 1) {
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.05, 0.3, 6),
        this.matSprout
      );
      stem.position.y = 0.15;
      const leaf1 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 5), this.matSprout);
      leaf1.position.set(0.1, 0.22, 0);
      leaf1.rotation.z = -0.6;
      const leaf2 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 5), this.matSprout);
      leaf2.position.set(-0.1, 0.22, 0);
      leaf2.rotation.z = 0.6;
      group.add(stem, leaf1, leaf2);
    } else if (stage === 2) {
      const foliageMat = new THREE.MeshStandardMaterial({ color: info.foliageColor, roughness: 0.6 });
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 8), foliageMat);
      bush.position.y = 0.32;
      bush.scale.set(1.2, 0.9, 1.2);
      bush.castShadow = true;
      group.add(bush);
    } else if (stage >= 3) {
      this.createMatureCropMesh(type, info, group);
    }
  }

  createMatureCropMesh(type, info, group) {
    const cropMat = new THREE.MeshStandardMaterial({
      color: info.color,
      roughness: 0.35,
      emissive: info.color,
      emissiveIntensity: 0.25
    });
    const foliageMat = new THREE.MeshStandardMaterial({ color: info.foliageColor, roughness: 0.6 });

    if (type === 'carrot') {
      const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.65, 8), cropMat);
      carrot.rotation.x = Math.PI;
      carrot.position.y = 0.24;
      carrot.castShadow = true;

      const leaves = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.55, 6), foliageMat);
      leaves.position.y = 0.6;
      group.add(carrot, leaves);
    } else if (type === 'strawberry') {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 8), foliageMat);
      bush.position.y = 0.28;
      bush.castShadow = true;
      group.add(bush);

      for (let i = 0; i < 4; i++) {
        const berry = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), cropMat);
        const ang = (i / 4) * Math.PI * 2;
        berry.position.set(Math.cos(ang) * 0.32, 0.25 + (i % 2) * 0.1, Math.sin(ang) * 0.32);
        group.add(berry);
      }
    } else if (type === 'corn') {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.3, 6), foliageMat);
      stalk.position.y = 0.65;
      stalk.castShadow = true;

      const cob = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.5, 8), cropMat);
      cob.position.set(0.12, 0.75, 0);
      cob.rotation.z = -0.3;
      cob.castShadow = true;
      group.add(stalk, cob);
    } else if (type === 'pumpkin') {
      const pumpkin = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 8), cropMat);
      pumpkin.scale.set(1.2, 0.85, 1.2);
      pumpkin.position.y = 0.38;
      pumpkin.castShadow = true;

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.09, 0.22, 6),
        new THREE.MeshStandardMaterial({ color: 0x276749 })
      );
      stem.position.y = 0.78;
      group.add(pumpkin, stem);
    } else if (type === 'sunflower') {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.2, 6), foliageMat);
      stem.position.y = 0.6;
      stem.castShadow = true;

      const petals = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 12), cropMat);
      petals.rotation.x = Math.PI / 2;
      petals.position.set(0, 1.2, 0.1);

      const center = new THREE.Mesh(
        new THREE.CircleGeometry(0.24, 12),
        new THREE.MeshStandardMaterial({ color: 0x3d2314 })
      );
      center.position.set(0, 1.2, 0.14);
      group.add(stem, petals, center);
    }
  }

  clearPlantMesh(plot) {
    while (plot.plantGroup.children.length > 0) {
      const child = plot.plantGroup.children[0];
      plot.plantGroup.remove(child);
      if (child.geometry) child.geometry.dispose();
    }
  }

  advanceDay() {
    let grownCount = 0;
    for (const plot of this.plots) {
      if (plot.crop) {
        if (plot.crop.wateredToday) {
          if (plot.crop.stage < 3) {
            plot.crop.stage++;
            grownCount++;
            this.rebuildCropMesh(plot);
          }
        }
        plot.crop.wateredToday = false;
      }
      if (plot.state === 'WATERED') {
        plot.state = 'TILLED';
        plot.dirtMesh.material = this.matTilled;
      }
    }
    return grownCount;
  }

  createDirtDust(pos) {
    for (let i = 0; i < 8; i++) {
      const mesh = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.08, 0),
        new THREE.MeshBasicMaterial({ color: 0x6e4726 })
      );
      mesh.position.set(
        pos.x + (Math.random() - 0.5) * 0.6,
        0.1 + Math.random() * 0.2,
        pos.z + (Math.random() - 0.5) * 0.6
      );
      this.scene.add(mesh);
      this.sparkleParticles.push({
        mesh,
        velY: 0.04 + Math.random() * 0.03,
        life: 0.35
      });
    }
  }

  createWaterSplashes(pos) {
    for (let i = 0; i < 12; i++) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0x63b3ed })
      );
      mesh.position.set(
        pos.x + (Math.random() - 0.5) * 0.8,
        0.3 + Math.random() * 0.4,
        pos.z + (Math.random() - 0.5) * 0.8
      );
      this.scene.add(mesh);
      this.sparkleParticles.push({
        mesh,
        velY: -0.05,
        life: 0.4
      });
    }
  }

  createHarvestSparkles(pos) {
    for (let i = 0; i < 16; i++) {
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.14, 0),
        new THREE.MeshBasicMaterial({ color: 0xffd700 })
      );
      mesh.position.set(
        pos.x + (Math.random() - 0.5) * 0.7,
        0.4 + Math.random() * 0.4,
        pos.z + (Math.random() - 0.5) * 0.7
      );
      this.scene.add(mesh);
      this.sparkleParticles.push({
        mesh,
        velY: 0.05 + Math.random() * 0.04,
        velX: (Math.random() - 0.5) * 0.04,
        velZ: (Math.random() - 0.5) * 0.04,
        rotSpeed: 0.2,
        life: 0.6
      });
    }
  }

  update(delta) {
    for (let i = this.sparkleParticles.length - 1; i >= 0; i--) {
      const p = this.sparkleParticles[i];
      p.life -= delta;
      p.mesh.position.y += p.velY || 0;
      if (p.velX) p.mesh.position.x += p.velX;
      if (p.velZ) p.mesh.position.z += p.velZ;
      if (p.rotSpeed) p.mesh.rotation.y += p.rotSpeed;

      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        this.sparkleParticles.splice(i, 1);
      }
    }

    for (const plot of this.plots) {
      if (plot.crop && plot.crop.stage >= 3) {
        const s = 1 + Math.sin(Date.now() * 0.005 + plot.gridX) * 0.05;
        plot.plantGroup.scale.set(s, s, s);
      }
    }
  }
}
