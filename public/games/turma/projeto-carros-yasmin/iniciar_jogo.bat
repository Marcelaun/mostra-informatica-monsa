@echo off
title Jogo de Carros Rebaixados Brasil 3D
echo ===================================================
echo     INICIANDO JOGO DE CARROS REBAIXADOS THREE.JS
echo ===================================================
echo.
echo Iniciando servidor local na porta 8085...
start "" http://localhost:8085
python -m http.server 8085
pause
