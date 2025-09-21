import cron from 'node-cron';
import prisma from '@/config/database';
import { CelestiaService } from '@/services/celestiaService';
import { WebhookService } from '@/services/webhookService';
import { LoanStatus } from '@prisma/client';

export class LoanManagementService {
    private celestiaService: CelestiaService;
    private webhookService: WebhookService;
    private isRunning: boolean = false;

    constructor() {
        this.celestiaService = new CelestiaService();
        this.webhookService = new WebhookService();
        
        this.initializeContract();
    }

    private async initializeContract() {
        try {


            console.log('✅ Loan management contract initialized');
        } catch (error) {
            console.error('❌ Failed to initialize loan management contract:', error);
        }
    }

    /**
     * Start all cron jobs for loan management
     */
    public startCronJobs() {
        if (this.isRunning) {
            console.log('🔄 Cron jobs already running');
            return;
        }

        console.log('⏰ Starting loan management cron jobs...');
        this.isRunning = true;

        // Check for overdue loans every hour
        cron.schedule('0 * * * *', async () => {
            console.log('🔍 Running overdue loans check...');
            await this.checkOverdueLoans();
        });

        // Process liquidations every 6 hours
        cron.schedule('0 */6 * * *', async () => {
            console.log('⚡ Running liquidation process...');
            await this.processLiquidations();
        });

        // Update credit scores daily at midnight
        cron.schedule('0 0 * * *', async () => {
            console.log('📊 Running daily credit score updates...');
            await this.updateCreditScores();
        });

        // Generate daily reports at 1 AM
        cron.schedule('0 1 * * *', async () => {
            console.log('📈 Generating daily reports...');
            await this.generateDailyReports();
        });

        console.log('✅ All cron jobs started successfully');
    }

    /**
     * Stop all cron jobs
     */
    public stopCronJobs() {
        if (!this.isRunning) return;

        console.log('🛑 Stopping loan management cron jobs...');
        // In a production environment, you would store task references and destroy them individually
        // For now, we'll just mark as not running
        this.isRunning = false;
        console.log('✅ All cron jobs stopped');
    }

    /**
     * Check for overdue loans
     */
    private async checkOverdueLoans(): Promise<void> {
        try {
            // Get overdue loans from database
            const currentTime = new Date();
            const overdueLoans = await prisma.loan.findMany({
                where: {
                    status: LoanStatus.ACTIVE,
                    dueDate: {
                        lt: currentTime
                    }
                },
                include: {
                    user: true
                }
            });

            console.log(`📋 Found ${overdueLoans.length} overdue loans`);

            for (const loan of overdueLoans) {
                if (!loan.dueDate) {
                    console.warn(`⚠️ Loan ${loan.id} has no due date, skipping`);
                    continue;
                }

                const daysPastDue = Math.floor(
                    (currentTime.getTime() - loan.dueDate.getTime()) / (1000 * 60 * 60 * 24)
                );

                if (daysPastDue >= 1 && daysPastDue < 15) {
                    // Grace period - send notification but don't liquidate
                    await this.handleGracePeriod(loan, daysPastDue);
                } else if (daysPastDue >= 15) {
                    // Liquidation period
                    await this.markForLiquidation(loan, daysPastDue);
                }
            }

        } catch (error) {
            console.error('❌ Error checking overdue loans:', error);
        }
    }

    /**
     * Handle loans in grace period (1-14 days overdue)
     */
    private async handleGracePeriod(loan: any, daysPastDue: number): Promise<void> {
        try {
            console.log(`⚠️ Loan ${loan.id} is ${daysPastDue} days overdue (grace period)`);

            // Update loan status to overdue if not already
            if (loan.status !== LoanStatus.OVERDUE) {
                await prisma.loan.update({
                    where: { id: loan.id },
                    data: { 
                        status: LoanStatus.OVERDUE,
                        overdueAt: new Date()
                    }
                });

                // Notify via webhooks
                await this.webhookService.notifyAll('loan.overdue', {
                    loanId: loan.id,
                    borrower: loan.user.walletAddress,
                    amount: loan.amount,
                    daysPastDue,
                    gracePeriod: true
                });
            }

            // Send daily reminders for first 7 days
            if (daysPastDue <= 7) {
                await this.sendOverdueNotification(loan, daysPastDue);
            }

        } catch (error) {
            console.error(`❌ Error handling grace period for loan ${loan.id}:`, error);
        }
    }

