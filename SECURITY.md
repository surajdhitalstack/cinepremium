# Security Policy

## Supported versions

Only the latest commit on `main` receives security fixes.

## Reporting a vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

Report privately to **surajdhital24@gmail.com** with:

- A description of the vulnerability and its impact
- Steps to reproduce or a proof of concept
- Affected files/endpoints and any relevant logs
- Your contact information for follow-up

You can expect an acknowledgement within 72 hours and a status update within 7 days. Please allow time for a fix before public disclosure.

## Scope

In scope:

- Authentication/authorization bypasses (user or admin)
- SQL injection or data exposure through the API
- Ticket/seat tampering or payment bypass logic
- Stored/reflected XSS or CSRF in the web app
- Secret leakage (`.env`, admin credentials, JWT secret)

Out of scope:

- Vulnerabilities in third-party dependencies without a practical exploit path (report upstream)
- Issues requiring physical access or compromised user devices
- The simulated payment gateway (no real payment processing occurs yet)
- Denial of service through brute-force load without a specific flaw

## Security notes for deployments

- Change `JWT_SECRET`, `ADMIN_PASSWORD`, and `ADMIN_EMAIL` from their development defaults.
- Use a least-privilege MySQL user instead of `root`.
- Serve over HTTPS and keep MySQL off the public internet.
- Never commit `.env` or real customer data; `tickets_backup.json` and `users.json` are legacy fixtures.
- The payment flow is currently simulated on the client. Do not process real payments until server-side gateway verification is implemented.
