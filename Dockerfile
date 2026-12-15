FROM node:24-bookworm-slim

ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable

WORKDIR /app

COPY package.json yarn.lock .yarnrc.yml ./
COPY apps/bot/package.json apps/bot/
COPY packages/blockchain/package.json packages/blockchain/
COPY packages/db/package.json packages/db/
COPY packages/engine/package.json packages/engine/
COPY packages/shared/package.json packages/shared/
RUN yarn install --immutable

COPY tsconfig.base.json ./
COPY apps/bot/tsconfig.json apps/bot/tsconfig.json
COPY apps/bot/vite.config.ts apps/bot/vite.config.ts
COPY apps/bot/src apps/bot/src
COPY packages/blockchain/tsconfig.json packages/blockchain/tsconfig.json
COPY packages/blockchain/src packages/blockchain/src
COPY packages/db/tsconfig.json packages/db/tsconfig.json
COPY packages/db/src packages/db/src
COPY packages/engine/tsconfig.json packages/engine/tsconfig.json
COPY packages/engine/src packages/engine/src
COPY packages/shared/tsconfig.json packages/shared/tsconfig.json
COPY packages/shared/src packages/shared/src
RUN yarn workspace @oculus/bot build

ENV NODE_ENV=production
WORKDIR /app/apps/bot
CMD ["node", "dist/index.mjs"]
