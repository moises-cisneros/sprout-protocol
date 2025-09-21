import { Router } from 'express';
import { AuthController } from '@/controllers/authController';
import { validateRequest } from '@/middleware/validation';
import { requireAuth } from '@/middleware/auth';
import {
    generateNonceSchema,
    verifySignatureSchema
} from '@/utils/validation';

const router: Router = Router();
const authController = new AuthController();

// Generate nonce for wallet authentication
router.post(
    '/nonce',
    validateRequest(generateNonceSchema),
    authController.generateNonce
);

// Verify wallet signature and issue JWT
router.post(
    '/verify',
    validateRequest(verifySignatureSchema),
    authController.verifySignature
);

// Refresh access token
router.post(
    '/refresh',
    authController.refreshToken
);

// Verify current token (protected route)
router.get(
    '/verify-token',
    requireAuth,
    authController.verifyCurrentToken
);

// Logout
router.post(
    '/logout',
    requireAuth,
    authController.logout
);

export default router;