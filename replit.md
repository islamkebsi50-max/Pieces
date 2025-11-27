# AutoParts Pro E-Commerce Application

## Overview

AutoParts Pro is a modern e-commerce platform for automotive parts and accessories. The application enables customers to browse, search, and purchase auto parts with advanced vehicle compatibility matching. It features a comprehensive admin panel for managing inventory, vehicles, and orders.

The platform is built as a full-stack TypeScript application with a React frontend and Express backend, using SQLite for data persistence. The design emphasizes product discoverability, vehicle compatibility verification, and a streamlined checkout experience inspired by leading automotive e-commerce platforms like RockAuto and AutoZone.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type safety and component-based UI
- Vite as the build tool for fast development and optimized production builds
- Wouter for lightweight client-side routing (under 2KB)
- React Query (@tanstack/react-query) for server state management and caching

**Rationale**: Vite provides near-instant HMR and optimized builds. Wouter offers routing without the overhead of React Router. React Query eliminates manual cache management and provides automatic background refetching.

**UI Component Library**
- Radix UI primitives for accessible, unstyled components
- shadcn/ui design system built on Radix UI with Tailwind CSS
- Custom component configurations in `components.json` using "new-york" style
- Tailwind CSS for utility-first styling with custom design tokens

**Rationale**: Radix UI ensures accessibility compliance out of the box. shadcn/ui provides production-ready components that can be customized. Tailwind enables rapid UI development with consistent spacing and responsive design.

**State Management Pattern**
- React Context API for global state (Cart, Theme, Vehicle Selection)
- Local component state with useState/useReducer for UI-specific state
- React Query for all server data fetching and synchronization

**Rationale**: Context API suffices for the application's global state needs without adding Redux complexity. React Query handles server state separately, preventing cache invalidation issues.

**Design System**
- Typography: Inter/Public Sans for headings, monospace for technical details
- Spacing: Standardized on Tailwind units (4, 6, 8, 12, 16, 24)
- Color System: HSL-based with CSS variables for light/dark theme support
- Component patterns defined in `design_guidelines.md`

### Backend Architecture

**Server Framework**
- Express.js with TypeScript for REST API endpoints
- HTTP server created via Node's `http.createServer` for potential WebSocket support
- Custom middleware for JSON parsing, logging, and error handling

**Rationale**: Express provides mature, well-documented middleware ecosystem. Creating the HTTP server separately allows future WebSocket integration without major refactoring.

**Data Access Layer**
- Storage abstraction pattern with `IStorage` interface
- SQLiteStorage implementation using better-sqlite3
- Synchronous database operations (better-sqlite3 design)
- Schema definition in `shared/schema.ts` using Zod for validation

**Rationale**: The storage abstraction allows swapping database implementations without changing route handlers. Synchronous SQLite operations simplify error handling and avoid callback hell. Zod schemas provide runtime validation and TypeScript inference.

**API Design**
- RESTful endpoints following resource-based patterns
- Shared TypeScript types between client and server (`shared/` directory)
- Zod schema validation on all POST/PUT requests
- Consistent error response format

**Database Schema**
- `parts`: Product catalog with OEM numbers, pricing, stock
- `vehicles`: Make, model, year, engine type
- `compatibility`: Many-to-many relationship between parts and vehicles
- `orders` and `order_items`: Order management with customer details

**Key Design Decision**: The compatibility table enables complex vehicle-part matching queries while maintaining normalization. This supports the core business requirement of showing only compatible parts for selected vehicles.

### Data Storage Solutions

**Primary Database**
- SQLite via better-sqlite3 for local file-based persistence
- Database file: `autoparts.db` in project root
- Schema initialization on server startup via `initializeDatabase()`

**Rationale**: SQLite provides zero-configuration setup ideal for single-server deployments. better-sqlite3 offers superior performance over the standard node-sqlite3 through synchronous operations and better resource handling.

**Alternative Consideration**: The Drizzle ORM configuration (`drizzle.config.ts`) and PostgreSQL dependencies suggest potential migration path to Neon/PostgreSQL for production scaling. The storage abstraction pattern facilitates this migration.

### Authentication & Authorization

**Current Implementation**
- No authentication system currently implemented
- Admin panel accessible without login (development/MVP phase)

**Design Consideration**: Package.json includes passport, passport-local, and express-session dependencies, indicating planned session-based authentication. The architecture supports adding auth middleware to protect admin routes.

### External Dependencies

**Third-Party UI Libraries**
- Radix UI component primitives (20+ components)
- Lucide React for icon library
- date-fns for date manipulation
- cmdk for command palette functionality

**Development Tools**
- tsx for TypeScript execution in development
- esbuild for production server bundling
- Replit-specific plugins for development environment integration

**Potential Integrations** (dependencies present but unused)
- Stripe for payment processing
- Nodemailer for transactional emails
- OpenAI/Google Generative AI for potential AI features
- xlsx for data import/export

**Build Strategy**
- Client built with Vite to `dist/public`
- Server bundled with esbuild to `dist/index.cjs`
- Selected dependencies bundled (allowlist) to reduce syscalls on cold starts
- Static file serving from Express in production

**Rationale**: Bundling reduces the number of file system operations, improving serverless/container cold start times. The allowlist approach balances bundle size against startup performance.