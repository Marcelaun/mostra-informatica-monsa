/**
 * Quests & Missions Progression System
 * Manages storylines, objectives, monster spawns, and rewards.
 */

const QUESTS_LIST = [
    {
        id: 'quest_1',
        realm: 'vale',
        title: '1. O Despertar da Centelha',
        desc: 'Derrote 3 Gosmas Sombrias no Vale Místico para despertar seu fogo interior.',
        targetType: 'slime',
        targetCount: 3,
        rewardXp: 140,
        rewardPower: 'Bola de Fogo (Nível 2)',
        dialogueStart: 'Você desperta no Vale Místico com apenas uma faísca mágica. Derrote 3 Gosmas Sombrias para canalizar o fogo da criação!',
        dialogueComplete: 'As chamas da criação responderam! Você dominou o calor elemental!'
    },
    {
        id: 'quest_2',
        realm: 'vale',
        title: '2. Invasão dos Bosques',
        desc: 'Elimine 4 Goblins da Floresta que saqueiam os cristais mágicos do vale.',
        targetType: 'goblin',
        targetCount: 4,
        rewardXp: 280,
        rewardPower: 'Escudo Sagrado (Nível 3)',
        dialogueStart: 'Goblins selvagens estão profanando as ruínas! Use suas magias e lâmina para expulsá-los!',
        dialogueComplete: 'A luz sagrada envolve sua alma! Seu poder continua a ascender!'
    },
    {
        id: 'quest_3',
        realm: 'vale',
        title: '3. O Guardião do Santuário',
        desc: 'Derrote o GOLEM TITÂNICO ANCESTRAL que despertou nas ruínas do Vale Místico!',
        targetType: 'boss_golem',
        targetCount: 1,
        rewardXp: 750,
        rewardPower: 'Acesso aos Portais Dimensionais + 3 SP',
        dialogueStart: 'A terra treme! O GOLEM TITÂNICO despertou! Derrote-o para desbloquear a energia dos Portais Dimensionais!',
        dialogueComplete: 'O Titã tombou! Os Portais Dimensionais do Vale estão pulsando com poder cósmico!'
    },
    {
        id: 'quest_4',
        realm: 'deserto',
        title: '4. As Areias Escaldantes',
        desc: 'Atravesse o Portal Dourado para o Deserto Escaldante e derrote 4 Escorpiões das Areias!',
        targetType: 'sand_scorpion',
        targetCount: 4,
        rewardXp: 950,
        rewardPower: 'Foice Astral do Vácuo + 2 SP',
        dialogueStart: 'Aproxime-se do Portal Dourado (Leste) e pressione E para viajar ao Deserto Escaldante! Extermine os escorpiões!',
        dialogueComplete: 'Você conquistou as dunas escaldantes! Uma presença divina se agita nas pirâmides...'
    },
    {
        id: 'quest_5',
        realm: 'deserto',
        title: '5. O Julgamento de Anúbis',
        desc: 'Derrote ANÚBIS, O TITÃ DAS AREIAS no coração do Deserto Escaldante!',
        targetType: 'boss_anubis',
        targetCount: 1,
        rewardXp: 1800,
        rewardPower: 'Bênção de Rá + 3 Pontos de Habilidade',
        dialogueStart: 'O Deus Chacal empunha o Cetro Solar! Desvie dos terremotos de areia e redemoinhos para derrotar ANÚBIS!',
        dialogueComplete: 'LENDÁRIO! O Deus das Areias foi subjugado! O Portal Glacial chama seu nome!'
    },
    {
        id: 'quest_6',
        realm: 'gelo',
        title: '6. A Tundra Glacial',
        desc: 'Viaje pelo Portal Glacial (Ciano) e derrote 4 Lobos Glaciais ou Elementais de Gelo!',
        targetType: 'ice_wolf',
        targetCount: 4,
        rewardXp: 1400,
        rewardPower: 'Nova Congelante Máxima + 2 SP',
        dialogueStart: 'Entre no Portal Glacial! O frio é impiedoso sob as auroras boreais. Cace as feras das neves!',
        dialogueComplete: 'Você dominou o frio absoluto! Os glaciares tremem com passos titânicos...'
    },
    {
        id: 'quest_7',
        realm: 'gelo',
        title: '7. O Monarca dos Glaciares',
        desc: 'Derrote o colossal YETI GLACIAL ANCESTRAL na Tundra Gelada!',
        targetType: 'boss_yeti',
        targetCount: 1,
        rewardXp: 2200,
        rewardPower: 'Coração de Gelo Eterno + 4 SP',
        dialogueStart: 'O YETI ANCESTRAL ruge pelas montanhas de gelo! Cuidado com seus esmagamentos que congelam a terra!',
        dialogueComplete: 'INACREDITÁVEL! O Monarca do Gelo caiu! O Portal Cósmico para o Espaço Sideral está aberto!'
    },
    {
        id: 'quest_8',
        realm: 'espaco',
        title: '8. A Fronteira do Cosmos',
        desc: 'Entre no Portal Cósmico (Roxo) para o Espaço Sideral e elimine 4 Observadores Cósmicos!',
        targetType: 'void_eye',
        targetCount: 4,
        rewardXp: 2600,
        rewardPower: 'Asas Astrais Celestiais + 3 SP',
        dialogueStart: 'Bem-vindo ao Espaço Sideral! Plataformas de obsidiana flutuam entre nebulosas. Destrua os Observadores do Vácuo!',
        dialogueComplete: 'Os céus cósmicos tremem... Um ser supremo se aproxima das estrelas mais profundas!'
    },
    {
        id: 'quest_9',
        realm: 'espaco',
        title: '9. TIAMAT, O DRAGÃO CÓSMICO DE 3 CABEÇAS',
        desc: 'Batalha Final Suprema! Subjugue TIAMAT, O DRAGÃO DE 3 CABEÇAS no Espaço Sideral!',
        targetType: 'boss_three_headed_dragon',
        targetCount: 1,
        rewardXp: 6000,
        rewardPower: 'Título: DIVINDADE DO UNIVERSO + 5 SP',
        dialogueStart: 'O CHEFE SUPREMO DESPERTOU! TIAMAT, O DRAGÃO DE 3 CABEÇAS! Cada cabeça cospe Fogo, Gelo e Raios Astrais! Use todas as suas magias e esquivas!',
        dialogueComplete: 'VOCÊ É UMA LENDA VIVA! O Dragão Cósmico de 3 Cabeças foi derrotado! Você alcançou a Divindade Universal Suprema!'
    },
    {
        id: 'quest_endless',
        realm: 'any',
        title: '10. Deus Multidimensional (Caçada Infinita)',
        desc: 'Viaje livremente entre o Vale, Deserto, Gelo e Espaço Sideral derrotando monstros!',
        targetType: 'any',
        targetCount: 999,
        rewardXp: 300,
        rewardPower: 'Poder Infinito',
        dialogueStart: 'Todas as dimensões agora reverenciam você! Use os portais livremente e reine como Deus Supremo!',
        dialogueComplete: 'Glória Eterna!'
    }
];

