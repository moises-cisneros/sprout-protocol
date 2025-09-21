// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "../interfaces/ISproutPool.sol";
import "../interfaces/ISproutMain.sol";

/**
 * @title SproutPool
 * @dev Liquidity pool contract for Sprout Protocol
 * Manages lender deposits, withdrawals, and interest distribution
 */
contract SproutPool is ISproutPool, ReentrancyGuard, Pausable, AccessControl {
    using SafeERC20 for IERC20;

    // Constants
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    
    uint256 public constant BASIS_POINTS = 10000;
    uint256 public constant MAX_WITHDRAWAL_TIMELOCK = 7 days;
    uint256 public constant MIN_DEPOSIT = 100 * 10**6; // 100 USDT minimum

    // State variables
    IERC20 public usdtToken;
    ISproutMain public mainContract;
    
    uint256 public totalLiquidity;
    uint256 public totalLent;
    uint256 public totalInterestEarned;
    uint256 public withdrawalTimelock = 1 days;
    uint256 public interestRate = 500; // 5% annual interest rate
    address public admin;
    
    // Mappings
    mapping(address => LenderInfo) public lenderInfo;
    mapping(address => uint256) public lenderShares;
    mapping(uint256 => address[]) public loanLenders; // loanId => lenders who funded it
    mapping(uint256 => mapping(address => uint256)) public loanLenderAmounts; // loanId => lender => amount
    
    // Modifiers
    modifier onlyMainContract() {
        require(msg.sender == address(mainContract), "Only main contract");
        _;
    }

    constructor(
        address _usdtToken,
        address _mainContract
    ) {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
        _grantRole(OPERATOR_ROLE, msg.sender);
        
        admin = msg.sender;
        usdtToken = IERC20(_usdtToken);
        mainContract = ISproutMain(_mainContract);
    }

    /**
     * @dev Deposit USDT as liquidity provider
     * @param amount Amount of USDT to deposit
     */
    function depositLiquidity(uint256 amount) external override nonReentrant whenNotPaused {
        require(amount >= MIN_DEPOSIT, "Amount below minimum");
        require(usdtToken.balanceOf(msg.sender) >= amount, "Insufficient USDT balance");
        
        usdtToken.safeTransferFrom(msg.sender, address(this), amount);
        
        // Update lender info
        lenderInfo[msg.sender].totalDeposited += amount;
        lenderInfo[msg.sender].lastDepositTime = block.timestamp;
        
        // Calculate shares (1:1 for now, can be enhanced with interest accrual)
        lenderShares[msg.sender] += amount;
        totalLiquidity += amount;
        
        emit LiquidityDeposited(msg.sender, amount, block.timestamp);
    }

    /**
     * @dev Request withdrawal of liquidity
     * @param amount Amount to withdraw
     */
    function requestWithdrawal(uint256 amount) external override nonReentrant {
        require(amount > 0, "Amount must be greater than 0");
        require(lenderShares[msg.sender] >= amount, "Insufficient shares");
        require(!lenderInfo[msg.sender].hasActiveWithdrawal, "Withdrawal already pending");
        
        // Check if funds are available (not lent out)
        uint256 availableShares = _getAvailableShares(msg.sender);
        require(availableShares >= amount, "Insufficient available shares");
        
        lenderInfo[msg.sender].pendingWithdrawal = amount;
        lenderInfo[msg.sender].withdrawalTimestamp = block.timestamp + withdrawalTimelock;
        lenderInfo[msg.sender].hasActiveWithdrawal = true;
        
        emit WithdrawalRequested(msg.sender, amount, lenderInfo[msg.sender].withdrawalTimestamp);
    }

    /**
     * @dev Complete withdrawal after timelock
     */
    function withdrawLiquidity() external override nonReentrant {
        require(lenderInfo[msg.sender].hasActiveWithdrawal, "No pending withdrawal");
        require(block.timestamp >= lenderInfo[msg.sender].withdrawalTimestamp, "Withdrawal timelock not expired");
        
        uint256 amount = lenderInfo[msg.sender].pendingWithdrawal;
        require(amount > 0, "No amount to withdraw");
        require(usdtToken.balanceOf(address(this)) >= amount, "Insufficient contract balance");
        
        // Update lender info
        lenderInfo[msg.sender].totalWithdrawn += amount;
        lenderInfo[msg.sender].pendingWithdrawal = 0;
        lenderInfo[msg.sender].hasActiveWithdrawal = false;
        
        // Update shares and total liquidity
        lenderShares[msg.sender] -= amount;
        totalLiquidity -= amount;
        
        usdtToken.safeTransfer(msg.sender, amount);
        
        emit LiquidityWithdrawn(msg.sender, amount, block.timestamp);
    }

    /**
     * @dev Fund a loan (only callable by main contract)
     * @param loanId ID of the loan to fund
     * @param amount Amount to fund
     */
    function fundLoan(uint256 loanId, uint256 amount) external override onlyMainContract {
        require(amount <= getAvailableLiquidity(), "Insufficient available liquidity");
        require(amount > 0, "Amount must be greater than 0");
        
        totalLent += amount;
        
        // Transfer USDT to the main contract
        usdtToken.safeTransfer(msg.sender, amount);
        
        // For simplicity, we'll assume the contract itself is the lender
        // In a more sophisticated implementation, you'd track which specific lenders funded which loans
        loanLenders[loanId].push(address(this));
        loanLenderAmounts[loanId][address(this)] = amount;
    }

    /**
     * @dev Distribute interest to lenders
     * @param totalInterest Total interest to distribute
     */
    function distributeInterest(uint256 totalInterest) external override onlyMainContract {
        require(totalInterest > 0, "No interest to distribute");
        require(totalLiquidity > 0, "No liquidity to distribute to");
        
        totalInterestEarned += totalInterest;
        
        // Simple proportional distribution based on shares
        // In a more sophisticated implementation, you'd track individual loan performance
        uint256 totalShares = _getTotalActiveShares();
        if (totalShares > 0) {
            // Distribute interest proportionally to all active lenders
            // This is a simplified approach - in practice, you'd want more sophisticated tracking
            usdtToken.safeTransferFrom(msg.sender, address(this), totalInterest);
            
            // Note: In a real implementation, you'd iterate through all lenders and distribute
            // For now, we'll just emit the event
            emit InterestDistributed(address(0), totalInterest, block.timestamp);
        }
    }

    // View functions
    function getLenderInfo(address lender) external view override returns (LenderInfo memory) {
        return lenderInfo[lender];
    }

    function getTotalLiquidity() external view override returns (uint256) {
        return totalLiquidity;
    }

    function getAvailableLiquidity() public view override returns (uint256) {
        return totalLiquidity - totalLent;
    }

    function getLenderBalance(address lender) external view override returns (uint256) {
        return lenderShares[lender];
    }

    function getPendingWithdrawal(address lender) external view override returns (uint256, uint256) {
        return (lenderInfo[lender].pendingWithdrawal, lenderInfo[lender].withdrawalTimestamp);
    }

    // Internal functions
    function _getAvailableShares(address lender) internal view returns (uint256) {
        uint256 totalShares = lenderShares[lender];
        uint256 lockedShares = 0;
        
        // Calculate locked shares based on active loans
        // This is a simplified calculation - in practice, you'd track individual loan allocations
        if (totalLent > 0 && totalLiquidity > 0) {
            lockedShares = (totalShares * totalLent) / totalLiquidity;
        }
        
        return totalShares - lockedShares;
    }

    function _getTotalActiveShares() internal view returns (uint256) {
        return totalLiquidity;
    }

    // Admin functions
    function setUSDTToken(address token) external override onlyRole(ADMIN_ROLE) {
        usdtToken = IERC20(token);
    }

    function setMainContract(address main) external override onlyRole(ADMIN_ROLE) {
        mainContract = ISproutMain(main);
    }

    function setWithdrawalTimelock(uint256 timelock) external override onlyRole(ADMIN_ROLE) {
        require(timelock <= MAX_WITHDRAWAL_TIMELOCK, "Timelock too long");
        withdrawalTimelock = timelock;
    }

    function setInterestRate(uint256 rate) external override onlyRole(ADMIN_ROLE) {
        require(rate <= 2000, "Interest rate too high"); // Max 20%
        interestRate = rate;
    }

    function pause() external onlyRole(ADMIN_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(ADMIN_ROLE) {
        _unpause();
    }

    function emergencyWithdraw() external onlyRole(ADMIN_ROLE) {
        uint256 balance = usdtToken.balanceOf(address(this));
        usdtToken.safeTransfer(admin, balance);
    }

    // Function to handle loan repayments
    function receiveLoanRepayment(uint256 loanId, uint256 principal, uint256 interest) 
        external 
        onlyMainContract 
    {
        totalLent -= principal;
        
        // Distribute interest to lenders who funded this loan
        address[] memory lenders = loanLenders[loanId];
        for (uint256 i = 0; i < lenders.length; i++) {
            address lender = lenders[i];
            uint256 lenderAmount = loanLenderAmounts[loanId][lender];
            uint256 lenderInterest = (interest * lenderAmount) / principal;
            
            // Update lender's earned interest
            lenderInfo[lender].totalWithdrawn += lenderInterest;
            
            emit InterestDistributed(lender, lenderInterest, block.timestamp);
        }
    }
}
