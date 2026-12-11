# BugTracker

BugTracker is a small issue-tracking app for creating, organizing, and tracking software bugs. It demonstrates a full-stack MERN workflow with authenticated accounts and user-specific issue data.

## Features

- Register and log in with email and password.
- Create, edit, and delete issues.
- Set an issue's priority and status.
- Search issues and filter by status or priority.
- View a status summary for your own issues.
- Validate API requests and prevent users from reading or changing another user's issues.

## Technology

- MongoDB and Mongoose
- Node.js and Express
- React, React Router, and Vite
- JWT authentication and bcrypt password hashing
- Vitest and Supertest for API tests

## Architecture

```text
client/ (React + Vite)
  -> Axios API client
server/ (Express REST API)
  -> JWT authentication and request validation
  -> Mongoose models
MongoDB
```

The server exposes `/api/auth` for registration and login, `/api/issues` for issue CRUD and filtering, and `/api/issues/stats` for status counts. Issue routes require a bearer token and scope issue data to the authenticated user.

## Prerequisites

- Node.js (LTS recommended) and npm
- MongoDB running locally, or a MongoDB Atlas connection string

## Setup and run

1. Configure the API:

   ```powershell
   cd server
   Copy-Item .env.example .env
   ```

   Edit `.env` in the `server` directory and set `MONGO_URI` and a private `JWT_SECRET`. Do not commit `.env`.

2. Install dependencies and start the API (in the `server` directory):

   ```powershell
   npm install
   npm run dev
   ```

3. In a second terminal, start the React app:

   ```powershell
   cd client
   npm install
   npm run dev
   ```

4. Open the local URL printed by Vite, register an account, and create an issue.

The API listens on port `5000` by default. `GET /api/health` returns a basic health response.

## Tests and build

Run API integration tests from `server`:

```powershell
npm test
```

The API tests use a separate local database named `bugtracker_test`; MongoDB must be running. The tests clear that database before running and drop it afterward, so do not point it at data you need to keep.

Check the client lint and production build from `client`:

```powershell
npm run lint
npm run build
```

## Demo

No hosted demo or captured screenshots are included yet. Add screenshots here after capturing the running application, and include a live demo link if you deploy it.

## Code0 development notes

The project workspace currently contains no completed Code0 activity log. Because the assessment requires actual Code0 use, record 3–5 activities you personally complete with the Code0 VS Code extension before submitting. For each, include the prompt/task, what Code0 contributed, what you independently checked (such as the relevant API behavior or test result), and the outcome. Do not present suggested activities or AI-generated notes as work already performed.

Suggested activities to complete and document:

1. Ask Code0 to explain the issue creation and authentication flow; verify its explanation against the route, middleware, controller, and model.
2. Ask Code0 to review issue filtering and status summary behavior; verify the API results and dashboard rendering.
3. Use Code0 to help add or improve a validation or API test; run the focused test and record the result.
4. Ask Code0 to inspect an error or edge case; reproduce it, validate the proposed fix, and document the result.

## Known limitations

- The application has no hosted deployment or demo URL configured.
- The API integration tests require a local MongoDB instance.
- This is an assessment-sized project; it does not include team roles, password reset, or production deployment configuration.
