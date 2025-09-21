import { PrismaClient } from '@prisma/client';
import config from '@/config';

declare global {
    var __prisma: PrismaClient | undefined;
}

// Prevent multiple instances of Prisma Client in development
const prisma = globalThis.__prisma || new PrismaClient({
    log: config.nodeEnv === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

if (config.nodeEnv === 'development') {
    globalThis.__prisma = prisma;
}

export default prisma;