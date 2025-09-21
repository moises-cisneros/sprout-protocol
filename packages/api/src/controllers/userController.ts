import { Request, Response } from 'express';
import { CreditScoringService } from '@/services/creditScoringService';
import { AppError, asyncHandler } from '@/middleware/errorHandler';
import prisma from '@/config/database';

export class UserController {
    private creditScoringService: CreditScoringService;

    constructor() {
        this.creditScoringService = new CreditScoringService();
    }

    /**
     * Get user profile with credit score
     * GET /api/user/profile
     */
    getProfile = asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user?.userId;

        if (!userId) {
            throw new AppError('User not authenticated', 401);
        }

        // Get user basic info
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new AppError('User not found', 404);
        }

        // Get user's loan statistics
        const [
            totalLoans,
            activeLoans,
            repaidLoans,
            defaultedLoans
        ] = await Promise.all([
            prisma.loan.count({ where: { userId } }),
            prisma.loan.count({ where: { userId, status: 'ACTIVE' } }),
            prisma.loan.count({ where: { userId, status: 'REPAID' } }),
            prisma.loan.count({ where: { userId, status: 'DEFAULTED' } }),
        ]);

        // Get or calculate credit score
        let creditScore = await this.creditScoringService.getLatestCreditScore(userId);

        // Check if credit score needs refresh
        const needsRefresh = await this.creditScoringService.needsRefresh(userId);

        if (!creditScore || needsRefresh) {
            try {
                const calculation = await this.creditScoringService.calculateCreditScore(
                    userId,
                    user.walletAddress
                );
                creditScore = {
                    score: calculation.score,
                    factors: calculation.factors,
                };
            } catch (error) {
                console.error('Failed to calculate credit score:', error);
                // Continue without credit score if calculation fails
            }
        }

        const profile = {
            id: user.id,
            walletAddress: user.walletAddress,
            creditScore,
            totalLoans,
            activeLoans,
            repaidLoans,
            defaultedLoans,
            joinedAt: user.createdAt,
        };

        res.status(200).json({
            success: true,
            data: profile,
        });
    });

    /**
     * Refresh user's credit score
     * POST /api/user/credit-score/refresh
     */
    refreshCreditScore = asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user?.userId;
        const { force } = req.body;

        if (!userId) {
            throw new AppError('User not authenticated', 401);
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new AppError('User not found', 404);
        }

        // Check if refresh is needed (unless forced)
        if (!force) {
            const needsRefresh = await this.creditScoringService.needsRefresh(userId);
            if (!needsRefresh) {
                throw new AppError('Credit score was recently calculated', 400);
            }
        }

        const calculation = await this.creditScoringService.calculateCreditScore(
            userId,
            user.walletAddress
        );

        res.status(200).json({
            success: true,
            data: {
                score: calculation.score,
                factors: calculation.factors,
                recommendation: calculation.recommendation,
                riskLevel: calculation.riskLevel,
            },
        });
    });

    /**
     * Get user's loan history
     * GET /api/user/loans
     */
    getLoanHistory = asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user?.userId;
        const { page = 1, limit = 10 } = req.query;

        if (!userId) {
            throw new AppError('User not authenticated', 401);
        }

        const skip = (Number(page) - 1) * Number(limit);

        const [loans, totalCount] = await Promise.all([
            prisma.loan.findMany({
                where: { userId },
                include: {
                    repayments: {
                        orderBy: { repaidAt: 'desc' },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: Number(limit),
            }),
            prisma.loan.count({ where: { userId } }),
        ]);

        res.status(200).json({
            success: true,
            data: {
                loans,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total: totalCount,
                    pages: Math.ceil(totalCount / Number(limit)),
                },
            },
        });
    });

    /**
     * Get user's credit score history
     * GET /api/user/credit-score/history
     */
    getCreditScoreHistory = asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user?.userId;
        const { page = 1, limit = 10 } = req.query;

        if (!userId) {
            throw new AppError('User not authenticated', 401);
        }

        const skip = (Number(page) - 1) * Number(limit);

        const [scores, totalCount] = await Promise.all([
            prisma.creditScore.findMany({
                where: { userId },
                orderBy: { calculatedAt: 'desc' },
                skip,
                take: Number(limit),
            }),
            prisma.creditScore.count({ where: { userId } }),
        ]);

        res.status(200).json({
            success: true,
            data: {
                scores,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total: totalCount,
                    pages: Math.ceil(totalCount / Number(limit)),
                },
            },
        });
    });

    /**
     * Update user preferences (placeholder for future features)
     * PUT /api/user/preferences
     */
    updatePreferences = asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user?.userId;

        if (!userId) {
            throw new AppError('User not authenticated', 401);
        }

        // Placeholder for user preferences update
        // This could include notification settings, display preferences, etc.

        res.status(200).json({
            success: true,
            data: {
                message: 'Preferences updated successfully',
            },
        });
    });
}