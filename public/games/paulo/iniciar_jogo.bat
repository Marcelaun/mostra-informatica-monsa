@echo off
title Minicraft 3D - Three.js
echo ========================================================
echo        INICIANDO O JOGO MINICRAFT 3D (THREE.JS)
echo ========================================================
echo.
echo Abrindo o jogo no seu navegador padrao em http://localhost:8080 ...
start "" "http://localhost:8080"
echo.
echo Pressione Ctrl+C para encerrar o servidor quando terminar.
echo.
if exist serve.py (
    python serve.py 8080
) else (
    python -m http.server 8080
)
pause
