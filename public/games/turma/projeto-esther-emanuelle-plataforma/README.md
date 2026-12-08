# 🚀 Sky Hopper 3D - Jogo de Salto em Plataforma

Um jogo 3D de salto em plataforma desenvolvido com **Three.js**, física parabólica suave, estética moderna *glassmorphism*, efeitos de partículas e sintetizador de áudio procedural via **Web Audio API**.

---

## 🎮 Como Jogar

1. **Clique e Segure o botão esquerdo do mouse** (ou segure a **Barra de Espaço** / toque na tela no celular):
   - O mascote se agacha acumulando energia (deformação *squash*).
   - O medidor de força no rodapé da tela enche progressivamente.
   - Um som de tensão mecânica sobe de frequência conforme a energia acumula.
2. **Solte o Clique**:
   - O mascote salta em uma trajetória parabólica 3D realizando uma cambalhota acrobática no ar.
3. **Pouse no Centro**:
   - Aterrissar no centro da plataforma ativa o **Bônus de Pouso Perfeito** com combo multiplicador (+2, +4, +6...), confetes coloridos e som especial!
4. **Cuidado com a Força**:
   - Se saltar com pouca força, você cai antes da plataforma.
   - Se saltar com força demais, você passa direto e cai no abismo.

---

## 🎭 Personagens / Skins Escolhíveis

Você pode trocar de personagem a qualquer momento pelo botão **🎭** no topo da tela ou pelo menu inicial:

1. **🤖 Robô Hopper** (Clássico): Antena neon pulsante, fones de estúdio e visor LED com olhos digitais azuis.
2. **🐱 Neko Kitty** (Fofo): Orelhinhas triangulares 3D, bochechas rosadas, sininho dourado e rabinho curvado que balança.
3. **🥷 Cyber Ninja** (Ágil): Faixa vermelha na testa com laço na nuca, olhos ferozes e espada katana dourada nas costas.
4. **🚀 Astro Spaceman** (Cósmico): Traje espacial com visor panorâmico dourado e jetpack duplo com propulsores a jato azuis.
5. **👑 Rei Dourado** (Lendário): Corpo dourado metálico, coroa real cravejada de rubis e capa carmesim de veludo.
6. **🧙‍♂️ Mago Arcano** (Místico): Chapéu pontudo com fita de ouro, olhos místicos amarelos e um orbe mágico flutuante.
7. **🐸 Froggy Sapinho** (Saltador): Olhos gigantes esbugalhados no topo da cabeça, bochechinhas e sorriso cartoon.
8. **⚡ Cyberpunk Neon** (Neon): Moicano 3D magenta neon brilhante e óculos futuristas espelhados estilo visor.

---

## ✨ Recursos e Destaques

- **Renderização Three.js**: Câmera ortográfica isométrica, sombras suaves (`PCFSoftShadowMap`), névoa atmosférica e iluminação equilibrada.
- **Áudio Sintetizado 100% Nativo**: Não requer download de arquivos MP3 externos (funciona offline e sem erros de rede).
- **Geração Procedural Infinita**: Novas plataformas surgem dinamicamente caindo do céu com física elástica.
- **Modos Visual Dia / Noite Cyber-Neon**: Botão no HUD para alternar entre céu pastel diurno e clima noturno neon futurista.
- **Efeitos de Partículas**: Poeira no impacto de pouso e explosões de confetes em saltos perfeitos.
- **Recorde Persistente**: A maior pontuação é gravada automaticamente no `localStorage`.
- **Compatibilidade**: Funciona diretamente no Google Chrome, Microsoft Edge, Firefox, Safari ou navegadores mobile.

---

## 🖥️ Como Abrir o Jogo

Basta abrir o arquivo `index.html` em qualquer navegador:
- Dê dois cliques em **`index.html`** no Explorador de Arquivos, ou arraste-o para uma janela do navegador.
