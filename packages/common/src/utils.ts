import { NetworkConfig, NetworkId } from './types';

// Utility functions shared across packages

export const formatAddress = (address: string): string => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const formatAmount = (amount: string, decimals = 2): string => {
    const num = parseFloat(amount);
    if (isNaN(num)) return '0';
    return num.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
};

export const calculateAPY = (interestRate: number): number => {
    // Simple APY calculation for demonstration
    return interestRate * 1.05; // Add 5% bonus for APY
};

export const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

export const validateAddress = (address: string): boolean => {
    const addressRegex = /^0x[a-fA-F0-9]{40}$/;
    return addressRegex.test(address);
};

export const sleep = (ms: number): Promise<void> => {
    return new Promise(resolve => setTimeout(resolve, ms));
};

export const retryOperation = async <T>(
    operation: () => Promise<T>,
    maxRetries = 3,
    delay = 1000
): Promise<T> => {
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await operation();
        } catch (error) {
            if (i === maxRetries - 1) throw error;
            await sleep(delay * Math.pow(2, i)); // Exponential backoff
        }
    }
    throw new Error('Max retries exceeded');
};

export const generateId = (): string => {
    return Math.random().toString(36).substr(2, 9);
};

export const isValidLoanAmount = (amount: string, minAmount: string, maxAmount: string): boolean => {
    const amountNum = parseFloat(amount);
    const minNum = parseFloat(minAmount);
    const maxNum = parseFloat(maxAmount);

    return !isNaN(amountNum) && amountNum >= minNum && amountNum <= maxNum;
};

export const calculateLoanInterest = (
    principal: string,
    rate: number,
    durationDays: number
): string => {
    const principalNum = parseFloat(principal);
    const dailyRate = rate / 100 / 365;
    const interest = principalNum * dailyRate * durationDays;
    return interest.toFixed(6);
};

export const getNetworkConfig = (chainId: NetworkId): NetworkConfig => {
    const configs: Record<NetworkId, NetworkConfig> = {
        1: {
            chainId: 1,
            name: 'Ethereum Mainnet',
            rpcUrl: 'https://mainnet.infura.io/v3/YOUR_INFURA_KEY',
            blockExplorerUrl: 'https://etherscan.io',
            nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
            contracts: {
                sproutMain: '0x0000000000000000000000000000000000000000',
                sproutPool: '0x0000000000000000000000000000000000000000',
                sproutReputation: '0x0000000000000000000000000000000000000000',
                usdt: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
            },
        },
        137: {
            chainId: 137,
            name: 'Polygon Mainnet',
            rpcUrl: 'https://polygon-rpc.com',
            blockExplorerUrl: 'https://polygonscan.com',
            nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
            contracts: {
                sproutMain: '0x0000000000000000000000000000000000000000',
                sproutPool: '0x0000000000000000000000000000000000000000',
                sproutReputation: '0x0000000000000000000000000000000000000000',
                usdt: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
            },
        },
        80001: {
            chainId: 80001,
            name: 'Polygon Mumbai',
            rpcUrl: 'https://rpc-mumbai.maticvigil.com',
            blockExplorerUrl: 'https://mumbai.polygonscan.com',
            nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
            contracts: {
                sproutMain: '0x0000000000000000000000000000000000000000',
                sproutPool: '0x0000000000000000000000000000000000000000',
                sproutReputation: '0x0000000000000000000000000000000000000000',
                usdt: '0x0000000000000000000000000000000000000000',
            },
        },
        31337: {
            chainId: 31337,
            name: 'Hardhat Local',
            rpcUrl: 'http://localhost:8545',
            blockExplorerUrl: 'http://localhost:8545',
            nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
            contracts: {
                sproutMain: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
                sproutPool: '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512',
                sproutReputation: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0',
                usdt: '0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9',
            },
        },
    };

    return configs[chainId];
};