# ⛏️ Minecraft 3D - Three.js Web Edition

Um jogo 3D de mundo aberto inspirado no Minecraft, construído inteiramente com **Three.js** e **JavaScript puro (Vanilla)** para rodar diretamente em navegadores modernos sem necessidade de instalar Node.js ou dependências pesadas!

---

## 🚀 Como Jogar

Você tem duas maneiras muito simples de jogar:

### Opção 1: Direto no Navegador (Mais Rápido)
1. Dê um duplo clique no arquivo **[`iniciar.bat`](file:///c:/Users/Usuario/Documents/projeto_minecraft/iniciar.bat)** ou abra o arquivo **[`index.html`](file:///c:/Users/Usuario/Documents/projeto_minecraft/index.html)** diretamente no seu navegador favorito (Chrome, Edge, Firefox, Brave, Opera, etc.).

### Opção 2: Servidor Local Nativo (Recomendado para máxima compatibilidade)
1. Dê um duplo clique em **[`servidor_local.bat`](file:///c:/Users/Usuario/Documents/projeto_minecraft/servidor_local.bat)**.
2. Ele iniciará um servidor HTTP leve nativo do Windows e abrirá automaticamente o link `http://localhost:8080/index.html`.

---

## 🎮 Controles

| Ação | Tecla / Botão |
| :--- | :--- |
| **Mover-se** | <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> |
| **Olhar ao redor** | Mover o Mouse (clique na tela para travar o cursor) |
| **Pular** | <kbd>Espaço</kbd> |
| **Agachar / Descer** | <kbd>Shift</kbd> |
| **Modo de Voo Criativo** | <kbd>F</kbd> (Suba com <kbd>Espaço</kbd>, desça com <kbd>Shift</kbd>) |
| **Quebrar Bloco** | **Botão Esquerdo do Mouse (M1)** |
| **Colocar Bloco / Acender TNT** | **Botão Direito do Mouse (M2)** |
| **Selecionar Bloco da Hotbar** | Teclas <kbd>1</kbd> até <kbd>9</kbd> ou **Roda do Mouse (Scroll)** |
| **Inventário Criativo Completo** | <kbd>E</kbd> |
| **Tela de Depuração F3 (FPS & Coordenadas)** | <kbd>F3</kbd> |
| **Renascer no Ponto Inicial (Spawn)** | <kbd>R</kbd> |
| **Liberar Cursor do Mouse** | <kbd>ESC</kbd> |

---

## ✨ Funcionalidades Principais

1. **Geração Procedural de Terreno**:
   - Montanhas, colinas e vales com algoritmo de ruído *Perlin/Simplex* multi-oitavas (fBm).
   - Biomas com árvores de carvalho, folhas, praias de areia e água.
   - Camadas subterrâneas realistas com Terra, Rocha Matriz (Bedrock) no fundo e minérios preciosos (Diamante, Ouro, Ferro e Pedregulho).

2. **Renderização Ultra-Otimizada (Face-Culling)**:
   - Chunk meshing inteligente que só desenha as faces visíveis voltadas para o ar.
   - Rendimento leve de **60 a 120+ FPS**.

3. **Ciclo Dinâmico Dia & Noite**:
   - Sol e Lua quadrados em órbita realista.
   - Céu com transições suaves (Amanhecer, Dia, Pôr do Sol alaranjado e Noite estrelada).
   - Iluminação ambiente e nevoeiro sincronizados.
   - Nuvens volumétricas em movimento contínuo.

4. **Física & Colisão AABB**:
   - Gravidade, pulo e detecção de colisão cúbica sem atravessar blocos.
   - Braço e ferramenta com animação de balanço ao andar e golpe ao minerar.

5. **Física da Água & Nado Realista**:
   - Flutuabilidade natural e afundamento lento ao entrar na água.
   - Pressione <kbd>Espaço</kbd> para **nadar até a superfície** e <kbd>Shift</kbd> para **mergulhar rápido**.
   - Resistência da água com velocidade de deslocamento atenuada.
   - Sons procedurais de impacto na água (*splash*) e braçadas de nado.
   - Névoa subaquática azul e efeito de visão submersa ao mergulhar a cabeça.
   - Escorrimento vertical cascata ao posicionar blocos de água no ar.

6. **Inventário Criativo Aprimorado**:
   - Pressione <kbd>E</kbd> ou clique no botão **🎒 Inventário (E)** no topo.
   - Abas categorizadas: *Todos*, *Construção*, *Natureza* e *Minérios & TNT*.
   - Barra de pesquisa em tempo real para encontrar qualquer bloco instantaneamente.
   - Seletor dos **9 slots da Hotbar** integrado no modal para escolher onde equipar cada item.

7. **Dinâmica de TNT Explosiva**:
   - Posicione blocos de TNT e quebre-os ou clique com o botão direito para acendê-los!
   - A TNT incha, pisca e explode abrindo crateras no terreno com fumaça e faíscas.

8. **Áudio Procedural via Web Audio API**:
   - Som de passos na grama e pedra, quebra de blocos, colocação de blocos e explosão de TNT.
   - Sons de mergulho e nado na água.
   - Trilha musical suave ambiente com sinos pentatônicos estilo C418.
   - Sem necessidade de arquivos de áudio externos!

9. **Salvar Mundo**:
   - As alterações feitas no terreno são salvas automaticamente no `localStorage` do seu navegador.
