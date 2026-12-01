# Release Management

## Versioning

Bahi Atlas uses Semantic Versioning for future releases:

MAJOR.MINOR.PATCH

- MAJOR: Breaking changes.
- MINOR: Backward-compatible features.
- PATCH: Backward-compatible fixes.

The package version currently starts at 1.0.0.

A package version does not automatically indicate that a production release has been published.

## Development workflow

1. Identify a problem or product improvement.
2. Implement and review the change.
3. Add or update relevant tests.
4. Update the changelog.
5. Verify the build.
6. Review privacy and security implications.
7. Publish a release when the milestone is ready.

## Commit conventions

Use short, descriptive commit messages.

Examples:

- feat: add savings goals
- fix: correct monthly budget calculation
- docs: update product roadmap
- refactor: simplify transaction validation
- test: cover recurring payment edge cases
- style: refine ledger typography
- chore: update development dependencies

## Release checklist

- [ ] Review all changes.
- [ ] Finance regression tests pass.
- [ ] Type checks pass.
- [ ] Production build succeeds.
- [ ] Account integration checks pass.
- [ ] Browser edition works correctly.
- [ ] Review mobile and accessibility behaviour.
- [ ] Update documentation and changelog.
- [ ] Confirm no credentials are committed.
- [ ] Verify deployment.
- [ ] Create the appropriate release tag.

## Release philosophy

Release when the product is ready, not simply because another version number is available.

Reliability matters more than release frequency.