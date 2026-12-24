# HaDay — Node 22 container for Azure App Service and any Docker host.
FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS build
COPY . .
ENV NITRO_PRESET=node-server
ENV VITE_AUTH_ENABLED=true
# Empty unless the image build passes VITE_TRANSLATION_LAB=true.
ARG VITE_TRANSLATION_LAB
ENV VITE_TRANSLATION_LAB=${VITE_TRANSLATION_LAB}
# Public Turnstile site key. Empty leaves the widget off. The secret is a runtime setting, never a build arg.
ARG VITE_TURNSTILE_SITE_KEY
ENV VITE_TURNSTILE_SITE_KEY=${VITE_TURNSTILE_SITE_KEY}
ENV PATH="/app/node_modules/.bin:${PATH}"
RUN node scripts/with-app-env.mjs vite build

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=8080
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --chown=node:node --from=build /app/.output ./.output
COPY --chown=node:node --from=build /app/public/tanakh/query-index.json ./.output/public/tanakh/query-index.json
COPY --chown=node:node --from=build /app/public/tanakh/query-index.json ./public/tanakh/query-index.json
COPY --chown=node:node --from=build /app/public/vocab-art ./.output/public/vocab-art
COPY --chown=node:node data/wlc ./data/wlc
COPY --chown=node:node migrations ./migrations
COPY --chown=node:node scripts ./scripts
USER node
EXPOSE 8080
CMD ["sh", "-c", "node scripts/migrate.mjs && node scripts/copy-from-neon.mjs && node .output/server/index.mjs"]
