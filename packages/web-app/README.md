# Sprout Protocol Web App

A Next.js 14 application for Sprout Protocol's decentralized micro-lending platform, built with TypeScript and Tailwind CSS.

## Features

- **Wallet Integration**: Connect Ethereum wallets via MetaMask/WalletConnect
- **Credit Scoring**: Visual representation of user's on-chain credit score
- **Loan Management**: Request, track, and manage micro-loans
- **Lending Pool**: Participate in the lending pool to earn interest
- **Real-time Updates**: Live loan status and transaction updates
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Type Safety**: Full TypeScript support throughout the application

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI + shadcn/ui
- **State Management**: React Context + SWR
- **Wallet Integration**: ethers.js + Web3Modal
- **Testing**: Jest + React Testing Library + Playwright
- **Deployment**: Vercel-ready

## Getting Started

### Prerequisites

- Node.js 18+ 
- Yarn 3.2.3+
- MetaMask browser extension

### Installation

1. Install dependencies:
```bash
yarn install
```

2. Set up environment variables:
```bash
cp .env.example .env.local
```

3. Start the development server:
```bash
yarn dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
packages/web-app/
├── app/                    # Next.js App Router pages
│   ├── app/               # Main application (protected)
│   ├── about/             # About page
│   ├── for-partners/      # Partners page
│   ├── api-docs/          # API documentation
│   └── contact/           # Contact page
├── components/            # Reusable UI components
│   ├── ui/               # Base UI components
│   ├── WalletConnect.tsx # Wallet connection component
│   ├── LoanCalculator.tsx # Loan calculation component
│   ├── CreditScoreDisplay.tsx # Credit score visualization
│   ├── LoanStatusCard.tsx # Loan status display
│   └── TransactionHistory.tsx # Transaction history table
├── contexts/             # React Context providers
│   ├── WalletContext.tsx # Wallet state management
│   └── UserContext.tsx   # User data management
├── __tests__/            # Unit tests
├── tests/e2e/            # End-to-end tests
└── lib/                  # Utility functions
```

## Key Components

### WalletConnect
Handles wallet connection and disconnection with MetaMask integration.

### LoanCalculator
Interactive calculator for loan amounts, duration, and terms with real-time calculations.

### CreditScoreDisplay
Visual representation of user's credit score with breakdown of contributing factors.

### LoanStatusCard
Displays current loan status, repayment progress, and loan details.

### TransactionHistory
Comprehensive table of user's loan transactions with filtering and sorting.

## State Management

The application uses React Context for global state management:

- **WalletContext**: Manages wallet connection state, account info, and provider
- **UserContext**: Handles user data, credit score, and loan information

Data fetching is handled by SWR for caching and real-time updates.

## Testing

### Unit Tests
```bash
yarn test
```

### E2E Tests
```bash
yarn test:e2e
```

### Test Coverage
```bash
yarn test -- --coverage
```

## API Integration

The app integrates with the Sprout Protocol backend API:

- **Credit Score**: `/api/users/{address}/credit-score`
- **Loan Management**: `/api/loans/*`
- **Pool Statistics**: `/api/pool/stats`
- **Transaction History**: `/api/transactions/*`

## Wallet Integration

Supports multiple wallet providers:

- MetaMask (primary)
- WalletConnect
- Coinbase Wallet
- Rainbow Wallet

## Responsive Design

The application is built with a mobile-first approach:

- **Mobile**: 375px - 767px
- **Tablet**: 768px - 1023px
- **Desktop**: 1024px+

## Deployment

### Vercel (Recommended)
1. Connect your repository to Vercel
2. Set environment variables
3. Deploy automatically on push

### Manual Deployment
```bash
yarn build
yarn start
```

## Environment Variables

```env
NEXT_PUBLIC_API_URL=https://api.sproutprotocol.com
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
NEXT_PUBLIC_CHAIN_ID=1
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

ISC License - see LICENSE file for details.

## Support

For support and questions:

- **Email**: support@sproutprotocol.com
- **Discord**: [Join our community](https://discord.gg/sproutprotocol)
- **Documentation**: [API Docs](/api-docs)
