@echo off
title Leilao - Cliente

echo ============================================
echo   LEILAO MULTIPLAYER - Iniciando Cliente...
echo ============================================
echo.

cd /d %~dp0frontend\auction-client
npm run dev
