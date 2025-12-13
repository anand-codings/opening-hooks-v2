# Vertical Video Gallery

## Overview

A React-based vertical video gallery application featuring a cutting-edge dark UI with glassmorphism effects, animated category navigation, and immersive video browsing. Built with Vite for fast development and React 18 for the frontend.

## User Preferences

Preferred communication style: Simple, everyday language.
Design style: Modern startup aesthetic with dark theme, glassmorphism, gradient accents.

## Recent Changes

- **Dec 2024**: Complete UI/UX redesign with glassmorphic dark theme
- **Dec 2024**: Added email newsletter signup form in hero section
- **Dec 2024**: Implemented pagination (12 videos per page)
- **Dec 2024**: Added defensive Terms of Service and Privacy Policy pages
- **Dec 2024**: Fixed React 18 compatibility (createRoot API)
- **Dec 2024**: Fixed video data structure (removed nested array)

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with JSX
- **Build Tool**: Vite 5 (port 5000, strictPort enabled)
- **Styling**: Tailwind CSS via CDN, custom glassmorphic styles
- **Animation**: Framer Motion for micro-interactions and page transitions
- **Icons**: Lucide React
- **Font**: Inter from Google Fonts

### Key Components (src/App.jsx)
- `VideoCard` - Glassmorphic video card with play/pause, download
- `CategoryPill` - Animated filter button with spring physics
- `EmailSignup` - Newsletter form with validation
- `Pagination` - Page navigation with numbered buttons
- `TermsOfService` - Defensive legal page
- `PrivacyPolicy` - Defensive legal page

### Data Structure
- Videos stored in `src/videos.js` as flat array (66 videos)
- Each video: id, title, description, filename, src, category

### Navigation
- State-based routing via `currentView` state
- Views: "gallery", "terms", "privacy"

## External Dependencies

### Frontend Libraries
- react / react-dom (18.x)
- framer-motion - Animation library
- lucide-react - Icons
- axios - HTTP client (available)

### Backend Libraries (for future use)
- express - Web server
- cors - CORS middleware
- node-fetch - Fetch API

### Available Integrations
- SendGrid or Resend for email newsletter (not yet connected)
- @replit/object-storage (available)

## Development

- Run: `npm run dev` (Vite dev server on port 5000)
- Build: `npm run build`
- The workflow "Start application" runs `npm run dev`

## Notes

- Video files need to be added to `public/` folder to display previews
- Email signup is frontend-only; connect to email service for production
- Consider installing Tailwind properly for production builds
