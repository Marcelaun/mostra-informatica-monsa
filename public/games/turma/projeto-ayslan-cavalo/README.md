# 🐎 Haras Real 3D: Simulador Equestre & Aventura

Um simulador de cavalo e exploração 3D moderno, imersivo e de alta fidelidade visual desenvolvido em **Three.js** e **Web Audio API**.

Monte seu cavalo, controle as andaduras do passo calmo à disparada, salte cercas e obstáculos na pista de hipismo com pontuação em tempo real, alimente e escove seu cavalo para aumentar o vínculo de afeição, e explore um haras rural repleto de vida, moinho com pás giratórias, estábulo aconchegante e lago de água cristalina!

---

## 🚀 Como Jogar

O jogo funciona diretamente no navegador, sem precisar instalar Node.js, Python ou qualquer outra dependência.

### Opção 1: Clique Duplo no Windows (Recomendado)
- Dê dois cliques no arquivo **`start_game.bat`** ou abra diretamente o arquivo **`index.html`** no seu navegador preferido (Google Chrome, Microsoft Edge, Opera, Firefox, Brave).

### Opção 2: Servidor Local (Opcional)
Se preferir rodar via terminal com qualquer servidor HTTP estático:
```bash
# Se tiver npx/Node instalado:
npx serve .
```

---

## 🎮 Controles do Cavalo

| Tecla / Comando | Ação | Descrição |
| :--- | :--- | :--- |
| <kbd>W</kbd> ou <kbd>▲</kbd> | **Acelerar Andadura** | Avança: Parado ➔ Passo ➔ Trote ➔ Galope |
| <kbd>SHIFT</kbd> + <kbd>W</kbd> | **Disparada (Sprint)** | Galope veloz consumindo estamina temporária |
| <kbd>S</kbd> ou <kbd>▼</kbd> | **Desacelerar / Marcha à Ré** | Reduz a velocidade suavemente ou dá ré |
| <kbd>A</kbd> / <kbd>D</kbd> ou <kbd>◀</kbd> / <kbd>▶</kbd> | **Virar Cavalo** | Vira para esquerda/direita com inclinação anatômica |
| <kbd>ESPAÇO</kbd> | **Saltar** | Salta sobre cercas e obstáculos na pista de hipismo |
| <kbd>E</kbd> | **Empinar & Relinchar** | O cavalo se ergue nas patas traseiras e relincha com nobreza |
| <kbd>F</kbd> | **Alimentar com Maçã** | Restaura estamina e aumenta o nível de carinho |
| <kbd>B</kbd> | **Escovar Pelagem** | Escova o cavalo com efeito brilhante e eleva o afeto |
| <kbd>P</kbd> | **Acariciar** | Acaricia o focinho e fortalece o vínculo |
| <kbd>C</kbd> | **Alternar Câmera** | Alterna entre 3ª Pessoa, Visão Próxima e 1ª Pessoa |
| <kbd>T</kbd> | **Ciclo de Luz** | Alterna entre Dia Ensolarado ☀️, Pôr do Sol 🌅 e Noite Estrelada 🌙 |
| <kbd>M</kbd> | **Ligar / Desligar Som** | Ativa ou desativa os efeitos sonoros dinâmicos |
| **Arrastar Mouse** | **Orbitar Câmera** | Gira a visão 360° ao redor do cavalo e do haras |

> 📱 **Dispositivos Móveis e Tablets**: O jogo conta com botões virtuais automáticos na tela para controlar direção, saltos e cuidados com um toque!

---

## 🌟 Funcionalidades e Destaques

- **Modelo 3D Articulado com Física Procedural**:
  - Tronco, pescoço, cabeça com orelhas alertas, olhos, crina esvoaçante e cauda móvel.
  - Quatro patas articuladas independentes (ombro, canela e casco com ferradura) que simulam o ciclo real de passadas de cavalos no passo, trote e galope.
- **Pista Oficial de Hipismo (Salto de Obstáculos)**:
  - 5 obstáculos olímpicos com barras coloridas e cavaletes.
  - Avaliação de timing em tempo real: "Salto Perfeito (+300 pts)", "Bom Salto (+150 pts)" ou "Derrubou a Barra (-50 pts)".
  - Cronômetro de percurso com gravação do melhor tempo recorde (`localStorage`).
  - Tela de comemoração e fanfarra ao concluir todos os saltos.
- **Sistema de Cuidados & Afeto (Horse Bonding)**:
  - Alimente com maçãs colhidas para recuperar 100% da estamina.
  - Escove a pelagem com efeito de poeira estelar cintilante.
  - Barra de Vínculo/Afeição que sobe de nível.
- **Personalização Completa**:
  - Pelagens: Preto Ébano, Alazão Nobre, Tordilho Pérola, Baio Dourado e Pampa Malhado.
  - Selas e Arreios: Couro Rústico, Vermelho Carmim, Azul Real, Verde Esmeralda e Dourado Imperial.
  - Troca do nome do cavalo.
- **Efeitos Sonoros Sintetizados 100% Autônomos (Web Audio API)**:
  - Som rítmico dos cascos no solo que varia em cadência e intensidade de acordo com a velocidade do galope.
  - Relincho acústico sintetizado.
  - Mordidas crocantes de maçã e harmônicos de afeto.
  - Sons de escovação, ventos e aterrissagem amortecida nos cascos.
  - Melodia acústica ambiente relaxante de fazenda em arpejos suaves.
- **Mini-Mapa em Radar 2D**:
  - Radar em tempo real que mostra sua localização, estábulos, moinho, lago, pista de saltos e maçãs espalhadas pelo pasto.

---

## 📁 Estrutura do Projeto

```
projeto_ayslan_cavalo/
├── assets/
│   └── banner.jpg      # Arte conceitual de abertura de alta resolução
├── index.html          # Estrutura do HUD, Three.js CDN, modais e controles
├── style.css           # Estilos requintados, glassmorphism e responsividade
├── game.js             # Motor Three.js, física do cavalo, Web Audio e lógica
├── start_game.bat      # Inicializador de 1 clique para Windows
└── README.md           # Este guia de instruções
```

---

Desenvolvido para proporcionar uma experiência imersiva e relaxante no mundo dos esportes equestres! 🐎🌾✨
