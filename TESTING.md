# Testing guide

Run these commands from the repository root in PowerShell.

## Backend API and authentication tests

```powershell
npm --prefix .\bazaard-backend test
```

The Node test runner starts the Express app on an ephemeral local port. Database calls are stubbed, and external services such as Cloudinary, Razorpay, and SerpApi are mocked in tests; no production data or external API credits are used.

## Frontend tests, lint, and build

```powershell
npm --prefix .\bazaard-frontend test
npm --prefix .\bazaard-frontend run lint
npm --prefix .\bazaard-frontend run build
```

Frontend tests run with Vitest and jsdom. The build performs the TypeScript project check before bundling.

## Manual backend startup check

For an actual database connectivity and startup check, ensure `bazaard-backend\.env` contains the required local configuration, then run:

```powershell
npm --prefix .\bazaard-backend run dev
```

The server checks the configured database before listening. The API health endpoint is `http://localhost:5001/` by default. Stop the development server with `Ctrl+C`.

## Test boundaries

Automated tests validate route behavior and transaction decisions with mocks; they do not apply migrations, write to a live database, or make paid/external API requests. The AI listing route is covered for missing-photo validation; successful AI generation requires separate testing with a configured provider.
