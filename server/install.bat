@echo off
echo ==========================================
echo   PDF Unlock Server - Installation
echo ==========================================
echo.
echo Installing Python dependencies...
echo This includes pikepdf for better PDF compatibility
echo.

pip install -r requirements.txt

echo.
echo ==========================================
echo   Installation Complete!
echo ==========================================
echo.
echo To start the server, run:
echo   python server.py
echo.
echo Or double-click: start-server.bat
echo.
pause
