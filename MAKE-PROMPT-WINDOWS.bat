@echo off
chcp 65001 >nul
rem Double-click this file from inside the project folder. It builds Functivo-Master-Prompt.md from the real files.
cd /d "%~dp0"
echo Project folder: %cd%
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js is not installed. Install it from nodejs.org first.
  pause
  exit /b 1
)
if not exist package.json (
  echo package.json not found here. Make sure this file is inside the extracted project folder.
  pause
  exit /b 1
)
if not exist make-prompt.js (
  echo make-prompt.js not found here. Copy it next to this file.
  pause
  exit /b 1
)
echo.
set "ZIPNAME="
set /p ZIPNAME=Name of your last ZIP (example functivo-phase28.zip) or press Enter to auto-detect: 
if "%ZIPNAME%"=="" set "ZIPNAME=auto"
set "COUNT="
set /p COUNT=How many NEW calculators do you want? (press Enter for 2): 
if "%COUNT%"=="" set "COUNT=2"
echo.
node make-prompt.js "%ZIPNAME%" %COUNT%
echo.
if exist Functivo-Master-Prompt.md (echo Done. The file Functivo-Master-Prompt.md is now in this folder.) else (echo Something went wrong. Copy the text above and send it to Claude.)
pause
