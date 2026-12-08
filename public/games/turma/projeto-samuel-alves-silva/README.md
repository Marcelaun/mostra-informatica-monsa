# 🪁 Festival de Pipa 3D - Batalha na Laje

Um jogo 3D de combate e festival de pipas brasileiras desenvolvido com **Three.js**, simulação de física aerodinâmica, física elástica de rabiola (Verlet), sistema de combate com corte de linha (Relo), inteligência artificial de rivais e sintetizador sonoro procedural via **Web Audio API**.

---

## 🚀 Como Jogar

O servidor local já está ativo ou pode ser iniciado a qualquer momento:

1. **Clique duas vezes no arquivo:** [`iniciar_jogo.bat`](file:///c:/Users/Usuario/Documents/projeto_Samuel_alves_Silva/iniciar_jogo.bat)
2. Ou abra seu navegador em: **[http://localhost:8000](http://localhost:8000)**
3. Clique em **"SUBIR NA LAJE E VOAR!"** para iniciar a partida e habilitar o áudio.

---

## 🎮 Controles

| Ação | Teclado | Mouse / Toque |
| :--- | :--- | :--- |
| **Girar / Manobrar Bico** | <kbd>A</kbd> / <kbd>D</kbd> ou <kbd>←</kbd> / <kbd>→</kbd> | Mover / Direcionar |
| **Puxar / Dar Bote** | <kbd>Espaço</kbd> | Botão **PUXAR** na tela |
| **Descarregar Linha** | <kbd>Shift</kbd> ou <kbd>X</kbd> | Botão **DESCARREGAR** na tela |
| **Mudar Câmera** | <kbd>C</kbd> | Botão **Câmera [C]** no topo |
| **Loja de Pipas** | <kbd>B</kbd> | Botão **Loja de Pipas** no topo |
| **Ligar/Desligar Som** | <kbd>M</kbd> | Botão de alto-falante no topo |

---

## ⚔️ Mecânicas de Combate & Relo

- **Física da Linha & Catenária:** A linha do jogador e dos bots flexiona no ar conforme a tensão e a velocidade do vento.
- **Cruzamento 3D:** Quando as linhas se cruzam a menos de 0.75m de distância no espaço 3D, faíscas de atrito começam a voar acompanhadas do zunido característico do cerol.
- **Técnica de Corte:** 
  - Quem estiver **puxando com força e velocidade** causa até **3x mais desgaste** de corte que uma linha frouxa.
  - Vantagem tática de **mão por cima** (posição superior no vento).
- **Aparar Pipas:** Pipas cortadas entram em queda livre rodopiante. Se você interceptar uma pipa voada, você a **apara** e ganha bônus em dinheiro (**R$**)!

---

## 🛒 Loja & Personalização

- **Modelos de Pipa:**
  - *Pipa Carioca Brasil* (equilíbrio tradicional)
  - *Pipa Pôr do Sol* (sustentação aumentada)
  - *Dragão Noturno* (taquara reforçada e alta velocidade)
  - *Cyber Neon* (fibra ultra-ágil para manobras extremas)
- **Linhas & Cerol:**
  - *Linha 10 Algodão* (básica)
  - *Linha com Cerol Cristal* (corte equilibrado)
  - *Linha Chilena 3 Passadas* (altíssimo poder cortante)
  - *Linha Indonésia Laser* (máxima resistência e corte cirúrgico)
- **Carretilhas:**
  - *Carretilha de Madeira*, *Rolamentada*, *Acrílico Neon* e *Turbo Mestre*.

---

## 📁 Estrutura do Projeto

- [`index.html`](file:///c:/Users/Usuario/Documents/projeto_Samuel_alves_Silva/index.html) - Estrutura da página, HUD com radar, barra de tensão e modais.
- [`style.css`](file:///c:/Users/Usuario/Documents/projeto_Samuel_alves_Silva/style.css) - Estilos modernos com Glassmorphism e tema noturno/solar brasileiro.
- [`src/audio.js`](file:///c:/Users/Usuario/Documents/projeto_Samuel_alves_Silva/src/audio.js) - Sintetizador procedural (vento, vibração, atrito de cerol, estalo e vitória).
- [`src/tail.js`](file:///c:/Users/Usuario/Documents/projeto_Samuel_alves_Silva/src/tail.js) - Rabiola com simulação elástica de Verlet e fitilhos 3D.
- [`src/line.js`](file:///c:/Users/Usuario/Documents/projeto_Samuel_alves_Silva/src/line.js) - Catenária, tipos de linha e cálculo de distância 3D.
- [`src/kite.js`](file:///c:/Users/Usuario/Documents/projeto_Samuel_alves_Silva/src/kite.js) - Varetas de bambu 3D, papel de seda e aerodinâmica de voo.
- [`src/bot.js`](file:///c:/Users/Usuario/Documents/projeto_Samuel_alves_Silva/src/bot.js) - IA dos pipeiros adversários com perseguição e botes.
- [`src/world.js`](file:///c:/Users/Usuario/Documents/projeto_Samuel_alves_Silva/src/world.js) - Laje com caixa d'água azul, varal, favela colorida e montanhas.
- [`src/shop.js`](file:///c:/Users/Usuario/Documents/projeto_Samuel_alves_Silva/src/shop.js) - Loja, inventário e persistência local.
- [`src/game.js`](file:///c:/Users/Usuario/Documents/projeto_Samuel_alves_Silva/src/game.js) - Motor principal Three.js e gerenciador do jogo.
- [`src/main.js`](file:///c:/Users/Usuario/Documents/projeto_Samuel_alves_Silva/src/main.js) - Inicializador seguro.
