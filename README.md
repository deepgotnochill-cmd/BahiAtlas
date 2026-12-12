<div align="center">

# bahi atlas.

**Every rupee has a story. Know yours.**

A modern personal finance ledger rooted in Indian bookkeeping traditions.

[Explore the product](https://deepgotnochill-cmd.github.io/BahiAtlas/) &nbsp; / &nbsp; [Development activity](https://github.com/deepgotnochill-cmd/BahiAtlas/commits/main/) &nbsp; / &nbsp; [Share feedback](https://github.com/deepgotnochill-cmd/BahiAtlas/issues)

![Status](https://img.shields.io/badge/status-in_active_development-34395e?style=flat-square)
![Checks](https://github.com/deepgotnochill-cmd/BahiAtlas/actions/workflows/check.yml/badge.svg)
![Origin](https://img.shields.io/badge/built_in-India-c19a57?style=flat-square)

</div>

---

## Pocket calendar

Open Dashboard or Analytics and pick a day on the paper calendar. Shading reflects recorded spending relative to the highest day in that month. A rust dot marks a scheduled bill. Day details keep posted transactions and upcoming occurrences separate. Use the arrow keys to move by day or week, or Home and End to jump to the first and last date.

Open **What changed this month?** to compare recorded spending and see the three largest category movements by absolute amount. The current month uses equal elapsed windows in both months, capped at the shorter month. Completed months use full totals. Comparisons require entries in both periods. The calendar does not post transactions or add sample records.


## Money, with meaning.

Moving to Delhi for college made me realise how quickly everyday expenses can become difficult to understand. Metro fares, food, rent, subscriptions and small purchases add up, often without us noticing.

Bahi Atlas grew out of that experience.

The idea is simple: managing money should feel intentional, approachable and personal, rather than overwhelming.

Bahi Atlas is being developed as an independent personal finance product, starting with the everyday financial needs of students and young professionals in India.

### The name

**Bahi** is inspired by the traditional Indian account book.

**Atlas** represents direction, discovery and understanding.

Together, they represent a ledger that does more than record numbers. It helps people understand where their money goes and plan where it should go next.

## The experience

| Capability | Purpose |
| :--- | :--- |
| Personal ledger | Record and organise everyday expenses. |
| Spending intelligence | Understand spending patterns and monthly trends. |
| Budgets | Set meaningful spending limits. |
| Recurring payments | Keep track of predictable financial commitments. |
| Purchase planner | Understand the impact of a purchase before making it. |
| Data export | Retain a portable CSV copy of transaction records. |
| Personal accounts | Maintain separate ledgers in the full-stack edition. |

## Two editions, one vision

| | Browser edition | Full-stack edition |
| :--- | :--- | :--- |
| Availability | GitHub Pages | Self-hosted application |
| Storage | Local browser storage | PostgreSQL |
| Authentication | Not required | Account-based |
| Cross-device access | No | Supported through a hosted server |

The public browser edition is an accessible starting point. The full-stack architecture provides the foundation for a more complete personal finance platform.

## Built differently

- Indian ledger-inspired design, with indigo, ivory and textile detailing.
- No fabricated transactions or pre-filled financial history.
- Shared financial calculations across the browser and full-stack editions.
- Integer-based monetary calculations for accuracy.
- Accessible interactions and reduced-motion support.
- Financial clarity over unnecessary complexity.

## Technology

| Layer | Technology |
| :--- | :--- |
| Application | Next.js, React, TypeScript |
| Interface | Tailwind CSS, Radix UI, Framer Motion |
| Analytics | Recharts |
| Backend | Next.js server routes |
| Database | PostgreSQL, Prisma |
| Authentication | NextAuth |
| Validation | Zod |
| Automation | GitHub Actions |


## Product documents

- [Product vision](docs/VISION.md)
- [Brand identity](docs/BRAND.md)
- [Product roadmap](docs/ROADMAP.md)
- [Changelog](CHANGELOG.md)
- [Release management](docs/RELEASES.md)
- [Technical architecture](docs/ARCHITECTURE.md)
- [Deployment guide](docs/DEPLOYMENT.md)
- [Privacy and data handling](docs/PRIVACY.md)
- [Security policy](SECURITY.md)
- [Contribution guidelines](CONTRIBUTING.md)

## Development status

Bahi Atlas is in active development.

The current focus is improving reliability, refining the product experience and building a sustainable foundation for future expansion.

Features may evolve as the product matures. The public browser edition should not be confused with a fully hosted financial service.

---

# Developer documentation

## Run the full application

Use Node.js 22.18+ and PostgreSQL 16. Docker Compose starts a local database, or you can use an existing PostgreSQL connection. Run commands from the directory containing package.json.

1. Copy `.env.example` to `.env`. On PowerShell use `Copy-Item .env.example .env`. On macOS, Linux, or Codespaces use `cp .env.example .env`.
2. Generate a unique session secret with `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"` and set `NEXTAUTH_SECRET` to the result. Keep this value private.
3. Start PostgreSQL with `docker compose up -d`. The supplied DATABASE_URL targets the local development container. Set your own URL if using managed PostgreSQL.
4. Run `npm install`, then `npm run db:migrate` and `npm run dev`.
5. Open http://localhost:3000 and create an account. Each new account starts empty. In Codespaces forward port 3000, set NEXTAUTH_URL to the exact forwarded HTTPS origin, and restart Next.js.

## Browser ledger and GitHub Pages

Visitors start with an empty ledger. Transactions, budgets and schedules appear only after a visitor creates them. The browser edition stores records locally on that device. Clearing browser site data removes those records. Export CSV from Transactions to keep a copy. The full-stack edition uses private accounts and PostgreSQL.

Open the included BahiAtlas-Preview.html for the self-contained preview. After `npm install`, run `node scripts/build-demo.mjs` to render the shared React cover and publishable `dist/pages/index.html`. The browser ledger runs without a React runtime. Google Fonts requires a connection on first load. In GitHub Settings → Pages, select GitHub Actions as the build source, then push to main or run the Pages workflow. GitHub Pages serves the browser edition. Deploy the Next.js app separately to enable sign-in and cross-device access.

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

The landing cover opens into a pocket calendar for the current month in India and a spending slip. Enter an amount to divide it across the remaining days, including today. The slip runs locally and does not create transactions. Opt in on the slip to include the browser ledger’s recorded amounts, budget and upcoming bills. Clear the checkbox to return to a blank preview. The portable file embeds the artwork and uses local font fallbacks offline.

## Implementation

- Next.js App Router and TypeScript serve the landing page, authentication screens and protected routes.
- Auth.js (NextAuth v4 credentials provider) issues session cookies. Password hashes use salted scrypt. The server derives the user ID from the session on every private request. Database attempt counters limit repeated authentication by email and source. Expired counters are pruned. Set TRUSTED_CLIENT_IP_HEADER only when your ingress replaces that header with the verified single client IP. Without it, source limits are shared across the deployment.
- Prisma owns the PostgreSQL schema and checked-in SQL migration. Mutation payloads are validated with Zod. Foreign record identifiers are scoped to the signed-in user. Registration and ledger writes check the request origin.
- Tailwind, reusable shadcn-style Button, Radix dialog, Lucide icons, Framer Motion, and Recharts power the private interface. Dialogs support keyboard dismissal and focus management. Motion respects reduced-motion preferences.
- lib/finance.ts contains amount parsing, calendar arithmetic, report generation, CSV quoting and empty-ledger initialization. public/showcase contains the dependency-free browser ledger. Its calculations are generated from the same TypeScript functions.
- components/ contains the private workspace, charts, transaction editor, and authentication form. app/api contains the server entry points. prisma/ contains the schema and migration.

## Verify and deploy

Run `npm run lint` for ESLint, `npm test` for finance and interface regression tests and `npm run typecheck` for application types. `npm run build` builds a deployable Next.js server. Start it with `npm start`. The GitHub Actions workflow creates an isolated PostgreSQL database, builds and starts the server, and exercises registration, sign-in, ownership checks, mutations and concurrent recurring catch-up. To run the HTTP checks locally, start a server against a disposable database and run `node tests/accounts.integration.mjs`. This creates test users.

Deploy the full app to a Node-capable Next.js host, such as Vercel, with a managed PostgreSQL database. Configure DATABASE_URL, a stable NEXTAUTH_SECRET, and NEXTAUTH_URL matching the production HTTPS origin. Use `npm run db:migrate` once per release against that database before starting the new app. For a pooled provider, run migrations with its direct database connection. Commit the package-lock.json generated by the first connected npm install and use npm ci in CI afterward. Apply the hosting provider’s edge abuse limits to registration and sign-in. The static dist directory can be hosted separately for the browser ledger.

---

## The builder

**Deep Datta Chaudhury**

Building at the intersection of software engineering, design and everyday problems.

Bahi Atlas is an independent product initiative, developed in India with a long-term vision for accessible personal finance.

[GitHub](https://github.com/deepgotnochill-cmd)

---

<div align="center">

**bahi atlas.**

Rooted in tradition. Designed for tomorrow.

Est. 2026

</div>
