# 🏍️ Game de Grau 3D Brasil - Cidade e Quebrada

Um jogo completo em 3D de **Grau de Moto** desenvolvido com **Three.js** e **Web Audio API**, ambientado em uma avenida urbana no estilo brasileiro, com casas típicas, lajes com caixas d'água azuis (Fortlev), quebra-molas e trânsito com carros populares (incluindo o lendário **Uno com escada no teto** e viatura da polícia).

---

## 🎮 Como Jogar

Não precisa instalar nada! O jogo roda direto no navegador:
1. Abra a pasta do projeto no Windows.
2. Dê um duplo clique no arquivo **`index.html`** (ou abra no Google Chrome / Microsoft Edge / Firefox).
3. Comece a acelerar e puxar no grau!

---

## 🕹️ Comandos e Controles

### 💻 No Teclado (Computador):
| Tecla | Ação |
| :--- | :--- |
| **`W`** ou **`▲` (Seta Cima)** | **Acelerar** (Aumenta RPM e velocidade) |
| **`Shift`** ou **`Espaço + W`** | **Chamar no Grau** (Empinar a moto) |
| **`Barra de Espaço`** | **Freio Traseiro / Pé no Freio** *(Fundamental para não capotar e manter o equilíbrio no grau!)* |
| **`S`** ou **`▼` (Seta Baixo)** | **Freio Dianteiro** |
| **`A` / `D`** ou **`◀` / `▶`** | **Virar Esquerda / Direita** (Inclina a moto nas curvas) |
| **`X`** | **Corta o Giro** *(Pá-pá-pá-pá! Estalos e fogo no escapamento)* |
| **`E`** | **Manobra: Sem uma Mão** (Solta a mão esquerda no grau para acenar) |
| **`C`** | **Trocar Câmera** (3ª Pessoa Dinâmica / 1ª Pessoa MotoVlog / Lateral) |
| **`T`** | **Trocar Horário do Dia** (Dia Ensolarado / Pôr do Sol Dourado / Noite Neon) |
| **`M`** | **Ligar Rádio** (Batida procedural de Funk / Phonk 130 BPM) |
| **`R`** | **Renascer / Voltar pra pista** |

### 📱 No Celular / Tablet (Touch):
- Botões virtuais na tela: **Acelerar**, **Pé Freio**, **Grau**, **Corte**, **1 Mão**, **Esq / Dir**.

---

## 🔥 Mecânicas do Grau

1. **A Arte do Grau**:
   - Puxe no grau com `Shift` ou acelerando.
   - Encontre o **Ponto de Equilíbrio (Sweet Spot)** entre 55° e 75° para multiplicar sua pontuação (2x, 3x, 5x, 10x!).
   - Use o **Freio Traseiro (`Espaço`)** com toques suaves para baixar a frente caso comece a passar do ponto.
2. **Raspando a Rabeta**:
   - Acima de 78°, a chapa de metal da rabeta raspa no asfalto, soltando chuva de **faíscas incandescentes**, fumaça e gerando pontuação bônus!
3. **Cuidado com a Capotagem**:
   - Se passar de 88° sem pisar no freio traseiro a tempo, a moto capota pra trás e o piloto cai no asfalto!
4. **Corte de Giro ("Chama no Corte!")**:
   - Aperte `X` para cortar o giro no limite de 10.500 RPM, com labaredas de fogo azul e laranja saindo da ponteira do escape esportivo!
5. **Corredor no Trânsito**:
   - Tire fininho dos carros (Uno com escada, Golzinho, Sedã e Viatura) para ganhar pontos extras de manobra arriscada!

---

## 🎨 Garagem e Customização
- Clique no botão **🏍️ Garagem** no topo da tela para trocar a cor da carenagem da moto:
  - 🔴 **Vermelho Titan**
  - 🔵 **Azul Metálico**
  - ⚫ **Preto Black Piano**
  - 🟢 **Verde Racing**
  - 🟡 **Dourado Ouro**

---

## 🔊 Motor de Áudio Procedural
Todo o som do jogo é gerado em tempo real pelo navegador via **Web Audio API** (sem risco de áudio sumir ou links externos caírem):
- Ronco encorpado do motor monocilíndrico esportivo com escape torbal.
- Efeito realista de corte de ignição a 18 Hz.
- Som metálico das faíscas da rabeta no asfalto.
- Cantada de pneu na frenagem brusca.
- Batida sintetizada de rádio urbana.

