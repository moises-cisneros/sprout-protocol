// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "../interfaces/ISproutMain.sol";
import "../interfaces/ISproutPool.sol";
import "../interfaces/ISproutReputation.sol";

/**
 * @title SproutMain
 * @dev Main lending contract for Sprout Protocol
 * Manages loan lifecycle, collateral, and commission system
 */
contract SproutMain is ISproutMain, ReentrancyGuard, Pausable, AccessControl {
    using SafeERC20 for IERC20;

    // Constants
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    
    uint256 public constant COLLATERAL_RATIO = 20; // 20% collateral requirement
    uint256 public constant BASIS_POINTS = 10000;
    uint256 public constant MAX_LOAN_AMOUNT = 400 * 10**6; // 400 USDT max (tier GOLD)
    uint256 public constant MIN_LOAN_AMOUNT = 100 * 10**6; // 100 USDT min
    
    // State variables
    IERC20 public usdtToken;
    ISproutPool public poolContract;
    ISproutReputation public reputationContract;
    
    uint256 public nextLoanId = 1;
    uint256 public totalActiveLoans;
    uint256 public totalLiquidityUsed;
    address public admin;
    
    // Mappings
    mapping(uint256 => Loan) public loans;
    mapping(address => uint256) public borrowerCollateral;
    mapping(address => uint256[]) public borrowerLoans;
    mapping(uint256 => uint256) public creditScoreRanges; // credit score -> commission rate
    mapping(address => bool) public approvedBorrowers;
    
    // Commission rate configuration
    uint256[] public creditRanges;
    uint256[] public commissionRates;
    
    // Modifiers
    modifier onlyBorrower(uint256 loanId) {
        require(loans[loanId].borrower == msg.sender, "Not the borrower");
        _;
    }
    
    modifier validLoanId(uint256 loanId) {
        require(loanId > 0 && loanId < nextLoanId, "Invalid loan ID");
        _;
    }
    
    modifier loanStatus(uint256 loanId, LoanStatus status) {
        require(loans[loanId].status == status, "Invalid loan status");
        _;
    }

    constructor(
        address _usdtToken,
        address _poolContract,
        address _reputationContract
    ) {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
        _grantRole(OPERATOR_ROLE, msg.sender);
        
        admin = msg.sender;
        usdtToken = IERC20(_usdtToken);
        poolContract = ISproutPool(_poolContract);
        reputationContract = ISproutReputation(_reputationContract);
        
        // Initialize commission rates
        _initializeCommissionRates();
    }

    /**
     * @dev Deposit USDT as collateral
     * @param amount Amount of USDT to deposit as collateral
     */
    function depositCollateral(uint256 amount) external override nonReentrant whenNotPaused {
        require(amount > 0, "Amount must be greater than 0");
        require(usdtToken.balanceOf(msg.sender) >= amount, "Insufficient USDT balance");
        
        usdtToken.safeTransferFrom(msg.sender, address(this), amount);
        borrowerCollateral[msg.sender] += amount;
        
        emit CollateralDeposited(msg.sender, amount);
    }

    /**
     * @dev Request a loan
     * @param amount Loan amount in USDT
     * @param term Loan term in days
     * @return loanId The ID of the created loan
     */
    function requestLoan(uint256 amount, uint256 term) 
        external 
        override 
        nonReentrant 
        whenNotPaused 
        returns (uint256) 
    {
        require(amount >= MIN_LOAN_AMOUNT && amount <= MAX_LOAN_AMOUNT, "Invalid loan amount");
        require(term >= 7 && term <= 365, "Invalid loan term");
        
        // Get credit score
        ISproutReputation.CreditScore memory creditScore = reputationContract.getCreditScore(msg.sender);
        require(creditScore.isValid, "Invalid credit score");
        
        // Calculate required collateral (20% of loan amount)
        uint256 requiredCollateral = (amount * COLLATERAL_RATIO) / 100;
        require(borrowerCollateral[msg.sender] >= requiredCollateral, "Insufficient collateral");
        
        // Calculate interest rate based on credit score
        uint256 interestRate = _calculateInterestRate(creditScore.score);
        uint256 commissionRate = _calculateCommissionRate(creditScore.score);
        
        // Create loan
        uint256 loanId = nextLoanId++;
        loans[loanId] = Loan({
            id: loanId,
            borrower: msg.sender,
            amount: amount,
            collateralAmount: requiredCollateral,
            term: term,
            interestRate: interestRate,
            commissionRate: commissionRate,
            createdAt: block.timestamp,
            dueDate: block.timestamp + (term * 1 days),
            status: LoanStatus.Pending,
            creditScore: creditScore.score,
            collateralLocked: false
        });
        
        borrowerLoans[msg.sender].push(loanId);
        
        emit LoanRequested(loanId, msg.sender, amount, requiredCollateral, term);
        
        return loanId;
    }

    /**
     * @dev Approve a loan (only operators)
     * @param loanId ID of the loan to approve
     */
    function approveLoan(uint256 loanId) 
        external 
        override 
        onlyRole(OPERATOR_ROLE) 
        validLoanId(loanId) 
        loanStatus(loanId, LoanStatus.Pending) 
    {
        Loan storage loan = loans[loanId];
        
        // Check if pool has sufficient liquidity
        require(poolContract.getAvailableLiquidity() >= loan.amount, "Insufficient pool liquidity");
        
        // Lock collateral
        borrowerCollateral[loan.borrower] -= loan.collateralAmount;
        loan.collateralLocked = true;
        loan.status = LoanStatus.Active;
        
        // Fund loan from pool
        poolContract.fundLoan(loanId, loan.amount);
        
        // Transfer USDT to borrower
        usdtToken.safeTransfer(loan.borrower, loan.amount);
        
        totalActiveLoans++;
        totalLiquidityUsed += loan.amount;
        
        emit LoanApproved(loanId, loan.borrower, loan.amount, loan.interestRate);
    }

    /**
     * @dev Repay a loan
     * @param loanId ID of the loan to repay
     * @param amount Amount to repay
     */
    function repayLoan(uint256 loanId, uint256 amount) 
        external 
        override 
        nonReentrant 
        validLoanId(loanId) 
        loanStatus(loanId, LoanStatus.Active) 
    {
        Loan storage loan = loans[loanId];
        require(loan.borrower == msg.sender, "Not the borrower");
        
        uint256 totalOwed = _calculateTotalOwed(loanId);
        require(amount <= totalOwed, "Repayment amount exceeds total owed");
        
        usdtToken.safeTransferFrom(msg.sender, address(this), amount);
        
        // Calculate interest and commission
        uint256 interest = _calculateInterest(loanId);
        uint256 commission = (interest * loan.commissionRate) / BASIS_POINTS;
        uint256 principal = amount - interest;
        
        // Update loan
        loan.amount -= principal;
        if (loan.amount == 0) {
            loan.status = LoanStatus.Repaid;
            totalActiveLoans--;
            totalLiquidityUsed -= loans[loanId].amount;
            
            // Release collateral
            usdtToken.safeTransfer(loan.borrower, loan.collateralAmount);
            loan.collateralLocked = false;
        }
        
        // Distribute funds
        usdtToken.safeTransfer(address(poolContract), principal + (interest - commission));
        if (commission > 0) {
            usdtToken.safeTransfer(admin, commission);
        }
        
        // Update reputation
        reputationContract.updateReputation(
            loan.borrower,
            loan.status == LoanStatus.Repaid,
            loans[loanId].amount,
            block.timestamp - loan.createdAt
        );
        
        emit LoanRepaid(loanId, loan.borrower, amount, interest);
    }

    /**
     * @dev Liquidate a defaulted loan
     * @param loanId ID of the loan to liquidate
     */
    function liquidateLoan(uint256 loanId) 
        external 
        override 
        nonReentrant 
        validLoanId(loanId) 
        loanStatus(loanId, LoanStatus.Active) 
    {
        Loan storage loan = loans[loanId];
        require(block.timestamp > loan.dueDate, "Loan not yet due");
        
        loan.status = LoanStatus.Liquidated;
        totalActiveLoans--;
        totalLiquidityUsed -= loan.amount;
        
        // Seize collateral
        usdtToken.safeTransfer(address(poolContract), loan.collateralAmount);
        loan.collateralLocked = false;
        
        // Update reputation
        reputationContract.updateReputation(loan.borrower, false, loan.amount, 0);
        
        emit LoanLiquidated(loanId, loan.borrower, loan.collateralAmount);
    }

    /**
     * @dev Withdraw collateral (only if no active loans)
     * @param amount Amount of collateral to withdraw
     */
    function withdrawCollateral(uint256 amount) external override nonReentrant {
        require(amount > 0, "Amount must be greater than 0");
        require(amount <= getAvailableCollateral(msg.sender), "Insufficient available collateral");
        
        borrowerCollateral[msg.sender] -= amount;
        usdtToken.safeTransfer(msg.sender, amount);
        
        emit CollateralWithdrawn(msg.sender, amount);
    }

    // View functions
    function getLoan(uint256 loanId) external view override returns (Loan memory) {
        return loans[loanId];
    }

    function getBorrowerLoans(address borrower) external view override returns (uint256[] memory) {
        return borrowerLoans[borrower];
    }

    function getTotalCollateral(address borrower) external view override returns (uint256) {
        return borrowerCollateral[borrower];
    }

    function getAvailableCollateral(address borrower) public view override returns (uint256) {
        uint256 total = borrowerCollateral[borrower];
        uint256 locked = 0;
        
        uint256[] memory userLoans = borrowerLoans[borrower];
        for (uint256 i = 0; i < userLoans.length; i++) {
            Loan memory loan = loans[userLoans[i]];
            if (loan.status == LoanStatus.Active && loan.collateralLocked) {
                locked += loan.collateralAmount;
            }
        }
        
        return total - locked;
    }

    // Internal functions
    function _calculateInterestRate(uint256 creditScore) internal pure returns (uint256) {
        // Base rate 5%, adjust based on credit score
        // Higher credit score = lower interest rate
        if (creditScore >= 800) return 300; // 3%
        if (creditScore >= 700) return 500; // 5%
        if (creditScore >= 600) return 800; // 8%
        if (creditScore >= 500) return 1200; // 12%
        return 1500; // 15%
    }

    function _calculateCommissionRate(uint256 creditScore) internal view returns (uint256) {
        for (uint256 i = 0; i < creditRanges.length; i++) {
            if (creditScore <= creditRanges[i]) {
                return commissionRates[i];
            }
        }
        return commissionRates[commissionRates.length - 1]; // Default to highest rate
    }

    function _calculateTotalOwed(uint256 loanId) internal view returns (uint256) {
        Loan memory loan = loans[loanId];
        uint256 interest = _calculateInterest(loanId);
        return loan.amount + interest;
    }

    function _calculateInterest(uint256 loanId) internal view returns (uint256) {
        Loan memory loan = loans[loanId];
        uint256 timeElapsed = block.timestamp - loan.createdAt;
        uint256 daysElapsed = timeElapsed / 1 days;
        return (loan.amount * loan.interestRate * daysElapsed) / (365 * BASIS_POINTS);
    }

    function _initializeCommissionRates() internal {
        creditRanges = [500, 600, 700, 800, 900];
        commissionRates = [500, 400, 300, 200, 100]; // 5%, 4%, 3%, 2%, 1%
    }

    // Admin functions
    function setUSDTToken(address token) external override onlyRole(ADMIN_ROLE) {
        usdtToken = IERC20(token);
    }

    function setPoolContract(address pool) external override onlyRole(ADMIN_ROLE) {
        poolContract = ISproutPool(pool);
    }

    function setReputationContract(address reputation) external override onlyRole(ADMIN_ROLE) {
        reputationContract = ISproutReputation(reputation);
    }

    function setCommissionRates(uint256[] memory _creditRanges, uint256[] memory _rates) 
        external 
        override 
        onlyRole(ADMIN_ROLE) 
    {
        require(_creditRanges.length == _rates.length, "Arrays length mismatch");
        creditRanges = _creditRanges;
        commissionRates = _rates;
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
}
