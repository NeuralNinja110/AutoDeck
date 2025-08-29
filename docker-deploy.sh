#!/bin/bash

# Auto PPT Generator - Docker Deployment Script
# This script builds and deploys the application using Docker

echo "🐳 Auto PPT Generator Docker Deployment"
echo "======================================="

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker to continue."
    echo "Visit: https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose to continue."
    echo "Visit: https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✅ Docker and Docker Compose detected"

# Build and start the application
echo "🔨 Building Docker image..."
docker-compose build

if [ $? -ne 0 ]; then
    echo "❌ Docker build failed"
    exit 1
fi

echo "✅ Docker image built successfully"

echo "🚀 Starting the application..."
docker-compose up -d

if [ $? -ne 0 ]; then
    echo "❌ Failed to start the application"
    exit 1
fi

echo "✅ Application started successfully!"
echo ""
echo "🌐 Application is now running at: http://localhost:5000"
echo ""
echo "📋 Useful Docker commands:"
echo "  • View logs:          docker-compose logs -f"
echo "  • Stop application:   docker-compose down"
echo "  • Restart:           docker-compose restart"
echo "  • View status:       docker-compose ps"
echo ""
echo "🛠️  Health check endpoint: http://localhost:5000/health"
echo "======================================="