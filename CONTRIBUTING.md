# Contributing to CinePremium Nepal

Thanks for taking the time to contribute! This guide covers the workflow, coding conventions, and review expectations.

## Code of Conduct

By participating, you agree to uphold the [Code of Conduct](CODE_OF_CONDUCT.md). Report unacceptable behavior to the maintainer via a private channel or GitHub report.

## Getting started

1. Fork the repository and clone your fork.
2. Follow the [Getting started](README.md#getting-started) steps to install dependencies and create the MySQL database.
3. Create a branch from `main`:

   ```bash
   git checkout -b feat/short-description
   ```

4. Make your changes, then run checks before committing:

   ```bash
   npm run lint
   npm run build
   ```

## Reporting issues

- Search [existing issues](https://github.com/surajdhitalstack/cinepremium/issues) first to avoid duplicates.
- Use the bug report or feature request templates.
- Include steps to reproduce, expected vs. actual behavior, screenshots/logs, and your environment (OS, Node version, MySQL version).
- Never paste secrets, tokens, or production database dumps into issues.

## Pull request workflow

1. Keep PRs focused — one feature or fix per PR.
2. Write clear commit messages (imperative mood, e.g. `fix: prevent double seat booking`). [Conventional Commits](https://www.conventionalcommits.org/) prefixes are encouraged.
3. Link related issues in the PR description (`Closes #123`).
4. Ensure `npm run lint` and `npm run build` pass.
5. Add or update documentation (README, `docs/`) when behavior or setup changes.
6. Be responsive to review comments.

## Coding conventions

- **TypeScript** — avoid `any` in new code; extend shared types in `src/types.ts`.
- **React** — functional components and hooks; keep state in `App.tsx` unless it is local to a component. Follow existing Tailwind utility and neo-brutalist styling patterns.
- **Backend** — keep API routes in `server.ts` with parameterized SQL queries (`?` placeholders). Never interpolate user input into SQL.
- **Auth** — admin endpoints must use the `requireAdmin` middleware. Never expose admin credentials or `JWT_SECRET` to the client.
- **Database** — update `database/schema.sql` whenever you change table structure, and document migrations in the PR.
- **No secrets** — do not commit `.env`, API keys, tokens, or real user data. `.env.example` documents configuration.
- **Comments** — keep them minimal and only where the code is not self-explanatory.

## Project areas that need help

See the [Roadmap](README.md#roadmap--maintenance). Good first contributions include documentation fixes, UI polish, and adding tests for existing endpoints.

## License

By contributing, you agree that your contributions will be licensed under the [Apache License 2.0](LICENSE).
