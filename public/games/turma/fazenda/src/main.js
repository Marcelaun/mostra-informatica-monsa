/* ============================================================
   FAZENDA VALE VERDE 3D - NÚCLEO DO JOGO (MAIN LOOP & ESTADO)
   Coordenação de Three.js, física, ciclo dia/noite, inventário e ações
   ============================================================ */

import * as THREE from 'three';
import { FarmWorld } from './world.js';
import { FarmSystem, CROP_DATA } from './farmSystem.js';
import { AnimalSystem } from './animals.js';
import { Player } from './player.js';
import { UIManager } from './ui.js';
import { sounds } from './audio.js';

class FarmGame {
  constructor() {
    this.container = document.getElementById('game-canvas-container');
    this.ambientOverlay = document.getElementById('ambient-overlay');

    // Estado do Jogador e Fazenda
    this.gold = 120;
    this.day = 1;
    this.season = 'Primavera';
    this.timeOfDay = 8.0; // 08:00 AM (varia de 0 a 24)
    this.timeSpeed = 0.08; // Velocidade de passagem das horas

    this.waterLevel = 100; // Porcentagem do regador
    this.selectedCrop = 'carrot';

    this.seeds = {
      carrot: 8,
      strawberry: 4,
      corn: 3,
      pumpkin: 2,
      sunflower: 2
    };

    this.inventory = {
      carrot: 0,
      strawberry: 0,
      corn: 0,
      pumpkin: 0,
      sunflower: 0,
      egg: 0,
      milk: 0,
      wool: 0
    };

    this.currentContextAction = null; // Ação contextualmente disponível no momento

    this.initThree();
    this.initSystems();
    this.initInteractionHandlers();
    this.loadGame();

    this.clock = new THREE.Clock();
    this.animate();
  }

  initThree() {
    // Cena Three.js
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xa0d8ef);
    this.scene.fog = new THREE.FogExp2(0xa0d8ef, 0.015);

