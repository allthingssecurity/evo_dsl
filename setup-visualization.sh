#!/bin/bash

echo "🚀 Setting up SAP CAP Synthesis Visualization"
echo "============================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Check for OpenAI API key
if [ -z "$OPENAI_API_KEY" ]; then
    echo "⚠️  Warning: OPENAI_API_KEY environment variable is not set"
    echo "   You can set it with: export OPENAI_API_KEY='your-key-here'"
    echo "   Or add it to a .env file"
else
    echo "✅ OpenAI API key is configured"
fi

# Install backend dependencies
echo ""
echo "📦 Installing backend dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install backend dependencies"
    exit 1
fi

# Setup frontend
echo ""
echo "📦 Setting up frontend..."
cd frontend

if [ ! -f "package.json" ]; then
    echo "❌ Frontend package.json not found"
    exit 1
fi

npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi

cd ..

echo ""
echo "✅ Setup completed successfully!"
echo ""
echo "🎯 To start the visualization:"
echo "   1. Set your OpenAI API key:"
echo "      export OPENAI_API_KEY='your-key-here'"
echo ""
echo "   2. Start both backend and frontend:"
echo "      npm run dev"
echo ""
echo "   3. Open your browser to:"
echo "      http://localhost:3000"
echo ""
echo "🔧 Alternative commands:"
echo "   - Backend only: npm run server"
echo "   - Frontend only: cd frontend && npm start"
echo "   - CLI version: npm start synthesize -p 'your requirement'"
echo ""
echo "📊 The visualization will show:"
echo "   • Real-time MCTS tree formation"
echo "   • Node selection and UCB1 scoring"
echo "   • Reward backpropagation animation"
echo "   • Evolutionary population dynamics"
echo "   • Generated CDS code with syntax highlighting"
echo ""