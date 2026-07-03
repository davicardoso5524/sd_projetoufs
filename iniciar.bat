@echo off
title Leilao - Launcher

echo ============================================
echo   LEILAO MULTIPLAYER - Iniciando...
echo ============================================
echo.

:: Inicia o servidor em um novo terminal
echo [1/2] Iniciando servidor (backend)...
start "Servidor - Leilao TCP" cmd /k "cd /d %~dp0backend && dotnet run"

:: Aguarda o servidor subir
echo      Aguardando servidor iniciar...
timeout /t 3 /nobreak >nul

:: Inicia o cliente em um novo terminal
echo [2/2] Iniciando cliente (frontend)...
start "Cliente - Leilao" cmd /k "cd /d %~dp0frontend\auction-client && npm run dev"

echo.
echo ============================================
echo   Pronto! Dois terminais abertos:
echo   - Servidor (porta 5000)
echo   - Cliente (Electron + Vite)
echo ============================================
echo.
echo Pressione qualquer tecla para fechar este launcher...
pause >nul
