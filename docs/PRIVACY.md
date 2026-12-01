# Privacy and Data Handling

## Overview

Bahi Atlas is designed to help people understand their personal finances while treating their financial information responsibly.

This document describes the current application architecture and intended data-handling practices. It is not a final legal privacy policy for a production service.

## Browser edition

The GitHub Pages edition stores ledger information in browser local storage.

Records may include:

- Transaction titles and amounts.
- Categories and transaction dates.
- Payment methods.
- Optional notes and locations.
- Budgets and recurring expenses.

Browser storage is not equivalent to encrypted financial storage.

Clearing browser site data may permanently remove records. Export transaction data before clearing storage or changing devices.

GitHub and the browser may independently process technical information.

## Full-stack edition

The full-stack application uses account authentication and PostgreSQL persistence.

The documented implementation includes password hashing, session-based identification and account-scoped database operations.

The operator of a hosted instance is responsible for its production data-handling practices, security configuration and retention policies.

## Financial information

Users should not enter:

- Banking passwords.
- UPI PINs.
- Card security codes.
- One-time passwords.
- Government identification numbers.
- Other sensitive credentials.

## Data portability

Transaction records can be exported as CSV files.

CSV exports should be stored and shared carefully because they may contain personal financial information.

A CSV transaction export is not necessarily a complete application backup.

## Product boundaries

Bahi Atlas currently focuses on expense management and financial awareness.

It is not a bank, payment processor or investment advisory service.

## Future privacy priorities

- Account recovery and deletion workflows.
- Improved data portability.
- Backup and restoration controls.
- Production privacy review.
- Clear retention and deletion policies.
- Infrastructure security review.

These are development priorities, not claims of completed capabilities.