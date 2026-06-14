# Qawafil Al-Zaireen - Umrah & Transport Web Application

## Overview

Qawafil Al-Zaireen is a comprehensive web application for an Umrah and transport company operating in Saudi Arabia. The platform enables customers to browse available Umrah trips, book seats, view hotel accommodations, explore the company's fleet, and contact the organization. An admin dashboard allows staff to manage trips, bookings, and customer inquiries.

The application is built with a modern full-stack architecture featuring a React frontend with TypeScript and Tailwind CSS, an Express.js backend, and PostgreSQL database with Drizzle ORM. The entire application is designed with Arabic (RTL) language support and a spiritual, professional theme using Gold (#D4AF37) and Dark Blue (#1E3A8A) as primary colors.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System:**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server
- Wouter for client-side routing (lightweight alternative to React Router)

**UI Component Library:**
- Shadcn/ui component system based on Radix UI primitives
- Tailwind CSS v4 for utility-first styling with custom theme
- Custom design system implementing RTL (right-to-left) layout for Arabic language
- Responsive mobile-first design approach

**State Management:**
- TanStack Query (React Query) for server state management and data fetching
- React Hook Form with Zod validation for form handling
- Local component state using React hooks

**Styling Approach:**
- Custom CSS variables for theming (primary, secondary, accent colors)
- Font system using Google Fonts: Amiri (serif, for headings) and Cairo (sans-serif, for body)
- Component-level styling with Tailwind utilities
- RTL support configured globally with `dir="rtl"` attribute

### Backend Architecture

**Server Framework:**
- Express.js for REST API endpoints
- Node.js runtime with ES modules (type: "module")
- HTTP server with middleware pipeline

**Authentication & Session Management:**
- Passport.js with Local Strategy for admin authentication
- Express-session for session management
- Simple username/password authentication (admin/admin123)
- Session cookies with configurable secure flag for production

**API Design:**
- RESTful endpoints organized by resource (trips, bookings, contacts)
- JSON request/response format
- Error handling middleware
- Request logging with timestamps

**Development vs Production:**
- Vite middleware in development for HMR (Hot Module Replacement)
- Static file serving in production from dist/public
- Environment-based configuration using NODE_ENV

### Data Layer

**ORM & Database:**
- Drizzle ORM for type-safe database queries
- PostgreSQL as the production database
- Connection pooling via node-postgres (pg)
- Database schema defined in TypeScript with Drizzle's pgTable

**Schema Design:**

1. **Users Table** - Admin authentication
   - id (UUID, primary key)
   - username (unique)
   - password (plain text - should be hashed in production)

2. **Trips Table** - Umrah trip offerings
   - id (auto-increment primary key)
   - title, date, departureCity, hotelName
   - price (decimal), capacity (integer)
   - image (URL/path)
   - createdAt timestamp

3. **Bookings Table** - Customer trip reservations
   - id (auto-increment primary key)
   - tripId (foreign key to trips)
   - customerName, nationalId, phone
   - passengersCount
   - status (pending/confirmed/cancelled)
   - createdAt timestamp

4. **Contacts Table** - Customer inquiries
   - id (auto-increment primary key)
   - fullName, email, phone, subject, message
   - createdAt timestamp

**Validation:**
- Drizzle-Zod for schema-to-Zod conversion
- Runtime validation on API endpoints
- Client-side validation using React Hook Form + Zod

### Build & Deployment

**Build Process:**
- Custom build script (script/build.ts) using esbuild for server
- Vite build for client-side code
- Server bundling with selective dependencies (allowlist for faster cold starts)
- Output to dist/ directory with separate public/ subdirectory

**Production Configuration:**
- Environment variable DATABASE_URL required
- Session secret via SESSION_SECRET env var
- Static asset serving from compiled dist/public
- Single-file server bundle (dist/index.cjs)

## External Dependencies

### Third-Party Services

**Database:**
- PostgreSQL database (requires DATABASE_URL environment variable)
- Connection managed through node-postgres connection pool

**Session Storage:**
- In-memory session store (development)
- connect-pg-simple for PostgreSQL-backed sessions (production ready)

### UI Libraries

**Component Primitives:**
- Radix UI ecosystem for accessible, unstyled components (dialogs, dropdowns, tabs, etc.)
- Embla Carousel for image/content carousels
- cmdk for command palette functionality

**Icons:**
- Lucide React for modern icon system
- Font Awesome 6.4.0 (CDN) for legacy icon support

**Styling:**
- Tailwind CSS v4 with custom configuration
- PostCSS for CSS processing
- class-variance-authority for component variant management
- clsx and tailwind-merge for className utilities

### Development Tools

**Replit Integration:**
- @replit/vite-plugin-runtime-error-modal for error overlay
- @replit/vite-plugin-cartographer for code navigation (dev only)
- @replit/vite-plugin-dev-banner for development banner (dev only)
- Custom vite-plugin-meta-images for OpenGraph image management

**Type Safety:**
- TypeScript with strict mode enabled
- Path aliases configured (@/, @shared/, @assets/)
- Shared schema types between client and server

### Assets

**Images:**
- Static images stored in attached_assets/stock_images/
- Generated images in attached_assets/generated_images/
- Vite asset handling with import system

**Fonts:**
- Google Fonts CDN: Amiri (serif) and Cairo (sans-serif)
- Preconnect optimization for font loading