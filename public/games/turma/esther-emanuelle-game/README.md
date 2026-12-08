# 🧱 BlockParkour 3D - Parkour dos Mini Bloquinhos

Um jogo de parkour 3D em estilo voxel/mini bloquinhos feito com **Three.js**, física precisa, controles responsivos, efeitos sonoros sintetizados e 5 fases desafiadoras!

![BlockParkour 3D](https://raw.githubusercontent.com/mrdoob/three.js/dev/files/icon.png)

---

## 🎮 Como Jogar

Você pode iniciar o jogo de duas formas simples:

### Opção 1: Clique Duplo no Windows
Basta dar um duplo clique no arquivo:
👉 **`start.bat`**  
Ele abrirá automaticamente o servidor local e o seu navegador em `http://localhost:3000`!

### Opção 2: Pelo Terminal / Prompt de Comando
```bash
node server.js
```
Em seguida, abra o link no seu navegador: **[http://localhost:3000](http://localhost:3000)**

---

## 🕹️ Controles

| Ação | Teclado & Mouse | Mobile / Touchscreen |
| :--- | :--- | :--- |
| **Mover** | `W`, `A`, `S`, `D` ou `Setas` | Joystick Virtual (Canto Inferior Esquerdo) |
| **Pular** | `ESPAÇO` (segure para pular mais alto) | Botão **PULAR** |
| **Correr (Sprint)** | `SHIFT` (esquerdo ou direito) | Botão **⚡ CORRER** |
| **Girar Câmera** | Mover Mouse ou Arrastar | Deslizar dedo no lado direito da tela |
| **Travar Câmera / Mira** | Clique com botão esquerdo | — |
| **Alternar Câmera (3ª/1ª Pessoa)** | Tecla `C` ou `V` | Botão 🎥 no topo |
| **Reiniciar do Checkpoint** | Tecla `R` | Botão no menu |
| **Pausar** | `ESC` | Botão ⏸️ no topo |

---

## 🧩 Tipos de Mini Blocos e Mecânicas

- 🟩 **Grama & Madeira (Normal)**: Plataformas sólidas e seguras para saltar.
- 🟨 **Mola / Trampolim (BOUNCE)**: Impulsiona o mini bloquinho para cima com um super salto elástico!
- 🟦 **Nitro Booster (BOOST)**: Lança o jogador em alta velocidade para frente.
- 🟫 **Blocos Quebradiços (CRUMBLE)**: Tremem e desmoronam 0.8s após você pisar neles! Reaparecem após 3 segundos.
- 🧊 **Gelo (ICE)**: Baixo atrito para saltos com velocidade e deslize.
- 🟪 **Plataformas Móveis**: Elevadores verticais e vaivém horizontal com física sincronizada.
- 🟥 **Lava Incandescente (LAVA)**: Obstáculo fatal! Tocar na lava reinicia imediatamente no último checkpoint.
- 🚩 **Checkpoints**: Ativam com sinal verde esmeralda e salvam seu progresso na fase.
- ⭐ **Estrelas Douradas**: Colecionáveis flutuantes para conquistar 3 estrelas (★★★).
- 🏆 **Troféu Final (GOAL)**: Portal da vitória com chuva de confetes, fanfarra e estatísticas de tempo.

---

## 🗺️ As 5 Fases do Jogo

1. **Fase 1: Primeiros Passos nas Nuvens** — Aprenda a pular entre as ilhas e use a primeira mola de salto.
2. **Fase 2: Plataformas Móveis e Molas** — Desafios de tempo em plataformas voadoras e elevadores verticais.
3. **Fase 3: O Caminho Instável & Nitro** — Pise rápido nos blocos que desmoronam e use os nitro boosters.
4. **Fase 4: A Fortaleza do Magma** — Desafio de alta tensão sobre piscinas de lava ardente.
5. **Fase 5: A Grande Torre do Céu** — A escalada máxima dos mestres do parkour com espirais, elevadores orbitais e o troféu supremo no topo!

---

## 🛠️ Tecnologias Utilizadas

- **Three.js (r160)**: Renderização 3D WebGL, luzes e sombras em tempo real (PCFSoftShadowMap), materiais e texturas procedurais.
- **Web Audio API**: Efeitos sonoros retro (pulo, mola, queda, moedas, fanfarra) sintetizados em código sem depender de downloads externos.
- **Física Customizada AABB**: Colisão precisa por eixos, suporte a Coyote Time e Jump Buffering para uma jogabilidade fluida.
- **LocalStorage**: Salva automaticamente os recordes de melhor tempo e estrelas conquistadas.

