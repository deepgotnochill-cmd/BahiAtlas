# Bahi Atlas

Bahi Atlas is an INR expense workspace for students and young professionals. Record a metro fare, check how much of a food budget remains, or schedule the next PG rent payment. The interface pairs matte-black surfaces with glossy graphite and brushed titanium accents, original engraved ledger artwork, and responsive charts.

The name pairs *bahi*, an Indian account book, with *atlas*, a collection of maps. It describes the two jobs of a personal ledger: keeping a record and helping you find your way through the month.

## Run the full application

Use Node.js 22.18+ and PostgreSQL 16. Docker Compose starts a local database, or you can use an existing PostgreSQL connection. Run commands from the directory containing package.json.

1. Copy `.env.example` to `.env`. On PowerShell use `Copy-Item .env.example .env`. On macOS, Linux, or Codespaces use `cp .env.example .env`.
2. Generate a unique session secret with `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"` and set `NEXTAUTH_SECRET` to the result. Keep this value private.
3. Start PostgreSQL with `docker compose up -d`. The supplied DATABASE_URL targets the local development container. Set your own URL if using managed PostgreSQL.
4. Run `npm install`, then `npm run db:migrate` and `npm run dev`.
5. Open http://localhost:3000 and create an account. Each new account starts empty. In Codespaces forward port 3000, set NEXTAUTH_URL to the exact forwarded HTTPS origin, and restart Next.js.

## Browser ledger and GitHub Pages

Visitors start with an empty ledger. Transactions, budgets and schedules appear only after a visitor creates them. The browser edition stores records locally on that device. Clearing browser site data removes those records. Export CSV from Transactions to keep a copy. The full-stack edition uses private accounts and PostgreSQL.

Open the included ExpenseIQ-Preview.html for the self-contained preview. To rebuild it, run `node scripts/build-demo.mjs`. The Pages workflow publishes this file as index.html. Its links and assets work under the repository path without a domain or CDN. In GitHub Settings → Pages, select GitHub Actions as the build source, then push to main or run the Pages workflow. GitHub Pages serves the browser edition. Deploy the Next.js app separately to enable sign-in and cross-device access.

## Workspace

| Page | What you can do |
| --- | --- |
| Dashboard | See total spent, budget remaining, recent entries, trend, category split, and insights. |
| Transactions | Create, view, edit, delete, and search by title, category, payment, note, or location. Filter by month and category. Export the displayed rows. |
| Analytics | Compare six months, categories, weekly totals, and actual spend against limits. |
| Budgets | Set an overall monthly limit or individual category limits. Edit or remove them at any time. |
| Recurring expenses | Schedule weekly or monthly entries. Edit a rule or delete it to stop future postings. |
| Settings | Update the display name, inspect account email and currency, or sign out. |

Amounts use integer paise in PostgreSQL. Dates are calendar days. India time determines the current day, and a selected month is independent of the browser timezone. Weekly bars group days 1–7, 8–14, and so on. The last-seven-days insight is a rolling window. The month-end estimate extrapolates recorded spending through the current day across the number of calendar days in the month. For completed months it shows the actual total. A missing budget displays as unset.

Recurring rules catch up when an authenticated user opens a workspace or reloads ledger data. A January 31 monthly payment clamps to February’s last day and resumes on March 31. A database transaction locks due schedules before advancing them. A unique occurrence key provides a second duplicate guard. Deleting a posted expense does not rewind a schedule. No scheduler needs to stay online.

## Before I spend

On the current month's dashboard, enter a possible purchase to see the daily amount remaining through month end. The estimate deducts all recorded expenses and upcoming recurring payments from the overall budget, then divides the remainder across the days left, including today. A negative result shows the shortfall. Trying an amount never creates a transaction.

The landing cover has three keyboard-selectable views linking to transactions, recurring payments, and the planner. The developer section includes Deep’s portrait and an optional motion reference with native playback controls. GitHub Pages serves the footage on demand. The downloadable preview embeds the media for offline use.

## Implementation

- Next.js App Router and TypeScript serve the landing page, authentication screens and protected routes.
- Auth.js (NextAuth v4 credentials provider) issues session cookies. Password hashes use salted scrypt. The server derives the user ID from the session on every private request. Database attempt counters limit repeated authentication by email and source. Expired counters are pruned. Set TRUSTED_CLIENT_IP_HEADER only when your ingress replaces that header with the verified single client IP. Without it, source limits are shared across the deployment.
- Prisma owns the PostgreSQL schema and checked-in SQL migration. Mutation payloads are validated with Zod. Foreign record identifiers are scoped to the signed-in user. Registration and ledger writes check the request origin.
- Tailwind, reusable shadcn-style Button, Radix dialog, Lucide icons, Framer Motion, and Recharts power the private interface. Dialogs support keyboard dismissal and focus management. Motion respects reduced-motion preferences.
- lib/finance.ts contains amount parsing, calendar arithmetic, report generation, CSV quoting and empty-ledger initialization. public/showcase contains the dependency-free browser ledger. Its calculations are generated from the same TypeScript functions.
- components/ contains the private workspace, charts, transaction editor, and authentication form. app/api contains the server entry points. prisma/ contains the schema and migration.

## Verify and deploy

Run `npm test` for finance regression tests and `npm run typecheck` for application types. `npm run build` builds a deployable Next.js server. Start it with `npm start`. The GitHub Actions workflow creates an isolated PostgreSQL database, builds and starts the server, and exercises registration, sign-in, ownership checks, mutations and concurrent recurring catch-up. To run the HTTP checks locally, start a server against a disposable database and run `node tests/accounts.integration.mjs`. This creates test users.

Deploy the full app to a Node-capable Next.js host, such as Vercel, with a managed PostgreSQL database. Configure DATABASE_URL, a stable NEXTAUTH_SECRET, and NEXTAUTH_URL matching the production HTTPS origin. Use `npm run db:migrate` once per release against that database before starting the new app. For a pooled provider, run migrations with its direct database connection. Commit the package-lock.json generated by the first connected npm install and use npm ci in CI afterward. Apply the hosting provider’s edge abuse limits to registration and sign-in. The static dist directory can be hosted separately for the browser ledger.

Built for Deep Datta Chaudhury’s portfolio.