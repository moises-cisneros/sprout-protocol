import { Request, Response } from 'express';
import { AuthService } from '@/services/authService';
import { AppError, asyncHandler } from '@/middleware/errorHandler';

export class AuthController {
    private authService: AuthService;

    constructor() {
        this.authService = new AuthService();
    }

    /**
     * Generate nonce for wallet authentication
     * POST /api/auth/nonce
     */
    generateNonce = asyncHandler(async (req: Request, res: Response) => {
        const { walletAddress } = req.body;

        const result = await this.authService.generateNonce(walletAddress);

        res.status(200).json({
            success: true,
            data: result,
        });
    });

    /**
     * Verify wallet signature and issue JWT token
     * POST /api/auth/verify
     */
    verifySignature = asyncHandler(async (req: Request, res: Response) => {
        const { walletAddress, signature, nonce } = req.body;

        const result = await this.authService.verifySignature(
            walletAddress,
            signature,
            nonce
        );

        res.status(200).json({
            success: true,
            data: result,
        });
    });

    /**
     * Refresh access token using refresh token
     * POST /api/auth/refresh
     */
    refreshToken = asyncHandler(async (req: Request, res: Response) => {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            throw new AppError('Refresh token required', 400);
        }

        const newAccessToken = await this.authService.refreshAccessToken(refreshToken);

        res.status(200).json({
            success: true,
            data: {
                token: newAccessToken,
            },
        });
    });

    /**
     * Verify current token (for debugging)
     * GET /api/auth/verify-token
     */
    verifyCurrentToken = asyncHandler(async (req: Request, res: Response) => {
        // This endpoint is protected by requireAuth middleware
        // If we reach here, the token is valid
        res.status(200).json({
            success: true,
            data: {
                user: req.user,
                message: 'Token is valid',
            },
        });
    });

    /**
     * Logout (client-side token removal)
     * POST /api/auth/logout
     */
    logout = asyncHandler(async (req: Request, res: Response) => {
        // Since we're using stateless JWT tokens, logout is handled client-side
        // This endpoint just confirms the logout action
        res.status(200).json({
            success: true,
            data: {
                message: 'Logged out successfully',
            },
        });
    });
}