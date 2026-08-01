FROM node:22.16.0-slim AS base

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

COPY . .

ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_BETTER_AUTH_URL
RUN : "${NEXT_PUBLIC_APP_URL:?NEXT_PUBLIC_APP_URL build arg is required}" \
	&& : "${NEXT_PUBLIC_API_URL:?NEXT_PUBLIC_API_URL build arg is required}" \
	&& : "${NEXT_PUBLIC_BETTER_AUTH_URL:?NEXT_PUBLIC_BETTER_AUTH_URL build arg is required}"
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_BETTER_AUTH_URL=$NEXT_PUBLIC_BETTER_AUTH_URL

RUN pnpm install && \
    pnpm db:generate && \
    pnpm build

CMD ["sh", "-c", "pnpm db:deploy && pnpm start"]