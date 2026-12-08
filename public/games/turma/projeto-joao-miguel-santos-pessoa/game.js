// ==========================================
// FREE FIRE 2D: ILHA DA SOBREVIVÊNCIA
// Mecânicas completas: Safe Zone, Capa (Headshot),
// AirDrop, Gel (Gloo Wall), Bots IA, Loot e Booyah!
// ==========================================

const MAP_WIDTH = 3200;
const MAP_HEIGHT = 3200;

// Definição das Armas
const WEAPONS = {
    AK47: {
        name: 'AK47',
        damage: 38,
        headshotDamage: 125,
        fireRate: 150, // ms entre tiros
        magSize: 30,
        maxReserve: 120,
        reloadTime: 1800,
        spread: 0.08,
        speed: 18,
        range: 680,
        sound: 'playAK47',
        color: '#ff9800'
    },
    MP40: {
        name: 'MP40',
        damage: 22,
        headshotDamage: 75,
        fireRate: 85,
        magSize: 32,
        maxReserve: 160,
        reloadTime: 1500,
        spread: 0.12,
        speed: 20,
        range: 520,
        sound: 'playMP40',
        color: '#00e5ff'
    },
    M1887: {
        name: 'M1887',
        damage: 25, // 6 pellets = 150 de perto
        headshotDamage: 55, // até 330 no capa!
        pellets: 6,
        fireRate: 450,
        magSize: 2,
        maxReserve: 24,
        reloadTime: 1200,
        spread: 0.22,
        speed: 16,
        range: 380,
        sound: 'playShotgun',
        color: '#ff2a2a'
    },
    AWM: {
        name: 'AWM',
        damage: 150,
        headshotDamage: 350,
        fireRate: 1100,
        magSize: 5,
        maxReserve: 20,
        reloadTime: 2400,
        spread: 0.01,
        speed: 26,
        range: 950,
        sound: 'playAWM',
        color: '#00ffaa'
    },
    DEAGLE: {
        name: 'DESERT EAGLE',
        damage: 48,
        headshotDamage: 155,
        fireRate: 350,
        magSize: 7,
        maxReserve: 42,
        reloadTime: 1300,
        spread: 0.05,
        speed: 17,
        range: 560,
        sound: 'playPistol',
        color: '#ffd000'
    }
};

// Nomes icônicos da comunidade para os Bots
const BOT_NAMES = [
    "Nobru_Apelao", "Cerol_Lendario", "Bak_Capudo", "Two9_Vrau", "Thurzin_Mito",
    "Piuzinho_Play", "Ghost_BR", "Capudo_99", "Mestre_FF", "Viper_Aim",
    "Kronos_God", "Alok_Clone", "Kelly_Speed", "Hayato_Pro", "Sniper_Rei",
    "Ninja_Voador", "Danger_Boy", "Lorde_Booyah", "Shadow_Shooter"
];

// Estado Geral do Jogo
const GameState = {
    canvas: null,
    ctx: null,
    minimapCanvas: null,
    minimapCtx: null,
    active: false,
    selectedChar: 'alok',
    difficulty: 'ranqueado',
    player: null,
    bots: [],
    bullets: [],
    lootItems: [],
    glooWalls: [],
    airDrops: [],
    particles: [],
    damageTexts: [],
    decorations: [],
    camera: { x: 0, y: 0 },
    mouse: { x: 0, y: 0, worldX: 0, worldY: 0, isDown: false },
    keys: {},
    safeZone: {
        currentX: MAP_WIDTH / 2,
        currentY: MAP_HEIGHT / 2,
        currentRadius: 1500,
        targetX: MAP_WIDTH / 2,
        targetY: MAP_HEIGHT / 2,
        targetRadius: 1500,
        shrinkTimer: 45, // segundos até começar a encolher
        isShrinking: false,
        stage: 1,
        damagePerSec: 2
    },
    stats: {
        kills: 0,
        headshots: 0,
        totalDamage: 0,
        startTime: 0
    },
    lastTime: 0,
    airDropSpawnTimer: 25
};

// ==========================================
// CLASSES DO JOGO
// ==========================================

class GlooWall {
    constructor(x, y, angle) {
        this.x = x;
        this.y = y;
        this.angle = angle;
        this.width = 75;
        this.height = 20;
        this.hp = 350;
        this.maxHp = 350;
        this.lifetime = 25; // 25s
    }

