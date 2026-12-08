// Rancho do Boiadeiro 3D - Sistema de Simulação e Economia da Fazenda

class FarmState {
  constructor() {
    this.money = 15000;
    this.milk = 0;
    this.feedBags = 10;
    this.reputation = 4;
    
    // Tempo da Fazenda
    this.day = 1;
    this.timeOfDay = 8.0; // 8:00 AM
    this.timeSpeed = 0.05; // Velocidade do ciclo dia/noite

    // Benfeitorias compradas
    this.upgrades = {
      windmill: false,
      largeTroughs: false,
      tractor: false
    };

    // Cochos da fazenda
    this.troughs = {
      feed: { current: 60, max: 100 },
      salt: { current: 50, max: 100 },
      water: { current: 80, max: 100 }
    };

    // Rebanho
    this.cows = [];
    this.cowIdCounter = 1;
    this.selectedCow = null;
    this.ledCow = null; // Boi sendo conduzido pelo laço

    // Sistema de Missões Dinâmicas
    this.currentQuestIndex = 0;
    this.quests = [
      {
        id: 'q1',
        title: 'Missão: Chamar a Boiada',
        desc: 'Toque o berrante [H] para reunir o rebanho ao seu redor.',
        reward: 600,
        completed: false,
        check: (event) => event === 'berrante'
      },
      {
        id: 'q2',
        title: 'Missão: Tratar o Gado no Cocho',
        desc: 'Aproxime-se do cocho de madeira e aperte [E] para abastecer com ração.',
        reward: 800,
        completed: false,
        check: (event) => event === 'fill_trough'
      },
      {
        id: 'q3',
        title: 'Missão: Acariciar um Boi',
        desc: 'Chegue perto de um boi, selecione-o e faça um agrado para acalmá-lo.',
        reward: 500,
        completed: false,
        check: (event) => event === 'pet_cow'
      },
      {
        id: 'q4',
        title: 'Missão: Tirar Leite Fresco',
        desc: 'Vá até a vaca malhada e aperte [F] ou clique no botão para tirar leite.',
        reward: 900,
        completed: false,
        check: (event) => event === 'milk_cow'
      },
      {
        id: 'q5',
        title: 'Missão: Expandir o Rebanho',
        desc: 'Abra a Casa do Colono [B] e compre um novo bezerro ou garrote.',
        reward: 1200,
        completed: false,
        check: (event) => event === 'buy_animal'
      },
      {
        id: 'q6',
        title: 'Missão: Vender no Caminhão',
        desc: 'Vá até o Caminhão Boiadeiro [V] e embarque um animal gordo para lucrar!',
        reward: 2000,
        completed: false,
        check: (event) => event === 'sell_cow'
      }
    ];

    // Nomes típicos para os bois e vacas
    this.cowNames = [
      'Nelore Soberano', 'Bruto Sertanejo', 'Capricho', 'Faraó', 
      'Dourado', 'Barão', 'Estrela', 'Mimosa', 'Pintado', 
      'Trovão', 'Titan Nelore', 'Boneca', 'Marreco', 'Diamante'
    ];
  }

