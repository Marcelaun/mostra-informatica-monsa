// ============================================================================
// Free Fire 3D - Main Game Engine
// Coordena renderização Three.js, tiros, safe zone, loot, radar e vitória BOOYAH!
// ============================================================================

class FreeFireGame {
    constructor() {
        this.container = document.getElementById('game-container');
        this.clock = new THREE.Clock();

        this.initThree();
        this.initWorld();
        this.initPlayer();
        this.initBots();
        this.initSafeZone();
        this.initBulletTracers();
        this.initEventListeners();

        // Expõe instâncias globais para outros scripts
        window.player = this.player;
        window.gameWorld = this.world;
        window.spawnBulletTracer = (from, to, color) => this.spawnBulletTracer(from, to, color);
        window.spawnDamageNumber = (pos, damage, isHead) => this.spawnDamageNumber(pos, damage, isHead);
        window.onBotEliminated = (bot, killer, wasHead) => this.onBotEliminated(bot, killer, wasHead);
        window.onPlayerDied = () => this.onPlayerDied();
        window.updateHUD = () => this.updateHUD();
        window.flashDamageScreen = () => this.flashDamageScreen();

        this.updateHUD();
        this.animate();
    }

    // Inicialização da Cena 3D Three.js
    initThree() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87ceeb); // Céu azul tropical de Bermuda
        this.scene.fog = new THREE.FogExp2(0x87ceeb, 0.007);

        this.camera = new THREE.PerspectiveCamera(
            65,
            window.innerWidth / window.innerHeight,
            0.1,
            600
        );

        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.container.appendChild(this.renderer.domElement);

        // Iluminação de Sol Tropical
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
        this.scene.add(ambientLight);

        const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x4a7c29, 0.45);
        this.scene.add(hemiLight);

        this.sunLight = new THREE.DirectionalLight(0xfff4d6, 1.1);
        this.sunLight.position.set(70, 110, 50);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.width = 2048;
        this.sunLight.shadow.mapSize.height = 2048;
        this.sunLight.shadow.camera.near = 10;
        this.sunLight.shadow.camera.far = 300;
        const d = 110;
        this.sunLight.shadow.camera.left = -d;
        this.sunLight.shadow.camera.right = d;
        this.sunLight.shadow.camera.top = d;
        this.sunLight.shadow.camera.bottom = -d;
        this.scene.add(this.sunLight);
    }

    initWorld() {
        this.world = new BermudaWorld(this.scene);
    }

    initPlayer() {
        this.player = new Player(this.scene, this.camera, this.renderer.domElement);
        // Posição inicial no centro de Bermuda
        this.player.position.set(0, 0, 5);
    }

    initBots() {
        this.botManager = new BotManager(this.scene, this.world);
    }

    // Inicialização da Zona Segura (Gás Tóxico que encolhe com o tempo)
    initSafeZone() {
        this.safeZone = {
            center: new THREE.Vector2(0, 0),
            radius: 95,
            targetRadius: 95,
            minRadius: 10,
            damagePerSec: 2.5,
            stage: 1,
            timer: 35, // Tempo até encolher
            isShrinking: false,
            shrinkDuration: 20
        };

        // Representação 3D do anel da Safe Zone
        const cylGeo = new THREE.CylinderGeometry(this.safeZone.radius, this.safeZone.radius, 50, 48, 1, true);
        const cylMat = new THREE.MeshBasicMaterial({
            color: 0x00e5ff,
            transparent: true,
            opacity: 0.28,
            side: THREE.DoubleSide
        });
        this.safeZoneMesh = new THREE.Mesh(cylGeo, cylMat);
        this.safeZoneMesh.position.set(0, 25, 0);
        this.scene.add(this.safeZoneMesh);
    }

    // Sistema de Traçantes de Tiros em 3D
    initBulletTracers() {
        this.tracers = [];
        this.tracerGeo = new THREE.CylinderGeometry(0.04, 0.04, 1, 4);
        this.tracerGeo.rotateX(Math.PI / 2);
    }

    spawnBulletTracer(from, to, colorHex = 0xffe600) {
        const mat = new THREE.MeshBasicMaterial({ color: colorHex });
        const mesh = new THREE.Mesh(this.tracerGeo, mat);

        const dist = from.distanceTo(to);
        mesh.scale.set(1, 1, dist);
        mesh.position.copy(from).lerp(to, 0.5);
        mesh.lookAt(to);

        this.scene.add(mesh);
        this.tracers.push({ mesh: mesh, life: 0.08 });
    }

    // Tiro do Jogador com Raycast e Recuo
    handlePlayerShooting(delta) {
        if (!this.player.isAlive || this.player.isReloading) return;

        const weapon = this.player.getCurrentWeapon();

        // Se mouse pressionado e cooldown zerado
        if (this.player.keys.shoot && this.player.fireCooldown <= 0) {
            if (weapon.currentMag <= 0) {
                this.player.reload();
                return;
            }

            weapon.currentMag--;
            this.player.fireCooldown = weapon.fireRate;
            this.player.muzzleFlash.intensity = 4.0;

            // Aplica coice de recuo
            this.player.pitch += weapon.recoil * (0.8 + Math.random() * 0.4);

            // Som do tiro
            if (window.soundManager) window.soundManager.playShoot(weapon.type);

            // Origem do tiro: cano da arma no mundo 3D
            const barrelWorldPos = new THREE.Vector3();
            this.player.barrelMesh.getWorldPosition(barrelWorldPos);

            // Raycast a partir do centro da tela (Crosshair)
            const raycaster = new THREE.Raycaster();
            const spread = this.player.isAiming ? weapon.spread * 0.4 : weapon.spread;
            const spreadX = (Math.random() - 0.5) * spread;
            const spreadY = (Math.random() - 0.5) * spread;

            raycaster.setFromCamera(new THREE.Vector2(spreadX, spreadY), this.camera);

            const pellets = weapon.pellets || 1;
            for (let p = 0; p < pellets; p++) {
                this.executeBulletRay(raycaster, weapon, barrelWorldPos, spread);
            }

            this.updateHUD();
        }
    }

    executeBulletRay(raycaster, weapon, barrelPos, spread) {
        // Encontra o impacto mais próximo (seja bot, parede, gel ou barril)
        let closestDist = weapon.range;
        let hitPoint = raycaster.ray.origin.clone().add(raycaster.ray.direction.clone().multiplyScalar(weapon.range));
        let hitType = null; // 'head', 'body', 'world'
        let targetBot = null;
        let targetCollider = null;

        // 1. Checa colisão com os bots vivos
        for (let bot of this.botManager.bots) {
            if (!bot.isAlive) continue;

            const headIntersect = new THREE.Vector3();
            if (raycaster.ray.intersectBox(bot.headCollider, headIntersect)) {
                const dist = raycaster.ray.origin.distanceTo(headIntersect);
                if (dist < closestDist) {
                    closestDist = dist;
                    hitPoint = headIntersect;
                    hitType = 'head';
                    targetBot = bot;
                }
            }

            const bodyIntersect = new THREE.Vector3();
            if (raycaster.ray.intersectBox(bot.bodyCollider, bodyIntersect)) {
                const dist = raycaster.ray.origin.distanceTo(bodyIntersect);
                if (dist < closestDist) {
                    closestDist = dist;
                    hitPoint = bodyIntersect;
                    hitType = 'body';
                    targetBot = bot;
                }
            }
        }

        // 2. Checa colisão com o cenário e coberturas (paredes de gel, caixas, barris)
        for (let col of this.world.colliders) {
            const worldIntersect = new THREE.Vector3();
            if (raycaster.ray.intersectBox(col, worldIntersect)) {
                const dist = raycaster.ray.origin.distanceTo(worldIntersect);
                if (dist < closestDist) {
                    closestDist = dist;
                    hitPoint = worldIntersect;
                    hitType = 'world';
                    targetBot = null; // Parede bloqueou o tiro no bot!
                    targetCollider = col;
                }
            }
        }

        // Processa o resultado do impacto
        if (targetBot) {
            const isHeadshot = (hitType === 'head');
            const hitDamage = isHeadshot ? weapon.damageHead : weapon.damageBody;
            targetBot.takeDamage(hitDamage, isHeadshot, this.player);
            this.player.totalDamage += hitDamage;

            // Sons e feedback de tiro
            if (window.soundManager) {
                if (isHeadshot) window.soundManager.playHeadshot();
                else window.soundManager.playHit();
            }

            this.showHitMarker(isHeadshot);
            this.spawnDamageNumber(hitPoint, Math.round(hitDamage), isHeadshot);
        } else if (targetCollider) {
            // Se for barril explosivo
            if (targetCollider.meta && targetCollider.meta.type === 'barrel') {
                targetCollider.meta.hp -= weapon.damageBody;
                if (targetCollider.meta.hp <= 0) {
                    this.explodeBarrel(targetCollider);
                }
            }
            // Se for parede de gelo
            else if (targetCollider.meta && targetCollider.meta.type === 'gloo_wall') {
                targetCollider.meta.hp -= weapon.damageBody;
                if (targetCollider.meta.hp <= 0) {
                    if (targetCollider.meta.group && targetCollider.meta.group.parent) {
                        targetCollider.meta.group.parent.remove(targetCollider.meta.group);
                    }
                    this.world.removeCollider(targetCollider.mesh);
                }
            }
        }

        // Gera o feixe traçante de bala em 3D
        const isHead = (hitType === 'head');
        this.spawnBulletTracer(barrelPos, hitPoint, isHead ? 0xff1744 : 0xffea00);
    }

    // Explosão do Barril Vermelho
    explodeBarrel(col) {
        const pos = new THREE.Vector3();
        col.getCenter(pos);

        // Remove o grupo visual inteiro do barril
        if (col.meta && col.meta.group && col.meta.group.parent) {
            col.meta.group.parent.remove(col.meta.group);
        }
        this.world.removeCollider(col.mesh);

        if (window.soundManager) window.soundManager.playExplosion();

        // Flash de explosão
        const blast = new THREE.PointLight(0xff5722, 10, 20);
        blast.position.copy(pos);
        this.scene.add(blast);
        setTimeout(() => this.scene.remove(blast), 150);

        // Dano em área para player e bots próximos
        const pDist = this.player.position.distanceTo(pos);
        if (pDist < 8) {
            this.player.takeDamage((1 - pDist / 8) * 120);
        }

        for (let bot of this.botManager.bots) {
            if (!bot.isAlive) continue;
            const bDist = bot.position.distanceTo(pos);
            if (bDist < 9) {
                bot.takeDamage((1 - bDist / 9) * 140, false, this.player);
            }
        }
    }

    // Mostra marca de acerto na mira
    showHitMarker(isHead) {
        const hm = document.getElementById('hit-marker');
        if (!hm) return;
        hm.classList.remove('active', 'headshot');
        void hm.offsetWidth; // Trigger reflow
        hm.classList.add('active');
        if (isHead) hm.classList.add('headshot');
    }

    // Número de dano flutuante estilo Free Fire (Amarelo no corpo, Vermelho no Capa!)
    spawnDamageNumber(worldPos, damage, isHead) {
        const screenPos = worldPos.clone().project(this.camera);
        const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
        const y = (-(screenPos.y * 0.5) + 0.5) * window.innerHeight;

        const el = document.createElement('div');
        el.className = `damage-number ${isHead ? 'headshot' : 'body'}`;
        el.innerText = isHead ? `${damage} CAPA!` : `${damage}`;
        el.style.left = `${x + (Math.random() - 0.5) * 20}px`;
        el.style.top = `${y - 20}px`;

        document.getElementById('hud').appendChild(el);
        setTimeout(() => el.remove(), 800);
    }

    // Coleta de Loot ao se aproximar dos itens
    handleLootPickup() {
        const pPos = this.player.position;
        for (let i = this.world.lootItems.length - 1; i >= 0; i--) {
            const item = this.world.lootItems[i];
            if (!item.alive) continue;

            const dist = pPos.distanceTo(item.pos);
            if (dist < 2.2) {
                // Jogador pegou o item
                this.applyLoot(item);
                this.world.removeLoot(item);
            }
        }
    }

    applyLoot(item) {
        if (item.id === 'medkit') {
            this.player.medkitCount++;
            this.showLootNotification('+1 Kit Médico');
        } else if (item.id === 'gloo') {
            this.player.glooCount += 2;
            this.showLootNotification('+2 Paredes de Gel');
        } else if (item.id.startsWith('ammo_')) {
            const w = this.player.weapons.find(wp =>
                (item.id === 'ammo_ar' && wp.type === 'ar') ||
                (item.id === 'ammo_smg' && wp.type === 'smg') ||
                (item.id === 'ammo_sniper' && wp.type === 'sniper') ||
                (item.id === 'ammo_sg' && wp.type === 'shotgun')
            );
            if (w) {
                w.reserveAmmo += 40;
                this.showLootNotification(`+40 ${item.name}`);
            }
        } else if (item.id.startsWith('gun_')) {
            this.showLootNotification(`Equipou ${item.name}`);
            // Seleciona a arma pega
            if (item.id === 'gun_ak47') this.player.switchWeapon(0);
            if (item.id === 'gun_mp40') this.player.switchWeapon(1);
            if (item.id === 'gun_awm') this.player.switchWeapon(2);
            if (item.id === 'gun_shotgun') this.player.switchWeapon(3);
        } else if (item.id.startsWith('armor_')) {
            this.player.armor = 100;
            this.showLootNotification('Colete Nível 3 Equipado!');
        }

        this.updateHUD();
    }

    showLootNotification(text) {
        const notif = document.getElementById('loot-notification');
        if (!notif) return;
        notif.innerText = text;
        notif.classList.add('show');
        clearTimeout(this.lootNotifTimeout);
        this.lootNotifTimeout = setTimeout(() => notif.classList.remove('show'), 1500);
    }

    // Atualização da Zona Segura (Gás Tóxico)
    updateSafeZone(delta) {
        const sz = this.safeZone;
        sz.timer -= delta;

        // Animação de pulso no anel 3D
        this.safeZoneMesh.scale.set(sz.radius / 95, 1, sz.radius / 95);

        if (sz.isShrinking) {
            // Encolhendo o círculo
            const shrinkSpeed = (sz.targetRadius - sz.radius) / (sz.shrinkDuration || 1);
            sz.radius += shrinkSpeed * delta;

            if (sz.timer <= 0) {
                sz.radius = sz.targetRadius;
                sz.isShrinking = false;
                sz.stage++;
                sz.timer = 25; // Espera 25s até o próximo encolhimento
            }
        } else {
            // Contagem regressiva para novo encolhimento
            if (sz.timer <= 0) {
                sz.isShrinking = true;
                sz.timer = sz.shrinkDuration;
                sz.targetRadius = Math.max(sz.minRadius, sz.radius * 0.55);

                if (window.soundManager) window.soundManager.playSafeZoneWarning();
                this.addKillFeed("Zona Segura está encolhendo!", "alerta");
            }
        }

        // Checagem de dano do gás no Jogador
        const pDist = Math.hypot(
            this.player.position.x - sz.center.x,
            this.player.position.z - sz.center.z
        );

        const gasScreen = document.getElementById('gas-overlay');
        if (pDist > sz.radius) {
            // Jogador fora da zona!
            this.player.takeDamage(sz.damagePerSec * delta, false);
            if (gasScreen) gasScreen.style.opacity = '0.45';
        } else {
            if (gasScreen) gasScreen.style.opacity = '0';
        }
    }

    // Radar / Minimap em tempo real
    updateMinimap() {
        const canvas = document.getElementById('minimap-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const W = canvas.width;
        const H = canvas.height;

        ctx.clearRect(0, 0, W, H);

        const mapScale = W / 240; // Escala do mundo para o canvas
        const toCanvasX = (wx) => W / 2 + wx * mapScale;
        const toCanvasY = (wz) => H / 2 + wz * mapScale;

        // Fundo do mapa com relevo
        ctx.fillStyle = '#3a6624';
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, W / 2 - 2, 0, Math.PI * 2);
        ctx.fill();

        // Safe Zone Atual (Borda Branca/Azul)
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(
            toCanvasX(this.safeZone.center.x),
            toCanvasY(this.safeZone.center.y),
            this.safeZone.radius * mapScale,
            0,
            Math.PI * 2
        );
        ctx.stroke();

        // Safe Zone Futura (Borda tracejada amarela)
        if (this.safeZone.targetRadius < this.safeZone.radius) {
            ctx.strokeStyle = '#ffd600';
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.arc(
                toCanvasX(this.safeZone.center.x),
                toCanvasY(this.safeZone.center.y),
                this.safeZone.targetRadius * mapScale,
                0,
                Math.PI * 2
            );
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Airdrop
        if (this.world.airdrop) {
            ctx.fillStyle = '#ff1744';
            ctx.fillRect(
                toCanvasX(this.world.airdrop.position.x) - 3,
                toCanvasY(this.world.airdrop.position.z) - 3,
                6,
                6
            );
        }

        // Pings de Inimigos quando disparam
        for (let bot of this.botManager.bots) {
            if (!bot.isAlive) continue;
            if (bot.muzzleFlash && bot.muzzleFlash.intensity > 0.5) {
                ctx.fillStyle = '#ff0000';
                ctx.beginPath();
                ctx.arc(toCanvasX(bot.position.x), toCanvasY(bot.position.z), 4, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Posição e Direção do Jogador (Seta Amarela Free Fire)
        const px = toCanvasX(this.player.position.x);
        const py = toCanvasY(this.player.position.z);

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-this.player.yaw);

        ctx.fillStyle = '#ffea00';
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(5, 5);
        ctx.lineTo(0, 3);
        ctx.lineTo(-5, 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    // Kill Feed e Eliminações
    onBotEliminated(bot, killer, wasHeadshot) {
        const isPlayerKiller = killer === this.player;
        if (isPlayerKiller) {
            this.player.kills++;
            const headTag = wasHeadshot ? ' [CAPA! 🔴]' : '';
            this.addKillFeed(`Você eliminou ${bot.name}${headTag}`, 'player-kill');
        } else {
            const headTag = wasHeadshot ? ' [CAPA! 🔴]' : '';
            this.addKillFeed(`${killer ? killer.name : 'Gás Tóxico'} eliminou ${bot.name}${headTag}`, 'bot-kill');
        }

        this.updateHUD();
        this.checkBooyah();
    }

    addKillFeed(text, cssClass = '') {
        const feed = document.getElementById('kill-feed');
        if (!feed) return;

        const row = document.createElement('div');
        row.className = `kill-row ${cssClass}`;
        row.innerText = text;
        feed.appendChild(row);

        setTimeout(() => row.remove(), 4500);
    }

    // Checa se o Jogador conquistou o BOOYAH!
    checkBooyah() {
        const aliveBots = this.botManager.getAliveCount();
        if (aliveBots === 0 && this.player.isAlive) {
            this.triggerBooyah();
        }
    }

    triggerBooyah() {
        if (document.exitPointerLock) document.exitPointerLock();
        if (window.soundManager) window.soundManager.playBooyah();

        const screen = document.getElementById('booyah-screen');
        if (screen) {
            document.getElementById('booyah-kills').innerText = `${this.player.kills} ABATES`;
            document.getElementById('booyah-damage').innerText = `${Math.round(this.player.totalDamage)} DANO TOTAL`;
            screen.classList.add('active');
        }
    }

    onPlayerDied() {
        const screen = document.getElementById('defeat-screen');
        if (screen) {
            document.getElementById('defeat-kills').innerText = `${this.player.kills} ABATES`;
            screen.classList.add('active');
        }
    }

    flashDamageScreen() {
        const fl = document.getElementById('damage-flash');
        if (!fl) return;
        fl.style.opacity = '0.6';
        setTimeout(() => fl.style.opacity = '0', 120);
    }

    // Atualização da Interface HUD do Free Fire
    updateHUD() {
        // Vida e Colete
        const hpBar = document.getElementById('hp-bar');
        const hpText = document.getElementById('hp-text');
        const armorBar = document.getElementById('armor-bar');

        if (hpBar) hpBar.style.width = `${(this.player.hp / this.player.maxHp) * 100}%`;
        if (hpText) hpText.innerText = `${Math.ceil(this.player.hp)} / ${this.player.maxHp}`;
        if (armorBar) armorBar.style.width = `${(this.player.armor / this.player.maxArmor) * 100}%`;

        // Arma Atual e Munição
        const weapon = this.player.getCurrentWeapon();
        const wName = document.getElementById('weapon-name');
        const wAmmo = document.getElementById('ammo-display');
        if (wName) wName.innerText = weapon.name;
        if (wAmmo) {
            wAmmo.innerText = `${weapon.currentMag} / ${weapon.reserveAmmo}`;
            if (weapon.currentMag <= 5) wAmmo.classList.add('low-ammo');
            else wAmmo.classList.remove('low-ammo');
        }

        // Slots de Gel e Kit
        const glooCount = document.getElementById('gloo-count');
        const medCount = document.getElementById('medkit-count');
        if (glooCount) glooCount.innerText = this.player.glooCount;
        if (medCount) medCount.innerText = this.player.medkitCount;

        // Vivos e Abates
        const aliveCount = document.getElementById('alive-count');
        const killCount = document.getElementById('kill-count');
        const totalAlive = this.botManager.getAliveCount() + (this.player.isAlive ? 1 : 0);

        if (aliveCount) aliveCount.innerText = `${totalAlive} VIVOS`;
        if (killCount) killCount.innerText = `${this.player.kills} ABATES`;

        // Indicador de Mira Sniper (Scope Overlay)
        const scopeOverlay = document.getElementById('sniper-scope');
        if (scopeOverlay) {
            if (this.player.isAiming && weapon.type === 'sniper') {
                scopeOverlay.classList.add('active');
            } else {
                scopeOverlay.classList.remove('active');
            }
        }
    }

    initEventListeners() {
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // Botões de Reiniciar Jogo
        const restartBtns = document.querySelectorAll('.btn-restart');
        restartBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                window.location.reload();
            });
        });
    }

    // Loop de Animação e Renderização Principal
    animate() {
        requestAnimationFrame(() => this.animate());

        const delta = Math.min(this.clock.getDelta(), 0.1);
        const time = this.clock.getElapsedTime();

        // 1. Atualização do Jogador
        this.player.update(delta, time, this.world.colliders);
        this.handlePlayerShooting(delta);

        // 2. Atualização dos Bots AI
        this.botManager.update(delta, time, this.player, this.safeZone);

        // 3. Atualização do Mundo e Safe Zone
        this.world.update(delta, time);
        this.updateSafeZone(delta);

        // 4. Coleta de Loot
        this.handleLootPickup();

        // 5. Atualização de Traçantes de Tiros
        for (let i = this.tracers.length - 1; i >= 0; i--) {
            const tr = this.tracers[i];
            tr.life -= delta;
            if (tr.life <= 0) {
                this.scene.remove(tr.mesh);
                this.tracers.splice(i, 1);
            }
        }

        // 6. Atualização do Minimap
        this.updateMinimap();

        // 7. Renderização Three.js
        this.renderer.render(this.scene, this.camera);
    }
}

// Inicia o jogo quando a página estiver carregada
window.addEventListener('DOMContentLoaded', () => {
    window.game = new FreeFireGame();
});
