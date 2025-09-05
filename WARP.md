# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

Stocky is a full-stack Next.js application for stock market analysis and portfolio management. It provides real-time stock data, risk analysis, and portfolio tracking using Yahoo Finance data.

## Technology Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: NextAuth.js with credentials provider
- **Stock Data**: Yahoo Finance API (yahoo-finance2)
- **Charts**: Recharts
- **Icons**: Heroicons
- **Build Tool**: Next.js with Turbopack

## Common Development Commands

### Development
```bash
# Start development server with Turbopack
npm run dev

# Build for production with Turbopack
npm run build

# Start production server
npm start

# Run ESLint
npm run lint
```

### Database Operations
```bash
# Connect to MongoDB (requires MONGODB_URI in .env.local)
# The app uses connection caching for development hot reloads
```

### Environment Setup
Copy `.env.example` to `.env.local` and configure:
```bash
cp .env.example .env.local
```

Required environment variables in `.env.local`:
- `MONGODB_URI` - MongoDB connection string (local or Atlas)
- `NEXTAUTH_SECRET` - NextAuth secret for JWT signing (use a long random string)
- `NEXTAUTH_URL` - Application URL for NextAuth (http://localhost:3000 for development)

## Architecture Overview

### Directory Structure
- `src/app/` - Next.js App Router pages and API routes
- `src/components/` - Reusable React components organized by purpose
- `src/lib/` - Utility libraries and services
- `src/models/` - Mongoose schemas for database models

### Key Components

#### Authentication System
- **NextAuth Configuration**: `src/lib/auth.ts`
- **User Model**: `src/models/User.ts` with bcrypt password hashing
- **Auth Pages**: `src/app/auth/signin/` and `src/app/auth/signup/`

#### Stock Data Management
- **Yahoo Finance Service**: `src/lib/yahooFinance.ts` - Handles all external API calls
- **Stock API Route**: `src/app/api/stocks/route.ts` - RESTful endpoint for stock data
- **Stock Model**: `src/models/Stock.ts` - Database schema for cached stock data

#### Risk Analysis Engine
- **Risk Analysis Service**: `src/lib/riskAnalysis.ts` - Calculates volatility, Sharpe ratio, VaR, etc.
- **Risk Model**: `src/models/RiskAnalysis.ts` - Database schema for risk metrics
- Implements advanced financial calculations:
  - Historical volatility (annualized)
  - Maximum drawdown analysis
  - Value at Risk (95% confidence)
  - Moving averages (7, 14, 30-day periods)
  - Sharpe ratio calculation

#### UI Components
- **StockCard**: `src/components/ui/StockCard.tsx` - Displays stock data with actions
- **DashboardLayout**: `src/components/layout/DashboardLayout.tsx` - Main app layout
- **Navigation**: `src/components/navigation/` - Navbar and Sidebar components
- **Providers**: `src/components/providers/` - Context providers for theme and auth

### Data Flow Architecture

1. **Stock Data Pipeline**:
   - User searches/requests stock data → API route → Yahoo Finance Service → Database caching → Response
   - Real-time data fetching with fallback to cached data

2. **Risk Analysis Pipeline**:
   - Historical data → Risk Analysis Service → Financial calculations → Database storage → UI display
   - Automated risk level categorization (LOW/MEDIUM/HIGH)

3. **Authentication Flow**:
   - Credentials → NextAuth → Database verification → JWT session → Protected routes

### Database Models

#### User Schema
- Authentication with encrypted passwords
- Watchlist management (array of stock symbols)
- Timestamps for created/updated dates

#### Stock Schema
- Real-time price data caching
- Company fundamentals (P/E ratio, market cap, sector)
- Auto-updates on API calls

#### Risk Analysis Schema
- Comprehensive risk metrics storage
- Historical analysis preservation
- Automated categorization and recommendations

### API Design Patterns

#### Stock API (`/api/stocks`)
- **Search**: `?search=query` - Find stocks by name/symbol
- **Quote**: `?symbol=AAPL` - Get single stock data
- **Trending**: `?trending=true` - Get popular stocks

#### RESTful Conventions
- GET requests for data retrieval
- Proper HTTP status codes
- Error handling with descriptive messages
- Response caching for performance

## Development Guidelines

### File Organization
- Group related components in dedicated directories
- Use barrel exports for cleaner imports
- Separate business logic into service files
- Keep API routes focused and single-purpose

### Database Patterns
- Use connection caching to prevent memory leaks in development
- Implement upsert patterns for data synchronization
- Use proper indexing on frequently queried fields
- Validate data at both schema and application levels

### Error Handling
- Implement try-catch blocks in all async operations
- Log errors with contextual information
- Return user-friendly error messages
- Use proper HTTP status codes in API responses

### Performance Considerations
- Leverage Next.js App Router for optimal loading
- Implement data caching strategies
- Use TypeScript for better development experience
- Optimize images and static assets

### State Management
- Use React hooks for local state
- NextAuth for authentication state
- Database as single source of truth for persistent data

### Testing Strategy
- Focus on API route testing
- Test risk analysis calculations
- Validate authentication flows
- Mock external Yahoo Finance API calls

## Key Integrations

### Yahoo Finance Integration
- Real-time stock quotes and historical data
- Search functionality for stock discovery
- Comprehensive company fundamentals
- Rate limiting considerations for API calls

### MongoDB Integration
- Mongoose ODM for schema validation
- Connection pooling and caching
- Proper error handling for database operations
- Data synchronization between external APIs and local storage

### NextAuth Integration
- Credential-based authentication
- JWT session management
- Protected route implementations
- Custom user session handling

## Troubleshooting Common Issues

### Database Connection Issues
- Verify `MONGODB_URI` environment variable
- Check network connectivity to MongoDB instance
- Review connection caching implementation

### Yahoo Finance API Issues
- Handle rate limiting gracefully
- Implement fallback mechanisms for data unavailability
- Cache frequently requested data to reduce API calls

### Authentication Problems
- Verify `NEXTAUTH_SECRET` is properly set
- Check callback URLs match environment configuration
- Review session expiration settings

### Build Issues
- Ensure all TypeScript types are properly defined
- Verify Tailwind CSS configuration matches usage
- Check for missing dependencies or version conflicts
