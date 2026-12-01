# Contributing to Bahi Atlas

Thank you for taking an interest in Bahi Atlas.

The product is evolving through thoughtful development, practical feedback and careful engineering.

## Getting started

Read the following before proposing substantial changes:

- [Product vision](docs/VISION.md)
- [Brand identity](docs/BRAND.md)
- [Technical architecture](docs/ARCHITECTURE.md)
- [Product roadmap](docs/ROADMAP.md)

## Development process

1. Discuss substantial changes through a GitHub issue.
2. Create a focused development branch.
3. Keep changes small and understandable.
4. Follow existing application conventions.
5. Add relevant tests.
6. Update affected documentation.
7. Submit changes for review.

## Verification

Run the relevant checks before submitting changes:

    npm test
    npm run typecheck
    npm run build

Account integration tests must use a disposable test database.

## Engineering expectations

- Protect account boundaries.
- Preserve monetary calculation accuracy.
- Avoid unnecessary dependencies.
- Maintain accessible interactions.
- Use synthetic financial data in tests.
- Never commit credentials or private financial information.

## Design contributions

Follow the established Indian ledger-inspired identity.

Prioritise readable typography, meaningful motion and functional design over visual complexity.

## Contribution terms

Public repository visibility does not automatically grant unrestricted reuse rights.

Review any applicable repository licence and obtain permission where necessary.