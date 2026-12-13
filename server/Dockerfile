# syntax=docker/dockerfile:1

# ======================================================
# ====================[ DOCKERFILE ]====================
# ======================================================

FROM node:24.24.0-bookworm AS dependencies

# ======================================================
# =====================[ INSTALL ]======================
# ======================================================

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

# ======================================================
# ======================[ BUILD ]=======================
# ======================================================

FROM dependencies AS build

COPY tsconfig.json tsconfig.build.json ./
COPY src ./src

RUN npm run build

# ======================================================
# =============[ PRODUCTION DEPENDENCIES ]==============
# ======================================================

FROM node:24.24.0-bookworm AS production-dependencies

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci --omit=dev

# ======================================================
# ====================[ TOKENIZER ]=====================
# ======================================================

FROM node:24.24.0-bookworm AS tokenizer

WORKDIR /app

COPY scripts/setupTokenizer.mjs ./scripts/setupTokenizer.mjs

RUN node scripts/setupTokenizer.mjs

# ======================================================
# =====================[ RUNTIME ]======================
# ======================================================

FROM node:24.24.0-bookworm-slim AS runtime

WORKDIR /app

# ======================================================
# ===================[ ENVIRONMENT ]====================
# ======================================================

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=8080

# ======================================================
# ======================[ ASSETS ]======================
# ======================================================

COPY --from=production-dependencies --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=tokenizer --chown=node:node /app/.cache/tokenizers ./.cache/tokenizers
COPY --chown=node:node package.json package-lock.json ./

# ======================================================
# ======================[ SERVE ]=======================
# ======================================================

USER node

EXPOSE 8080

CMD ["node", "dist/server.js"]
