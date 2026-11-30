#!/usr/bin/env bash
# Exit on error
set -o errexit

echo "🏔️ Building Raahi360 for Render Deployment..."

# 1. Install Python dependencies
echo "📦 Installing backend Python requirements..."
pip install --upgrade pip
pip install -r backend/requirements.txt

# 2. Seed database in both root and backend directory
echo "🌱 Initializing and seeding 40+ Indian destinations..."
cd backend
python seed_data.py
cd ..
python backend/seed_data.py

# 3. Build React Frontend if node is installed, or verify pre-built bundle
if command -v npm &> /dev/null; then
    echo "⚛️ Node.js found. Building fresh production frontend bundle..."
    cd frontend
    npm install
    npm run build
    cd ..
else
    echo "ℹ️ Node.js not found in current environment. Using pre-built frontend distribution in frontend/dist/."
fi

if [ -f "frontend/dist/index.html" ]; then
    echo "✅ Frontend distribution verified at frontend/dist/index.html"
else
    echo "❌ Error: frontend/dist/index.html not found!"
    exit 1
fi

echo "🚀 Raahi360 build complete and ready to serve!"
