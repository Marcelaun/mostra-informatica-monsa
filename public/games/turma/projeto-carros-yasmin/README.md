# 🚗 Carros Rebaixados Brasil 3D (Three.js)

Um simulador 3D de **Carros Rebaixados** e cultura automotiva brasileira construído com **Three.js** e **Web Audio API**.

---

## ⚡ Como Jogar

1. Dê um duplo clique no arquivo [`iniciar_jogo.bat`](file:///c:/Users/Usuario/Documents/projeto_carros_yasmin/iniciar_jogo.bat)
2. O servidor local iniciará na porta **8085** e seu navegador padrão será aberto automaticamente em:
   ```
   http://localhost:8085
   ```
3. Acelere e curta o rolê!

---

## 🎮 Controles no Teclado

| Tecla | Ação |
| :--- | :--- |
| **W** ou **▲** | Acelerar |
| **S** ou **▼** | Frear / Marcha à Ré |
| **A / D** ou **◀ / ▶** | Esterçar (Virar o volante) |
| **Espaço** | Freio de Mão / Drift / Burnout |
| **Q / E** | Descer / Subir Suspensão Dianteira |
| **Z / C** | Descer / Subir Suspensão Traseira |
| **X** | **Socar no Chão (0mm)** / Levantar Tudo |
| **B** | Buzina ("Fom-fom") |
| **F** | Ligar / Desligar Faróis e Neon Underglow |
| **M** | Ligar / Desligar Paredão de Som Automotivo (Subgrave 808) |
| **G** | Abrir Oficina / Garagem de Customização |
| **O** | Abrir **Configurações de Gráficos e Desempenho** (FPS) |
| **C** | Alternar Câmera (3ª Pessoa, Traseira no Asfalto, Capô, Órbita Livre 360°) |
| **R** | Resetar posição do carro |

> 📱 **Suporte a Celular e Telas Touch**: O jogo inclui botões virtuais automáticos na tela para jogar no smartphone ou tablet.

---

## ⚡ Configurações de Gráficos (Anti-Travamento / +FPS)

Se o jogo estiver pesado no seu computador ou notebook, clique no botão **⚙️ Gráficos** no topo ou aperte **O**:

- **⚡ Modo Muito Leve**:
  - Desativa sombras dinâmicas.
  - Ajusta resolução de renderização para 0.75x.
  - Desativa luzes extras de postes da cidade.
  - Reduz partículas de fumaça e faíscas.
  - **Resultado**: Ganho de até 3x a 5x mais FPS em placas integradas e notebooks!
- **⚖️ Modo Equilibrado (Padrão)**:
  - Resolução nativa 1.0x, sombras leves (512px) e efeitos balanceados.
- **💎 Modo Alto**:
  - Resolução ultra nítida, sombras suaves completas e todas as luzes ativadas.
- **Contador de FPS em Tempo Real**: Mostra a taxa de quadros por segundo no topo da tela.

---

## 🔥 Funcionalidades em Destaque

- **3 Carros Icônicos Brasileiros**:
  - **Gol Quadrado**: Clássico com frente estilo GTI, frisos laterais, faróis de milha e caixas de som no porta-malas.
  - **Saveiro Cross**: Picape com super paredão de som automotivo montado na caçamba (woofers, cornetas de alumínio e tweeters).
  - **Sedan Esportivo**: Estilo stance com aerofólio em alumínio e teto solar.
- **Suspensão a Ar Independente**:
  - Ajuste dianteiro e traseiro com controle de pressão (PSI) em tempo real no HUD.
  - Efeito sonoro autêntico de ar comprimido (*"TSSSHHH"*).
  - Quando socado no chão, o chassi raspa no asfalto com faíscas dinâmicas brilhantes e som metálico de arrasto.
- **Paredão de Som com Graves 808**:
  - Sintetizador procedural Web Audio com batida automotiva e subgrave pesado que faz os cones dos alto-falantes vibrarem fisicamente no 3D.
- **Cidade Brasileira 3D ("Cidade do Rolê")**:
  - Avenidas asfaltadas com faixas e calçadas com meio-fio caiado.
  - **Lombadas e Quebra-molas**: cuidado ao passar com o carro baixo!
  - **Posto de Gasolina BR**: ponto de encontro dos rebaixados com iluminação neon.
  - **Oficina Mecânica Custom**: loja e garagem para tunagem.
  - Postes de luz halógena, palmeiras e edifícios urbanos.
  - Alternador de iluminação **Noite Neon** e **Entardecer (Golden Hour)**.
- **Oficina / Garagem Custom**:
  - Cores da lataria (Vermelho Candy, Preto Black Piano, Branco Pérola, Azul Metálico, Amarelo Ouro, etc.).
  - Cores dos aros e rodas (Alumínio diamantado, Dourado BBS, Preto fosco, etc.).
  - Neon underglow colorido (Ciano, Rosa choque, Verde ácido, Roxo elétrico, Laranja).
  - Cambagem negativa (camber) nas rodas estilo stance.
