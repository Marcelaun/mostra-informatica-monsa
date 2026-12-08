# ==============================================================================
# Script de Instalação e Configuração Automática do Sketchfab MCP
# Compatível com Antigravity IDE, Cursor e Claude Desktop no Windows
# ==============================================================================

[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$Host.UI.RawUI.WindowTitle = "Instalador do Sketchfab MCP para Antigravity IDE"

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "    Instalador Oficial - Sketchfab MCP para Antigravity   " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Verificar Node.js
Write-Host "[1/5] Verificando instalação do Node.js..." -ForegroundColor Yellow
$nodePath = "C:\Program Files\nodejs\node.exe"
$npmPath = "C:\Program Files\nodejs\npm.cmd"

if (-not (Test-Path $nodePath)) {
    $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
    if ($nodeCmd) {
        $nodePath = $nodeCmd.Source
        $npmCmd = Get-Command npm.cmd -ErrorAction SilentlyContinue
        if ($npmCmd) { $npmPath = $npmCmd.Source }
    }
}

if (-not (Test-Path $nodePath)) {
    Write-Host "Node.js não foi encontrado no sistema!" -ForegroundColor Red
    Write-Host "Tentando instalar o Node.js LTS automaticamente via winget..." -ForegroundColor Yellow
    try {
        winget install --id OpenJS.NodeJS.LTS -e --accept-package-agreements --accept-source-agreements
        $nodePath = "C:\Program Files\nodejs\node.exe"
        $npmPath = "C:\Program Files\nodejs\npm.cmd"
    } catch {
        Write-Host "Falha ao instalar via winget. Por favor, instale o Node.js 18+ manualmente em https://nodejs.org/" -ForegroundColor Red
        Read-Host "Pressione Enter para sair..."
        exit 1
    }
}

$env:PATH = "C:\Program Files\nodejs;$env:PATH"
$nodeVer = & $nodePath -v
Write-Host "-> Node.js encontrado: $nodeVer" -ForegroundColor Green

# 2. Configurar diretório de destino
$destDir = Join-Path $env:USERPROFILE "Documents\sketchfab-mcp-server"
Write-Host ""
Write-Host "[2/5] Preparando pasta do servidor em: $destDir" -ForegroundColor Yellow

if (-not (Test-Path $destDir)) {
    New-Item -ItemType Directory -Path $destDir -Force | Out-Null
}

# Copiar arquivos do servidor
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$sourceDir = Join-Path $scriptDir "server"

if (Test-Path $sourceDir) {
    Copy-Item -Path "$sourceDir\*" -Destination $destDir -Recurse -Force
} else {
    Write-Host "Baixando versão mais recente do sketchfab-mcp-server do GitHub..." -ForegroundColor Yellow
    $zipPath = Join-Path $env:TEMP "sketchfab-mcp.zip"
    Invoke-WebRequest -Uri "https://github.com/gregkop/sketchfab-mcp-server/archive/refs/heads/main.zip" -OutFile $zipPath -UseBasicParsing
    Expand-Archive -Path $zipPath -DestinationPath (Join-Path $env:TEMP "sketchfab_extract") -Force
    Copy-Item -Path (Join-Path $env:TEMP "sketchfab_extract\sketchfab-mcp-server-main\*") -Destination $destDir -Recurse -Force
    Remove-Item $zipPath -Force -ErrorAction SilentlyContinue
    Remove-Item (Join-Path $env:TEMP "sketchfab_extract") -Recurse -Force -ErrorAction SilentlyContinue
}

# 3. Instalar dependências e compilar
Write-Host ""
Write-Host "[3/5] Instalando dependências e compilando o projeto..." -ForegroundColor Yellow
Push-Location $destDir
try {
    & $npmPath install
    & $npmPath run build
    Write-Host "-> Build concluído com sucesso! (build/index.js gerado)" -ForegroundColor Green
} catch {
    Write-Host "Erro durante a compilação: $_" -ForegroundColor Red
} finally {
    Pop-Location
}

# 4. Solicitar API Token do Sketchfab
Write-Host ""
Write-Host "[4/5] Configuração do Token de Autenticação do Sketchfab" -ForegroundColor Yellow
Write-Host "Obtenha seu token gratuito em: https://sketchfab.com/settings/password" -ForegroundColor Gray
Write-Host ""
$tokenInput = Read-Host "Cole seu Sketchfab API Token (ou pressione ENTER para configurar depois)"

if ([string]::IsNullOrWhiteSpace($tokenInput)) {
    $tokenInput = "SEU_TOKEN_AQUI"
}

# 5. Criar arquivo de configuração Global do Antigravity (~/.gemini/config/mcp_config.json)
Write-Host ""
Write-Host "[5/5] Escrevendo configurações do MCP no Antigravity IDE..." -ForegroundColor Yellow

$globalConfigDir = Join-Path $env:USERPROFILE ".gemini\config"
if (-not (Test-Path $globalConfigDir)) {
    New-Item -ItemType Directory -Path $globalConfigDir -Force | Out-Null
}

$buildJsPath = Join-Path $destDir "build\index.js"

$mcpConfig = @{
    mcpServers = @{
        sketchfab = @{
            command = $nodePath
            args = @($buildJsPath)
            env = @{
                SKETCHFAB_API_KEY = $tokenInput.Trim()
            }
        }
    }
}

$jsonOutput = $mcpConfig | ConvertTo-Json -Depth 5
$globalConfigFile = Join-Path $globalConfigDir "mcp_config.json"
[System.IO.File]::WriteAllText($globalConfigFile, $jsonOutput, [System.Text.Encoding]::UTF8)

Write-Host "-> Configuração Global salva em: $globalConfigFile" -ForegroundColor Green

# Se executado dentro de uma pasta de projeto, cria também o plugin de workspace
$currentDir = Get-Location
$workspacePluginsDir = Join-Path $currentDir ".agents\plugins\sketchfab"

$createWorkspacePlugin = Read-Host "Deseja também registrar como plugin no projeto atual ($currentDir)? (S/N)"
if ($createWorkspacePlugin -match "^[sSyY]") {
    New-Item -ItemType Directory -Path $workspacePluginsDir -Force | Out-Null
    
    $pluginManifest = @{ name = "sketchfab" } | ConvertTo-Json
    Set-Content -Path (Join-Path $workspacePluginsDir "plugin.json") -Value $pluginManifest -Encoding UTF8
    Set-Content -Path (Join-Path $workspacePluginsDir "mcp_config.json") -Value $jsonOutput -Encoding UTF8

    Write-Host "-> Plugin de Workspace registrado em: $workspacePluginsDir" -ForegroundColor Green
}

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "  Instalação do Sketchfab MCP Concluída com Sucesso!     " -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Próximos passos:" -ForegroundColor Cyan
Write-Host "1. Abra o Antigravity IDE." -ForegroundColor White
Write-Host "2. Pressione Ctrl+Shift+P > 'Developer: Reload Window'." -ForegroundColor White
Write-Host "3. Peça no chat: 'Pesquise modelos gratuitos de [nome] no Sketchfab'." -ForegroundColor White
Write-Host ""
Read-Host "Pressione Enter para encerrar..."
