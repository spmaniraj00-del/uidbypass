@echo off
TITLE UID BYPASS - Dev Server
set "PATH=%PATH%;C:\Program Files\nodejs"
echo 🚀 Starting UID BYPASS Development Server...
cd /d "%~dp0"
npm run dev -- --webpack
pause
