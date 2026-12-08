/**
 * ===================================================================
 * MARVEL: BATALHA INFINITA - HERÓIS, HABILIDADES E ULTIMATES
 * ===================================================================
 */

const HERO_DATABASE = {
  iron_man: {
    id: 'iron_man',
    name: 'HOMEM DE FERRO',
    alias: 'Tony Stark • O Vingador Blindado',
    desc: 'Equipado com a armadura Bleeding Edge de nanotecnologia. Ataca à distância com repulsores e Unibeam devastador.',
    color: '#E62429',
    accentColor: '#00F0FF',
    maxHp: 125,
    speed: 5.2,
    radius: 22,
    powerStat: 90,
    speedStat: 85,
    defenseStat: 75,
    basicSkillName: 'Repulsores Estáveis',
    basicSkillDesc: 'Disparo contínuo de energia de plasma azul',
    specialSkillName: 'Micro-Mísseis Teleguiados',
    specialSkillDesc: '6 mísseis teleguiados que buscam alvos e explodem',
    ultSkillName: 'Unibeam Total',
    ultSkillDesc: 'Feixe laser colossal que derrete tudo à frente',
    specialCd: 4.5,
  },
  spiderman: {
    id: 'spiderman',
    name: 'HOMEM-ARANHA',
    alias: 'Peter Parker • O Amigão da Vizinhança',
    desc: 'Ágil e acrobático. Lança teias que prendem e desaceleram inimigos, com instinto de Sentido Aranha para esquivas.',
    color: '#DC2626',
    accentColor: '#3B82F6',
    maxHp: 105,
    speed: 6.3,
    radius: 20,
    powerStat: 75,
    speedStat: 98,
    defenseStat: 65,
    basicSkillName: 'Disparo de Teia',
    basicSkillDesc: 'Projéteis pegajosos que diminuem velocidade dos inimigos',
    specialSkillName: 'Puxão com Impacto',
    specialSkillDesc: 'Puxa o inimigo com teias e causa onda de choque',
    ultSkillName: 'Ciclone de Teias',
    ultSkillDesc: 'Gira em 360° imobilizando e esmagando todos na tela',
    specialCd: 3.8,
  },
  thor: {
    id: 'thor',
    name: 'THOR',
    alias: 'Thor Odinson • Deus do Trovão',
    desc: 'Guerreiro de Asgard de força divina. Arremessa o Mjolnir e controla os relâmpagos mais poderosos dos Nove Reinos.',
    color: '#0284C7',
    accentColor: '#38BDF8',
    maxHp: 165,
    speed: 4.8,
    radius: 24,
    powerStat: 95,
    speedStat: 70,
    defenseStat: 90,
    basicSkillName: 'Arremesso do Mjolnir',
    basicSkillDesc: 'Martelo perfurante que causa dano na ida E na volta',
    specialSkillName: 'Relâmpago em Cadeia',
    specialSkillDesc: 'Descarga elétrica que salta entre até 6 alvos',
    ultSkillName: 'Fúria de Asgard',
    ultSkillDesc: 'Tempestade de relâmpagos massiva em toda a arena',
    specialCd: 5.0,
  },
  scarlet_witch: {
    id: 'scarlet_witch',
    name: 'FEITICEIRA ESCARLATE',
    alias: 'Wanda Maximoff • Entidade do Caos',
    desc: 'Maga cósmica com manipulação da realidade. Seus feitiços criam vórtices gravitacionais e paralisam o tempo.',
    color: '#FF0055',
    accentColor: '#A855F7',
    maxHp: 100,
    speed: 5.1,
    radius: 21,
    powerStat: 98,
    speedStat: 75,
    defenseStat: 60,
    basicSkillName: 'Orbes do Caos',
    basicSkillDesc: 'Esferas psíquicas que explodem em área no impacto',
    specialSkillName: 'Vórtice da Realidade',
    specialSkillDesc: 'Buraco gravitacional que atrai inimigos e implode',
    ultSkillName: 'Apocalipse do Caos',
    ultSkillDesc: 'Congela inimigos e detona runas simultâneas de dano',
    specialCd: 5.5,
  },
  cap: {
    id: 'cap',
    name: 'CAPITÃO AMÉRICA',
    alias: 'Steve Rogers • O Primeiro Vingador',
    desc: 'Líder dos Vingadores armado com o escudo de Vibranium. Defesa impenetrável e arremessos ricocheteantes.',
    color: '#1D4ED8',
    accentColor: '#E62429',
    maxHp: 155,
    speed: 5.3,
    radius: 23,
    powerStat: 80,
    speedStat: 80,
    defenseStat: 95,
    basicSkillName: 'Escudo Ricochete',
    basicSkillDesc: 'Escudo que pula de um alvo para outro antes de voltar',
    specialSkillName: 'Investida com Escudo',
    specialSkillDesc: 'Arrancada com escudo que empurra inimigos com invulnerabilidade',
    ultSkillName: 'Vingadores, Avante!',
    ultSkillDesc: 'Gera barreira impenetrável e velocidade dobrada',
    specialCd: 4.2,
  },
  hulk: {
    id: 'hulk',
    name: 'HULK',
    alias: 'Bruce Banner • O Gigante Esmeralda',
    desc: 'Força bruta descomunal alimentada pela fúria gama. Seus impactos geram terremotos e seu modo fúria regenera vida.',
    color: '#15803D',
    accentColor: '#4ADE80',
    maxHp: 215,
    speed: 4.6,
    radius: 27,
    powerStat: 100,
    speedStat: 68,
    defenseStat: 98,
    basicSkillName: 'Onda de Choque Gama',
    basicSkillDesc: 'Impacto sísmico frontal de curto alcance que varre múltiplos inimigos',
    specialSkillName: 'Salto Esmagador (Hulk Smash)',
    specialSkillDesc: 'Salta e aterrissa com estrondo atordoante e dano em área maciço',
    ultSkillName: 'FÚRIA ESMERALDA TOTAL',
    ultSkillDesc: 'Entra em frenesi colateral, cura 100 HP e desencadeia terremotos contínuos',
    specialCd: 4.8,
  },
  doctor_strange: {
    id: 'doctor_strange',
    name: 'DOUTOR ESTRANHO',
    alias: 'Stephen Strange • Mago Supremo',
    desc: 'Mestre das Artes Místicas. Domina feitiços de mandalas rúnicas, espelhos dimensionais e a manipulação temporal.',
    color: '#0D9488',
    accentColor: '#F59E0B',
    maxHp: 110,
    speed: 5.4,
    radius: 21,
    powerStat: 94,
    speedStat: 82,
    defenseStat: 78,
    basicSkillName: 'Mandalas Eldritch',
    basicSkillDesc: 'Disparos cortantes de energia mística rúnica dourada',
    specialSkillName: 'Espelho Dimensional',
    specialSkillDesc: 'Barreira mágica que reflete disparos inimigos e fatia monstros próximos',
    ultSkillName: 'OLHO DE AGAMOTTO',
    ultSkillDesc: 'Manipula o tempo: congela todos os inimigos na arena e restaura vida completa',
    specialCd: 4.0,
  }
};

