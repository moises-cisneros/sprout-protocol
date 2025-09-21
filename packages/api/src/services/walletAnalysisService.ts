import { CelestiaService } from './celestiaService';

interface WalletAnalysisResult {
    creditScore: number; // 0-100 range
    maxLoanAmount: string; // Max loan amount in USDT based on score
    availableLoanAmount: string; // Available amount after current loans
    loanTier: 'BASIC' | 'BRONZE' | 'SILVER' | 'GOLD';
    baseFee: string; // Base fee in USDT
    actualFee: string; // Actual fee after score discount
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
    collateral: {
        requiredAmount: string; // 20% collateral in USDT
        userDeposits: string; // Amount user needs to deposit
        totalReceived: string; // Total loan amount user receives (100% of loan)
    };
    eligibility: {
        eligible: boolean;
        reasons: string[];
        requirements: string[];
    };
    metrics: {
        transactionCount: number;
        totalVolume: string;
        avgTransactionValue: string;
        uniqueAddresses: number;
        liquidityScore: number;
        defiInteractions: number;
        walletAge: number;
        balanceStability: number;
        networkActivity: number;
        riskIndicators: string[];
        // New scoring factors
        paymentHistory: number; // 0-40 points
        currentDebt: number; // 0-30 points  
        accountAge: number; // 0-20 points
        activeLoans: number; // 0-10 points
        penaltyPoints: number; // Negative points for defaults
    };
    // Celestia DA integration
    celestiaHash?: string | undefined;
    celestiaHeight?: number | undefined;
    celestiaCommitment?: string | undefined;
}

export class WalletAnalysisService {
    // New credit scoring constants (0-100 system)
    private readonly DEFAULT_SCORE = 60;
    private readonly MIN_SCORE = 0;
    private readonly MAX_SCORE = 100;
    
    // Loan tiers based on credit score
    private readonly LOAN_TIERS = {
        BASIC: { minScore: 0, maxLoanAmount: 100, baseFee: 2.0 },    // 0-69 pts
        BRONZE: { minScore: 70, maxLoanAmount: 200, baseFee: 3.0 },  // 70-79 pts
        SILVER: { minScore: 80, maxLoanAmount: 300, baseFee: 4.0 },  // 80-89 pts
        GOLD: { minScore: 90, maxLoanAmount: 400, baseFee: 5.0 }     // 90-100 pts
    };
    
    // Grace period for loan repayment (15 days)
    private readonly GRACE_PERIOD_DAYS = 15;
    private readonly LIGHT_DELAY_DAYS = 7;    // 1-7 days
    private readonly MEDIUM_DELAY_DAYS = 12;  // 8-12 days
    private readonly SEVERE_DELAY_DAYS = 15;  // 13-15 days
    
    // Collateral percentage
    private readonly COLLATERAL_PERCENTAGE = 20; // 20% collateral required
    
    private readonly celestiaService: CelestiaService;

    constructor() {
        this.celestiaService = new CelestiaService();
    }

