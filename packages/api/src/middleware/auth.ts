import { Request, Response, NextFunction } from 'express';
import { AuthService } from '@/services/authService';
import { AppError } from './errorHandler';
import config from '@/config';

// Extend Express Request type to include user data
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        walletAddress: string;
      };
    }
  }
}

export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      throw new AppError('Access token required', 401);
    }

    const authService = new AuthService();
    const payload = authService.verifyToken(token);

    // Add user data to request object
    req.user = {
      userId: payload.userId,
      walletAddress: payload.walletAddress,
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({
        success: false,
        error: { message: error.message },
      });
      return;
    }

    res.status(401).json({
      success: false,
      error: { message: 'Invalid or expired token' },
    });
  }
};

export const requireAuth = authenticateToken;

export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const authService = new AuthService();
      const payload = authService.verifyToken(token);

      req.user = {
        userId: payload.userId,
        walletAddress: payload.walletAddress,
      };
    }

    next();
  } catch (error) {
    // For optional auth, continue even if token is invalid
    next();
  }
};

export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const adminKey = req.headers['x-admin-key'] as string;

    if (!adminKey || adminKey !== config.admin.apiKey) {
      throw new AppError('Admin access required', 403);
    }

    next();
  } catch (error) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({
        success: false,
        error: { message: error.message },
      });
      return;
    }

    res.status(403).json({
      success: false,
      error: { message: 'Admin access denied' },
    });
  }
};