# 🌻 Guia Completo — Fazendinha 3D (Three.js)

Um jogo 3D aconchegante de fazenda, mineração, construções e decoração de casa feito com **Three.js**, **HTML5**, **CSS3**, **JavaScript puro** e **Web Audio API** (sem necessidade de Node.js ou instalações extras).

---

## 🚀 Como Rodar o Jogo

1. Extraia todos os arquivos deste `.zip` para uma pasta no seu computador.
2. **No Windows (PowerShell):**
   Clique com o botão direito em `server.ps1` → **Executar com o PowerShell** (ou abra o terminal na pasta e rode):
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\server.ps1
   ```
   O servidor abrirá automaticamente **`http://localhost:8080/`** no seu navegador.
3. *(Alternativa)* Caso tenha Python ou VS Code Live Server, você também pode servir a pasta por qualquer servidor HTTP estático na porta de sua preferência.

> **Importante:** Por usar módulos/recursos locais, abra sempre via `http://localhost:8080/` (e não clicando direto em `file://...`). O progresso fica salvo automaticamente no navegador (`localStorage`).

---

## 🎮 Controles e Atalhos

| Ação | Tecla / Controle |
| :--- | :--- |
| **Andar** | `W`, `A`, `S`, `D` ou Setas (ou clique esquerdo no chão) |
| **Interagir / Usar ferramenta** | Clique esquerdo no alvo, `Espaço` ou `E` |
| **Zoom da câmera** | Roda do mouse (`Scroll`) |
| **Selecionar ferramenta** | Teclas `1` a `8` ou clique na barra inferior |
| **Trocar semente** | Tecla `Q` |
| **Loja / Mercado da Vila** | Tecla `B` ou botão `🛒 Loja` |
| **Construções, Casa & Móveis** | Tecla `C` ou botão `🔨 Construir` |
| **Pedidos da Vila** | Tecla `P` ou botão `📜 Pedidos` |
| **Celeiro / Inventário** | Tecla `I` ou botão `🎒 Celeiro` |
| **Gravar Gameplay em GIF** | Tecla `G` ou botão `🎬 GIF` |
| **Girar móvel ao posicionar** | Tecla `R` |
| **Guardar móvel colocado** | Botão direito do mouse (ou ferramenta Martelo `7`) dentro de casa |
| **Cancelar / Fechar menu** | `Esc` |

### 🧰 Ferramentas (1 a 8)
1. **Enxada** – Ara terra virgem (ou recolhe irrigador automático).
2. **Regador** – Rega canteiros arados.
3. **Sementes** – Planta a semente selecionada (alterne tipos com `Q`).
4. **Picareta** – Quebra rochas e veios de minério na Pedreira Norte.
5. **Machado** – Corta troncos de madeira pelas matas.
6. **Colheita** – Colhe plantas maduras (também funciona clicando direto na planta pronta).
7. **Construir (Martelo)** – Abre o menu de obras/móveis e recolhe móveis já colocados dentro de casa.
8. **Fertilizante** – Faz uma planta avançar +1 estágio na hora.

---

## 🌱 Plantação, Equipamentos e Economia

O terreno central conta com **24 canteiros** (6×4). Para cultivar:
1. Are a terra (**Enxada `1`**).
2. Regue (**Regador `2`** — em dias de **chuva** os canteiros ficam regados automaticamente!).
3. Plante (**Sementes `3`**) e aguarde os 4 estágios de crescimento.
4. Colha e venda no **Mercado da Vila (`B`)** ou entregue nos **Pedidos da Vila (`P`)** para ganhar moedas extras e XP!

### 🌾 Culturas Disponíveis

| Planta | Semente | Venda | XP | Estágio (s) | Nível |
| :--- | :---: | :---: | :---: | :---: | :---: |
| 🥕 **Cenoura** | 5 🪙 | 12 🪙 | 15 | 4s | 1 |
| 🌽 **Milho** | 12 🪙 | 28 🪙 | 25 | 6s | 1 |
| 🍓 **Morango** | 20 🪙 | 48 🪙 | 40 | 7s | 2 |
| 🎃 **Abóbora** | 35 🪙 | 90 🪙 | 70 | 9s | 3 |
| 🌻 **Girassol** | 50 🪙 | 130 🪙 | 110 | 11s | 4 |
| 🍉 **Melancia** | 80 🪙 | 220 🪙 | 180 | 13s | 5 |

### 🧰 Equipamentos Especiais (Loja → aba Equipamentos)
* 🧪 **Super Fertilizante** (25 🪙, Nível 2): Avança +1 estágio imediatamente.
* 🚿 **Irrigador Automático** (150 🪙, Nível 3): Rega automaticamente os 8 canteiros vizinhos todo dia! *(Para instalar, compre na loja e selecione ou use a enxada para recolher.)*

---

## ⛏️ Mundo Expandido, Mineração e Animais

A ilha flutuante possui raio de **42 metros** com trilhas de pedra, 23 árvores frutíferas, bosques ao redor, o lago com vitórias-régias, moinho de vento e **3 ilhotas flutuantes** no horizonte.

