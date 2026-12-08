@echo off
title BlockParkour 3D - Parkour dos Mini Bloquinhos
color 0b

echo ==========================================================
echo       🧱 BLOCKPARKOUR 3D - PARKOUR DOS MINI BLOQUINHOS 🧱
echo ==========================================================
echo.
echo Iniciando servidor local e abrindo seu navegador...
echo Acesse a qualquer momento em: http://localhost:3000
echo Para fechar o jogo, feche esta janela.
echo.

start http://localhost:3000
node server.js
pause
