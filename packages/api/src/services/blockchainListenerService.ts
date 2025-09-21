import { ethers } from 'ethers';
import config from '@/config';
import prisma from '@/config/database';
import { WebhookService } from '@/services/webhookService';
import { CelestiaService } from '@/services/celestiaService';
import { LoanStatus } from '@prisma/client';

export class BlockchainListenerService {
    private provider: ethers.JsonRpcProvider;
    private mainContract!: ethers.Contract;
    private poolContract!: ethers.Contract;
    private reputationContract!: ethers.Contract;
    private webhookService: WebhookService;
    private celestiaService: CelestiaService;
    private isListening: boolean = false;

    constructor() {
        this.provider = new ethers.JsonRpcProvider(config.blockchain.mantleRpcUrl);
        this.webhookService = new WebhookService();
        this.celestiaService = new CelestiaService();
        
        // Initialize contracts when addresses are available
        this.initializeContracts();
    }

    private async initializeContracts() {
        try {
            // SproutMain ABI (simplified for events)
            const mainABI = [
                "event LoanCreated(uint256 indexed loanId, address indexed borrower, uint256 amount, uint256 collateralAmount, uint256 interestRate, uint256 duration)",
                "event LoanDisbursed(uint256 indexed loanId, address indexed borrower, uint256 amount)",
                "event LoanRepaid(uint256 indexed loanId, address indexed borrower, uint256 amount, bool fullyPaid)",
                "event LoanLiquidated(uint256 indexed loanId, address indexed borrower, uint256 collateralLiquidated)",
                "event CollateralDeposited(uint256 indexed loanId, address indexed borrower, uint256 amount)",
                "event CollateralReleased(uint256 indexed loanId, address indexed borrower, uint256 amount)"
            ];

            // SproutPool ABI (simplified for events)
            const poolABI = [
                "event LiquidityAdded(address indexed lender, uint256 amount, uint256 shares)",
                "event LiquidityRemoved(address indexed lender, uint256 amount, uint256 shares)",
                "event InterestPaid(uint256 indexed loanId, uint256 amount, address[] lenders, uint256[] amounts)"
            ];

            // SproutReputation ABI (simplified for events)
            const reputationABI = [
                "event CreditScoreUpdated(address indexed user, uint256 oldScore, uint256 newScore, string reason)",
                "event ReputationDataSubmitted(address indexed user, bytes32 dataHash, uint256 height)"
            ];

            this.mainContract = new ethers.Contract(
                config.blockchain.sproutMainAddress,
                mainABI,
                this.provider
            );

            this.poolContract = new ethers.Contract(
                config.blockchain.sproutPoolAddress,
                poolABI,
                this.provider
            );

            this.reputationContract = new ethers.Contract(
                config.blockchain.sproutReputationAddress,
                reputationABI,
                this.provider
            );

            console.log('✅ Blockchain contracts initialized');
        } catch (error) {
            console.error('❌ Failed to initialize contracts:', error);
        }
    }

    public async startListening() {
        if (this.isListening) {
            console.log('🔄 Listeners already running');
            return;
        }

        console.log('🎧 Starting blockchain event listeners...');
        this.isListening = true;

        // Main Contract Events
        this.mainContract.on('LoanCreated', this.handleLoanCreated.bind(this));
        this.mainContract.on('LoanDisbursed', this.handleLoanDisbursed.bind(this));
        this.mainContract.on('LoanRepaid', this.handleLoanRepaid.bind(this));
        this.mainContract.on('LoanLiquidated', this.handleLoanLiquidated.bind(this));
        this.mainContract.on('CollateralDeposited', this.handleCollateralDeposited.bind(this));
        this.mainContract.on('CollateralReleased', this.handleCollateralReleased.bind(this));

        // Pool Contract Events
        this.poolContract.on('LiquidityAdded', this.handleLiquidityAdded.bind(this));
        this.poolContract.on('LiquidityRemoved', this.handleLiquidityRemoved.bind(this));
        this.poolContract.on('InterestPaid', this.handleInterestPaid.bind(this));

        // Reputation Contract Events
        this.reputationContract.on('CreditScoreUpdated', this.handleCreditScoreUpdated.bind(this));
        this.reputationContract.on('ReputationDataSubmitted', this.handleReputationDataSubmitted.bind(this));

        console.log('✅ All event listeners started');
    }