* **🐑 Ovelha Pipoca:** Fica perto da fazenda. Faça carinho (clique ou `E`/`Espaço` perto dela) uma vez por dia para ganhar moedas de lã!
* **⛏️ Pedreira Norte:** Siga pela trilha de pedras ao norte (atrás da cerca) para minerar:
  * 🪨 **Pedra** (4 🪙)
  * 🥉 **Cobre** (18 🪙)
  * 🥈 **Ferro** (35 🪙)
  * 🥇 **Ouro** (85 🪙)
  * 💎 **Diamante** (220 🪙)
* **🪓 Troncos de Carvalho:** Espalhados pelos bosques ao redor da ilha, rendem **🪵 Madeira** (5 🪙).
* *Todas as rochas e troncos reaparecem toda manhã ao amanhecer!*

---

## 🏡 Casa, Construções e Decoração (`C`)

### 🚪 Entrando na sua Casinha
Você pode entrar na casa a qualquer momento:
* **Clicando diretamente na casinha** na fazenda;
* Chegando perto dela e apertando **`E`** ou **`Espaço`**;
* Ou pelo menu **`🔨 Construir` (`C`)** → aba **`🏡 Sua Casa`** → **`🚪 Entrar em Casa`**.

Para sair, clique no tapete com **`🚪`** na saída frontal, aperte `E`/`Espaço` sobre ele ou clique no botão **`🚪 Sair de Casa`** no topo esquerdo.

### 🏠 Melhorias da Casa (também aumentam o espaço interno!)
1. **Nível 1 – Cabana Rústica** (Inicial)
2. **Nível 2 – Chalé com Varanda** (200 🪙, 30 🪵, 20 🪨 — Nível 2)
3. **Nível 3 – Mansão Rural Dourada** (450 🪙, 50 🪵, 40 🪨, 6 🥈, 2 🥇 — Nível 3)

### 🛖 Estruturas Rurais e Jardim
* 🛖 **Galinheiro da Fazenda** (90 🪙, 15 🪵, 8 🪨): Clique todo dia para recolher **3 🥚 Ovos Caipiras** (20 🪙 cada).
* 🐄 **Curral da Mimosa** (180 🪙, 25 🪵, 15 🪨, 3 🥈 — Nível 2): Clique todo dia para ordenhar **2 🥛 Baldes de Leite** (40 🪙 cada).
* 🌾 **Silo de Grãos** (140 🪙, 20 🪨, 4 🥉 — Nível 2): Dá +2 sementes de cenoura grátis toda manhã!
* 🎃 **Espantalho Protetor** (50 🪙, 10 🪵), 🏮 **Poste de Luz Rústico** (35 🪙, 6 🪵, 2 🥉) e 🪑 **Banco de Praça** (30 🪙, 12 🪵).

### 🛋️ Móveis & Craft (aba `🛋️ Móveis & Craft`)
Você pode **craftar** com recursos da mina/bosque ou **comprar** com moedas (dependendo do item) e posicionar livremente na grade interna da casa (aperte **`R`** para girar e **botão direito** para guardar):

* **Apenas Craftáveis:** 🪑 Cadeira de Madeira, 🪵 Mesa Rústica, 🛠️ Bancada de Artesão *(abre o menu de Craft)*, 🔥 Lareira de Pedra *(chama animada liga/desliga)*, 🏆 Troféu de Diamante.
* **Apenas Compráveis:** 🧶 Tapete Tecido, 🛋️ Sofá Confortável, 📻 Vitrola Retrô *(liga/desliga música)*, 🖼️ Cavalete de Pintura.
* **Craftar ou Comprar:**
  * 🛏️ **Cama Aconchegante:** Clique após as 18:00 para dormir e passar o dia.
  * 🍳 **Fogão Caipira:** Cozinha **1 🥚 Ovo + 1 🥛 Leite** e rende **+95 🪙 e +40 XP**!
  * 🧰 **Baú de Madeira:** Abre seu Celeiro / Inventário.
  * 📚 **Estante de Livros:** Mostra dicas úteis do jogo.
  * 💡 **Abajur de Chão:** Liga e desliga a iluminação interna.
  * 🪴 **Vaso com Planta:** Decoração natural (você já ganha 1 no depósito inicial!).

---

## 🎬 Gravador de Gameplay em GIF

* Clique no botão **`🎬 GIF`** no canto superior direito (ou aperte **`G`**) para iniciar a gravação da cena 3D (até **10 segundos** a **15 FPS**, 640px de largura).
* Clique novamente (ou aperte **`G`**) quando quiser parar — o arquivo **`fazendinha-3d-....gif`** será gerado localmente e baixado automaticamente!

---

## 📂 Estrutura dos Arquivos

* `index.html` — Estrutura HTML da página, HUD, modais e carregamento dos scripts.
* `style.css` — Estilização da interface, painéis e responsividade.
* `server.ps1` — Servidor HTTP local em PowerShell (porta `8080`, sem cache).
* `js/crops.js` — Configurações de plantações, equipamentos, minérios, missões, construções e móveis.
* `js/models.js` — Modelos 3D procedurais (ilha, casa em 3 níveis, interior, 15 móveis, plantações, animais e ferramentas).
* `js/particles.js` — Partículas de água, colheita, madeira/pedra, fumaça, vaga-lumes e chuva.
* `js/audio.js` — Efeitos sonoros e trilha musical gerados via Web Audio API.
* `js/gif-recorder.js` — Codificador GIF89a + quantizador Median-Cut em JavaScript puro.
* `js/game.js` — Loop principal, controles, economia, save/load, interior da casa e gravação.
