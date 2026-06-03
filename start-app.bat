@echo off
cd /d e:\rankpredictor
start "" cmd /k "npm run dev"
timeout /t 3 >nul
start "" http://localhost:3000