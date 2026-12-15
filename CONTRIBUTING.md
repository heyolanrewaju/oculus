# Contributing to Oculus

Thanks for your interest in improving Oculus. This guide covers how to set up the project, what to check before opening a pull request, and what reviewers expect.

## Reporting bugs and proposing features

Use [GitHub Issues](https://github.com/heyolanrewaju/oculus/issues) to report bugs and propose features. Include:

- What you expected to happen and what happened instead.
- The bot command or flow involved, for example `/trackers` → add tracker → toggle.
- Relevant log lines with tokens, API keys, chat IDs, and database URLs removed.

For security vulnerabilities, do **not** open a public issue. Follow [SECURITY.md](SECURITY.md).

## Development setup

The full setup is in the [README](README.md#local-setup). In short:

1. Run `corepack enable` and `yarn install` from the repository root.
2. Copy `.env.example` to a root `.env` file and fill in your own credentials. The template defaults to `TURSO_DATABASE_URL=file:dev.db` for local development.
3. Run `yarn db:push` to create the local tables.
4. Run `yarn dev` and test your bot from Telegram.

## Repository conventions

- The project is a Yarn workspaces monorepo. Application code lives in `apps/*`, shared libraries in `packages/*`.
- Internal packages are imported by their workspace name, for example `@oculus/db` or `@oculus/shared`. The bot app also uses the `@/` alias for its own `src` tree.
- Bot features are organized as composers under `apps/bot/src/middlewares/<feature>/`, typically split into `commands.ts`, `callbacks.ts`, `views.ts`, `router.ts`, and `composer.ts`.
- Database access goes through the service classes in `apps/bot/src/services/db/`, not through raw queries in handlers. Schema changes belong in `packages/db/src/schema.ts`, followed by `yarn db:generate`.
- Environment variables are declared in `packages/shared/src/env.ts`. If you add one, update the variable table in the README.

## Checks before submitting

Run these from the repository root:

```bash
yarn build
yarn workspace @oculus/bot check
yarn workspace @oculus/bot test
```

The automated test suite is currently minimal, so passing checks are not enough on their own. For any change that touches Telegram flows, verify the affected screens manually. Useful smoke checks:

- `/start` and `/help` render and their buttons navigate correctly.
- A chain can be enabled and disabled with `/chains`, and the change is reflected in pickers.
- A tracker can be created, toggled, have its events changed, and be deleted with `/trackers`.
- An alert rule can be added, toggled, and given minimum and maximum values with `/alerts`.
- Notifications still arrive for an enabled tracker on a tracked network when relevant.

Note that alert evaluation is not implemented yet, so alert changes can only be verified at the configuration level.

## Pull request guidance

- Keep pull requests focused on one change. Separate refactors from behavior changes.
- Describe user-visible changes and list the manual checks you performed.
- Include screenshots or short recordings for changes to bot screens, keyboards, or notifications.
- Never include `.env`, `dev.db`, API keys, bot tokens, or personal chat data in a commit.
- Add or update tests when the change has a clear unit-testable surface, such as formatting, event normalization, or database services.
- Update [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) when you change module boundaries, data flow, or the schema, and update the README when you change setup, scripts, commands, or environment variables.

## Code license

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
