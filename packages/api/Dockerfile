# API Dockerfile
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app

# Copy package.json files
COPY package.json yarn.lock* .yarnrc.yml ./
COPY .yarn .yarn
COPY packages/api/package.json ./packages/api/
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

# Build API
RUN yarn workspace @sprout/api build

# Development stage
FROM base AS development
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/.yarn ./.yarn
COPY . .

EXPOSE 3001
CMD ["yarn", "workspace", "@sprout/api", "dev"]

# Production stage
FROM base AS production
WORKDIR /app

ENV NODE_ENV production

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 api

# Copy built application
COPY --from=builder /app/packages/api/dist ./packages/api/dist
COPY --from=builder /app/packages/common/dist ./packages/common/dist
COPY --from=builder /app/packages/api/package.json ./packages/api/
COPY --from=builder /app/packages/common/package.json ./packages/common/
COPY --from=builder /app/package.json ./
COPY --from=builder /app/.yarn ./.yarn
COPY --from=builder /app/.yarnrc.yml ./

# Install production dependencies only
RUN yarn workspaces focus @sprout/api --production && yarn cache clean

# Copy Prisma files
COPY --from=builder /app/packages/api/prisma ./packages/api/prisma

USER api

EXPOSE 3001

CMD ["yarn", "workspace", "@sprout/api", "start"]