    update(dt) {
        this.lifetime -= dt;
        return this.lifetime > 0 && this.hp > 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        // Parede de gelo translúcida azul neon
        const alpha = Math.min(1, this.lifetime / 2);
        ctx.fillStyle = `rgba(0, 210, 255, ${0.75 * alpha})`;
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.9 * alpha})`;
        ctx.lineWidth = 3;
        ctx.shadowColor = '#00d2ff';
        ctx.shadowBlur = 15;

        // Formato curvado do Gel Free Fire
        ctx.beginPath();
        ctx.roundRect(-this.width / 2, -this.height / 2, this.width, this.height, 8);
        ctx.fill();
        ctx.stroke();

        // Barra de vida do Gel
        if (this.hp < this.maxHp) {
            ctx.fillStyle = 'rgba(0,0,0,0.6)';
            ctx.fillRect(-this.width / 2, -this.height / 2 - 8, this.width, 4);
            ctx.fillStyle = '#00ffaa';
            ctx.fillRect(-this.width / 2, -this.height / 2 - 8, (this.hp / this.maxHp) * this.width, 4);
        }

        ctx.restore();
    }
}

class AirDrop {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 26;
        this.isLanded = false;
        this.height = 400; // caindo do céu
        this.lootTaken = false;
        this.smokeTimer = 0;
    }

    update(dt) {
        if (!this.isLanded) {
            this.height -= 180 * dt;
            if (this.height <= 0) {
                this.height = 0;
                this.isLanded = true;
                // Efeito sonoro de impacto no chão
                window.soundSystem.playLoot();
            }
        } else {
            // Emite fumaça vermelha clássica de AirDrop do Free Fire
            this.smokeTimer += dt;
            if (this.smokeTimer > 0.08) {
                this.smokeTimer = 0;
                GameState.particles.push(new Particle(
                    this.x + (Math.random() * 20 - 10),
                    this.y + (Math.random() * 20 - 10),
                    Math.random() * 20 - 10,
                    -40 - Math.random() * 30,
                    'rgba(255, 30, 30, 0.65)',
                    12,
                    1.6
                ));
            }
        }
    }

    draw(ctx) {
        ctx.save();
        if (!this.isLanded) {
            // Desenha paraquedas caindo
            const renderY = this.y - this.height;
            ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 20, 0, Math.PI * 2);
            ctx.fill();

            // Paraquedas
            ctx.fillStyle = '#ff3300';
            ctx.beginPath();
            ctx.arc(this.x, renderY - 30, 28, Math.PI, 0);
            ctx.fill();

            // Cordas
            ctx.strokeStyle = '#eee';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(this.x - 24, renderY - 30);
            ctx.lineTo(this.x - 12, renderY);
            ctx.moveTo(this.x + 24, renderY - 30);
            ctx.lineTo(this.x + 12, renderY);
            ctx.stroke();

            // Caixa
            ctx.fillStyle = '#ffaa00';
            ctx.fillRect(this.x - 16, renderY - 14, 32, 28);
            ctx.strokeStyle = '#000';
            ctx.strokeRect(this.x - 16, renderY - 14, 32, 28);
        } else {
            // Caixa de airdrop no solo
            ctx.shadowColor = '#ff2200';
            ctx.shadowBlur = 20;
            ctx.fillStyle = '#cc0000';
            ctx.fillRect(this.x - 20, this.y - 18, 40, 36);

            // Tampa azul e detalhes
            ctx.fillStyle = '#0066cc';
            ctx.fillRect(this.x - 22, this.y - 20, 44, 10);

            ctx.strokeStyle = '#ffcc00';
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x - 20, this.y - 18, 40, 36);

            // Texto "AIRDROP"
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 9px Rajdhani';
            ctx.textAlign = 'center';
            ctx.fillText('AIRDROP', this.x, this.y + 4);
        }
        ctx.restore();
    }
}

class Particle {
    constructor(x, y, vx, vy, color, size, life) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.size = size;
        this.maxLife = life;
        this.life = life;
    }

    update(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.life -= dt;
        return this.life > 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.life / this.maxLife);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * (this.life / this.maxLife), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class DamageText {
    constructor(x, y, text, isHeadshot) {
        this.x = x;
        this.y = y;
        this.text = text;
        this.isHeadshot = isHeadshot;
        this.life = 0.85; // segundos
        this.vy = -55;
    }

    update(dt) {
        this.y += this.vy * dt;
        this.life -= dt;
        return this.life > 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.font = this.isHeadshot ? '900 24px Orbitron' : '700 16px Rajdhani';
        ctx.textAlign = 'center';
        ctx.fillStyle = this.isHeadshot ? '#ff1111' : '#ffea00';
        ctx.shadowColor = this.isHeadshot ? '#ff0000' : '#ffa500';
        ctx.shadowBlur = this.isHeadshot ? 15 : 6;
        ctx.fillText(this.text, this.x, this.y);
        ctx.restore();
    }
}

class Bullet {
    constructor(x, y, angle, weapon, shooter) {
        this.x = x;
        this.y = y;
        this.startX = x;
        this.startY = y;
        this.angle = angle + (Math.random() - 0.5) * weapon.spread;
        this.speed = weapon.speed * 60; // converter em px/s
        this.range = weapon.range;
        this.damage = weapon.damage;
        this.headshotDamage = weapon.headshotDamage;
        this.shooter = shooter;
        this.weapon = weapon;
        this.alive = true;
    }

    update(dt) {
        this.x += Math.cos(this.angle) * this.speed * dt;
        this.y += Math.sin(this.angle) * this.speed * dt;

        // Checar alcance máximo
        const distSq = (this.x - this.startX) ** 2 + (this.y - this.startY) ** 2;
        if (distSq > this.range * this.range) {
            this.alive = false;
        }

        // Checar colisão com paredes de gelo
        for (let wall of GameState.glooWalls) {
            const dist = Math.hypot(this.x - wall.x, this.y - wall.y);
            if (dist < wall.width / 2) {
                wall.hp -= this.damage;
                this.alive = false;
                // Partículas de gelo quebrando
                for (let i = 0; i < 4; i++) {
                    GameState.particles.push(new Particle(
                        this.x, this.y,
                        (Math.random() - 0.5) * 80,
                        (Math.random() - 0.5) * 80,
                        '#00d2ff', 4, 0.4
                    ));
                }
                break;
            }
        }

        return this.alive;
    }

    draw(ctx) {
        ctx.save();
        ctx.strokeStyle = this.weapon.color;
        ctx.lineWidth = this.weapon.name === 'AWM' ? 3.5 : 2;
        ctx.shadowColor = this.weapon.color;
        ctx.shadowBlur = 10;

        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(
            this.x - Math.cos(this.angle) * 16,
            this.y - Math.sin(this.angle) * 16
        );
        ctx.stroke();
        ctx.restore();
    }
}

class LootItem {
    constructor(x, y, type, data) {
        this.x = x;
        this.y = y;
        this.type = type; // 'weapon', 'medkit', 'mushroom', 'armor', 'gloo'
        this.data = data;
        this.radius = 18;
        this.bounce = Math.random() * Math.PI * 2;
    }

    update(dt) {
        this.bounce += dt * 3;
    }

    draw(ctx) {
        ctx.save();
        const offsetY = Math.sin(this.bounce) * 4;
        ctx.translate(this.x, this.y + offsetY);

        // Brilho no chão
        ctx.shadowColor = '#ffbb00';
        ctx.shadowBlur = 10;

        if (this.type === 'weapon') {
            ctx.fillStyle = '#ffaa00';
            ctx.beginPath();
            ctx.arc(0, 0, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#000';
            ctx.font = 'bold 10px Orbitron';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(this.data.name.slice(0, 3), 0, 0);
        } else if (this.type === 'medkit') {
            ctx.fillStyle = '#00e676';
            ctx.fillRect(-10, -10, 20, 20);
            ctx.fillStyle = '#fff';
            ctx.fillRect(-3, -7, 6, 14);
            ctx.fillRect(-7, -3, 14, 6);
        } else if (this.type === 'mushroom') {
            ctx.fillStyle = '#ffbb00';
            ctx.beginPath();
            ctx.arc(0, -2, 10, Math.PI, 0);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.fillRect(-3, -2, 6, 10);
        } else if (this.type === 'armor') {
            ctx.fillStyle = '#00d2ff';
            ctx.beginPath();
            ctx.moveTo(0, -12);
            ctx.lineTo(10, -4);
            ctx.lineTo(7, 10);
            ctx.lineTo(0, 14);
            ctx.lineTo(-7, 10);
            ctx.lineTo(-10, -4);
            ctx.closePath();
            ctx.fill();
        } else if (this.type === 'gloo') {
            ctx.fillStyle = '#00ffff';
            ctx.beginPath();
            ctx.roundRect(-8, -8, 16, 16, 4);
            ctx.fill();
            ctx.fillStyle = '#000';
            ctx.font = 'bold 9px Rajdhani';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('GEL', 0, 0);
        }

        ctx.restore();
    }
}

// Classe Base para Jogador e Bots
class Character {
    constructor(x, y, name, isBot = false) {
        this.x = x;
        this.y = y;
        this.lastX = x;
        this.lastY = y;
        this.vx = 0;
        this.vy = 0;
        this.name = name;
        this.isBot = isBot;
        this.radius = 18;
        this.angle = 0;
        this.speed = 220; // px/s
        this.hp = 200;
        this.maxHp = 200;
        this.armor = 100;
        this.maxArmor = 100;
        this.ep = 100; // Cogumelo / EP
        this.maxEp = 200;
        this.medkits = 2;
        this.glooCount = 2;
        this.isAlive = true;

        // Armas equipadas
        this.inventory = [
            { weapon: WEAPONS.AK47, ammo: 30, reserve: 90 },
            { weapon: WEAPONS.MP40, ammo: 32, reserve: 96 },
            { weapon: WEAPONS.DEAGLE, ammo: 7, reserve: 35 }
        ];
        this.currentSlot = 0;
        this.lastShotTime = 0;
        this.isReloading = false;
        this.reloadEndTime = 0;

        // Habilidade Especial
        this.skillCooldown = 0;
        this.skillActiveTimer = 0;
        this.charType = 'alok';

        // IA do Bot
        this.aiTarget = null;
        this.aiState = 'roam'; // 'roam', 'attack', 'retreat'
        this.aiTimer = Math.random() * 2;
    }

    getCurrentWeapon() {
        return this.inventory[this.currentSlot];
    }

    takeDamage(amount, isHeadshot, attacker) {
        if (!this.isAlive) return;

        // Danos e mitigação de armadura
        let finalDamage = amount;
        if (this.armor > 0) {
            const absorbed = Math.min(this.armor, amount * 0.65);
            this.armor -= absorbed;
            finalDamage = amount - absorbed;
        }
        this.hp -= finalDamage;

        // Texto flutuante de dano
        GameState.damageTexts.push(new DamageText(this.x, this.y - 15, Math.round(amount), isHeadshot));

        // Partículas de sangue / impacto
        for (let i = 0; i < (isHeadshot ? 10 : 5); i++) {
            GameState.particles.push(new Particle(
                this.x, this.y,
                (Math.random() - 0.5) * 120,
                (Math.random() - 0.5) * 120,
                isHeadshot ? '#ff0033' : '#cc0022',
                isHeadshot ? 5 : 3.5,
                0.35
            ));
        }

        // Se morrer
        if (this.hp <= 0) {
            this.hp = 0;
            this.isAlive = false;
            this.onDeath(attacker, isHeadshot);
        } else if (this.isBot && this.onAttacked) {
            this.onAttacked(attacker, finalDamage, isHeadshot);
        }
    }

    onDeath(attacker, isHeadshot) {
        // Dropa loot crate com itens
        GameState.lootItems.push(new LootItem(this.x - 12, this.y, 'medkit', {}));
        if (Math.random() > 0.4) {
            GameState.lootItems.push(new LootItem(this.x + 12, this.y, 'gloo', {}));
        }
        GameState.lootItems.push(new LootItem(this.x, this.y + 12, 'mushroom', {}));

        // Adiciona mensagem no KillFeed
        const currentWeapon = attacker ? attacker.getCurrentWeapon().weapon.name : 'GÁS';
        const attackerName = attacker ? attacker.name : 'ZONA TÓXICA';
        addKillFeedMessage(attackerName, this.name, currentWeapon, isHeadshot, attacker === GameState.player);

        if (attacker === GameState.player) {
            GameState.stats.kills++;
            if (isHeadshot) {
                GameState.stats.headshots++;
                showCapudoAlert();
            }
            updateHUDStats();
        }

        // Atualizar contador de vivos
        updateAliveCount();

        // Checar fim de partida
        checkMatchEnd();
    }

    shoot() {
        if (!this.isAlive || this.isReloading) return;
        const cur = this.getCurrentWeapon();
        const now = performance.now();

        if (now - this.lastShotTime < cur.weapon.fireRate) return;
        if (cur.ammo <= 0) {
            this.reload();
            return;
        }

        cur.ammo--;
        this.lastShotTime = now;

        // Tocar som
        if (this === GameState.player) {
            window.soundSystem[cur.weapon.sound]();
        } else {
            // Se o bot estiver perto do jogador, toca som
            const dist = Math.hypot(this.x - GameState.player.x, this.y - GameState.player.y);
            if (dist < 800) {
                window.soundSystem[cur.weapon.sound]();
            }
        }

        // Criar projéteis (M1887 cria múltiplos pellets)
        const count = cur.weapon.pellets || 1;
        for (let i = 0; i < count; i++) {
            GameState.bullets.push(new Bullet(this.x, this.y, this.angle, cur.weapon, this));
        }

        // Muzzle Flash
        GameState.particles.push(new Particle(
            this.x + Math.cos(this.angle) * 25,
            this.y + Math.sin(this.angle) * 25,
            Math.cos(this.angle) * 40,
            Math.sin(this.angle) * 40,
            '#ffeb3b', 6, 0.1
        ));

        if (this === GameState.player) {
            updateHUDWeapon();
        }
    }

    reload() {
        const cur = this.getCurrentWeapon();
        if (this.isReloading || cur.ammo >= cur.weapon.magSize || cur.reserve <= 0) return;

        this.isReloading = true;
        this.reloadEndTime = performance.now() + cur.weapon.reloadTime;

        if (this === GameState.player) {
            window.soundSystem.playReload();
            const slotEl = document.getElementById(`weapon-${this.currentSlot + 1}-ammo`);
            if (slotEl) slotEl.innerText = 'RECARREGANDO...';
        }
    }

    useMedkit() {
        if (!this.isAlive || this.medkits <= 0 || this.hp >= this.maxHp) return;
        this.medkits--;
        this.hp = Math.min(this.maxHp, this.hp + 75);
        if (this === GameState.player) {
            window.soundSystem.playMedkit();
            updateHUDStats();
        }
    }

    deployGlooWall() {
        if (!this.isAlive || this.glooCount <= 0) return;
        this.glooCount--;
        const spawnX = this.x + Math.cos(this.angle) * 45;
        const spawnY = this.y + Math.sin(this.angle) * 45;
        GameState.glooWalls.push(new GlooWall(spawnX, spawnY, this.angle + Math.PI / 2));
        window.soundSystem.playGloo();

        // Efeito visual de gelo expandindo do solo
        for (let i = 0; i < 9; i++) {
            GameState.particles.push(new Particle(
                spawnX + (Math.random() - 0.5) * 20,
                spawnY + (Math.random() - 0.5) * 20,
                (Math.random() - 0.5) * 90,
                (Math.random() - 0.5) * 90,
                '#00e5ff', 4.5, 0.4
            ));
        }

        if (this === GameState.player) {
            updateHUDStats();
        }
    }

    activateSkill() {
        if (this.skillCooldown > 0) return;
        this.skillCooldown = 15; // 15s de recarga
        this.skillActiveTimer = 5; // 5s ativa
        window.soundSystem.playSkill();
    }

    update(dt) {
        if (!this.isAlive) return;

        // Cálculo de velocidade para antecipação de mira (Aim Prediction)
        this.vx = (this.x - (this.lastX !== undefined ? this.lastX : this.x)) / (dt || 0.016);
        this.vy = (this.y - (this.lastY !== undefined ? this.lastY : this.y)) / (dt || 0.016);
        this.lastX = this.x;
        this.lastY = this.y;

        // Recarga de arma
        if (this.isReloading && performance.now() >= this.reloadEndTime) {
            const cur = this.getCurrentWeapon();
            const needed = cur.weapon.magSize - cur.ammo;
            const toAdd = Math.min(needed, cur.reserve);
            cur.ammo += toAdd;
            cur.reserve -= toAdd;
            this.isReloading = false;
            if (this === GameState.player) updateHUDWeapon();
        }

        // Habilidade ativa e cooldown
        if (this.skillCooldown > 0) {
            this.skillCooldown -= dt;
            if (this.skillCooldown < 0) this.skillCooldown = 0;
        }

        if (this.skillActiveTimer > 0) {
            this.skillActiveTimer -= dt;
            if (this.charType === 'alok') {
                // Alok regenera HP gradualmente
                this.hp = Math.min(this.maxHp, this.hp + 8 * dt);
                // Partículas musicais
                if (Math.random() < 0.25) {
                    GameState.particles.push(new Particle(
                        this.x + (Math.random() * 40 - 20),
                        this.y + (Math.random() * 40 - 20),
                        0, -30, '#00e5ff', 4, 0.6
                    ));
                }
            }
        }

        // Regeneração de EP (Cogumelo converte em HP se faltar vida)
        if (this.ep > 0 && this.hp < this.maxHp) {
            const heal = Math.min(this.ep, 3 * dt);
            this.ep -= heal;
            this.hp = Math.min(this.maxHp, this.hp + heal);
        }

        // Dano do GÁS da Safe Zone
        const distFromCenter = Math.hypot(this.x - GameState.safeZone.currentX, this.y - GameState.safeZone.currentY);
        if (distFromCenter > GameState.safeZone.currentRadius) {
            this.hp -= GameState.safeZone.damagePerSec * dt;
            if (this === GameState.player && Math.random() < 0.05) {
                window.soundSystem.playHitBody();
            }
            if (this.hp <= 0) {
                this.hp = 0;
                this.isAlive = false;
                this.onDeath(null, false);
            }
        }

        // Restrição ao mapa
        this.x = Math.max(30, Math.min(MAP_WIDTH - 30, this.x));
        this.y = Math.max(30, Math.min(MAP_HEIGHT - 30, this.y));
    }

    draw(ctx) {
        if (!this.isAlive) {
            // Desenha caixa de abate no chão
            ctx.save();
            ctx.fillStyle = '#444';
            ctx.fillRect(this.x - 14, this.y - 10, 28, 20);
            ctx.fillStyle = '#ff2222';
            ctx.font = 'bold 10px Rajdhani';
            ctx.textAlign = 'center';
            ctx.fillText('💀 RIP', this.x, this.y + 4);
            ctx.restore();
            return;
        }

        ctx.save();
        ctx.translate(this.x, this.y);

        // Aura do Alok se ativo
        if (this.skillActiveTimer > 0 && this.charType === 'alok') {
            ctx.strokeStyle = 'rgba(0, 229, 255, 0.55)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, 48 + Math.sin(performance.now() / 150) * 4, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.rotate(this.angle);

        // Braços e Arma
        const curWep = this.getCurrentWeapon().weapon;
        ctx.fillStyle = '#333';
        ctx.fillRect(10, 6, 18, 6); // cano da arma

        // Mãos
        ctx.fillStyle = '#d49b6a';
        ctx.beginPath();
        ctx.arc(14, 8, 5, 0, Math.PI * 2);
        ctx.arc(10, -8, 5, 0, Math.PI * 2);
        ctx.fill();

        // Corpo / Colete
        ctx.fillStyle = this.isBot ? '#4a5568' : '#e65100';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Colete se tiver
        if (this.armor > 0) {
            ctx.fillStyle = '#00d2ff';
            ctx.beginPath();
            ctx.arc(0, 0, this.radius * 0.7, 0, Math.PI * 2);
            ctx.fill();
        }

        // Cabeça / Capacete (Área de Capa)
        ctx.fillStyle = '#111';
        ctx.beginPath();
        ctx.arc(3, 0, this.radius * 0.45, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        // Barra de Vida e Nome em cima da cabeça
        ctx.save();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 11px Rajdhani';
        ctx.textAlign = 'center';
        ctx.fillText(this.name, this.x, this.y - 28);

        // Barra de HP
        const barW = 34;
        const barH = 4;
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(this.x - barW / 2, this.y - 24, barW, barH);
        ctx.fillStyle = this.isBot ? '#ff3333' : '#00e676';
        ctx.fillRect(this.x - barW / 2, this.y - 24, (this.hp / this.maxHp) * barW, barH);

        ctx.restore();
    }
}

// ==========================================
// CLASSE BOT COM IA AVANÇADA DE BATTLE ROYALE
// ==========================================
class Bot extends Character {
    constructor(x, y, name) {
        super(x, y, name, true);

        // Identificação de Arquétipos Pro Player
        const nameLower = name.toLowerCase();
        if (nameLower.includes('nobru') || nameLower.includes('bak') || nameLower.includes('two9') || nameLower.includes('thurzin') || nameLower.includes('cerol')) {
            this.archetype = 'rusher_pro';
        } else if (nameLower.includes('sniper') || nameLower.includes('ghost') || nameLower.includes('kronos') || nameLower.includes('viper')) {
            this.archetype = 'sniper';
        } else if (nameLower.includes('mestre') || nameLower.includes('alok') || nameLower.includes('hayato') || nameLower.includes('kelly')) {
            this.archetype = 'tactician';
        } else {
            const types = ['rusher_pro', 'tactician', 'sniper', 'standard'];
            this.archetype = types[Math.floor(Math.random() * types.length)];
        }

        // Armas e Equipamentos baseados no Arquétipo
        if (this.archetype === 'sniper') {
            this.inventory[0] = { weapon: WEAPONS.AWM, ammo: 5, reserve: 25 };
            this.inventory[1] = { weapon: WEAPONS.MP40, ammo: 32, reserve: 120 };
            this.inventory[2] = { weapon: WEAPONS.DEAGLE, ammo: 7, reserve: 35 };
        } else if (this.archetype === 'rusher_pro') {
            this.inventory[0] = { weapon: WEAPONS.AK47, ammo: 30, reserve: 120 };
            this.inventory[1] = { weapon: WEAPONS.M1887, ammo: 2, reserve: 24 };
            this.inventory[2] = { weapon: WEAPONS.DEAGLE, ammo: 7, reserve: 35 };
        } else {
            this.inventory[0] = { weapon: WEAPONS.AK47, ammo: 30, reserve: 90 };
            this.inventory[1] = { weapon: WEAPONS.MP40, ammo: 32, reserve: 96 };
            this.inventory[2] = { weapon: WEAPONS.DEAGLE, ammo: 7, reserve: 35 };
        }

        // Recursos táticos
        this.medkits = 2 + Math.floor(Math.random() * 2);
        this.glooCount = 2 + Math.floor(Math.random() * 3);
        this.armor = 100;
        this.ep = 100;

        // Personagem especial do bot
        const charTypes = ['alok', 'kelly', 'hayato'];
        this.charType = charTypes[Math.floor(Math.random() * charTypes.length)];
        if (this.charType === 'kelly') {
            this.speed = 250;
        }

        // Variáveis de Combate da IA
        this.aiShootCooldown = 0;
        this.lastGlooTime = 0;
        this.strafeDir = Math.random() < 0.5 ? 1 : -1;
        this.strafeTimer = 0.5 + Math.random() * 0.8;
        this.lastAttacker = null;
    }

    onAttacked(attacker, amount, isHeadshot) {
        if (!this.isAlive || !attacker) return;
        this.lastAttacker = attacker;

        const isHard = GameState.difficulty === 'ranqueado' || this.archetype === 'rusher_pro';
        const now = performance.now();

        // Reação de Gelo Instantâneo ("Taca Gelo Agachado")
        if (this.glooCount > 0 && (now - this.lastGlooTime > 1500)) {
            const geloChance = isHard ? 0.88 : 0.55;
            if (Math.random() < geloChance || isHeadshot || this.hp < 130) {
                // Vira rapidamente na direção do atirador e planta a parede de gelo
                const angleToAttacker = Math.atan2(attacker.y - this.y, attacker.x - this.x);
                this.angle = angleToAttacker;
                this.deployGlooWall();
                this.lastGlooTime = now;

                // Efeito de alerta tático
                GameState.damageTexts.push(new DamageText(this.x, this.y - 30, '🛡️ GELO!', false));

                // Recua ou busca cobertura imediatamente
                this.aiState = 'retreat';
                this.aiTimer = 1.2 + Math.random() * 0.8;
                return;
            }
        }

        // Se atacado de surpresa, foca no atacante
        if (!this.aiTarget || this.aiState === 'roam') {
            this.aiTarget = attacker;
            this.aiState = this.hp < 70 ? 'retreat' : 'attack';
            this.aiTimer = 0.8;
        }
    }

    updateAI(dt) {
        if (!this.isAlive) return;

        // Temporizador de strafe lateral
        this.strafeTimer -= dt;
        if (this.strafeTimer <= 0) {
            this.strafeDir = -this.strafeDir;
            this.strafeTimer = 0.4 + Math.random() * 0.8;
        }

        // Temporizador de decisão geral
        this.aiTimer -= dt;
        if (this.aiTimer <= 0) {
            const isHard = GameState.difficulty === 'ranqueado' || this.archetype === 'rusher_pro';
            this.aiTimer = isHard ? (0.2 + Math.random() * 0.3) : (0.4 + Math.random() * 0.6);
            this.decideNextAction();
        }

        // Cura inteligente com Kit Médico
        if (this.hp < 135 && this.medkits > 0) {
            if (this.aiState === 'retreat' || (this.aiTarget && Math.hypot(this.aiTarget.x - this.x, this.aiTarget.y - this.y) > 350)) {
                this.useMedkit();
            }
        }

        // Uso de habilidade do personagem (Ex: Alok cura ao cair vida)
        if (this.charType === 'alok' && this.hp < 150 && this.skillCooldown <= 0) {
            this.activateSkill();
        }

        // Execução do Movimento e Comportamento
        this.executeMovementAndCombat(dt);
    }

    executeMovementAndCombat(dt) {
        // Se estiver com alvo ou ponto de deslocamento
        if (this.aiTarget) {
            const dx = this.aiTarget.x - this.x;
            const dy = this.aiTarget.y - this.y;
            const dist = Math.hypot(dx, dy);

            let moveVx = 0;
            let moveVy = 0;

            if (this.aiState === 'attack') {
                // Mira com antecipação (Aim Prediction)
                let targetLeadX = this.aiTarget.x;
                let targetLeadY = this.aiTarget.y;
                if (this.aiTarget.vx && this.aiTarget.vy) {
                    const leadFactor = GameState.difficulty === 'ranqueado' ? 0.14 : 0.07;
                    targetLeadX += this.aiTarget.vx * leadFactor;
                    targetLeadY += this.aiTarget.vy * leadFactor;
                }
                this.angle = Math.atan2(targetLeadY - this.y, targetLeadX - this.x);

                // Troca Inteligente de Arma baseada na Distância
                this.manageWeaponSelection(dist);

                // Distâncias táticas por arquétipo
                let idealDist = 280;
                let minSafeDist = 140;
                if (this.archetype === 'rusher_pro') {
                    idealDist = 180;
                    minSafeDist = 90;
                } else if (this.archetype === 'sniper') {
                    idealDist = 550;
                    minSafeDist = 320;
                }

                // Vetor de aproximação / recuo
                let forwardSpeed = 0;
                if (dist > idealDist + 60) {
                    forwardSpeed = this.speed * 0.85;
                } else if (dist < minSafeDist) {
                    forwardSpeed = -this.speed * 0.75;
                }

                moveVx += Math.cos(this.angle) * forwardSpeed;
                moveVy += Math.sin(this.angle) * forwardSpeed;

                // Strafe lateral (Esquiva de capa e movimentação dinâmica)
                const strafeAngle = this.angle + (Math.PI / 2) * this.strafeDir;
                const strafeSpeed = this.speed * 0.7;
                moveVx += Math.cos(strafeAngle) * strafeSpeed;
                moveVy += Math.sin(strafeAngle) * strafeSpeed;

                // Atira com controle de cadência e mira
                this.aiShootCooldown -= dt;
                if (this.aiShootCooldown <= 0) {
                    const isHard = GameState.difficulty === 'ranqueado' || this.archetype === 'rusher_pro';
                    this.aiShootCooldown = isHard ? (0.12 + Math.random() * 0.2) : (0.22 + Math.random() * 0.35);

                    // Chance de puxar capa do bot
                    this.shootWithSubidaDeCapa();
                }

            } else if (this.aiState === 'retreat') {
                // Foge na direção oposta fazendo zig-zag para evitar capa
                const awayAngle = Math.atan2(this.y - this.aiTarget.y, this.x - this.aiTarget.x);
                const zigzagAngle = awayAngle + Math.sin(performance.now() / 180) * 0.65;
                this.angle = zigzagAngle;

                moveVx += Math.cos(zigzagAngle) * this.speed;
                moveVy += Math.sin(zigzagAngle) * this.speed;

            } else if (this.aiState === 'roam') {
                this.angle = Math.atan2(dy, dx);
                if (dist > 30) {
                    moveVx += Math.cos(this.angle) * this.speed * 0.75;
                    moveVy += Math.sin(this.angle) * this.speed * 0.75;
                }
            }

            // Desvio de Obstáculos (Árvores, Pedras e Paredes de Gelo)
            const avoidVector = this.calculateObstacleRepulsion();
            moveVx += avoidVector.x;
            moveVy += avoidVector.y;

            // Aplica movimento
            this.x += moveVx * dt;
            this.y += moveVy * dt;
        }

        // Auto-coleta de Loot próximo enquanto anda
        this.checkNearbyLoot();
    }

    manageWeaponSelection(dist) {
        // Se tiver arma sem bala e outra carregada no meio da briga -> troca instantânea
        const cur = this.getCurrentWeapon();
        if (cur.ammo === 0) {
            for (let s = 0; s < 3; s++) {
                if (this.inventory[s] && this.inventory[s].ammo > 0) {
                    this.currentSlot = s;
                    return;
                }
            }
        }

        // Troca por distância
        if (dist < 230) {
            // Curta distância: MP40 ou M1887
            if (this.inventory[1] && (this.inventory[1].weapon.name === 'M1887' || this.inventory[1].weapon.name === 'MP40')) {
                this.currentSlot = 1;
            }
        } else if (dist >= 230) {
            // Média / Longa distância: AK47 ou AWM
            if (this.inventory[0] && (this.inventory[0].weapon.name === 'AK47' || this.inventory[0].weapon.name === 'AWM')) {
                this.currentSlot = 0;
            }
        }
    }

    shootWithSubidaDeCapa() {
        if (!this.isAlive || this.isReloading) return;
        const cur = this.getCurrentWeapon();
        if (cur.ammo <= 0) {
            this.reload();
            return;
        }

        // Free Fire Capa: pro bots compensam mira para a cabeça
        const isHard = GameState.difficulty === 'ranqueado' || this.archetype === 'rusher_pro';
        const capaChance = isHard ? 0.42 : 0.22;
        if (Math.random() < capaChance) {
            this.angle += (Math.random() - 0.5) * 0.02; // precisão cirúrgica
        }

        this.shoot();
    }

    calculateObstacleRepulsion() {
        let repX = 0;
        let repY = 0;

        // Desvio de árvores
        for (let i = 0; i < GameState.decorations.length; i++) {
            const dec = GameState.decorations[i];
            const dist = Math.hypot(this.x - dec.x, this.y - dec.y);
            if (dist < dec.radius + 30 && dist > 1) {
                const force = (dec.radius + 30 - dist) * 2.5;
                repX += ((this.x - dec.x) / dist) * force;
                repY += ((this.y - dec.y) / dist) * force;
            }
        }

        // Desvio de Paredes de Gelo
        for (let i = 0; i < GameState.glooWalls.length; i++) {
            const wall = GameState.glooWalls[i];
            const dist = Math.hypot(this.x - wall.x, this.y - wall.y);
            if (dist < 55 && dist > 1) {
                const force = (55 - dist) * 3;
                repX += ((this.x - wall.x) / dist) * force;
                repY += ((this.y - wall.y) / dist) * force;
            }
        }

        return { x: repX, y: repY };
    }

    checkNearbyLoot() {
        for (let i = GameState.lootItems.length - 1; i >= 0; i--) {
            const item = GameState.lootItems[i];
            const dist = Math.hypot(this.x - item.x, this.y - item.y);
            if (dist < this.radius + item.radius) {
                if (item.type === 'medkit') this.medkits++;
                else if (item.type === 'gloo') this.glooCount++;
                else if (item.type === 'armor') this.armor = 100;
                else if (item.type === 'mushroom') this.ep = Math.min(this.maxEp, this.ep + 50);
                else if (item.type === 'weapon' && item.data.name === 'AWM') {
                    this.inventory[0] = { weapon: WEAPONS.AWM, ammo: 5, reserve: 25 };
                }
                GameState.lootItems.splice(i, 1);
            }
        }
    }

    decideNextAction() {
        // Prioridade 1: Fugir do Gás se estiver fora ou perto da borda
        const distToSafeCenter = Math.hypot(this.x - GameState.safeZone.currentX, this.y - GameState.safeZone.currentY);
        if (distToSafeCenter > GameState.safeZone.currentRadius * 0.82) {
            this.aiState = 'roam';
            this.aiTarget = {
                x: GameState.safeZone.currentX + (Math.random() - 0.5) * 350,
                y: GameState.safeZone.currentY + (Math.random() - 0.5) * 350
            };
            return;
        }

        // Prioridade 2: Se estiver com pouca vida e tiver atacante recente, recua e cura
        if (this.hp < 75 && this.lastAttacker && this.lastAttacker.isAlive) {
            this.aiState = 'retreat';
            this.aiTarget = this.lastAttacker;
            return;
        }

        // Prioridade 3: Disputa de AirDrop pousado se estiver por perto
        for (let drop of GameState.airDrops) {
            if (drop.isLanded && !drop.lootTaken) {
                const distToDrop = Math.hypot(this.x - drop.x, this.y - drop.y);
                if (distToDrop < 500 && Math.random() < 0.6) {
                    this.aiState = 'roam';
                    this.aiTarget = drop;
                    return;
                }
            }
        }

        // Prioridade 4: Buscar Inimigo Mais Próximo (Jogador ou outro Bot)
        let closestEnemy = null;
        let minDist = 750;

        if (GameState.player.isAlive) {
            const dist = Math.hypot(GameState.player.x - this.x, GameState.player.y - this.y);
            if (dist < minDist) {
                closestEnemy = GameState.player;
                minDist = dist;
            }
        }

        for (let other of GameState.bots) {
            if (other !== this && other.isAlive) {
                const dist = Math.hypot(other.x - this.x, other.y - this.y);
                if (dist < minDist) {
                    closestEnemy = other;
                    minDist = dist;
                }
            }
        }

        if (closestEnemy) {
            this.aiState = 'attack';
            this.aiTarget = closestEnemy;
        } else {
            // Patrulha estratégica dentro da safe zone
            this.aiState = 'roam';
            this.aiTarget = {
                x: GameState.safeZone.currentX + (Math.random() - 0.5) * GameState.safeZone.currentRadius * 0.7,
                y: GameState.safeZone.currentY + (Math.random() - 0.5) * GameState.safeZone.currentRadius * 0.7
            };
        }
    }
}

// ==========================================
// INICIALIZAÇÃO DO MAPA & ELEMENTOS
// ==========================================

function initMapDecorations() {
    GameState.decorations = [];

    // Árvores e pedras
    for (let i = 0; i < 180; i++) {
        GameState.decorations.push({
            type: 'tree',
            x: Math.random() * (MAP_WIDTH - 200) + 100,
            y: Math.random() * (MAP_HEIGHT - 200) + 100,
            radius: 35 + Math.random() * 20
        });
    }

    for (let i = 0; i < 90; i++) {
        GameState.decorations.push({
            type: 'rock',
            x: Math.random() * (MAP_WIDTH - 200) + 100,
            y: Math.random() * (MAP_HEIGHT - 200) + 100,
            radius: 18 + Math.random() * 14
        });
    }

    // Galpões e construções (Pochinok, Clock Tower, Factory)
    const zones = [
        { name: "POCHINOK", x: 800, y: 800 },
        { name: "CLOCK TOWER", x: 1600, y: 1600 },
        { name: "FACTORY", x: 2400, y: 2200 },
        { name: "BIMASAKI", x: 1200, y: 2200 }
    ];

    zones.forEach(z => {
        for (let k = 0; k < 5; k++) {
            GameState.decorations.push({
                type: 'building',
                x: z.x + (k % 3) * 160 - 150,
                y: z.y + Math.floor(k / 3) * 160 - 80,
                width: 110,
                height: 90,
                color: '#3e4c59'
            });
        }
    });

    // Espalhar Loot inicial pelo mapa
    for (let i = 0; i < 70; i++) {
        const x = Math.random() * (MAP_WIDTH - 300) + 150;
        const y = Math.random() * (MAP_HEIGHT - 300) + 150;
        const types = ['weapon', 'medkit', 'mushroom', 'armor', 'gloo'];
        const chosen = types[Math.floor(Math.random() * types.length)];

        let data = {};
        if (chosen === 'weapon') {
            const weps = [WEAPONS.AK47, WEAPONS.MP40, WEAPONS.M1887];
            data = weps[Math.floor(Math.random() * weps.length)];
        }
        GameState.lootItems.push(new LootItem(x, y, chosen, data));
    }
}

// ==========================================
// CICLO PRINCIPAL E LÓGICA DO JOGO
// ==========================================

function startNewGame() {
    window.soundSystem.init();

    // Reset de arrays e objetos
    GameState.bullets = [];
    GameState.glooWalls = [];
    GameState.airDrops = [];
    GameState.particles = [];
    GameState.damageTexts = [];
    GameState.lootItems = [];
    GameState.bots = [];

    GameState.stats = {
        kills: 0,
        headshots: 0,
        totalDamage: 0,
        startTime: performance.now()
    };

    // Dificuldade selecionada da tela inicial
    const selectedModeEl = document.querySelector('.mode-card.selected');
    if (selectedModeEl && selectedModeEl.dataset.difficulty) {
        GameState.difficulty = selectedModeEl.dataset.difficulty;
    }

    // Criar Jogador
    const spawnX = MAP_WIDTH / 2 + (Math.random() - 0.5) * 600;
    const spawnY = MAP_HEIGHT / 2 + (Math.random() - 0.5) * 600;
    GameState.player = new Character(spawnX, spawnY, "VOCÊ");
    GameState.player.charType = GameState.selectedChar;
    GameState.player.glooCount = GameState.difficulty === 'ranqueado' ? 3 : 2;

    if (GameState.selectedChar === 'kelly') {
        GameState.player.speed = 270; // Passiva da Kelly
    }

    // Criar Bots (19 Bots)
    BOT_NAMES.forEach(name => {
        const bx = Math.random() * (MAP_WIDTH - 400) + 200;
        const by = Math.random() * (MAP_HEIGHT - 400) + 200;
        GameState.bots.push(new Bot(bx, by, name));
    });

    // Reset da Safe Zone
    GameState.safeZone = {
        currentX: MAP_WIDTH / 2,
        currentY: MAP_HEIGHT / 2,
        currentRadius: 1500,
        targetX: MAP_WIDTH / 2,
        targetY: MAP_HEIGHT / 2,
        targetRadius: 1500,
        shrinkTimer: 35,
        isShrinking: false,
        stage: 1,
        damagePerSec: 3
    };

    initMapDecorations();

    // UI & Overlays
    document.getElementById('start-screen').style.display = 'none';
    document.getElementById('booyah-screen').style.display = 'none';
    document.getElementById('defeat-screen').style.display = 'none';
    document.getElementById('hud-overlay').style.display = 'flex';

    updateHUDStats();
    updateHUDWeapon();
    updateAliveCount();

    GameState.active = true;
    GameState.lastTime = performance.now();
}

function updateGame(now) {
    const dt = Math.min((now - GameState.lastTime) / 1000, 0.1);
    GameState.lastTime = now;

    if (!GameState.active) {
        requestAnimationFrame(updateGame);
        return;
    }

    // Atualizar Safe Zone
    updateSafeZone(dt);

    // Atualizar Jogador
    handlePlayerInput(dt);
    GameState.player.update(dt);

    // Atualizar Bots
    GameState.bots.forEach(bot => {
        bot.updateAI(dt);
        bot.update(dt);
    });

    // Spawn periódico de AirDrop
    GameState.airDropSpawnTimer -= dt;
    if (GameState.airDropSpawnTimer <= 0) {
        GameState.airDropSpawnTimer = 40 + Math.random() * 20;
        // Spawn dentro do raio atual da safezone
        const dropAngle = Math.random() * Math.PI * 2;
        const dropDist = Math.random() * (GameState.safeZone.currentRadius * 0.7);
        const dropX = GameState.safeZone.currentX + Math.cos(dropAngle) * dropDist;
        const dropY = GameState.safeZone.currentY + Math.sin(dropAngle) * dropDist;
        GameState.airDrops.push(new AirDrop(dropX, dropY));
        window.soundSystem.playSafeZoneWarning();
    }

    // Atualizar AirDrops
    GameState.airDrops.forEach(drop => drop.update(dt));

    // Coleta de AirDrop pelo jogador ou pelos bots
    GameState.airDrops.forEach(drop => {
        if (drop.isLanded && !drop.lootTaken) {
            // Jogador coleta
            const distPlayer = Math.hypot(GameState.player.x - drop.x, GameState.player.y - drop.y);
            if (distPlayer < 45 && GameState.player.isAlive) {
                drop.lootTaken = true;
                GameState.player.inventory[0] = { weapon: WEAPONS.AWM, ammo: 5, reserve: 25 };
                GameState.player.armor = 100;
                GameState.player.medkits += 2;
                GameState.player.glooCount += 2;
                window.soundSystem.playLoot();
                updateHUDWeapon();
                updateHUDStats();
            }

            // Bots disputam e coletam
            if (!drop.lootTaken) {
                for (let bot of GameState.bots) {
                    if (bot.isAlive && Math.hypot(bot.x - drop.x, bot.y - drop.y) < 45) {
                        drop.lootTaken = true;
                        bot.inventory[0] = { weapon: WEAPONS.AWM, ammo: 5, reserve: 25 };
                        bot.armor = 100;
                        bot.medkits += 2;
                        bot.glooCount += 2;
                        GameState.damageTexts.push(new DamageText(bot.x, bot.y - 25, '📦 AIRDROP LOOT!', false));
                        break;
                    }
                }
            }
        }
    });

    // Atualizar Projéteis e Checar Colisões
    for (let i = GameState.bullets.length - 1; i >= 0; i--) {
        const bullet = GameState.bullets[i];
        if (!bullet.update(dt)) {
            GameState.bullets.splice(i, 1);
            continue;
        }

        // Checar alvos atingidos
        const allTargets = [GameState.player, ...GameState.bots].filter(c => c.isAlive && c !== bullet.shooter);
        for (let target of allTargets) {
            const dist = Math.hypot(bullet.x - target.x, bullet.y - target.y);
            if (dist < target.radius) {
                // Cálculo de Capa (Headshot): Dinâmica de Free Fire baseada em precisão e puxada de capa
                const angleDiff = Math.abs(bullet.angle - target.angle);
                let headshotChance = 0.28;
                if (bullet.shooter && bullet.shooter.isBot && (bullet.shooter.archetype === 'rusher_pro' || GameState.difficulty === 'ranqueado')) {
                    headshotChance = 0.40;
                }
                const isHeadshot = angleDiff < 0.65 || Math.random() < headshotChance;

                let dmg = isHeadshot ? bullet.headshotDamage : bullet.damage;

                // Passiva do Hayato para o jogador: se com pouca vida, mais penetração
                if (bullet.shooter === GameState.player && GameState.selectedChar === 'hayato') {
                    const missingHpRatio = (GameState.player.maxHp - GameState.player.hp) / GameState.player.maxHp;
                    dmg *= (1 + missingHpRatio * 0.45);
                }

                target.takeDamage(dmg, isHeadshot, bullet.shooter);

                if (bullet.shooter === GameState.player) {
                    GameState.stats.totalDamage += dmg;
                    if (isHeadshot) {
                        window.soundSystem.playHeadshot();
                    } else {
                        window.soundSystem.playHitBody();
                    }
                }

                bullet.alive = false;
                GameState.bullets.splice(i, 1);
                break;
            }
        }
    }

    // Atualizar Paredes de Gelo
    for (let i = GameState.glooWalls.length - 1; i >= 0; i--) {
        if (!GameState.glooWalls[i].update(dt)) {
            GameState.glooWalls.splice(i, 1);
        }
    }

    // Atualizar Loot Items e Coleta
    for (let i = GameState.lootItems.length - 1; i >= 0; i--) {
        const item = GameState.lootItems[i];
        item.update(dt);

        const dist = Math.hypot(GameState.player.x - item.x, GameState.player.y - item.y);
        if (dist < GameState.player.radius + item.radius) {
            // Jogador coleta item
            if (item.type === 'weapon') {
                GameState.player.inventory[GameState.player.currentSlot] = {
                    weapon: item.data,
                    ammo: item.data.magSize,
                    reserve: item.data.maxReserve
                };
                window.soundSystem.playLoot();
                updateHUDWeapon();
            } else if (item.type === 'medkit') {
                GameState.player.medkits++;
                window.soundSystem.playLoot();
                updateHUDStats();
            } else if (item.type === 'mushroom') {
                GameState.player.ep = Math.min(GameState.player.maxEp, GameState.player.ep + 50);
                window.soundSystem.playLoot();
                updateHUDStats();
            } else if (item.type === 'armor') {
                GameState.player.armor = 100;
                window.soundSystem.playLoot();
                updateHUDStats();
            } else if (item.type === 'gloo') {
                GameState.player.glooCount++;
                window.soundSystem.playLoot();
            }

            GameState.lootItems.splice(i, 1);
        }
    }

    // Partículas e Textos
    for (let i = GameState.particles.length - 1; i >= 0; i--) {
        if (!GameState.particles[i].update(dt)) {
            GameState.particles.splice(i, 1);
        }
    }

    for (let i = GameState.damageTexts.length - 1; i >= 0; i--) {
        if (!GameState.damageTexts[i].update(dt)) {
            GameState.damageTexts.splice(i, 1);
        }
    }

    // Câmera suave seguindo o jogador
    const targetCamX = GameState.player.x - GameState.canvas.width / 2;
    const targetCamY = GameState.player.y - GameState.canvas.height / 2;
    GameState.camera.x += (targetCamX - GameState.camera.x) * 0.12;
    GameState.camera.y += (targetCamY - GameState.camera.y) * 0.12;

    // Atualizar HUD
    updateHUDStats();

    // Renderização do jogo
    renderGame();
    renderMinimap();

    requestAnimationFrame(updateGame);
}

// Controle do Jogador
function handlePlayerInput(dt) {
    if (!GameState.player.isAlive) return;

    let moveX = 0;
    let moveY = 0;

    if (GameState.keys['KeyW'] || GameState.keys['ArrowUp']) moveY -= 1;
    if (GameState.keys['KeyS'] || GameState.keys['ArrowDown']) moveY += 1;
    if (GameState.keys['KeyA'] || GameState.keys['ArrowLeft']) moveX -= 1;
    if (GameState.keys['KeyD'] || GameState.keys['ArrowRight']) moveX += 1;

    if (moveX !== 0 || moveY !== 0) {
        const len = Math.hypot(moveX, moveY);
        moveX /= len;
        moveY /= len;

        // Velocidade base + bônus de habilidade
        let currentSpeed = GameState.player.speed;
        if (GameState.player.skillActiveTimer > 0) {
            currentSpeed *= 1.35;
        }

        GameState.player.x += moveX * currentSpeed * dt;
        GameState.player.y += moveY * currentSpeed * dt;
    }

    // Mirar com o mouse
    const mouseWorldX = GameState.mouse.x + GameState.camera.x;
    const mouseWorldY = GameState.mouse.y + GameState.camera.y;
    GameState.player.angle = Math.atan2(mouseWorldY - GameState.player.y, mouseWorldX - GameState.player.x);

    // Atirar
    if (GameState.mouse.isDown) {
        GameState.player.shoot();
    }
}

// Atualização da Safe Zone
function updateSafeZone(dt) {
    const sz = GameState.safeZone;
    const bannerEl = document.getElementById('safezone-status');

    if (!sz.isShrinking) {
        sz.shrinkTimer -= dt;
        if (bannerEl) bannerEl.innerText = `Zona Segura Estável (${Math.ceil(sz.shrinkTimer)}s)`;

        if (sz.shrinkTimer <= 0) {
            sz.isShrinking = true;
            sz.stage++;
            sz.damagePerSec += 1.5;
            // Novo raio menor
            sz.targetRadius = Math.max(180, sz.currentRadius * 0.65);
            // Novo centro deslocado levemente
            const angle = Math.random() * Math.PI * 2;
            const offset = (sz.currentRadius - sz.targetRadius) * 0.5;
            sz.targetX = sz.currentX + Math.cos(angle) * offset;
            sz.targetY = sz.currentY + Math.sin(angle) * offset;

            window.soundSystem.playSafeZoneWarning();
        }
    } else {
        if (bannerEl) bannerEl.innerText = `⚠️ ALERTA: Gás Encolhendo!`;

        // Interpolação suave em direção ao novo alvo
        const shrinkSpeed = 35 * dt;
        sz.currentRadius -= shrinkSpeed;
        sz.currentX += (sz.targetX - sz.currentX) * (dt * 0.3);
        sz.currentY += (sz.targetY - sz.currentY) * (dt * 0.3);

        if (sz.currentRadius <= sz.targetRadius) {
            sz.currentRadius = sz.targetRadius;
            sz.isShrinking = false;
            sz.shrinkTimer = 30; // 30s de pausa até próxima fase
        }
    }
}

// ==========================================
// RENDERIZAÇÃO NO CANVAS
// ==========================================

function renderGame() {
    const ctx = GameState.ctx;
    const canvas = GameState.canvas;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(-GameState.camera.x, -GameState.camera.y);

    // 1. Chão com grid e textura estilo Free Fire
    renderGround(ctx);

    // 2. Construções e Decorações do mapa
    renderDecorations(ctx);

    // 3. Loot no chão
    GameState.lootItems.forEach(item => item.draw(ctx));

    // 4. Paredes de Gelo (Gloo Walls)
    GameState.glooWalls.forEach(wall => wall.draw(ctx));

    // 5. AirDrops
    GameState.airDrops.forEach(drop => drop.draw(ctx));

    // 6. Bots e Jogador
    GameState.bots.forEach(bot => bot.draw(ctx));
    GameState.player.draw(ctx);

    // 7. Projéteis
    GameState.bullets.forEach(bullet => bullet.draw(ctx));

    // 8. Partículas
    GameState.particles.forEach(p => p.draw(ctx));

    // 9. Dano Flutuante
    GameState.damageTexts.forEach(t => t.draw(ctx));

    // 10. GÁS / SAFE ZONE (Efeito visual neon do Free Fire)
    renderSafeZoneOverlay(ctx);

    ctx.restore();
}

function renderGround(ctx) {
    // Fundo da ilha (grama tropical com tons táticos)
    ctx.fillStyle = '#223825';
    ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);

    // Grid tático sutil
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    const gridSize = 160;
    for (let x = 0; x < MAP_WIDTH; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, MAP_HEIGHT);
        ctx.stroke();
    }
    for (let y = 0; y < MAP_HEIGHT; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(MAP_WIDTH, y);
        ctx.stroke();
    }

    // Estradas de terra conectando cidades
    ctx.strokeStyle = '#3d3428';
    ctx.lineWidth = 90;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(800, 800);
    ctx.lineTo(1600, 1600);
    ctx.lineTo(2400, 2200);
    ctx.stroke();
}

function renderDecorations(ctx) {
    GameState.decorations.forEach(dec => {
        if (dec.type === 'tree') {
            // Tronco
            ctx.fillStyle = '#4a2f13';
            ctx.beginPath();
            ctx.arc(dec.x, dec.y, 10, 0, Math.PI * 2);
            ctx.fill();

            // Copa da árvore semi-transparente
            ctx.fillStyle = 'rgba(34, 110, 48, 0.85)';
            ctx.beginPath();
            ctx.arc(dec.x, dec.y, dec.radius, 0, Math.PI * 2);
            ctx.fill();
        } else if (dec.type === 'rock') {
            ctx.fillStyle = '#616a75';
            ctx.beginPath();
            ctx.arc(dec.x, dec.y, dec.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#424953';
            ctx.lineWidth = 3;
            ctx.stroke();
        } else if (dec.type === 'building') {
            ctx.fillStyle = dec.color;
            ctx.fillRect(dec.x, dec.y, dec.width, dec.height);
            ctx.strokeStyle = '#222d36';
            ctx.lineWidth = 4;
            ctx.strokeRect(dec.x, dec.y, dec.width, dec.height);

            // Telhado
            ctx.fillStyle = 'rgba(255,255,255,0.06)';
            ctx.fillRect(dec.x + 8, dec.y + 8, dec.width - 16, dec.height - 16);
        }
    });
}

function renderSafeZoneOverlay(ctx) {
    const sz = GameState.safeZone;

    ctx.save();
    // Borda da zona segura (círculo brilhante)
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 4;
    ctx.shadowColor = '#00e5ff';
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(sz.currentX, sz.currentY, sz.currentRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Área fora do círculo coberta pelo gás tóxico
    ctx.beginPath();
    ctx.rect(-1000, -1000, MAP_WIDTH + 2000, MAP_HEIGHT + 2000);
    ctx.arc(sz.currentX, sz.currentY, sz.currentRadius, 0, Math.PI * 2, true);
    ctx.fillStyle = 'rgba(160, 20, 180, 0.38)';
    ctx.fill();

    ctx.restore();
}

// Render do Minimapa no topo esquerdo
function renderMinimap() {
    const mCtx = GameState.minimapCtx;
    const mCanvas = GameState.minimapCanvas;
    const scale = mCanvas.width / MAP_WIDTH;

    mCtx.clearRect(0, 0, mCanvas.width, mCanvas.height);

    // Fundo do minimapa
    mCtx.fillStyle = '#101d14';
    mCtx.fillRect(0, 0, mCanvas.width, mCanvas.height);

    // Círculo da Safe Zone no minimapa
    const sz = GameState.safeZone;
    mCtx.strokeStyle = '#00ffff';
    mCtx.lineWidth = 1.5;
    mCtx.beginPath();
    mCtx.arc(sz.currentX * scale, sz.currentY * scale, sz.currentRadius * scale, 0, Math.PI * 2);
    mCtx.stroke();

    // AirDrops no minimapa (quadradinho vermelho piscante)
    GameState.airDrops.forEach(drop => {
        mCtx.fillStyle = '#ff1100';
        mCtx.fillRect(drop.x * scale - 2, drop.y * scale - 2, 4, 4);
    });

    // Inimigos no minimapa se estiverem perto do jogador
    GameState.bots.forEach(bot => {
        if (bot.isAlive) {
            const dist = Math.hypot(bot.x - GameState.player.x, bot.y - GameState.player.y);
            if (dist < 400) {
                mCtx.fillStyle = '#ff3333';
                mCtx.beginPath();
                mCtx.arc(bot.x * scale, bot.y * scale, 2.5, 0, Math.PI * 2);
                mCtx.fill();
            }
        }
    });

    // Jogador no minimapa (ponto verde brilhante)
    mCtx.fillStyle = '#00ff88';
    mCtx.beginPath();
    mCtx.arc(GameState.player.x * scale, GameState.player.y * scale, 3.5, 0, Math.PI * 2);
    mCtx.fill();
}

// ==========================================
// ATUALIZAÇÃO DA INTERFACE / HUD
// ==========================================

function updateHUDStats() {
    const p = GameState.player;
    if (!p) return;

    // HP Bar
    const hpBar = document.getElementById('hp-bar');
    const hpText = document.getElementById('hp-text');
    if (hpBar && hpText) {
        const hpPercent = Math.max(0, (p.hp / p.maxHp) * 100);
        hpBar.style.width = `${hpPercent}%`;
        hpText.innerText = `${Math.ceil(p.hp)} / ${p.maxHp}`;
        if (p.hp <= 50) {
            hpBar.classList.add('low');
        } else {
            hpBar.classList.remove('low');
        }
    }

    // Armor Bar
    const armorBar = document.getElementById('armor-bar');
    const armorText = document.getElementById('armor-text');
    if (armorBar && armorText) {
        const armorPercent = Math.max(0, (p.armor / p.maxArmor) * 100);
        armorBar.style.width = `${armorPercent}%`;
        armorText.innerText = `${Math.ceil(p.armor)} / ${p.maxArmor}`;
    }

    // EP Bar
    const epBar = document.getElementById('ep-bar');
    const epText = document.getElementById('ep-text');
    if (epBar && epText) {
        const epPercent = Math.max(0, (p.ep / p.maxEp) * 100);
        epBar.style.width = `${epPercent}%`;
        epText.innerText = `${Math.ceil(p.ep)} / ${p.maxEp}`;
    }

    // Medkits & Kills
    const medEl = document.getElementById('medkit-count');
    if (medEl) medEl.innerText = `x${p.medkits}`;

    // Paredes de Gelo (Gloo Wall)
    const glooEl = document.getElementById('gloo-count');
    if (glooEl) glooEl.innerText = `x${p.glooCount}`;

    const killEl = document.getElementById('kill-count');
    if (killEl) killEl.innerText = GameState.stats.kills;

    // Cooldown de Habilidade
    const skillBtn = document.getElementById('skill-btn');
    const skillOverlay = document.getElementById('skill-cooldown-overlay');
    if (skillBtn && skillOverlay) {
        if (p.skillCooldown > 0) {
            skillBtn.classList.remove('ready');
            skillBtn.classList.add('on-cooldown');
            skillOverlay.style.display = 'flex';
            skillOverlay.innerText = Math.ceil(p.skillCooldown);
        } else {
            skillBtn.classList.add('ready');
            skillBtn.classList.remove('on-cooldown');
            skillOverlay.style.display = 'none';
        }
    }
}

function updateHUDWeapon() {
    const p = GameState.player;
    if (!p) return;

    for (let i = 0; i < 3; i++) {
        const slotEl = document.getElementById(`weapon-slot-${i + 1}`);
        const nameEl = document.getElementById(`weapon-${i + 1}-name`);
        const ammoEl = document.getElementById(`weapon-${i + 1}-ammo`);
        const item = p.inventory[i];

        if (slotEl && nameEl && ammoEl && item) {
            nameEl.innerText = item.weapon.name;
            ammoEl.innerText = `${item.ammo}/${item.reserve}`;

            if (i === p.currentSlot) {
                slotEl.classList.add('active');
            } else {
                slotEl.classList.remove('active');
            }
        }
    }
}

function updateAliveCount() {
    const aliveBots = GameState.bots.filter(b => b.isAlive).length;
    const totalAlive = aliveBots + (GameState.player.isAlive ? 1 : 0);
    const aliveEl = document.getElementById('alive-count');
    if (aliveEl) aliveEl.innerText = totalAlive;
}

function addKillFeedMessage(killer, victim, weapon, isHeadshot, isPlayerKiller) {
    const feed = document.getElementById('kill-feed');
    if (!feed) return;

    const msg = document.createElement('div');
    msg.className = `kill-msg ${isHeadshot ? 'headshot' : ''} ${isPlayerKiller ? 'player-kill' : ''}`;
    const icon = isHeadshot ? '🔥 CAPA' : '☠️';
    msg.innerText = `${killer} ${icon} [${weapon}] ${victim}`;

    feed.prepend(msg);

    // Remove após 4 segundos
    setTimeout(() => {
        if (msg.parentNode) msg.parentNode.removeChild(msg);
    }, 4000);
}

function showCapudoAlert() {
    const alertEl = document.getElementById('capudo-alert');
    if (!alertEl) return;
    alertEl.style.display = 'block';
    alertEl.style.animation = 'none';
    alertEl.offsetHeight; // forçar reflow
    alertEl.style.animation = 'popHeadshot 0.9s ease-out forwards';
    setTimeout(() => {
        alertEl.style.display = 'none';
    }, 950);
}

// Checagem de Fim de Partida (Vitória ou Derrota)
function checkMatchEnd() {
    const aliveBots = GameState.bots.filter(b => b.isAlive).length;

    // Jogador Morreu -> Derrota
    if (!GameState.player.isAlive) {
        GameState.active = false;
        window.soundSystem.playDefeat();

        setTimeout(() => {
            document.getElementById('defeat-rank').innerText = `POSIÇÃO: #${aliveBots + 2}`;
            document.getElementById('defeat-kills').innerText = GameState.stats.kills;
            document.getElementById('defeat-headshots').innerText = GameState.stats.headshots;
            document.getElementById('defeat-damage').innerText = Math.round(GameState.stats.totalDamage);
            document.getElementById('defeat-screen').style.display = 'flex';
        }, 1200);
        return;
    }

    // Todos os bots morreram e o jogador está vivo -> BOOYAH!
    if (aliveBots === 0 && GameState.player.isAlive) {
        GameState.active = false;
        window.soundSystem.playBooyah();

        setTimeout(() => {
            document.getElementById('win-kills').innerText = GameState.stats.kills;
            document.getElementById('win-headshots').innerText = GameState.stats.headshots;
            document.getElementById('win-damage').innerText = Math.round(GameState.stats.totalDamage);
            document.getElementById('booyah-screen').style.display = 'flex';
        }, 1000);
    }
}