    // Câmera
    this.camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      250
    );

    // Renderizador WebGL
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.container.appendChild(this.renderer.domElement);

    // Responsividade
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  initSystems() {
    this.world = new FarmWorld(this.scene);
    this.farmSystem = new FarmSystem(this.scene);
    this.animalSystem = new AnimalSystem(this.scene);
    this.player = new Player(this.scene, this.camera, this.renderer.domElement);
    this.ui = new UIManager(this);

    // Seleção inicial de ferramenta
    this.setTool('hand');
    this.ui.updateSeedBadge();
  }

  setTool(tool) {
    this.player.setTool(tool);
    this.ui.updateHotbarSelection(tool);
  }

  initInteractionHandlers() {
    // Tecla 'E' para interagir
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyE') {
        this.executeCurrentAction();
      }
    });

    // Clique com o botão esquerdo no canvas para usar ferramenta
    this.renderer.domElement.addEventListener('click', (e) => {
      // Ignora se estiver arrastando a câmera
      if (this.player.isDragging) return;
      this.executeCurrentAction();
    });
  }

  executeCurrentAction() {
    this.player.swingTool();

    // 1. Verifica se há drops (ovos) para apanhar no chão
    const dropResult = this.animalSystem.checkDropPickup(this.player.position, this.inventory);
    if (dropResult) {
      this.ui.showToast(dropResult.message, '🥚');
      this.saveGame();
      return;
    }

    // 2. Verifica se está perto do Poço d'água
    const wellDist = this.player.position.distanceTo(new THREE.Vector3(-6, 0, 4));
    if (wellDist < 2.8) {
      this.waterLevel = 100;
      sounds.playWater();
      this.ui.showToast('Regador totalmente reabastecido no poço!', '💧');
      this.saveGame();
      return;
    }

    // 3. Verifica se está perto da Caixa de Vendas / Baú
    const binDist = this.player.position.distanceTo(new THREE.Vector3(4, 0, -2));
    if (binDist < 2.5) {
      this.ui.openInventory();
      return;
    }

    // 4. Verifica se há um animal próximo
    const closestAnimal = this.animalSystem.getClosestAnimal(this.player.position, 2.5);
    if (closestAnimal) {
      const res = this.animalSystem.interactWithAnimal(closestAnimal, this.inventory);
      if (res && res.message) {
        this.ui.showToast(res.message, '❤️');
      }
      this.saveGame();
      return;
    }

    // 5. Verifica se está de frente para um canteiro da horta
    const forwardX = Math.sin(this.player.mesh.rotation.y);
    const forwardZ = Math.cos(this.player.mesh.rotation.y);
    const targetPoint = new THREE.Vector3(
      this.player.position.x + forwardX * 1.5,
      0,
      this.player.position.z + forwardZ * 1.5
    );

    const closestPlot = this.farmSystem.getClosestPlot(targetPoint, 2.0);

    if (closestPlot) {
      const tool = this.player.currentTool;

      if (tool === 'hoe') {
        const res = this.farmSystem.tillPlot(closestPlot);
        this.ui.showToast(res.message, res.success ? '⛏️' : '⚠️');
        if (res.success) this.ui.setQuest('Canteiro pronto! Selecione [3] Sementes e plante!');
      } else if (tool === 'watering-can') {
        if (this.waterLevel <= 0) {
          this.ui.showToast('Seu regador está vazio! Vá até o poço para reabastecer.', '🪣');
          return;
        }
        const res = this.farmSystem.waterPlot(closestPlot);
        if (res.success) {
          this.waterLevel = Math.max(0, this.waterLevel - 10);
          this.ui.setQuest('Plantação regada! À noite, aperte [Dormir 🛏️] para elas crescerem!');
        }
        this.ui.showToast(res.message, res.success ? '💧' : '⚠️');
      } else if (tool === 'seeds') {
        const res = this.farmSystem.plantSeed(closestPlot, this.selectedCrop, this.seeds);
        this.ui.updateSeedBadge();
        this.ui.showToast(res.message, res.success ? '🌱' : '⚠️');
        if (res.success) this.ui.setQuest('Semente plantada! Equipe o [4] Regador para molhar a terra!');
      } else if (tool === 'basket' || tool === 'hand') {
        // Se a planta estiver pronta, colhe!
        if (closestPlot.crop && closestPlot.crop.stage >= 3) {
          const res = this.farmSystem.harvestCrop(closestPlot, this.inventory);
          this.ui.showToast(res.message, '✨');
          this.ui.setQuest('Colheita feita! Agora selecione [3] Sementes e plante nos canteiros vazios!');
        } else if (closestPlot.crop) {
          this.ui.showToast(`A planta de ${CROP_DATA[closestPlot.crop.type].name} ainda está crescendo.`, '🌱');
        } else {
          this.ui.showToast('Canteiro pronto! Selecione [3] Sementes para plantar.', 'ℹ️');
        }
      }
      this.saveGame();
    }
  }

  updateContextualPrompt() {
    // Detecta o que está à frente do jogador e atualiza o banner de atalho contextual
    const wellDist = this.player.position.distanceTo(new THREE.Vector3(-6, 0, 4));
    if (wellDist < 2.8) {
      this.ui.setPrompt('Encher Regador', 'Aperte [E] para reabastecer de água');
      return;
    }

    const binDist = this.player.position.distanceTo(new THREE.Vector3(4, 0, -2));
    if (binDist < 2.5) {
      this.ui.setPrompt('Caixa de Vendas', 'Aperte [E] para abrir o silo e vender');
      return;
    }

    const closestAnimal = this.animalSystem.getClosestAnimal(this.player.position, 2.5);
    if (closestAnimal) {
      const name = closestAnimal.name;
      this.ui.setPrompt(`Acariciar ${name}`, 'Aperte [E] para dar carinho ❤️');
      return;
    }

    const forwardX = Math.sin(this.player.mesh.rotation.y);
    const forwardZ = Math.cos(this.player.mesh.rotation.y);
    const targetPoint = new THREE.Vector3(
      this.player.position.x + forwardX * 1.5,
      0,
      this.player.position.z + forwardZ * 1.5
    );

    const closestPlot = this.farmSystem.getClosestPlot(targetPoint, 2.0);
    if (closestPlot) {
      const tool = this.player.currentTool;
      if (closestPlot.crop && closestPlot.crop.stage >= 3) {
        this.ui.setPrompt(`Colher ${CROP_DATA[closestPlot.crop.type].name}!`, 'Aperte [E] ou Clique');
        return;
      }

      if (tool === 'hoe' && closestPlot.state === 'GRASS') {
        this.ui.setPrompt('Arar Canteiro', 'Aperte [E] com a enxada');
        return;
      }
      if (tool === 'watering-can' && closestPlot.state !== 'WATERED') {
        this.ui.setPrompt('Regar Canteiro', 'Aperte [E] com o regador');
        return;
      }
      if (tool === 'seeds' && closestPlot.state !== 'GRASS' && !closestPlot.crop) {
        const cropName = CROP_DATA[this.selectedCrop].name;
        this.ui.setPrompt(`Plantar ${cropName}`, 'Aperte [E] para semear');
        return;
      }
    }

    this.ui.setPrompt(null, null);
  }

  buySeed(cropKey) {
    const crop = CROP_DATA[cropKey];
    if (this.gold >= crop.seedPrice) {
      this.gold -= crop.seedPrice;
      if (!this.seeds[cropKey]) this.seeds[cropKey] = 0;
      this.seeds[cropKey]++;

      sounds.playCoin();
      this.ui.updateSeedBadge();
      this.ui.showToast(`Comprou 1x semente de ${crop.name}!`, '🪙');
      this.saveGame();
    } else {
      this.ui.showToast('Você não tem moedas de ouro suficientes!', '❌');
    }
  }

  sellItem(key, quantity = 1) {
    const prices = {
      carrot: CROP_DATA.carrot.sellPrice,
      strawberry: CROP_DATA.strawberry.sellPrice,
      corn: CROP_DATA.corn.sellPrice,
      pumpkin: CROP_DATA.pumpkin.sellPrice,
      sunflower: CROP_DATA.sunflower.sellPrice,
      egg: 18,
      milk: 35,
      wool: 40
    };

    if (this.inventory[key] && this.inventory[key] >= quantity) {
      this.inventory[key] -= quantity;
      const earned = (prices[key] || 10) * quantity;
      this.gold += earned;
      sounds.playCoin();
      this.ui.showToast(`Vendeu itens e ganhou +${earned}G!`, '🪙');
      this.saveGame();
    }
  }

  sellAllProduce() {
    let totalEarned = 0;
    const prices = {
      carrot: CROP_DATA.carrot.sellPrice,
      strawberry: CROP_DATA.strawberry.sellPrice,
      corn: CROP_DATA.corn.sellPrice,
      pumpkin: CROP_DATA.pumpkin.sellPrice,
      sunflower: CROP_DATA.sunflower.sellPrice,
      egg: 18,
      milk: 35,
      wool: 40
    };

    for (const key in this.inventory) {
      if (this.inventory[key] > 0 && prices[key]) {
        totalEarned += this.inventory[key] * prices[key];
        this.inventory[key] = 0;
      }
    }

    if (totalEarned > 0) {
      this.gold += totalEarned;
      sounds.playCoin();
      this.ui.showToast(`Vendeu toda a colheita por +${totalEarned} Moedas de Ouro!`, '💰');
      this.saveGame();
    } else {
      this.ui.showToast('Nenhum item para vender no momento.', 'ℹ️');
    }
  }

  sleepAndAdvanceDay() {
    const sleepScreen = document.getElementById('sleep-screen');
    sleepScreen.classList.add('active');

    setTimeout(() => {
      // Avança o dia
      this.day++;
      this.timeOfDay = 6.0; // 06:00 da manhã
      sounds.playRooster();

      // Crescimento das plantas
      const grown = this.farmSystem.advanceDay();
      this.animalSystem.advanceDay();

      this.ui.showToast(`Dia ${this.day} começou! ${grown} planta(s) cresceram!`, '🌅');
      this.saveGame();

      setTimeout(() => {
        sleepScreen.classList.remove('active');
      }, 1200);
    }, 1000);
  }

  updateTimeAndLighting(delta) {
    this.timeOfDay = (this.timeOfDay + delta * this.timeSpeed) % 24;

    const hours = Math.floor(this.timeOfDay);
    const minutes = Math.floor((this.timeOfDay - hours) * 60);
    const timeStr = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

    let periodStr = 'Manhã';
    let iconStr = '☀️';
    let overlayColor = 'rgba(0, 0, 0, 0)';

    if (this.timeOfDay >= 5 && this.timeOfDay < 7) {
      periodStr = 'Amanhecer';
      iconStr = '🌅';
      overlayColor = 'rgba(255, 140, 60, 0.12)';
      this.scene.background.setHex(0xfad390);
      this.scene.fog.color.setHex(0xfad390);
    } else if (this.timeOfDay >= 7 && this.timeOfDay < 17) {
      periodStr = 'Dia Ensolarado';
      iconStr = '☀️';
      overlayColor = 'rgba(0, 0, 0, 0)';
      this.scene.background.setHex(0x90caf9);
      this.scene.fog.color.setHex(0x90caf9);
    } else if (this.timeOfDay >= 17 && this.timeOfDay < 19.5) {
      periodStr = 'Pôr do Sol';
      iconStr = '🌇';
      overlayColor = 'rgba(237, 100, 30, 0.22)';
      this.scene.background.setHex(0xeb7b59);
      this.scene.fog.color.setHex(0xeb7b59);
    } else {
      periodStr = 'Noite Estrelada';
      iconStr = '🌙';
      overlayColor = 'rgba(10, 15, 30, 0.45)';
      this.scene.background.setHex(0x131a28);
      this.scene.fog.color.setHex(0x131a28);
    }

    this.ambientOverlay.style.backgroundColor = overlayColor;
    const timeOfDayRatio = this.timeOfDay / 24;
    this.world.setLighting(timeOfDayRatio);

    this.ui.updateHUD(
      this.gold,
      this.day,
      this.season,
      timeStr,
      periodStr,
      iconStr,
      this.waterLevel
    );
  }

  saveGame() {
    try {
      const saveData = {
        gold: this.gold,
        day: this.day,
        waterLevel: this.waterLevel,
        seeds: this.seeds,
        inventory: this.inventory,
        plots: this.farmSystem.plots.map((p) => ({
          id: p.id,
          state: p.state,
          crop: p.crop
        }))
      };
      localStorage.setItem('valeverde_farm_save', JSON.stringify(saveData));
    } catch (e) {
      console.warn('Erro ao salvar:', e);
    }
  }

  loadGame() {
    try {
      const raw = localStorage.getItem('valeverde_farm_save');
      if (!raw) return;
      const data = JSON.parse(raw);

      if (data.gold !== undefined) this.gold = data.gold;
      if (data.day !== undefined) this.day = data.day;
      if (data.waterLevel !== undefined) this.waterLevel = data.waterLevel;
      if (data.seeds) this.seeds = { ...this.seeds, ...data.seeds };
      if (data.inventory) this.inventory = { ...this.inventory, ...data.inventory };

      if (data.plots && Array.isArray(data.plots)) {
        data.plots.forEach((savedPlot) => {
          const plot = this.farmSystem.plots.find((p) => p.id === savedPlot.id);
          if (plot) {
            plot.state = savedPlot.state;
            plot.crop = savedPlot.crop;
            if (plot.state === 'TILLED') plot.dirtMesh.material = this.farmSystem.matTilled;
            if (plot.state === 'WATERED') plot.dirtMesh.material = this.farmSystem.matWatered;
            if (plot.crop) this.farmSystem.rebuildCropMesh(plot);
          }
        });
      }
    } catch (e) {
      console.warn('Erro ao carregar save:', e);
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = Math.min(this.clock.getDelta(), 0.1);

    this.player.update(delta, this.farmSystem, this.animalSystem, this.world, () => this.executeCurrentAction());
    this.world.update(delta, this.timeOfDay / 24);
    this.farmSystem.update(delta);
    this.animalSystem.update(delta);

    this.updateTimeAndLighting(delta);
    this.updateContextualPrompt();

    this.renderer.render(this.scene, this.camera);
  }
}

// Inicia o jogo quando a página estiver carregada
window.addEventListener('DOMContentLoaded', () => {
  window.farmGame = new FarmGame();
});
