# 🌟 Ascensão Mística: O Despertar Humano (3D Action RPG)

Um jogo de RPG de ação em 3D desenvolvido com **Three.js** e gráficos estilizados de alta fidelidade. Você inicia como um humano comum portando apenas uma **centelha fraca de energia**, enfrentando monstros, completando missões e evoluindo seus poderes mágicos, armas e armaduras até alcançar a **Forma Divina Celestial** com poderes devastadores!

---

## 🚀 Como Jogar

Você pode iniciar o jogo de duas formas simples no Windows:

1. **Clique Duplo Direto**:
   - Dê um duplo clique no arquivo [`iniciar_jogo.bat`](file:///c:/Users/Usuario/Documents/enzo_luiz_santos_game/iniciar_jogo.bat) ou abra o [`index.html`](file:///c:/Users/Usuario/Documents/enzo_luiz_santos_game/index.html) diretamente no seu navegador (Google Chrome ou Microsoft Edge).
   - O jogo é **100% autossuficiente** (inclui Three.js localmente, texturas e efeitos sonoros gerados por código).

2. **Via Servidor Local (Opcional)**:
   - Abra o terminal do PowerShell e execute:
     ```powershell
     powershell -ExecutionPolicy Bypass -File .\server.ps1
     ```
   - O jogo abrirá automaticamente em `http://localhost:8080/`.

---

## 🎮 Controles Atualizados

| Tecla / Ação | Função |
| :--- | :--- |
| **W, A, S, D** | Movimentar o personagem (ou voar na Câmera Livre) |
| **Mouse (Mover)** | Girar a câmera ao redor do humano / mirar |
| **Clique Esquerdo** | **Golpear com a Arma / Espada Equipada** (e disparar magia) |
| **Clique Direito** | Disparo rápido de poder secundário (*Bola de Fogo / Centelha*) |
| **Q / E** | **Alternar Arma Anterior / Próxima** em tempo real |
| **I** ou **TAB** | Abrir / Fechar **Painel de Arsenal & Armaduras** |
| **C** | Ativar / Desativar **Modo Câmera Livre (Free Camera)** |
| **Barra de Espaço** | **Esquiva Rápida (Dash Roll)** com rastro de luz e imunidade |
| **1, 2, 3, 4, 5 / R** | Disparar magias elementais (*Centelha, Bola de Fogo, Escudo, Raios, Meteoro*) |
| **P** ou **Esc** | Pausar / Despausar jogo |
| **Roda do Mouse** | Zoom da câmera (Aproximar / Afastar) |

---

## 🎥 Modo Câmera Livre (Free Camera)
Pressione a tecla **`C`** a qualquer momento (ou clique no botão `🎥 Câmera [C]` no canto superior) para desacoplar a câmera do personagem:
- **W / S**: Voar para frente / para trás na direção do olhar.
- **A / D**: Deslocar lateralmente (strafe esquerda / direita).
- **Espaço**: Subir verticalmente nos céus.
- **Shift / Q**: Descer verticalmente.
- **Mouse**: Giro livre de 360° para inspecionar os cenários, tirar capturas de tela e visualizar seu herói com todas as armas e armaduras de qualquer ângulo!
- Pressione **`C`** novamente para retornar à câmera de ação em 3ª pessoa.

---

## ⚔️ Arsenal de Armas & Espadas

O guerreiro agora empunha armas 3D físicas na mão direita com animação de corte e arcos de impacto:

1. **🗡️ Espada de Ferro Nobre (Nível 1)**:
   - Forjada em aço polido com guarda cruzada e pomo dourado.
   - Dano: 32 | Alcance: 3.4m | Golpes rápidos e ágeis.
2. **🔥 Lâmina do Vulcão (Nível 2)**:
   - Espadão colossal de basalto com núcleo de magma vivo e emissão de brasas ardentes.
   - Dano: 62 (+22 Queima de Fogo) | Alcance: 3.7m | Efeito de incineração.
3. **✨ Espada Rúnica Sagrada (Nível 3)**:
   - Lâmina translúcida feita de luz solar pura com anel rúnico dourado.
   - Dano: 88 | Alcance: 4.0m | **Drena 15% do dano causado como cura de vida imediata**!
4. **⚡ Lança do Relâmpago (Nível 4)**:
   - Lança de longo alcance com ponta dupla que crepita arcos elétricos azuis.
   - Dano: 120 | Alcance: 5.2m | Perfuração em linha reta com faíscas.
5. **🌌 Foice Astral do Vácuo (Nível 5)**:
   - Foice cósmica colossal com lâmina crescente de energia estelar roxa e ciana.
   - Dano: 185 | Alcance: 4.6m | **Giro celestial em 360° que varre todos os inimigos ao redor**!

---

## 🛡️ Conjuntos de Armaduras

Personalize a aparência 3D e os atributos do seu personagem abrindo o painel com a tecla **`I`** ou **`TAB`**:

1. **🥋 Manto do Aprendiz**: Traje de tecido leve (+0 HP, +15 Mana, +Velocidade).
2. **🛡️ Armadura do Cavaleiro**: Peitoral de placas de aço maciço com elmo de visor cyan (+70 HP, +18% Defesa).
3. **🌋 Armadura do Vulcão**: Placas vulcânicas escuras com veios de lava e elmo com chifres ígneos (+140 HP, +26% Defesa, +20% Dano).
4. **👑 Armadura Sagrada do Paladino**: Placas douradas reluzentes com coroa solar e ombreiras (+210 HP, +34% Defesa, +25% Dano).
5. **🌟 Regalia Divina Celestial**: Armadura de cristal estelar com coroa de prismas orbitais e asas de luz (+320 HP, +45% Defesa, +40% Dano).

---

## ⚡ Magias & Poderes de Evolução
- **[1] Centelha Fraca**: Projétil de energia rápida (0 Mana).
- **[2] Bola de Fogo**: Esfera ígnea explosiva em área (15 Mana).
- **[3] Escudo Sagrado**: Domo protetor que cura 35 HP e absorve 70% de dano (30 Mana).
- **[4] Tempestade de Raios**: Descarga elétrica que salta entre 4 inimigos com atordoamento (35 Mana).
- **[5 / R] Meteoro Celestial**: Convocação de estrela cadente de destruição colossal com tremor de tela (65 Mana).

---

## 📜 Linha de Missões (Quests)
1. **Missão 1 ("O Despertar da Centelha")**: Derrotar 3 Gosmas Sombrias (Slimes) -> Desbloqueia Bola de Fogo, Lâmina do Vulcão e Armadura do Cavaleiro!
2. **Missão 2 ("Invasão dos Bosques")**: Eliminar 4 Goblins da Floresta -> Desbloqueia Escudo Sagrado, Espada Rúnica e Armadura Vulcânica!
3. **Missão 3 ("Ameaça do Vácuo")**: Exterminar 4 Bestas do Vácuo -> Desbloqueia Tempestade de Raios, Lança do Relâmpago e Armadura do Paladino!
4. **Missão 4 ("O Despertar do Titã")**: Batalha contra o Boss Golem Titânico Ancestral -> Desbloqueia Meteoro Celestial, Foice Astral e Regalia Celestial!
5. **Modo Sobrevivência Livre**: Hordas contínuas para testar todas as armas, armaduras e magias no ápice divino!
