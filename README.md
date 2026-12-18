# DPV Transportation Operations Dashboard

A web application for managing transportation trips and monitoring operational performance. Built as part of the DPV Transportation technical assessment.

## Tech Stack

- **Framework:** Next.js with React
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **HTTP Client:** Axios
- **Charts:** Recharts
- **Backend:** Express.js REST API
- **Authentication:** JWT-based authentication

## Features

- Login for Admin and Viewer accounts.
- Dashboard displaying total trips, completed trips, revenue, operating expenses, and profit.
- Revenue-by-route chart.
- Trip records with status filtering.
- Trip creation and status updates for Admin users.
- Read-only access for Viewer users.
- Navigation between Dashboard and Trips pages.
- Session-based login persistence using browser `sessionStorage`.

## Prerequisites

- Node.js and npm
- The DPV Transportation backend API running locally
- A configured PostgreSQL database with migrations and seed data applied through the backend

## Getting Started

### 1. Clone the repository

```bash
git clone <YOUR_FRONTEND_REPOSITORY_URL>
cd <YOUR_FRONTEND_DIRECTORY>
```

Replace the placeholders with your repository URL and directory name.

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the frontend project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

Update the URL if your backend API runs at a different address.

### 4. Start the development server

```bash
npm run dev
```

Open the application at:

http://localhost:3000

Ensure the backend API is running and accessible before using the application.

## Test Accounts

Use the following accounts when the backend has been seeded:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Admin123!` |
| Viewer | `viewer@example.com` | `Viewer123!` |

These credentials are intended for local assessment testing only.

## Role Permissions

| Feature | Admin | Viewer |
|---|---|---|
| View dashboard | Yes | Yes |
| View trips | Yes | Yes |
| Filter trips | Yes | Yes |
| Create trips | Yes | No |
| Update trip statuses | Yes | No |

Permissions are enforced by the backend API. Hiding controls in the frontend is not the security boundary.

## Authentication

After a successful login, the frontend stores the returned JWT and user information in browser `sessionStorage`. Axios attaches the token to authenticated API requests using the `Authorization: Bearer <token>` header.

The login guard redirects users who already have a stored token to the dashboard. Logging out clears the stored session information.

**Security note:** Browser `sessionStorage` is used as a simplification for this assessment. A production application should consider an HTTP-only cookie-based authentication design and additional protections against token theft.

## Dashboard Calculations

The dashboard displays trip counts and financial metrics. Revenue, operating expenses, and profit are calculated from completed trips only.

**Profit = Total Revenue − Total Operating Expenses**

The revenue-by-route chart visualizes revenue aggregated by route for completed trips.

## Validation and Error Handling

The frontend displays API errors when login, trip creation, or status updates fail. The backend remains responsible for validating input and enforcing permissions.

## Build

To create a production build:

```bash
npm run build
```

To run the production build locally after building:

```bash
npm run start
```

## AI Assistance Disclosure

**AI tools used:** OpenAI and Claude (Anthropic).

Both AI tools were used for frontend and full-stack development assistance, including React and Next.js implementation guidance, debugging, authentication flow review, input-validation guidance, and documentation.

Suggestions were reviewed and tested before being incorporated into the application.

### Example of an AI-Assisted Issue and Fix

During frontend development, initializing a date field with `new Date()` caused a React hydration mismatch. The field was changed to initialize with an empty value and receive its date after the component mounted.

This ensured that the initial server-rendered output matched the browser's initial render and resolved the hydration issue.

## Notes

- The frontend and backend are maintained in separate repositories.
- The backend must be configured and running for authentication, trip management, and dashboard data to work.
- Test credentials are for assessment purposes only.