class QuestManager {
    constructor(game) {
        this.game = game;
        this.currentQuestIndex = 0;
        this.currentProgress = 0;
        this.questsCompleted = 0;
    }

    getCurrentQuest() {
        return QUESTS_LIST[Math.min(this.currentQuestIndex, QUESTS_LIST.length - 1)];
    }

    init() {
        const quest = this.getCurrentQuest();
        this.updateUI();
        this.game.showDialogue('Mestre Ancião', quest.dialogueStart);
        this.spawnQuestMonsters();
    }

    onMonsterKilled(monster) {
        const quest = this.getCurrentQuest();
        if (!quest) return;

        let counts = false;
        if (quest.targetType === 'any') {
            counts = true;
        } else if (quest.targetType === monster.type) {
            counts = true;
        }

        if (counts) {
            this.currentProgress++;
            this.updateUI();

            if (this.currentProgress >= quest.targetCount) {
                this.completeQuest(quest);
            }
        }
    }

    completeQuest(quest) {
        this.questsCompleted++;
        window.soundEngine && window.soundEngine.playLevelUp();

        // Skill points bônus ao derrotar chefes
        if (this.game.player) {
            if (quest.id === 'quest_3') this.game.player.skillPoints += 3;
            else if (quest.id === 'quest_4') this.game.player.skillPoints += 2;
            else if (quest.id === 'quest_5') this.game.player.skillPoints += 3;
            else if (quest.id === 'quest_6') this.game.player.skillPoints += 2;
            else if (quest.id === 'quest_7') this.game.player.skillPoints += 4;
            else if (quest.id === 'quest_8') this.game.player.skillPoints += 3;
            else if (quest.id === 'quest_9') this.game.player.skillPoints += 5;
            this.game.renderSkillTreeUI && this.game.renderSkillTreeUI();
        }

        // Announcement Banner
        this.game.showAnnouncement(
            'MISSÃO CUMPRIDA!',
            quest.title,
            `RECOMPENSA: ${quest.rewardPower}`
        );

        this.game.showDialogue('Mestre Ancião', quest.dialogueComplete);

        // Advance to next quest
        setTimeout(() => {
            if (this.currentQuestIndex < QUESTS_LIST.length - 1) {
                this.currentQuestIndex++;
                this.currentProgress = 0;
                this.updateUI();
                const nextQuest = this.getCurrentQuest();
                this.game.showDialogue('Mestre Ancião', nextQuest.dialogueStart);
                this.spawnQuestMonsters();
            } else {
                // Endless Mode
                this.currentProgress = 0;
                this.updateUI();
            }
        }, 3500);
    }

