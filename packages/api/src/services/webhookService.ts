import axios from 'axios';

export interface WebhookSubscription {
    id: string;
    url: string;
    events: string[];
    secret?: string;
    active: boolean;
    retryAttempts: number;
    maxRetries: number;
    lastDelivery?: Date;
    createdAt: Date;
}

export interface WebhookPayload {
    event: string;
    data: any;
    timestamp: number;
    signature?: string;
}

export class WebhookService {
    private subscriptions: Map<string, WebhookSubscription> = new Map();
    private readonly maxRetries = 3;
    private readonly retryDelays = [1000, 5000, 15000]; // 1s, 5s, 15s

    constructor() {
        this.loadSubscriptions();
    }

    /**
     * Subscribe to webhook events
     */
    async subscribe(url: string, events: string[], secret?: string): Promise<string> {
        const id = this.generateId();
        const subscription: WebhookSubscription = {
            id,
            url,
            events,
            active: true,
            retryAttempts: 0,
            maxRetries: this.maxRetries,
            createdAt: new Date(),
            ...(secret && { secret }),
        };

        this.subscriptions.set(id, subscription);
        await this.saveSubscription(subscription);
        
        console.log(`🔔 New webhook subscription: ${id} for events: ${events.join(', ')}`);
        return id;
    }

    /**
     * Unsubscribe from webhook events
     */
    async unsubscribe(id: string): Promise<boolean> {
        const subscription = this.subscriptions.get(id);
        if (!subscription) {
            return false;
        }

        subscription.active = false;
        this.subscriptions.delete(id);
        await this.removeSubscription(id);
        
        console.log(`🔕 Webhook unsubscribed: ${id}`);
        return true;
    }

    /**
     * Notify all subscribed webhooks for a specific event
     */
    async notifyAll(event: string, data: any): Promise<void> {
        const relevantSubscriptions = Array.from(this.subscriptions.values())
            .filter(sub => sub.active && sub.events.includes(event));

        if (relevantSubscriptions.length === 0) {
            console.log(`📭 No active subscriptions for event: ${event}`);
            return;
        }

        console.log(`📢 Notifying ${relevantSubscriptions.length} webhook(s) for event: ${event}`);

        const notifications = relevantSubscriptions.map(subscription =>
            this.sendWebhook(subscription, event, data)
        );

        await Promise.allSettled(notifications);
    }

