# Web App Dockerfile
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app

# Copy package.json files
COPY package.json yarn.lock* .yarnrc.yml ./
COPY .yarn .yarn
COPY packages/web-app/package.json ./packages/web-app/
COPY packages/common/package.json ./packages/common/

# Install dependencies
RUN yarn install --immutable

# Build stage
FROM base AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/.yarn ./.yarn
COPY . .

# Build common package first
RUN yarn workspace @sprout/common build

# Build web app
RUN yarn workspace @sprout/web build

# Development stage
FROM base AS development
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/.yarn ./.yarn
COPY . .

EXPOSE 3000
CMD ["yarn", "workspace", "@sprout/web", "dev"]

# Production stage
FROM base AS production
WORKDIR /app

ENV NODE_ENV production

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy built application
COPY --from=builder /app/packages/web-app/.next/standalone ./
COPY --from=builder /app/packages/web-app/.next/static ./packages/web-app/.next/static
COPY --from=builder /app/packages/web-app/public ./packages/web-app/public

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "packages/web-app/server.js"]