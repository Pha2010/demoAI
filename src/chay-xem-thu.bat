@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Dang mo trang xem thu tai http://localhost:5077
echo (Dong cua so nay de tat)
start "" http://localhost:5077
node serve.js
pause
