import { z } from 'zod';

// Authentication schemas
export const generateNonceSchema = z.object({
  body: z.object({
    walletAddress: z.string()
      .regex(/^0x[a-fA-F0-9]{40}$/, 'Invalid wallet address format')
      .transform(addr => addr.toLowerCase()),
  }),
});

export const verifySignatureSchema = z.object({
  body: z.object({
    walletAddress: z.string()
      .regex(/^0x[a-fA-F0-9]{40}$/, 'Invalid wallet address format')
      .transform(addr => addr.toLowerCase()),
    signature: z.string()
      .regex(/^0x[a-fA-F0-9]{130}$/, 'Invalid signature format'),
    nonce: z.string()
      .min(1, 'Nonce is required'),
  }),
});

// Loan schemas
export const loanApplicationSchema = z.object({
  body: z.object({
    amount: z.string()
      .regex(/^\d+(\.\d+)?$/, 'Invalid amount format')
      .refine(val => parseFloat(val) > 0, 'Amount must be greater than 0')
      .refine(val => parseFloat(val) <= 10000, 'Amount cannot exceed 10,000'),
    collateralAmount: z.string()
      .regex(/^\d+(\.\d+)?$/, 'Invalid collateral amount format')
      .refine(val => parseFloat(val) > 0, 'Collateral amount must be greater than 0'),
    collateralToken: z.string()
      .regex(/^0x[a-fA-F0-9]{40}$/, 'Invalid token address format')
      .transform(addr => addr.toLowerCase()),
    duration: z.number()
      .int('Duration must be an integer')
      .min(1, 'Duration must be at least 1 day')
      .max(365, 'Duration cannot exceed 365 days'),
  }),
});

export const loanRepaymentSchema = z.object({
  body: z.object({
    loanId: z.string()
      .min(1, 'Loan ID is required'),
    amount: z.string()
      .regex(/^\d+(\.\d+)?$/, 'Invalid amount format')
      .refine(val => parseFloat(val) > 0, 'Amount must be greater than 0'),
    txHash: z.string()
      .regex(/^0x[a-fA-F0-9]{64}$/, 'Invalid transaction hash format'),
  }),
});

// Parameter schemas
export const loanIdSchema = z.object({
  params: z.object({
    id: z.string()
      .min(1, 'Loan ID is required'),
  }),
});

// Query schemas
export const paginationSchema = z.object({
  query: z.object({
    page: z.string()
      .optional()
      .transform(val => val ? parseInt(val, 10) : 1)
      .refine(val => val > 0, 'Page must be greater than 0'),
    limit: z.string()
      .optional()
      .transform(val => val ? parseInt(val, 10) : 10)
      .refine(val => val > 0 && val <= 100, 'Limit must be between 1 and 100'),
  }),
});

export const adminMetricsQuerySchema = z.object({
  query: z.object({
    startDate: z.string()
      .optional()
      .refine(val => !val || !isNaN(Date.parse(val)), 'Invalid start date format'),
    endDate: z.string()
      .optional()
      .refine(val => !val || !isNaN(Date.parse(val)), 'Invalid end date format'),
    granularity: z.enum(['day', 'week', 'month'])
      .optional()
      .default('day'),
  }),
});

// Credit score refresh schema
export const creditScoreRefreshSchema = z.object({
  body: z.object({
    force: z.boolean()
      .optional()
      .default(false),
  }),
});

// Admin authentication schema
export const adminAuthSchema = z.object({
  headers: z.object({
    'x-admin-key': z.string()
      .min(1, 'Admin API key is required'),
  }),
});

// Webhook schemas
export const webhookSubscriptionSchema = z.object({
  body: z.object({
    url: z.string()
      .url('Invalid URL format')
      .refine(url => url.startsWith('https://'), 'Webhook URL must use HTTPS'),
    events: z.array(z.string())
      .min(1, 'At least one event must be specified')
      .refine(events => events.every(event => [
        'loan.created',
        'loan.disbursed', 
        'loan.repaid',
        'loan.liquidated',
        'collateral.deposited',
        'collateral.released',
        'liquidity.added',
        'liquidity.removed',
        'interest.paid',
        'credit.score.updated',
        'reputation.data.submitted'
      ].includes(event)), 'Invalid event types'),
    secret: z.string()
      .min(8, 'Secret must be at least 8 characters')
      .optional(),
  }),
});

export const webhookTestSchema = z.object({
  body: z.object({
    url: z.string()
      .url('Invalid URL format'),
    secret: z.string()
      .min(8, 'Secret must be at least 8 characters')
      .optional(),
  }),
});

export const webhookIdSchema = z.object({
  params: z.object({
    id: z.string()
      .min(1, 'Webhook ID is required'),
  }),
});

// Common validation types
export type GenerateNonceRequest = z.infer<typeof generateNonceSchema>;
export type VerifySignatureRequest = z.infer<typeof verifySignatureSchema>;
export type LoanApplicationRequest = z.infer<typeof loanApplicationSchema>;
export type LoanRepaymentRequest = z.infer<typeof loanRepaymentSchema>;
export type LoanIdRequest = z.infer<typeof loanIdSchema>;
export type PaginationRequest = z.infer<typeof paginationSchema>;
export type AdminMetricsRequest = z.infer<typeof adminMetricsQuerySchema>;
export type CreditScoreRefreshRequest = z.infer<typeof creditScoreRefreshSchema>;
export type AdminAuthRequest = z.infer<typeof adminAuthSchema>;
export type WebhookSubscriptionRequest = z.infer<typeof webhookSubscriptionSchema>;
export type WebhookTestRequest = z.infer<typeof webhookTestSchema>;
export type WebhookIdRequest = z.infer<typeof webhookIdSchema>;