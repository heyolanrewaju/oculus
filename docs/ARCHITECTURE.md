# Architecture

This document describes how Oculus is put together today: what runs, where data lives, how notifications flow, and which parts are still scaffolding. For setup instructions, see the [README](../README.md).

## Purpose and scope

Oculus is a Telegram bot for token-launch and DEX-event tracking. Users configure everything through Telegram buttons and commands. The only notification pipeline that is currently complete is the token tracker: CoinGecko onchain WebSocket events are matched against stored trackers and delivered as Telegram messages.

Alert rules can be configured and stored, but they are not evaluated and no alert notifications are sent. Several packages exist as starting points for future work and are marked as such below.

## Monorepo map

| Workspace | Path | Responsibility |
| --- | --- | --- |
| `@oculus/bot` | `apps/bot` | Telegram bot, feature middleware, CoinGecko client, tracker watcher, database services, monitors. Bundled with Vite+ (`vp pack`). |
| `@oculus/db` | `packages/db` | Drizzle schema, libSQL client, local file path resolution, Drizzle Kit config. |
| `@oculus/shared` | `packages/shared` | Zod-validated environment, chain catalog, Pino logger, queue helper. |
| `@oculus/engine` | `packages/engine` | Placeholder signal scoring. Not used by the bot. |
| `@oculus/blockchain` | `packages/blockchain` | Placeholder Starknet provider and listener stub. Not used by the bot. |

The bot depends on all four internal packages. Shared depends on no internal packages; `db`, `engine`, and `blockchain` depend on shared. Internal packages are consumed from source during development and bundled into the bot output for deployment.

`apps/www` exists but is empty and is not a workspace with a package manifest.

## Bot runtime flow

1. `apps/bot/src/index.ts` creates the bot with `createBot()` and starts long polling. When Telegram reports the bot is running, it calls `watcher.start(bot.api)`.
2. `apps/bot/src/bot.ts` registers middleware in this order:
   - **User seeding** — `db.seed(ctx)` creates or fetches the user by chat ID and ensures the user has a row for every chain in the shared catalog. This runs on every update.
   - **Session** — grammY multi-session with separate `alerts` and `trackers` conversation state, held in memory.
   - **Command cleanup** — slash commands sent by users are deleted after the update is handled.
   - **Feature composers** — `start`, `help`, `chains`, `settings`, `networks`, `alerts`, `trackers`.
   - **Unknown fallback** — handles anything not matched above.
3. Each feature lives under `apps/bot/src/middlewares/<feature>/`. Commands and callback queries are routed inside the composer, with message views and keyboards kept in `views.ts`. The alerts and trackers features also keep interactive step state in the session and navigate with routers.

The bot uses a single process. Sessions are lost on restart and cannot be shared between instances.

## Data layer

`packages/db/src/schema.ts` defines five tables using SQLite types through Drizzle:

- **`users`** — one row per Telegram chat, keyed by the numeric ID stored in `chat_id` (unique). Includes `is_muted` and `created_at`.
- **`chains`** — per-user chain rows seeded from the catalog, holding display name, logo, CoinGecko ID, and an `is_enabled` flag. Unique per user and name, and per user and CoinGecko ID.
- **`tokens`** — records contract addresses per chain. Unique per chain and address. No service reads or writes this table yet.
- **`alerts`** — per-user, per-chain rules with a metric `name`, `is_enabled`, optional `minimum` and `maximum`, and timestamps. Unique per user, chain, and name.
- **`trackers`** — per-user tracker rules with a `type`, a CoinGecko `network` ID, a JSON array of `events`, an `is_enabled` flag, and timestamps.

All child tables reference `users.id` or `chains.id` with cascade deletes. The bot accesses tables only through the service classes in `apps/bot/src/services/db/`.

The libSQL URL comes from `TURSO_DATABASE_URL`. Relative `file:` URLs are resolved against the monorepo root by `packages/db/src/url.ts`, so `file:dev.db` always refers to the same file no matter which workspace starts the process. A remote Turso URL is used unchanged.

## Alerts

The alerts feature lets a user pick a chain and configure rules for Market Cap, Liquidity, 24H Volume, and Holders. Each rule is stored in the `alerts` table with a toggle and optional bounds; bounds are entered as plain replies in a guided flow and validated as numbers.

