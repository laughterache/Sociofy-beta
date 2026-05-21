# ═══════════════════════════════════════════════════════════
# Sociofy Backend — Production Dockerfile
# Multi-stage build: deps → build → production
# ═══════════════════════════════════════════════════════════

# ─── Stage 1: Base dependencies ─────────────────────────────
FROM node:22-alpine AS deps
WORKDIR /app

# Install dependencies required for native modules (bcrypt, sharp, etc.)
RUN apk add --no-cache libc6-compat

COPY backend/package.json backend/package-lock.json ./
RUN npm ci --only=production

# ─── Stage 2: Build ─────────────────────────────────────────
FROM node:22-alpine AS builder
WORKDIR /app

RUN apk add --no-cache libc6-compat
COPY backend/package.json backend/package-lock.json ./
RUN npm ci

COPY backend/tsconfig.json ./
COPY backend/src ./src
RUN npm run build

# ─── Stage 3: Production ────────────────────────────────────
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 sociofy

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Copy built artifacts and deps
COPY --from=deps --chown=sociofy:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=sociofy:nodejs /app/dist ./dist
COPY --from=builder --chown=sociofy:nodejs /app/package.json ./

# Create uploads directory with correct permissions
RUN mkdir -p /app/uploads && chown -R sociofy:nodejs /app/uploads

USER sociofy

EXPOSE 4000

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:4000/health', (r) => r.statusCode === 200 ? process.exit(0) : process.exit(1))" || exit 1

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/index.js"]
