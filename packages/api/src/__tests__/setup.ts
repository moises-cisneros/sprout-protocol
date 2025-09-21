import { PrismaClient } from '@prisma/client';

// Jest globals are available in the test environment; avoid importing '@jest/globals' to prevent module resolution issues.

// Resolve test database URL from environment. With exactOptionalPropertyTypes enabled, PrismaClient expects a string, not undefined.
const testDbUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;
if (!testDbUrl) {
    throw new Error('TEST_DATABASE_URL or DATABASE_URL must be set in the environment to run tests');
}

// Create a test database instance with a guaranteed string URL
export const testDb = new PrismaClient({
    datasources: {
        db: {
            url: testDbUrl,
        },
    },
});

// Lifecycle helpers for Jest (globals: beforeAll, afterAll, beforeEach)
beforeAll(async () => {
    await testDb.$connect();
});

afterAll(async () => {
    await testDb.$disconnect();
});

beforeEach(async () => {
    // Clean up database before each test
    await testDb.loanRepayment.deleteMany();
    await testDb.loan.deleteMany();
    await testDb.creditScore.deleteMany();
    await testDb.celestiaHash.deleteMany();
    await testDb.platformMetrics.deleteMany();
    await testDb.user.deleteMany();
});

export default testDb;