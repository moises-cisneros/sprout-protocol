import { Request, Response } from 'express';
import { LoanStatus } from '@prisma/client';
import prisma from '@/config/database';
import { AppError, asyncHandler } from '@/middleware/errorHandler';

export interface PlatformMetricsData {
    totalUsers: number;
    totalLoans: number;
    totalLoanAmount: string;
    activeLoans: number;
    repaidLoans: number;
    defaultedLoans: number;
    averageCreditScore: number;
    averageLoanAmount: string;
    averageInterestRate: number;
    totalRepayments: number;
    totalRepaymentAmount: string;
    defaultRate: number;
    averageLoanDuration: number;
    topCollateralTokens: Array<{
        token: string;
        count: number;
        totalAmount: string;
    }>;
    creditScoreDistribution: Array<{
        range: string;
        count: number;
        percentage: number;
    }>;
    loanStatusDistribution: Array<{
        status: string;
        count: number;
        percentage: number;
    }>;
}

export class AdminController {
    /**
     * Get platform metrics and analytics
     * GET /api/admin/metrics
     */
    getMetrics = asyncHandler(async (req: Request, res: Response) => {
        const { startDate, endDate, granularity = 'day' } = req.query;

        // Parse date filters
        const dateFilter: any = {};
        if (startDate) {
            dateFilter.gte = new Date(startDate as string);
        }
        if (endDate) {
            dateFilter.lte = new Date(endDate as string);
        }

        // Get basic platform statistics. Use conditional spreading to avoid passing `undefined` to Prisma where clauses.
        const [
            totalUsers,
            totalLoans,
            activeLoans,
            repaidLoans,
            defaultedLoans,
            totalRepayments,
        ] = await Promise.all([
            prisma.user.count({
                ...(dateFilter.gte ? { where: { createdAt: dateFilter } } : {}),
            }),
            prisma.loan.count({
                ...(dateFilter.gte ? { where: { createdAt: dateFilter } } : {}),
            }),
            prisma.loan.count({
                where: {
                    status: LoanStatus.ACTIVE,
                    ...(dateFilter.gte ? { createdAt: dateFilter } : {}),
                },
            }),
            prisma.loan.count({
                where: {
                    status: LoanStatus.REPAID,
                    ...(dateFilter.gte ? { createdAt: dateFilter } : {}),
                },
            }),
            prisma.loan.count({
                where: {
                    status: LoanStatus.DEFAULTED,
                    ...(dateFilter.gte ? { createdAt: dateFilter } : {}),
                },
            }),
            prisma.loanRepayment.count({
                ...(dateFilter.gte ? { where: { repaidAt: dateFilter } } : {}),
            }),
        ]);

        // Get loan amount statistics
        const loanAmountStats = await prisma.loan.aggregate({
            _sum: { amount: true },
            _avg: { amount: true, interestRate: true, duration: true },
            ...(dateFilter.gte ? { where: { createdAt: dateFilter } } : {}),
        });

        // Get repayment amount statistics
        const repaymentAmountStats = await prisma.loanRepayment.aggregate({
            _sum: { amount: true },
            ...(dateFilter.gte ? { where: { repaidAt: dateFilter } } : {}),
        });

        // Get average credit score
        const creditScoreStats = await prisma.creditScore.aggregate({
            _avg: { score: true },
            ...(dateFilter.gte ? { where: { calculatedAt: dateFilter } } : {}),
        });

        // Get top collateral tokens
        const topCollateralTokens = await this.getTopCollateralTokens(dateFilter);

        // Get credit score distribution
        const creditScoreDistribution = await this.getCreditScoreDistribution(dateFilter);

        // Get loan status distribution
        const loanStatusDistribution = await this.getLoanStatusDistribution(dateFilter);

        // Calculate derived metrics
        const totalLoanAmount = (loanAmountStats._sum?.amount ?? 0).toString();
        const averageLoanAmount = (loanAmountStats._avg?.amount ?? 0).toString();
        const averageInterestRate = Number(loanAmountStats._avg?.interestRate ?? 0);
        const averageLoanDuration = Number(loanAmountStats._avg?.duration ?? 0);
        const averageCreditScore = Number(creditScoreStats._avg?.score ?? 0);
        const totalRepaymentAmount = (repaymentAmountStats._sum?.amount ?? 0).toString();
        const defaultRate = totalLoans > 0 ? (defaultedLoans / totalLoans) * 100 : 0;

        const metrics: PlatformMetricsData = {
            totalUsers,
            totalLoans,
            totalLoanAmount,
            activeLoans,
            repaidLoans,
            defaultedLoans,
            averageCreditScore,
            averageLoanAmount,
            averageInterestRate,
            totalRepayments,
            totalRepaymentAmount,
            defaultRate,
            averageLoanDuration,
            topCollateralTokens,
            creditScoreDistribution,
            loanStatusDistribution,
        };

        res.status(200).json({
            success: true,
            data: {
                metrics,
                filters: {
                    startDate,
                    endDate,
                    granularity,
                },
                generatedAt: new Date().toISOString(),
            },
        });
    });

    /**
     * Get user details (admin only)
     * GET /api/admin/users/:id
     */
    getUserDetails = asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;

        if (!id) {
            throw new AppError('User id is required', 400);
        }

