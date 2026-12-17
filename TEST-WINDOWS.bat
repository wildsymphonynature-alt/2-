@echo off
cd /d "%~dp0"
echo Project folder: %cd%
call npm test
call npm run check:i18n
pause