class HeroPlayer {
  constructor(heroKey, startX, startY) {
    const config = HERO_DATABASE[heroKey] || HERO_DATABASE.iron_man;
    this.key = heroKey;
    this.name = config.name;
    this.color = config.color;
    this.accentColor = config.accentColor;

    // Posição e física
    this.x = startX;
    this.y = startY;
    this.vx = 0;
    this.vy = 0;
    this.angle = 0;
    this.radius = config.radius;
    this.baseSpeed = config.speed;
    this.speed = config.speed;

    // Vida e Nível
    this.maxHp = config.maxHp;
    this.hp = this.maxHp;
    this.level = 1;
    this.shieldHp = 0;

    // Medidor de Ultimate (0 a 100%)
    this.ultPercent = 0;
    this.isUltActive = false;
    this.ultTimer = 0;

    // Recargas de Habilidades
    this.specialCdMax = config.specialCd;
    this.specialCdCurrent = 0;

    this.dashCdMax = 1.2;
    this.dashCdCurrent = 0;
    this.isDashing = false;
    this.dashDuration = 0;

    // Disparos e Projéteis do Jogador
    this.projectiles = [];
    this.basicAttackTimer = 0;
    this.basicAttackRate = 0.18;

    // Passivas e Upgrades
    this.damageMult = 1.0;
    this.areaMult = 1.0;
    this.cooldownMult = 1.0;
    this.magnetMult = 1.0;
    this.hasRevive = heroKey === 'cap'; // "Posso fazer isso o dia todo"
    this.invulnerableTimer = 0;

    // Referência do Mjolnir retornável para Thor
    this.mjolnirActive = null;
    // Referência do Escudo ricocheteante do Cap
    this.capShieldActive = null;
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  gainUlt(amount) {
    this.ultPercent = Math.min(100, this.ultPercent + amount);
  }

  takeDamage(amount) {
    if (this.invulnerableTimer > 0 || this.isDashing) return 0;

    // Passiva Homem-Aranha: Sentido Aranha (esquiva 25%)
    if (this.key === 'spiderman' && Math.random() < 0.25) {
      particles.addComicPopup(this.x, this.y, 'ESQUIVA!', '#00F0FF');
      sound.playWebThwip();
      return 0;
    }

    // Passiva Doutor Estranho: Ilusão Dimensional (18% de esquiva)
    if (this.key === 'doctor_strange' && Math.random() < 0.18) {
      particles.addComicPopup(this.x, this.y, 'ILUSÃO!', '#F59E0B');
      sound.playMysticChime();
      return 0;
    }

    // Passiva Hulk: Pele Gama Resistente (reduz dano em 22%)
    if (this.key === 'hulk') {
      amount *= 0.78;
    }

    // Absorção pelo escudo de energia se tiver
    if (this.shieldHp > 0) {
      if (this.shieldHp >= amount) {
        this.shieldHp -= amount;
        particles.createSparks(this.x, this.y, '#00F0FF', 6, 2);
        return 0;
      } else {
        amount -= this.shieldHp;
        this.shieldHp = 0;
      }
    }

    this.hp -= amount;
    particles.shake(6);
    particles.createSparks(this.x, this.y, '#FF0055', 10, 4);

    // Passiva Capitão América: Reviver / Sobreviver
    if (this.hp <= 0 && this.hasRevive) {
      this.hp = 1;
      this.hasRevive = false;
      this.invulnerableTimer = 3.5;
      this.shieldHp = 50;
      particles.addComicPopup(this.x, this.y, 'POSSO FAZER O DIA TODO!', '#F7B928');
      sound.playShieldClang();
      return 0;
    }

    return amount;
  }

  // DISPARO DE ATAQUE BÁSICO
  fireBasic(targetX, targetY) {
    if (this.basicAttackTimer > 0) return;
    this.basicAttackTimer = this.basicAttackRate;

    const angle = Math.atan2(targetY - this.y, targetX - this.x);

    if (this.key === 'iron_man') {
      sound.playLaser();
      this.projectiles.push({
        type: 'repulsor',
        x: this.x + Math.cos(angle) * this.radius,
        y: this.y + Math.sin(angle) * this.radius,
        vx: Math.cos(angle) * 16,
        vy: Math.sin(angle) * 16,
        radius: 6,
        damage: 26 * this.damageMult,
        color: '#00F0FF',
        pierce: 1,
        life: 60
      });

    } else if (this.key === 'spiderman') {
      sound.playWebThwip();
      // Disparo duplo de teias
      for (let offset of [-0.08, 0.08]) {
        this.projectiles.push({
          type: 'web_ball',
          x: this.x,
          y: this.y,
          vx: Math.cos(angle + offset) * 14,
          vy: Math.sin(angle + offset) * 14,
          radius: 8,
          damage: 18 * this.damageMult,
          color: '#FFFFFF',
          slows: true,
          life: 55
        });
      }

    } else if (this.key === 'thor') {
      // Thor arremessa o martelo Mjolnir se não estiver em voo
      if (!this.mjolnirActive) {
        sound.playShieldClang();
        const mjolnir = {
          type: 'mjolnir',
          x: this.x,
          y: this.y,
          vx: Math.cos(angle) * 15,
          vy: Math.sin(angle) * 15,
          targetDist: 380,
          distTraveled: 0,
          isReturning: false,
          radius: 14,
          damage: 46 * this.damageMult,
          color: '#E2E8F0',
          life: 140
        };
        this.mjolnirActive = mjolnir;
        this.projectiles.push(mjolnir);
      }

    } else if (this.key === 'scarlet_witch') {
      sound.playChaosMagic();
      this.projectiles.push({
        type: 'chaos_orb',
        x: this.x,
        y: this.y,
        vx: Math.cos(angle) * 12,
        vy: Math.sin(angle) * 12,
        radius: 11 * this.areaMult,
        damage: 34 * this.damageMult,
        color: '#FF0055',
        isExplosive: true,
        life: 65
      });

    } else if (this.key === 'cap') {
      // Capitão arremessa o Escudo de Vibranium se não estiver arremessado
      if (!this.capShieldActive) {
        sound.playShieldClang();
        const shield = {
          type: 'cap_shield',
          x: this.x,
          y: this.y,
          vx: Math.cos(angle) * 14,
          vy: Math.sin(angle) * 14,
          bouncesLeft: 4,
          isReturning: false,
          radius: 13,
          damage: 38 * this.damageMult,
          color: '#DC2626',
          life: 160
        };
        this.capShieldActive = shield;
        this.projectiles.push(shield);
      }

    } else if (this.key === 'hulk') {
      sound.playHulkSmash();
      particles.shake(4);
      // Arco frontal de impacto gama sísmico devastador
      for (let offset of [-0.25, 0, 0.25]) {
        this.projectiles.push({
          type: 'gamma_wave',
          x: this.x + Math.cos(angle + offset) * this.radius,
          y: this.y + Math.sin(angle + offset) * this.radius,
          vx: Math.cos(angle + offset) * 12,
          vy: Math.sin(angle + offset) * 12,
          radius: 16 * this.areaMult,
          damage: 44 * this.damageMult,
          color: '#22C55E',
          pierce: 3,
          life: 26
        });
      }

    } else if (this.key === 'doctor_strange') {
      sound.playMysticChime();
      // Disparo duplo de mandalas místicas
      for (let offset of [-0.1, 0.1]) {
        this.projectiles.push({
          type: 'eldritch_mandala',
          x: this.x,
          y: this.y,
          vx: Math.cos(angle + offset) * 15,
          vy: Math.sin(angle + offset) * 15,
          radius: 10 * this.areaMult,
          damage: 34 * this.damageMult,
          color: '#F59E0B',
          pierce: 1,
          life: 60
        });
      }
    }
  }

  // HABILIDADE ESPECIAL (Q / RMB)
  useSpecial(targetX, targetY, enemiesList = []) {
    if (this.specialCdCurrent > 0) return;
    this.specialCdCurrent = this.specialCdMax * this.cooldownMult;

    const angle = Math.atan2(targetY - this.y, targetX - this.x);

    if (this.key === 'iron_man') {
      // 6 Micro-Mísseis Teleguiados
      sound.playMicroMissile();
      particles.addComicPopup(this.x, this.y, 'BARRAGEM!', '#F7B928');
      for (let i = 0; i < 6; i++) {
        const spreadAngle = angle + (i - 2.5) * 0.35;
        this.projectiles.push({
          type: 'missile',
          x: this.x,
          y: this.y,
          vx: Math.cos(spreadAngle) * 7,
          vy: Math.sin(spreadAngle) * 7,
          targetAngle: spreadAngle,
          radius: 5,
          damage: 48 * this.damageMult,
          color: '#FFA500',
          life: 90,
          isHoming: true
        });
      }

    } else if (this.key === 'spiderman') {
      // Puxão de Teia e Impacto em Área
      sound.playWebThwip();
      particles.addComicPopup(this.x, this.y, 'THWIP!', '#00F0FF');
      particles.addShockwave(this.x, this.y, 110, '#00F0FF', 5);

      // Danifica e puxa inimigos próximos
      enemiesList.forEach(e => {
        const dist = Math.hypot(e.x - this.x, e.y - this.y);
        if (dist < 180) {
          e.takeDamage(55 * this.damageMult);
          e.x += (this.x - e.x) * 0.4;
          e.y += (this.y - e.y) * 0.4;
          e.stunTimer = 1.2;
        }
      });

    } else if (this.key === 'thor') {
      // Relâmpago em Cadeia
      sound.playLightning();
      particles.addComicPopup(this.x, this.y, 'KRAK-BOOM!', '#38BDF8');
      let currentX = this.x;
      let currentY = this.y;
      let hitEnemies = [];

      for (let i = 0; i < 6; i++) {
        // Encontra o inimigo mais próximo não atingido ainda
        let nearest = null;
        let minDist = 320;
        enemiesList.forEach(e => {
          if (!hitEnemies.includes(e)) {
            const d = Math.hypot(e.x - currentX, e.y - currentY);
            if (d < minDist) {
              minDist = d;
              nearest = e;
            }
          }
        });

        if (nearest) {
          particles.addLightning(currentX, currentY, nearest.x, nearest.y, '#38BDF8');
          nearest.takeDamage(68 * this.damageMult);
          nearest.stunTimer = 0.8;
          hitEnemies.push(nearest);
          currentX = nearest.x;
          currentY = nearest.y;
        } else {
          break;
        }
      }

    } else if (this.key === 'scarlet_witch') {
      // Vórtice da Realidade
      sound.playChaosMagic();
      particles.addComicPopup(targetX, targetY, 'VÓRTICE!', '#FF0055');
      this.projectiles.push({
        type: 'gravity_vortex',
        x: targetX,
        y: targetY,
        vx: 0,
        vy: 0,
        radius: 120 * this.areaMult,
        damage: 75 * this.damageMult,
        color: '#FF0055',
        life: 80
      });

    } else if (this.key === 'cap') {
      // Investida com Escudo (Shield Bash)
      sound.playShieldClang();
      particles.addComicPopup(this.x, this.y, 'INVESTIDA!', '#F7B928');
      this.isDashing = true;
      this.dashDuration = 0.35;
      this.invulnerableTimer = 0.5;
      this.vx = Math.cos(angle) * 18;
      this.vy = Math.sin(angle) * 18;

      // Atropela e arremessa inimigos
      enemiesList.forEach(e => {
        const dist = Math.hypot(e.x - this.x, e.y - this.y);
        if (dist < 90) {
          e.takeDamage(60 * this.damageMult);
          e.vx = Math.cos(angle) * 14;
          e.vy = Math.sin(angle) * 14;
          e.stunTimer = 1.0;
        }
      });

    } else if (this.key === 'hulk') {
      // Salto Esmagador (Hulk Smash)
      sound.playHulkSmash();
      particles.addComicPopup(targetX, targetY, 'HULK SMASH!', '#22C55E');
      this.invulnerableTimer = 0.5;

      // Teleporta/Salva posição de salto
      this.x = targetX;
      this.y = targetY;
      particles.shake(22);
      particles.addShockwave(this.x, this.y, 170 * this.areaMult, '#22C55E', 8);
      sound.playExplosion();

      enemiesList.forEach(e => {
        const dist = Math.hypot(e.x - this.x, e.y - this.y);
        if (dist < 170 * this.areaMult) {
          e.takeDamage(100 * this.damageMult);
          e.stunTimer = 2.0;
          particles.createSparks(e.x, e.y, '#22C55E', 12, 6);
        }
      });

    } else if (this.key === 'doctor_strange') {
      // Espelho Dimensional (Mirror Dimension)
      sound.playMysticChime();
      particles.addComicPopup(targetX, targetY, 'ESPELHO DIMENSIONAL!', '#F59E0B');
      this.projectiles.push({
        type: 'mirror_dimension',
        x: targetX,
        y: targetY,
        vx: 0,
        vy: 0,
        radius: 95 * this.areaMult,
        damage: 85 * this.damageMult,
        color: '#F59E0B',
        life: 140
      });
    }
  }

  // ESQUIVA / DASH
  dash(targetX, targetY) {
    if (this.dashCdCurrent > 0) return;
    this.dashCdCurrent = this.dashCdMax;
    this.isDashing = true;
    this.dashDuration = 0.22;
    sound.playDash();

    const angle = Math.atan2(targetY - this.y, targetX - this.x);
    this.vx = Math.cos(angle) * (this.speed * 2.8);
    this.vy = Math.sin(angle) * (this.speed * 2.8);
    particles.addShockwave(this.x, this.y, 45, '#00F0FF', 3);
  }

  // SUPER PODER / ULTIMATE (E / F)
  useUltimate(enemiesList = []) {
    if (this.ultPercent < 100 || this.isUltActive) return;
    this.ultPercent = 0;
    this.isUltActive = true;
    this.invulnerableTimer = 2.0;

    if (this.key === 'iron_man') {
      // Unibeam Máximo Contínuo
      sound.playUnibeam();
      particles.shake(18);
      particles.addComicPopup(this.x, this.y, 'UNIBEAM MÁXIMO!', '#00F0FF');
      this.ultTimer = 2.0; // 2 segundos de feixe laser

    } else if (this.key === 'spiderman') {
      // Ciclone de Teias
      sound.playWebThwip();
      particles.shake(14);
      particles.addComicPopup(this.x, this.y, 'CICLONE ARANHA!', '#DC2626');
      particles.addShockwave(this.x, this.y, 350, '#FFFFFF', 8);

      enemiesList.forEach(e => {
        e.takeDamage(130 * this.damageMult);
        e.stunTimer = 3.0; // congelado em teias
        particles.addComicPopup(e.x, e.y, 'PRESO!', '#FFFFFF');
      });
      this.isUltActive = false;

    } else if (this.key === 'thor') {
      // Fúria de Asgard (Tempestade de Trovões)
      sound.playLightning();
      particles.shake(22);
      particles.addComicPopup(this.x, this.y, 'PELO PODER DE THOR!', '#38BDF8');

      // 12 raios massivos aleatórios
      for (let i = 0; i < 12; i++) {
        setTimeout(() => {
          const rx = this.x + (Math.random() - 0.5) * 800;
          const ry = this.y + (Math.random() - 0.5) * 600;
          particles.addLightning(rx, -100, rx, ry, '#38BDF8');
          particles.addShockwave(rx, ry, 90, '#38BDF8', 5);
          sound.playExplosion();

          enemiesList.forEach(e => {
            if (Math.hypot(e.x - rx, e.y - ry) < 95) {
              e.takeDamage(160 * this.damageMult);
            }
          });
        }, i * 140);
      }
      this.isUltActive = false;

    } else if (this.key === 'scarlet_witch') {
      // Apocalipse do Caos
      sound.playChaosMagic();
      particles.shake(20);
      particles.addComicPopup(this.x, this.y, 'REALIDADE DISTORCIDA!', '#FF0055');
      particles.addShockwave(this.x, this.y, 450, '#FF0055', 8);

      enemiesList.forEach(e => {
        e.takeDamage(180 * this.damageMult);
        e.stunTimer = 2.5;
        particles.createSparks(e.x, e.y, '#FF0055', 12, 5);
      });
      this.isUltActive = false;

    } else if (this.key === 'cap') {
      // Vingadores, Avante!
      sound.playShieldClang();
      particles.shake(15);
      particles.addComicPopup(this.x, this.y, 'VINGADORES, AVANTE!', '#F7B928');
      this.shieldHp += 120;
      this.speed *= 1.4;
      this.invulnerableTimer = 4.0;
      setTimeout(() => {
        this.speed = this.baseSpeed;
      }, 6000);
      this.isUltActive = false;

    } else if (this.key === 'hulk') {
      // FÚRIA TITÂNICA ILIMITADA (Hulk Smash Total)
      sound.playHulkRoar();
      particles.shake(25);
      particles.addComicPopup(this.x, this.y, 'FÚRIA ESMERALDA TOTAL!', '#22C55E');
      this.heal(100);
      this.invulnerableTimer = 3.5;

      for (let i = 0; i < 6; i++) {
        setTimeout(() => {
          particles.shake(18);
          particles.addShockwave(this.x, this.y, 220 + i * 40, '#22C55E', 8);
          sound.playHulkSmash();
          enemiesList.forEach(e => {
            const dist = Math.hypot(e.x - this.x, e.y - this.y);
            if (dist < 260 + i * 40) {
              e.takeDamage(70 * this.damageMult);
              e.stunTimer = 1.5;
            }
          });
        }, i * 280);
      }
      this.isUltActive = false;

    } else if (this.key === 'doctor_strange') {
      // OLHO DE AGAMOTTO: LOOP TEMPORAL
      sound.playMysticChime();
      particles.shake(15);
      particles.addComicPopup(this.x, this.y, 'OLHO DE AGAMOTTO!', '#10B981');
      particles.addShockwave(this.x, this.y, 500, '#10B981', 8);

      // Rebobina a vida completa de Stephen Strange
      this.hp = this.maxHp;

      // Congela todos os inimigos da arena no tempo
      enemiesList.forEach(e => {
        e.stunTimer = 4.0;
        e.takeDamage(130 * this.damageMult);
        particles.addComicPopup(e.x, e.y, 'CONGELADO NO TEMPO!', '#10B981');
      });
      this.isUltActive = false;
    }
  }

  // LOOP DE ATUALIZAÇÃO DO HERÓI
  update(dt, arenaWidth, arenaHeight, enemiesList = []) {
    // Regeneração de Fúria Gama do Hulk quando HP < 50%
    if (this.key === 'hulk' && this.hp < this.maxHp * 0.5) {
      this.heal(dt * 12);
      if (Math.random() < 0.2) {
        particles.createSparks(this.x, this.y, '#22C55E', 2, 2);
      }
    }

    // Redução de Timers
    if (this.basicAttackTimer > 0) this.basicAttackTimer -= dt;
    if (this.specialCdCurrent > 0) this.specialCdCurrent -= dt;
    if (this.dashCdCurrent > 0) this.dashCdCurrent -= dt;
    if (this.invulnerableTimer > 0) this.invulnerableTimer -= dt;

    // Estado de Dash
    if (this.isDashing) {
      this.dashDuration -= dt;
      if (this.dashDuration <= 0) {
        this.isDashing = false;
      }
    } else {
      // Aplica atrito suave quando não em dash
      this.vx *= 0.88;
      this.vy *= 0.88;
    }

    // Movimentação
    this.x += this.vx;
    this.y += this.vy;

    // Limites da Arena
    this.x = Math.max(this.radius, Math.min(arenaWidth - this.radius, this.x));
    this.y = Math.max(this.radius, Math.min(arenaHeight - this.radius, this.y));

    // Ultimate do Iron Man (Unibeam) enquanto ativo
    if (this.isUltActive && this.key === 'iron_man') {
      this.ultTimer -= dt;
      if (this.ultTimer <= 0) {
        this.isUltActive = false;
      } else {
        // Causa dano contínuo aos inimigos na linha do laser
        const beamAngle = this.angle;
        enemiesList.forEach(e => {
          const dx = e.x - this.x;
          const dy = e.y - this.y;
          const angleToEnemy = Math.atan2(dy, dx);
          let diff = Math.abs(beamAngle - angleToEnemy);
          if (diff > Math.PI) diff = 2 * Math.PI - diff;

          if (diff < 0.28 && Math.hypot(dx, dy) < 700) {
            e.takeDamage(6.5 * this.damageMult);
            particles.createSparks(e.x, e.y, '#00F0FF', 2, 3);
          }
        });
      }
    }

    // Atualização de Projéteis
    this.updateProjectiles(enemiesList, arenaWidth, arenaHeight);
  }

  // ATUALIZAÇÃO E FÍSICA DOS PROJÉTEIS
  updateProjectiles(enemiesList, arenaWidth, arenaHeight) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];

