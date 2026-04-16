@echo off
chcp 65001 > nul
title よぞらスタジオ

echo.
echo  🌙 よぞらスタジオ を起動しています...
echo.

cd /d "%~dp0"
start "" "http://localhost:5173"
npm run dev

pause
