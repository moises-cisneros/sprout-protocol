import crypto from 'crypto';
import jwt, { SignOptions, Secret } from 'jsonwebtoken';
import { ethers } from 'ethers';
import prisma from '@/config/database';
import config from '@/config';
import { AppError } from '@/middleware/errorHandler';
import {
    JWTPayload,
    NonceResponse,
    AuthResponse,
    EIP712Domain,
    EIP712Message,
    SignatureVerificationData
} from '@/types/auth';

export class AuthService {
    private readonly EIP712_DOMAIN: EIP712Domain = {
        name: 'Sprout Protocol',
        version: '1',
        chainId: 137, // Polygon mainnet
    };

    private readonly EIP712_TYPES = {
        Message: [
            { name: 'nonce', type: 'string' },
            { name: 'timestamp', type: 'uint256' },
            { name: 'walletAddress', type: 'address' },
        ],
    };

    /**
     * Generate a nonce for wallet authentication
     */
    async generateNonce(walletAddress: string): Promise<NonceResponse> {
        try {
            // Validate wallet address format
            if (!ethers.isAddress(walletAddress)) {
                throw new AppError('Invalid wallet address format', 400);
            }

            // Normalize wallet address to lowercase
            const normalizedAddress = walletAddress.toLowerCase();

            // Generate cryptographically secure nonce
            const nonce = crypto.randomBytes(32).toString('hex');

            // Find or create user
            const user = await prisma.user.upsert({
                where: { walletAddress: normalizedAddress },
                update: { nonce },
                create: {
                    walletAddress: normalizedAddress,
                    nonce,
                },
            });

            // Create message for signing
            const message = this.createSignatureMessage(nonce, normalizedAddress);

            return {
                nonce,
                message,
            };
        } catch (error) {
            if (error instanceof AppError) {
                throw error;
            }
            throw new AppError('Failed to generate nonce', 500);
        }
    }

    /**
     * Verify wallet signature and issue JWT token
     */
    async verifySignature(
        walletAddress: string,
        signature: string,
        nonce: string
    ): Promise<AuthResponse> {
        try {
            // Validate inputs
            if (!ethers.isAddress(walletAddress)) {
                throw new AppError('Invalid wallet address format', 400);
            }

            if (!signature || !nonce) {
                throw new AppError('Signature and nonce are required', 400);
            }

            const normalizedAddress = walletAddress.toLowerCase();

            // Find user with matching nonce
            const user = await prisma.user.findFirst({
                where: {
                    walletAddress: normalizedAddress,
                    nonce,
                },
            });

            if (!user) {
                throw new AppError('Invalid nonce or wallet address', 401);
            }

            // Verify signature
            const isValidSignature = await this.verifyEIP712Signature(
                normalizedAddress,
                signature,
                nonce
            );

            if (!isValidSignature) {
                throw new AppError('Invalid signature', 401);
            }

            // Clear the nonce to prevent replay attacks
            await prisma.user.update({
                where: { id: user.id },
                data: { nonce: null },
            });

            // Generate JWT token
            const payload: JWTPayload = {
                userId: user.id,
                walletAddress: normalizedAddress,
            };

            const signOptions: SignOptions = { expiresIn: config.jwt.expiresIn as any };
            const secret: Secret = config.jwt.secret as Secret;
            const token = jwt.sign(payload as any, secret, signOptions);

            return {
                token,
                user: {
                    id: user.id,
                    walletAddress: user.walletAddress,
                },
            };
        } catch (error) {
            if (error instanceof AppError) {
                throw error;
            }
            throw new AppError('Authentication failed', 500);
        }
    }

    /**
     * Verify JWT token and return payload
     */
    verifyToken(token: string): JWTPayload {
        try {
            const payload = jwt.verify(token, config.jwt.secret) as JWTPayload;
            return payload;
        } catch (error) {
            if (error instanceof jwt.TokenExpiredError) {
                throw new AppError('Token expired', 401);
            }
            if (error instanceof jwt.JsonWebTokenError) {
                throw new AppError('Invalid token', 401);
            }
            throw new AppError('Token verification failed', 401);
        }
    }

    /**
     * Create EIP-712 structured message for signing
     */
    private createSignatureMessage(nonce: string, walletAddress: string): string {
        const timestamp = Math.floor(Date.now() / 1000);

        return JSON.stringify({
            types: {
                EIP712Domain: [
                    { name: 'name', type: 'string' },
                    { name: 'version', type: 'string' },
                    { name: 'chainId', type: 'uint256' },
                ],
                Message: this.EIP712_TYPES.Message,
            },
            primaryType: 'Message',
            domain: this.EIP712_DOMAIN,
            message: {
                nonce,
                timestamp,
                walletAddress,
            },
        });
    }

    /**
     * Verify EIP-712 signature
     */
    private async verifyEIP712Signature(
        walletAddress: string,
        signature: string,
        nonce: string
    ): Promise<boolean> {
        try {
            const timestamp = Math.floor(Date.now() / 1000);

            // Allow for 5 minute time window for signature validity
            const maxTimeDiff = 5 * 60; // 5 minutes in seconds

            const message: EIP712Message = {
                nonce,
                timestamp,
                walletAddress,
            };

            // Create the typed data hash
            const domain = this.EIP712_DOMAIN;
            const types = { Message: this.EIP712_TYPES.Message };

            // Hash the typed data
            const typedDataHash = ethers.TypedDataEncoder.hash(domain, types, message);

            // Recover the signer address from the signature
            const recoveredAddress = ethers.recoverAddress(typedDataHash, signature);

            // Compare with the expected wallet address
            return recoveredAddress.toLowerCase() === walletAddress.toLowerCase();
        } catch (error) {
            console.error('Signature verification error:', error);
            return false;
        }
    }

    /**
     * Generate a refresh token (if needed for extended sessions)
     */
    generateRefreshToken(userId: string): string {
        const refreshOptions: SignOptions = { expiresIn: '7d' as any };
        const refreshSecret: Secret = config.jwt.secret as Secret;
        return jwt.sign({ userId, type: 'refresh' } as any, refreshSecret, refreshOptions);
    }

    /**
     * Validate refresh token and issue new access token
     */
    async refreshAccessToken(refreshToken: string): Promise<string> {
        try {
            const payload = jwt.verify(refreshToken, config.jwt.secret) as any;

            if (payload.type !== 'refresh') {
                throw new AppError('Invalid refresh token', 401);
            }

            const user = await prisma.user.findUnique({
                where: { id: payload.userId },
            });

            if (!user) {
                throw new AppError('User not found', 401);
            }

            const newPayload: JWTPayload = {
                userId: user.id,
                walletAddress: user.walletAddress,
            };

            const signOptions2: SignOptions = { expiresIn: config.jwt.expiresIn as any };
            const secret2: Secret = config.jwt.secret as Secret;
            return jwt.sign(newPayload as any, secret2, signOptions2);
        } catch (error) {
            if (error instanceof AppError) {
                throw error;
            }
            throw new AppError('Failed to refresh token', 401);
        }
    }
}