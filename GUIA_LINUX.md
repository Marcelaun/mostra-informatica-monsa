# Guia Completo — Mostra de Informática (Monsa) no Linux

Este guia explica como o projeto foi estruturado, o que cada pasta faz e como rodá-lo no **Antigravity (ou terminal)** em um sistema **Linux**.

---

## 1. Visão Geral da Arquitetura

O projeto é uma aplicação web estática construída com **Vite + React + Tailwind CSS v4**, acompanhada de um script de catalogação em **Python** (`scripts/build_catalog.py`).

Ele funciona **100% no navegador** (sem necessidade de banco de dados ou backend):
- Os **5 jogos em Three.js** ficam prontos em `public/games/` e rodam dentro de um `<iframe>` em tela cheia no player do site.
- As **314 atividades de Informática** (`.xlsx`, `.docx`, `.pptx`, `.pptm`) ficam em `public/downloads/` para download direto.
- As **prévias interativas** (tabelas de Excel, textos/tabelas/imagens de Word e slides de PowerPoint) já foram pré-processadas em arquivos `.json` dentro de `public/previews/` e são carregadas sob demanda ao clicar em **Visualizar**.
- O índice geral (jogos, alunos e atividades) fica em `src/data/catalog.json`.

---

## 2. Estrutura de Pastas do Projeto

```text
projeto_games_apresentacao_monsa/
├── index.html                        # HTML raiz (carrega fontes Plus Jakarta Sans e JetBrains Mono)
├── package.json                      # Dependências Node (React 18, Vite 6, Tailwind v4, Lucide)
├── package-lock.json                 # Lockfile das dependências
├── vite.config.js                    # Configuração do Vite + plugin React + Tailwind
├── GUIA_LINUX.md                     # Este guia
├── scripts/
│   └── build_catalog.py              # Script Python que lê arquivos dos alunos e gera catalog.json + prévias
├── src/
│   ├── main.jsx                      # Ponto de entrada React
│   ├── index.css                     # Tokens de cor (:root), tipografia e estilos globais
│   ├── App.jsx                       # Vitrine principal (Hero, Portfólio por Aluno, Games 3D, Atividades)
│   ├── data/
│   │   └── catalog.json              # Catálogo estruturado com os 4 jogos e 70 atividades
│   └── components/
│       ├── GamePlayerModal.jsx       # Player em tela cheia para os jogos Three.js (com controles e reiniciar)
│       └── OfficePreviewModal.jsx    # Visualizador interativo de Excel, Word e PowerPoint
└── public/
    ├── games/                        # Jogos Three.js prontos para rodar no navegador
    │   ├── daiany/                   # Fazendinha 3D (Daiany)
    │   ├── enzo-luiz/                # Ascensão Mística: O Despertar Humano (Enzo & Luiz)
    │   ├── lucas/                    # Masmorra das Sombras 3D (Lucas Emanuel)
    │   └── paulo/                    # Minicraft 3D — Edição Marvel & MCU (Paulo Daniel)
    ├── downloads/                    # Arquivos originais (.xlsx, .docx, .pptx, .pptm) para download
    └── previews/                     # JSONs de prévia + imagens extraídas de documentos Word (.docx)
        └── images/
```

---

## 3. Como Rodar no Linux (Passo a Passo)

### Pré-requisitos
- **Node.js 18+** (recomendado Node 20 ou 22 LTS) e **npm**
  - Ubuntu / Debian:
    ```bash
    sudo apt update && sudo apt install -y nodejs npm unzip
    ```
  - Ou via `nvm` (recomendado):
    ```bash
    nvm install 22 && nvm use 22
    ```

### Passo 1: Extrair o pacote
```bash
mkdir -p ~/projetos/mostra-informatica-monsa
unzip mostra-informatica-monsa-linux.zip -d ~/projetos/mostra-informatica-monsa
cd ~/projetos/mostra-informatica-monsa
```

### Passo 2: Abrir no Antigravity do Linux
Abra a pasta `~/projetos/mostra-informatica-monsa` no Antigravity (`File > Open Folder...`) ou pelo terminal:
```bash
agy ~/projetos/mostra-informatica-monsa
```

### Passo 3: Instalar dependências e rodar
No terminal integrado do Antigravity (ou terminal do Linux):
```bash
npm install
npm run dev
```
O terminal mostrará o endereço local (normalmente `http://localhost:5173/`). Basta abrir no navegador!

### Passo 4: Gerar versão de produção (para publicar ou apresentar offline)
```bash
npm run build
npm run preview -- --port 4173
```
A pasta `dist/` gerada pelo `npm run build` contém o site estático completo, pronto para subir no **Vercel**, **Netlify**, **GitHub Pages** ou servir localmente.

---

## 4. Como Adicionar Novos Jogos ou Atividades no Futuro

### Adicionar uma nova atividade (Excel, Word, PowerPoint)
Se você colocar novos `.xlsx`, `.docx` ou `.pptx` na raiz (ou em uma subpasta listada no script) e quiser atualizar `src/data/catalog.json` e `public/previews/`:
1. Instale as bibliotecas Python (apenas uma vez):
   ```bash
   pip install openpyxl python-docx python-pptx
   ```
2. Execute o script de catalogação:
   ```bash
   python3 scripts/build_catalog.py
   ```
3. Rode `npm run build` novamente.

### Adicionar um novo jogo Three.js
1. Coloque a pasta do jogo (com `index.html`, JS e CSS) dentro de `public/games/<nome-do-aluno>/`.
2. Adicione a entrada correspondente na lista `GAMES` dentro de `scripts/build_catalog.py` (ou diretamente em `src/data/catalog.json`).
