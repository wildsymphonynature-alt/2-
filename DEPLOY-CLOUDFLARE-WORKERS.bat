@echo off
setlocal
cd /d "%~dp0"
title Functivo - Cloudflare Workers Deployment

echo ========================================
echo   FUNCTIVO - CLOUDFLARE WORKERS DEPLOY
echo ========================================
echo.
where node >nul 2>&1
if errorlevel 1 (
  echo ERROR: Install Node.js 26 LTS (26.15.0 recommended) from https://nodejs.org/
  pause
  exit /b 1
)
for /f "tokens=1 delims=." %%v in ('node -p "process.versions.node"') do set NODE_MAJOR=%%v
if not defined NODE_MAJOR (
  echo ERROR: Could not determine the installed Node.js version.
  pause
  exit /b 1
)
if %NODE_MAJOR% LSS 26 (
  echo ERROR: Node.js 26 LTS is required. Current version:
  node --version
  pause
  exit /b 1
)
if %NODE_MAJOR% GEQ 27 (
  echo ERROR: Node.js 26.x is required. Current version:
  node --version
  pause
  exit /b 1
)
if not exist package.json (
  echo ERROR: package.json was not found. Extract the ZIP first.
  pause
  exit /b 1
)

echo Step 1/4 - Installing the exact dependencies from package-lock.json...
call npm ci
if errorlevel 1 goto failed

if not exist "node_modules\.bin\opennextjs-cloudflare.cmd" (
  echo.
  echo ERROR: The OpenNext Cloudflare adapter is not pinned in this project's package files.
  echo The deployment script will not install an unreviewed @latest package or modify the lockfile.
  echo Complete and test the Next.js migration, then pin the compatible adapter in package.json and package-lock.json.
  goto failed
)
if not exist "node_modules\.bin\wrangler.cmd" (
  echo.
  echo ERROR: Wrangler is not pinned in this project's package files.
  echo Add a reviewed, compatible version to package.json and package-lock.json before deploying.
  goto failed
)

echo.
echo Step 2/4 - Cloudflare login. A browser window will open if required.
call "node_modules\.bin\wrangler.cmd" login
if errorlevel 1 goto failed

echo.
echo Step 3/4 - Building the production Worker with the pinned local adapter...
call "node_modules\.bin\opennextjs-cloudflare.cmd" build
if errorlevel 1 goto failed

echo.
echo Step 4/4 - Deploying Functivo to Cloudflare Workers...
call "node_modules\.bin\opennextjs-cloudflare.cmd" deploy -- --keep-vars
if errorlevel 1 goto failed

echo.
echo SUCCESS: Cloudflare accepted the deployment.
echo Check the Worker URL shown above in this window.
echo You can attach your custom domain from Cloudflare Workers later.
pause
exit /b 0

:failed
echo.
echo DEPLOYMENT STOPPED: A prerequisite or command failed.
echo Read the error shown above. Do not upload this source ZIP as a static Pages asset.
pause
exit /b 1
