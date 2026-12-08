// ============================================================================
// Free Fire 3D - AI Bot System (Inimigos Inteligentes de Battle Royale)
// Bots patrulham, atiram, colocam gelo defensivo, morrem e geram deathboxes
// ============================================================================

class BotManager {
    constructor(scene, world) {
        this.scene = scene;
        this.world = world;
        this.bots = [];
        this.botNames = [
            'Nobru_Apelao', 'Cerol_Xiter', 'Bak_ReiDoCap', 'Two9_Lenda',
            'Thurzin_Mito', 'Ghost_Bermuda', 'Capudo_BR', 'ProPlayer_FF',
            'Dionis_Mestre', 'Buxexa_Gel', 'LevelUp_007', 'Coronel_FF',
            'Samira_Sniper', 'Vini_Doze', 'Jordan_99'
        ];

        this.initBots();
    }

    initBots() {
        const count = this.botNames.length;
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const dist = 35 + Math.random() * 55;
            const x = Math.cos(angle) * dist + (Math.random() - 0.5) * 15;
            const z = Math.sin(angle) * dist + (Math.random() - 0.5) * 15;

            const bot = new Bot(this.scene, this.world, this.botNames[i], x, z);
            this.bots.push(bot);
        }
    }

    getAliveCount() {
        return this.bots.filter(b => b.isAlive).length;
    }

    update(delta, time, player, safeZone) {
        for (let i = 0; i < this.bots.length; i++) {
            const bot = this.bots[i];
            if (!bot.isAlive) continue;

            bot.update(delta, time, player, this.bots, safeZone);
        }
    }
}

class Bot {
    constructor(scene, world, name, x, z) {
        this.scene = scene;
        this.world = world;
        this.name = name;

        this.hp = 150;
        this.maxHp = 150;
        this.armor = 50;
        this.isAlive = true;

        this.position = new THREE.Vector3(x, 0, z);
        this.velocity = new THREE.Vector3();
        this.targetPosition = new THREE.Vector3(x, 0, z);

        this.rotationY = Math.random() * Math.PI * 2;
        this.speed = 5.5 + Math.random() * 2.0;

        // Armamento do Bot
        this.weapon = {
            damage: 14 + Math.floor(Math.random() * 8),
            fireRate: 0.25 + Math.random() * 0.2,
            accuracy: 0.65,
            range: 45
        };
        this.fireCooldown = Math.random() * 2;
        this.glooCount = 1; // Pode colocar 1 gelo tático se tomar tiro!

        // Estados de IA: 'PATROL', 'ATTACK', 'SAFE_ZONE', 'TAKE_COVER'
        this.state = 'PATROL';
        this.stateTimer = 2 + Math.random() * 3;
        this.target = null; // Alvo atual (Player ou outro Bot)

        this.buildMesh();
    }

