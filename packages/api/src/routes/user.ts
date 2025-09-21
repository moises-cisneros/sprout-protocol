import { Router } from 'express';
import { UserController } from '@/controllers/userController';
import { validateRequest } from '@/middleware/validation';
import { requireAuth } from '@/middleware/auth';
import {
    paginationSchema,
    creditScoreRefreshSchema
} from '@/utils/validation';

const router: Router = Router();
const userController = new UserController();

// All user routes require authentication
router.use(requireAuth);

// Get user profile
router.get(
    '/profile',
    userController.getProfile
);

// Refresh credit score
router.post(
    '/credit-score/refresh',
    validateRequest(creditScoreRefreshSchema),
    userController.refreshCreditScore
);

// Get loan history
router.get(
    '/loans',
    validateRequest(paginationSchema),
    userController.getLoanHistory
);

// Get credit score history
router.get(
    '/credit-score/history',
    validateRequest(paginationSchema),
    userController.getCreditScoreHistory
);

// Update user preferences
router.put(
    '/preferences',
    userController.updatePreferences
);

export default router;