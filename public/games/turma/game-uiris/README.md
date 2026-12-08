# 🐎 Cavalo Selvagem 3D (Three.js)

Um jogo de cavalo 3D completo em **Three.js** com física, animações anatômicas autênticas, mundo aberto expansivo, áudio procedural sintetizado via Web Audio API e circuito de hipismo com salto de obstáculos!

---

## 🎮 Como Jogar

Você pode iniciar o jogo de duas maneiras:
1. **Dê um duplo clique no arquivo `iniciar_jogo.bat`** (ele abrirá automaticamente o seu navegador padrão).
2. **Ou dê um duplo clique diretamente em `index.html`**.

> **Nota:** O jogo já inclui a biblioteca `Three.js` localmente na pasta `libs/`, funcionando **100% offline**, sem precisar de Node.js, Python ou instalação de dependências.

---

## ⌨️ Controles do Cavalo

| Tecla / Ação | Função |
| :--- | :--- |
| **W** ou **Seta para Cima (↑)** | Andar / Acelerar (Passo e Trote) |
| **Shift** (segurar) | **Galope Rápido / Disparada** (consome vigor/stamina) |
| **A / D** ou **Setas (← / →)** | Virar e fazer curvas com inclinação realista |
| **S** ou **Seta para Baixo (↓)** | Frear / Marcha à ré |
| **Espaço (Spacebar)** | **Saltar** (em movimento) ou **Empinar** (parado) |
| **E** | **Empinar** (ficar nas patas traseiras) |
| **H** | **Relinchar** |
| **F** | **Montar / Trocar de Cavalo** (ao se aproximar de uma baia) |
| **C** | **Alternar Câmera** (3ª Pessoa, 1ª Pessoa do Cavaleiro, Cinemática) |
| **M** | Ativar / Desativar Som |
| **R** | Reposicionar cavalo no centro da arena |

*Também conta com suporte a controles de toque (Touch) na tela para tablets e telas sensíveis ao toque.*

---

## 🌟 Características e Recursos do Jogo

- **Cavaleiro Articulado (Boneco) & Sela Deluxe**:
  - **Cavaleiro em 3D montado**: equipado com jaqueta de hipismo elegante, calça de montaria, botas pretas de cano alto com esporas e capacete aveludado com aba frontal.
  - **Braços e mãos articuladas**: seguram firmemente as rédeas de couro conectadas ao freio da boca do cavalo.
  - **Animações autênticas de montaria**:
    - No **Trote**: executa o *trote levantado* (posting trot), elevando-se ritmicamente para acompanhar a passada do cavalo.
    - No **Galope**: inclina o tronco para frente em posição aerodinâmica de corrida (*two-point seat*).
    - No **Salto**: projeta o corpo à frente acompanhando a trajetória e recolhe suavemente no pouso.
    - No **Empinar**: segura firme nas rédeas e apoia-se no assento.
  - **Sela de Couro Profissional**:
    - Baixeiro acolchoado com debrum decorativo dourado.
    - Assento de couro anatômico, pome frontal curvado, píton de metal, patilha traseira elevada e abas laterais com protetores de joelho.
    - Loros de couro com fivelas de metal e estribos arqueados onde os pés do cavaleiro se apoiam perfeitamente.
    - Barrigueira/cincha envolvendo a caixa torácica do cavalo.

- **Modelo e Esqueleto Anatômico do Cavalo**:
  - Modelo 3D articulado com patas dianteiras e traseiras de múltiplas juntas (ombros, joelhos, jarretes, canelas e cascos).
  - Movimentos e andaduras completas: **Parado (respiração e orelhas mexendo)**, **Passo**, **Trote**, **Galope** e **Salto**.
  - Inclinação natural da coluna nas curvas e balanço dinâmico da cauda e crina.

- **5 Pelagens e Raças para Escolher (Menu Pelagem)**:
  - 🐴 **Alazão Clássico**: Castanho-avermelhado tradicional.
  - 🐎 **Tordilho Branco**: Nobre e prateado.
  - 🖤 **Negro Selvagem**: Preto profundo e imponente.
  - ✨ **Palomino Dourado**: Dourado com crina e cauda de linho claro.
  - 🦓 **Pampa Manchado**: Malhado em preto e branco.

- **Haras das 20 Baias de Cavalos (Estábulo Completo)**:
  - **Complexo de Cavalariça em 3D**: grande estábulo rústico com corredor central pavimentado em paralelepípedos, vigas e tesouras de madeira, lanternas suspensas com iluminação acolhedora e portais de entrada.
  - **20 Baias Individuais (10 de cada lado)**:
    - Cada baia possui cama de palha dourada, cocho de feno, divisórias de madeira com grades de ferro e meia-porta com placa dourada de identificação.
  - **20 Cavalos Vivos nas Baias**:
    - Cada baia abriga um cavalo 3D com pelagem, crina e nome exclusivo (Trovão, Estrela, Relâmpago, Soberano, Ventania, Eclipse, Dourado, Valente, Luar, Fúria, Campeão, Diamante, Tempestade, Canela, Príncipe, Faísca, Brisa, Apache, Majestade e Noturno).
    - Animações orgânicas de respiração, mexer de orelhas e cauda.
    - **Interatividade**: Ao se aproximar de qualquer baia, o cavalo olha na sua direção com curiosidade e o HUD exibe a opção de montaria.
    - **Troca de Cavalo Instantânea (Tecla `F`)**: Aperte **`F`** (ou clique no aviso da tela) próximo a qualquer baia para montar naquele cavalo imediatamente!

- **Mundo Aberto & Cenário 3D**:
  - Relevo com colinas suaves, vales, trilhas de terra e vegetação variada (pinheiros, carvalhos e bétulas de outono).
  - Rio azul com **ponte de madeira** transitável.
  - **Moinho de vento histórico** com pás giratórias no alto da colina.
  - Campos de flores silvestres (papoulas vermelhas, girassóis e lavandas).
  - Iluminação dinâmica solar com sombras suaves e nuvens estilizadas no céu.

- **Mecânicas de Jogo e Missões**:
  - **Circuito de Hipismo (Salto de Obstáculos)**: 8 obstáculos numerados na arena com detecção de salto limpo ou derrubada da barra.
  - **Coletáveis**:
    - **12 Cenouras Douradas** espalhadas em locais estratégicos (+100 pontos e recarga instantânea de vigor).
    - **18 Maçãs Vermelhas** (+50 pontos e recarga de energia).
  - **Mini-Mapa / Radar em tempo real**: Mostra sua posição, rio, arena e cenouras no mapa.
  - **Sistema de Som Procedural (Web Audio API)**: Sons de cascos sincronizados com a velocidade, relincho, vento ao galopar e efeitos de salto sem necessidade de arquivos externos de áudio.
