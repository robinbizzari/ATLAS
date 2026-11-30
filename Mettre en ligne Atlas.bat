@echo off
chcp 65001 >nul
title Mise en ligne d'Atlas
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js n'est pas installe. Installe-le depuis https://nodejs.org puis relance ce fichier.
  start "" "https://nodejs.org"
  pause
  exit /b 1
)
node "outils\mettre-en-ligne.mjs"
echo.
pause