      // Projétil teleguiado (Micro-mísseis Iron Man)
      if (p.isHoming && enemiesList.length > 0) {
        // Encontra o alvo mais próximo
        let nearest = enemiesList[0];
        let minDist = 99999;
        enemiesList.forEach(e => {
          const d = Math.hypot(e.x - p.x, e.y - p.y);
          if (d < minDist) { minDist = d; nearest = e; }
        });

        if (nearest) {
          const targetAngle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
          p.vx += Math.cos(targetAngle) * 0.9;
          p.vy += Math.sin(targetAngle) * 0.9;
          const currentSpd = Math.hypot(p.vx, p.vy);
          if (currentSpd > 14) {
            p.vx = (p.vx / currentSpd) * 14;
            p.vy = (p.vy / currentSpd) * 14;
          }
        }
      }

      // Mjolnir do Thor (Ida e Volta)
      if (p.type === 'mjolnir') {
        p.distTraveled += Math.hypot(p.vx, p.vy);
        if (!p.isReturning && p.distTraveled >= p.targetDist) {
          p.isReturning = true;
        }

        if (p.isReturning) {
          const returnAngle = Math.atan2(this.y - p.y, this.x - p.x);
          p.vx = Math.cos(returnAngle) * 18;
          p.vy = Math.sin(returnAngle) * 18;

          // Se retornou à mão de Thor
          if (Math.hypot(this.x - p.x, this.y - p.y) < 26) {
            this.mjolnirActive = null;
            this.projectiles.splice(i, 1);
            continue;
          }
        }
      }

