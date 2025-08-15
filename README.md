# URL Shortener

A URL shortening service built with NestJS (backend) and React (frontend), featuring MongoDB for data persistence and Redis for caching.

## Features

- **URL Shortening**: Convert long URLs to short, memorable links
- **Click Tracking**: Monitor how many times each shortened URL is accessed
- **Modern UI**: Beautiful, responsive React frontend with modern design
- **Real-time Updates**: See your shortened URLs and their performance instantly
- **Copy to Clipboard**: Easy one-click copying of shortened URLs
- **Mobile Responsive**: Works perfectly on all devices

## Tech Stack

### Backend
- **NestJS**: Modern Node.js framework for building scalable applications
- **MongoDB**: NoSQL database for storing URL data
- **Mongoose**: MongoDB object modeling for Node.js
- **Redis**: in-memory key-value db as cache layer
- **TypeScript**: Type-safe development
- **Validation**: Input validation with class-validator

### Frontend
- **React**: Modern UI library with hooks
- **TypeScript**: Type-safe development
- **Axios**: HTTP client for API communication
- **Lucide React**: Beautiful, customizable icons
- **CSS Variables**: Modern styling with CSS custom properties

## API Endpoints

### Backend (Port 3001)

- `POST /urls` - Create a shortened URL
  - Body: `{ "originalUrl": "https://example.com/long-url" }`
  - Returns: URL object with shortCode

- `GET /urls/:shortCode` - Redirect to original URL
  - Automatically increments click count

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (running locally or accessible via connection string)
- Redis (running locally or accessible via connection string)
- npm

## Installation & Setup

### 1. Clone and Install Dependencies

```bash
# Install root dependencies
npm install

# Install all dependencies (backend + frontend)
npm run install:all
```

### 2. Backend Setup

```bash
cd backend

# Copy environment file
cp env.example .env

# Edit .env file with your MongoDB connection string
# MONGODB_URI=mongodb://localhost:27017/url-shortener
# PORT=3001

# Start development server
npm run start:dev
```

### 3. Frontend Setup

```bash
cd frontend

# Start development server
npm start
```

### 4. Run Both Services

```bash
# From root directory
npm run dev
```

This will start:
- Backend: http://localhost:3001
- Frontend: http://localhost:3000

## Usage

1. **Open the frontend** at http://localhost:3000
2. **Enter a long URL** in the input field
3. **Click "Shorten URL"** to generate a short link
4. **Copy the shortened URL** using the copy button
5. **Test the redirect** by visiting the shortened URL (e.g., http://localhost:3000/abc123)

## Frontend Routes

- `/` - Homepage with URL shortening form
- `/:shortCode` - Redirects to original URL (e.g., `/abc123` → original URL)

## Development

### Backend Development

```bash
cd backend

# Start in development mode with auto-reload
npm run start:dev

# Build for production
npm run build

# Start production server
npm run start:prod

# Run tests
npm test
```

### Frontend Development

```bash
cd frontend

# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test
```

## Environment Variables

### Backend (.env)

```env
# MongoDB Connection String
MONGODB_URI=mongodb://localhost:27017/url-shortener

# Server Port
PORT=3001

# Environment
NODE_ENV=development
```

## MongoDB Schema

The application uses a simple schema for URLs:

```typescript
{
  originalUrl: string,    // The original long URL
  shortCode: string,      // 8-character unique identifier
  clicks: number,         // Number of times accessed
  createdAt: Date,        // Creation timestamp
  updatedAt: Date         // Last update timestamp
}
```

## Features in Detail

### URL Shortening
- Generates unique 8-character codes using nanoid
- Validates input URLs
- Prevents duplicate short codes

### Click Tracking
- Automatically increments click count on each redirect
- Provides analytics for URL performance

### User Experience
- Real-time feedback and error handling
- Responsive design for all devices
- Smooth animations and transitions
- Copy-to-clipboard functionality
