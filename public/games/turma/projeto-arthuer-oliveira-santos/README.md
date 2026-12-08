# 🏇 Derby Champions 3D - Corrida com Saltos e Hipismo

Um jogo completo e imersivo de corrida e hipismo 3D construído com **Three.js**, física procedural de galope e saltos, obstáculos interativos e inteligência artificial competitiva.

---

## 🎮 Como Jogar

Basta dar **duplo clique no arquivo `JOGAR.bat`** ou abrir o arquivo `index.html` em qualquer navegador moderno (*Google Chrome*, *Microsoft Edge*, *Brave*, *Firefox*, etc.).

### ⌨️ Controles do Teclado:
- **`Barra de Espaço`**: **SALTAR OBSTÁCULO 🐎** — O cavalo realiza um salto parabólico atlético, recolhe as patas dianteiras e transpõe a cerca.
- **`Shift` ou `Tecla E`**: **Impulso Turbo (Chicote)** — Consome a barra de Estamina para arrancada rápida.
- **`W` ou `Seta para Cima`**: Acelerar / Galopar a toda velocidade.
- **`S` ou `Seta para Baixo`**: Frear / Reduzir para trote leve.
- **`A` ou `Seta para Esquerda`**: Mudar de faixa para o lado de dentro.
- **`D` ou `Seta para Direita`**: Mudar de faixa para o lado de fora.
- **`Tecla C`**: Alternar entre 3 modos de câmera (3ª pessoa dinâmica, Visão do Jóquei, Drone Panorâmico).

### 📱 Controles Touch na Tela:
- `🏇`: **Pular Obstáculo**.
- `⚡`: **Turbo**.
- `◀` e `▶`: Direção / Faixas.
- `▲` e `▼`: Acelerar e Frear.

---

## 🚧 Mecânica de Obstáculos de Hipismo

- Ao longo da pista oval existem **4 obstáculos de hipismo** com cercas coloridas e arbustos de Steeplechase.
- **Salto Perfeito**: Pule no momento certo antes da cerca! O cavalo ganha bônus de estamina e o jogo exibe `★ SALTO PERFEITO! +BOOST ★` com aplausos.
- **Derrubar a Cerca**: Se passar sem pular ou pular fora de hora, a vara de madeira superior cai no chão com som de impacto, o cavalo tropeça e perde 30% da velocidade momentaneamente!
- **Rivais de IA com Salto Autônomo**: Os 3 adversários também identificam os obstáculos e tentam saltar; eles acertam a maioria dos saltos, mas também podem tropeçar se calcularem mal a impulsão!

---

## 📁 Estrutura de Arquivos

```text
projeto_arthuer_oliveira_santos/
├── index.html       # Estrutura HTML5 do jogo e interface de usuário
├── style.css        # Design moderno com Glassmorphism, HUD e alertas de salto
├── JOGAR.bat        # Atalho de 1 clique para iniciar no Windows
├── README.md        # Documentação do projeto
└── js/
    ├── audio.js     # Sintetizador sonoro Web Audio API (cascos, relinchos, saltos e quedas de madeira)
    ├── horse.js     # Classe 3D do cavalo, animação procedural de galope e física de pulo
    ├── track.js     # Hipódromo, cercas, arquibancadas e obstáculos interativos
    ├── particles.js # Efeitos de poeira e terra nos cascos
    └── game.js      # Loop principal, detecção de saltos, IA rival e placar
```