      // Escudo do Capitão América (Ricochete e Retorno)
      if (p.type === 'cap_shield') {
        if (p.isReturning) {
          const returnAngle = Math.atan2(this.y - p.y, this.x - p.x);
          p.vx = Math.cos(returnAngle) * 17;
          p.vy = Math.sin(returnAngle) * 17;

          if (Math.hypot(this.x - p.x, this.y - p.y) < 26) {
            this.capShieldActive = null;
            this.projectiles.splice(i, 1);
            continue;
          }
        }
      }

      // Vórtice de Gravidade (Scarlet Witch)
      if (p.type === 'gravity_vortex') {
        enemiesList.forEach(e => {
          const dx = p.x - e.x;
          const dy = p.y - e.y;
          const d = Math.hypot(dx, dy);
          if (d < p.radius) {
            e.x += (dx / d) * 3;
            e.y += (dy / d) * 3;
            e.takeDamage(1.5 * this.damageMult);
          }
        });
      }

      // Espelho Dimensional (Doctor Strange)
      if (p.type === 'mirror_dimension') {
        enemiesList.forEach(e => {
          const dx = p.x - e.x;
          const dy = p.y - e.y;
          const d = Math.hypot(dx, dy);
          if (d < p.radius) {
            e.takeDamage(2.4 * this.damageMult);
            e.slowTimer = 1.0;
          }
        });
      }

