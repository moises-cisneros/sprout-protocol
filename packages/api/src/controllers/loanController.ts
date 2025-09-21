import { Request, Response } from 'express';
import { LoanStatus } from '@prisma/client';
import prisma from '@/config/database';
import { BlockchainService } from '@/services/blockchainService';
import { CelestiaService } from '@/services/celestiaService';
import { CreditScoringService } from '@/services/creditScoringService';
import { AppError, asyncHandler } from '@/middleware/errorHandler';

export class LoanController {
    private blockchainService: BlockchainService;
    private celestiaService: CelestiaService;
    private creditScoringService: CreditScoringService;

    constructor() {
        this.blockchainService = new BlockchainService();
        this.celestiaService = new CelestiaService();
        this.creditScoringService = new CreditScoringService();
    }

    /**
     * Apply for a new loan
     * POST /api/loans/apply
     */
    applyForLoan = asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user?.userId;
        const { amount, collateralAmount, collateralToken, duration, walletAddress } = req.body;

        if (!userId) {
            throw new AppError('User not authenticated', 401);
        }

        // Validate collateral token address
        const isValidToken = await this.blockchainService.isContract(collateralToken);
        if (!isValidToken) {
            throw new AppError('Invalid collateral token address', 400);
        }

        // ===== FASE 1 DEL DIAGRAMA: Consulta historial crediticio y calcula Score =====
        console.log(`🔍 Starting loan application process for wallet: ${walletAddress}`);

