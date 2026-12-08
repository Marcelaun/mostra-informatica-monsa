@echo off
title Masmorra das Sombras 3D
echo ===================================================
echo     Iniciando Masmorra das Sombras 3D (Three.js)
echo ===================================================
echo.
echo Abrindo o jogo no seu navegador padrao...
start http://localhost:8000
echo Servidor local ativo na porta 8000.
echo Pressione CTRL+C para encerrar o servidor.
echo.
python -m http.server 8000
pause
