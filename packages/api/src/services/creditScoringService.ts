import prisma from '@/config/database';
import { BlockchainService, OnChainMetrics } from './blockchainService';
import { CelestiaService } from './celestiaService';
import { AppError } from '@/middleware/errorHandler';
import { CreditScoreData } from '@/types/loan';

export interface CreditScoreFactors {
    transactionHistory: number;
    liquidityProvision: number;
    defiActivity: number;
    lendingHistory: number;
    collateralRatio: number;
    networkActivity: number;
}

export interface CreditScoreCalculation {
    score: number;
    factors: CreditScoreFactors;
    recommendation: string;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';
}

export class CreditScoringService {
    private blockchainService: BlockchainService;
    private celestiaService: CelestiaService;

    constructor() {
        this.blockchainService = new BlockchainService();
        this.celestiaService = new CelestiaService();
    }

    /**
     * Calculate comprehensive credit score for a user
     */
    async calculateCreditScore(userId: string, walletAddress: string): Promise<CreditScoreCalculation> {
        try {
            // Get on-chain metrics
            const onChainMetrics = await this.blockchainService.getWalletMetrics(walletAddress);

            // Get user's lending history from database
            const lendingHistory = await this.getUserLendingHistory(userId);

            // Calculate individual scoring factors
            const factors: CreditScoreFactors = {
                transactionHistory: this.calculateTransactionHistoryScore(onChainMetrics),
                liquidityProvision: this.calculateLiquidityScore(onChainMetrics),
                defiActivity: this.calculateDefiActivityScore(onChainMetrics),
                lendingHistory: this.calculateLendingHistoryScore(lendingHistory),
                collateralRatio: this.calculateCollateralRatioScore(lendingHistory),
                networkActivity: this.calculateNetworkActivityScore(onChainMetrics),
            };

            // Calculate weighted final score (0-1000 scale)
            const score = this.calculateWeightedScore(factors);

            // Determine risk level and recommendation
            const riskLevel = this.determineRiskLevel(score);
            const recommendation = this.generateRecommendation(score, factors);

            const result: CreditScoreCalculation = {
                score,
                factors,
                recommendation,
                riskLevel,
            };

            // Store the credit score in database
            await this.storeCreditScore(userId, result);

            // Submit to Celestia for data availability
            try {
                await this.celestiaService.submitCreditScore(userId, result);
            } catch (celestiaError) {
                // Log error but don't fail the entire operation
                console.error('Failed to submit credit score to Celestia:', celestiaError);
            }

            return result;
        } catch (error) {
            if (error instanceof AppError) {
                throw error;
            }
            throw new AppError('Failed to calculate credit score', 500);
        }
    }

    /**
     * Get user's latest credit score
     */
    async getLatestCreditScore(userId: string): Promise<CreditScoreData | null> {
        try {
            const latestScore = await prisma.creditScore.findFirst({
                where: { userId },
                orderBy: { calculatedAt: 'desc' },
            });

            if (!latestScore) {
                return null;
            }

            return {
                score: latestScore.score,
                factors: (latestScore.factors as unknown) as CreditScoreFactors,
            };
        } catch (error) {
            throw new AppError('Failed to get credit score', 500);
        }
    }

    /**
     * Calculate transaction history score (0-200 points)
     */
    private calculateTransactionHistoryScore(metrics: OnChainMetrics): number {
        const { transactionCount, avgTransactionValue } = metrics;

        // Transaction frequency score (0-100)
        const frequencyScore = Math.min(100, transactionCount * 2);

        // Transaction value score (0-100)
        const avgValue = parseFloat(avgTransactionValue);
        const valueScore = Math.min(100, avgValue * 1000); // Scale appropriately

        return Math.round(frequencyScore + valueScore);
    }

    /**
     * Calculate liquidity provision score (0-150 points)
     */
    private calculateLiquidityScore(metrics: OnChainMetrics): number {
        const { liquidityScore, totalVolume } = metrics;

        // Base liquidity score from blockchain service
        const baseLiquidityScore = Math.min(100, liquidityScore);

        // Volume-based bonus (0-50)
        const volume = parseFloat(totalVolume);
        const volumeBonus = Math.min(50, volume * 10);

        return Math.round(baseLiquidityScore + volumeBonus);
    }

    /**
     * Calculate DeFi activity score (0-150 points)
     */
    private calculateDefiActivityScore(metrics: OnChainMetrics): number {
        const { defiInteractions, uniqueAddresses } = metrics;

        // DeFi interaction score (0-100)
        const interactionScore = Math.min(100, defiInteractions * 5);

        // Diversity bonus based on unique addresses (0-50)
        const diversityBonus = Math.min(50, uniqueAddresses * 2);

        return Math.round(interactionScore + diversityBonus);
    }

    /**
     * Calculate lending history score (0-200 points)
     */
    private calculateLendingHistoryScore(lendingHistory: any): number {
        const { totalLoans, repaidLoans, defaultedLoans, avgRepaymentTime } = lendingHistory;

        if (totalLoans === 0) {
            return 0; // No lending history
        }

        // Repayment rate score (0-100)
        const repaymentRate = repaidLoans / totalLoans;
        const repaymentScore = repaymentRate * 100;

        // Default penalty
        const defaultPenalty = defaultedLoans * 20;

        // Timeliness bonus (0-50)
        const timelinessBonus = avgRepaymentTime <= 1 ? 50 : Math.max(0, 50 - avgRepaymentTime * 5);

        // Experience bonus (0-50)
        const experienceBonus = Math.min(50, totalLoans * 5);

        return Math.round(Math.max(0, repaymentScore + timelinessBonus + experienceBonus - defaultPenalty));
    }

