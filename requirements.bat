@echo off
setlocal

echo ==========================================
echo Installing Bookstore project dependencies
echo ==========================================

echo.
echo [1/3] Installing root dependencies...
call npm install
if errorlevel 1 goto :error

echo.
echo [2/3] Installing server dependencies...
call npm --prefix server install
if errorlevel 1 goto :error

echo.
echo [3/3] Installing client dependencies...
call npm --prefix client install
if errorlevel 1 goto :error

echo.
echo All dependencies installed successfully.
goto :end

:error
echo.
echo Dependency installation failed. Please check the error above.
exit /b 1

:end
endlocal
