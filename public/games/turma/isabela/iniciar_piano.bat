@echo off
title Piano Master - Jogo de Piano Virtual
echo ===================================================
echo             PIANO MASTER - JOGO DE PIANO
echo ===================================================
echo Iniciando servidor local e abrindo seu navegador...
start http://localhost:3000
python -m http.server 3000
pause
