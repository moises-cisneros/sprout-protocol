// Types shared across all Sprout Protocol packages

export interface User {
    id: string;
    email: string;
    address: string;
    creditScore: number;
    reputation: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface Loan {
    id: string;
    borrowerId: string;
    amount: string; // BigNumber as string
    interestRate: number;
    duration: number; // in days
    status: LoanStatus;
    collateral: string; // BigNumber as string
    createdAt: Date;
    dueDate: Date;
}

export enum LoanStatus {
    PENDING = 'PENDING',
    ACTIVE = 'ACTIVE',
    PAID = 'PAID',
    DEFAULTED = 'DEFAULTED',
    CANCELLED = 'CANCELLED',
}

export interface Pool {
    id: string;
    name: string;
    totalSupply: string; // BigNumber as string
    totalBorrowed: string; // BigNumber as string
    interestRate: number;
    isActive: boolean;
}

export interface Transaction {
    id: string;
    hash: string;
    from: string;
    to: string;
    amount: string; // BigNumber as string
    type: TransactionType;
    status: TransactionStatus;
    timestamp: Date;
}

export enum TransactionType {
    SUPPLY = 'SUPPLY',
    WITHDRAW = 'WITHDRAW',
    BORROW = 'BORROW',
    REPAY = 'REPAY',
}

export enum TransactionStatus {
    PENDING = 'PENDING',
    CONFIRMED = 'CONFIRMED',
    FAILED = 'FAILED',
}

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

// Constants
export const CONSTANTS = {
    MIN_CREDIT_SCORE: 300,
    MAX_CREDIT_SCORE: 850,
    DEFAULT_INTEREST_RATE: 5.0,
    MAX_LOAN_DURATION: 365, // days
    MIN_LOAN_AMOUNT: '100', // in USDT
    MAX_LOAN_AMOUNT: '10000', // in USDT
} as const;

export type NetworkId = 1 | 137 | 80001 | 31337; // Mainnet, Polygon, Mumbai, Localhost

export interface NetworkConfig {
    chainId: NetworkId;
    name: string;
    rpcUrl: string;
    blockExplorerUrl: string;
    nativeCurrency: {
        name: string;
        symbol: string;
        decimals: number;
    };
    contracts: {
        sproutMain: string;
        sproutPool: string;
        sproutReputation: string;
        usdt: string;
    };
}