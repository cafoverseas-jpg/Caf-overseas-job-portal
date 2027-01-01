@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js 20 or newer is required. & pause & exit /b 1)
if not exist .env.local (
  copy .env.example .env.local >nul
  echo Created .env.local. Add the separate Job Portal Supabase URL and anon key before continuing.
  notepad .env.local
)
if not exist node_modules (
  echo Installing dependencies. Internet connection is required for this first step.
  call npm install || (echo Dependency installation failed. & pause & exit /b 1)
)
call npm run dev
pause
