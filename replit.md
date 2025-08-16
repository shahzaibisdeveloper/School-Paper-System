# Overview

This is a comprehensive exam paper generation system built for educational institutions. The system enables teachers to create question banks, generate exam papers automatically, and manage approval workflows. It supports multilingual content (English, Urdu, Arabic) and provides role-based access control for admins, teachers, and school heads.

The application features a modern web interface for question management, intelligent paper generation with customizable parameters, collaborative workflows for paper approval, and document export capabilities in DOCX format.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The client-side application is built using React with TypeScript, leveraging modern development patterns:

- **Framework**: React 18 with TypeScript for type safety and component composition
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: React Query (TanStack Query) for server state management and caching
- **UI Components**: Radix UI primitives with custom shadcn/ui components for consistent design
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Build Tool**: Vite for fast development and optimized builds

The frontend follows a component-based architecture with clear separation between UI components, business logic, and data fetching. Custom hooks manage authentication state and API interactions.

## Backend Architecture

The server-side application uses Express.js with TypeScript in an ESM configuration:

- **Framework**: Express.js for HTTP server and API endpoints
- **Authentication**: JWT-based authentication with role-based authorization middleware
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Schema Validation**: Zod schemas shared between client and server
- **Password Security**: bcryptjs for password hashing
- **Document Generation**: docx library for creating Word documents

The backend implements a RESTful API design with middleware for authentication, error handling, and request logging. The storage layer uses an interface-based pattern allowing for different database implementations.

## Data Storage Solutions

The application uses PostgreSQL as the primary database with Drizzle ORM:

- **Database**: PostgreSQL with Neon Database as the cloud provider
- **ORM**: Drizzle ORM with PostgreSQL dialect for type-safe queries
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Connection**: @neondatabase/serverless for efficient database connections

The database schema includes tables for users, subjects, questions, papers, approvals, and collaborations with proper foreign key relationships and enum types for structured data.

## External Dependencies

- **Database Provider**: Neon Database (PostgreSQL-compatible serverless database)
- **Convex Integration**: Real-time data synchronization service for collaborative features
- **Font Services**: Google Fonts for multilingual typography support
- **Development Tools**: Replit-specific plugins for development environment integration
- **UI Framework**: Radix UI for accessible component primitives
- **Document Processing**: docx library for Word document generation
- **Validation**: Zod for runtime type checking and schema validation