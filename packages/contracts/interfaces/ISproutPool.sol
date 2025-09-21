// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title ISproutPool
 * @dev Interface for the Sprout Protocol liquidity pool contract
 */
interface ISproutPool {
    // Structs
    struct LenderInfo {
        uint256 totalDeposited;
        uint256 totalWithdrawn;
        uint256 lastDepositTime;
        uint256 pendingWithdrawal;
        uint256 withdrawalTimestamp;
        bool hasActiveWithdrawal;
    }

    // Events
    event LiquidityDeposited(
        address indexed lender,
        uint256 amount,
        uint256 timestamp
    );
    
    event LiquidityWithdrawn(
        address indexed lender,
        uint256 amount,
        uint256 timestamp
    );
    
    event WithdrawalRequested(
        address indexed lender,
        uint256 amount,
        uint256 unlockTime
    );
    
    event InterestDistributed(
        address indexed lender,
        uint256 amount,
        uint256 timestamp
    );
    
    event LoanFunded(
        uint256 indexed loanId,
        uint256 amount,
        address indexed lender
    );

    // Functions
    function depositLiquidity(uint256 amount) external;
    function requestWithdrawal(uint256 amount) external;
    function withdrawLiquidity() external;
    function fundLoan(uint256 loanId, uint256 amount) external;
    function distributeInterest(uint256 totalInterest) external;
    
    function getLenderInfo(address lender) external view returns (LenderInfo memory);
    function getTotalLiquidity() external view returns (uint256);
    function getAvailableLiquidity() external view returns (uint256);
    function getLenderBalance(address lender) external view returns (uint256);
    function getPendingWithdrawal(address lender) external view returns (uint256, uint256);
    
    function setUSDTToken(address token) external;
    function setMainContract(address main) external;
    function setWithdrawalTimelock(uint256 timelock) external;
    function setInterestRate(uint256 rate) external;
}
