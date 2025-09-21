// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "../interfaces/ISproutReputation.sol";

/**
 * @title SproutReputation
 * @dev Reputation and credit scoring contract for Sprout Protocol
 * Manages on-chain reputation data and credit score hashes
 */
contract SproutReputation is ISproutReputation, ReentrancyGuard, Pausable, AccessControl {
    // Constants
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    bytes32 public constant CELESTIA_ROLE = keccak256("CELESTIA_ROLE");
    
    uint256 public constant MAX_CREDIT_SCORE = 100;
    uint256 public constant MIN_CREDIT_SCORE = 0;
    uint256 public constant DEFAULT_CREDIT_SCORE = 60;
    uint256 public constant CREDIT_SCORE_DECAY = 5; // Points lost per month of inactivity
    uint256 public constant REPAYMENT_BONUS = 5; // Points gained per successful repayment
    uint256 public constant DEFAULT_PENALTY = 20; // Points lost per default

    // State variables
    address public mainContract;
    address public celestiaContract;
    uint256 public minCreditScore = 60;
    uint256 public maxCreditScore = 100;
    
    // Mappings
    mapping(address => CreditScore) public creditScores;
    mapping(address => ReputationData) public reputationData;
    mapping(address => bytes32[]) public userDataHashes;
    mapping(bytes32 => bool) public verifiedHashes;
    mapping(address => uint256) public lastActivity;
    
    // Modifiers
    modifier onlyMainContract() {
        require(msg.sender == address(mainContract), "Only main contract");
        _;
    }

    modifier onlyCelestia() {
        require(msg.sender == celestiaContract, "Only Celestia contract");
        _;
    }

    constructor(
        address _mainContract,
        address _celestiaContract
    ) {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
        _grantRole(OPERATOR_ROLE, msg.sender);
        _grantRole(CELESTIA_ROLE, _celestiaContract);
        
        mainContract = _mainContract;
        celestiaContract = _celestiaContract;
    }

    /**
     * @dev Update user's credit score
     * @param user User address
     * @param score New credit score
     * @param dataHash Hash of off-chain credit data
     */
    function updateCreditScore(
        address user,
        uint256 score,
        bytes32 dataHash
    ) external override onlyRole(OPERATOR_ROLE) {
        require(score >= MIN_CREDIT_SCORE && score <= MAX_CREDIT_SCORE, "Invalid credit score");
        require(dataHash != bytes32(0), "Invalid data hash");
        
        // Store previous score for comparison
        uint256 previousScore = creditScores[user].score;
        
        // Update credit score
        creditScores[user] = CreditScore({
            score: score,
            lastUpdated: block.timestamp,
            dataHash: dataHash,
            isValid: true
        });
        
        // Store data hash
        userDataHashes[user].push(dataHash);
        verifiedHashes[dataHash] = true;
        
        // Update last activity
        lastActivity[user] = block.timestamp;
        
        emit CreditScoreUpdated(user, score, dataHash, block.timestamp);
    }

    /**
     * @dev Update user's reputation based on loan performance
     * @param user User address
     * @param loanRepaid Whether the loan was repaid
     * @param loanAmount Amount of the loan
     * @param repaymentTime Time taken to repay (0 if defaulted)
     */
    function updateReputation(
        address user,
        bool loanRepaid,
        uint256 loanAmount,
        uint256 repaymentTime
    ) external override onlyMainContract {
        ReputationData storage data = reputationData[user];
        
        // Update basic stats
        data.totalLoans++;
        data.totalBorrowed += loanAmount;
        data.lastActivity = block.timestamp;
        
        if (loanRepaid) {
            data.repaidLoans++;
            data.totalRepaid += loanAmount;
            
            // Update average repayment time
            if (data.repaidLoans == 1) {
                data.averageRepaymentTime = repaymentTime;
            } else {
                data.averageRepaymentTime = 
                    (data.averageRepaymentTime * (data.repaidLoans - 1) + repaymentTime) / data.repaidLoans;
            }
            
            // Apply repayment bonus to credit score
            _applyCreditScoreBonus(user, REPAYMENT_BONUS);
        } else {
            data.defaultedLoans++;
            
            // Apply default penalty to credit score
            _applyCreditScorePenalty(user, DEFAULT_PENALTY);
        }
        
        emit ReputationUpdated(user, data.totalLoans, data.repaidLoans, data.defaultedLoans);
    }

    /**
     * @dev Store data hash for off-chain verification
     * @param user User address
     * @param dataHash Hash of the data to store
     */
    function storeDataHash(
        address user,
        bytes32 dataHash
    ) external override onlyCelestia {
        require(dataHash != bytes32(0), "Invalid data hash");
        
        userDataHashes[user].push(dataHash);
        verifiedHashes[dataHash] = true;
        
        emit DataHashStored(user, dataHash, block.timestamp);
    }

    /**
     * @dev Get user's credit score with default value
     * @param user User address
     * @return Credit score information
     */
    function getCreditScore(address user) external view override returns (CreditScore memory) {
        CreditScore memory score = creditScores[user];
        
        // If user has no score, return default score
        if (!score.isValid) {
            return CreditScore({
                score: DEFAULT_CREDIT_SCORE,
                lastUpdated: block.timestamp,
                dataHash: bytes32(0),
                isValid: true
            });
        }
        
        // Apply time-based decay if user has been inactive
        if (lastActivity[user] > 0) {
            uint256 monthsInactive = (block.timestamp - lastActivity[user]) / (30 days);
            if (monthsInactive > 0) {
                uint256 decay = monthsInactive * CREDIT_SCORE_DECAY;
                if (score.score > decay) {
                    score.score -= decay;
                } else {
                    score.score = MIN_CREDIT_SCORE;
                }
            }
        }
        
        return score;
    }

    /**
     * @dev Get user's credit score as a simple number (0-100)
     * @param user User address
     * @return Credit score as uint256
     */
    function getCreditScoreValue(address user) external view returns (uint256) {
        CreditScore memory score = creditScores[user];
        
        // If user has no score, return default score
        if (!score.isValid) {
            return DEFAULT_CREDIT_SCORE;
        }
        
        // Apply time-based decay if user has been inactive
        if (lastActivity[user] > 0) {
            uint256 monthsInactive = (block.timestamp - lastActivity[user]) / (30 days);
            if (monthsInactive > 0) {
                uint256 decay = monthsInactive * CREDIT_SCORE_DECAY;
                if (score.score > decay) {
                    score.score -= decay;
                } else {
                    score.score = MIN_CREDIT_SCORE;
                }
            }
        }
        
        return score.score;
    }

    /**
     * @dev Get user's reputation data
     * @param user User address
     * @return Reputation data
     */
    function getReputationData(address user) external view override returns (ReputationData memory) {
        return reputationData[user];
    }

    /**
     * @dev Verify if a data hash is valid
     * @param user User address
     * @param dataHash Hash to verify
     * @return Whether the hash is valid
     */
    function verifyDataHash(address user, bytes32 dataHash) external view override returns (bool) {
        return verifiedHashes[dataHash];
    }

    /**
     * @dev Calculate reputation score based on loan history
     * @param user User address
     * @return Calculated reputation score
     */
    function calculateReputationScore(address user) external view returns (uint256) {
        ReputationData memory data = reputationData[user];
        
        if (data.totalLoans == 0) {
            return 0;
        }
        
        // Base score from repayment rate
        uint256 repaymentRate = (data.repaidLoans * 100) / data.totalLoans;
        
        // Bonus for consistent repayment
        uint256 consistencyBonus = 0;
        if (data.repaidLoans >= 5) {
            consistencyBonus = 20; // 20 point bonus for 5+ successful loans
        }
        
        // Penalty for defaults
        uint256 defaultPenalty = data.defaultedLoans * 10;
        
        // Time-based bonus (recent activity)
        uint256 timeBonus = 0;
        if (data.lastActivity > 0) {
            uint256 daysSinceActivity = (block.timestamp - data.lastActivity) / 1 days;
            if (daysSinceActivity <= 30) {
                timeBonus = 10; // 10 point bonus for recent activity
            }
        }
        
        uint256 score = repaymentRate + consistencyBonus + timeBonus - defaultPenalty;
        
        // Ensure score is within bounds
        if (score > 100) score = 100;
        if (score < 0) score = 0;
        
        return score;
    }

    // Internal functions
    function _applyCreditScoreBonus(address user, uint256 bonus) internal {
        CreditScore storage score = creditScores[user];
        if (score.isValid) {
            score.score += bonus;
            if (score.score > MAX_CREDIT_SCORE) {
                score.score = MAX_CREDIT_SCORE;
            }
            score.lastUpdated = block.timestamp;
        }
    }

    function _applyCreditScorePenalty(address user, uint256 penalty) internal {
        CreditScore storage score = creditScores[user];
        if (score.isValid) {
            if (score.score > penalty) {
                score.score -= penalty;
            } else {
                score.score = MIN_CREDIT_SCORE;
            }
            score.lastUpdated = block.timestamp;
        }
    }

    // Admin functions
    function setMainContract(address main) external override onlyRole(ADMIN_ROLE) {
        mainContract = main;
    }

    function setCelestiaContract(address celestia) external override onlyRole(ADMIN_ROLE) {
        celestiaContract = celestia;
        _grantRole(CELESTIA_ROLE, celestia);
    }

    function setMinCreditScore(uint256 minScore) external override onlyRole(ADMIN_ROLE) {
        require(minScore >= 300 && minScore <= 500, "Invalid minimum credit score");
        minCreditScore = minScore;
    }

    function setMaxCreditScore(uint256 maxScore) external override onlyRole(ADMIN_ROLE) {
        require(maxScore >= 700 && maxScore <= 850, "Invalid maximum credit score");
        maxCreditScore = maxScore;
    }

    function pause() external onlyRole(ADMIN_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(ADMIN_ROLE) {
        _unpause();
    }

    // Emergency function to reset user data (only for testing)
    function resetUserData(address user) external onlyRole(ADMIN_ROLE) {
        delete creditScores[user];
        delete reputationData[user];
        delete userDataHashes[user];
        delete lastActivity[user];
    }
}