    /**
     * Send webhook to a specific subscription
     */
    private async sendWebhook(subscription: WebhookSubscription, event: string, data: any): Promise<void> {
        const payload: WebhookPayload = {
            event,
            data,
            timestamp: Date.now(),
        };

        // Add signature if secret is provided
        if (subscription.secret) {
            payload.signature = this.generateSignature(payload, subscription.secret);
        }

        try {
            const response = await axios.post(subscription.url, payload, {
                timeout: 10000, // 10 second timeout
                headers: {
                    'Content-Type': 'application/json',
                    'User-Agent': 'Sprout-Protocol-Webhook/1.0',
                    'X-Sprout-Event': event,
                    'X-Sprout-Timestamp': payload.timestamp.toString(),
                    ...(payload.signature && { 'X-Sprout-Signature': payload.signature }),
                },
            });

            if (response.status >= 200 && response.status < 300) {
                console.log(`✅ Webhook delivered successfully to ${subscription.id}: ${event}`);
                subscription.retryAttempts = 0;
                subscription.lastDelivery = new Date();
                await this.updateSubscription(subscription);
            } else {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

        } catch (error) {
            console.error(`❌ Webhook delivery failed to ${subscription.id}: ${error}`);
            await this.handleWebhookError(subscription, error);
        }
    }

    /**
     * Handle webhook delivery errors with retry logic
     */
    private async handleWebhookError(subscription: WebhookSubscription, error: any): Promise<void> {
        subscription.retryAttempts++;

        if (subscription.retryAttempts >= subscription.maxRetries) {
            console.error(`🚫 Webhook ${subscription.id} disabled after ${subscription.maxRetries} failed attempts. Error: ${error.message}`);
            subscription.active = false;
            await this.updateSubscription(subscription);
            return;
        }

        // Schedule retry
        const delay = this.retryDelays[subscription.retryAttempts - 1] || 15000;
        console.log(`🔄 Retrying webhook ${subscription.id} in ${delay}ms (attempt ${subscription.retryAttempts}/${subscription.maxRetries}). Error: ${error.message}`);
        
        setTimeout(async () => {
            // This would need to be implemented with a proper queue system in production
            // For now, we just log the retry attempt
            console.log(`⏰ Webhook retry scheduled for ${subscription.id}`);
        }, delay);

        await this.updateSubscription(subscription);
    }

    /**
     * Generate HMAC signature for webhook payload
     */
    private generateSignature(payload: WebhookPayload, secret: string): string {
        const crypto = require('crypto');
        const payloadString = JSON.stringify(payload);
        return crypto
            .createHmac('sha256', secret)
            .update(payloadString)
            .digest('hex');
    }

    /**
     * Generate unique subscription ID
     */
    private generateId(): string {
        return `webhook_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Load subscriptions from database
     */
    private async loadSubscriptions(): Promise<void> {
        try {
            // In a real implementation, this would load from database
            // For now, we'll start with an empty map
            console.log('📚 Webhook subscriptions loaded');
        } catch (error) {
            console.error('❌ Failed to load webhook subscriptions:', error);
        }
    }

    /**
     * Save subscription to database
     */
    private async saveSubscription(subscription: WebhookSubscription): Promise<void> {
        try {
            // In a real implementation, this would save to database
            // For now, we'll just log
            console.log(`💾 Saved webhook subscription: ${subscription.id}`);
        } catch (error) {
            console.error('❌ Failed to save webhook subscription:', error);
        }
    }

    /**
     * Update subscription in database
     */
    private async updateSubscription(subscription: WebhookSubscription): Promise<void> {
        try {
            // In a real implementation, this would update database
            console.log(`🔄 Updated webhook subscription: ${subscription.id}`);
        } catch (error) {
            console.error('❌ Failed to update webhook subscription:', error);
        }
    }

    /**
     * Remove subscription from database
     */
    private async removeSubscription(id: string): Promise<void> {
        try {
            // In a real implementation, this would remove from database
            console.log(`🗑️ Removed webhook subscription: ${id}`);
        } catch (error) {
            console.error('❌ Failed to remove webhook subscription:', error);
        }
    }

    /**
     * Get all active subscriptions
     */
    getActiveSubscriptions(): WebhookSubscription[] {
        return Array.from(this.subscriptions.values()).filter(sub => sub.active);
    }

    /**
     * Get subscription by ID
     */
    getSubscription(id: string): WebhookSubscription | undefined {
        return this.subscriptions.get(id);
    }

    /**
     * Test webhook delivery
     */
    async testWebhook(url: string, secret?: string): Promise<boolean> {
        try {
            const testPayload: WebhookPayload = {
                event: 'test',
                data: { message: 'This is a test webhook from Sprout Protocol' },
                timestamp: Date.now(),
            };

            if (secret) {
                testPayload.signature = this.generateSignature(testPayload, secret);
            }

            const response = await axios.post(url, testPayload, {
                timeout: 10000,
                headers: {
                    'Content-Type': 'application/json',
                    'User-Agent': 'Sprout-Protocol-Webhook/1.0',
                    'X-Sprout-Event': 'test',
                    'X-Sprout-Timestamp': testPayload.timestamp.toString(),
                    ...(testPayload.signature && { 'X-Sprout-Signature': testPayload.signature }),
                },
            });

            return response.status >= 200 && response.status < 300;
        } catch (error) {
            console.error('❌ Webhook test failed:', error);
            return false;
        }
    }
}