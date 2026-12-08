@echo off
title Festival de Pipa 3D - Batalha na Laje
echo ===================================================
echo     FESTIVAL DE PIPA 3D - INICIANDO JOGO NA LAJE
echo ===================================================
echo Abrindo servidor local e navegador...
echo Pressione Ctrl+C para encerrar quando terminar de jogar.
echo.

start http://localhost:8000
python -m http.server 8000
pause
