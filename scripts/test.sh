#!/bin/bash

# Web App Desktop Test Script

echo "🚀 Web App Desktop Application"
echo "==============================="
echo ""

# Check if config exists
if [ ! -f "config.json" ]; then
    echo "❌ config.json not found!"
    exit 1
fi

echo "✅ Configuration file found"

# Display current configuration
echo ""
echo "📋 Current Configuration:"
echo "------------------------"
cat config.json | grep -E '"url"|"width"|"height"' | sed 's/^/  /'
echo ""

# Check if web application is running (optional)
echo "🔍 Checking if web application is accessible..."
URL=$(cat config.json | grep '"url"' | cut -d'"' -f4)
if curl -s --head "$URL" > /dev/null 2>&1; then
    echo "✅ Web application is accessible at $URL"
else
    echo "⚠️  Web application may not be running at $URL"
    echo "   Make sure your web application is running before starting the desktop app"
fi

echo ""
echo "🎯 To start the application:"
echo "   npm start          - Start the app"
echo "   npm run dev        - Start with developer tools"
echo "   npm run build:mac  - Build for macOS distribution"
echo ""
echo "📝 To modify the URL, edit config.json"