      p.x += p.vx;
      p.y += p.vy;
      p.life--;

      // Colisão de Projétil com Inimigos
      let projectileHit = false;
      for (const enemy of enemiesList) {
        const dist = Math.hypot(enemy.x - p.x, enemy.y - p.y);
        if (dist < enemy.radius + p.radius) {
          // Causa dano
          enemy.takeDamage(p.damage);
          particles.createSparks(p.x, p.y, p.color, 6, 3);

          if (p.slows) {
            enemy.slowTimer = 2.0;
          }

          if (p.isExplosive) {
            sound.playExplosion();
            particles.addShockwave(p.x, p.y, 75 * this.areaMult, p.color, 4);
            enemiesList.forEach(e2 => {
              if (Math.hypot(e2.x - p.x, e2.y - p.y) < 75 * this.areaMult) {
                e2.takeDamage(p.damage * 0.6);
              }
            });
          }

          // Lógica do Escudo Ricocheteante do Cap
          if (p.type === 'cap_shield' && p.bouncesLeft > 0) {
            p.bouncesLeft--;
            sound.playShieldClang();
            // Pula para o próximo inimigo
            let nextTarget = null;
            let minD = 280;
            enemiesList.forEach(oe => {
              if (oe !== enemy) {
                const od = Math.hypot(oe.x - p.x, oe.y - p.y);
                if (od < minD) { minD = od; nextTarget = oe; }
              }
            });

            if (nextTarget) {
              const bAngle = Math.atan2(nextTarget.y - p.y, nextTarget.x - p.x);
              p.vx = Math.cos(bAngle) * 16;
              p.vy = Math.sin(bAngle) * 16;
            } else {
              p.isReturning = true;
            }
            break; // não destrói o escudo
          }

          // Perfuração
          if (p.pierce && p.pierce > 0) {
            p.pierce--;
          } else if (p.type !== 'mjolnir' && p.type !== 'gravity_vortex' && p.type !== 'cap_shield' && p.type !== 'mirror_dimension') {
            projectileHit = true;
            break;
          }
        }
      }

