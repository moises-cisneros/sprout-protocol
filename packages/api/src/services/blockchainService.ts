import { ethers } from 'ethers';
import config from '@/config';
import { AppError } from '@/middleware/errorHandler';

export interface BlockchainTransaction {
    hash: string;
    blockNumber: number;
    gasUsed: string;
    effectiveGasPrice: string;
    status: number;
}

export interface OnChainMetrics {
    transactionCount: number;
    totalVolume: string;
    uniqueAddresses: number;
    avgTransactionValue: string;
    liquidityScore: number;
    defiInteractions: number;
}

export class BlockchainService {
    private provider: ethers.JsonRpcProvider;
    private wallet?: ethers.Wallet;

    constructor() {
        this.provider = new ethers.JsonRpcProvider(config.blockchain.polygonRpcUrl);

        if (config.blockchain.privateKey) {
            // Validate private key format: expect 0x followed by 64 hex chars
            const pk = config.blockchain.privateKey.trim();
            const pkHexRegex = /^0x[0-9a-fA-F]{64}$/;
            if (!pkHexRegex.test(pk)) {
                console.warn('BlockchainService: provided PRIVATE_KEY is not a valid 0x-prefixed 32-byte hex string. Wallet will not be created.');
            } else {
                try {
                    this.wallet = new ethers.Wallet(pk, this.provider);
                } catch (err) {
                    console.error('BlockchainService: failed to create wallet from PRIVATE_KEY:', err);
                }
            }
        }
    }

    /**
     * Get on-chain metrics for a wallet address
     */
    async getWalletMetrics(walletAddress: string): Promise<OnChainMetrics> {
        try {
            if (!ethers.isAddress(walletAddress)) {
                throw new AppError('Invalid wallet address', 400);
            }

            const [
                transactionCount,
                balance,
                recentTransactions
            ] = await Promise.all([
                this.provider.getTransactionCount(walletAddress),
                this.provider.getBalance(walletAddress),
                this.getRecentTransactions(walletAddress)
            ]);

            // Calculate metrics based on transaction history
            const totalVolume = this.calculateTotalVolume(recentTransactions);
            const uniqueAddresses = this.getUniqueAddresses(recentTransactions);
            const avgTransactionValue = recentTransactions.length > 0
                ? (parseFloat(totalVolume) / recentTransactions.length).toString()
                : '0';

            // Calculate liquidity score based on balance and transaction frequency
            const liquidityScore = this.calculateLiquidityScore(
                balance.toString(),
                transactionCount,
                recentTransactions.length
            );

            // Estimate DeFi interactions (simplified)
            const defiInteractions = this.estimateDefiInteractions(recentTransactions);

            return {
                transactionCount,
                totalVolume,
                uniqueAddresses,
                avgTransactionValue,
                liquidityScore,
                defiInteractions,
            };
        } catch (error) {
            if (error instanceof AppError) {
                throw error;
            }
            throw new AppError('Failed to fetch wallet metrics', 500);
        }
    }

    /**
     * Get recent transactions for analysis (last 100 transactions)
     */
    private async getRecentTransactions(walletAddress: string): Promise<any[]> {
        try {
            // In a real implementation, you would use a blockchain indexer like The Graph
            // or a service like Moralis/Alchemy to get transaction history efficiently

            // For this example, we'll simulate getting recent transactions
            // This is a simplified approach - in production, use proper indexing services

            const currentBlock = await this.provider.getBlockNumber();
            const transactions: any[] = [];

            // Look back 1000 blocks for transactions involving this address
            const blocksToScan = Math.min(1000, currentBlock);
            const startBlock = currentBlock - blocksToScan;

            for (let i = 0; i < 10; i++) { // Limit to prevent rate limiting
                const blockNumber = startBlock + (i * 100);
                if (blockNumber > currentBlock) break;

                try {
                    const block = await this.provider.getBlock(blockNumber, true);
                    if (block && block.transactions) {
                        const relevantTxs = block.transactions.filter((tx: any) =>
                            tx.from === walletAddress || tx.to === walletAddress
                        );
                        transactions.push(...relevantTxs);
                    }
                } catch (blockError) {
                    // Skip blocks that fail to fetch
                    continue;
                }
            }

            return transactions.slice(0, 100); // Limit to 100 most recent
        } catch (error) {
            console.error('Error fetching recent transactions:', error);
            return [];
        }
    }

