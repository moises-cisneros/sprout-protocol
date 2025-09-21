import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Application } from 'express';
import path from 'path';

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Sprout Protocol API',
            version: '1.0.0',
            description: `
        RESTful API for Sprout Protocol - Decentralized micro-lending platform built on EVM + Celestia.
        
        ## Overview
        Sprout Protocol revolutionizes micro-lending through decentralized finance, built on EVM + Celestia 
        for transparent, secure, and accessible financial services.
        
        ## Authentication
        The API uses JWT tokens for user authentication and API keys for admin endpoints.
        
        ## Rate Limiting
        API requests are rate limited to prevent abuse. Default limits are 100 requests per 15-minute window.
        
        ## Webhooks
        Subscribe to real-time events via webhooks. All webhook URLs must use HTTPS for security.
        
        ## Support
        For technical support, please contact the development team or visit our documentation.
      `,
            contact: {
                name: 'Sprout Protocol Team',
                url: 'https://sprout-protocol.com',
                email: 'dev@sprout-protocol.com'
            },
            license: {
                name: 'MIT',
                url: 'https://opensource.org/licenses/MIT'
            }
        },
        servers: [
            {
                url: process.env.NODE_ENV === 'production' ? 'https://api.sprout-protocol.com' : 'http://localhost:3001',
                description: process.env.NODE_ENV === 'production' ? 'Production server' : 'Development server'
            }
        ],
        components: {
            securitySchemes: {
                BearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                },
                AdminAuth: {
                    type: 'apiKey',
                    in: 'header',
                    name: 'x-admin-key'
                }
            },
            schemas: {
                User: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            description: 'Unique user identifier'
                        },
                        walletAddress: {
                            type: 'string',
                            description: 'User\'s wallet address'
                        },
                        creditScore: {
                            type: 'integer',
                            minimum: 300,
                            maximum: 850,
                            description: 'User\'s credit score'
                        },
                        maxLoanAmount: {
                            type: 'string',
                            description: 'Maximum loan amount allowed for the user'
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                            description: 'Account creation timestamp'
                        }
                    }
                },
                Loan: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            description: 'Unique loan identifier'
                        },
                        userId: {
                            type: 'string',
                            description: 'User ID who requested the loan'
                        },
                        blockchainLoanId: {
                            type: 'integer',
                            description: 'Loan ID on the blockchain'
                        },
                        amount: {
                            type: 'string',
                            description: 'Loan amount in USDT'
                        },
                        collateralAmount: {
                            type: 'string',
                            description: 'Collateral amount required'
                        },
                        collateralToken: {
                            type: 'string',
                            description: 'Token address for collateral'
                        },
                        interestRate: {
                            type: 'string',
                            description: 'Interest rate as decimal'
                        },
                        duration: {
                            type: 'integer',
                            description: 'Loan duration in days'
                        },
                        status: {
                            type: 'string',
                            enum: ['PENDING', 'APPROVED', 'ACTIVE', 'REPAID', 'DEFAULTED', 'CANCELLED', 'OVERDUE', 'PENDING_LIQUIDATION', 'LIQUIDATED'],
                            description: 'Current loan status'
                        },
                        dueDate: {
                            type: 'string',
                            format: 'date-time',
                            description: 'Loan due date'
                        },
                        repaidAmount: {
                            type: 'string',
                            description: 'Amount already repaid'
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                            description: 'Loan creation timestamp'
                        }
                    }
                },
                LoanApplication: {
                    type: 'object',
                    required: ['amount', 'collateralAmount', 'collateralToken', 'duration'],
                    properties: {
                        amount: {
                            type: 'string',
                            description: 'Requested loan amount in USDT',
                            example: '1000.00'
                        },
                        collateralAmount: {
                            type: 'string',
                            description: 'Collateral amount (minimum 20% of loan)',
                            example: '200.00'
                        },
                        collateralToken: {
                            type: 'string',
                            description: 'Token contract address for collateral',
                            example: '0x201EBa5CC46D216Ce6DC03F6a759e8E766e956aE'
                        },
                        duration: {
                            type: 'integer',
                            minimum: 1,
                            maximum: 365,
                            description: 'Loan duration in days',
                            example: 30
                        }
                    }
                },
                ApiResponse: {
                    type: 'object',
                    properties: {
                        success: {
                            type: 'boolean',
                            description: 'Indicates if the request was successful'
                        },
                        data: {
                            type: 'object',
                            description: 'Response data'
                        },
                        message: {
                            type: 'string',
                            description: 'Response message'
                        },
                        error: {
                            type: 'object',
                            description: 'Error details (only present when success is false)'
                        }
                    }
                },
                Error: {
                    type: 'object',
                    properties: {
                        success: {
                            type: 'boolean',
                            example: false
                        },
                        error: {
                            type: 'object',
                            properties: {
                                code: {
                                    type: 'string',
                                    description: 'Error code'
                                },
                                message: {
                                    type: 'string',
                                    description: 'Error message'
                                },
                                details: {
                                    type: 'object',
                                    description: 'Additional error details'
                                }
                            }
                        }
                    }
                }
            }
        }
    },
    apis: [
        path.join(__dirname, '../routes/*.ts'),
        path.join(__dirname, '../controllers/*.ts'),
        path.join(__dirname, './openapi.ts')
    ]
};

const specs = swaggerJsdoc(options);

export const setupSwagger = (app: Application): void => {
    const swaggerServe = swaggerUi.serve;
    const swaggerSetup = swaggerUi.setup(specs, {
        explorer: true,
        customCss: `
      .swagger-ui .topbar { display: none }
      .swagger-ui .info hgroup.main h2 { color: #10b981 }
      .swagger-ui .info .title { color: #065f46 }
      .swagger-ui .scheme-container { background: #f0fdf4; padding: 10px; border-radius: 5px; }
    `,
        customSiteTitle: 'Sprout Protocol API Documentation',
        customfavIcon: '/favicon.ico',
        swaggerOptions: {
            persistAuthorization: true,
            displayRequestDuration: true,
            docExpansion: 'list',
            filter: true,
            showExtensions: true,
            showCommonExtensions: true,
            tryItOutEnabled: true
        }
    });

    // Setup swagger UI
    app.use('/api-docs', swaggerServe as any);
    app.get('/api-docs', swaggerSetup as any);

    // JSON endpoint
    app.get('/api-docs.json', (_req: any, res: any) => {
        res.setHeader('Content-Type', 'application/json');
        res.send(specs);
    });

    console.log(`📚 API Documentation available at: ${process.env.NODE_ENV === 'production' ? 'https://api.sprout-protocol.com' : 'http://localhost:3001'}/api-docs`);
};

export { specs as swaggerSpecs };