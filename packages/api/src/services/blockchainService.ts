import { ethers } from 'ethers';
import config from '../config';
import { AppError } from '../middleware/errorHandler';

// Contract ABIs - simplified for main functions
const SPROUT_MAIN_ABI = [
    'function requestLoan(uint256 amount) external',
    'function repayLoan(uint256 loanId) external payable',
    'function getLoan(uint256 loanId) external view returns (uint256, address, uint256, uint256, uint256, bool)',
    'function depositCollateral() external payable',
    'function withdrawCollateral(uint256 amount) external',
    'function borrowerCollateral(address) external view returns (uint256)',
    'function borrowerLoans(address, uint256) external view returns (uint256)',
    'function loans(uint256) external view returns (uint256, address, uint256, uint256, uint256, bool)',
    'event LoanRequested(uint256 indexed loanId, address indexed borrower, uint256 amount)',
    'event LoanRepaid(uint256 indexed loanId, address indexed borrower, uint256 amount)'
];

const SPROUT_REPUTATION_ABI = [
    'function getCreditScore(address user) external view returns (uint256, uint256, bytes32, bool)',
    'function getCreditScoreValue(address user) external view returns (uint256)',
    'function updateCreditScore(address user, uint256 score, bytes32 dataHash) external',
    'function getReputationData(address user) external view returns (uint256, uint256, uint256, uint256, uint256, uint256, uint256)',
    'function updateReputation(address user, bool loanRepaid, uint256 loanAmount, uint256 repaymentTime) external'
];

const ERC20_ABI = [
    'function balanceOf(address owner) external view returns (uint256)',
    'function transfer(address to, uint256 amount) external returns (bool)',
    'function transferFrom(address from, address to, uint256 amount) external returns (bool)',
    'function approve(address spender, uint256 amount) external returns (bool)',
    'function allowance(address owner, address spender) external view returns (uint256)',
    'function decimals() external view returns (uint8)'
];

export interface OnChainMetrics {
    transactionCount: number;
    totalVolume: string;
    uniqueAddresses: number;
    avgTransactionValue: string;
    liquidityScore: number;
    defiInteractions: number;
}

export interface BlockchainTransaction {
    hash: string;
    blockNumber: number;
    gasUsed: string;
    effectiveGasPrice: string;
    status: number;
}

export interface WalletMetrics extends OnChainMetrics {
    balance: string;
    balanceUSD: string;
    nativeTokenBalance: string;
    walletAge: number;
    lastActivityDate: Date | null;
    riskScore: number;
}

export interface LoanData {
    id: number;
    borrower: string;
    amount: string;
    collateralAmount: string;
    dueDate: number;
    repaid: boolean;
}

export interface CreditScoreData {
    score: number;
    lastUpdated: number;
    dataHash: string;
    isValid: boolean;
}

export interface ReputationData {
    totalLoans: number;
    repaidLoans: number;
    defaultedLoans: number;
    totalBorrowed: string;
    totalRepaid: string;
    averageRepaymentTime: number;
    lastActivity: number;
}

export class BlockchainService {
    private provider: ethers.JsonRpcProvider;
    private mantleProvider: ethers.JsonRpcProvider;
    private signer: ethers.Wallet;
    private sproutMainContract?: ethers.Contract;
    private sproutReputationContract?: ethers.Contract;
    private usdtContract?: ethers.Contract;