// ==========================================
// CONFIGURAÇÃO DOS EVENTOS E LISTENERS
// ==========================================

function setupEventListeners() {
    const canvas = GameState.canvas;

    // Redimensionamento de tela
    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    // Mouse
    canvas.addEventListener('mousemove', e => {
        GameState.mouse.x = e.clientX;
        GameState.mouse.y = e.clientY;
    });

    canvas.addEventListener('mousedown', e => {
        if (e.button === 0) {
            GameState.mouse.isDown = true;
        }
    });

    window.addEventListener('mouseup', e => {
        if (e.button === 0) {
            GameState.mouse.isDown = false;
        }
    });

    // Teclado
    window.addEventListener('keydown', e => {
        GameState.keys[e.code] = true;

        if (e.code === 'KeyR') {
            if (GameState.player) GameState.player.reload();
        } else if (e.code === 'KeyE') {
            if (GameState.player) GameState.player.useMedkit();
        } else if (e.code === 'KeyG') {
            if (GameState.player) GameState.player.deployGlooWall();
        } else if (e.code === 'KeyF' || e.code === 'Space') {
            if (GameState.player) GameState.player.activateSkill();
        } else if (e.code === 'Digit1') {
            selectWeaponSlot(0);
        } else if (e.code === 'Digit2') {
            selectWeaponSlot(1);
        } else if (e.code === 'Digit3') {
            selectWeaponSlot(2);
        }
    });

    window.addEventListener('keyup', e => {
        GameState.keys[e.code] = false;
    });

    // Troca com Scroll do Mouse
    window.addEventListener('wheel', e => {
        if (!GameState.active || !GameState.player) return;
        let newSlot = GameState.player.currentSlot + (e.deltaY > 0 ? 1 : -1);
        if (newSlot > 2) newSlot = 0;
        if (newSlot < 0) newSlot = 2;
        selectWeaponSlot(newSlot);
    });

    // Slots de Arma clicáveis
    for (let i = 0; i < 3; i++) {
        const slot = document.getElementById(`weapon-slot-${i + 1}`);
        if (slot) {
            slot.addEventListener('click', () => selectWeaponSlot(i));
        }
    }

    // Botão Recarregar
    const reloadBtn = document.getElementById('reload-btn');
    if (reloadBtn) {
        reloadBtn.addEventListener('click', () => {
            if (GameState.player) GameState.player.reload();
        });
    }

    // Botão Kit Médico
    const medkitSlot = document.getElementById('medkit-slot');
    if (medkitSlot) {
        medkitSlot.addEventListener('click', () => {
            if (GameState.player) GameState.player.useMedkit();
        });
    }

    // Botão Parede de Gelo (Gloo Wall)
    const glooSlot = document.getElementById('gloo-slot');
    if (glooSlot) {
        glooSlot.addEventListener('click', () => {
            if (GameState.player) GameState.player.deployGlooWall();
        });
    }

    // Botão Habilidade
    const skillBtn = document.getElementById('skill-btn');
    if (skillBtn) {
        skillBtn.addEventListener('click', () => {
            if (GameState.player) GameState.player.activateSkill();
        });
    }

    // Seleção de Dificuldade dos Bots
    const modeCards = document.querySelectorAll('.mode-card');
    modeCards.forEach(card => {
        card.addEventListener('click', () => {
            modeCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            GameState.difficulty = card.dataset.difficulty;
        });
    });

    // Seleção de Personagem
    const charCards = document.querySelectorAll('.char-card');
    charCards.forEach(card => {
        card.addEventListener('click', () => {
            charCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            GameState.selectedChar = card.dataset.char;

            // Atualiza ícone da habilidade no HUD
            const iconEl = document.getElementById('skill-icon');
            if (iconEl) {
                if (GameState.selectedChar === 'alok') iconEl.innerText = '🎵';
                else if (GameState.selectedChar === 'kelly') iconEl.innerText = '⚡';
                else if (GameState.selectedChar === 'hayato') iconEl.innerText = '⚔️';
            }
        });
    });

    // Botão Iniciar Partida
    const startBtn = document.getElementById('start-game-btn');
    if (startBtn) {
        startBtn.addEventListener('click', startNewGame);
    }

    // Botões Reiniciar
    const restartWinBtn = document.getElementById('restart-win-btn');
    if (restartWinBtn) {
        restartWinBtn.addEventListener('click', startNewGame);
    }

    const restartDefeatBtn = document.getElementById('restart-defeat-btn');
    if (restartDefeatBtn) {
        restartDefeatBtn.addEventListener('click', startNewGame);
    }

    // Botão Alternar Som
    const soundBtn = document.getElementById('sound-toggle-btn');
    if (soundBtn) {
        soundBtn.addEventListener('click', () => {
            const isMuted = window.soundSystem.toggleMute();
            soundBtn.innerText = isMuted ? '🔇' : '🔊';
        });
    }
}

function selectWeaponSlot(index) {
    if (!GameState.player) return;
    GameState.player.currentSlot = index;
    GameState.player.isReloading = false;
    updateHUDWeapon();
    window.soundSystem.playLoot();
}

// Inicialização Geral quando carrega o DOM
window.addEventListener('DOMContentLoaded', () => {
    GameState.canvas = document.getElementById('game-canvas');
    GameState.ctx = GameState.canvas.getContext('2d');
    GameState.minimapCanvas = document.getElementById('minimap-canvas');
    GameState.minimapCtx = GameState.minimapCanvas.getContext('2d');

    setupEventListeners();
    requestAnimationFrame(updateGame);
});
