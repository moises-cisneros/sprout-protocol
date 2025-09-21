// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title ISproutMain
 * @dev Interface for the main Sprout Protocol lending contract
 */
interface ISproutMain {
    // Enums
    enum LoanStatus {
        Pending,
        Active,
        Repaid,
        Defaulted,
        Liquidated
    }

    // Structs
    struct Loan {
        uint256 id;
        address borrower;
        uint256 amount;
        uint256 collateralAmount;
        uint256 term; // in days
        uint256 interestRate; // basis points (100 = 1%)
        uint256 commissionRate; // basis points
        uint256 createdAt;
        uint256 dueDate;
        LoanStatus status;
        uint256 creditScore;
        bool collateralLocked;
    }

    // Events
    event LoanRequested(
        uint256 indexed loanId,
        address indexed borrower,
        uint256 amount,
        uint256 collateralAmount,
        uint256 term
    );
    
    event LoanApproved(
        uint256 indexed loanId,
        address indexed borrower,
        uint256 amount,
        uint256 interestRate
    );
    
    event LoanRepaid(
        uint256 indexed loanId,
        address indexed borrower,
        uint256 amount,
        uint256 interestPaid
    );
    
    event LoanLiquidated(
        uint256 indexed loanId,
        address indexed borrower,
        uint256 collateralSeized
    );
    
    event CollateralDeposited(
        address indexed borrower,
        uint256 amount
    );
    
    event CollateralWithdrawn(
        address indexed borrower,
        uint256 amount
    );

    // Functions
    function depositCollateral(uint256 amount) external;
    function requestLoan(uint256 amount, uint256 term) external returns (uint256);
    function approveLoan(uint256 loanId) external;
    function repayLoan(uint256 loanId, uint256 amount) external;
    function liquidateLoan(uint256 loanId) external;
    function withdrawCollateral(uint256 amount) external;
    
    function getLoan(uint256 loanId) external view returns (Loan memory);
    function getBorrowerLoans(address borrower) external view returns (uint256[] memory);
    function getTotalCollateral(address borrower) external view returns (uint256);
    function getAvailableCollateral(address borrower) external view returns (uint256);
    
    function setUSDTToken(address token) external;
    function setPoolContract(address pool) external;
    function setReputationContract(address reputation) external;
    function setCommissionRates(uint256[] memory creditRanges, uint256[] memory rates) external;
}