    public stopListening() {
        if (!this.isListening) return;

        console.log('🛑 Stopping blockchain event listeners...');
        this.mainContract.removeAllListeners();
        this.poolContract.removeAllListeners();
        this.reputationContract.removeAllListeners();
        this.isListening = false;
        console.log('✅ All event listeners stopped');
    }

    // Event Handlers
    private async handleLoanCreated(loanId: bigint, borrower: string, amount: bigint, collateralAmount: bigint, interestRate: bigint, duration: bigint, event: any) {
        try {
            console.log(`📝 Loan Created: ID=${loanId}, Borrower=${borrower}, Amount=${ethers.formatUnits(amount, 6)} USDT`);

            // Update database
            await prisma.loan.update({
                where: { blockchainLoanId: Number(loanId) },
                data: {
                    status: LoanStatus.APPROVED,
                    transactionHash: event.transactionHash,
                }
            });

            // Notify webhooks
            await this.webhookService.notifyAll('loan.created', {
                loanId: Number(loanId),
                borrower,
                amount: ethers.formatUnits(amount, 6),
                collateralAmount: ethers.formatUnits(collateralAmount, 6),
                interestRate: Number(interestRate),
                duration: Number(duration),
                transactionHash: event.transactionHash,
                blockNumber: event.blockNumber,
            });

        } catch (error) {
            console.error('❌ Error handling LoanCreated event:', error);
        }
    }

    private async handleLoanDisbursed(loanId: bigint, borrower: string, amount: bigint, event: any) {
        try {
            console.log(`💰 Loan Disbursed: ID=${loanId}, Borrower=${borrower}, Amount=${ethers.formatUnits(amount, 6)} USDT`);

            // Update database
            await prisma.loan.update({
                where: { blockchainLoanId: Number(loanId) },
                data: {
                    status: LoanStatus.ACTIVE,
                    disbursedAt: new Date(),
                    disbursementTxHash: event.transactionHash,
                }
            });

            // ===== FASE 2 DEL DIAGRAMA: Subir hash de estado después del desembolso =====
            console.log(`📡 Submitting reputation state hash to Celestia for loan disbursement`);
            
            try {
                // Obtener score de reputación actual (mockeable para hackathon)
                const currentReputationScore = 750; // En producción, consultarlo de la BD o contrato
                
                const eventData = {
                    loanAmount: ethers.formatUnits(amount, 6),
                    paymentHistory: [],
                    transactionHash: event.transactionHash
                };

                const celestiaResult = await this.celestiaService.submitReputationStateHash(
                    borrower,
                    String(loanId),
                    'loan_disbursed',
                    currentReputationScore,
                    eventData
                );

                console.log(`✅ Reputation state hash submitted to Celestia:`, {
                    hash: celestiaResult.hash,
                    height: celestiaResult.celestiaResult.height,
                    commitment: celestiaResult.celestiaResult.commitment
                });

            } catch (celestiaError) {
                console.warn(`⚠️ Failed to submit reputation hash to Celestia:`, celestiaError);
            }

            // Notify webhooks
            await this.webhookService.notifyAll('loan.disbursed', {
                loanId: Number(loanId),
                borrower,
                amount: ethers.formatUnits(amount, 6),
                transactionHash: event.transactionHash,
                blockNumber: event.blockNumber,
            });

        } catch (error) {
            console.error('❌ Error handling LoanDisbursed event:', error);
        }
    }