    /**
     * Mark loan for liquidation
     */
    private async markForLiquidation(loan: any, daysPastDue: number): Promise<void> {
        try {
            console.log(`🚨 Marking loan ${loan.id} for liquidation (${daysPastDue} days overdue)`);

            // Update loan status
            await prisma.loan.update({
                where: { id: loan.id },
                data: { 
                    status: LoanStatus.PENDING_LIQUIDATION,
                    markedForLiquidationAt: new Date()
                }
            });

            // Notify via webhooks
            await this.webhookService.notifyAll('loan.marked_for_liquidation', {
                loanId: loan.id,
                borrower: loan.user.walletAddress,
                amount: loan.amount,
                collateralAmount: loan.collateralAmount,
                daysPastDue
            });

        } catch (error) {
            console.error(`❌ Error marking loan ${loan.id} for liquidation:`, error);
        }
    }

    /**
     * Process liquidations for loans marked for liquidation
     */
    private async processLiquidations(): Promise<void> {
        try {
            const loansToLiquidate = await prisma.loan.findMany({
                where: {
                    status: LoanStatus.PENDING_LIQUIDATION
                },
                include: {
                    user: true
                }
            });

            console.log(`⚡ Processing ${loansToLiquidate.length} liquidations`);

            for (const loan of loansToLiquidate) {
                await this.liquidateLoan(loan);
            }

        } catch (error) {
            console.error('❌ Error processing liquidations:', error);
        }
    }

    /**
     * Liquidate a specific loan
     */
    private async liquidateLoan(loan: any): Promise<void> {
        try {
            console.log(`💥 Liquidating loan ${loan.id} for borrower ${loan.user.walletAddress}`);

            // This would interact with the smart contract to liquidate the loan
            // For now, we'll simulate the liquidation process
            
            // Update loan status
            await prisma.loan.update({
                where: { id: loan.id },
                data: { 
                    status: LoanStatus.LIQUIDATED,
                    liquidatedAt: new Date()
                }
            });

            // Update borrower's credit score (penalty)
            const creditScorePenalty = 50; // 50 point penalty for liquidation
            const newCreditScore = Math.max(300, (loan.user.creditScore || 500) - creditScorePenalty);

            await prisma.user.update({
                where: { id: loan.user.id },
                data: {
                    creditScore: newCreditScore,
                    lastCreditUpdate: new Date()
                }
            });

            // Submit liquidation to Celestia
            await this.celestiaService.submitLoanLiquidation(loan.id, {
                loanId: loan.id,
                borrower: loan.user.walletAddress,
                collateralLiquidated: loan.collateralAmount,
                oldCreditScore: loan.user.creditScore || 500,
                newCreditScore,
                timestamp: Date.now()
            });

            // Notify via webhooks
            await this.webhookService.notifyAll('loan.liquidated', {
                loanId: loan.id,
                borrower: loan.user.walletAddress,
                amount: loan.amount,
                collateralLiquidated: loan.collateralAmount,
                oldCreditScore: loan.user.creditScore || 500,
                newCreditScore
            });

            console.log(`✅ Successfully liquidated loan ${loan.id}`);

        } catch (error) {
            console.error(`❌ Error liquidating loan ${loan.id}:`, error);
        }
    }

    /**
     * Update credit scores based on payment history and activity
     */
    private async updateCreditScores(): Promise<void> {
        try {
            console.log('📊 Starting daily credit score updates...');

            const users = await prisma.user.findMany({
                include: {
                    loans: {
                        where: {
                            status: {
                                in: [LoanStatus.REPAID, LoanStatus.LIQUIDATED, LoanStatus.ACTIVE]
                            }
                        }
                    }
                }
            });

            for (const user of users) {
                await this.updateUserCreditScore(user);
            }

            console.log(`✅ Updated credit scores for ${users.length} users`);

        } catch (error) {
            console.error('❌ Error updating credit scores:', error);
        }
    }

