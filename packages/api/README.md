# Sprout Protocol API

A robust Express.js API server with TypeScript for the Sprout Protocol decentralized micro-lending platform.

## 🚀 Features

- **Wallet Authentication**: EIP-712 signature-based authentication
- **Credit Scoring**: On-chain behavior analysis for creditworthiness
- **Loan Management**: Complete loan lifecycle management
- **Blockchain Integration**: Polygon network integration via ethers.js
- **Data Availability**: Celestia integration for transparency
- **Database**: PostgreSQL with Prisma ORM
- **Security**: Rate limiting, input validation, and comprehensive middleware
- **Testing**: Unit and integration tests with Jest

## 🛠 Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL + Supabase
- **ORM**: Prisma
- **Blockchain**: ethers.js (Polygon)
- **Data Availability**: Celestia
- **Validation**: Zod
- **Testing**: Jest + Supertest
- **Authentication**: JWT with EIP-712 signatures

## 📋 Prerequisites

- Node.js 18+ and Yarn 3.2.3+
- PostgreSQL database (or Supabase)
- Polygon RPC endpoint
- Celestia node access (optional)

## 🔧 Installation

1. **Install dependencies:**
   ```bash
   yarn install
   ```

2. **Environment setup:**
   ```bash
   cp .env.example .env
   ```
   
   Configure your `.env` file with:
   - Database connection string
   - Supabase credentials
   - JWT secret
   - Polygon RPC URL
   - Celestia configuration
   - Admin API key

3. **Database setup:**
   ```bash
   yarn prisma:generate
   yarn prisma:migrate
   ```

## 🚀 Running the Server

**Development:**
```bash
yarn dev
```

**Production:**
```bash
yarn build
yarn start
```

**Testing:**
```bash
yarn test
yarn test:coverage
```

## 📚 API Documentation

### Authentication Endpoints

#### `POST /api/auth/nonce`
Generate nonce for wallet authentication.

**Request:**
```json
{
  "walletAddress": "0x742d35Cc6639C0532fEb658431CA5b4B4d1B6eb6"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "nonce": "0x...",
    "message": "EIP-712 structured message for signing"
  }
}
```

#### `POST /api/auth/verify`
Verify wallet signature and issue JWT token.

**Request:**
```json
{
  "walletAddress": "0x742d35Cc6639C0532fEb658431CA5b4B4d1B6eb6",
  "signature": "0x...",
  "nonce": "0x..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "user_id",
      "walletAddress": "0x742d35Cc6639C0532fEb658431CA5b4B4d1B6eb6"
    }
  }
}
```

### User Endpoints

#### `GET /api/user/profile`
Get user profile with credit score.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "user_id",
    "walletAddress": "0x742d35Cc6639C0532fEb658431CA5b4B4d1B6eb6",
    "creditScore": {
      "score": 750,
      "factors": {
        "transactionHistory": 80,
        "liquidityProvision": 90,
        "defiActivity": 70,
        "lendingHistory": 85,
        "collateralRatio": 75,
        "networkActivity": 80
      }
    },
    "totalLoans": 5,
    "activeLoans": 1,
    "repaidLoans": 4,
    "defaultedLoans": 0,
    "joinedAt": "2023-01-01T00:00:00.000Z"
  }
}
```

### Loan Endpoints

#### `POST /api/loans/apply`
Submit a loan application.

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "amount": "1000.0",
  "collateralAmount": "1200.0",
  "collateralToken": "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174",
  "duration": 30
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "loan": {
      "id": "loan_id",
      "amount": "1000.0",
      "collateralAmount": "1200.0",
      "interestRate": "0.08",
      "duration": 30,
      "status": "PENDING",
      "createdAt": "2023-01-01T00:00:00.000Z"
    },
    "estimatedApprovalTime": "2-24 hours"
  }
}
```

#### `GET /api/loans/:id`
Get loan details.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "loan": {
      "id": "loan_id",
      "amount": "1000.0",
      "status": "ACTIVE",
      "statistics": {
        "totalOwed": "1066.67",
        "totalRepaid": "500.0",
        "remainingBalance": "566.67",
        "collateralRatio": 1.2
      },
      "repayments": []
    }
  }
}
```

#### `POST /api/loans/repay`
Process loan repayment.

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "loanId": "loan_id",
  "amount": "566.67",
  "txHash": "0x..."
}
```

### Admin Endpoints

#### `GET /api/admin/metrics`
Get platform metrics (admin only).

**Headers:** `x-admin-key: <admin_api_key>`

**Response:**
```json
{
  "success": true,
  "data": {
    "metrics": {
      "totalUsers": 1250,
      "totalLoans": 3420,
      "totalLoanAmount": "5420000.0",
      "activeLoans": 890,
      "averageCreditScore": 720,
      "defaultRate": 2.3
    }
  }
}
```

## 🔒 Security Features

- **Rate Limiting**: Prevents API abuse
- **Input Validation**: Zod schemas for all endpoints
- **JWT Authentication**: Secure token-based auth
- **EIP-712 Signatures**: Wallet-based authentication
- **SQL Injection Protection**: Prisma ORM
- **CORS Configuration**: Restricted origins
- **Helmet.js**: Security headers

## 🧪 Testing

The API includes comprehensive test coverage:

- **Unit Tests**: Individual service testing
- **Integration Tests**: End-to-end API testing
- **Authentication Tests**: Wallet signature verification
- **Credit Scoring Tests**: Algorithm validation
- **Database Tests**: Data persistence validation

Run tests:
```bash
yarn test
yarn test:coverage
yarn test:watch
```

## 📊 Credit Scoring Algorithm

The credit scoring system evaluates:

1. **Transaction History** (15%): Volume and frequency
2. **Liquidity Provision** (20%): DeFi participation
3. **DeFi Activity** (15%): Protocol interactions
4. **Lending History** (25%): Previous loan performance
5. **Collateral Ratio** (15%): Risk management
6. **Network Activity** (10%): Ecosystem participation

Score ranges:
- **801-1000**: Excellent (Low risk)
- **601-800**: Good (Medium risk)
- **401-600**: Fair (High risk)
- **0-400**: Poor (Very high risk)

## 🌐 Deployment

### Environment Variables

Create a `.env` file based on `.env.example`:

```env
NODE_ENV=production
PORT=3001
DATABASE_URL="postgresql://..."
JWT_SECRET="your-secret-key"
POLYGON_RPC_URL="https://polygon-rpc.com"
ADMIN_API_KEY="your-admin-key"
```

### Production Deployment

1. Build the application:
   ```bash
   yarn build
   ```

2. Run database migrations:
   ```bash
   yarn prisma:deploy
   ```

3. Start the server:
   ```bash
   yarn start
   ```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.

## 🔗 Related

- [Sprout Protocol Frontend](../web-app)
- [Smart Contracts](../contracts)
- [Common Types](../common)

## 📞 Support

For issues and questions:
- Create an issue on GitHub
- Check the documentation
- Review the test files for usage examples