@echo off
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js isn't installed yet. Grab the LTS version from https://nodejs.org then run this again.
  start https://nodejs.org
  pause
  exit /b
)
if not exist node_modules (
  echo First run - installing Binkx Browse (takes a minute or two)...
  call npm install
)
call npm start