    spawnQuestMonsters() {
        const quest = this.getCurrentQuest();
        if (!quest) return;

        // Se a missão pertence a um mapa diferente do atual, orienta o jogador a usar o portal
        if (quest.realm && quest.realm !== 'any' && this.game.currentMap !== quest.realm) {
            const realmNames = {
                vale: '🌿 Vale Místico',
                deserto: '🏜️ Deserto Escaldante',
                gelo: '❄️ Tundra Glacial',
                espaco: '🌌 Espaço Sideral'
            };
            this.game.showFloatingDamage(
                this.game.player.mesh.position.clone().add(new THREE.Vector3(0, 2.5, 0)),
                `🌀 Vá ao Portal de ${realmNames[quest.realm] || quest.realm}!`,
                'damage-spark'
            );
            return;
        }

        if (quest.id === 'quest_1') {
            this.game.spawnMonstersOfType('slime', 4);
        } else if (quest.id === 'quest_2') {
            this.game.spawnMonstersOfType('goblin', 5);
        } else if (quest.id === 'quest_3') {
            this.game.spawnBoss('boss_golem');
        } else if (quest.id === 'quest_4') {
            this.game.spawnMonstersOfType('sand_scorpion', 5);
        } else if (quest.id === 'quest_5') {
            this.game.spawnBoss('boss_anubis');
        } else if (quest.id === 'quest_6') {
            this.game.spawnMonstersOfType('ice_wolf', 4);
            this.game.spawnMonstersOfType('ice_elemental', 3);
        } else if (quest.id === 'quest_7') {
            this.game.spawnBoss('boss_yeti');
        } else if (quest.id === 'quest_8') {
            this.game.spawnMonstersOfType('void_eye', 4);
            this.game.spawnMonstersOfType('space_sentinel', 3);
        } else if (quest.id === 'quest_9') {
            this.game.spawnBoss('boss_three_headed_dragon');
        } else {
            // Endless mode: spawn do mapa atual
            this.game.spawnMapDefaultMonsters(this.game.currentMap);
        }
    }

    updateUI() {
        const quest = this.getCurrentQuest();
        if (!quest) return;

        const titleEl = document.getElementById('quest-title');
        const descEl = document.getElementById('quest-desc');
        const countEl = document.getElementById('quest-count');
        const rewardEl = document.getElementById('quest-reward');

        if (titleEl) titleEl.innerText = quest.title;
        if (descEl) descEl.innerText = quest.desc;
        if (countEl) {
            if (quest.targetType === 'any') {
                countEl.innerText = `${this.currentProgress} Inimigos Derrotados`;
            } else {
                countEl.innerText = `${Math.min(this.currentProgress, quest.targetCount)} / ${quest.targetCount}`;
            }
        }
        if (rewardEl) rewardEl.innerText = `🎁 ${quest.rewardPower}`;
    }
}

window.QUESTS_LIST = QUESTS_LIST;
window.QuestManager = QuestManager;
