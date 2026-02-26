@echo off
echo Building Mar Augusthinose College Stock Register...
call mvn clean package -DskipTests
if %ERRORLEVEL% EQU 0 (
    echo.
    echo [SUCCESS] Build complete! JAR: target\stock-register.jar
    echo Run with: java -jar target\stock-register.jar
) else (
    echo [FAILED] Build failed. See errors above.
)
pause
