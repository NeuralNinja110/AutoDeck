@echo off
REM Auto PPT Generator - Docker Deployment Script (Windows)
REM This script builds and deploys the application using Docker

echo 🐳 Auto PPT Generator Docker Deployment
echo =======================================

REM Check if Docker is installed
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker is not installed. Please install Docker to continue.
    echo Visit: https://docs.docker.com/get-docker/
    pause
    exit /b 1
)

REM Check if Docker Compose is installed
docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker Compose is not installed. Please install Docker Compose to continue.
    echo Visit: https://docs.docker.com/compose/install/
    pause
    exit /b 1
)

echo ✅ Docker and Docker Compose detected

REM Build and start the application
echo 🔨 Building Docker image...
docker-compose build

if errorlevel 1 (
    echo ❌ Docker build failed
    pause
    exit /b 1
)

echo ✅ Docker image built successfully

echo 🚀 Starting the application...
docker-compose up -d

if errorlevel 1 (
    echo ❌ Failed to start the application
    pause
    exit /b 1
)

echo ✅ Application started successfully!
echo.
echo 🌐 Application is now running at: http://localhost:5000
echo.
echo 📋 Useful Docker commands:
echo   • View logs:          docker-compose logs -f
echo   • Stop application:   docker-compose down
echo   • Restart:           docker-compose restart
echo   • View status:       docker-compose ps
echo.
echo 🛠️  Health check endpoint: http://localhost:5000/health
echo =======================================

pause