      if (projectileHit || p.life <= 0) {
        if (p.type === 'mjolnir') {
          this.mjolnirActive = null;
        } else if (p.type === 'cap_shield') {
          this.capShieldActive = null;
        }
        this.projectiles.splice(i, 1);
      }
    }
  }

  // RENDERIZAÇÃO DOS PROJÉTEIS NO CANVAS
  drawProjectiles(ctx) {
    // Unibeam contínuo do Homem de Ferro
    if (this.isUltActive && this.key === 'iron_man') {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);

      // Núcleo do Feixe Laser
      const beamLen = 900;
      const grad = ctx.createLinearGradient(0, 0, beamLen, 0);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.3, '#00f0ff');
      grad.addColorStop(1, 'rgba(0, 240, 255, 0)');

      ctx.fillStyle = grad;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 25;
      ctx.fillRect(0, -22, beamLen, 44);

      // Feixe central brilhante
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, -8, beamLen, 16);

      ctx.restore();
    }

    // Desenho de cada projétil
    for (const p of this.projectiles) {
      ctx.save();
      ctx.translate(p.x, p.y);

      if (p.type === 'repulsor') {
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();

      } else if (p.type === 'web_ball') {
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();

      } else if (p.type === 'missile') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-8, -3, 14, 6);
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(6, 0, 3, 0, Math.PI * 2);
        ctx.fill();

      } else if (p.type === 'mjolnir') {
        ctx.rotate(p.life * 0.35); // Gira rápido no ar
        ctx.fillStyle = '#94a3b8';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 14;
        ctx.fillRect(-12, -8, 24, 16);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-3, 8, 6, 12);

      } else if (p.type === 'cap_shield') {
        ctx.rotate(p.life * 0.4);
        ctx.fillStyle = '#dc2626';
        ctx.shadowColor = '#dc2626';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2563eb';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.4, 0, Math.PI * 2);
        ctx.fill();

      } else if (p.type === 'gravity_vortex') {
        ctx.rotate(p.life * 0.1);
        ctx.strokeStyle = '#ff0055';
        ctx.shadowColor = '#ff0055';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 3;
        for (let ring = 1; ring <= 3; ring++) {
          ctx.beginPath();
          ctx.arc(0, 0, (p.radius / 3) * ring, 0, Math.PI * 2);
          ctx.stroke();
        }

      } else if (p.type === 'gamma_wave') {
        ctx.fillStyle = '#22c55e';
        ctx.shadowColor = '#4ade80';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();

      } else if (p.type === 'eldritch_mandala') {
        ctx.rotate(p.life * 0.2);
        ctx.strokeStyle = '#f59e0b';
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 12;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeRect(-p.radius * 0.6, -p.radius * 0.6, p.radius * 1.2, p.radius * 1.2);

      } else if (p.type === 'mirror_dimension') {
        ctx.rotate(p.life * 0.05);
        ctx.strokeStyle = '#f59e0b';
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 16;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let side = 0; side < 6; side++) {
          const a = (side / 6) * Math.PI * 2;
          const hx = Math.cos(a) * p.radius;
          const hy = Math.sin(a) * p.radius;
          if (side === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = 'rgba(245, 158, 11, 0.12)';
        ctx.fill();

      } else {
        // Padrão orbe
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }
}
