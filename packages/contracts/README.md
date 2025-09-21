# Sprout Protocol Smart Contracts

A decentralized micro-lending platform built on Polygon EVM, enabling peer-to-peer lending with collateral management and reputation-based credit scoring.

## Overview

Sprout Protocol consists of three main smart contracts that work together to provide a secure, transparent, and efficient lending platform:

1. **SproutMain.sol** - Main lending contract managing loan lifecycle
2. **SproutPool.sol** - Liquidity pool for lenders to deposit and earn interest
3. **SproutReputation.sol** - On-chain reputation and credit scoring system

## Features

### Core Functionality
- **Collateral Management**: 20% collateral requirement for all loans
- **Dynamic Interest Rates**: Based on borrower credit scores
- **Commission System**: Variable rates based on creditworthiness
- **Liquidation Mechanism**: Automatic liquidation of defaulted loans
- **Timelock Withdrawals**: Security mechanism for liquidity providers

### Security Features
- **Reentrancy Guards**: Protection against reentrancy attacks
- **Access Control**: Role-based permissions for admin functions
- **Pause Functionality**: Emergency stop mechanism
- **OpenZeppelin Integration**: Battle-tested security libraries

## Contract Architecture

### SproutMain.sol
The main lending contract that manages the entire loan lifecycle:

```solidity
// Key functions
function depositCollateral(uint256 amount) external;
function requestLoan(uint256 amount, uint256 term) external returns (uint256);
function approveLoan(uint256 loanId) external;
function repayLoan(uint256 loanId, uint256 amount) external;
function liquidateLoan(uint256 loanId) external;
```

**Loan States:**
- `Pending` - Loan requested, awaiting approval
- `Active` - Loan approved and funded
- `Repaid` - Loan fully repaid
- `Defaulted` - Loan past due date
- `Liquidated` - Collateral seized due to default

### SproutPool.sol
Liquidity pool contract for lenders:

```solidity
// Key functions
function depositLiquidity(uint256 amount) external;
function requestWithdrawal(uint256 amount) external;
function withdrawLiquidity() external;
function fundLoan(uint256 loanId, uint256 amount) external;
```

**Features:**
- Interest distribution to lenders
- Timelock withdrawal system (1 day default)
- Automatic fund allocation to loans
- Proportional interest sharing

### SproutReputation.sol
Reputation and credit scoring system:

```solidity
// Key functions
function updateCreditScore(address user, uint256 score, bytes32 dataHash) external;
function updateReputation(address user, bool loanRepaid, uint256 loanAmount, uint256 repaymentTime) external;
function storeDataHash(address user, bytes32 dataHash) external;
```

**Features:**
- On-chain credit score storage
- Reputation tracking based on loan performance
- Integration with Celestia for off-chain data
- Time-based credit score decay

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- Yarn 3.2.3+ package manager
- Hardhat development environment

### Installation
```bash
# Install dependencies
yarn install

# Compile contracts
yarn compile

# Run tests
yarn test

# Run tests with coverage
yarn coverage

# Deploy to local network
yarn deploy:local

# Deploy to Polygon
yarn deploy:polygon
```

## Testing

The test suite covers:
- **Unit Tests**: Individual contract functionality
- **Integration Tests**: Cross-contract interactions
- **Edge Cases**: Boundary conditions and error scenarios
- **Security Tests**: Access control and reentrancy protection

### Running Tests
```bash
# Run all tests
yarn test

# Run specific test file
yarn test test/SproutMain.test.ts

# Run tests with gas reporting
yarn gas-report

# Run coverage analysis
yarn coverage
```

## Deployment

### Local Development
```bash
# Start local Hardhat network
npx hardhat node

# Deploy to local network (in another terminal)
yarn deploy:local
```

### Polygon Mainnet
```bash
# Set environment variables
export POLYGON_RPC_URL="your_polygon_rpc_url"
export PRIVATE_KEY="your_private_key"
export POLYGONSCAN_API_KEY="your_polygonscan_api_key"

# Deploy to Polygon
yarn deploy:polygon

# Verify contracts
yarn verify
```

## Configuration

### Environment Variables
Create a `.env` file in the contracts directory:

```env
# Network Configuration
POLYGON_RPC_URL=https://polygon-rpc.com
MUMBAI_RPC_URL=https://rpc-mumbai.maticvigil.com

# Wallet Configuration
PRIVATE_KEY=your_private_key_here

# API Keys
POLYGONSCAN_API_KEY=your_polygonscan_api_key

# Gas Reporting
REPORT_GAS=true
COINMARKETCAP_API_KEY=your_coinmarketcap_api_key
```