    constructor() {
        // Original provider for analytics
        this.provider = new ethers.JsonRpcProvider(config.blockchain.polygonRpcUrl);
        
        // Mantle provider for contracts
        this.mantleProvider = new ethers.JsonRpcProvider(config.blockchain.mantleRpcUrl);
        this.signer = new ethers.Wallet(config.blockchain.privateKey, this.mantleProvider);

        // Initialize contracts if addresses are available
        if (config.blockchain.sproutMainAddress) {
            this.sproutMainContract = new ethers.Contract(
                config.blockchain.sproutMainAddress,
                SPROUT_MAIN_ABI,
                this.signer
            );
        }

        if (config.blockchain.sproutReputationAddress) {
            this.sproutReputationContract = new ethers.Contract(
                config.blockchain.sproutReputationAddress,
                SPROUT_REPUTATION_ABI,
                this.signer
            );
        }

        if (config.blockchain.usdtAddress) {
            this.usdtContract = new ethers.Contract(
                config.blockchain.usdtAddress,
                ERC20_ABI,
                this.signer
            );
        }

        console.log('🔗 BlockchainService initialized with contracts:');
        console.log(`   📄 SproutMain: ${config.blockchain.sproutMainAddress}`);
        console.log(`   📄 SproutReputation: ${config.blockchain.sproutReputationAddress}`);
        console.log(`   💰 USDT: ${config.blockchain.usdtAddress}`);
    }

    // Helper methods to ensure contracts are initialized
    private getSproutMainContract(): ethers.Contract {
        if (!this.sproutMainContract) {
            throw new Error('SproutMain contract not initialized');
        }
        return this.sproutMainContract as ethers.Contract;
    }

    private getSproutReputationContract(): ethers.Contract {
        if (!this.sproutReputationContract) {
            throw new Error('SproutReputation contract not initialized');
        }
        return this.sproutReputationContract as ethers.Contract;
    }

    private getUsdtContract(): ethers.Contract {
        if (!this.usdtContract) {
            throw new Error('USDT contract not initialized');
        }
        return this.usdtContract as ethers.Contract;
    }

    async getWalletMetrics(walletAddress: string): Promise<WalletMetrics> {
        try {
            if (!ethers.isAddress(walletAddress)) {
                throw new AppError('Invalid wallet address format', 400);
            }

            // Mock data for hackathon demo
            const mockMetrics: WalletMetrics = {
                transactionCount: 50,
                totalVolume: '5.5',
                uniqueAddresses: 25,
                avgTransactionValue: '0.11',
                liquidityScore: 75,
                defiInteractions: 12,
                balance: '1000.00',
                balanceUSD: '1000.00',
                nativeTokenBalance: '0.5',
                walletAge: 120,
                lastActivityDate: new Date(),
                riskScore: 35
            };

            return mockMetrics;
        } catch (error) {
            console.error('❌ Error getting wallet metrics:', error);
            throw new AppError(
                `Failed to analyze wallet: ${error instanceof Error ? error.message : 'Unknown error'}`,
                500
            );
        }
    }

    async checkLoanEligibility(walletAddress: string, requestedAmount: number): Promise<{
        eligible: boolean;
        maxAmount: number;
        reasons: string[];
    }> {
        try {
            const metrics = await this.getWalletMetrics(walletAddress);
            const balance = parseFloat(metrics.balance);
            
            const reasons: string[] = [];
            let eligible = true;
            let maxAmount = 0;

            if (metrics.walletAge < 30) {
                eligible = false;
                reasons.push('Wallet age must be at least 30 days');
            }

            if (metrics.transactionCount < 10) {
                eligible = false;
                reasons.push('Minimum 10 transactions required');
            }

            if (balance < 50) {
                eligible = false;
                reasons.push('Minimum $50 USDT balance required');
            }

            if (metrics.riskScore > 80) {
                eligible = false;
                reasons.push('High risk score detected');
            }

            if (eligible) {
                const baseAmount = balance * 0.7;
                const riskMultiplier = (100 - metrics.riskScore) / 100;
                maxAmount = Math.floor(baseAmount * riskMultiplier);
                maxAmount = Math.min(maxAmount, 5000);

                if (requestedAmount > maxAmount) {
                    eligible = false;
                    reasons.push(`Requested amount exceeds maximum allowed: $${maxAmount}`);
                }
            }

            return { eligible, maxAmount, reasons };
        } catch (error) {
            return { eligible: false, maxAmount: 0, reasons: ['Error analyzing wallet data'] };
        }
    }

