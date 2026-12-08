@echo off
title Isa Glam Studio - Makeup Game
echo ==============================================
echo    Isa Glam Studio - Iniciando o Jogo...
echo ==============================================
start "" "http://localhost:8080"
powershell -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 8080
pause
