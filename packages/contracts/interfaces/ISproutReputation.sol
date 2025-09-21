// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title ISproutReputation
 * @dev Interface for the Sprout Protocol reputation and credit scoring contract
 */
interface ISproutReputation {
    // Structs
    struct CreditScore {
        uint256 score;
        uint256 lastUpdated;
        bytes32 dataHash; // Hash of off-chain credit data
        bool isValid;
    }

    struct ReputationData {
        uint256 totalLoans;
        uint256 repaidLoans;
        uint256 defaultedLoans;
        uint256 totalBorrowed;
        uint256 totalRepaid;
        uint256 averageRepaymentTime;
        uint256 lastActivity;
    }

    // Events
    event CreditScoreUpdated(
        address indexed user,
        uint256 score,
        bytes32 dataHash,
        uint256 timestamp
    );
    
    event ReputationUpdated(
        address indexed user,
        uint256 totalLoans,
        uint256 repaidLoans,
        uint256 defaultedLoans
    );
    
    event DataHashStored(
        address indexed user,
        bytes32 dataHash,
        uint256 timestamp
    );

    // Functions
    function updateCreditScore(
        address user,
        uint256 score,
        bytes32 dataHash
    ) external;
    
    function updateReputation(
        address user,
        bool loanRepaid,
        uint256 loanAmount,
        uint256 repaymentTime
    ) external;
    
    function storeDataHash(
        address user,
        bytes32 dataHash
    ) external;
    
    function getCreditScore(address user) external view returns (CreditScore memory);
    function getCreditScoreValue(address user) external view returns (uint256);
    function getReputationData(address user) external view returns (ReputationData memory);
    function verifyDataHash(address user, bytes32 dataHash) external view returns (bool);
    
    function setMainContract(address main) external;
    function setCelestiaContract(address celestia) external;
    function setMinCreditScore(uint256 minScore) external;
    function setMaxCreditScore(uint256 maxScore) external;
}
