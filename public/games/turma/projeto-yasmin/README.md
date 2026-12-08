# 🏇 Galope Selvagem - Jogo 3D de Cavalo em Three.js

Um jogo 3D de corrida com obstáculos e saltos de hipismo desenvolvido em **Three.js** com renderização em tempo real, iluminação dinâmica, sombras suaves, personalização de pelagens e sintetizador de áudio procedural via **Web Audio API**.

---

## 🎮 Como Jogar

1. Dê um duplo clique no arquivo [`iniciar_jogo.bat`](file:///c:/Users/Usuario/Documents/projeto_yasmin/iniciar_jogo.bat) ou abra o terminal e digite:
   ```bash
   python -m http.server 8080
   ```
2. Acesse no seu navegador: **`http://localhost:8080`**
3. Escolha a pelagem do seu cavalo na tela de início, clique em **INICIAR CORRIDA** e divirta-se!

---

## 🎨 Pelagens e Raças de Cavalos Disponíveis

Você pode escolher e alternar entre **7 pelagens diferentes** diretamente no menu inicial ou após o término de uma prova com prévia 3D em tempo real:

1. **Castanho Alazão**: Pelagem avermelhada musculosa, crina escura e porte clássico.
2. **Negro Ébano**: Imponente e misterioso com pelagem preta ônix reluzente e sela grafite.
3. **Tordilho Nevado**: Puro e nobre com pelagem branca perolada, crina prateada e sela azul marinho.
4. **Palomino Dourado**: Dourado cintilante como mel com crina alva como linho.
5. **Pampa Malhado**: Pelagem manchada com meias brancas distintas nas patas.
6. **Pégaso Celestial**: Criatura mística com tons azul celeste, crina violeta neon e poeira mágica brilhante.
7. **Rubi Escarlate**: Pelagem carmesim de fogo com estrela dourada na testa.

> 💡 **Showroom 3D Interativo**: Na tela de início, você pode clicar e arrastar com o mouse (ou deslizar o dedo na tela) para inspecionar o seu cavalo em **360 graus**! A sua escolha fica salva automaticamente no navegador.

---

## ⌨️ Controles

| Ação | Teclado | Touch / Mobile |
| :--- | :--- | :--- |
| **Mover Lateralmente** | `A` / `D` ou `◀` `▶` | Botões `◀` `▶` na tela |
| **Saltar Obstáculos** | `Barra de Espaço` ou `▲` | Botão `PULAR ⬆` |
| **Acelerar / Galope Máximo** | `W` ou `Shift` | Automático / Progressivo |
| **Girar Cavalo no Menu** | Arrastar com o mouse | Deslizar na tela |

---

## ✨ Recursos Implementados

- **Modelo 3D Procedural Articulado**:
  - Cavalo em estilo geométrico minimalista e low-poly de alta elegância.
  - Tronco, pescoço móvel, cabeça com estrela na testa, crina, orelhas, sela em couro e rabo com física de movimento.
  - 4 pernas com articulações duplas (coxa e canela) animadas em um ciclo de galope quadrúpede de 4 tempos.
  - Postura realista de salto ao voar sobre as cercas.
- **Mecânicas de Hipismo**:
  - Obstáculos de salto (cercas listradas clássicas de hipismo com canteiros de flores).
  - Cálculo de altura e folga de salto: se pular no tempo certo, supera a cerca; se estiver muito baixo, há colisão.
  - Bônus por salto perfeito sobre as cercas.
  - Colecionáveis: maçãs vermelhas e maçãs douradas flutuantes (algumas no chão, outras no ar exigindo salto!).
- **Efeitos Visuais e Físicos**:
  - Sistema de partículas para poeira levantada pelos cascos (com partículas mágicas no modo Celestial) e brilho cintilante ao coletar maçãs.
  - Câmera dinâmica em 3ª pessoa com suavização *Lerp* e inclinação nas curvas.
  - Iluminação natural com sol direcional e sombras projetadas (*soft shadow mapping*).
  - Terreno infinito com geração contínua de árvores e margens.
- **Áudio Sintetizado Procedural (Web Audio API)**:
  - Cascos batendo no chão (`clip-clop`) em ritmo com o galope e a velocidade.
  - Som de salto com rampa de frequência (*whoosh*).
  - Som harmônico de sino ao coletar maçãs.
  - Efeito de impacto ao bater em obstáculos.
  - Botão de ativar/desativar áudio.
- **Recordes e Pontuação**:
  - Distância percorrida em metros e pontuação calculada.
  - Melhor pontuação (High Score) e cavalo selecionado salvos automaticamente no `localStorage`.
