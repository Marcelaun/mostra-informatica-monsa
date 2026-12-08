/**
 * Moto Entrega 3D - Delivery Mission & Economy System
 * Gerencia o ciclo completo de pedidos: retirada no restaurante, rota pelo GPS,
 * entrega ao cliente, cálculo de tempo, gorjeta, avaliação e recompensas financeiras.
 */

import { sound } from './audio.js';

export class DeliverySystem {
  constructor(city) {
    this.city = city;

    this.money = 0;
    this.completedCount = 0;
    this.rating = 5.0;

    // Estado da missão atual
    this.activeMission = null;
    this.state = 'idle'; // 'pickup', 'delivering', 'completed'
    this.timer = 0;
    this.maxTime = 0;
    this.grauBonusAccumulator = 0;

    // Catálogo de estabelecimentos
    this.restaurants = [
      { name: 'Pizzaria Bella Roma', icon: '🍕', item: 'Pizza Grande Quatro Queijos' },
      { name: 'Cyber Burger 24h', icon: '🍔', item: 'Combo Turbo Bacon Duplo' },
      { name: 'Sushi Samurai Express', icon: '🍣', item: 'Barca Especial 40 Peças' },
      { name: 'Açaí do Grau', icon: '🍧', item: 'Açaí 700ml com Paçoca' },
      { name: 'Tacos & Burritos Mex', icon: '🌮', item: 'Combo Família Picante' },
      { name: 'Padaria Pão Dourado', icon: '🥐', item: 'Cesta de Café da Manhã' }
    ];

    this.addresses = [
      'Avenida Central, 420 - Apto 802',
      'Rua das Palmeiras, 105',
      'Alameda Santos, 78 - Cobertura',
      'Travessa dos Pássaros, 312',
      'Condomínio Vista Alegre, Bloco B',
      'Boulevard Metropolitano, 890'
    ];
  }

  /**
   * Inicia uma nova missão de entrega
   */
  startNewOrder() {
    const rest = this.restaurants[Math.floor(Math.random() * this.restaurants.length)];
    const addr = this.addresses[Math.floor(Math.random() * this.addresses.length)];

    const pickupPos = this.city.getRandomRoadPosition();
    const dropoffPos = this.city.getRandomRoadPosition();

    const baseReward = 40 + Math.floor(Math.random() * 35);
    const timeLimit = 80 + Math.floor(Math.random() * 40); // 80 a 120 segundos

    this.activeMission = {
      restaurant: rest.name,
      icon: rest.icon,
      item: rest.item,
      address: addr,
      pickup: pickupPos,
      dropoff: dropoffPos,
      reward: baseReward,
      timeLimit: timeLimit
    };

    this.state = 'pickup';
    this.timer = timeLimit;
    this.maxTime = timeLimit;
    this.grauBonusAccumulator = 0;

    // Coloca o sinalizador 3D ciano na retirada
    this.city.setTargetBeacon(pickupPos.x, pickupPos.z, 'pickup');
  }

  update(delta, playerPos, isGrau) {
    if (!this.activeMission || this.state === 'idle') return;

    if (this.state === 'delivering') {
      this.timer -= delta;
      if (this.timer < 0) this.timer = 0;

      // Acumula bônus de gorjeta se der grau durante a entrega!
      if (isGrau) {
        this.grauBonusAccumulator += Math.floor(delta * 8);
      }
    }

    // Alvo atual
    const targetPos = this.state === 'pickup' ? this.activeMission.pickup : this.activeMission.dropoff;
    const distance = Math.hypot(playerPos.x - targetPos.x, playerPos.z - targetPos.z);

    // Se o jogador chegou na área do sinalizador (raio de 4 metros)
    if (distance < 4.5) {
      if (this.state === 'pickup') {
        this._onPickupCollected();
      } else if (this.state === 'delivering') {
        this._onDeliveryComplete();
      }
    }

    return {
      state: this.state,
      distance: Math.round(distance),
      timer: Math.max(0, Math.ceil(this.timer)),
      maxTime: this.maxTime,
      mission: this.activeMission
    };
  }

  _onPickupCollected() {
    this.state = 'delivering';
    sound.playCoin();

    // Muda o sinalizador 3D para verde no local do cliente
    this.city.setTargetBeacon(this.activeMission.dropoff.x, this.activeMission.dropoff.z, 'delivery');
  }

  _onDeliveryComplete() {
    this.state = 'completed';
    sound.playDeliverySuccess();

    // Cálculo das recompensas
    const timeRatio = this.timer / this.maxTime;
    const speedBonus = timeRatio > 0.4 ? Math.floor(this.activeMission.reward * 0.35) : 0;
    const grauBonus = Math.min(25, this.grauBonusAccumulator);
    const totalPayout = this.activeMission.reward + speedBonus + grauBonus;

    this.money += totalPayout;
    this.completedCount++;

    // Avaliação do cliente baseada no tempo
    const orderStars = timeRatio > 0.5 ? 5.0 : (timeRatio > 0.2 ? 4.5 : 4.0);
    this.rating = parseFloat(((this.rating * 0.8) + (orderStars * 0.2)).toFixed(1));

    // Despacha evento com os detalhes para a UI
    const event = new CustomEvent('deliverySuccess', {
      detail: {
        totalPayout,
        baseReward: this.activeMission.reward,
        speedBonus,
        grauBonus,
        stars: orderStars,
        count: this.completedCount,
        money: this.money,
        rating: this.rating
      }
    });
    window.dispatchEvent(event);
  }

  getTargetCoords() {
    if (!this.activeMission) return null;
    return this.state === 'pickup' ? this.activeMission.pickup : this.activeMission.dropoff;
  }
}
