@echo off
setlocal
if /i "%~1"=="--penpen-worker" goto run
start "" /min "%ComSpec%" /d /c call "%~f0" --penpen-worker
exit /b

:run
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (
    python "%~dp0local_server.py" --open
) else (
    py -3 "%~dp0local_server.py" --open
)
if errorlevel 1 (
    echo.
    echo PenPen RPG could not start. See the message above.
    pause
    exit /b 1
)
exit /b 0
