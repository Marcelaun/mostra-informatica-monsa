# 🏀 Slam Dunk 3D - Ultimate Basketball Experience

Um jogo completo de basquete 3D feito com **Three.js**, **HTML5 Canvas**, **CSS3 moderno** e **Web Audio API** para efeitos sonoros sintetizados em tempo real (sem dependência de arquivos de áudio externos).

---

## 🚀 Como Jogar

Você pode abrir o jogo de duas formas simples:

1. **Diretamente pelo Navegador:**
   - Abra a pasta do projeto: `c:\Users\Usuario\Documents\projeto_alvaro_game_basquete`
   - Dê um duplo clique no arquivo [index.html](file:///c:/Users/Usuario/Documents/projeto_alvaro_game_basquete/index.html)
   - O jogo abrirá no seu navegador padrão (Chrome, Edge, Firefox, Brave, etc.).

2. **Através do Terminal / PowerShell:**
   ```powershell
   Start-Process "c:\Users\Usuario\Documents\projeto_alvaro_game_basquete\index.html"
   ```

---

## 🎮 Controles

- **Mirar e Arremessar:**
  - **Clique e arraste** para trás na bola (estilo estilingue) para ver o arco parabólico holográfico em tempo real.
  - **Solte o botão** para arremessar com efeito e rotação de bola autêntica (*backspin*).
  - Também compatível com toque em telas touch (smartphones e tablets).
- **Teclas de Atalho:**
  - <kbd>C</kbd> - Alternar Câmeras (Visão do Jogador 3ª Pessoa, Ação Dinâmica, Transmissão TV Lateral, Órbita Livre 3D).
  - <kbd>R</kbd> - Reiniciar Partida.
  - <kbd>M</kbd> - Ligar / Desligar Efeitos Sonoros.

---

## 🏆 Modos de Jogo

1. ⏱️ **60 Segundos (Clássico):** Marque o máximo de pontos antes do cronômetro da quadra zerar.
2. ⚡ **Sequência Perfeita (Streak):** Teste de precisão; cada cesta consecutiva multiplica sua pontuação.
3. 🌍 **Volta ao Mundo:** Arremesse de 5 posições diferentes da quadra (Zona morta esquerda, ala esquerda, cabeça da chave dos 3 pontos, ala direita e zona morta direita).
4. 🎪 **Tabela Móvel:** A tabela se desloca de um lado para o outro para testar reflexos avançados!
5. 🏀 **Treino Livre:** Prática livre sem limite de tempo e sem pressão.
6. 🕹️ **Modo 2D Arcade:** Vista lateral clássica com física 2D de alta precisão, rede com física elástica e mira estilo estilingue!
7. 🏆 **Modo 2D Partida (Times & 2 Cestas):**
   - **Quadra Completa Expandida (2200px):** Duas tabelas e aros funcionais (Cesta Esquerda e Cesta Direita) com câmera dinâmica panorâmica (*scrolling* suave).
   - **Time contra Time (2v2):** Time Laranja (Você #23 + Companheiro IA #34) contra Time Roxo (Rival 1 #8 + Rival 2 #24).
   - **Mecânica Completa de Andar e Jogar:**
     - <kbd>A</kbd> / <kbd>D</kbd> ou <kbd>←</kbd> / <kbd>→</kbd>: Andar para a esquerda e direita pela quadra.
     - <kbd>W</kbd> / <kbd>Espaço</kbd>: Pular (Jump shot no ataque / Toco na defesa).
     - <kbd>J</kbd> ou Clique do Mouse: Carregar e arremessar na cesta adversária.
     - <kbd>K</kbd> / <kbd>P</kbd>: Passe rápido para o companheiro de equipe.
     - <kbd>L</kbd> / <kbd>F</kbd>: Roubo de bola na defesa.
   - **IA Autônoma:** Os adversários driblam, passam, se posicionam, arremessam na cesta deles e tentam bloquear os seus arremessos!
   - **Minimapa Radar:** Exibido no topo para acompanhar a posição de todos os jogadores e da bola.
   - **Controles Touch / Na Tela:** Botões virtuais na tela para jogar pelo celular ou mouse.

---

## 🎨 Personalizações (Skins da Bola)

- 🏀 **Clássica NBA:** Textura de couro rugoso laranja com 8 gomos pretos e logotipo.
- ⚡ **Cyber Neon:** Bola preta com ranhuras brilhantes ciano e magenta.
- 🏆 **Campeão 24k:** Bola folheada a ouro com reflexos metálicos.
- 🔥 **Magma:** Textura de rocha vulcânica com rastro de chamas e brasas vivas quando você está **ON FIRE**!

---

## 🔊 Efeitos Sonoros Realistas (Web Audio API)

- Quique e impacto da borracha na quadra de madeira
- Batida seca na tabela de vidro/acrílico
- Som metálico característico ao tocar no aro
- **SWISH!** Som de atrito suave ao acertar "só rede"
- Vibração da torcida e buzina eletrônica de encerramento