  // Gera dados de um novo animal
  createCowData(breed = 'nelore', initialWeight = null) {
    const id = this.cowIdCounter++;
    const name = this.cowNames[(id - 1) % this.cowNames.length] + (id > this.cowNames.length ? ` ${id}` : '');
    
    let weight = initialWeight;
    let growth = 60;
    let basePricePerKg = 10.33; // ~ R$ 310 por arroba (@ = 15kg carcaça, ~30kg vivo)

    if (breed === 'calf') {
      weight = weight || 160 + Math.random() * 40;
      growth = 30;
    } else if (breed === 'nelore') {
      weight = weight || 420 + Math.random() * 60;
      growth = 75;
    } else if (breed === 'angus') {
      weight = weight || 450 + Math.random() * 80;
      growth = 80;
      basePricePerKg = 12.5; // Carne nobre
    } else if (breed === 'dairy') {
      weight = weight || 400 + Math.random() * 50;
      growth = 70;
      basePricePerKg = 9.5;
    } else if (breed === 'champion') {
      weight = weight || 780 + Math.random() * 100;
      growth = 100;
      basePricePerKg = 16.0; // Touro PO
    }

    const cowData = {
      id: id,
      name: name,
      breed: breed,
      weight: Math.round(weight),
      growth: growth,
      hunger: 70 + Math.random() * 25,
      thirst: 75 + Math.random() * 20,
      milkReady: breed === 'dairy' ? 12 : 0,
      basePricePerKg: basePricePerKg,
      price: Math.round(weight * basePricePerKg),
      happiness: 80,
      
      // Estado de IA e Locomoção
      position: new THREE.Vector3(0, 0, 0),
      targetPos: new THREE.Vector3(0, 0, 0),
      speed: 1.5 + Math.random() * 0.5,
      state: 'grazing', // 'grazing', 'walking', 'eating_trough', 'drinking', 'following'
      stateTimer: 2 + Math.random() * 5,
      walkCycle: Math.random() * Math.PI,
      model: null // Link com a malha 3D
    };

    return cowData;
  }

  // Atualização da simulação a cada segundo
  updateSimulation(delta) {
    // 1. Atualizar ciclo do dia
    this.timeOfDay += delta * this.timeSpeed;
    if (this.timeOfDay >= 24) {
      this.timeOfDay -= 24;
      this.day++;
      this.showToast(`🌅 Um novo amanhecer! Bem-vindo ao Dia ${this.day}.`, 'info');
      // Geração diária de leite nas vacas
      this.cows.forEach(c => {
        if (c.breed === 'dairy') {
          c.milkReady = Math.min(25, c.milkReady + 15);
        }
      });
    }

    // 2. Moinho automático enche os bebedouros
    if (this.upgrades.windmill) {
      this.troughs.water.current = Math.min(this.troughs.water.max, this.troughs.water.current + delta * 2);
    }

    // 3. Simulação fisiológica do gado (Fome, Sede, Engorda)
    const growthRateBonus = this.upgrades.largeTroughs ? 1.4 : 1.0;

    this.cows.forEach(cow => {
      // Perda gradual de fome e sede
      cow.hunger = Math.max(0, cow.hunger - delta * 0.4);
      cow.thirst = Math.max(0, cow.thirst - delta * 0.5);

      // Engorda se estiver bem alimentado e hidratado
      if (cow.hunger > 50 && cow.thirst > 50) {
        cow.weight += delta * 0.25 * growthRateBonus;
        cow.growth = Math.min(100, cow.growth + delta * 0.1);
        cow.price = Math.round(cow.weight * cow.basePricePerKg);
      }

      // Vaca produz leite se hidratada
      if (cow.breed === 'dairy' && cow.thirst > 40) {
        cow.milkReady = Math.min(25, cow.milkReady + delta * 0.15);
      }
    });

    this.updateHUD();
  }

