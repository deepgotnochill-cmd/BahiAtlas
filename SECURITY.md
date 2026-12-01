# Security Policy

Personal financial information deserves careful protection.

## Supported versions

Security maintenance currently focuses on the latest development version of Bahi Atlas.

The product is in active development and has not undergone an independent security audit.

## Reporting a vulnerability

Please report potential security vulnerabilities privately through GitHub private vulnerability reporting, if enabled.

https://github.com/deepgotnochill-cmd/BahiAtlas/security

If private reporting is unavailable, contact the maintainer privately before disclosing technical details.

Do not publish credentials, personal financial records, authentication tokens or exploitable vulnerability details in public issues.

Include:

- A description of the vulnerability.
- The affected application edition.
- Steps to reproduce using synthetic data.
- Potential impact.
- Suggested mitigation, if available.

## Security priorities

- Account isolation.
- Authentication and session integrity.
- Input validation.
- Protection of financial records.
- Dependency maintenance.
- Responsible secret management.
- Secure deployment practices.

## Deployment responsibility

Production deployments require appropriate HTTPS configuration, protected environment variables, database security, backup procedures and operational monitoring.

The browser edition and full-stack edition have different security and persistence models.

See [Privacy and data handling](docs/PRIVACY.md).

## Responsible disclosure

Allow the maintainer a reasonable opportunity to investigate and address reported vulnerabilities before public disclosure.

Testing must not compromise other users or their financial information.