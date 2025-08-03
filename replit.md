# Miggi Chat Application

## Overview

Miggi is a real-time chat application built with a modern full-stack architecture. It provides users with the ability to join chat rooms, send messages, purchase virtual items from a store, and manage their profiles. The application features a colorful, mobile-first design with a social media-like interface that includes chat functionality, user profiles, and a virtual store system.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and component-based development
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Radix UI primitives with shadcn/ui for consistent, accessible design system
- **Styling**: Tailwind CSS with custom CSS variables for theming and responsive design
- **State Management**: TanStack Query for server state management and caching
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for REST API endpoints
- **Language**: TypeScript for type safety across the entire stack
- **Real-time Communication**: WebSocket integration for live chat functionality
- **Session Management**: Express sessions with PostgreSQL storage for user state persistence
- **API Design**: RESTful endpoints with proper error handling and request logging middleware

### Database Layer
- **Database**: PostgreSQL for reliable data persistence
- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Schema**: Comprehensive data model including users, chat rooms, messages, store items, and purchases
- **Migrations**: Drizzle Kit for database schema versioning and deployment

### Authentication & Authorization
- **Provider**: Replit Auth integration using OpenID Connect (OIDC)
- **Strategy**: Passport.js with OpenID Connect strategy for secure authentication flow
- **Session Security**: Secure HTTP-only cookies with proper CSRF protection
- **User Management**: Automatic user creation and profile management upon authentication

### Real-time Features
- **Chat System**: WebSocket-based real-time messaging with room-based organization
- **User Presence**: Online/offline status tracking for chat participants
- **Live Updates**: Real-time user count updates and message delivery

### Virtual Economy
- **Store System**: Virtual item marketplace with categories (gifts, emoticons, add-ons)
- **Credits System**: User currency management for purchasing virtual items
- **Purchase Tracking**: Complete transaction history and item ownership records

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting for scalable data storage
- **Connection Pooling**: @neondatabase/serverless for efficient database connections

### Authentication Services
- **Replit Auth**: OAuth provider for seamless user authentication in Replit environment
- **OpenID Connect**: Standard protocol implementation for secure identity verification

### UI Component Libraries
- **Radix UI**: Comprehensive set of accessible, unstyled UI primitives
- **Lucide React**: Icon library for consistent visual elements
- **class-variance-authority**: Utility for component variant management

### Development Tools
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS integration
- **TypeScript**: Static type checking across frontend and backend code

### Real-time Infrastructure
- **WebSocket (ws)**: Native WebSocket implementation for real-time communication
- **Session Storage**: connect-pg-simple for PostgreSQL-backed session management

### Utility Libraries
- **date-fns**: Date manipulation and formatting utilities
- **memoizee**: Function memoization for performance optimization
- **nanoid**: Unique ID generation for various application needs