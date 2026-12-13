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

ARG NEXT_PUBLIC_API_URL

# ======================================================
# ===================[ ENVIRONMENT ]====================
# ======================================================

ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_TELEMETRY_DISABLED=1
ENV SCOPE_STANDALONE=true

# ======================================================
# ======================[ SOURCE ]======================
# ======================================================

COPY next.config.ts tsconfig.json postcss.config.mjs ./
COPY src ./src

COPY public ./public

RUN node -e "const u=new URL(process.env.NEXT_PUBLIC_API_URL); if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.search||u.hash) process.exit(1)"

RUN npm run build

# ======================================================
# =====================[ RUNTIME ]======================
# ======================================================

FROM node:24.24.0-bookworm-slim AS runtime

WORKDIR /app

# ======================================================
# ===================[ ENVIRONMENT ]====================
# ======================================================

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

# ======================================================
# ======================[ ASSETS ]======================
# ======================================================

COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public

# ======================================================
# ======================[ SERVE ]=======================
# ======================================================

USER node

EXPOSE 3000

CMD ["node", "server.js"]