    async analyzeWallet(walletAddress: string): Promise<WalletAnalysisResult> {
        try {
            console.log(`🔍 Starting wallet analysis for: ${walletAddress}`);

            // Get current user loans to calculate available amounts
            const currentLoans = await this.getCurrentUserLoans(walletAddress);
            
            // Simular análisis básico con nuevo sistema de scoring
            const mockMetrics = {
                transactionCount: 25,
                totalVolume: '1250.50',
                avgTransactionValue: '50.02',
                uniqueAddresses: 15,
                liquidityScore: 75,
                defiInteractions: 5,
                walletAge: 90, // 3+ months for testing
                balanceStability: 80,
                networkActivity: 65,
                riskIndicators: [],
                // New scoring factors
                paymentHistory: 35, // 0-40 points (good history)
                currentDebt: 25,    // 0-30 points (low current debt)
                accountAge: 18,     // 0-20 points (3+ months)
                activeLoans: 8,     // 0-10 points (few active loans)  
                penaltyPoints: 0    // No penalties
            };

            const creditScore = this.calculateNewCreditScore(mockMetrics);
            const loanTier = this.determineLoanTier(creditScore);
            const eligibility = this.determineEligibility(creditScore, mockMetrics);
            const maxLoanAmount = this.getMaxLoanAmount(creditScore);
            const availableLoanAmount = this.calculateAvailableLoanAmount(maxLoanAmount, currentLoans);
            const { baseFee, actualFee } = this.calculateFees(creditScore, parseFloat(maxLoanAmount));
            const riskLevel = this.determineRiskLevel(creditScore);
            const collateral = this.calculateCollateral(parseFloat(availableLoanAmount));

            // ===== FASE 1 DEL DIAGRAMA: Subir hash del estado crediticio a Celestia =====
            console.log(`📡 Submitting credit state hash to Celestia for wallet: ${walletAddress}`);
            
            let celestiaHash: string | undefined;
            let celestiaHeight: number | undefined; 
            let celestiaCommitment: string | undefined;

            try {
                const creditData = {
                    walletAddress,
                    creditScore,
                    transactionHistory: mockMetrics,
                    loanTier,
                    maxLoanAmount,
                    availableLoanAmount,
                    riskFactors: {
                        riskLevel,
                        riskIndicators: mockMetrics.riskIndicators
                    }
                };

                const celestiaResult = await this.celestiaService.submitCreditStateHash(
                    walletAddress,
                    creditScore,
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
                console.warn(`⚠️ Failed to submit to Celestia (continuing with analysis):`, celestiaError);
                // Continuamos con el análisis aunque falle Celestia
            }

            const result: WalletAnalysisResult = {
                creditScore,
                maxLoanAmount,
                availableLoanAmount,
                loanTier,
                baseFee,
                actualFee,
                riskLevel,
                collateral,
                eligibility,
                metrics: mockMetrics,
                // Campos de Celestia DA
                celestiaHash,
                celestiaHeight,
                celestiaCommitment
            };

            console.log(`✅ Wallet analysis completed. Credit Score: ${creditScore}/100, Tier: ${loanTier}, Risk: ${riskLevel}`);
            if (celestiaHash) {
                console.log(`📡 Celestia DA integration successful - Hash: ${celestiaHash.substring(0, 12)}...`);
            }
            
            return result;

        } catch (error) {
            console.error('❌ Error during wallet analysis:', error);
            throw new Error(`Wallet analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Get current user loans to calculate available loan amount
     */
    private async getCurrentUserLoans(_walletAddress: string): Promise<any[]> {
        try {
            // This would normally query the database for current active loans
            // For now, return mock data
            return [];
        } catch (error) {
            console.error('Error fetching current user loans:', error);
            return [];
        }
    }

    /**
     * Calculate credit score using new 0-100 system
     * 60 pts default + weighted factors
     */
    private calculateNewCreditScore(metrics: any): number {
        let score = this.DEFAULT_SCORE; // Start with 60 points
        
        // Add scoring factors
        score += metrics.paymentHistory;  // 0-40 points
        score += metrics.currentDebt;     // 0-30 points  
        score += metrics.accountAge;      // 0-20 points
        score += metrics.activeLoans;     // 0-10 points
        
        // Subtract penalty points
        score -= metrics.penaltyPoints;
        
        // Ensure score stays within bounds
        return Math.max(this.MIN_SCORE, Math.min(this.MAX_SCORE, score));
    }

    /**
     * Determine loan tier based on credit score
     */
    private determineLoanTier(creditScore: number): 'BASIC' | 'BRONZE' | 'SILVER' | 'GOLD' {
        if (creditScore >= 90) return 'GOLD';
        if (creditScore >= 80) return 'SILVER';
        if (creditScore >= 70) return 'BRONZE';
        return 'BASIC';
    }

    /**
     * Get maximum loan amount based on credit score
     */
    private getMaxLoanAmount(creditScore: number): string {
        const tier = this.determineLoanTier(creditScore);
        return this.LOAN_TIERS[tier].maxLoanAmount.toString();
    }

    /**
     * Calculate available loan amount considering current loans
     */
    private calculateAvailableLoanAmount(maxLoanAmount: string, currentLoans: any[]): string {
        const maxAmount = parseFloat(maxLoanAmount);
        const currentLoanAmount = currentLoans.reduce((sum, loan) => {
            return sum + parseFloat(loan.amount || '0');
        }, 0);
        
        const available = Math.max(0, maxAmount - currentLoanAmount);
        return available.toFixed(2);
    }

    /**
     * Calculate fees based on credit score and loan tier
     */
    private calculateFees(creditScore: number, loanAmount: number): { baseFee: string, actualFee: string } {
        const tier = this.determineLoanTier(creditScore);
        let baseFee = this.LOAN_TIERS[tier].baseFee;
        
        // Scale base fee if borrowing in lower tier range
        if (tier === 'BRONZE' && loanAmount <= 100) {
            baseFee = 2.0; // Use BASIC tier fee for amounts <= 100 USDT
        } else if (tier === 'SILVER' && loanAmount <= 200) {
            baseFee = 3.0; // Use BRONZE tier fee for amounts <= 200 USDT
        } else if (tier === 'GOLD' && loanAmount <= 300) {
            baseFee = 4.0; // Use SILVER tier fee for amounts <= 300 USDT
        }
        
        // Apply score-based discount
        let actualFee = baseFee;
        const scoreBonus = Math.floor((creditScore % 10)); // 0-9 bonus within tier
        if (scoreBonus >= 5) {
            actualFee = Math.max(1.0, baseFee - 1.0); // Minimum $1 fee
        }
        
        return {
            baseFee: baseFee.toFixed(2),
            actualFee: actualFee.toFixed(2)
        };
    }

    private determineEligibility(creditScore: number, metrics: any): WalletAnalysisResult['eligibility'] {
        const reasons: string[] = [];
        const requirements: string[] = [];
        let eligible = true;

        // Minimum score requirement
        if (creditScore < 60) {
            eligible = false;
            reasons.push('Credit score below minimum threshold (60)');
            requirements.push('Improve payment history and reduce current debt');
        }

        // Account age requirement (3 months)
        if (metrics.walletAge < 90) { // 90 days = 3 months
            eligible = false;
            reasons.push('Account too new (minimum 3 months required)');
            requirements.push('Wait until account is at least 3 months old');
        }

        // Transaction count requirement
        if (metrics.transactionCount < 10) {
            eligible = false;
            reasons.push('Insufficient transaction history');
            requirements.push('Complete at least 10 transactions');
        }

        if (eligible) {
            reasons.push('All eligibility criteria met');
        }

        return { eligible, reasons, requirements };
    }

    private determineRiskLevel(creditScore: number): 'LOW' | 'MEDIUM' | 'HIGH' {
        if (creditScore >= 80) return 'LOW';
        if (creditScore >= 70) return 'MEDIUM';
        return 'HIGH';
    }

    /**
     * Calculate collateral requirements (20% of loan amount)
     */
    private calculateCollateral(loanAmount: number): {
        requiredAmount: string;
        userDeposits: string;
        totalReceived: string;
    } {
        const collateralAmount = loanAmount * (this.COLLATERAL_PERCENTAGE / 100);
        
        return {
            requiredAmount: collateralAmount.toFixed(2),
            userDeposits: collateralAmount.toFixed(2), // User deposits 20% as collateral
            totalReceived: loanAmount.toFixed(2) // User receives 100% of loan amount
        };
    }

    /**
     * Calculate penalty points based on delay severity
     */
    private calculateDelayPenalty(daysLate: number): number {
        if (daysLate <= this.LIGHT_DELAY_DAYS) {
            return 5; // Light penalty: 5 points
        } else if (daysLate <= this.MEDIUM_DELAY_DAYS) {
            return 10; // Medium penalty: 10 points
        } else if (daysLate <= this.SEVERE_DELAY_DAYS) {
            return 20; // Severe penalty: 20 points
        } else {
            return 30; // Default penalty: 30 points
        }
    }

    /**
     * Check if loan is within grace period
     */
    private isWithinGracePeriod(daysLate: number): boolean {
        return daysLate <= this.GRACE_PERIOD_DAYS;
    }

    // Keep old methods for backwards compatibility but mark as deprecated
    private calculateCreditScore(metrics: any): number {
        // Legacy method - use calculateNewCreditScore instead
        return this.calculateNewCreditScore(metrics);
    }

    private calculateMaxLoanAmount(_creditScore: number, _balance: string, _metrics: any): string {
        // Legacy method - use getMaxLoanAmount instead
        return this.getMaxLoanAmount(_creditScore);
    }
}

export default WalletAnalysisService;