# 🚀 Guia Completo: Instalação do Sketchfab MCP no Antigravity IDE

Este pacote contém tudo o que você precisa para instalar, configurar e utilizar o **Sketchfab MCP Server** em qualquer computador com o **Antigravity IDE** (ou Cursor / Claude Desktop).

Com este MCP, o agente de inteligência artificial do Antigravity ganha ferramentas nativas para **pesquisar**, **inspecionar** e **baixar modelos 3D gratuitos** (em formato `.glb` ou `.gltf`) diretamente para seus projetos.

---

## 📋 Pré-requisitos

1. **Node.js 18 ou superior**:
   - Pode ser instalado via [nodejs.org](https://nodejs.org/) ou pelo comando Windows:
     ```powershell
     winget install --id OpenJS.NodeJS.LTS -e --accept-package-agreements --accept-source-agreements
     ```
2. **Conta Gratuita no Sketchfab e Token de API**:
   - Acesse [sketchfab.com](https://sketchfab.com/) e faça login.
   - Vá em **Configurações de Senha e API**: [sketchfab.com/settings/password](https://sketchfab.com/settings/password)
   - Na seção **API Token**, copie o seu token alfanumérico.

---

## ⚡ Método 1: Instalação Automática em 1 Clique (Recomendado)

1. Extraia este arquivo ZIP em qualquer pasta.
2. Dê um duplo clique no arquivo:
   ```text
   instalar_sketchfab_mcp.bat
   ```
3. O instalador irá:
   - Verificar e configurar o Node.js automaticamente.
   - Copiar o servidor MCP para `C:\Users\<SeuUsuario>\Documents\sketchfab-mcp-server`.
   - Instalar as dependências e compilar o código TypeScript (`build/index.js`).
   - Solicitar que você cole o seu Token do Sketchfab.
   - Configurar automaticamente o arquivo `~/.gemini/config/mcp_config.json`.
4. Ao final, abra o Antigravity IDE e pressione `Ctrl+Shift+P` > **Developer: Reload Window**.

---

## 🛠️ Método 2: Instalação Manual Passo a Passo

Caso prefira fazer a instalação manualmente ou precise ajustar caminhos específicos, siga estes passos:

### Passo 1: Copiar a pasta do servidor
Copie a pasta `server/` deste pacote para:
```text
C:\Users\<SeuUsuario>\Documents\sketchfab-mcp-server
```

### Passo 2: Instalar dependências e compilar
Abra o terminal (PowerShell) nessa pasta e execute:
```powershell
cd "$env:USERPROFILE\Documents\sketchfab-mcp-server"
$env:PATH = "C:\Program Files\nodejs;$env:PATH"
npm.cmd install
npm.cmd run build
```
> **Nota**: O comando de build (`npm run build`) irá gerar o arquivo executável em `build/index.js`.

### Passo 3: Configurar o MCP no Antigravity IDE

O Antigravity IDE suporta configuração **Global** (válida para todos os projetos) ou **Por Workspace** (plugin local do projeto).

#### Opção A: Configuração Global (Recomendada)
Abra ou crie o arquivo no caminho do seu usuário:
```text
C:\Users\<SeuUsuario>\.gemini\config\mcp_config.json
```
Insira o seguinte conteúdo (substituindo `<SeuUsuario>` e o seu token):
```json
{
  "mcpServers": {
    "sketchfab": {
      "command": "C:\\Program Files\\nodejs\\node.exe",
      "args": [
        "C:\\Users\\<SeuUsuario>\\Documents\\sketchfab-mcp-server\\build\\index.js"
      ],
      "env": {
        "SKETCHFAB_API_KEY": "SEU_TOKEN_DO_SKETCHFAB_AQUI"
      }
    }
  }
}
```

#### Opção B: Configuração por Projeto / Workspace
Dentro da raiz do seu projeto no Antigravity, crie a estrutura de pastas:
```text
seu_projeto/
└── .agents/
    └── plugins/
        └── sketchfab/
            ├── plugin.json
            └── mcp_config.json
```

Conteúdo de `plugin.json`:
```json
{
  "name": "sketchfab"
}
```

Conteúdo de `mcp_config.json`:
```json
{
  "mcpServers": {
    "sketchfab": {
      "command": "C:\\Program Files\\nodejs\\node.exe",
      "args": [
        "C:\\Users\\<SeuUsuario>\\Documents\\sketchfab-mcp-server\\build\\index.js"
      ],
      "env": {
        "SKETCHFAB_API_KEY": "SEU_TOKEN_DO_SKETCHFAB_AQUI"
      }
    }
  }
}
```

### Passo 4: Reiniciar o Antigravity IDE
1. No Antigravity IDE, pressione `Ctrl+Shift+P`.
2. Digite: `Developer: Reload Window` e aperte Enter.
3. O servidor MCP do Sketchfab inicializará em segundo plano (`MCP Server running on stdio`).

---

## 🎮 Como Usar as Ferramentas no Chat

Após a instalação, você pode interagir diretamente com o assistente do Antigravity usando comandos em linguagem natural:

### 1. Pesquisar apenas modelos gratuitos
> *"Pesquise picaretas ou espadas gratuitas no Sketchfab para o nosso projeto."*

O agente usará internamente o comando:
```json
sketchfab-search {
  "query": "minecraft pickaxe",
  "downloadable": true,
  "limit": 10
}
```
> **Importante**: O parâmetro `downloadable: true` garante que **apenas modelos 3D 100% gratuitos** (sob licença Creative Commons) sejam retornados, filtrando modelos pagos ou bloqueados.

### 2. Ver detalhes de um modelo
> *"Veja os detalhes e licença do modelo com ID b1bc7d6a3db246d5b47449ae2b2706fd"*

O agente usará:
```json
sketchfab-model-details {
  "modelId": "b1bc7d6a3db246d5b47449ae2b2706fd"
}
```

### 3. Baixar um modelo 3D
> *"Baixe o modelo 3D em formato GLB para a pasta assets/models/"*

O agente usará:
```json
sketchfab-download {
  "modelId": "b1bc7d6a3db246d5b47449ae2b2706fd",
  "format": "glb",
  "outputPath": "assets/models/diamond_pickaxe.glb"
}
```

---

## 🔧 Solução de Problemas Comuns

1. **`node` não é reconhecido como comando interno**:
   - Adicione `C:\Program Files\nodejs` nas Variáveis de Ambiente do Sistema (PATH).
   - No PowerShell temporário: `$env:PATH = "C:\Program Files\nodejs;" + $env:PATH`.

2. **Erro de ExecutionPolicy no PowerShell (`npm.ps1 não pode ser carregado`)**:
   - Utilize sempre `npm.cmd` em vez de `npm` no terminal Windows, ou execute:
     ```powershell
     Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
     ```

3. **`No Sketchfab API key provided`**:
   - Verifique se a variável `SKETCHFAB_API_KEY` está preenchida corretamente no arquivo `mcp_config.json`.
   - Verifique se não há espaços em branco antes ou depois do token.

4. **Carregando modelos no Three.js**:
   - Para abrir os arquivos `.glb` no navegador, adicione o `GLTFLoader` ao seu HTML:
     ```html
     <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js"></script>
     ```
   - E configure o seu servidor local para servir o tipo MIME `model/gltf-binary` para extensões `.glb`.

---
*Criado com carinho para o ecossistema Antigravity IDE.*
