# Vertical Video Gallery

## Overview

A React-based vertical video gallery application that displays and allows users to browse a collection of video content. The application features a modern, dark-themed UI with video categorization and download capabilities. Built with Vite for fast development and React for the frontend interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with JSX (not TypeScript, despite tsconfig presence)
- **Build Tool**: Vite 5 for fast HMR and optimized builds
- **Styling**: Tailwind CSS loaded via CDN, with custom CSS for scrollbar hiding and animations
- **Animation**: Framer Motion for UI animations
- **Icons**: Lucide React for icon components
- **Font**: Inter font family from Google Fonts

### Backend Architecture
- **Server**: Express.js server (`server.js`) for production serving
- **API Endpoint**: Single `/api/download` endpoint that proxies video downloads
- **Static Serving**: Serves built React app from `/build` directory
- **Port**: Runs on port 3001 (or PORT env variable)

### Data Structure
- Videos are stored as a static array in `src/videos.js`
- Each video object contains: id, title, description, filename, src path, and category
- Video files are expected to be in the public directory (served at root)

### Development vs Production
- **Development**: `npm run dev` uses Vite dev server on port 5000
- **Production**: `npm run server` serves static build with Express

## External Dependencies

### Frontend Libraries
- **react / react-dom**: Core UI framework
- **framer-motion**: Animation library for smooth transitions
- **lucide-react**: Icon library
- **axios**: HTTP client (available but may not be actively used)

### Backend Libraries
- **express**: Web server framework
- **cors**: Cross-origin resource sharing middleware
- **node-fetch**: Fetch API for Node.js (used for video download proxy)

### Storage
- **@replit/object-storage**: Replit's object storage SDK (available for future file storage needs)
- **canvas**: Node canvas library (available, possibly for thumbnail generation)

### Build Tools
- **vite**: Frontend build tool and dev server
- **@vitejs/plugin-react**: React plugin for Vite
- **typescript**: Available but project currently uses JSX