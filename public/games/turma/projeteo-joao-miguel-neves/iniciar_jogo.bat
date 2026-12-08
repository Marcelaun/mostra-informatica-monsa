@echo off
title Moto Xtreme 3D - Joao Miguel Neves
echo ========================================================
echo    MOTO XTREME 3D - PROJETO JOAO MIGUEL NEVES
echo ========================================================
echo Iniciando o servidor local e abrindo o jogo no navegador...
start "" "http://localhost:8000/"
python -m http.server 8000
pause
