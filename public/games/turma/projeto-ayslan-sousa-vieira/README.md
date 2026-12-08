# 🏎️ CyberDrive 3D: Neon Horizon

Um jogo completo de corrida e drift 3D desenvolvido com **Three.js** e **Web Audio API**, trazendo uma estética cyberpunk moderna, iluminação neon dinâmica, física arcade responsiva e efeitos visuais imersivos no navegador.

---

## 🚀 Como Jogar

Você não precisa instalar Node.js, Python ou qualquer dependência! O jogo roda 100% nativamente no seu navegador.

### Opção 1: Clique Duplo (Windows)
- Dê dois cliques no arquivo **`start_game.bat`** ou abra diretamente o arquivo **`index.html`** no seu navegador (Microsoft Edge, Google Chrome, Opera, Brave ou Firefox).

### Opção 2: Servidor Local (Opcional)
Se desejar rodar via terminal com qualquer servidor estático HTTP:
```bash
# Exemplo com npx (se tiver Node instalado):
npx serve .
```

---

## 🎮 Controles

| Tecla / Ação | Função |
| :--- | :--- |
| <kbd>W</kbd> ou <kbd>▲</kbd> | Acelerar o carro |
| <kbd>S</kbd>, <kbd>R</kbd> ou <kbd>▼</kbd> | Frear / Engatar Marcha à Ré |
| <kbd>A</kbd> / <kbd>D</kbd> ou <kbd>◀</kbd> / <kbd>▶</kbd> | Virar o volante (Esterçamento) |
| <kbd>ESPAÇO</kbd> | Freio de Mão & Iniciar Drift |
| <kbd>SHIFT</kbd> | Ativar Turbo Nitro (Boost) |
| <kbd>C</kbd> | Alternar Câmeras (3ª Pessoa, Capô, Aérea Arcade) |
| <kbd>BACKSPACE</kbd> | Reposicionar o carro de volta à pista |
| <kbd>M</kbd> | Ligar / Desligar Efeitos Sonoros |

> 📱 **Dispositivos Móveis e Tablets**: O jogo possui botões touch automáticos na tela com pedais de acelerador, freio, direção, drift e nitro!

---

## 🌟 Funcionalidades e Destaques

- **Física de Drift Arcade**:
  - Faça curvas fechadas segurando o freio de mão para derrapar, acumulando pontuação de drift e multiplicador de combo.
  - As rodas traseiras emitem fumaça volumétrica durante o drift.
- **Turbo Nitro Recarregável**:
  - Ganhe impulso veloz com labaredas de nitro saindo dos escapamentos e efeito de dilatação de FOV da câmera.
  - O nitro recarrega automaticamente e acelera a recarga durante drifts!
- **Garagem & Customização em Tempo Real**:
  - Troque a cor da pintura do carro (Ciano Neon, Rubi Venom, Ouro Hiperion, Violeta, Verde Tóxico, Preto Carbono).
  - Altere a cor da iluminação Neon Underglow sob o chassi.
  - Alterne os horários e atmosferas (Noite Cyber Neon, Pôr do Sol Synthwave, Tempestade Elétrica).
- **Sistema de Corrida Completo**:
  - Circuito fechado com 6 portais de checkpoints que acendem ao passar.
  - Cronômetro de voltas e melhor volta (Best Lap) salvo no `localStorage`.
  - Mini-mapa (Radar) no canto superior direito renderizando o traçado e posição em tempo real.
- **Áudio Sintetizado Dinâmico (Web Audio API)**:
  - Ronco do motor gerado proceduralmente com oscilador modulado pelo RPM e aceleração.
  - Guinchos de pneu em drift, sopro de turbo e chimes de checkpoints sem necessidade de baixar arquivos de som externos.
- **HUD Glassmorphism Futurista**:
  - Velocímetro analógico e digital em KM/H.
  - Indicador de marchas (P, 1 a 6 e R).
  - Alertas de drift com pontuação e notificações de checkpoint.

---

## 🛠️ Tecnologias Utilizadas

- **Three.js (r128)**: Renderização WebGL 3D, sombras PCF, tonemapping ACESFilmic e iluminação realista.
- **HTML5 & CSS3**: Interface com glassmorphism, tipografia Orbitron & Rajdhani do Google Fonts e animações fluidas.
- **Web Audio API**: Geração e síntese procedural de áudio para motor, pneus e efeitos.
- **JavaScript Moderno (ES6+)**: Física vetorial, splines de pista e gerenciamento de estado.
