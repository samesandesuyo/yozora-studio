@echo off
title Yozora Studio
cd /d "C:\Users\kurak\Downloads\yozora-studio"
set CF=C:\Users\kurak\AppData\Local\Microsoft\WinGet\Packages\Cloudflare.cloudflared_Microsoft.Winget.Source_8wekyb3d8bbwe\cloudflared.exe
start "Cloudflare Tunnel" "%CF%" tunnel --url http://localhost:5173 --no-autoupdate
timeout /t 3 /nobreak > nul
start "" "http://localhost:5173"
npm run dev
pause
