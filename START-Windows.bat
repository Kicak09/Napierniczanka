@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Napierniczanka
set "NODE=node"
where node >nul 2>nul && goto graj
set "NODE=%~dp0silnik\node.exe"
if exist "%NODE%" goto graj
echo.
echo   Pierwsze uruchomienie: pobieram silnik gry (okolo 85 MB). To potrwa chwile.
echo   Niczego nie instaluje w systemie, wszystko zostaje w tym folderze.
echo.
mkdir silnik 2>nul
curl -L --fail --progress-bar -o "silnik\node.tmp" https://nodejs.org/dist/v22.24.0/win-x64/node.exe
if errorlevel 1 (
  echo.
  echo   Nie udalo sie pobrac silnika. Sprawdz internet i uruchom plik ponownie.
  pause
  exit /b 1
)
move /y "silnik\node.tmp" "%NODE%" >nul
:graj
"%NODE%" server\server.js
pause
