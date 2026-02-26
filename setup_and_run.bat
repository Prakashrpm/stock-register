@echo off
title MAR Augusthinose College - Stock Register Setup
color 0B
echo.
echo  ================================================================
echo   MAR AUGUSTHINOSE COLLEGE - STOCK REGISTER
echo   First-time Setup and Launch
echo  ================================================================
echo.

REM ── Check Java ──────────────────────────────────────────────────────
echo  [1/4] Checking Java...
java -version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo.
    echo  [ERROR] Java not found in PATH.
    echo  Please install Java 17 from: https://adoptium.net
    echo.
    pause
    exit /b 1
)
for /f "tokens=3" %%g in ('java -version 2^>^&1 ^| findstr /i "version"') do (
    echo  [OK] Java found: %%g
)

REM ── Check / Download Maven ───────────────────────────────────────────
echo.
echo  [2/4] Checking Maven...

set "MAVEN_HOME=%~dp0.maven\apache-maven-3.9.6"
set "MVN=%MAVEN_HOME%\bin\mvn.cmd"

where mvn >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    set "MVN=mvn"
    echo  [OK] Maven already installed on system.
    goto :build
)

if exist "%MVN%" (
    echo  [OK] Local Maven found.
    goto :build
)

echo  Maven not found. Downloading Maven 3.9.6 (one-time only, ~10 MB)...
echo  Please wait...

if not exist "%~dp0.maven" mkdir "%~dp0.maven"

powershell -NoProfile -Command ^
  "try { Invoke-WebRequest -Uri 'https://downloads.apache.org/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.zip' -OutFile '%~dp0.maven\maven.zip' -UseBasicParsing; Write-Host '[OK] Download complete.' } catch { Write-Host '[ERROR] Download failed: ' $_.Exception.Message; exit 1 }"

if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo.
    echo  [ERROR] Could not download Maven. Check your internet connection.
    echo  Or install Maven manually from: https://maven.apache.org/download.cgi
    pause
    exit /b 1
)

echo  Extracting Maven...
powershell -NoProfile -Command ^
  "Expand-Archive -Path '%~dp0.maven\maven.zip' -DestinationPath '%~dp0.maven' -Force"

del "%~dp0.maven\maven.zip" >nul 2>&1
echo  [OK] Maven ready.

:build
REM ── Build the application ────────────────────────────────────────────
echo.
echo  [3/4] Building application (first build downloads libraries ~50 MB)...
echo  This may take a few minutes on first run...
echo.

if "%MVN%"=="mvn" (
    call mvn clean package -DskipTests -q
) else (
    call "%MVN%" clean package -DskipTests -q
)

if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo.
    echo  [ERROR] Build failed. Run the command below to see errors:
    echo.
    if "%MVN%"=="mvn" (
        echo    mvn clean package -DskipTests
    ) else (
        echo    "%MVN%" clean package -DskipTests
    )
    echo.
    pause
    exit /b 1
)

echo  [OK] Build successful!

REM ── Launch ───────────────────────────────────────────────────────────
echo.
echo  [4/4] Starting Stock Register...
echo.
echo  ================================================================
echo   Server running at:  http://localhost:8080
echo   Open this URL in your browser (Chrome / Edge / Firefox)
echo   Press Ctrl+C in this window to stop the server.
echo  ================================================================
echo.

java -jar "%~dp0target\stock-register-1.0.0.jar"

echo.
echo  Server stopped.
pause
