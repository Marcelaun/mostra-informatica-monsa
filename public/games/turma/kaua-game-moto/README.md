# 🏍️ Superbike GP 3D - Three.js

Um simulador de corrida de motos esportivas em 3D de alta performance construído com **Three.js** e **Web Audio API**, pronto para jogar diretamente no navegador sem necessidade de instalar dependências ou build steps!

---

## 🎮 Como Jogar

Você pode iniciar o jogo de duas maneiras fáceis:
1. **Clique duas vezes no arquivo `jogar.bat`** ou
2. **Abra o arquivo `index.html`** em qualquer navegador moderno (Chrome, Edge, Firefox, Brave, Safari, Opera).

---

## 🕹️ Controles

| Tecla / Comando | Ação |
| :--- | :--- |
| <kbd>W</kbd> ou <kbd>↑</kbd> | **Acelerar** (Abertura de borboleta e escalonamento de marchas) |
| <kbd>S</kbd> ou <kbd>↓</kbd> | **Frear / Ré** (Distribuição de frenagem com mergulho dianteiro) |
| <kbd>A</kbd> <kbd>D</kbd> ou <kbd>←</kbd> <kbd>→</kbd> | **Inclinar e Virar** (Dinâmica de contra-esterço e ângulo de Roll) |
| <kbd>ESPAÇO</kbd> | **Freio Traseiro / Drift** (Deslizamento de traseira e rastro de fumaça) |
| <kbd>SHIFT</kbd> | **Nitro Boost 🔥** (Aceleração máxima e chamas no escapamento) |
| <kbd>C</kbd> | **Alternar Câmeras** (3ª Pessoa, 1ª Pessoa Cockpit, Ação Baixa) |
| <kbd>R</kbd> | **Recuperar Moto** (Reposiciona no centro da pista mais próximo) |
| <kbd>ESC</kbd> | **Pausar Corrida** |

> 🎮 **Compatibilidade com Controle USB/Bluetooth:** Conecte seu controle de Xbox ou PlayStation! O jogo reconhece automaticamente analógicos e gatilhos (RT para acelerar, LT para frear, A para nitro).
> 📱 **Suporte a Telas Touch:** Botões na tela ativados automaticamente em dispositivos móveis e tablets.

---

## ✨ Recursos do Jogo

### 1. Física e Dinâmica de Superbike
- **Inclinação Realista (Lean Angle & Hang-off):** Ângulo de inclinação de até 50° nas curvas com o piloto tirando o corpo do banco e raspando o joelho na zebra (*knee-slider*).
- **Câmbio de 6 Marchas com Tacômetro:** Escalonamento realista de marchas (1ª até a 6ª) com corte de giro a 14.500 RPM e estalos de escape (*pops & bangs*).
- **Sistema de Nitro / NOS:** Barra de energia recarregável com efeito visual de túnel de velocidade e aumento dinâmico do campo de visão (FOV).
- **Superfícies Diferenciadas:** Asfalto de alta aderência, zebras elevadas (*rumbles*) e perda de tração com vibração na grama/brita.

### 2. Circuito Grand Prix Completo
- Traçado fluído com curvas de alta, *hairpins*, chicanes técnicas e reta principal longa.
- Zebras zebradas tridimensionais (vermelho e branco) em relevo.
- Guardrails metálicos, barreiras de pneus, pórtico de largada com semáforo funcional, arquibancadas com cobertura e painéis de patrocinadores do motociclismo mundial.

### 3. Pilotos Adversários com Inteligência Artificial
- 4 rivais controlados por IA com diferentes níveis de habilidade, estilos de pilotagem e pinturas consagradas:
  - 🔴 **Marc #93** (Vermelho Racing)
  - 🔵 **Valentino #46** (Azul Cyber)
  - 🟢 **Fabio #20** (Verde Ninja)
  - 🟠 **Pecco #63** (Laranja Repsol)
- As IAs reduzem marcha e freiam antes dos pontos de ápice das curvas, aceleram nas retas e realizam ultrapassagens dinâmicas.

### 4. Áudio Procedural Sintetizado (Zero Dependências)
- 100% gerado em tempo real via **Web Audio API** (não depende de arquivos .mp3 ou .wav externos):
  - Ronco encorpado de motor 4 cilindros com modulação precisa de rotação (RPM).
  - Estalo de escape nas trocas de marcha e reduções.
  - Assobio e efeito turbo do nitro.
  - Canto de pneu na frenagem brusca e curvas de drift.
  - Ruído dinâmico de vento escalonado pela velocidade (>120 km/h).
  - Bips sonoros oficiais do semáforo de largada.

### 5. Câmeras Cinematográficas
1. **Câmera Traseira Dinâmica (3ª Pessoa):** Suavização com atraso inercial e rebaixamento dinâmico na aceleração.
2. **Câmera do Capacete / Cockpit (1ª Pessoa):** Posicionada na visão do piloto com o painel digital, guidão e para-brisa visíveis, inclinando junto com a moto.
3. **Câmera de Ação Baixa:** Focada no asfalto e na roda dianteira para máxima sensação de velocidade.

### 6. Painel Digital & HUD
- Velocímetro digital em tempo real (KM/H).
- Indicador de marcha atual.
- Tacômetro com barra de LED colorida e alerta de corte de giro.
- Barra de Nitro (NOS).
- Minimapa radar 2D no canto inferior esquerdo mostrando a posição de todos os concorrentes.
- Cronômetro de tempo atual e melhor volta (*Best Lap*).
- Tela de pódio com resumo estatístico ao final das 3 voltas.

---

## 📁 Estrutura de Arquivos

```
kaua_game_moto/
│
├── index.html                  # Interface principal, menus e canvas 3D
├── jogar.bat                   # Atalho de execução rápida no Windows
├── README.md                   # Documentação detalhada
│
├── css/
│   └── style.css               # Estilos modernos de automobilismo e HUD digital
│
└── js/
    ├── game.js                 # Inicialização da cena, câmeras, luzes e loop principal
    ├── engine/
    │   ├── audio.js            # Sintetizador procedural Web Audio API
    │   └── physics.js          # Modelo físico de aceleração, inclinação e câmbio
    ├── models/
    │   └── motorcycle.js       # Modelo 3D da superbike e piloto animado
    ├── tracks/
    │   └── trackGenerator.js   # Geração do circuito GP, asfalto, zebras e cenário
    ├── ai/
    │   └── rivals.js           # Inteligência artificial dos adversários
    └── ui/
        └── hud.js              # Gerenciador do HUD, minimapa e semáforo
```

---

Desenvolvido para máxima fluidez a 60 FPS com Three.js! 🏁🏍️💨