There is no alert evaluation worker. Rules are not compared against live or historical metrics, and nothing sends an alert message. Contributors adding this pipeline should decide where evaluation runs, how thresholds are evaluated against metric windows, and how duplicate notifications are avoided before building on the existing storage.

## Trackers

Trackers are the complete end-to-end path:

1. A user creates a tracker in `/trackers` by choosing a network. It starts enabled with `dex_new` selected by default and can listen for `dex_new` and `launchpad_graduated`. The UI limits a user to two tracked networks (`MAX_TRACKED_CHAINS`).
2. Tracker mutations call `watcher.sync()`.
3. `apps/bot/src/services/watchers/index.ts` loads all trackers, keeps the enabled token trackers, and collects their networks and normalized events. If there are no networks, it closes any active subscription. Otherwise it builds a subscription key from the sorted networks and events; if the key is unchanged it does nothing, and if it changed it replaces the subscription.
4. A subscription is a CoinGecko onchain WebSocket stream for new tokens (`coingecko.ws.onchain.tokens.getNewToken`). A tracker with an empty event list contributes all supported events. If no events are collected at all, the watcher falls back to all supported events.
5. Each incoming `NewTokenUpdate` is checked for a supported event type. The watcher loads enabled trackers for the update's network and keeps those whose normalized events are empty or include the event.
6. For each matching tracker, the update is formatted once as HTML with a link keyboard including a copy-contract-address button, then sent to the tracker owner's chat. Send failures are logged per tracker and do not stop other deliveries.

The subscription covers all networks and events needed by all users in one stream. Delivery filtering is per tracker. Subscriptions are process-local: they are created at startup and refreshed when tracker settings change, not persisted or resumed independently.

## External integrations

- **CoinGecko** (`apps/bot/src/services/coingecko`) — generated REST API client with separate demo and Pro clients, plus WebSocket helpers for price, pools, tokens, and onchain data. Trackers use the onchain new-token stream.
- **Chain catalog** (`packages/shared/src/chains.ts`) — the canonical list of chain names, logos, and CoinGecko IDs. It drives the seeded `chains` rows and the `/networks` screen.
- **EVM monitors** (`apps/bot/src/services/monitor`) — viem-based factory event listeners for Base and Arbitrum (`PoolCreated` and `PairCreated`) that would emit new pool/token records. They are instantiated through a `Monitor` singleton, but the bot entry point does not start them, and no alert code consumes their output.
- **Alchemy** — required API key in the environment schema, intended for the EVM RPC/WebSocket providers used by the monitors.

## Scaffolding and known limitations

These parts exist in the repository but are not functional features:

- `packages/engine` contains a single `calculateSignalScore` placeholder with hardcoded thresholds and a comment marking unfinished work. It is not imported by the bot.
- `packages/blockchain` exports a Starknet provider initialized from a `STARKNET_RPC_URL` variable that is not part of the validated environment schema, and a listener function that only logs. It is not imported by the bot.
- `apps/bot/src/app.ts` defines an echo WebSocket server on port 4000. Nothing imports it, and `PORT` in the environment schema is unrelated to it.
- The `tokens` table is unused.
- Alerts have storage and UI only; no evaluator or sender exists.
- Monitors for Base and Arbitrum are not started by the bot entry point.
- The tracker watcher is in-memory and assumes a single bot process.
- There is no automated test coverage of the bot's Telegram flows.

## Where to change things

| Change | Primary files |
| --- | --- |
| Add or edit a bot command | `apps/bot/src/middlewares/<feature>/commands.ts`, `views.ts`, and the feature's `composer.ts` |
| Add or change a tracker event | `apps/bot/src/services/watchers/constants.ts`, CoinGecko WebSocket types under `apps/bot/src/services/coingecko/ws/`, and notification formatting in `apps/bot/src/services/watchers/views.ts` |
| Add a chain | `packages/shared/src/chains.ts`; existing users are seeded with new chains on their next update |
| Add an alert metric | Alert middleware under `apps/bot/src/middlewares/alerts/` for the UI and rule validation, plus any future evaluator |
| Change the database schema | `packages/db/src/schema.ts`, then `yarn db:generate`; update services in `apps/bot/src/services/db/` |
| Add an environment variable | `packages/shared/src/env.ts` and the README variable table |
| Change tracker matching or delivery | `apps/bot/src/services/watchers/index.ts` and `apps/bot/src/middlewares/trackers/router.ts` for resync triggers |
