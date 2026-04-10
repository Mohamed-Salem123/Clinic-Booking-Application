@echo off
echo Starting Medical Clinic Application...
echo.

echo Starting Backend Server...
start "Backend Server" cmd /k "cd /d \"d:\clinic project original final\clinic project\backend\" && node test-server.js"

timeout /t 3 /nobreak >nul

echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd /d \"d:\clinic project original final\clinic project\frontend\" && npm start"

echo.
echo Both servers are starting...
echo Backend: http://localhost:4000
echo Frontend: http://localhost:3000
echo.
pause