    private async handleLoanRepaid(loanId: bigint, borrower: string, amount: bigint, fullyPaid: boolean, event: any) {
        try {
            console.log(`💳 Loan Repaid: ID=${loanId}, Borrower=${borrower}, Amount=${ethers.formatUnits(amount, 6)} USDT, Fully Paid=${fullyPaid}`);

            // Update database
            const updateData: any = {
                repaidAmount: {
                    increment: ethers.formatUnits(amount, 6)
                }
            };

            if (fullyPaid) {
                updateData.status = LoanStatus.REPAID;
                updateData.repaidAt = new Date();
            }

            await prisma.loan.update({
                where: { blockchainLoanId: Number(loanId) }, // Usar 'blockchainLoanId' en lugar de 'id'
                data: updateData
            });

            // ===== FASE 3 DEL DIAGRAMA: Subir nuevo hash de reputación después del reembolso =====
            console.log(`📡 Submitting reputation state hash to Celestia for loan repayment`);
            
            try {
                // Calcular nuevo score de reputación (mejorar por pago puntual)
                const newReputationScore = fullyPaid ? 780 : 750; // Mejor score si se pagó completamente
                
                const eventData = {
                    loanAmount: ethers.formatUnits(amount, 6),
                    paymentHistory: [`repayment_${Date.now()}`],
                    transactionHash: event.transactionHash,
                    fullyPaid
                };

                const celestiaResult = await this.celestiaService.submitReputationStateHash(
                    borrower,
                    String(loanId),
                    'loan_repaid',
                    newReputationScore,
                    eventData
                );

                console.log(`✅ Reputation state hash submitted to Celestia:`, {
                    hash: celestiaResult.hash,
                    height: celestiaResult.celestiaResult.height,
                    commitment: celestiaResult.celestiaResult.commitment
                });

            } catch (celestiaError) {
                console.warn(`⚠️ Failed to submit reputation hash to Celestia:`, celestiaError);
            }

            // Notify webhooks
            await this.webhookService.notifyAll('loan.repaid', {
                loanId: Number(loanId),
                borrower,
                amount: ethers.formatUnits(amount, 6),
                fullyPaid,
                transactionHash: event.transactionHash,
                blockNumber: event.blockNumber,
            });

        } catch (error) {
            console.error('❌ Error handling LoanRepaid event:', error);
        }
    }

    private async handleLoanLiquidated(loanId: bigint, borrower: string, collateralLiquidated: bigint, event: any) {
        try {
            console.log(`⚠️ Loan Liquidated: ID=${loanId}, Borrower=${borrower}, Collateral=${ethers.formatUnits(collateralLiquidated, 6)} USDT`);

            // Update database
            await prisma.loan.update({
                where: { id: String(loanId) }, // Corregir el tipo
                data: {
                    status: LoanStatus.DEFAULTED, // Usar DEFAULTED en lugar de LIQUIDATED
                    // liquidatedAt: new Date(), // Comentar si no existe en el schema
                    // liquidationTxHash: event.transactionHash, // Comentar si no existe
                }
            });

            // ===== FASE 4 DEL DIAGRAMA: Subir hash del nuevo estado después de liquidación =====
            console.log(`📡 Submitting liquidation state hash to Celestia for automated liquidation`);
            
            try {
                // Reducir score de reputación por liquidación ("Funa")
                const newReputationScore = 350; // Score muy bajo por liquidación
                
                const liquidationData = {
                    overduedays: 15, // Asumimos más de 15 días de mora
                    collateralAmount: ethers.formatUnits(collateralLiquidated, 6),
                    newReputationScore,
                    liquidationReason: 'overdue_payment',
                    transactionHash: event.transactionHash
                };

                const celestiaResult = await this.celestiaService.submitLiquidationStateHash(
                    String(loanId),
                    borrower,
                    liquidationData
                );

                console.log(`✅ Liquidation state hash submitted to Celestia:`, {
                    hash: celestiaResult.hash,
                    height: celestiaResult.celestiaResult.height,
                    commitment: celestiaResult.celestiaResult.commitment
                });

                // También enviar actualización de reputación
                const reputationResult = await this.celestiaService.submitReputationStateHash(
                    borrower,
                    String(loanId),
                    'loan_liquidated',
                    newReputationScore,
                    liquidationData
                );

                console.log(`✅ Reputation state hash (liquidation) submitted to Celestia:`, {
                    hash: reputationResult.hash,
                    height: reputationResult.celestiaResult.height
                });

            } catch (celestiaError) {
                console.warn(`⚠️ Failed to submit liquidation hashes to Celestia:`, celestiaError);
            }

            // Notify webhooks
            await this.webhookService.notifyAll('loan.liquidated', {
                loanId: Number(loanId),
                borrower,
                collateralLiquidated: ethers.formatUnits(collateralLiquidated, 6),
                transactionHash: event.transactionHash,
                blockNumber: event.blockNumber,
            });

        } catch (error) {
            console.error('❌ Error handling LoanLiquidated event:', error);
        }
    }

    private async handleCollateralDeposited(loanId: bigint, borrower: string, amount: bigint, event: any) {
        try {
            console.log(`🔒 Collateral Deposited: ID=${loanId}, Borrower=${borrower}, Amount=${ethers.formatUnits(amount, 6)} USDT`);

            // Notify webhooks
            await this.webhookService.notifyAll('collateral.deposited', {
                loanId: Number(loanId),
                borrower,
                amount: ethers.formatUnits(amount, 6),
                transactionHash: event.transactionHash,
                blockNumber: event.blockNumber,
            });

        } catch (error) {
            console.error('❌ Error handling CollateralDeposited event:', error);
        }
    }

