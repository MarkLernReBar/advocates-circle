#!/bin/bash

# Test Integration Script
# This script runs the necessary steps to update the database and test the application

echo "🔄 Starting integration testing..."

# Change to project root directory
cd "$(dirname "$0")"

# 1. Start Docker containers if not already running
echo "🐳 Starting Docker containers..."
docker-compose up -d mysql
if [ $? -ne 0 ]; then
  echo "❌ Error starting Docker containers. Please check your Docker installation."
  exit 1
fi

# Wait for MySQL to be ready
echo "⏳ Waiting for MySQL to be ready..."
sleep 10

# 2. Update database schema
echo "📊 Updating database schema..."
echo "Adding hasCompletedOnboarding column to Users table"
docker exec -i advocacy_circle_db mysql -u root -prootpassword < packages/server/src/db/update-schema.sql
if [ $? -ne 0 ]; then
  echo "❌ Error updating database schema. Please check MySQL connection."
  exit 1
fi
echo "✅ Database schema updated successfully"

# 3. Add additional challenge seed data
echo "🌱 Adding additional challenge seed data..."
docker exec -i advocacy_circle_db mysql -u root -prootpassword < packages/server/src/db/seed-additional-challenges.sql
if [ $? -ne 0 ]; then
  echo "❌ Error adding challenge seed data. Please check MySQL connection."
  exit 1
fi
echo "✅ Challenge seed data added successfully"

# 4. Start the server in the background
echo "🚀 Starting server..."
cd packages/server
npm run dev &
SERVER_PID=$!
cd ../..

# Wait for server to start
echo "⏳ Waiting for server to start..."
sleep 5

# 5. Start the client in the background
echo "🖥️ Starting client..."
cd packages/client
npm run dev &
CLIENT_PID=$!
cd ../..

# Instructions for testing
echo ""
echo "🧪 Integration Testing Ready!"
echo "---------------------------"
echo "Server is running at http://localhost:3001"
echo "Client is running at http://localhost:5173"
echo ""
echo "Testing instructions:"
echo "1. Open http://localhost:5173/register in your browser"
echo "2. Create a new user account"
echo "3. Test the onboarding flow and dashboard functionality"
echo "4. Test challenge listing and details"
echo ""
echo "Press Ctrl+C to stop both server and client"

# Trap Ctrl+C to kill both processes
trap "kill $SERVER_PID $CLIENT_PID; echo ''; echo '🛑 Stopped testing'; exit" INT

# Keep script running
wait 