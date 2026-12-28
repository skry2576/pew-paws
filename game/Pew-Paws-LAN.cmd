@echo off
cd /d "%~dp0"
set "LAN=1"
node server.cjs
pause
