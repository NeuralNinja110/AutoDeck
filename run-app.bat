@echo off
REM Auto PPT Generator - Windows Run Script
REM This script sets up and runs the Auto PPT Generator application

echo 🎯 Starting Auto PPT Generator...
echo ==================================

REM Check if Node.js is installed
node -v >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ to continue.
    echo Visit: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js detected

REM Check if npm is installed
npm -v >nul 2>&1
if errorlevel 1 (
    echo ❌ npm is not installed. Please install npm to continue.
    pause
    exit /b 1
)

echo ✅ npm detected

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    npm install
    if errorlevel 1 (
        echo ❌ Failed to install dependencies
        pause
        exit /b 1
    )
    echo ✅ Dependencies installed successfully
) else (
    echo ✅ Dependencies already installed
)

REM Set environment
set NODE_ENV=development

REM Start the application
echo 🚀 Starting the application on http://localhost:5000
echo.
echo Application features:
echo • Multi-LLM support (OpenAI, Anthropic, Google)
echo • PowerPoint template processing
echo • AI-powered slide generation
echo • Interactive chat modifications
echo • PDF and PPTX downloads
echo.
echo Press Ctrl+C to stop the application
echo ==================================
echo.

npm run dev

pause