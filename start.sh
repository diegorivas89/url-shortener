#!/bin/bash

echo "Starting URL Shortener Development Environment..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "Docker is not running. Please start Docker first."
    exit 1
fi

# Check if MongoDB is already running
if docker ps | grep -q "url-shortener-mongodb"; then
    echo "MongoDB is already running"
else
    echo "Starting MongoDB..."
    docker-compose up -d mongodb
    echo "Waiting for MongoDB to be ready..."
    sleep 10
fi

# Check if Redis is already running
if docker ps | grep -q "url-shortener-redis"; then
    echo "Redis is already running"
else
    echo "Starting Redis..."
    docker-compose up -d redis
    echo "Waiting for Redis to be ready..."
    sleep 10
fi

# Install dependencies if needed
if [ ! -d "backend/node_modules" ]; then
    echo "Installing backend dependencies..."
    cd backend && npm install && cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "Installing frontend dependencies..."
    cd frontend && npm install && cd ..
fi

echo "Starting backend..."
cd backend && npm run start:dev &
BACKEND_PID=$!

echo "Starting frontend..."
cd frontend && npm start &
FRONTEND_PID=$!

echo ""
echo "URL Shortener is starting up!"
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:3001"
echo "MongoDB:  mongodb://localhost:27017"
echo "Redis:    redis://localhost:6379"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for user to stop
trap "echo ''; echo 'Stopping services...'; kill $BACKEND_PID $FRONTEND_PID; exit" INT

wait
