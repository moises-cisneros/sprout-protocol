import { Router } from 'express';
import { LoanController } from '@/controllers/loanController';
import { validateRequest } from '@/middleware/validation';
import { requireAuth } from '@/middleware/auth';
import {
    loanApplicationSchema,
    loanRepaymentSchema,
    loanIdSchema,
    paginationSchema
} from '@/utils/validation';

const router: Router = Router();
const loanController = new LoanController();

// All loan routes require authentication
router.use(requireAuth);

// Apply for a loan
router.post(
    '/apply',
    validateRequest(loanApplicationSchema),
    loanController.applyForLoan
);

// Get all user loans
router.get(
    '/',
    validateRequest(paginationSchema),
    loanController.getUserLoans
);

// Get specific loan details
router.get(
    '/:id',
    validateRequest(loanIdSchema),
    loanController.getLoanDetails
);

// Process loan repayment
router.post(
    '/repay',
    validateRequest(loanRepaymentSchema),
    loanController.repayLoan
);

// Get Celestia data availability history for a wallet
router.get(
    '/celestia/history/:walletAddress',
    loanController.getCelestiaHistory
);

export default router;