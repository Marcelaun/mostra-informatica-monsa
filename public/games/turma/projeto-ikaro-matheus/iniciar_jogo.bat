@echo off
title Moto Entrega 3D - Three.js
echo ===================================================
echo     MOTO ENTREGA 3D - SIMULADOR URBANO THREE.JS
echo ===================================================
echo.
echo Iniciando servidor local na porta 8080...
start "" http://localhost:8080
python -m http.server 8080
pause
