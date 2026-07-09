# ImpactBoard Serverless

A serverless event management platform built with AWS Lambda, Prisma, and PostgreSQL.

## Tech Stack

- Node.js with TypeScript
- Serverless Framework 4.4.14
- Prisma ORM
- PostgreSQL (AWS RDS)
- AWS Cognito for authentication
- AWS Lambda for serverless functions

## Prerequisites

- Node.js 18.x or later
- PostgreSQL database
- AWS account with appropriate permissions
- Serverless Framework CLI

## Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd impactboard-serverless
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Initialize the database:
```bash
npx prisma generate
npx prisma db push
```

5. Seed the database with sample data:
```bash
npx prisma db seed
```

## Development

Run the project locally:
```bash
npm run dev
```

## Deployment

Deploy to AWS:
```bash
npm run deploy
```

## API Endpoints

### Events
- GET `/api/events` - List events (supports featured, upcoming, popular filters)
- GET `/api/events/{eventId}` - Get event details
- POST `/api/events/{eventId}/register` - Register for an event
- POST `/api/events/{eventId}/unregister` - Unregister from an event

### Search
- GET `/search/events` - Search events by location, date, time, and category

### User
- GET `/api/user/events` - Get user's registered events
- GET `/api/user/profile` - Get user profile

## Rate Limiting

All endpoints are protected by rate limiting:
- 100 requests per minute by default
- Configurable via environment variables

## Authentication

The application uses AWS Cognito for authentication. Protected endpoints require a valid JWT token in the Authorization header.

## Database Schema

The database schema includes the following main entities:
- User
- Coach
- Event
- TimeSlot
- EventRegistration
- EventInvitation

For detailed schema information, see `prisma/schema.prisma`.


serverless deploy --stage dev --verbose