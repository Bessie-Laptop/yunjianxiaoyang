@echo off
setlocal
cd /d "%~dp0web" || goto failed
where node.exe >nul 2>&1 || goto failed
if not exist "node_modules\vite\bin\vite.js" goto failed
set "SITE_PORT=5173"
echo Opening http://127.0.0.1:%SITE_PORT%/
node.exe "node_modules\vite\bin\vite.js" --host 127.0.0.1 --port %SITE_PORT% --strictPort --open /
if errorlevel 1 goto failed
exit /b 0

:failed
echo Could not start the local site. Check the error above and make sure Node.js and the web dependencies are installed.
pause
exit /b 1
