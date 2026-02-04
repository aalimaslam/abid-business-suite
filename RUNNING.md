# How to Run Business Smart Suite

This guide provides steps to run the application on Windows and Linux.

## Prerequisites

- [Node.js](https://nodejs.org/) (v20 or later)
- [Docker](https://www.docker.com/) and [Docker Compose](https://docs.docker.com/compose/)
- [Git](https://git-scm.com/)

## Environment Setup

1. Clone the repository.
2. Create a `.env` file in the root directory based on `.env.example`.
3. Fill in the required environment variables:
   - `DATABASE_URL`: Your PostgreSQL connection string.
   - `REDIS_URL`: Your Redis connection string.
   - `OPENAI_API_KEY`: Your OpenAI API key.
   - `JWT_SECRET`: A secure random string for JWT signing.
   - `NEXT_PUBLIC_APP_URL`: The URL where the app will be hosted (e.g., `http://localhost:3000`).

## Running with Docker (Recommended)

This is the easiest way to run the application as it sets up the database and redis automatically.

### Linux / macOS / Windows (with WSL2)

```bash
# Start all services
docker compose up -d

# Run database migrations
docker compose exec app npx prisma migrate deploy

# Seed the database (optional)
docker compose exec app npx prisma db seed
```

### Windows (PowerShell/CMD)

```powershell
# Start all services
docker compose up -d

# Run database migrations
docker compose exec app npx prisma migrate deploy

# Seed the database (optional)
docker compose exec app npx prisma db seed
```

The application will be available at `http://localhost:3000`.

## Running Locally (without Docker)

If you prefer to run services manually:

1. Install dependencies:
   ```bash
   npm install
   ```

2. Ensure PostgreSQL and Redis are running and reachable via the URLs in your `.env`.

3. Setup the database:
   ```bash
   npx prisma generate
   npx prisma migrate dev
   npx prisma db seed
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## Default Credentials

If you seeded the database, you can use:
- **Username**: `admin`
- **Password**: `admin123`
