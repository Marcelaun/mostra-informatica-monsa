# 🐎 Rancho Esperança - Jogo de Cavalo 3D

Um simulador equestre 3D completo em **Three.js** com mecânicas detalhadas de **Cuidado (Grooming & Feeding)** e **Montaria (Riding & Show Jumping)** em mundo aberto.

---

## 🎮 Como Iniciar o Jogo

Você tem duas formas muito fáceis de jogar:

### Opção 1 (Recomendada - Mais Rápida):
Dê um duplo clique no arquivo:
👉 **`iniciar_jogo.bat`**

O servidor local iniciará e abrirá o jogo automaticamente no seu navegador padrão (`http://localhost:8080/`).

### Opção 2:
Abra o arquivo [index.html](file:///c:/Users/Usuario/Documents/ytallo_game/index.html) diretamente no seu navegador de preferência (Google Chrome, Microsoft Edge, Opera, Firefox).

---

## 🌟 Principais Mecânicas do Jogo

### 1. Modo de Cuidado (Estábulo & Paddock)
No modo de cuidado, você tem uma câmera orbital livre de 360° para inspecionar e interagir com seu cavalo:
* 🧹 **Escovar (Brush)**: Passe a escova suavemente sobre o corpo do cavalo para remover a poeira e manchas de lama. Aumenta a Higiene e a Afeição!
* 🧽 **Banho com Esponja**: Espalhe espuma e água refrescante para restaurar 100% da higiene.
* 🥕 **Cenoura Crocante**: Alimenta seu companheiro, saciando a fome e recuperando estamina.
* 🍎 **Maçã Vermelha**: Petisco favorito que fortalece muito o vínculo de carinho e confiança!
* 💧 **Balde d'Água**: Dá de beber água fresca, restaurando a energia do cavalo.
* 🖐️ **Acariciar (Carinho)**: Faça carinho na cabeça e pescoço para ver corações flutuantes e ouvir o cavalo resfolegar de felicidade.
* 🎨 **Personalização Completa**:
  * **Pelagens**: Alazão Nobre, Baio Dourado, Negro Carvão, Tordilho Prateado e Pampa Malhado.
  * **Arreios & Selas**: Couro Tradicional, Nobreza Azul, Pampa Esmeralda e Cavaleiro Real.
  * **Nome Personalizado**: Escolha o nome que preferir para o seu amigo equino!

---

### 2. Modo de Montaria (Exploração & Hipismo)
Clique no botão dourado **`MONTAR NO CAVALO`** para colocar o cavaleiro na sela e cavalgar livremente pelo rancho:
* **Física Realista de Andaduras**:
  * **Passo (Walk)**: 4 tempos rítmicos tranquilos com balanço suave da cabeça.
  * **Trote (Trot)**: 2 tempos elásticos com suspensão e postura de trote elevado do cavaleiro.
  * **Galope (Canter / Gallop)**: 3 tempos enérgicos com arfagem, cauda flutuando ao vento e poeira levantada pelos cascos.
  * **Disparada (Sprint)**: Velocidade máxima com fôlego dinâmico.
* 🚧 **Pista de Salto de Hipismo (Show Jumping)**:
  * 6 obstáculos oficiais numerados (cruz de madeira, tríplice colorida, muro rústico, fosso d'água).
  * Pressione **Espaço** na aproximação do obstáculo para saltar com perfeição e ganhar pontos! Se errar o tempo ou esbarrar, a vara cairá com som característico.
* 🍎 **Pomar & Trilha de Colecionáveis**:
  * Colete 10 maçãs douradas e cenouras silvestres espalhadas pela colina do moinho de vento e ponte do riacho.
* 🎥 **Múltiplas Câmeras**:
  * 3ª Pessoa (seguindo atrás do cavalo)
  * 1ª Pessoa (visão direta dos olhos do cavaleiro)
  * Cinematográfica Lateral

---

## ⌨️ Controles

| Tecla / Ação | Função |
| :--- | :--- |
| **W** ou **Seta Cima** | Acelerar marcha (Passo ➔ Trote ➔ Galope) |
| **S** ou **Seta Baixo** | Reduzir marcha / Frear / Recuar |
| **A / D** ou **Setas** | Virar à esquerda / direita (com inclinação natural) |
| **Barra de Espaço** | Saltar obstáculos |
| **Shift** | Disparada / Sprint |
| **E** | Montar / Desmontar do Cavalo |
| **C** | Alternar Câmera (3ª Pessoa, 1ª Pessoa, Lateral) |
| **H** | Relinchar (Whinny) |
| **M** | Silenciar / Ativar Áudio |
| **Mouse / Touch** | Interagir com ferramentas de cuidado e orbitar câmera |

---

## 🛠️ Tecnologias Utilizadas
* **Three.js (r128)** com renderizador WebGL com sombras dinâmicas suaves (`PCFSoftShadowMap`) e tone mapping cinematográfico.
* **Web Audio API**: Sintetizador procedural em tempo real com sons autênticos de cascos (terra, grama, ponte de madeira), relincho, mastigação crocante, escovação e ambiente natural.
* **Animações Procedurais**: Sistema de ossos e articulações para patas dianteiras, traseiras, cabeça, orelhas, pescoço e cauda física.
* **100% Offline**: Todas as bibliotecas estão incluídas na pasta local `vendor/`.
