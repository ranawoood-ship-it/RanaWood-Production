@echo off
title RanaWood PRODUCTION - Full-Stack Web Server
set "PATH=%~dp0..\.toolchain\nodejs;%PATH%"
cd /d "%~dp0"
if not exist ".next" (
  echo Building production bundle...
  call npm.cmd run build
)
echo Starting RanaWood PRODUCTION on http://localhost:3000 ...
start "" "http://localhost:3000"
call npm.cmd run start
pause
