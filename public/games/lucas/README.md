# Masmorra das Sombras 3D (Three.js Dark Fantasy RPG)

Um RPG de exploração de masmorras em 3D (*Dungeon Crawler*) de alta imersão, desenvolvido em **JavaScript puro (Vanilla JS)** com a biblioteca gráfica **Three.js** e síntese sonora procedural via **Web Audio API**.

O jogo conta com **7 Mundos/Andares temáticos**, **12 armas lendárias com rajadas de corte elemental**, um **bestiário completo de monstros e chefes com IA e projéteis**, **sistema de níveis e evolução de RPG**, **inventário interativo**, **sistema de iluminação dinâmica** e **minimapa em tempo real com névoa de guerra**.

---

## 🌟 Visão Geral & Características Principais

- **7 Mundos e Andares Únicos**: Desde criptas sombrias e cavernas vulcânicas até o **Reino Celestial das Nuvens (Mundo do Céu)** e o **Abismo Submarino (Mundo do Oceano)**.
- **Arsenal de 12 Armas**: Espadas rúnicas, adagas, martelos de titã, machados duplos, katanas, foices ceifadoras e as **Espadas Elementais Supremas**.
- **Rajadas Elementais Cortantes**: Cada golpe das espadas elementais libera uma foice/lâmina de energia voadora (`ElementalSlashWave`) com rastro de partículas e dano perfurante (Fogo 🔥, Gelo ❄️, Raio ⚡ e Primordial ✨).
- **Bestiário Completo de Monstros & Chefes com IA 3D**:
  - Guerreiros Esqueleto e Lorde Esqueleto da Cripta.
  - Zumbis Pútridos rastejantes.
  - Orcs Brutais com machados de guerra.
  - Grande Dragão Vermelho Cuspidor de Fogo (com asas batendo e cauda articulada).
  - Gárgulas Celestiais Aladas (voam e disparam feixes sagrados).
  - Golens de Tempestade com punhos de rocha flutuantes.
  - Guerreiros Tritões com Tridentes Dourados e disparos de bolhas d'água.
  - Kraken Abissal dos Mares com 6 tentáculos gigantes animados e torpedos de tinta mágica.
- **Evolução de Personagem e RPG**:
  - Subida de níveis (1 ao 5+), acúmulo de EXP, títulos honoríficos dinâmicos, aumento de Vida Máxima, Mana Máxima e multiplicador de dano.
- **Inventário Completo & Arsenal [I]**:
  - Ficha de herói em tempo real, poções de vida e mana, contador de ouro e chaves, e seleção visual de armas equipáveis.
- **Sistema Anti-Frustração de Chaves & Portas**:
  - Pilares de luz radiante vertical (faróis 3D) que sobem até o teto sobre todas as chaves.
  - Portas e chaves com marcações coloridas no minimapa.
  - Chance garantida de drop de chave por inimigos caso o jogador esteja sem chaves.
  - Atalho do Saco Cheio de Chaves (<kbd>Y</kbd>) para recarga imediata de chaves e ouro.
- **Portal de Teletransporte de Mundos [T]**:
  - Permite viajar instantaneamente para qualquer um dos 7 andares a qualquer momento.
- **Câmeras em 1ª e 3ª Pessoa [V]**:
  - Alterne livremente entre visão imersiva em primeira pessoa e visão externa em terceira pessoa.
- **Gráficos & Desempenho Otimizados**:
  - Modal de configurações gráficas com presets de 1 clique (*Desempenho*, *Equilibrado*, *Alto*) e ajuste de Render Scale.
- **Áudio Procedural em Tempo Real**:
  - 100% sintetizado pela Web Audio API: impactos, passos, rajadas elementais, magias, rugidos de monstros e fanfarra de vitória sem necessidade de arquivos externos.

---

## 🗺️ Os 7 Mundos e Andares

| Andar | Nome do Mundo | Tema Visual | Inimigos & Chefe |
| :---: | :--- | :--- | :--- |
| **1** | **Cripta Ancestral** | Pedra clássica de masmorra, tochas de ferro | Esqueletos Guardiões, Baús de Ouro |
| **2** | **Catacumbas Esquecidas** | Tijolos escuros de cripta e passagens estreitas | Esqueletos Guerreiros de Elite |
| **3** | **Cavernas dos Trolls** | Caverna rochosa bruta com musgo e umidade | Orcs Brutais com Machados de Batalha |
| **4** | **Fosso de Lava Infernal** | Obsidiana vulcânica, brasas e magma incandescente | Zumbis Pútridos e Orcs de Fogo |
| **5** | **Salão do Dragão Ancião** | Fortaleza vulcânica imperial com pilares de fogo | **Chefe Dragão Vermelho Cuspidor de Chamas** |
| **6** | **Reino Celestial das Nuvens** | Mármore branco e dourado divino, teto aberto com céu azul e nuvens solares | **Gárgulas Aladas** e **Golens de Nuvem e Trovão** |
| **7** | **Abismo Submarino dos Oceanos** | Ruínas submersas de água-marinha, corais bioluminescentes e teto de água ondulante | **Guerreiros Tritões com Tridente** e o lendário **Kraken dos Mares** |

