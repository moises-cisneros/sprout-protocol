import { LoanStatus } from '@prisma/client';

export interface LoanApplication {
  amount: string;
  collateralAmount: string;
  collateralToken: string;
  duration: number; // in days
}

export interface LoanDetails {
  id: string;
  userId: string;
  amount: string;
  collateralAmount: string;
  collateralToken: string;
  interestRate: string;
  duration: number;
  status: LoanStatus;
  txHash?: string;
  approvedAt?: Date;
  repaidAt?: Date;
  defaultedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface RepaymentData {
  loanId: string;
  amount: string;
  txHash: string;
}

export interface CreditScoreData {
  score: number;
  factors: {
    transactionHistory: number;
    liquidityProvision: number;
    defiActivity: number;
    lendingHistory: number;
    collateralRatio: number;
    networkActivity: number;
  };
}

export interface UserProfile {
  id: string;
  walletAddress: string;
  creditScore?: CreditScoreData;
  totalLoans: number;
  activeLoans: number;
  repaidLoans: number;
  defaultedLoans: number;
  joinedAt: Date;
}