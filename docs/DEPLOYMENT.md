# Deployment Guide

Bahi Atlas supports two independent deployment models.

## Browser edition

Public preview:

https://deepgotnochill-cmd.github.io/BahiAtlas/

The browser edition uses local storage and does not require an application server or database.

### Build

    npm run demo:build

### GitHub Pages configuration

- Repository: deepgotnochill-cmd/BahiAtlas
- Branch: main
- Build source: GitHub Actions
- Workflow: .github/workflows/pages.yml
- Published directory: dist/pages

The workflow builds the browser edition, runs finance regression tests and publishes the generated website.

### Verification

- Confirm the Pages workflow succeeds.
- Open the published website.
- Verify static assets load correctly.
- Test transaction creation and editing.
- Test budgets and CSV export.
- Check mobile responsiveness.

## Full-stack edition

The full-stack application requires a Node-compatible hosting environment and PostgreSQL.

### Required environment variables

| Variable | Purpose |
| --- | --- |
| DATABASE_URL | PostgreSQL connection |
| NEXTAUTH_SECRET | Authentication session secret |
| NEXTAUTH_URL | Application origin |

Never commit production environment variables or credentials.

### Build and database preparation

    npm install
    npm run typecheck
    npm test
    npm run build
    npm run db:migrate
    npm start

Run migrations only against the intended database.

### Production readiness checklist

- [ ] HTTPS configured.
- [ ] Production database configured.
- [ ] Environment secrets protected.
- [ ] Database backups configured.
- [ ] Account isolation tested.
- [ ] Authentication and rate limits reviewed.
- [ ] Error monitoring configured.
- [ ] Recovery procedures documented.
- [ ] Privacy and security review completed.

## Legacy compatibility

Some internal identifiers retain the original ExpenseIQ name.

These identifiers may be associated with existing database volumes, development configuration or browser storage.

They should not be renamed without reviewing migration and compatibility requirements.

Repository renames may also affect browser storage because the current storage key includes the website path.

## Deployment status

The public browser edition and the full-stack application have separate deployment requirements.

A successful GitHub Pages deployment does not imply that a production full-stack service is running.

---

Bahi Atlas | Engineering Documentation