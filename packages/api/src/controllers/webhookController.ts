import { Request, Response } from 'express';
import { WebhookService } from '@/services/webhookService';
import { AppError, asyncHandler } from '@/middleware/errorHandler';

export class WebhookController {
    private webhookService: WebhookService;

    constructor() {
        this.webhookService = new WebhookService();
    }

    /**
     * Subscribe to webhook events
     * POST /api/webhooks/subscribe
     */
    subscribe = asyncHandler(async (req: Request, res: Response) => {
        const { url, events, secret } = req.body;

        if (!url || !events || !Array.isArray(events) || events.length === 0) {
            throw new AppError('URL and events array are required', 400);
        }

        // Validate events
        const validEvents = [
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
        ];

        const invalidEvents = events.filter(event => !validEvents.includes(event));
        if (invalidEvents.length > 0) {
            throw new AppError(`Invalid events: ${invalidEvents.join(', ')}. Valid events: ${validEvents.join(', ')}`, 400);
        }

        // Test webhook endpoint first
        const isWorking = await this.webhookService.testWebhook(url, secret);
        if (!isWorking) {
            throw new AppError('Webhook endpoint test failed. Please ensure the URL is accessible and returns a 2xx status code.', 400);
        }

        const subscriptionId = await this.webhookService.subscribe(url, events, secret);

        res.status(201).json({
            success: true,
            data: {
                subscriptionId,
                url,
                events,
                active: true,
                message: 'Webhook subscription created successfully'
            }
        });
    });

    /**
     * Unsubscribe from webhook events
     * DELETE /api/webhooks/:id
     */
    unsubscribe = asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;

        if (!id) {
            throw new AppError('Subscription ID is required', 400);
        }

        const success = await this.webhookService.unsubscribe(id);
        
        if (!success) {
            throw new AppError('Webhook subscription not found', 404);
        }

        res.json({
            success: true,
            message: 'Webhook subscription removed successfully'
        });
    });

    /**
     * Get all webhook subscriptions
     * GET /api/webhooks
     */
    getSubscriptions = asyncHandler(async (_req: Request, res: Response) => {
        const subscriptions = this.webhookService.getActiveSubscriptions();

        res.json({
            success: true,
            data: {
                subscriptions: subscriptions.map(sub => ({
                    id: sub.id,
                    url: sub.url,
                    events: sub.events,
                    active: sub.active,
                    retryAttempts: sub.retryAttempts,
                    lastDelivery: sub.lastDelivery,
                    createdAt: sub.createdAt
                })),
                total: subscriptions.length
            }
        });
    });

    /**
     * Test webhook delivery
     * POST /api/webhooks/test
     */
    testWebhook = asyncHandler(async (req: Request, res: Response) => {
        const { url, secret } = req.body;

        if (!url) {
            throw new AppError('URL is required', 400);
        }

        const isWorking = await this.webhookService.testWebhook(url, secret);

        res.json({
            success: true,
            data: {
                url,
                working: isWorking,
                message: isWorking 
                    ? 'Webhook endpoint is working correctly'
                    : 'Webhook endpoint test failed'
            }
        });
    });
}