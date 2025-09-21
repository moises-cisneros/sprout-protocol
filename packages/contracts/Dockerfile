# Contracts Dockerfile (for local development/testing)
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app

# Copy package.json files
COPY package.json yarn.lock* .yarnrc.yml ./
COPY .yarn .yarn
COPY packages/contracts/package.json ./packages/contracts/

# Install dependencies
RUN yarn install --immutable

# Development stage
FROM base AS development
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/.yarn ./.yarn
COPY . .

EXPOSE 8545
CMD ["yarn", "workspace", "@sprout/contracts", "hardhat", "node", "--hostname", "0.0.0.0"]