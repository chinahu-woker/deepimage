FROM node:24-bookworm-slim@sha256:01d566e8d94d8c619591d78652babfccd3c6992a3dffa9ed5ab39e11cf6c70e9 AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY server/package.json ./server/package.json
COPY desktop/package.json ./desktop/package.json
COPY upstream/ds-harness-remote/tsconfig.base.json ./upstream/ds-harness-remote/tsconfig.base.json
COPY upstream/ds-harness-remote/packages/protocol ./upstream/ds-harness-remote/packages/protocol
RUN npm ci --ignore-scripts
COPY server/src ./server/src
COPY scripts/build-server.mjs ./scripts/build-server.mjs
RUN node scripts/build-server.mjs

FROM node:24-bookworm-slim@sha256:01d566e8d94d8c619591d78652babfccd3c6992a3dffa9ed5ab39e11cf6c70e9
ENV NODE_ENV=production PORT=8080
WORKDIR /app
COPY --from=build --chown=node:node /app/dist ./dist
COPY deploy/runtime/package.json deploy/runtime/package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund && npm cache clean --force
COPY --chown=node:node licenses ./licenses
LABEL org.opencontainers.image.version="0.1.0" org.opencontainers.image.licenses="MIT"
USER node
EXPOSE 8080
CMD ["node", "dist/server.js"]