    async verifyTransaction(txHash: string): Promise<BlockchainTransaction> {
        try {
            const receipt = await this.provider.getTransactionReceipt(txHash);
            if (!receipt) {
                throw new AppError('Transaction not found', 404);
            }

            return {
                hash: receipt.hash,
                blockNumber: receipt.blockNumber,
                gasUsed: receipt.gasUsed.toString(),
                effectiveGasPrice: '20000000000',
                status: receipt.status || 0
            };
        } catch (error) {
            if (error instanceof AppError) {
                throw error;
            }
            throw new AppError('Failed to verify transaction', 500);
        }
    }

    async getCurrentGasPrice(): Promise<string> {
        try {
            const gasPrice = await this.provider.getFeeData();
            return gasPrice.gasPrice?.toString() || '20000000000';
        } catch (error) {
            return '20000000000';
        }
    }

    async isContract(address: string): Promise<boolean> {
        try {
            const code = await this.provider.getCode(address);
            return code !== '0x';
        } catch (error) {
            return false;
        }
    }

    // ===== CONTRACT INTEGRATION METHODS =====

    /**
     * Get credit score from blockchain
     */
    async getCreditScore(walletAddress: string): Promise<CreditScoreData> {
        try {
            const contract = this.getSproutReputationContract();
            const [score, lastUpdated, dataHash, isValid] = await (contract as any).getCreditScore(walletAddress);
            
            return {
                score: Number(score),
                lastUpdated: Number(lastUpdated),
                dataHash,
                isValid
            };
        } catch (error) {
            console.error('Error getting credit score:', error);
            // Return default score if not found
            return {
                score: 60, // Default score
                lastUpdated: Math.floor(Date.now() / 1000),
                dataHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
                isValid: true
            };
        }
    }

    /**
     * Update credit score on blockchain
     */
    async updateCreditScore(walletAddress: string, score: number, dataHash: string): Promise<string> {
        try {
            const contract = this.getSproutReputationContract();
            const tx = await (contract as any).updateCreditScore(
                walletAddress,
                score,
                dataHash
            );
            await tx.wait();
            return tx.hash;
        } catch (error) {
            console.error('Error updating credit score:', error);
            throw error;
        }
    }

    /**
     * Get user's reputation data from blockchain
     */
    async getReputationData(walletAddress: string): Promise<ReputationData> {
        try {
            const contract = this.getSproutReputationContract();

            const [totalLoans, repaidLoans, defaultedLoans, totalBorrowed, totalRepaid, averageRepaymentTime, lastActivity] = 
                await (contract as any).getReputationData(walletAddress);
            
            return {
                totalLoans: Number(totalLoans),
                repaidLoans: Number(repaidLoans),
                defaultedLoans: Number(defaultedLoans),
                totalBorrowed: ethers.formatUnits(totalBorrowed, 6), // USDT has 6 decimals
                totalRepaid: ethers.formatUnits(totalRepaid, 6),
                averageRepaymentTime: Number(averageRepaymentTime),
                lastActivity: Number(lastActivity)
            };
        } catch (error) {
            console.error('Error getting reputation data:', error);
            // Return default empty reputation
            return {
                totalLoans: 0,
                repaidLoans: 0,
                defaultedLoans: 0,
                totalBorrowed: '0',
                totalRepaid: '0',
                averageRepaymentTime: 0,
                lastActivity: 0
            };
        }
    }

    /**
     * Get user's USDT balance
     */
    async getUSDTBalance(walletAddress: string): Promise<string> {
        try {
            const contract = this.getUsdtContract();
            const balance = await (contract as any).balanceOf(walletAddress);
            return ethers.formatUnits(balance, 6); // USDT has 6 decimals
        } catch (error) {
            console.error('Error getting USDT balance:', error);
            return '0';
        }
    }

