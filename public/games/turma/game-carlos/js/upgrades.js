/**
 * ===================================================================
 * MARVEL: BATALHA INFINITA - LABORATÓRIO STARK (UPGRADES)
 * ===================================================================
 */

const STARK_UPGRADES = [
  {
    id: 'arc_reactor',
    title: 'Reator Arc Potencializado',
    icon: '⚡',
    desc: 'Amplifica o fluxo de energia dos ataques, aumentando o dano geral em +25%.',
    apply: (player) => {
      player.damageMult += 0.25;
    }
  },
  {
    id: 'nano_armor',
    title: 'Blindagem de Nanotecnologia',
    icon: '🛡️',
    desc: 'Aumenta a Vida Máxima em +45 HP e restaura imediatamente 50% de vida.',
    apply: (player) => {
      player.maxHp += 45;
      player.heal(player.maxHp * 0.5);
    }
  },
  {
    id: 'sonic_thrusters',
    title: 'Propulsores Sônicos Stark',
    icon: '🚀',
    desc: 'Acelera os propulsores e mobilidade do herói em +22% de velocidade.',
    apply: (player) => {
      player.baseSpeed *= 1.22;
      player.speed = player.baseSpeed;
    }
  },
  {
    id: 'tactical_cooldown',
    title: 'Chips Táticos de IA (F.R.I.D.A.Y.)',
    icon: '⏱️',
    desc: 'Reduz o tempo de recarga da habilidade especial em 20%.',
    apply: (player) => {
      player.cooldownMult *= 0.8;
    }
  },
  {
    id: 'quantum_amplifier',
    title: 'Partículas Pym Amplificadas',
    icon: '🔮',
    desc: 'Aumenta o tamanho e o raio de explosão dos projéteis em +30%.',
    apply: (player) => {
      player.areaMult *= 1.3;
    }
  },
  {
    id: 'infinity_shard',
    title: 'Fragmento Cósmico de Jóia',
    icon: '💎',
    desc: 'Aumenta em +40% a taxa de carregamento do Super Poder Vingador.',
    apply: (player) => {
      player.gainUlt(35);
    }
  },
  {
    id: 'vibranium_weave',
    title: 'Malha de Vibranium de Wakanda',
    icon: '⭐',
    desc: 'Gera um escudo permanente de energia de 50 pontos para absorver danos.',
    apply: (player) => {
      player.shieldHp += 50;
    }
  },
  {
    id: 'magnetic_collector',
    title: 'Campo Magnético de Coleta',
    icon: '🧲',
    desc: 'Aumenta em 80% o raio de atração para sugar orbes de vida e energia.',
    apply: (player) => {
      player.magnetMult = (player.magnetMult || 1.0) * 1.8;
    }
  }
];

class UpgradeManager {
  static getRandomOptions(count = 3) {
    const shuffled = [...STARK_UPGRADES].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }
}