    /**
     * Calculate total transaction volume
     */
    private calculateTotalVolume(transactions: any[]): string {
        const total = transactions.reduce((sum, tx) => {
            if (tx.value) {
                return sum + parseFloat(ethers.formatEther(tx.value));
            }
            return sum;
        }, 0);

        return total.toString();
    }

    /**
     * Get unique addresses from transaction history
     */
    private getUniqueAddresses(transactions: any[]): number {
        const addresses = new Set<string>();

        transactions.forEach(tx => {
            if (tx.from) addresses.add(tx.from.toLowerCase());
            if (tx.to) addresses.add(tx.to.toLowerCase());
        });

        return addresses.size;
    }

    /**
     * Calculate liquidity score based on balance and activity
     */
    private calculateLiquidityScore(
        balance: string,
        totalTxCount: number,
        recentTxCount: number
    ): number {
        const balanceInEth = parseFloat(ethers.formatEther(balance));

        // Base score from balance (0-40 points)
        const balanceScore = Math.min(40, balanceInEth * 10);

        // Activity score from transaction count (0-30 points)
        const activityScore = Math.min(30, totalTxCount / 10);

        // Recent activity score (0-30 points)
        const recentActivityScore = Math.min(30, recentTxCount * 2);

        return Math.round(balanceScore + activityScore + recentActivityScore);
    }

    /**
     * Estimate DeFi interactions based on contract calls
     */
    private estimateDefiInteractions(transactions: any[]): number {
        // Known DeFi protocol addresses on Polygon (simplified)
        const defiProtocols = new Set([
            '0x8f3cf7ad23cd3cadbd9735aff958023239c6a063', // DAI
            '0x2791bca1f2de4661ed88a30c99a7a9449aa84174', // USDC
            '0xc2132d05d31c914a87c6611c10748aeb04b58e8f', // USDT
            '0x0d500b1d8e8ef31e21c99d1db9a6444d3adf1270', // WMATIC
            // Add more known DeFi protocol addresses
        ]);

        return transactions.filter(tx =>
            tx.to && defiProtocols.has(tx.to.toLowerCase())
        ).length;
    }

    /**
     * Verify transaction exists and get details
     */
    async verifyTransaction(txHash: string): Promise<BlockchainTransaction> {
        try {
            const [tx, receipt] = await Promise.all([
                this.provider.getTransaction(txHash),
                this.provider.getTransactionReceipt(txHash)
            ]);

            if (!tx || !receipt) {
                throw new AppError('Transaction not found', 404);
            }

            return {
                hash: receipt.hash,
                blockNumber: receipt.blockNumber,
                gasUsed: receipt.gasUsed.toString(),
                effectiveGasPrice: receipt.gasPrice?.toString() || '0',
                status: receipt.status || 0,
            };
        } catch (error) {
            if (error instanceof AppError) {
                throw error;
            }
            throw new AppError('Failed to verify transaction', 500);
        }
    }

    /**
     * Get current gas price
     */
    async getCurrentGasPrice(): Promise<string> {
        try {
            const gasPrice = await this.provider.getFeeData();
            return gasPrice.gasPrice?.toString() || '0';
        } catch (error) {
            throw new AppError('Failed to get gas price', 500);
        }
    }

    /**
     * Estimate gas for a transaction
     */
    async estimateGas(
        to: string,
        value: string,
        data?: string
    ): Promise<string> {
        try {
            const gasEstimate = await this.provider.estimateGas({
                to,
                value: ethers.parseEther(value) as any,
                data: data ?? null,
            } as any);

            return gasEstimate.toString();
        } catch (error) {
            throw new AppError('Failed to estimate gas', 500);
        }
    }

    /**
     * Check if address is a contract
     */
    async isContract(address: string): Promise<boolean> {
        try {
            const code = await this.provider.getCode(address);
            return code !== '0x';
        } catch (error) {
            return false;
        }
    }

    /**
     * Get token balance for ERC-20 tokens
     */
    async getTokenBalance(
        tokenAddress: string,
        walletAddress: string
    ): Promise<string> {
        try {
            const tokenContract = new ethers.Contract(
                tokenAddress,
                [
                    'function balanceOf(address) view returns (uint256)',
                    'function decimals() view returns (uint8)',
                ],
                this.provider
            );

            const [balance, decimals] = await Promise.all([
                tokenContract.balanceOf ? tokenContract.balanceOf(walletAddress) : Promise.resolve(0),
                tokenContract.decimals ? tokenContract.decimals() : Promise.resolve(18),
            ]);

            return ethers.formatUnits(balance, decimals);
        } catch (error) {
            throw new AppError('Failed to get token balance', 500);
        }
    }
}