$candidatePorts = @(8080, 8081, 8082, 8085, 3000, 5000, 8000, 8888, 9000)
$listener = $null
$port = 0

foreach ($p in $candidatePorts) {
    try {
        $testListener = New-Object System.Net.HttpListener
        $testListener.Prefixes.Add("http://localhost:$p/")
        $testListener.Start()
        $listener = $testListener
        $port = $p
        break
    } catch {
        if ($testListener -ne $null) {
            try { $testListener.Close() } catch { }
        }
    }
}

if ($listener -eq $null) {
    Write-Host "Erro: Nenhuma porta disponivel encontrada." -ForegroundColor Red
    Write-Host "Tente abrir diretamente o arquivo 'index.html' no seu navegador." -ForegroundColor Yellow
    exit 1
}

Write-Host "=========================================" -ForegroundColor Green
Write-Host "  Minecraft 3D Three.js - Servidor Local " -ForegroundColor Green
Write-Host "  Acesse em: http://localhost:$port/    " -ForegroundColor Cyan
Write-Host "  Pressione Ctrl+C para encerrar o jogo " -ForegroundColor Gray
Write-Host "=========================================" -ForegroundColor Green

# Abre o jogo automaticamente no navegador padrao
Start-Process "http://localhost:$port/index.html"

$baseDir = Split-Path -Parent $MyInvocation.MyCommand.Path
if ([string]::IsNullOrEmpty($baseDir)) { $baseDir = Get-Location }

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $rawUrl = $request.Url.LocalPath.TrimStart('/')
        if ([string]::IsNullOrEmpty($rawUrl)) { $rawUrl = "index.html" }
        $filePath = Join-Path $baseDir $rawUrl

        if (Test-Path $filePath -PathType Leaf) {
            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
            $mime = switch ($ext) {
                ".html" { "text/html; charset=utf-8" }
                ".css"  { "text/css; charset=utf-8" }
                ".js"   { "application/javascript; charset=utf-8" }
                ".png"  { "image/png" }
                ".ico"  { "image/x-icon" }
                ".json" { "application/json" }
                ".glb"  { "model/gltf-binary" }
                ".gltf" { "model/gltf+json" }
                ".bin"  { "application/octet-stream" }
                default { "application/octet-stream" }
            }
            $response.ContentType = $mime
            $response.Headers.Add("Cache-Control", "no-cache, no-store, must-revalidate")
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $response.StatusCode = 404
            $msg = [System.Text.Encoding]::UTF8.GetBytes("404 Nao Encontrado")
            $response.OutputStream.Write($msg, 0, $msg.Length)
        }
        $response.Close()
    }
} catch {
    # Ignora encerramento do listener
} finally {
    if ($listener -ne $null) {
        try {
            if ($listener.IsListening) { $listener.Stop() }
            $listener.Close()
        } catch { }
    }
}
