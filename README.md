# Oculus

Oculus is a multi-chain Telegram bot for watching new token launches and DEX events. It lets each user choose which chains are active, configure alert threshold rules, and subscribe to trackers that notify them when tokens appear on a DEX or graduate from a launchpad.

## Table of Contents

- [Features](#features)
- [Bot commands](#bot-commands)
- [Repository layout](#repository-layout)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Environment variables](#environment-variables)
- [Local setup](#local-setup)
- [Scripts](#scripts)
- [Production notes](#production-notes)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [Security](#security)
- [License](#license)

## Features

- **Chain selection** — every new user is seeded with the full chain catalog, and can enable or disable individual chains. Disabled chains are hidden from other pickers.
- **Token trackers** — watch a network and get Telegram notifications for supported onchain events:
  - New token on a DEX (`dex_new`).
  - Token graduating from a launchpad to a DEX (`launchpad_graduated`).
  - You can track up to two networks at a time. A tracker with no events selected listens to all supported events.
  - Notifications include the event, token name and symbol, network, contract address, and time, plus a copy-contract-address button.
- **Alert rule configuration** — per-chain rules for Market Cap, Liquidity, 24H Volume, and Holders, each with an on/off toggle and optional minimum and maximum thresholds.
- **Networks reference** — lists the networks linked to your account and lets you copy their CoinGecko network IDs.
- **Settings hub and in-bot help** — every feature is reachable from `/settings`, and `/help` explains each screen step by step.

> **Status:** Tracker notifications are live. Alerts are currently **configuration only**: rules are stored per user and chain, but threshold evaluation and alert delivery are not implemented yet.

## Bot commands

| Command | What it does |
| --- | --- |
| `/start` | Opens the main menu with links to Settings and Help. |
| `/settings` | Opens the settings hub for alerts, chains, trackers, and networks. |
| `/help` | Opens the guided help menu. |
| `/chains` | Enables or disables chains for your account. |
| `/networks` | Shows linked networks and copies their CoinGecko IDs. |
| `/alerts` | Configures per-chain threshold rules. |
| `/trackers` | Creates, toggles, configures, and deletes token trackers. |

## Repository layout

This is a Yarn workspaces monorepo:

```text
apps/
  bot/                grammY Telegram bot, CoinGecko client, trackers, monitors
packages/
  db/                 Drizzle ORM schema and libSQL client
  shared/             Environment validation, chain catalog, logger, queue
  engine/             Signal-scoring scaffold
  blockchain/         Starknet provider scaffold
```

`apps/www` is currently an empty placeholder and is not part of the running system.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the runtime flow, data model, and known gaps.

## Architecture

`apps/bot` is a single long-running Node.js process. On startup it creates the grammY bot, seeds the user and their chain list for each update, and starts the tracker watcher. The watcher reads enabled trackers from the database, opens one CoinGecko onchain WebSocket subscription for the networks and events in use, and sends a Telegram message to each matching user when an event arrives.

Data is stored in libSQL (local SQLite file or remote Turso) through Drizzle. Configuration is read from a root `.env` file validated with Zod at import time.

## Prerequisites

- A current Node.js LTS release.
- Yarn 4.19.0, managed through Corepack (`corepack enable`).
- A Telegram bot token from [@BotFather](https://t.me/BotFather).
- A CoinGecko API key (demo and/or Pro, depending on the endpoints you use) and an Alchemy API key, both required by the environment schema.

## Environment variables

Create a `.env` file in the repository root. Variables are validated in `packages/shared/src/env.ts`, and the root `.env` is loaded relative to the monorepo root, so you do not need to place copies in each workspace.

| Variable | Required | Purpose |
| --- | --- | --- |
| `TELEGRAM_BOT_TOKEN` | Yes | Bot token used to connect to Telegram. |
| `TURSO_DATABASE_URL` | Yes | libSQL connection string. Use `file:dev.db` for a local database or a `libsql://…` URL for Turso. |
| `TURSO_AUTH_TOKEN` | Remote Turso only | Auth token for a remote Turso database. Not needed for local files. |
| `ALCHEMY_API_KEY` | Yes | Alchemy API key for EVM RPC/WebSocket access. |
| `COINGECKO_PRO_API_KEY` | Yes | CoinGecko Pro API key. |
| `COINGECKO_DEMO_API_KEY` | Yes | CoinGecko Demo API key. |
| `PORT` | No | Defaults to `3000`. Defined in the environment schema but not used by the bot entry point. |

Start from the committed template and replace the placeholder credentials with your own:

```bash
cp .env.example .env
```

`.env` is gitignored. Never commit real credentials or tokens.

## Local setup

1. Install dependencies from the repository root:

   ```bash
   corepack enable
   yarn install
   ```

2. Copy `.env.example` to `.env` in the repository root, then fill in your credentials as described above. The template already sets `TURSO_DATABASE_URL=file:dev.db` for local development.

3. Create the database tables:

   ```bash
   yarn db:push
   ```

   A relative `file:` URL is resolved against the repository root (`packages/db/src/url.ts`), so `file:dev.db` always points to `dev.db` at the root regardless of which workspace runs the command. The file is gitignored.

4. Start the bot in watch mode:

   ```bash
   yarn dev
   ```

   This runs `vp pack --watch` for `apps/bot` and restarts the bundled bot on each successful build.

5. Open your bot in Telegram and send `/start`. Use `/help` to explore the features.

When you change the Drizzle schema, use `yarn db:generate` to produce migration files, then apply them with `yarn db:push` for local development.

## Scripts

Root scripts:

| Script | Description |
| --- | --- |
| `yarn dev` | Runs the bot in watch mode (`@oculus/bot dev`). |
| `yarn build` | Runs `build` in every workspace that defines it. |
| `yarn test` | Runs `test` in every workspace that defines it. |
| `yarn db:push` | Pushes the Drizzle schema to the configured database. |
| `yarn db:generate` | Generates Drizzle migration files. |

`@oculus/bot` scripts (run with `yarn workspace @oculus/bot <script>`):

| Script | Description |
| --- | --- |
| `dev` | Bundle in watch mode and restart the bot on success. |
| `build` | Bundle the bot to `dist/index.mjs`. |
| `start` | Run the built bundle with Node. |
| `test` | Run the bot test suite with `vp test`. |
| `check` | Run `vp check`. |

## Production notes

Build and start the bot from the repository root:

```bash
yarn build
yarn workspace @oculus/bot start
```

Keep the following in mind:

- Run **one instance per bot token**. Tracker subscriptions and Telegram sessions are held in memory in a single process; a second instance would race on the same updates and may conflict on polling.
- The database can be a local SQLite file for a single host or a remote Turso database. Set `TURSO_AUTH_TOKEN` when using Turso.
- Provide the root `.env` alongside the deployed artifact, or inject the same variables through your process environment.
- The repository does not include container or hosting configuration.

## Troubleshooting

- **Startup fails with an environment validation error** — one of the required variables from the table above is missing or empty. Check the root `.env` file, not a workspace-local one.
- **Database tables are missing** — run `yarn db:push` after configuring `TURSO_DATABASE_URL`. For local files, confirm where `dev.db` was created; relative paths resolve from the repository root.
- **No notifications arrive** — the watcher only opens a CoinGecko subscription when at least one enabled tracker exists. Create a tracker with `/trackers`, make sure it is on, and confirm its network and event selection. Check the logs for tracker subscription and notification errors.
- **Alert rules do not notify** — expected at this stage. Alert evaluation and delivery are not implemented; only rule configuration is available.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup expectations, checks to run, and pull request guidance.

## Security

Please report vulnerabilities privately as described in [SECURITY.md](SECURITY.md). Do not open a public issue containing vulnerability details or secrets.

## License

Licensed under the [MIT License](LICENSE).
