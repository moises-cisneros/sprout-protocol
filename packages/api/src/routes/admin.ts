import { Router } from 'express';
import { AdminController } from '@/controllers/adminController';
import { validateRequest } from '@/middleware/validation';
import { requireAdmin } from '@/middleware/auth';
import { adminMetricsQuerySchema, paginationSchema } from '@/utils/validation';

const router: Router = Router();
const adminController = new AdminController();

// All admin routes require admin authentication
router.use(requireAdmin);

// Get platform metrics
router.get(
    '/metrics',
    validateRequest(adminMetricsQuerySchema),
    adminController.getMetrics
);

// Get all users
router.get(
    '/users',
    validateRequest(paginationSchema),
    adminController.getAllUsers
);

// Get specific user details
router.get(
    '/users/:id',
    adminController.getUserDetails
);

// Get all loans
router.get(
    '/loans',
    validateRequest(paginationSchema),
    adminController.getAllLoans
);

// Update loan status
router.put(
    '/loans/:id/status',
    adminController.updateLoanStatus
);

export default router;