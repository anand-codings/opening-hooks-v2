# Vertical Video Gallery

## Overview

A React-based vertical video gallery application featuring a cutting-edge dark UI with glassmorphism effects, animated category navigation, and immersive video browsing. Includes admin panel with Replit Auth for video management.

## User Preferences

Preferred communication style: Simple, everyday language.
Design style: Syllaby.io brand - navy #0C1121 background, teal #2DD4BF primary, cyan #5EEAD4 accent, coral #FF7E5F CTAs, solid navy cards #111827, 20px rounded corners.

## Recent Changes

- **Dec 2024**: Rebranded to Syllaby.io color palette (teal/cyan/coral)
- **Dec 2024**: Updated typography (DM Sans headings, Inter body)
- **Dec 2024**: Replaced glassmorphism with solid navy cards (#111827)
- **Dec 2024**: Added admin panel with Replit Auth integration
- **Dec 2024**: Database-backed video storage with PostgreSQL/Drizzle
- **Dec 2024**: Video CRUD operations (add, edit, delete)
- **Dec 2024**: Email newsletter signup form in hero section
- **Dec 2024**: Pagination (12 videos per page)
- **Dec 2024**: Defensive Terms of Service and Privacy Policy pages

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with JSX
- **Build Tool**: Vite 5 (port 5000, strictPort enabled)
- **Styling**: Tailwind CSS via CDN, custom glassmorphic styles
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

### Key Files
- `server/` - Express backend with auth and API
- `shared/schema.ts` - Drizzle database schema
- `src/App.jsx` - Main React app
- `src/components/AdminPanel.jsx` - Admin dashboard
- `src/hooks/useAuth.ts` - Auth hook
- `src/videos.js` - Fallback static video data

### Database Schema
- `sessions` - Auth session storage
- `users` - User accounts with isAdmin flag
- `videos` - Video metadata (title, description, category, src)

### API Routes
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
- Video files in public/ folder for local playback
