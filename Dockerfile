FROM node:22.16.0-slim AS base

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

COPY . .

RUN pnpm install && \
    pnpm db:generate && \
    pnpm build

CMD ["sh", "-c", "pnpm db:deploy && pnpm start"]