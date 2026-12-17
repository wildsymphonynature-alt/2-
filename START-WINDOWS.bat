@echo off
setlocal EnableExtensions
chcp 65001 >nul
cd /d "%~dp0"
title Functivo - Local Website

echo ========================================
echo        FUNCTIVO - START WEBSITE
echo ========================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo ERROR: Node.js is not installed or is not available in PATH.
  echo Install Node.js 22.16.0 through 26.x from https://nodejs.org/ and reopen this file.
  goto failed
)

where npm >nul 2>&1
if errorlevel 1 (
  echo ERROR: npm is not installed or is not available in PATH.
  echo Reinstall Node.js and make sure npm is selected during setup.
  goto failed
)

if not exist package.json (
  echo ERROR: package.json was not found.
  echo Extract the complete ZIP and run this file from the folder containing package.json.
  goto failed
)

if not exist package-lock.json (
  echo ERROR: package-lock.json was not found. The project archive may be incomplete.
  goto failed
)

for /f "delims=" %%v in ('node -p "Number(process.versions.node.split('.')[0])"') do set NODE_MAJOR=%%v
for /f "delims=" %%v in ('node -p "Number(process.versions.node.split('.')[1])"') do set NODE_MINOR=%%v
if not defined NODE_MAJOR (
  echo ERROR: Could not determine the installed Node.js version.
  goto failed
)
if %NODE_MAJOR% LSS 22 (
  echo ERROR: Node.js 22.16.0 or newer is required for this project.
  node --version
  goto failed
)
if %NODE_MAJOR% EQU 22 if %NODE_MINOR% LSS 16 (
  echo ERROR: Node.js 22.16.0 or newer is required for this project.
  node --version
  goto failed
)
if %NODE_MAJOR% GEQ 27 (
  echo ERROR: Use Node.js 22.16.0 through 26.x for this project.
  node --version
  goto failed
)

echo Node.js version:
node --version
echo.

powershell -NoProfile -ExecutionPolicy Bypass -Command "$c=New-Object Net.Sockets.TcpClient; try { $c.Connect('127.0.0.1',3000); exit 1 } catch { exit 0 } finally { $c.Dispose() }"
if not errorlevel 1 goto port_free
echo ERROR: Port 3000 is already in use.
echo Close the other application using port 3000, then run START-WINDOWS.bat again.
goto failed

:port_free
if not exist "node_modules\.bin\next.cmd" (
  echo Installing the exact project dependencies. Internet access is required on first run...
  call npm ci --no-audit --no-fund
  if errorlevel 1 goto install_failed
)

if not exist "node_modules\.bin\next.cmd" (
  echo ERROR: Next.js is still missing after dependency installation.
  echo Check your internet connection, then remove node_modules and retry.
  goto failed
)

echo.
echo Starting Functivo at http://127.0.0.1:3000
echo The browser will open automatically when the website is ready.
echo Keep this window open while using Functivo.
echo.
start "Functivo Browser Opener" powershell -NoProfile -ExecutionPolicy Bypass -Command "$url='http://127.0.0.1:3000'; for($i=0; $i -lt 120; $i++){ try { $r=Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 2; if($r.StatusCode -ge 200 -and $r.StatusCode -lt 500){ Start-Process $url; exit 0 } } catch {}; Start-Sleep -Seconds 1 }; Write-Host 'Functivo did not respond within 120 seconds. Check the server window for errors.'; Read-Host 'Press Enter to close'"
call npm run dev -- --hostname 127.0.0.1 --port 3000
if errorlevel 1 goto failed

echo.
echo The development server has stopped.
pause
exit /b 0

:install_failed
echo.
echo ERROR: npm ci could not install the required packages.
echo Check internet access, proxy/firewall settings, then run this file again.
echo The source ZIP is not a standalone HTML website; Next.js dependencies must be installed.

:failed
echo.
echo STARTUP FAILED. Copy the error text above when requesting support.
pause
exit /b 1