    /**
     * Calculate collateral ratio score (0-150 points)
     */
    private calculateCollateralRatioScore(lendingHistory: any): number {
        const { avgCollateralRatio, totalCollateralValue } = lendingHistory;

        if (!avgCollateralRatio) {
            return 0;
        }

        // Higher collateral ratios get better scores
        const ratioScore = Math.min(100, avgCollateralRatio * 50);

        // Total collateral value bonus (0-50)
        const valueBonus = Math.min(50, totalCollateralValue / 1000);

        return Math.round(ratioScore + valueBonus);
    }

    /**
     * Calculate network activity score (0-150 points)
     */
    private calculateNetworkActivityScore(metrics: OnChainMetrics): number {
        const { transactionCount, uniqueAddresses } = metrics;

        // Network participation score
        const participationScore = Math.min(100, transactionCount / 10);

        // Network diversity score
        const diversityScore = Math.min(50, uniqueAddresses);

        return Math.round(participationScore + diversityScore);
    }

    /**
     * Calculate weighted final score
     */
    private calculateWeightedScore(factors: CreditScoreFactors): number {
        const weights = {
            transactionHistory: 0.15,
            liquidityProvision: 0.20,
            defiActivity: 0.15,
            lendingHistory: 0.25,
            collateralRatio: 0.15,
            networkActivity: 0.10,
        };

        const weightedSum =
            factors.transactionHistory * weights.transactionHistory +
            factors.liquidityProvision * weights.liquidityProvision +
            factors.defiActivity * weights.defiActivity +
            factors.lendingHistory * weights.lendingHistory +
            factors.collateralRatio * weights.collateralRatio +
            factors.networkActivity * weights.networkActivity;

        return Math.round(Math.min(1000, weightedSum));
    }

    /**
     * Determine risk level based on score
     */
    private determineRiskLevel(score: number): 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH' {
        if (score >= 800) return 'LOW';
        if (score >= 600) return 'MEDIUM';
        if (score >= 400) return 'HIGH';
        return 'VERY_HIGH';
    }

    /**
     * Generate recommendation based on score and factors
     */
    private generateRecommendation(score: number, factors: CreditScoreFactors): string {
        if (score >= 800) {
            return 'Excellent credit profile. Eligible for premium loan terms.';
        } else if (score >= 600) {
            return 'Good credit profile. Eligible for standard loan terms.';
        } else if (score >= 400) {
            return 'Fair credit profile. Higher collateral may be required.';
        } else {
            const weakFactors = Object.entries(factors)
                .filter(([_, value]) => value < 50)
                .map(([key, _]) => key);

            return `Poor credit profile. Consider improving: ${weakFactors.join(', ')}.`;
        }
    }

    /**
     * Get user's lending history for scoring
     */
    private async getUserLendingHistory(userId: string): Promise<any> {
        const loans = await prisma.loan.findMany({
            where: { userId },
            include: {
                repayments: true,
            },
        });

        const totalLoans = loans.length;
        const repaidLoans = loans.filter(loan => loan.status === 'REPAID').length;
        const defaultedLoans = loans.filter(loan => loan.status === 'DEFAULTED').length;

        // Calculate average repayment time (in days from due date)
        const repaidLoansWithTime = loans.filter(loan =>
            loan.status === 'REPAID' && loan.repaidAt && loan.approvedAt
        );

        const avgRepaymentTime = repaidLoansWithTime.length > 0
            ? repaidLoansWithTime.reduce((sum, loan) => {
                if (loan.repaidAt && loan.approvedAt) {
                    const expectedDays = loan.duration;
                    const actualDays = Math.ceil(
                        (loan.repaidAt.getTime() - loan.approvedAt.getTime()) / (1000 * 60 * 60 * 24)
                    );
                    return sum + (actualDays / expectedDays);
                }
                return sum;
            }, 0) / repaidLoansWithTime.length
            : 0;

        // Calculate average collateral ratio
        const avgCollateralRatio = totalLoans > 0
            ? loans.reduce((sum, loan) => {
                const ratio = parseFloat(loan.collateralAmount.toString()) / parseFloat(loan.amount.toString());
                return sum + ratio;
            }, 0) / totalLoans
            : 0;

        // Calculate total collateral value
        const totalCollateralValue = loans.reduce((sum, loan) =>
            sum + parseFloat(loan.collateralAmount.toString()), 0
        );

        return {
            totalLoans,
            repaidLoans,
            defaultedLoans,
            avgRepaymentTime,
            avgCollateralRatio,
            totalCollateralValue,
        };
    }

    /**
     * Store credit score in database
     */
    private async storeCreditScore(
        userId: string,
        calculation: CreditScoreCalculation
    ): Promise<void> {
        await prisma.creditScore.create({
            data: {
                userId,
                score: calculation.score,
                // Prisma expects InputJsonValue — cast via unknown
                factors: calculation.factors as unknown as any,
            },
        });
    }

    /**
     * Check if credit score needs refresh (older than 24 hours)
     */
    async needsRefresh(userId: string): Promise<boolean> {
        const latestScore = await prisma.creditScore.findFirst({
            where: { userId },
            orderBy: { calculatedAt: 'desc' },
        });

        if (!latestScore) {
            return true;
        }

        const hoursSinceLastCalculation =
            (Date.now() - latestScore.calculatedAt.getTime()) / (1000 * 60 * 60);

        return hoursSinceLastCalculation >= 24;
    }
}