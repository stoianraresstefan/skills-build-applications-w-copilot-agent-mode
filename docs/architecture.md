# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Keep route composition and HTTP calls in the existing React Router and shared API client. Each view renders API data and provides accessible loading, empty, and error states; keep domain rules out of components.
- Logic tier decision: Keep Express handlers thin and place validation, lookups, and domain behavior in the backend service layer. Return deliberate 4xx responses for invalid or missing resources, and do not expose Mongoose cast errors as 500 responses. Authentication is out of scope.
- Data tier decision: Use Mongoose schemas to enforce required fields, types, and references. Keep seed records deterministic and relational so the API and workout recommendations can be exercised consistently.
- Activity tracking approach: Validate activity type, minutes, and both ID formats; confirm the referenced user and team exist before creating a record. Compute points in the service from the submitted activity, set `occurredAt` on creation, and return created and listed records through the API contract.
- Team management approach: Require a non-empty name and return `400` when it is missing. Persist the submitted name and mascot with member references, and return teams with their members available to the presentation tier.
- Leaderboard approach: Sum activity points by team, sort totals from highest to lowest, and assign 1-based ranks in the returned entries.
- Workout suggestions approach: Find the user by email, use their fitness goal and recent activity to choose relevant suggestions, and include a reason for the first suggestion. Return a deliberate 4xx response when no user matches.

## Test plan

Run the focused contract for the tier being changed, then run both builds and all three contracts before considering the implementation complete. A failure in a focused check indicates a contract or behavior problem in that tier; build failures indicate TypeScript or bundling problems.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend` — failures indicate missing or incorrect schema fields, validation, types, or references.
- API command: `npm run test:api --prefix octofit-tracker/backend` — failures indicate endpoint, persistence, input-validation/status, points, ranking, or recommendation behavior does not match the API contract.
- Frontend command: `npm test --prefix octofit-tracker/frontend` — failures indicate incorrect API requests or rendering, or missing loading, empty, error, or accessible UI states.
- Backend build command: `npm run build --prefix octofit-tracker/backend` — failures indicate backend TypeScript errors.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend` — failures indicate frontend TypeScript or Vite build errors.

Baseline on the starter before implementation: the data contract had 4 failures and 1 pass (required validation was missing for users, teams, activities, and workouts); the API contract had 4 failures (activity/team routes returned `501` for invalid input, the leaderboard was empty, and the workout suggestion reason did not match); the frontend contract had 15 failures (API content and user-specific workout requests were not implemented, and route loading, empty, and error states were missing). The backend and frontend build commands have not been run as part of this baseline.
