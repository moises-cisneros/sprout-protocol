import { Router } from 'express';
import { WebhookController } from '@/controllers/webhookController';
import { validateRequest } from '@/middleware/validation';
import { requireAuth } from '@/middleware/auth';
import {
    webhookSubscriptionSchema,
    webhookTestSchema,
    webhookIdSchema
} from '@/utils/validation';

const router: Router = Router();
const webhookController = new WebhookController();

// All webhook routes require authentication
router.use(requireAuth);

// Subscribe to webhook events
router.post(
    '/subscribe',
    validateRequest(webhookSubscriptionSchema),
    webhookController.subscribe
);

// Unsubscribe from webhook events
router.delete(
    '/:id',
    validateRequest(webhookIdSchema),
    webhookController.unsubscribe
);

// Get all subscriptions
router.get(
    '/',
    webhookController.getSubscriptions
);

// Test webhook delivery
router.post(
    '/test',
    validateRequest(webhookTestSchema),
    webhookController.testWebhook
);

export default router;