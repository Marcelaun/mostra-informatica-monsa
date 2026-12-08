@echo off
chcp 65001 >nul
title Instalador Sketchfab MCP - Antigravity IDE
echo.
echo ========================================================
echo   Iniciando Instalador do Sketchfab MCP para Antigravity
echo ========================================================
echo.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0instalar_sketchfab_mcp.ps1"
if %errorlevel% neq 0 (
    echo.
    echo Ocorreu um erro durante a execução do instalador.
    pause
)
