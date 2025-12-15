# Opening Hooks

## Overview

A React-based vertical video gallery application featuring a clean light UI with purple accents, animated category navigation, and immersive video browsing. Includes admin panel with Replit Auth for video management.

## User Preferences

Preferred communication style: Simple, everyday language.
Design style: Syllaby Light Theme - white (#FFFFFF) background, purple-600/purple-500 primary gradient, gray-900 text, gray-600 secondary text, white cards with gray-200 borders, 20px rounded corners.

## Recent Changes

- **Dec 2024**: Enhanced AdminPanel with AI-powered tools (generate descriptions, use cases, hooks)
- **Dec 2024**: Added OpenAI integration for content generation (Replit AI Integrations)
- **Dec 2024**: Created SmallVideoCard component for compact related videos display
- **Dec 2024**: Added image thumbnails for all 365 videos (ffmpeg extraction, Object Storage)
- **Dec 2024**: VideoCard now uses img elements for faster loading
- **Dec 2024**: Integrated Object Storage for 365 videos
- **Dec 2024**: Added video indexing script to import videos from Object Storage to database
- **Dec 2024**: Created /videos/:filename endpoint to serve videos from Object Storage
- **Dec 2024**: Redesigned to Syllaby Light Theme (white/purple)
- **Dec 2024**: Updated all components to light backgrounds with purple accents
- **Dec 2024**: AdminPanel redesigned with white background and purple buttons
- **Dec 2024**: Legal pages updated to light theme
- **Dec 2024**: Added admin panel with Replit Auth integration
- **Dec 2024**: Database-backed video storage with PostgreSQL/Drizzle
- **Dec 2024**: Video CRUD operations (add, edit, delete)
- **Dec 2024**: Email newsletter signup form in hero section
- **Dec 2024**: Pagination (12 videos per page)
- **Dec 2024**: Defensive Terms of Service and Privacy Policy pages

## Color Palette (Syllaby Light Theme)

- **Background**: white (#FFFFFF)
- **Cards**: white with border-gray-200 and shadow
- **Primary Button**: bg-gradient-to-r from-purple-600 to-purple-500, text-white
- **Secondary Button**: bg-gray-100, text-gray-700
- **Text Primary**: text-gray-900
- **Text Secondary**: text-gray-600
- **Accent**: purple-600, purple-500
- **Light Accent BG**: purple-50, purple-100

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with JSX
- **Build Tool**: Vite 5 (port 5000, strictPort enabled)
- **Styling**: Tailwind CSS via CDN
- **Animation**: Framer Motion for micro-interactions
- **State Management**: React Query for API data fetching
- **Auth Hook**: useAuth for authentication state
- **Icons**: Lucide React
- **Font**: Inter from Google Fonts

### Backend Architecture
- **Framework**: Express.js (port 3001)
- **Auth**: Replit Auth via OpenID Connect
- **Database**: PostgreSQL with Drizzle ORM
- **Session Store**: connect-pg-simple
- **Video Storage**: Replit Object Storage (@replit/object-storage)

### Key Files
- `server/` - Express backend with auth and API
- `server/routes.ts` - API routes including video and thumbnail serving from Object Storage
- `scripts/indexVideos.ts` - Script to index Object Storage videos into database
- `scripts/generateThumbnails.ts` - Script to generate thumbnails from videos using ffmpeg
- `shared/schema.ts` - Drizzle database schema
- `src/App.jsx` - Main React app
- `src/components/AdminPanel.jsx` - Admin dashboard
- `src/hooks/useAuth.ts` - Auth hook
- `src/videos.js` - Fallback static video data

### Database Schema
- `sessions` - Auth session storage
- `users` - User accounts with isAdmin flag
- `videos` - Video metadata (title, description, category, src, thumbnailUrl)

### API Routes
- `GET /videos/:filename` - Serve video file from Object Storage (public)
- `GET /thumbnails/:filename` - Serve thumbnail image from Object Storage (public)
- `GET /api/videos` - List all videos (public)
- `GET /api/auth/user` - Get current user (authenticated)
- `POST /api/admin/videos` - Create video (admin)
- `PUT /api/admin/videos/:id` - Update video (admin)
- `DELETE /api/admin/videos/:id` - Delete video (admin)

### Navigation
- State-based routing via hash
- Views: "gallery", "video", "terms", "privacy", "admin"

## Development

- Run: `npm run dev` (starts both Vite and Express)
- Build: `npm run build`
- DB Push: `npm run db:push`

## Admin Access

1. Login via /api/login
2. Set user as admin: `UPDATE users SET is_admin = 'true' WHERE id = 'user_id';`
3. Access admin panel at #/admin

## Notes

- Videos fetched from database API, falls back to videos.js if empty
- Admin panel requires isAdmin = 'true' in users table
- Video files stored in Replit Object Storage, served via /videos/:filename
- To re-index videos from Object Storage, run: `npx tsx scripts/indexVideos.ts`
- To regenerate thumbnails, run: `npx tsx scripts/generateThumbnails.ts`
- Thumbnails stored in Object Storage under `thumbnails/` prefix