        // Get user's credit score
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new AppError('User not found', 404);
        }

        // Calculate credit score and get analysis
        let creditScore = await this.creditScoringService.getLatestCreditScore(userId);
        if (!creditScore) {
            const calculation = await this.creditScoringService.calculateCreditScore(
                userId,
                user.walletAddress
            );
            creditScore = {
                score: calculation.score,
                factors: calculation.factors,
            };
        }

        // Check eligibility based on credit analysis
        if (creditScore.score < 400) {
            throw new AppError('Credit score too low for loan approval. Minimum score: 400', 403);
        }

        // Calculate interest rate based on credit score (5% - 20% APR)
        const interestRate = this.calculateInterestRate(creditScore.score, duration);

        // Validate collateral ratio (minimum 120%)
        const loanAmount = parseFloat(amount);
        const collateralValue = parseFloat(collateralAmount);
        const collateralRatio = collateralValue / loanAmount;

        if (collateralRatio < 1.2) {
            throw new AppError('Insufficient collateral. Minimum 120% collateral ratio required', 400);
        }

        // ===== FASE 1 CONTINUACIÓN: Sube hash del estado crediticio a Celestia =====
        let celestiaHash: string | undefined;
        let celestiaHeight: number | undefined;
        let celestiaCommitment: string | undefined;

        try {
            console.log(`📡 Submitting credit state hash to Celestia for loan application`);
            
            const creditData = {
                userId,
                walletAddress: user.walletAddress,
                creditScore: creditScore.score,
                loanAmount,
                collateralRatio,
                requestedDuration: duration
            };

            const celestiaResult = await this.celestiaService.submitCreditStateHash(
                user.walletAddress,
                creditScore.score,
                creditData
            );

            celestiaHash = celestiaResult.hash;
            celestiaHeight = celestiaResult.celestiaResult.height;
            celestiaCommitment = celestiaResult.celestiaResult.commitment;

            console.log(`✅ Credit state hash submitted to Celestia:`, {
                hash: celestiaHash,
                height: celestiaHeight,
                commitment: celestiaCommitment
            });

        } catch (celestiaError) {
            console.warn(`⚠️ Failed to submit to Celestia (continuing with loan application):`, celestiaError);
        }

        // Create loan application
        const loan = await prisma.loan.create({
            data: {
                userId,
                amount: amount,
                collateralAmount: collateralAmount,
                collateralToken,
                interestRate: interestRate.toString(),
                duration,
                status: LoanStatus.PENDING,
            },
        });

        // Submit loan application to Celestia for transparency
        try {
            await this.celestiaService.submitLoanApplication(loan.id, {
                loanId: loan.id,
                userId,
                amount,
                collateralAmount,
                collateralToken,
                interestRate,
                duration,
                celestiaHash, // Incluir referencia al hash de estado crediticio
                timestamp: Date.now(),
            });
        } catch (error) {
            console.error('Failed to submit loan application to Celestia:', error);
            // Continue with loan creation even if Celestia submission fails
        }

        res.status(201).json({
            success: true,
            data: {
                loan: {
                    id: loan.id,
                    amount: loan.amount,
                    collateralAmount: loan.collateralAmount,
                    collateralToken: loan.collateralToken,
                    interestRate: loan.interestRate,
                    duration: loan.duration,
                    status: loan.status,
                    createdAt: loan.createdAt,
                },
                creditAnalysis: {
                    score: creditScore.score,
                    approved: true,
                    reasons: ['Credit score meets minimum requirements', 'Sufficient collateral provided']
                },
                celestiaData: celestiaHash ? {
                    hash: celestiaHash,
                    height: celestiaHeight,
                    commitment: celestiaCommitment,
                    message: 'Credit state hash stored in Celestia for transparency'
                } : undefined,
                estimatedApprovalTime: '2-24 hours',
            },
        });
    });

    /**
     * Get loan details
     * GET /api/loans/:id
     */
    getLoanDetails = asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user?.userId;
        const { id } = req.params;

        if (!userId) {
            throw new AppError('User not authenticated', 401);
        }
        if (!id) {
            throw new AppError('Loan id is required', 400);
        }

        const loan = await prisma.loan.findFirst({
            where: {
                id,
                userId, // Ensure user can only access their own loans
            },
            include: {
                repayments: {
                    orderBy: { repaidAt: 'desc' },
                },
            },
        });

        if (!loan) {
            throw new AppError('Loan not found', 404);
        }

        // Calculate loan statistics
        const totalRepaid = loan.repayments.reduce(
            (sum, repayment) => sum + parseFloat(repayment.amount.toString()),
            0
        );

        const loanAmount = parseFloat(loan.amount.toString());
        const interestRate = parseFloat(loan.interestRate.toString());
        const totalOwed = loanAmount * (1 + (interestRate * loan.duration / 365));
        const remainingBalance = Math.max(0, totalOwed - totalRepaid);

        // Calculate days since loan was approved
        const daysSinceApproval = loan.approvedAt
            ? Math.floor((Date.now() - loan.approvedAt.getTime()) / (1000 * 60 * 60 * 24))
            : 0;

        const remainingDays = Math.max(0, loan.duration - daysSinceApproval);

        const loanResponse = {
            id: loan.id,
            userId: loan.userId,
            amount: loan.amount.toString(),
            collateralAmount: loan.collateralAmount.toString(),
            collateralToken: loan.collateralToken,
            interestRate: loan.interestRate.toString(),
            duration: loan.duration,
            status: loan.status,
            createdAt: loan.createdAt,
            approvedAt: loan.approvedAt,
            repaidAt: loan.repaidAt,
            txHash: loan.txHash,
            repayments: loan.repayments,
            statistics: {
                totalOwed,
                totalRepaid,
                remainingBalance,
                daysSinceApproval,
                remainingDays,
                collateralRatio: parseFloat(loan.collateralAmount.toString()) / loanAmount,
            },
        };

        res.status(200).json({
            success: true,
            data: {
                loan: loanResponse,
            },
        });
    });

    /**
     * Process loan repayment
     * POST /api/loans/repay
     */
    repayLoan = asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user?.userId;
        const { loanId, amount, txHash } = req.body;

        if (!userId) {
            throw new AppError('User not authenticated', 401);
        }
        if (!loanId) {
            throw new AppError('loanId is required', 400);
        }
        if (!txHash) {
            throw new AppError('txHash is required', 400);
        }

        // Verify the loan exists and belongs to the user
        const loan = await prisma.loan.findFirst({
            where: {
                id: loanId,
                userId,
                status: LoanStatus.ACTIVE,
            },
            include: {
                repayments: true,
            },
        });

        if (!loan) {
            throw new AppError('Active loan not found', 404);
        }

        // Verify the transaction exists on blockchain
        const transaction = await this.blockchainService.verifyTransaction(txHash);
        if (transaction.status !== 1) {
            throw new AppError('Transaction failed or not confirmed', 400);
        }

        // Check if transaction hash is already used
        const existingRepayment = await prisma.loanRepayment.findUnique({
            where: { txHash },
        });

        if (existingRepayment) {
            throw new AppError('Transaction hash already used for repayment', 400);
        }

        // Calculate loan statistics
        const totalRepaid = loan.repayments.reduce(
            (sum, repayment) => sum + parseFloat(repayment.amount.toString()),
            0
        );

        const loanAmount = parseFloat(loan.amount.toString());
        const interestRate = parseFloat(loan.interestRate.toString());
        const totalOwed = loanAmount * (1 + (interestRate * loan.duration / 365));
        const newTotalRepaid = totalRepaid + parseFloat(amount);

        // Create repayment record
        const repayment = await prisma.loanRepayment.create({
            data: {
                loanId,
                amount,
                txHash,
            },
        });

        // Check if loan is fully repaid
        let updatedLoan = loan;
        if (newTotalRepaid >= totalOwed) {
            updatedLoan = await prisma.loan.update({
                where: { id: loanId },
                data: {
                    status: LoanStatus.REPAID,
                    repaidAt: new Date(),
                },
                include: { repayments: true },
            });
        }

        // Submit repayment to Celestia
        try {
            await this.celestiaService.submitLoanRepayment(loanId, {
                loanId,
                repaymentId: repayment.id,
                amount,
                txHash,
                timestamp: Date.now(),
                totalRepaid: newTotalRepaid,
                fullyRepaid: updatedLoan.status === LoanStatus.REPAID,
            });
        } catch (error) {
            console.error('Failed to submit repayment to Celestia:', error);
            // Continue with repayment processing
        }

        res.status(200).json({
            success: true,
            data: {
                repayment,
                loan: {
                    status: updatedLoan.status,
                    totalRepaid: newTotalRepaid,
                    remainingBalance: Math.max(0, totalOwed - newTotalRepaid),
                    fullyRepaid: updatedLoan.status === LoanStatus.REPAID,
                },
            },
        });
    });

    /**
     * Get all loans for a user
     * GET /api/loans
     */
    getUserLoans = asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user?.userId;
        const { page = 1, limit = 10, status } = req.query;

        if (!userId) {
            throw new AppError('User not authenticated', 401);
        }

        const skip = (Number(page) - 1) * Number(limit);
        const whereClause: any = { userId };

        if (status && Object.values(LoanStatus).includes(status as LoanStatus)) {
            whereClause.status = status;
        }

        const [loans, totalCount] = await Promise.all([
            prisma.loan.findMany({
                where: whereClause,
                include: {
                    repayments: {
                        orderBy: { repaidAt: 'desc' },
                    },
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
     * Calculate interest rate based on credit score and duration
     */
    private calculateInterestRate(creditScore: number, duration: number): number {
        // Base rate calculation
        let baseRate = 0.20; // 20% for lowest credit scores

        if (creditScore >= 800) {
            baseRate = 0.05; // 5% for excellent credit
        } else if (creditScore >= 700) {
            baseRate = 0.08; // 8% for good credit
        } else if (creditScore >= 600) {
            baseRate = 0.12; // 12% for fair credit
        } else if (creditScore >= 400) {
            baseRate = 0.16; // 16% for poor credit
        }

        // Duration adjustment (longer loans get slightly higher rates)
        const durationMultiplier = 1 + (duration - 30) / 3650; // +0.1% per day over 30 days

        return Math.min(0.25, baseRate * durationMultiplier); // Cap at 25%
    }

    /**
     * Get Celestia DA history for a wallet
     * GET /api/loans/celestia/history/:walletAddress
     */
    getCelestiaHistory = asyncHandler(async (req: Request, res: Response) => {
        const { walletAddress } = req.params;
        
        if (!walletAddress) {
            throw new AppError('Wallet address is required', 400);
        }

        try {
            console.log(`📡 Fetching Celestia history for wallet: ${walletAddress}`);

            // Get both credit and reputation history from Celestia
            const [creditHistory, reputationHistory] = await Promise.all([
                this.celestiaService.getCreditHashHistory(walletAddress),
                this.celestiaService.getReputationHashHistory(walletAddress)
            ]);

            // Combine and sort by timestamp (most recent first)
            const combinedHistory = [
                ...creditHistory.map(item => ({
                    ...item,
                    type: 'credit_state' as const,
                    timestamp: new Date().toISOString() // In real implementation, get from Celestia
                })),
                ...reputationHistory.map(item => ({
                    ...item,
                    type: 'reputation_state' as const,
                    timestamp: new Date().toISOString() // In real implementation, get from Celestia
                }))
            ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

            res.status(200).json({
                success: true,
                data: {
                    walletAddress,
                    totalRecords: combinedHistory.length,
                    creditRecords: creditHistory.length,
                    reputationRecords: reputationHistory.length,
                    history: combinedHistory,
                    message: 'Celestia data availability history retrieved successfully'
                }
            });

        } catch (error) {
            console.error('Error fetching Celestia history:', error);
            throw new AppError('Failed to fetch Celestia history', 500);
        }
    });
}