---

## ⚔️ O Arsenal de 12 Armas

1. **Espada Rúnica Básica**: Lâmina de aço temperado com runas gravadas.
2. **Adaga Sombria das Sombras**: Alta cadência de golpes e bônus de acerto crítico.
3. **Machado de Batalha Pesado**: Golpe de impacto devastador.
4. **Martelo dos Titãs**: Ataque contundente esmagador.
5. **Lança Rúnica Perfurante**: Maior alcance de golpe corpo a corpo.
6. **Katana Sombria do Vento**: Cortes ágeis em arco duplo.
7. **Alabarda Real Imperial**: Combinação perfeita de alcance e força.
8. **Foice Ceifadora de Almas**: Lâmina curva sinistra com alto multiplicador de dano.
9. **Espada da Chama Solar (Fogo 🔥)**: Libera rajadas cortantes de chamas que queimam inimigos em área.
10. **Lâmina Glacial do Zero Absoluto (Gelo ❄️)**: Libera rajadas de gelo glacial que congelam e desaceleram inimigos.
11. **Espada Relâmpago do Deus do Trovão (Raio ⚡)**: Rajadas elétricas hipersônicas com alto dano de choque.
12. **Espada Primordial dos Deuses (Elemento Supremo ✨)**: Rajada cósmica de pura energia divina (+320% de dano).

---

## 🔮 Magias & Habilidades Arcanas

- <kbd>1</kbd> **Bola de Fogo Arcana 🔥** (25 MP): Dispara uma esfera de plasma incandescente que explode em área, iluminando o corredor.
- <kbd>2</kbd> **Lança de Gelo Glacial ❄️** (20 MP): Projétil perfurante que congela os inimigos e reduz sua velocidade de locomoção.
- <kbd>3</kbd> **Raio da Tempestade ⚡** (30 MP): Relâmpago de alta velocidade com descarga elétrica massiva.
- <kbd>4</kbd> **Poção de Vida 🧪**: Restaura +45 HP instantaneamente.
- <kbd>5</kbd> **Poção de Mana 🔮**: Restaura +50 MP instantaneamente.

---

## 🕹️ Tabela Completa de Controles

| Tecla / Comando | Função |
| :--- | :--- |
| **W, A, S, D** | Movimentar o personagem |
| **Shift** | Correr (consome barra de estamina) |
| **Mouse** | Mirar e olhar em 360° (*Pointer Lock*) |
| **Clique Esquerdo / Espaço** | Desferir golpe com a arma ativa e disparar Rajadas Elementais |
| **Q / Z ou Scroll do Mouse** | Alternar entre as 12 armas do arsenal |
| **6, 7, 8, 9 ou X** | Atalhos diretos para as Espadas Elementais (Fogo, Gelo, Raio, Primordial) |
| **1, 2, 3** | Lançar Feitiços Arcanos (Fogo, Gelo, Raio) |
| **4, 5** | Consumir Poções de Vida e Mana |
| **I ou Tab** | Abrir/Fechar a tela de **Inventário & Arsenal** |
| **T** | Abrir o **Portal de Mundos** (Teleporte instantâneo para qualquer um dos 7 andares) |
| **Y** | Receber **Saco Cheio de Chaves** (+3 Chaves de Ferro, +2 do Chefe e +100 Ouro) |
| **E** | Interagir (Abrir portas de ferro/madeira, baús de tesouro e portais) |
| **V** | Alternar entre câmera de **1ª Pessoa** e **3ª Pessoa** |
| **U** | **Destravar Personagem (Unstuck)** em emergências de colisão |
| **M** | Ligar/Desligar Áudio e Efeitos Sonoros |
| **Esc** | Pausar o jogo / Fechar janelas |

---

## 🚀 Como Iniciar e Rodar o Jogo

1. Dê um duplo clique no arquivo **`iniciar_jogo.bat`** (ou abra o terminal na pasta e execute `python -m http.server 8000`).
2. Acesse no seu navegador: **`http://localhost:8000`**
3. Clique em **"⚔️ Entrar na Masmorra"** e boa jornada!
