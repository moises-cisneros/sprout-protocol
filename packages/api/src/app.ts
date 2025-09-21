import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';

import config from '@/config';
import { errorHandler, notFoundHandler } from '@/middleware/errorHandler';
import authRoutes from '@/routes/auth';
import userRoutes from '@/routes/user';
import loanRoutes from '@/routes/loans';
import adminRoutes from '@/routes/admin';
import webhookRoutes from '@/routes/webhooks';
import { setupSwagger } from '@/docs/swagger';

class App {
    public app: Application;

    constructor() {
        this.app = express();
        this.initializeMiddlewares();
        this.initializeRoutes();
        this.initializeSwagger();
        this.initializeErrorHandling();
    }

    private initializeMiddlewares(): void {
        // Security middleware
        this.app.use(helmet({
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    styleSrc: ["'self'", "'unsafe-inline'"],
                    scriptSrc: ["'self'"],
                    imgSrc: ["'self'", "data:", "https:"],
                },
            },
        }));

        // CORS configuration
        this.app.use(cors({
            origin: config.nodeEnv === 'production'
                ? ['https://sprout-protocol.com'] // Replace with actual domain
                : ['http://localhost:3000', 'http://localhost:5173'], // Dev origins
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization'],
        }));

        // Rate limiting
        const limiter = rateLimit({
            windowMs: config.rateLimit.windowMs,
            max: config.rateLimit.maxRequests,
            message: {
                error: 'Too many requests, please try again later.',
            },
            standardHeaders: true,
            legacyHeaders: false,
        });
        this.app.use('/api/', limiter);

        // More strict rate limiting for auth endpoints
        const authLimiter = rateLimit({
            windowMs: 15 * 60 * 1000, // 15 minutes
            max: 5, // Limit each IP to 5 requests per windowMs
            message: {
                error: 'Too many authentication attempts, please try again later.',
            },
        });
        this.app.use('/api/auth/', authLimiter);

        // Body parsing middleware
        this.app.use(express.json({ limit: '10mb' }));
        this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

        // Compression middleware
        this.app.use(compression() as unknown as express.RequestHandler);
        // Trust proxy for rate limiting behind reverse proxy
        this.app.set('trust proxy', 1);
    }

    private initializeRoutes(): void {
        // Health check endpoint
        this.app.get('/health', (_: Request, res: Response) => {
            res.status(200).json({
                status: 'OK',
                timestamp: new Date().toISOString(),
                uptime: process.uptime(),
                environment: config.nodeEnv,
            });
        });

        // API routes
        this.app.use('/api/auth', authRoutes);
        this.app.use('/api/user', userRoutes);
        this.app.use('/api/loans', loanRoutes);
        this.app.use('/api/admin', adminRoutes);
        this.app.use('/api/webhooks', webhookRoutes);

        // Root endpoint
        this.app.get('/', (_: Request, res: Response) => {
            res.json({
                message: 'Sprout Protocol API',
                version: '1.0.0',
                documentation: '/api-docs',
            });
        });
    }

    private initializeSwagger(): void {
        setupSwagger(this.app);
    }

    private initializeErrorHandling(): void {
        // 404 handler
        this.app.use(notFoundHandler);

        // Global error handler
        this.app.use(errorHandler);
    }

    public listen(): void {
        this.app.listen(config.port, () => {
            console.log(`🚀 Sprout Protocol API running on port ${config.port}`);
            console.log(`📱 Environment: ${config.nodeEnv}`);
            console.log(`🔗 Health check: http://localhost:${config.port}/health`);
        });
    }
}

export default App;