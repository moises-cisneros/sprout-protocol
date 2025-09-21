// Use Jest globals (describe/it/expect/beforeEach) provided by test runner environment
import request from 'supertest';
import { ethers } from 'ethers';
import App from '../app';
import { testDb } from './setup';

describe('Auth Endpoints', () => {
    let app: any;
    // Some versions of ethers export HDNodeWallet which is not assignable to Wallet in TS; widen the type to avoid assignment errors in tests
    let wallet: any;

    beforeEach(() => {
        const appInstance = new App();
        app = appInstance.app;

        // Create a test wallet (createRandom can return different wallet types across ethers versions)
        wallet = ethers.Wallet.createRandom();
    });

    describe('POST /api/auth/nonce', () => {
        it('should generate nonce for valid wallet address', async () => {
            const response = await request(app)
                .post('/api/auth/nonce')
                .send({
                    walletAddress: wallet.address,
                });

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data).toHaveProperty('nonce');
            expect(response.body.data).toHaveProperty('message');
            expect(typeof response.body.data.nonce).toBe('string');
        });

        it('should reject invalid wallet address', async () => {
            const response = await request(app)
                .post('/api/auth/nonce')
                .send({
                    walletAddress: 'invalid-address',
                });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });

        it('should create user record in database', async () => {
            const response = await request(app)
                .post('/api/auth/nonce')
                .send({
                    walletAddress: wallet.address,
                });

            expect(response.status).toBe(200);

            const user = await testDb.user.findUnique({
                where: { walletAddress: wallet.address.toLowerCase() },
            });

            expect(user).toBeTruthy();
            expect(user?.nonce).toBe(response.body.data.nonce);
        });
    });

    describe('POST /api/auth/verify', () => {
        it('should verify valid signature and return JWT', async () => {
            // First get nonce
            const nonceResponse = await request(app)
                .post('/api/auth/nonce')
                .send({
                    walletAddress: wallet.address,
                });

            const { nonce } = nonceResponse.body.data;

            // Create EIP-712 signature
            const domain = {
                name: 'Sprout Protocol',
                version: '1',
                chainId: 137,
            };

            const types = {
                Message: [
                    { name: 'nonce', type: 'string' },
                    { name: 'timestamp', type: 'uint256' },
                    { name: 'walletAddress', type: 'address' },
                ],
            };

            const message = {
                nonce,
                timestamp: Math.floor(Date.now() / 1000),
                walletAddress: wallet.address,
            };

            const signature = await wallet.signTypedData(domain, types, message);

            const response = await request(app)
                .post('/api/auth/verify')
                .send({
                    walletAddress: wallet.address,
                    signature,
                    nonce,
                });

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data).toHaveProperty('token');
            expect(response.body.data).toHaveProperty('user');
            expect(response.body.data.user.walletAddress).toBe(wallet.address.toLowerCase());
        });

        it('should reject invalid signature', async () => {
            // First get nonce
            const nonceResponse = await request(app)
                .post('/api/auth/nonce')
                .send({
                    walletAddress: wallet.address,
                });

            const { nonce } = nonceResponse.body.data;

            const response = await request(app)
                .post('/api/auth/verify')
                .send({
                    walletAddress: wallet.address,
                    signature: '0x' + '0'.repeat(130), // Invalid signature
                    nonce,
                });

            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
        });

        it('should reject used nonce', async () => {
            // Get nonce and verify once
            const nonceResponse = await request(app)
                .post('/api/auth/nonce')
                .send({
                    walletAddress: wallet.address,
                });

            const { nonce } = nonceResponse.body.data;

            // Create signature
            const domain = {
                name: 'Sprout Protocol',
                version: '1',
                chainId: 137,
            };

            const types = {
                Message: [
                    { name: 'nonce', type: 'string' },
                    { name: 'timestamp', type: 'uint256' },
                    { name: 'walletAddress', type: 'address' },
                ],
            };

            const message = {
                nonce,
                timestamp: Math.floor(Date.now() / 1000),
                walletAddress: wallet.address,
            };

            const signature = await wallet.signTypedData(domain, types, message);

            // First verification should succeed
            const firstResponse = await request(app)
                .post('/api/auth/verify')
                .send({
                    walletAddress: wallet.address,
                    signature,
                    nonce,
                });

            expect(firstResponse.status).toBe(200);

            // Second verification with same nonce should fail
            const secondResponse = await request(app)
                .post('/api/auth/verify')
                .send({
                    walletAddress: wallet.address,
                    signature,
                    nonce,
                });

            expect(secondResponse.status).toBe(401);
            expect(secondResponse.body.success).toBe(false);
        });
    });

    describe('GET /api/auth/verify-token', () => {
        it('should verify valid JWT token', async () => {
            // Get nonce and token
            const nonceResponse = await request(app)
                .post('/api/auth/nonce')
                .send({
                    walletAddress: wallet.address,
                });

            const { nonce } = nonceResponse.body.data;

            const domain = {
                name: 'Sprout Protocol',
                version: '1',
                chainId: 137,
            };

            const types = {
                Message: [
                    { name: 'nonce', type: 'string' },
                    { name: 'timestamp', type: 'uint256' },
                    { name: 'walletAddress', type: 'address' },
                ],
            };

            const message = {
                nonce,
                timestamp: Math.floor(Date.now() / 1000),
                walletAddress: wallet.address,
            };

            const signature = await wallet.signTypedData(domain, types, message);

            const verifyResponse = await request(app)
                .post('/api/auth/verify')
                .send({
                    walletAddress: wallet.address,
                    signature,
                    nonce,
                });

            const { token } = verifyResponse.body.data;

            const response = await request(app)
                .get('/api/auth/verify-token')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.user.walletAddress).toBe(wallet.address.toLowerCase());
        });

        it('should reject invalid token', async () => {
            const response = await request(app)
                .get('/api/auth/verify-token')
                .set('Authorization', 'Bearer invalid-token');

            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
        });

        it('should reject missing token', async () => {
            const response = await request(app)
                .get('/api/auth/verify-token');

            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
        });
    });
});