@echo off
chcp 65001 >nul
title Mise en ligne d'Atlas
cd /d "%~dp0"
rem Premier lancement depuis le Bureau : on deballe les fichiers du site.
if not exist "src\worker.js" if exist "atlas-fichiers.zip" tar -xf "atlas-fichiers.zip" && del "atlas-fichiers.zip"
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
