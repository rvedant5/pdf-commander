@echo off
echo ==========================================
echo   Install QPDF (Most Reliable PDF Tool)
echo ==========================================
echo.
echo Checking if Chocolatey is installed...
echo.

where choco >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Chocolatey is NOT installed.
    echo.
    echo Installing Chocolatey...
    echo Please wait, this may take a few minutes...
    echo.
    
    @"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -InputFormat None -ExecutionPolicy Bypass -Command "[System.Net.ServicePointManager]::SecurityProtocol = 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))" && SET "PATH=%PATH%;%ALLUSERSPROFILE%\chocolatey\bin"
    
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo Failed to install Chocolatey.
        echo Please install manually from: https://chocolatey.org/install
        pause
        exit /b 1
    )
    
    echo.
    echo Chocolatey installed successfully!
    echo.
)

echo Installing QPDF...
echo.
choco install qpdf -y

echo.
echo ==========================================
echo   Installation Complete!
echo ==========================================
echo.
echo To use QPDF server:
echo   python server_qpdf.py
echo.
echo Or test manually:
echo   qpdf --password=YOUR_PASSWORD --decrypt input.pdf output.pdf
echo.
pause
