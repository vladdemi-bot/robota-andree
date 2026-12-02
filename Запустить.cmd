@echo off
pushd "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js 22 or newer is required.
  pause
  popd
  exit /b 1
)
set "PORT=4175"
echo Open http://127.0.0.1:4175 in your browser.
echo Keep this window open while using the site. Press Ctrl+C to stop.
node server.cjs
pause
popd
