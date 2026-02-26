@echo off
title Mar Augusthinose College - Stock Register
echo ============================================================
echo  Mar Augusthinose College - Stock Register
echo ============================================================
echo.

REM Check if Maven is available
where mvn >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Maven not found. Please install Maven and add it to PATH.
    echo   Download: https://maven.apache.org/download.cgi
    pause
    exit /b 1
)

REM Check if Java is available
where java >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Java not found. Please install Java 11+ and add it to PATH.
    pause
    exit /b 1
)

echo [INFO] Building application...
call mvn -q package -DskipTests
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Build failed. Check the output above.
    pause
    exit /b 1
)

echo [INFO] Starting Stock Register...
echo.
java -jar target\stock-register.jar
pause