    buildMesh() {
        this.mesh = new THREE.Group();
        this.mesh.position.copy(this.position);

        // Cores aleatórias para variedade de skins dos bots
        const skinColors = [0xbf360c, 0x1b5e20, 0x311b92, 0xb71c1c, 0xf57f17];
        const shirtColor = skinColors[Math.floor(Math.random() * skinColors.length)];

        const bodyMat = new THREE.MeshLambertMaterial({ color: shirtColor });
        const skinMat = new THREE.MeshLambertMaterial({ color: 0xd2a679 });
        const pantsMat = new THREE.MeshLambertMaterial({ color: 0x37474f });
        const gunMat = new THREE.MeshLambertMaterial({ color: 0x212121 });

        // Tronco
        this.torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.28), bodyMat);
        this.torso.position.y = 0.95;
        this.torso.castShadow = true;
        this.mesh.add(this.torso);

        // Cabeça (Collider especial para CAPA / Headshot)
        this.head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), skinMat);
        this.head.position.set(0, 1.4, 0);
        this.head.castShadow = true;
        this.mesh.add(this.head);

        // Boné / Faixa na cabeça
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.34), bodyMat);
        cap.position.set(0, 1.55, 0.05);
        this.mesh.add(cap);

        // Braço com Arma
        this.gun = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.15, 0.7), gunMat);
        this.gun.position.set(0.35, 0.9, 0.35);
        this.mesh.add(this.gun);

        // Flash de tiro do Bot
        this.muzzleFlash = new THREE.PointLight(0xff9900, 0, 5);
        this.muzzleFlash.position.set(0.35, 0.9, 0.75);
        this.mesh.add(this.muzzleFlash);

        // Pernas
        this.leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.65, 0.2), pantsMat);
        this.leftLeg.position.set(-0.15, 0.32, 0);
        this.mesh.add(this.leftLeg);

        this.rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.65, 0.2), pantsMat);
        this.rightLeg.position.set(0.15, 0.32, 0);
        this.mesh.add(this.rightLeg);

        this.scene.add(this.mesh);

        // Caixas de Colisão para Dano Preciso (Corpo vs Cabeça)
        this.headCollider = new THREE.Box3();
        this.bodyCollider = new THREE.Box3();
    }

    takeDamage(amount, isHeadshot = false, attacker = null) {
        if (!this.isAlive) return;

        // Dano mitigado por colete
        if (this.armor > 0) {
            const absorbed = amount * 0.5;
            this.armor = Math.max(0, this.armor - absorbed);
            this.hp = Math.max(0, this.hp - (amount - absorbed));
        } else {
            this.hp = Math.max(0, this.hp - amount);
        }

        // Tática: Se tomou tiro e tem gelo, 40% de chance de colocar Parede de Gelo!
        if (this.glooCount > 0 && Math.random() < 0.4 && this.hp < 80) {
            this.glooCount--;
            const forward = new THREE.Vector3(Math.sin(this.rotationY), 0, Math.cos(this.rotationY));
            const gelPos = this.position.clone().add(forward.multiplyScalar(2.0));
            this.world.spawnGlooWall(gelPos, this.rotationY);
        }

        // Se o atacante for o jogador, foca nele imediatamente!
        if (attacker) {
            this.target = attacker;
            this.state = 'ATTACK';
        }

        if (this.hp <= 0) {
            this.die(attacker, isHeadshot);
        }
    }

    die(killer = null, wasHeadshot = false) {
        this.isAlive = false;
        this.hp = 0;

        // Dropa uma Death Box (Caixa de Morte de Free Fire)
        this.spawnDeathBox();

        // Remove modelo do cenário
        if (this.mesh.parent) {
            this.mesh.parent.remove(this.mesh);
        }

        // Notifica o jogo para o Kill Feed e estatísticas
        if (window.onBotEliminated) {
            window.onBotEliminated(this, killer, wasHeadshot);
        }
    }

    spawnDeathBox() {
        const boxGeo = new THREE.BoxGeometry(1.0, 0.7, 0.8);
        const boxMat = new THREE.MeshLambertMaterial({ color: 0x2e7d32 }); // Caixa verde militar
        const box = new THREE.Mesh(boxGeo, boxMat);
        box.position.set(this.position.x, 0.35, this.position.z);
        this.scene.add(box);

        // Gera loot extra onde o bot morreu (Kit Médico + Munição)
        this.world.spawnLootItem(this.position.x + 0.6, 0.3, this.position.z, 'medkit', 'Kit Médico', 0x4caf50);
        this.world.spawnLootItem(this.position.x - 0.6, 0.3, this.position.z, 'ammo_ar', 'Munição AR', 0xffeb3b);
    }

    update(delta, time, player, allBots, safeZone) {
        if (!this.isAlive) return;

        if (this.fireCooldown > 0) this.fireCooldown -= delta;
        if (this.muzzleFlash.intensity > 0) {
            this.muzzleFlash.intensity = Math.max(0, this.muzzleFlash.intensity - delta * 20);
        }

        // Checa se está fora da Zona Segura (Gás Tóxico)
        const distFromSafeCenter = Math.hypot(
            this.position.x - safeZone.center.x,
            this.position.z - safeZone.center.z
        );
        const isOutsideZone = distFromSafeCenter > safeZone.radius;

        if (isOutsideZone) {
            // Toma dano do gás e prioriza correr para a Safe Zone!
            this.takeDamage(safeZone.damagePerSec * delta, false, null);
            this.state = 'SAFE_ZONE';
        }

        // Lógica de Estados
        this.stateTimer -= delta;

        // Detecção de Inimigo Próximo (Player)
        const distToPlayer = this.position.distanceTo(player.position);
        if (player.isAlive && distToPlayer < this.weapon.range && !isOutsideZone) {
            this.target = player;
            this.state = 'ATTACK';
        }

        switch (this.state) {
            case 'SAFE_ZONE':
                // Corre em direção ao centro da Safe Zone
                const toCenter = new THREE.Vector3(
                    safeZone.center.x - this.position.x,
                    0,
                    safeZone.center.z - this.position.z
                ).normalize();
                this.targetPosition.copy(this.position).add(toCenter.multiplyScalar(10));
                this.moveTowardsTarget(delta, time, 1.3);
                break;

            case 'ATTACK':
                if (this.target && (this.target.isAlive !== undefined ? this.target.isAlive : this.target.hp > 0)) {
                    // Encarar o alvo
                    const dx = this.target.position.x - this.position.x;
                    const dz = this.target.position.z - this.position.z;
                    this.rotationY = Math.atan2(dx, dz);

                    // Atira quando tiver cooldown pronto
                    if (this.fireCooldown <= 0 && distToPlayer < this.weapon.range) {
                        this.shootTarget(this.target);
                    }

                    // Se estiver muito longe, aproxima; se perto demais, recua um pouco
                    if (distToPlayer > 18) {
                        this.targetPosition.copy(this.target.position);
                        this.moveTowardsTarget(delta, time, 1.0);
                    } else if (distToPlayer < 6) {
                        const away = new THREE.Vector3(-dx, 0, -dz).normalize();
                        this.targetPosition.copy(this.position).add(away.multiplyScalar(4));
                        this.moveTowardsTarget(delta, time, 0.8);
                    }
                } else {
                    this.state = 'PATROL';
                    this.target = null;
                }
                break;

            case 'PATROL':
            default:
                if (this.stateTimer <= 0) {
                    this.stateTimer = 3 + Math.random() * 4;
                    // Novo ponto aleatório para patrulha dentro da ilha
                    const rAngle = Math.random() * Math.PI * 2;
                    const rDist = 15 + Math.random() * 25;
                    this.targetPosition.set(
                        this.position.x + Math.cos(rAngle) * rDist,
                        0,
                        this.position.z + Math.sin(rAngle) * rDist
                    );
                    // Não deixa sair das bordas do mapa
                    this.targetPosition.clampLength(0, 95);
                }
                this.moveTowardsTarget(delta, time, 0.7);
                break;
        }

        // Atualização da Malha e Animação de Passos
        this.mesh.position.copy(this.position);
        this.mesh.rotation.y = this.rotationY;

        // Atualização dos Colliders
        this.headCollider.setFromObject(this.head);
        this.bodyCollider.setFromObject(this.torso);
    }

    moveTowardsTarget(delta, time, speedMultiplier = 1.0) {
        const dir = new THREE.Vector3().subVectors(this.targetPosition, this.position);
        dir.y = 0;
        const dist = dir.length();

        if (dist > 1.0) {
            dir.normalize();
            this.rotationY = Math.atan2(dir.x, dir.z);

            const spd = this.speed * speedMultiplier;
            this.position.x += dir.x * spd * delta;
            this.position.z += dir.z * spd * delta;

            // Animação de corrida dos bots
            const legSwing = Math.sin(time * 10) * 0.5;
            this.leftLeg.rotation.x = legSwing;
            this.rightLeg.rotation.x = -legSwing;
        } else {
            this.leftLeg.rotation.x = 0;
            this.rightLeg.rotation.x = 0;
        }
    }

    shootTarget(target) {
        this.fireCooldown = this.weapon.fireRate;
        this.muzzleFlash.intensity = 3;

        // Som de tiro distante (se perto do player)
        const distToPlayer = this.position.distanceTo(window.player ? window.player.position : this.position);
        if (distToPlayer < 65 && window.soundManager) {
            window.soundManager.playShoot('ar');
        }

        // Traçante de bala visível
        if (window.spawnBulletTracer) {
            const from = this.position.clone().add(new THREE.Vector3(0.35, 0.9, 0.7));
            const to = target.position.clone().add(new THREE.Vector3(0, 1.0, 0));
            window.spawnBulletTracer(from, to, 0xffaa00);
        }

        // Checagem de acerto com margem de dispersão da IA
        if (Math.random() < this.weapon.accuracy) {
            const isHead = Math.random() < 0.15; // 15% de chance de capa do bot
            const dmg = isHead ? this.weapon.damage * 2.2 : this.weapon.damage;
            target.takeDamage(dmg, isHead, this);

            // Pop-up de número de dano
            if (target === window.player && window.spawnDamageNumber) {
                window.spawnDamageNumber(target.position, Math.round(dmg), isHead);
            }
        }
    }
}