    /**
     * Update credit score for a specific user
     */
    private async updateUserCreditScore(user: any): Promise<void> {
        try {
            const oldScore = user.creditScore || 500;
            let newScore = oldScore;

            // Calculate score based on loan history
            const totalLoans = user.loans.length;
            const repaidLoans = user.loans.filter((loan: any) => loan.status === LoanStatus.REPAID).length;
            const liquidatedLoans = user.loans.filter((loan: any) => loan.status === LoanStatus.LIQUIDATED).length;

            if (totalLoans > 0) {
                const repaymentRate = repaidLoans / totalLoans;
                
                // Bonus for good repayment history
                if (repaymentRate >= 0.9) {
                    newScore += 5; // 5 point bonus for 90%+ repayment rate
                } else if (repaymentRate >= 0.7) {
                    newScore += 2; // 2 point bonus for 70-89% repayment rate
                }

                // Penalty for liquidations
                newScore -= liquidatedLoans * 10; // 10 point penalty per liquidation
            }

            // Ensure score stays within bounds
            newScore = Math.max(300, Math.min(850, newScore));

            if (newScore !== oldScore) {
                await prisma.user.update({
                    where: { id: user.id },
                    data: {
                        creditScore: newScore,
                        lastCreditUpdate: new Date()
                    }
                });

                // Submit to Celestia
                await this.celestiaService.submitReputationUpdate(user.walletAddress, {
                    user: user.walletAddress,
                    oldScore,
                    newScore,
                    reason: 'daily_update',
                    timestamp: Date.now()
                });

                console.log(`📈 Updated credit score for ${user.walletAddress}: ${oldScore} → ${newScore}`);
            }

        } catch (error) {
            console.error(`❌ Error updating credit score for user ${user.id}:`, error);
        }
    }

    /**
     * Send overdue notification
     */
    private async sendOverdueNotification(loan: any, daysPastDue: number): Promise<void> {
        try {
            // In a real implementation, this would send email/SMS notifications
            console.log(`📧 Sending overdue notification for loan ${loan.id} (${daysPastDue} days overdue)`);

            // Notify via webhooks
            await this.webhookService.notifyAll('loan.overdue_reminder', {
                loanId: loan.id,
                borrower: loan.user.walletAddress,
                amount: loan.amount,
                daysPastDue,
                reminderType: 'daily'
            });

        } catch (error) {
            console.error(`❌ Error sending overdue notification for loan ${loan.id}:`, error);
        }
    }

    /**
     * Generate daily reports
     */
    private async generateDailyReports(): Promise<void> {
        try {
            console.log('📈 Generating daily loan reports...');

            const today = new Date();
            const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

            // Get loan statistics
            const stats = await prisma.loan.aggregate({
                where: {
                    createdAt: {
                        gte: yesterday,
                        lt: today
                    }
                },
                _count: { id: true },
                _sum: { amount: true }
            });

            const overdueCount = await prisma.loan.count({
                where: {
                    status: LoanStatus.OVERDUE
                }
            });

            const liquidatedCount = await prisma.loan.count({
                where: {
                    status: LoanStatus.LIQUIDATED,
                    liquidatedAt: {
                        gte: yesterday,
                        lt: today
                    }
                }
            });

            const report = {
                date: today.toISOString().split('T')[0],
                newLoans: stats._count.id || 0,
                totalVolume: stats._sum.amount || '0',
                overdueLoans: overdueCount,
                liquidatedToday: liquidatedCount,
                timestamp: Date.now()
            };

            // Submit report to Celestia
            await this.celestiaService.submitData({ ...report, type: 'daily_report' });

            // Notify via webhooks
            await this.webhookService.notifyAll('report.daily', report);

            console.log(`✅ Daily report generated:`, report);

        } catch (error) {
            console.error('❌ Error generating daily reports:', error);
        }
    }

    /**
     * Get loan management statistics
     */
    public async getStatistics() {
        try {
            const totalLoans = await prisma.loan.count();
            const activeLoans = await prisma.loan.count({ where: { status: LoanStatus.ACTIVE } });
            const overdueLoans = await prisma.loan.count({ where: { status: LoanStatus.OVERDUE } });
            const liquidatedLoans = await prisma.loan.count({ where: { status: LoanStatus.LIQUIDATED } });

            return {
                totalLoans,
                activeLoans,
                overdueLoans,
                liquidatedLoans,
                isRunning: this.isRunning
            };
        } catch (error) {
            console.error('❌ Error getting loan management statistics:', error);
            throw error;
        }
    }
}