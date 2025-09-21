/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           description: Unique user identifier
 *         walletAddress:
 *           type: string
 *           description: User's wallet address
 *         creditScore:
 *           type: integer
 *           minimum: 300
 *           maximum: 850
 *           description: User's credit score
 *         maxLoanAmount:
 *           type: string
 *           description: Maximum loan amount allowed for the user
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Account creation timestamp
 *     
 *     Loan:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           description: Unique loan identifier
 *         userId:
 *           type: string
 *           description: User ID who requested the loan
 *         blockchainLoanId:
 *           type: integer
 *           description: Loan ID on the blockchain
 *         amount:
 *           type: string
 *           description: Loan amount in USDT
 *         collateralAmount:
 *           type: string
 *           description: Collateral amount required
 *         collateralToken:
 *           type: string
 *           description: Token address for collateral
 *         interestRate:
 *           type: string
 *           description: Interest rate as decimal
 *         duration:
 *           type: integer
 *           description: Loan duration in days
 *         status:
 *           type: string
 *           enum: [PENDING, APPROVED, ACTIVE, REPAID, DEFAULTED, CANCELLED, OVERDUE, PENDING_LIQUIDATION, LIQUIDATED]
 *           description: Current loan status
 *         dueDate:
 *           type: string
 *           format: date-time
 *           description: Loan due date
 *         repaidAmount:
 *           type: string
 *           description: Amount already repaid
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Loan creation timestamp
 *     
 *     CreditScore:
 *       type: object
 *       properties:
 *         score:
 *           type: integer
 *           minimum: 300
 *           maximum: 850
 *           description: Credit score value
 *         factors:
 *           type: object
 *           description: Detailed breakdown of scoring factors
 *         calculatedAt:
 *           type: string
 *           format: date-time
 *           description: Score calculation timestamp
 *     
 *     LoanApplication:
 *       type: object
 *       required:
 *         - amount
 *         - collateralAmount
 *         - collateralToken
 *         - duration
 *       properties:
 *         amount:
 *           type: string
 *           description: Requested loan amount in USDT
 *           example: "1000.00"
 *         collateralAmount:
 *           type: string
 *           description: Collateral amount (minimum 20% of loan)
 *           example: "200.00"
 *         collateralToken:
 *           type: string
 *           description: Token contract address for collateral
 *           example: "0x201EBa5CC46D216Ce6DC03F6a759e8E766e956aE"
 *         duration:
 *           type: integer
 *           minimum: 1
 *           maximum: 365
 *           description: Loan duration in days
 *           example: 30
 *     
 *     LoanRepayment:
 *       type: object
 *       required:
 *         - loanId
 *         - amount
 *         - txHash
 *       properties:
 *         loanId:
 *           type: string
 *           description: Loan identifier
 *         amount:
 *           type: string
 *           description: Repayment amount
 *         txHash:
 *           type: string
 *           description: Transaction hash of the repayment
 *     
 *     WebhookSubscription:
 *       type: object
 *       required:
 *         - url
 *         - events
 *       properties:
 *         url:
 *           type: string
 *           format: uri
 *           description: HTTPS URL for webhook delivery
 *           example: "https://your-app.com/webhooks/sprout"
 *         events:
 *           type: array
 *           items:
 *             type: string
 *             enum: [loan.created, loan.disbursed, loan.repaid, loan.liquidated, collateral.deposited, collateral.released, liquidity.added, liquidity.removed, interest.paid, credit.score.updated, reputation.data.submitted]
 *           description: Events to subscribe to
 *         secret:
 *           type: string
 *           minLength: 8
 *           description: Secret for webhook signature verification
 *     
 *     ApiResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           description: Indicates if the request was successful
 *         data:
 *           type: object
 *           description: Response data
 *         message:
 *           type: string
 *           description: Response message
 *         error:
 *           type: object
 *           description: Error details (only present when success is false)
 *     
 *     WalletMetrics:
 *       type: object
 *       properties:
 *         transactionCount:
 *           type: integer
 *           description: Total number of transactions
 *         totalVolume:
 *           type: string
 *           description: Total transaction volume in ETH
 *         uniqueAddresses:
 *           type: integer
 *           description: Number of unique addresses interacted with
 *         avgTransactionValue:
 *           type: string
 *           description: Average transaction value
 *         liquidityScore:
 *           type: integer
 *           description: Liquidity score (0-100)
 *         defiInteractions:
 *           type: integer
 *           description: Estimated DeFi interactions
 *   
 *   securitySchemes:
 *     BearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *     
 *     AdminAuth:
 *       type: apiKey
 *       in: header
 *       name: x-admin-key
 * 
 * info:
 *   title: Sprout Protocol API
 *   version: 1.0.0
 *   description: |
 *     RESTful API for Sprout Protocol - Decentralized micro-lending platform built on EVM + Celestia.
 *     
 *     ## Overview
 *     Sprout Protocol revolutionizes micro-lending through decentralized finance, built on EVM + Celestia for transparent, secure, and accessible financial services.
 *     
 *     ## Authentication
 *     The API uses JWT tokens for user authentication and API keys for admin endpoints.
 *     
 *     ## Rate Limiting
 *     API requests are rate limited to prevent abuse. Default limits are 100 requests per 15-minute window.
 *     
 *     ## Webhooks
 *     Subscribe to real-time events via webhooks. All webhook URLs must use HTTPS for security.
 *     
 *     ## Support
 *     For technical support, please contact the development team or visit our documentation.
 *   
 *   contact:
 *     name: Sprout Protocol Team
 *     url: https://sprout-protocol.com
 *     email: dev@sprout-protocol.com
 *   
 *   license:
 *     name: MIT
 *     url: https://opensource.org/licenses/MIT
 * 
 * servers:
 *   - url: http://localhost:3001
 *     description: Development server
 *   - url: https://api.sprout-protocol.com
 *     description: Production server
 * 
 * paths:
 *   /health:
 *     get:
 *       summary: Health check endpoint
 *       description: Returns the health status of the API
 *       tags:
 *         - System
 *       responses:
 *         '200':
 *           description: API is healthy
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   status:
 *                     type: string
 *                     example: "ok"
 *                   timestamp:
 *                     type: string
 *                     format: date-time
 *                   uptime:
 *                     type: number
 *                     description: Server uptime in seconds
 *                   environment:
 *                     type: string
 *                     example: "development"
 * 
 *   /api/auth/generate-nonce:
 *     post:
 *       summary: Generate authentication nonce
 *       description: Generate a nonce for wallet signature authentication
 *       tags:
 *         - Authentication
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - walletAddress
 *               properties:
 *                 walletAddress:
 *                   type: string
 *                   pattern: '^0x[a-fA-F0-9]{40}$'
 *                   description: Ethereum wallet address
 *                   example: "0x742c4E4D4965621b37F3B4BDa0F8C18E1A2BFf66"
 *       responses:
 *         '200':
 *           description: Nonce generated successfully
 *           content:
 *             application/json:
 *               schema:
 *                 allOf:
 *                   - $ref: '#/components/schemas/ApiResponse'
 *                   - type: object
 *                     properties:
 *                       data:
 *                         type: object
 *                         properties:
 *                           nonce:
 *                             type: string
 *                             description: Generated nonce for signing
 *         '400':
 *           description: Invalid wallet address
 *         '500':
 *           description: Server error
 * 
 *   /api/auth/verify-signature:
 *     post:
 *       summary: Verify wallet signature and authenticate
 *       description: Verify signed message and return JWT token
 *       tags:
 *         - Authentication
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - walletAddress
 *                 - signature
 *                 - nonce
 *               properties:
 *                 walletAddress:
 *                   type: string
 *                   pattern: '^0x[a-fA-F0-9]{40}$'
 *                   description: Ethereum wallet address
 *                 signature:
 *                   type: string
 *                   pattern: '^0x[a-fA-F0-9]{130}$'
 *                   description: Signed message signature
 *                 nonce:
 *                   type: string
 *                   description: Previously generated nonce
 *       responses:
 *         '200':
 *           description: Authentication successful
 *           content:
 *             application/json:
 *               schema:
 *                 allOf:
 *                   - $ref: '#/components/schemas/ApiResponse'
 *                   - type: object
 *                     properties:
 *                       data:
 *                         type: object
 *                         properties:
 *                           token:
 *                             type: string
 *                             description: JWT authentication token
 *                           user:
 *                             $ref: '#/components/schemas/User'
 *         '401':
 *           description: Invalid signature
 *         '400':
 *           description: Invalid request data
 * 
 *   /api/user/profile:
 *     get:
 *       summary: Get user profile
 *       description: Retrieve authenticated user's profile information
 *       tags:
 *         - User
 *       security:
 *         - BearerAuth: []
 *       responses:
 *         '200':
 *           description: User profile retrieved successfully
 *           content:
 *             application/json:
 *               schema:
 *                 allOf:
 *                   - $ref: '#/components/schemas/ApiResponse'
 *                   - type: object
 *                     properties:
 *                       data:
 *                         $ref: '#/components/schemas/User'
 *         '401':
 *           description: Unauthorized
 * 
 *   /api/user/credit-score:
 *     get:
 *       summary: Get credit score
 *       description: Retrieve user's current credit score and history
 *       tags:
 *         - User
 *       security:
 *         - BearerAuth: []
 *       responses:
 *         '200':
 *           description: Credit score retrieved successfully
 *           content:
 *             application/json:
 *               schema:
 *                 allOf:
 *                   - $ref: '#/components/schemas/ApiResponse'
 *                   - type: object
 *                     properties:
 *                       data:
 *                         $ref: '#/components/schemas/CreditScore'
 *     
 *     post:
 *       summary: Refresh credit score
 *       description: Trigger credit score recalculation
 *       tags:
 *         - User
 *       security:
 *         - BearerAuth: []
 *       requestBody:
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 force:
 *                   type: boolean
 *                   default: false
 *                   description: Force recalculation even if recently updated
 *       responses:
 *         '200':
 *           description: Credit score refreshed successfully
 *         '429':
 *           description: Too many refresh requests
 * 
 *   /api/user/wallet-metrics:
 *     get:
 *       summary: Get wallet metrics
 *       description: Retrieve on-chain metrics for the authenticated user's wallet
 *       tags:
 *         - User
 *       security:
 *         - BearerAuth: []
 *       responses:
 *         '200':
 *           description: Wallet metrics retrieved successfully
 *           content:
 *             application/json:
 *               schema:
 *                 allOf:
 *                   - $ref: '#/components/schemas/ApiResponse'
 *                   - type: object
 *                     properties:
 *                       data:
 *                         $ref: '#/components/schemas/WalletMetrics'
 * 
 *   /api/loans/apply:
 *     post:
 *       summary: Apply for a loan
 *       description: Submit a new loan application
 *       tags:
 *         - Loans
 *       security:
 *         - BearerAuth: []
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoanApplication'
 *       responses:
 *         '201':
 *           description: Loan application submitted successfully
 *           content:
 *             application/json:
 *               schema:
 *                 allOf:
 *                   - $ref: '#/components/schemas/ApiResponse'
 *                   - type: object
 *                     properties:
 *                       data:
 *                         type: object
 *                         properties:
 *                           loan:
 *                             $ref: '#/components/schemas/Loan'
 *                           creditScore:
 *                             type: object
 *                             properties:
 *                               score:
 *                                 type: integer
 *                               factors:
 *                                 type: object
 *         '400':
 *           description: Invalid loan application data
 *         '401':
 *           description: Unauthorized
 * 
 *   /api/loans:
 *     get:
 *       summary: Get user loans
 *       description: Retrieve all loans for the authenticated user
 *       tags:
 *         - Loans
 *       security:
 *         - BearerAuth: []
 *       parameters:
 *         - in: query
 *           name: page
 *           schema:
 *             type: integer
 *             minimum: 1
 *             default: 1
 *           description: Page number for pagination
 *         - in: query
 *           name: limit
 *           schema:
 *             type: integer
 *             minimum: 1
 *             maximum: 100
 *             default: 10
 *           description: Number of loans per page
 *       responses:
 *         '200':
 *           description: Loans retrieved successfully
 *           content:
 *             application/json:
 *               schema:
 *                 allOf:
 *                   - $ref: '#/components/schemas/ApiResponse'
 *                   - type: object
 *                     properties:
 *                       data:
 *                         type: object
 *                         properties:
 *                           loans:
 *                             type: array
 *                             items:
 *                               $ref: '#/components/schemas/Loan'
 *                           pagination:
 *                             type: object
 *                             properties:
 *                               page:
 *                                 type: integer
 *                               limit:
 *                                 type: integer
 *                               total:
 *                                 type: integer
 *                               totalPages:
 *                                 type: integer
 * 
 *   /api/loans/{id}:
 *     get:
 *       summary: Get loan details
 *       description: Retrieve details for a specific loan
 *       tags:
 *         - Loans
 *       security:
 *         - BearerAuth: []
 *       parameters:
 *         - in: path
 *           name: id
 *           required: true
 *           schema:
 *             type: string
 *           description: Loan identifier
 *       responses:
 *         '200':
 *           description: Loan details retrieved successfully
 *           content:
 *             application/json:
 *               schema:
 *                 allOf:
 *                   - $ref: '#/components/schemas/ApiResponse'
 *                   - type: object
 *                     properties:
 *                       data:
 *                         $ref: '#/components/schemas/Loan'
 *         '404':
 *           description: Loan not found
 * 
 *   /api/loans/repay:
 *     post:
 *       summary: Process loan repayment
 *       description: Record a loan repayment transaction
 *       tags:
 *         - Loans
 *       security:
 *         - BearerAuth: []
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoanRepayment'
 *       responses:
 *         '200':
 *           description: Repayment processed successfully
 *           content:
 *             application/json:
 *               schema:
 *                 allOf:
 *                   - $ref: '#/components/schemas/ApiResponse'
 *                   - type: object
 *                     properties:
 *                       data:
 *                         type: object
 *                         properties:
 *                           loan:
 *                             $ref: '#/components/schemas/Loan'
 *                           repayment:
 *                             type: object
 *                             properties:
 *                               amount:
 *                                 type: string
 *                               remainingBalance:
 *                                 type: string
 *                               fullyPaid:
 *                                 type: boolean
 * 
 *   /api/webhooks/subscribe:
 *     post:
 *       summary: Subscribe to webhooks
 *       description: Subscribe to receive webhook notifications for specific events
 *       tags:
 *         - Webhooks
 *       security:
 *         - BearerAuth: []
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/WebhookSubscription'
 *       responses:
 *         '201':
 *           description: Webhook subscription created successfully
 *           content:
 *             application/json:
 *               schema:
 *                 allOf:
 *                   - $ref: '#/components/schemas/ApiResponse'
 *                   - type: object
 *                     properties:
 *                       data:
 *                         type: object
 *                         properties:
 *                           subscriptionId:
 *                             type: string
 *                           url:
 *                             type: string
 *                           events:
 *                             type: array
 *                             items:
 *                               type: string
 *                           active:
 *                             type: boolean
 * 
 *   /api/webhooks:
 *     get:
 *       summary: Get webhook subscriptions
 *       description: Retrieve all active webhook subscriptions
 *       tags:
 *         - Webhooks
 *       security:
 *         - BearerAuth: []
 *       responses:
 *         '200':
 *           description: Webhook subscriptions retrieved successfully
 *           content:
 *             application/json:
 *               schema:
 *                 allOf:
 *                   - $ref: '#/components/schemas/ApiResponse'
 *                   - type: object
 *                     properties:
 *                       data:
 *                         type: object
 *                         properties:
 *                           subscriptions:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 id:
 *                                   type: string
 *                                 url:
 *                                   type: string
 *                                 events:
 *                                   type: array
 *                                   items:
 *                                     type: string
 *                                 active:
 *                                   type: boolean
 *                                 retryAttempts:
 *                                   type: integer
 *                                 lastDelivery:
 *                                   type: string
 *                                   format: date-time
 *                                 createdAt:
 *                                   type: string
 *                                   format: date-time
 *                           total:
 *                             type: integer
 * 
 *   /api/webhooks/test:
 *     post:
 *       summary: Test webhook endpoint
 *       description: Test if a webhook URL is reachable and working
 *       tags:
 *         - Webhooks
 *       security:
 *         - BearerAuth: []
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - url
 *               properties:
 *                 url:
 *                   type: string
 *                   format: uri
 *                   description: Webhook URL to test
 *                 secret:
 *                   type: string
 *                   description: Optional secret for signature testing
 *       responses:
 *         '200':
 *           description: Webhook test completed
 *           content:
 *             application/json:
 *               schema:
 *                 allOf:
 *                   - $ref: '#/components/schemas/ApiResponse'
 *                   - type: object
 *                     properties:
 *                       data:
 *                         type: object
 *                         properties:
 *                           url:
 *                             type: string
 *                           working:
 *                             type: boolean
 *                           message:
 *                             type: string
 * 
 *   /api/webhooks/{id}:
 *     delete:
 *       summary: Unsubscribe from webhook
 *       description: Remove a webhook subscription
 *       tags:
 *         - Webhooks
 *       security:
 *         - BearerAuth: []
 *       parameters:
 *         - in: path
 *           name: id
 *           required: true
 *           schema:
 *             type: string
 *           description: Webhook subscription ID
 *       responses:
 *         '200':
 *           description: Webhook subscription removed successfully
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: '#/components/schemas/ApiResponse'
 *         '404':
 *           description: Webhook subscription not found
 * 
 *   /api/admin/metrics:
 *     get:
 *       summary: Get platform metrics
 *       description: Retrieve platform-wide metrics (admin only)
 *       tags:
 *         - Admin
 *       security:
 *         - AdminAuth: []
 *       parameters:
 *         - in: query
 *           name: startDate
 *           schema:
 *             type: string
 *             format: date
 *           description: Start date for metrics period
 *         - in: query
 *           name: endDate
 *           schema:
 *             type: string
 *             format: date
 *           description: End date for metrics period
 *         - in: query
 *           name: granularity
 *           schema:
 *             type: string
 *             enum: [day, week, month]
 *             default: day
 *           description: Data granularity
 *       responses:
 *         '200':
 *           description: Platform metrics retrieved successfully
 *           content:
 *             application/json:
 *               schema:
 *                 allOf:
 *                   - $ref: '#/components/schemas/ApiResponse'
 *                   - type: object
 *                     properties:
 *                       data:
 *                         type: object
 *                         properties:
 *                           totalUsers:
 *                             type: integer
 *                           totalLoans:
 *                             type: integer
 *                           totalVolume:
 *                             type: string
 *                           activeLoans:
 *                             type: integer
 *                           defaultRate:
 *                             type: number
 *                           avgCreditScore:
 *                             type: number
 *                           chartData:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 date:
 *                                   type: string
 *                                 loans:
 *                                   type: integer
 *                                 volume:
 *                                   type: string
 *         '401':
 *           description: Unauthorized - Invalid admin key
 *         '403':
 *           description: Forbidden - Admin access required
 * 
 * tags:
 *   - name: System
 *     description: System health and status endpoints
 *   - name: Authentication
 *     description: Wallet-based authentication endpoints
 *   - name: User
 *     description: User profile and credit management
 *   - name: Loans
 *     description: Loan application, management, and repayment
 *   - name: Webhooks
 *     description: Real-time event notifications
 *   - name: Admin
 *     description: Administrative endpoints (restricted access)
 */

// This file serves as the OpenAPI/Swagger documentation for the Sprout Protocol API
// The documentation is embedded using JSDoc comments with Swagger annotations
// To generate the actual OpenAPI spec, use swagger-jsdoc and swagger-ui-express

export const openApiSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Sprout Protocol API',
    version: '1.0.0',
    description: 'RESTful API for Sprout Protocol - Decentralized micro-lending platform'
  }
};