    /**
     * Get user's collateral balance
     */
    async getCollateralBalance(walletAddress: string): Promise<string> {
        try {
            const contract = this.getSproutMainContract();
            const balance = await (contract as any).borrowerCollateral(walletAddress);
            return ethers.formatUnits(balance, 6);
        } catch (error) {
            console.error('Error getting collateral balance:', error);
            return '0';
        }
    }

    /**
     * Get user's active loans from blockchain
     */
    async getUserLoans(walletAddress: string): Promise<LoanData[]> {
        try {
            const contract = this.getSproutMainContract();
            const loans: LoanData[] = [];
            
            // This is a simplified approach - in a real implementation,
            // you might need to track loan IDs differently or use events
            for (let i = 0; i < 10; i++) { // Check first 10 possible loan slots
                try {
                    const loanId = await (contract as any).borrowerLoans(walletAddress, i);
                    if (Number(loanId) > 0) {
                        const loan = await this.getLoanData(Number(loanId));
                        if (loan && !loan.repaid) {
                            loans.push(loan);
                        }
                    }
                } catch {
                    // Loan slot doesn't exist, continue
                    break;
                }
            }
            
            return loans;
        } catch (error) {
            console.error('Error getting user loans:', error);
            return [];
        }
    }

    /**
     * Get loan data by ID from blockchain
     */
    async getLoanData(loanId: number): Promise<LoanData | null> {
        try {
            const contract = this.getSproutMainContract();
            
            const [amount, borrower, collateralAmount, dueDate, , repaid] = 
                await (contract as any).loans(loanId);
            
            return {
                id: loanId,
                borrower,
                amount: ethers.formatUnits(amount, 6),
                collateralAmount: ethers.formatUnits(collateralAmount, 6),
                dueDate: Number(dueDate),
                repaid
            };
        } catch (error) {
            console.error('Error getting loan data:', error);
            return null;
        }
    }

    /**
     * Request a loan on blockchain
     */
    async requestLoan(borrowerAddress: string, amount: string): Promise<string> {
        try {
            const contract = this.getSproutMainContract();
            
            // Convert amount to Wei (USDT has 6 decimals)
            const amountWei = ethers.parseUnits(amount, 6);
            
            const tx = await (contract as any).requestLoan(amountWei);
            await tx.wait();
            
            console.log(`✅ Loan requested: ${amount} USDT for ${borrowerAddress}`);
            return tx.hash;
        } catch (error) {
            console.error('Error requesting loan:', error);
            throw error;
        }
    }

    /**
     * Repay a loan on blockchain
     */
    async repayLoan(loanId: number): Promise<string> {
        try {
            const contract = this.getSproutMainContract();
            
            const tx = await (contract as any).repayLoan(loanId);
            await tx.wait();
            
            console.log(`✅ Loan repaid: ID ${loanId}`);
            return tx.hash;
        } catch (error) {
            console.error('Error repaying loan:', error);
            throw error;
        }
    }

    /**
     * Check if user has sufficient USDT allowance for collateral
     */
    async checkUSDTAllowance(walletAddress: string, amount: string): Promise<boolean> {
        try {
            const contract = this.getUsdtContract();
            
            const allowance = await (contract as any).allowance(walletAddress, config.blockchain.sproutMainAddress);
            const requiredAmount = ethers.parseUnits(amount, 6);
            return allowance >= requiredAmount;
        } catch (error) {
            console.error('Error checking USDT allowance:', error);
            return false;
        }
    }

    /**
     * Get Mantle network information
     */
    async getMantleNetworkInfo(): Promise<{ chainId: number; blockNumber: number }> {
        try {
            const network = await this.mantleProvider.getNetwork();
            const blockNumber = await this.mantleProvider.getBlockNumber();
            return {
                chainId: Number(network.chainId),
                blockNumber
            };
        } catch (error) {
            console.error('Error getting Mantle network info:', error);
            throw error;
        }
    }
}

export default new BlockchainService();