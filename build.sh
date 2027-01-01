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

echo "🚀 Raahi360 backend build complete and ready to serve!"
