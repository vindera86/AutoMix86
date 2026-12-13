@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
title NV86 AuToMix — локальный сайт

where node >nul 2>nul
if errorlevel 1 (
  echo [Ошибка] Node.js не найден.
  echo Установите Node.js LTS с https://nodejs.org/ и запустите файл снова.
  pause
  exit /b 1
)

where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo [Ошибка] npm.cmd не найден. Переустановите Node.js.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Первый запуск: устанавливаю зависимости, это может занять минуту...
  call npm.cmd install --no-audit --no-fund
  if errorlevel 1 (
    echo [Ошибка] Не удалось установить зависимости. Проверьте интернет и повторите.
    pause
    exit /b 1
  )
)

echo.
echo Запускаю локальный сервер NV86 AuToMix...
echo Адрес: http://localhost:5173/
echo Браузер откроется автоматически. Остановить сервер: Ctrl+C или закрыть это окно.
echo.

if /i "%~1"=="--no-open" (
  call npm.cmd run dev
) else (
  call npm.cmd run dev -- --open
)

echo.
echo Сервер остановлен.
pause