    private async handleCollateralReleased(loanId: bigint, borrower: string, amount: bigint, event: any) {
        try {
            console.log(`🔓 Collateral Released: ID=${loanId}, Borrower=${borrower}, Amount=${ethers.formatUnits(amount, 6)} USDT`);

            // Notify webhooks
            await this.webhookService.notifyAll('collateral.released', {
                loanId: Number(loanId),
                borrower,
                amount: ethers.formatUnits(amount, 6),
                transactionHash: event.transactionHash,
                blockNumber: event.blockNumber,
            });

        } catch (error) {
            console.error('❌ Error handling CollateralReleased event:', error);
        }
    }

    private async handleLiquidityAdded(lender: string, amount: bigint, shares: bigint, event: any) {
        try {
            console.log(`💧 Liquidity Added: Lender=${lender}, Amount=${ethers.formatUnits(amount, 6)} USDT, Shares=${shares}`);

            // Notify webhooks
            await this.webhookService.notifyAll('liquidity.added', {
                lender,
                amount: ethers.formatUnits(amount, 6),
                shares: shares.toString(),
                transactionHash: event.transactionHash,
                blockNumber: event.blockNumber,
            });

        } catch (error) {
            console.error('❌ Error handling LiquidityAdded event:', error);
        }
    }

    private async handleLiquidityRemoved(lender: string, amount: bigint, shares: bigint, event: any) {
        try {
            console.log(`💧 Liquidity Removed: Lender=${lender}, Amount=${ethers.formatUnits(amount, 6)} USDT, Shares=${shares}`);

            // Notify webhooks
            await this.webhookService.notifyAll('liquidity.removed', {
                lender,
                amount: ethers.formatUnits(amount, 6),
                shares: shares.toString(),
                transactionHash: event.transactionHash,
                blockNumber: event.blockNumber,
            });

        } catch (error) {
            console.error('❌ Error handling LiquidityRemoved event:', error);
        }
    }

    private async handleInterestPaid(loanId: bigint, amount: bigint, lenders: string[], amounts: bigint[], event: any) {
        try {
            console.log(`💰 Interest Paid: LoanID=${loanId}, Total Amount=${ethers.formatUnits(amount, 6)} USDT`);

            // Notify webhooks
            await this.webhookService.notifyAll('interest.paid', {
                loanId: Number(loanId),
                totalAmount: ethers.formatUnits(amount, 6),
                lenders,
                amounts: amounts.map(a => ethers.formatUnits(a, 6)),
                transactionHash: event.transactionHash,
                blockNumber: event.blockNumber,
            });

        } catch (error) {
            console.error('❌ Error handling InterestPaid event:', error);
        }
    }

    private async handleCreditScoreUpdated(user: string, oldScore: bigint, newScore: bigint, reason: string, event: any) {
        try {
            console.log(`📊 Credit Score Updated: User=${user}, ${oldScore} → ${newScore}, Reason=${reason}`);

            // Update database
            await prisma.user.update({
                where: { walletAddress: user.toLowerCase() },
                data: {
                    creditScore: Number(newScore),
                    lastCreditUpdate: new Date(),
                }
            });

            // Submit to Celestia
            await this.celestiaService.submitReputationUpdate(user, {
                user,
                oldScore: Number(oldScore),
                newScore: Number(newScore),
                reason,
                timestamp: Date.now(),
                transactionHash: event.transactionHash,
            });

            // Notify webhooks
            await this.webhookService.notifyAll('credit.score.updated', {
                user,
                oldScore: Number(oldScore),
                newScore: Number(newScore),
                reason,
                transactionHash: event.transactionHash,
                blockNumber: event.blockNumber,
            });

        } catch (error) {
            console.error('❌ Error handling CreditScoreUpdated event:', error);
        }
    }

    private async handleReputationDataSubmitted(user: string, dataHash: string, height: bigint, event: any) {
        try {
            console.log(`📡 Reputation Data Submitted: User=${user}, Hash=${dataHash}, Height=${height}`);

            // Notify webhooks
            await this.webhookService.notifyAll('reputation.data.submitted', {
                user,
                dataHash,
                height: Number(height),
                transactionHash: event.transactionHash,
                blockNumber: event.blockNumber,
            });

        } catch (error) {
            console.error('❌ Error handling ReputationDataSubmitted event:', error);
        }
    }
}