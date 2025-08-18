# URL Shortener

A URL shortening service built with NestJS (backend) and React (frontend), featuring MongoDB for data persistence and Redis for caching.

## Features

Requirements
- Build a React application that allows you enter a URL :white_check_mark:
- When the form is submitted, return a shortened version of the URL :white_check_mark:
- Save a record of the shortened URL to a database :white_check_mark:
- Ensure the slug of the URL (abc123 in the screenshot above) is unique :white_check_mark:
- When the shortened URL is accessed, redirect to the stored URL :white_check_mark:
- If an invalid slug is accessed, display a 404 Not Found page :white_check_mark:
- You should have a list of all URLs saved in the database :white_check_mark:

Extra Credit
- Display an error message if invalid  :white_check_mark:
- Validate the URL provided is an actual URL  :white_check_mark:
- Make it easy to copy the shortened URL to the clipboard  :white_check_mark:
- Build a Docker image of your application  :white_check_mark:
- Add support for accounts so people can view the URLs they have created
- Allow users to modify the slug of their URL
- Track visits to the shortened URL
- Add rate-limiting to prevent bad-actors
- Add a dashboard showing how popular your URLs are

## Tech Stack

### Backend
- **NestJS**: Modern Node.js framework for building scalable applications
- **MongoDB**: NoSQL database for storing URL data
- **Mongoose**: MongoDB object modeling for Node.js
- **Redis**: in-memory key-value db as cache layer
- **TypeScript**: Type-safe development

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

- `GET /:shortCode` - Redirect to original URL

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (running locally or accessible via connection string)
- Redis (running locally or accessible via connection string)
- npm
- docker

## Installation & Setup

```bash
# Clone this repository
git clone git@github.com:diegorivas89/url-shortener.git
cd url-shortener/
# Run docker containers
docker compose up -d
```

This will start:
- mongodb
- redis
- Backend: http://localhost:3001
- Frontend: http://localhost:3000

## Usage

1. **Open the frontend** at http://localhost:3000
2. **Enter a long URL** in the input field
3. **Click "Shorten URL"** to generate a short link
4. **Copy the shortened URL** using the copy button
5. **Test the redirect** by visiting the shortened URL (e.g., http://localhost:3001/abc123)



## Considerations

### App structure

The application was built in three main modules, which are detailed below:
- **url**: This module is the entry point to the backend where the REST API endpoints and the short hash anti-collision logic are defined.
- **storage**: This module encapsulates access to the database and cache, making it transparent to the `url` module.
- **hash**: This module encapsulates the creation of the short hash.

### Scalability

Although this is an initial version of a url-shortener, it can support a large number of daily requests. If the platform need to scale, the following should occur:
- The current separation into modules can be mapped to independent microservices.
- The hash service (CPU intensive) can be scaled as an independent microservice, which will be CPU intensive unlike the rest.
- Since it is an application where the number of reads is much greater than the number of writes, the `url` module could be separated into 2 microservices, one for writes and one for reads.


## 🧪 **Testing**

The backend includes a complete application workflow

```bash
cd backend
npm run test
```

**Features**:
- In-memory MongoDB for isolated testing
- Comprehensive URL validation testing
- Security testing (dangerous protocols, IP blocking)
- Error handling validation
- CORS testing