  // Notificação Toast na tela
  showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = message;
    container.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 3000);
  }

  // Atualizar valores do HUD
  updateHUD() {
    // Dinheiro
    const moneyEl = document.getElementById('hud-money');
    if (moneyEl) moneyEl.textContent = `R$ ${Math.floor(this.money).toLocaleString('pt-BR')}`;

    // Rebanho
    const cattleEl = document.getElementById('hud-cattle-count');
    if (cattleEl) cattleEl.textContent = `${this.cows.length} ${this.cows.length === 1 ? 'Boi' : 'Bois'}`;

    // Leite
    const milkEl = document.getElementById('hud-milk-count');
    if (milkEl) milkEl.textContent = `${Math.floor(this.milk)} L`;

    // Ração
    const feedEl = document.getElementById('hud-feed-count');
    if (feedEl) feedEl.textContent = `${this.feedBags} sacos`;

    // Relógio / Horário do Dia
    const hours = Math.floor(this.timeOfDay);
    const minutes = Math.floor((this.timeOfDay % 1) * 60);
    const timeFormatted = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    const timeTextEl = document.getElementById('hud-time-text');
    if (timeTextEl) timeTextEl.textContent = `Dia ${this.day} - ${timeFormatted}`;

    const emojiEl = document.getElementById('hud-time-emoji');
    if (emojiEl) {
      if (this.timeOfDay >= 6 && this.timeOfDay < 17) emojiEl.textContent = '☀️';
      else if (this.timeOfDay >= 17 && this.timeOfDay < 19) emojiEl.textContent = '🌅';
      else emojiEl.textContent = '🌙';
    }

    // Atualizar Missão Atual
    this.updateQuestHUD();

    // Se houver um boi inspecionado no card, atualizar stats em tempo real
    if (this.selectedCow) {
      this.updateCowCard(this.selectedCow);
    }
  }

  // Atualiza painel de missões
  updateQuestHUD() {
    const quest = this.quests[this.currentQuestIndex];
    const titleEl = document.getElementById('quest-title');
    const descEl = document.getElementById('quest-desc');
    const rewardEl = document.getElementById('quest-reward');

    if (quest && !quest.completed) {
      if (titleEl) titleEl.textContent = quest.title;
      if (descEl) descEl.textContent = quest.desc;
      if (rewardEl) rewardEl.textContent = `+R$ ${quest.reward}`;
    } else {
      if (titleEl) titleEl.textContent = 'Rancho Próspero!';
      if (descEl) descEl.textContent = 'Todas as missões foram cumpridas. Continue enriquecendo o rancho!';
      if (rewardEl) rewardEl.textContent = '🏆 Mestre';
    }
  }

  // Disparar evento de missão
  triggerQuestEvent(eventName) {
    const quest = this.quests[this.currentQuestIndex];
    if (quest && !quest.completed && quest.check(eventName)) {
      quest.completed = true;
      this.money += quest.reward;
      window.ranchAudio?.playMissionSuccess();
      this.showToast(`🎉 <strong>${quest.title} Concluída!</strong> +R$ ${quest.reward}`, 'success');
      this.currentQuestIndex++;
      this.updateHUD();
    }
  }

  // Atualizar Card de Inspeção de um Boi
  updateCowCard(cow) {
    const card = document.getElementById('cow-card');
    if (!card) return;

    document.getElementById('cow-name').textContent = cow.name;
    
    // Raça formatada
    const breedBadges = {
      nelore: 'Nelore Zebuíno PO',
      angus: 'Black Angus Nobre',
      dairy: 'Girolando Leiteira',
      champion: 'Grande Campeão Reprodutor',
      calf: 'Bezerro Nelore Jovem'
    };
    document.getElementById('cow-breed').textContent = breedBadges[cow.breed] || 'Gado Mestiço';

    const arrobas = (cow.weight / 30).toFixed(1);
    document.getElementById('cow-weight').textContent = `${Math.floor(cow.weight)} kg (${arrobas} @)`;

    // Barras
    document.getElementById('cow-growth-val').textContent = `${Math.floor(cow.growth)}%`;
    document.getElementById('cow-growth-bar').style.width = `${cow.growth}%`;

    document.getElementById('cow-hunger-val').textContent = `${Math.floor(cow.hunger)}%`;
    document.getElementById('cow-hunger-bar').style.width = `${cow.hunger}%`;

    document.getElementById('cow-thirst-val').textContent = `${Math.floor(cow.thirst)}%`;
    document.getElementById('cow-thirst-bar').style.width = `${cow.thirst}%`;

    document.getElementById('cow-price-val').textContent = `R$ ${Math.floor(cow.price).toLocaleString('pt-BR')}`;

    // Botão de ordenha só visível para vacas
    const milkBtn = document.getElementById('btn-milk-cow');
    if (milkBtn) {
      if (cow.breed === 'dairy' && cow.milkReady >= 5) {
        milkBtn.classList.remove('hidden');
        milkBtn.textContent = `🥛 Tirar Leite (${Math.floor(cow.milkReady)}L)`;
      } else {
        milkBtn.classList.add('hidden');
      }
    }
  }
}

window.farmState = new FarmState();
