// Jest provides globals (describe, it, expect, beforeEach) in the test environment — avoid importing '@jest/globals' here to prevent module resolution issues.
import { CreditScoringService } from '../services/creditScoringService';
import { BlockchainService } from '../services/blockchainService';
import { testDb } from './setup';

// Mock blockchain service
jest.mock('../services/blockchainService');
jest.mock('../services/celestiaService');

describe('CreditScoringService', () => {
    let creditScoringService: CreditScoringService;
    let mockBlockchainService: jest.Mocked<BlockchainService>;

    beforeEach(() => {
        creditScoringService = new CreditScoringService();
        mockBlockchainService = new BlockchainService() as jest.Mocked<BlockchainService>;
    });

    describe('calculateCreditScore', () => {
        it('should calculate credit score for new user', async () => {
            const user = await testDb.user.create({
                data: {
                    walletAddress: '0x1234567890123456789012345678901234567890',
                },
            });

            // Mock blockchain metrics
            mockBlockchainService.getWalletMetrics.mockResolvedValue({
                transactionCount: 100,
                totalVolume: '1000',
                uniqueAddresses: 50,
                avgTransactionValue: '10',
                liquidityScore: 80,
                defiInteractions: 25,
            });

            const result = await creditScoringService.calculateCreditScore(
                user.id,
                user.walletAddress
            );

            expect(result).toHaveProperty('score');
            expect(result).toHaveProperty('factors');
            expect(result).toHaveProperty('recommendation');
            expect(result).toHaveProperty('riskLevel');
            expect(result.score).toBeGreaterThanOrEqual(0);
            expect(result.score).toBeLessThanOrEqual(1000);
        });

        it('should calculate higher score for user with good lending history', async () => {
            const user = await testDb.user.create({
                data: {
                    walletAddress: '0x1234567890123456789012345678901234567890',
                },
            });

            // Create some repaid loans
            await testDb.loan.createMany({
                data: [
                    {
                        userId: user.id,
                        amount: '1000',
                        collateralAmount: '1200',
                        collateralToken: '0xtoken1',
                        interestRate: '0.1',
                        duration: 30,
                        status: 'REPAID',
                        approvedAt: new Date('2023-01-01'),
                        repaidAt: new Date('2023-01-25'), // Repaid early
                    },
                    {
                        userId: user.id,
                        amount: '2000',
                        collateralAmount: '2400',
                        collateralToken: '0xtoken2',
                        interestRate: '0.08',
                        duration: 60,
                        status: 'REPAID',
                        approvedAt: new Date('2023-02-01'),
                        repaidAt: new Date('2023-03-25'), // Repaid on time
                    },
                ],
            });

            mockBlockchainService.getWalletMetrics.mockResolvedValue({
                transactionCount: 200,
                totalVolume: '5000',
                uniqueAddresses: 100,
                avgTransactionValue: '25',
                liquidityScore: 90,
                defiInteractions: 50,
            });

            const result = await creditScoringService.calculateCreditScore(
                user.id,
                user.walletAddress
            );

            expect(result.score).toBeGreaterThan(600); // Should be good score
            expect(['LOW', 'MEDIUM']).toContain(result.riskLevel);
        });

        it('should calculate lower score for user with defaulted loans', async () => {
            const user = await testDb.user.create({
                data: {
                    walletAddress: '0x1234567890123456789012345678901234567890',
                },
            });

            // Create defaulted loan
            await testDb.loan.create({
                data: {
                    userId: user.id,
                    amount: '1000',
                    collateralAmount: '1200',
                    collateralToken: '0xtoken1',
                    interestRate: '0.15',
                    duration: 30,
                    status: 'DEFAULTED',
                    approvedAt: new Date('2023-01-01'),
                    defaultedAt: new Date('2023-02-15'),
                },
            });

            mockBlockchainService.getWalletMetrics.mockResolvedValue({
                transactionCount: 50,
                totalVolume: '500',
                uniqueAddresses: 20,
                avgTransactionValue: '10',
                liquidityScore: 40,
                defiInteractions: 5,
            });

            const result = await creditScoringService.calculateCreditScore(
                user.id,
                user.walletAddress
            );

            expect(result.score).toBeLessThan(500); // Should be lower score
            expect(['HIGH', 'VERY_HIGH']).toContain(result.riskLevel);
        });
    });

    describe('getLatestCreditScore', () => {
        it('should return latest credit score for user', async () => {
            const user = await testDb.user.create({
                data: {
                    walletAddress: '0x1234567890123456789012345678901234567890',
                },
            });

            const factors = {
                transactionHistory: 80,
                liquidityProvision: 90,
                defiActivity: 70,
                lendingHistory: 85,
                collateralRatio: 75,
                networkActivity: 80,
            };

            await testDb.creditScore.create({
                data: {
                    userId: user.id,
                    score: 750,
                    factors,
                },
            });

            const result = await creditScoringService.getLatestCreditScore(user.id);

            expect(result).toBeTruthy();
            expect(result?.score).toBe(750);
            expect(result?.factors).toEqual(factors);
        });

        it('should return null for user without credit score', async () => {
            const user = await testDb.user.create({
                data: {
                    walletAddress: '0x1234567890123456789012345678901234567890',
                },
            });

            const result = await creditScoringService.getLatestCreditScore(user.id);

            expect(result).toBeNull();
        });
    });

    describe('needsRefresh', () => {
        it('should return true for user without credit score', async () => {
            const user = await testDb.user.create({
                data: {
                    walletAddress: '0x1234567890123456789012345678901234567890',
                },
            });

            const result = await creditScoringService.needsRefresh(user.id);

            expect(result).toBe(true);
        });

        it('should return true for old credit score', async () => {
            const user = await testDb.user.create({
                data: {
                    walletAddress: '0x1234567890123456789012345678901234567890',
                },
            });

            // Create old credit score (25 hours ago)
            const oldDate = new Date();
            oldDate.setHours(oldDate.getHours() - 25);

            await testDb.creditScore.create({
                data: {
                    userId: user.id,
                    score: 750,
                    factors: {},
                    calculatedAt: oldDate,
                },
            });

            const result = await creditScoringService.needsRefresh(user.id);

            expect(result).toBe(true);
        });

        it('should return false for recent credit score', async () => {
            const user = await testDb.user.create({
                data: {
                    walletAddress: '0x1234567890123456789012345678901234567890',
                },
            });

            // Create recent credit score (1 hour ago)
            const recentDate = new Date();
            recentDate.setHours(recentDate.getHours() - 1);

            await testDb.creditScore.create({
                data: {
                    userId: user.id,
                    score: 750,
                    factors: {},
                    calculatedAt: recentDate,
                },
            });

            const result = await creditScoringService.needsRefresh(user.id);

            expect(result).toBe(false);
        });
    });
});