#!/bin/bash

# Auto PPT Generator - Linux/Mac Run Script
# This script sets up and runs the Auto PPT Generator application

echo "🎯 Starting Auto PPT Generator..."
echo "=================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ to continue."
    echo "Visit: https://nodejs.org/"
    exit 1
fi

# Check Node version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ required. Current version: $(node -v)"
    echo "Please update Node.js: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm to continue."
    exit 1
fi

echo "✅ npm $(npm -v) detected"

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install dependencies"
        exit 1
    fi
    echo "✅ Dependencies installed successfully"
else
    echo "✅ Dependencies already installed"
fi

# Set environment
export NODE_ENV=development

# Start the application
echo "🚀 Starting the application on http://localhost:5000"
echo ""
echo "Application features:"
echo "• Multi-LLM support (OpenAI, Anthropic, Google)"
echo "• PowerPoint template processing"
echo "• AI-powered slide generation"
echo "• Interactive chat modifications"
echo "• PDF and PPTX downloads"
echo ""
echo "Press Ctrl+C to stop the application"
echo "=================================="
echo ""

npm run dev