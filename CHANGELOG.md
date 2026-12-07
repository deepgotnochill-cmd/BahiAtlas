# Changelog

Notable changes to Bahi Atlas are documented here.

This project follows Semantic Versioning for future tagged releases and uses a human-readable changelog.

## Financial Decision Engine · 7 December 2026

- Preview a purchase against the current overall budget in both editions without saving a transaction.
- Review upcoming bills, compare daily allowances and try lower prices against an explained month-end estimate.
- Exclude identified recurring payments from everyday spending pace and skip already posted occurrences.

## Pocket calendar and workspace spacing

- Added an interactive daily ledger with scheduled-bill markers and a shortcut to the next payment in the selected month.
- Added month comparisons with category changes and elapsed-day matching.
- Updated spacing across the landing page, dashboard, tables and forms, including small screens.

## [Unreleased]

### Documentation

- Introduce product-first repository presentation.
- Establish product vision and brand guidelines.
- Document the long-term product roadmap.
- Introduce structured changelog and release management.

## Current baseline - 1.0.0

The following capabilities describe the existing application baseline. This entry is not a claim of a previously published GitHub release.

### Product

- Personal expense ledger with transaction management.
- Monthly and category-specific budgets.
- Spending analytics and financial insights.
- Weekly and monthly recurring expenses.
- Purchase affordability planner.
- CSV transaction export.
- Empty initial ledger without fabricated financial data.

### Design

- Transition from ExpenseIQ to Bahi Atlas.
- Indian bookkeeping-inspired visual identity.
- Indigo cloth-bound ledger and interactive paper leaves.
- Responsive workspace and reduced-motion support.
- Interactive landing experience.

### Engineering

- Next.js App Router and TypeScript architecture.
- PostgreSQL database with Prisma.
- NextAuth account authentication.
- Zod-based payload validation.
- Shared financial calculations.
- Account ownership checks.
- Finance regression and integration testing.

### Deployment

- Standalone browser edition.
- GitHub Pages publishing workflow.
- Full-stack application available for self-hosting.
- Repository renamed to BahiAtlas.

## Development history

See the Git commit history for individual implementation changes.

https://github.com/deepgotnochill-cmd/BahiAtlas/commits/main/

## Release history

Official tagged releases will be published here:

https://github.com/deepgotnochill-cmd/BahiAtlas/releases

---

Bahi Atlas | Est. 2026