### Contract Parameters
Key parameters that can be configured:

- **Collateral Ratio**: 20% (hardcoded)
- **Min/Max Loan Amounts**: 100 USDT - 10,000 USDT
- **Interest Rates**: 3% - 15% based on credit score
- **Commission Rates**: 1% - 5% based on credit score
- **Withdrawal Timelock**: 1 day (configurable)

## Security Considerations

### Audit Checklist
- [ ] Reentrancy protection implemented
- [ ] Access control properly configured
- [ ] Integer overflow/underflow protection
- [ ] External call safety
- [ ] State variable validation
- [ ] Event emission for all state changes

### Best Practices
1. **Never use `tx.origin`** for authorization
2. **Use `require()` statements** for input validation
3. **Implement circuit breakers** for emergency stops
4. **Use SafeMath** for arithmetic operations (Solidity 0.8+ has built-in overflow protection)
5. **Follow checks-effects-interactions pattern**

## Gas Optimization

### Optimizations Implemented
- **Packed Structs**: Efficient storage layout
- **Batch Operations**: Reduce transaction costs
- **Event Optimization**: Minimal data in events
- **Function Visibility**: Appropriate access levels

### Gas Usage Estimates
- `depositCollateral`: ~45,000 gas
- `requestLoan`: ~65,000 gas
- `approveLoan`: ~85,000 gas
- `repayLoan`: ~55,000 gas
- `liquidateLoan`: ~50,000 gas

## Integration Guide

### Frontend Integration
```typescript
// Example: Request a loan
const sproutMain = new ethers.Contract(contractAddress, abi, signer);

// Deposit collateral
await sproutMain.depositCollateral(ethers.parseUnits("200", 6));

// Request loan
const tx = await sproutMain.requestLoan(
  ethers.parseUnits("1000", 6), // 1000 USDT
  30 // 30 days
);
```

### Backend Integration
```typescript
// Example: Monitor loan events
const filter = sproutMain.filters.LoanRequested();
sproutMain.on(filter, (loanId, borrower, amount, collateralAmount, term) => {
  console.log(`New loan request: ${loanId}`);
  // Process loan approval logic
});
```

## API Reference

### Events
All contracts emit comprehensive events for monitoring:

```solidity
// SproutMain Events
event LoanRequested(uint256 indexed loanId, address indexed borrower, uint256 amount, uint256 collateralAmount, uint256 term);
event LoanApproved(uint256 indexed loanId, address indexed borrower, uint256 amount, uint256 interestRate);
event LoanRepaid(uint256 indexed loanId, address indexed borrower, uint256 amount, uint256 interestPaid);
event LoanLiquidated(uint256 indexed loanId, address indexed borrower, uint256 collateralSeized);

// SproutPool Events
event LiquidityDeposited(address indexed lender, uint256 amount, uint256 timestamp);
event LiquidityWithdrawn(address indexed lender, uint256 amount, uint256 timestamp);
event InterestDistributed(address indexed lender, uint256 amount, uint256 timestamp);

// SproutReputation Events
event CreditScoreUpdated(address indexed user, uint256 score, bytes32 dataHash, uint256 timestamp);
event ReputationUpdated(address indexed user, uint256 totalLoans, uint256 repaidLoans, uint256 defaultedLoans);
```

## Troubleshooting

### Common Issues

1. **"Insufficient collateral" error**
   - Ensure borrower has deposited 20% of loan amount as collateral

2. **"Insufficient pool liquidity" error**
   - Lenders need to deposit more USDT to the pool

3. **"Withdrawal timelock not expired" error**
   - Wait for the timelock period (1 day) before withdrawing

4. **"Invalid credit score" error**
   - Credit score must be between 300-850

### Debug Commands
```bash
# Check contract state
npx hardhat console
> const contract = await ethers.getContractAt("SproutMain", "0x...");
> await contract.getLoan(1);

# Verify contract deployment
npx hardhat verify --network polygon 0xContractAddress "constructor" "args"
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Write tests for new functionality
4. Ensure all tests pass
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For questions and support:
- Create an issue on GitHub
- Join our Discord community
- Contact: support@sproutprotocol.io

---

**⚠️ Disclaimer**: This software is provided as-is for educational and development purposes. Always conduct thorough testing and security audits before deploying to mainnet.