        const user = await prisma.user.findUnique({
            where: { id },
            include: {
                loans: {
                    include: {
                        repayments: true,
                    },
                    orderBy: { createdAt: 'desc' },
                },
                creditScores: {
                    orderBy: { calculatedAt: 'desc' },
                    take: 10, // Last 10 credit score calculations
                },
            },
        });

        if (!user) {
            throw new AppError('User not found', 404);
        }

        res.status(200).json({
            success: true,
            data: { user },
        });
    });

    /**
     * Get all users with pagination (admin only)
     * GET /api/admin/users
     */
    getAllUsers = asyncHandler(async (req: Request, res: Response) => {
        const { page = 1, limit = 20, search } = req.query;

        const skip = (Number(page) - 1) * Number(limit);
        const whereClause: any = {};

        if (search) {
            whereClause.walletAddress = {
                contains: search as string,
                mode: 'insensitive',
            };
        }

        const [users, totalCount] = await Promise.all([
            prisma.user.findMany({
                where: whereClause,
                include: {
                    _count: {
                        select: {
                            loans: true,
                            creditScores: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: Number(limit),
            }),
            prisma.user.count({ where: whereClause }),
        ]);

        res.status(200).json({
            success: true,
            data: {
                users,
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
     * Get all loans with pagination (admin only)
     * GET /api/admin/loans
     */
    getAllLoans = asyncHandler(async (req: Request, res: Response) => {
        const { page = 1, limit = 20, status, userId } = req.query;

        const skip = (Number(page) - 1) * Number(limit);
        const whereClause: any = {};

        if (status && Object.values(LoanStatus).includes(status as LoanStatus)) {
            whereClause.status = status;
        }

        if (userId) {
            whereClause.userId = userId;
        }

        const [loans, totalCount] = await Promise.all([
            prisma.loan.findMany({
                where: whereClause,
                include: {
                    user: {
                        select: {
                            id: true,
                            walletAddress: true,
                        },
                    },
                    repayments: true,
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: Number(limit),
            }),
            prisma.loan.count({ where: whereClause }),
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
     * Update loan status (admin only)
     * PUT /api/admin/loans/:id/status
     */
    updateLoanStatus = asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const { status, reason } = req.body;

        if (!Object.values(LoanStatus).includes(status)) {
            throw new AppError('Invalid loan status', 400);
        }

        if (!id) {
            throw new AppError('Loan id is required', 400);
        }

        const loan = await prisma.loan.findUnique({
            where: { id },
        });

        if (!loan) {
            throw new AppError('Loan not found', 404);
        }

        const updatedLoan = await prisma.loan.update({
            where: { id },
            data: {
                status,
                ...(status === LoanStatus.APPROVED && { approvedAt: new Date() }),
                ...(status === LoanStatus.DEFAULTED && { defaultedAt: new Date() }),
            },
        });

        res.status(200).json({
            success: true,
            data: {
                loan: updatedLoan,
                action: `Loan ${status.toLowerCase()}`,
                reason,
            },
        });
    });

    /**
     * Get top collateral tokens
     */
    private async getTopCollateralTokens(dateFilter: any): Promise<Array<{
        token: string;
        count: number;
        totalAmount: string;
    }>> {
        const results = await prisma.loan.groupBy({
            by: ['collateralToken'],
            _count: { collateralToken: true },
            _sum: { collateralAmount: true },
            ...(dateFilter.gte ? { where: { createdAt: dateFilter } } : {}),
            orderBy: { _count: { collateralToken: 'desc' } },
            take: 10,
        });

        return results.map(result => ({
            token: result.collateralToken,
            count: (result._count as any)?.collateralToken ?? 0,
            totalAmount: (result._sum as any)?.collateralAmount?.toString() || '0',
        }));
    }

    /**
     * Get credit score distribution
     */
    private async getCreditScoreDistribution(dateFilter: any): Promise<Array<{
        range: string;
        count: number;
        percentage: number;
    }>> {
        const scores = await prisma.creditScore.findMany({
            select: { score: true },
            ...(dateFilter.gte ? { where: { calculatedAt: dateFilter } } : {}),
        });

        const ranges = [
            { range: '0-200', min: 0, max: 200 },
            { range: '201-400', min: 201, max: 400 },
            { range: '401-600', min: 401, max: 600 },
            { range: '601-800', min: 601, max: 800 },
            { range: '801-1000', min: 801, max: 1000 },
        ];

        const total = scores.length;

        return ranges.map(range => {
            const count = scores.filter(
                score => score.score >= range.min && score.score <= range.max
            ).length;

            return {
                range: range.range,
                count,
                percentage: total > 0 ? (count / total) * 100 : 0,
            };
        });
    }

    /**
     * Get loan status distribution
     */
    private async getLoanStatusDistribution(dateFilter: any): Promise<Array<{
        status: string;
        count: number;
        percentage: number;
    }>> {
        const statusCounts = await prisma.loan.groupBy({
            by: ['status'],
            _count: { status: true },
            ...(dateFilter.gte ? { where: { createdAt: dateFilter } } : {}),
        });

        const total = statusCounts.reduce((sum, item) => sum + ((item._count as any)?.status ?? 0), 0);

        return statusCounts.map(item => ({
            status: item.status,
            count: (item._count as any)?.status ?? 0,
            percentage: total > 0 ? (((item._count as any)?.status ?? 0) / total) * 100 : 0,
        }));
    }
}