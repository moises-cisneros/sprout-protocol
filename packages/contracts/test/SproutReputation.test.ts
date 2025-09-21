import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { SproutMain, SproutPool, SproutReputation, MockUSDT } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("SproutReputation", function () {
  let sproutMain: SproutMain;
  let sproutPool: SproutPool;
  let sproutReputation: SproutReputation;
  let mockUSDT: MockUSDT;
  let owner: SignerWithAddress;
  let operator: SignerWithAddress;
  let celestia: SignerWithAddress;
  let borrower: SignerWithAddress;

  const CREDIT_SCORE = 750;
  const DATA_HASH = ethers.keccak256(ethers.toUtf8Bytes("credit-data-hash"));
  const LOAN_AMOUNT = ethers.parseUnits("1000", 6);

  async function deployContractsFixture() {
    [owner, operator, celestia, borrower] = await ethers.getSigners();

    // Deploy MockUSDT
    const MockUSDTFactory = await ethers.getContractFactory("MockUSDT");
    mockUSDT = await MockUSDTFactory.deploy();

    // Deploy SproutReputation
    const SproutReputationFactory = await ethers.getContractFactory("SproutReputation");
    sproutReputation = await SproutReputationFactory.deploy(
      ethers.ZeroAddress, // Will be set later
      celestia.address
    );

    // Deploy SproutPool
    const SproutPoolFactory = await ethers.getContractFactory("SproutPool");
    sproutPool = await SproutPoolFactory.deploy(
      await mockUSDT.getAddress(),
      ethers.ZeroAddress
    );

    // Deploy SproutMain
    const SproutMainFactory = await ethers.getContractFactory("SproutMain");
    sproutMain = await SproutMainFactory.deploy(
      await mockUSDT.getAddress(),
      await sproutPool.getAddress(),
      await sproutReputation.getAddress()
    );

    // Set up contract relationships
    await sproutPool.setMainContract(await sproutMain.getAddress());
    await sproutReputation.setMainContract(await sproutMain.getAddress());

    // Grant roles
    await sproutReputation.grantRole(await sproutReputation.OPERATOR_ROLE(), operator.address);

    return { sproutMain, sproutPool, sproutReputation, mockUSDT, owner, operator, celestia, borrower };
  }

  describe("Deployment", function () {
    it("Should set the correct main contract address", async function () {
      const { sproutReputation, sproutMain } = await loadFixture(deployContractsFixture);
      expect(await sproutReputation.mainContract()).to.equal(await sproutMain.getAddress());
    });

    it("Should set the correct Celestia contract address", async function () {
      const { sproutReputation, celestia } = await loadFixture(deployContractsFixture);
      expect(await sproutReputation.celestiaContract()).to.equal(celestia.address);
    });

    it("Should initialize with correct credit score bounds", async function () {
      const { sproutReputation } = await loadFixture(deployContractsFixture);
      expect(await sproutReputation.minCreditScore()).to.equal(500);
      expect(await sproutReputation.maxCreditScore()).to.equal(850);
    });
  });

  describe("Credit Score Management", function () {
    it("Should allow operators to update credit scores", async function () {
      const { sproutReputation, operator, borrower } = await loadFixture(deployContractsFixture);
      
      const tx = await sproutReputation.connect(operator).updateCreditScore(
        borrower.address,
        CREDIT_SCORE,
        DATA_HASH
      );
      const receipt = await tx.wait();
      
      expect(receipt).to.emit(sproutReputation, "CreditScoreUpdated");
      
      const creditScore = await sproutReputation.getCreditScore(borrower.address);
      expect(creditScore.score).to.equal(CREDIT_SCORE);
      expect(creditScore.dataHash).to.equal(DATA_HASH);
      expect(creditScore.isValid).to.be.true;
    });

    it("Should not allow non-operators to update credit scores", async function () {
      const { sproutReputation, borrower } = await loadFixture(deployContractsFixture);
      
      await expect(
        sproutReputation.updateCreditScore(borrower.address, CREDIT_SCORE, DATA_HASH)
      ).to.be.revertedWith("AccessControl: account");
    });

    it("Should not allow invalid credit scores", async function () {
      const { sproutReputation, operator, borrower } = await loadFixture(deployContractsFixture);
      
      await expect(
        sproutReputation.connect(operator).updateCreditScore(
          borrower.address,
          200, // Too low
          DATA_HASH
        )
      ).to.be.revertedWith("Invalid credit score");
      
      await expect(
        sproutReputation.connect(operator).updateCreditScore(
          borrower.address,
          900, // Too high
          DATA_HASH
        )
      ).to.be.revertedWith("Invalid credit score");
    });

    it("Should not allow empty data hash", async function () {
      const { sproutReputation, operator, borrower } = await loadFixture(deployContractsFixture);
      
      await expect(
        sproutReputation.connect(operator).updateCreditScore(
          borrower.address,
          CREDIT_SCORE,
          ethers.ZeroHash
        )
      ).to.be.revertedWith("Invalid data hash");
    });

    it("Should store data hash for verification", async function () {
      const { sproutReputation, operator, borrower } = await loadFixture(deployContractsFixture);
      
      await sproutReputation.connect(operator).updateCreditScore(
        borrower.address,
        CREDIT_SCORE,
        DATA_HASH
      );
      
      expect(await sproutReputation.verifyDataHash(borrower.address, DATA_HASH)).to.be.true;
    });
  });

  describe("Reputation Updates", function () {
    it("Should allow main contract to update reputation on loan repayment", async function () {
      const { sproutReputation, sproutMain, borrower } = await loadFixture(deployContractsFixture);
      
      const tx = await sproutReputation.connect(sproutMain).updateReputation(
        borrower.address,
        true, // loan repaid
        LOAN_AMOUNT,
        30 * 24 * 60 * 60 // 30 days in seconds
      );
      const receipt = await tx.wait();
      
      expect(receipt).to.emit(sproutReputation, "ReputationUpdated");
      
      const reputationData = await sproutReputation.getReputationData(borrower.address);
      expect(reputationData.totalLoans).to.equal(1);
      expect(reputationData.repaidLoans).to.equal(1);
      expect(reputationData.defaultedLoans).to.equal(0);
      expect(reputationData.totalBorrowed).to.equal(LOAN_AMOUNT);
      expect(reputationData.totalRepaid).to.equal(LOAN_AMOUNT);
    });

    it("Should allow main contract to update reputation on loan default", async function () {
      const { sproutReputation, sproutMain, borrower } = await loadFixture(deployContractsFixture);
      
      const tx = await sproutReputation.connect(sproutMain).updateReputation(
        borrower.address,
        false, // loan defaulted
        LOAN_AMOUNT,
        0 // no repayment time
      );
      const receipt = await tx.wait();
      
      expect(receipt).to.emit(sproutReputation, "ReputationUpdated");
      
      const reputationData = await sproutReputation.getReputationData(borrower.address);
      expect(reputationData.totalLoans).to.equal(1);
      expect(reputationData.repaidLoans).to.equal(0);
      expect(reputationData.defaultedLoans).to.equal(1);
      expect(reputationData.totalBorrowed).to.equal(LOAN_AMOUNT);
      expect(reputationData.totalRepaid).to.equal(0);
    });

    it("Should not allow non-main contract to update reputation", async function () {
      const { sproutReputation, operator, borrower } = await loadFixture(deployContractsFixture);
      
      await expect(
        sproutReputation.connect(operator).updateReputation(
          borrower.address,
          true,
          LOAN_AMOUNT,
          30 * 24 * 60 * 60
        )
      ).to.be.revertedWith("Only main contract");
    });

    it("Should calculate average repayment time correctly", async function () {
      const { sproutReputation, sproutMain, borrower } = await loadFixture(deployContractsFixture);
      
      // First loan - 30 days
      await sproutReputation.connect(sproutMain).updateReputation(
        borrower.address,
        true,
        LOAN_AMOUNT,
        30 * 24 * 60 * 60
      );
      
      // Second loan - 45 days
      await sproutReputation.connect(sproutMain).updateReputation(
        borrower.address,
        true,
        LOAN_AMOUNT,
        45 * 24 * 60 * 60
      );
      
      const reputationData = await sproutReputation.getReputationData(borrower.address);
      expect(reputationData.averageRepaymentTime).to.equal((30 + 45) * 24 * 60 * 60 / 2);
    });
  });

  describe("Data Hash Storage", function () {
    it("Should allow Celestia to store data hashes", async function () {
      const { sproutReputation, celestia, borrower } = await loadFixture(deployContractsFixture);
      
      const newDataHash = ethers.keccak256(ethers.toUtf8Bytes("new-data-hash"));
      
      const tx = await sproutReputation.connect(celestia).storeDataHash(
        borrower.address,
        newDataHash
      );
      const receipt = await tx.wait();
      
      expect(receipt).to.emit(sproutReputation, "DataHashStored");
      expect(await sproutReputation.verifyDataHash(borrower.address, newDataHash)).to.be.true;
    });

    it("Should not allow non-Celestia to store data hashes", async function () {
      const { sproutReputation, operator, borrower } = await loadFixture(deployContractsFixture);
      
      const newDataHash = ethers.keccak256(ethers.toUtf8Bytes("new-data-hash"));
      
      await expect(
        sproutReputation.connect(operator).storeDataHash(borrower.address, newDataHash)
      ).to.be.revertedWith("Only Celestia contract");
    });
  });

  describe("Credit Score Calculations", function () {
    it("Should calculate reputation score correctly", async function () {
      const { sproutReputation, sproutMain, borrower } = await loadFixture(deployContractsFixture);
      
      // Set up some loan history
      await sproutReputation.connect(sproutMain).updateReputation(
        borrower.address,
        true,
        LOAN_AMOUNT,
        30 * 24 * 60 * 60
      );
      
      await sproutReputation.connect(sproutMain).updateReputation(
        borrower.address,
        true,
        LOAN_AMOUNT,
        25 * 24 * 60 * 60
      );
      
      await sproutReputation.connect(sproutMain).updateReputation(
        borrower.address,
        true,
        LOAN_AMOUNT,
        35 * 24 * 60 * 60
      );
      
      const reputationScore = await sproutReputation.calculateReputationScore(borrower.address);
      expect(reputationScore).to.be.greaterThan(0);
    });

    it("Should return 0 for users with no loan history", async function () {
      const { sproutReputation, borrower } = await loadFixture(deployContractsFixture);
      
      const reputationScore = await sproutReputation.calculateReputationScore(borrower.address);
      expect(reputationScore).to.equal(0);
    });
  });

  describe("Credit Score Decay", function () {
    it("Should apply time-based decay to inactive users", async function () {
      const { sproutReputation, operator, borrower } = await loadFixture(deployContractsFixture);
      
      // Set initial credit score
      await sproutReputation.connect(operator).updateCreditScore(
        borrower.address,
        800,
        DATA_HASH
      );
      
      // Fast forward 2 months
      await ethers.provider.send("evm_increaseTime", [60 * 24 * 60 * 60]);
      await ethers.provider.send("evm_mine", []);
      
      const creditScore = await sproutReputation.getCreditScore(borrower.address);
      expect(creditScore.score).to.be.lessThan(800);
    });

    it("Should not decay below minimum credit score", async function () {
      const { sproutReputation, operator, borrower } = await loadFixture(deployContractsFixture);
      
      // Set low credit score
      await sproutReputation.connect(operator).updateCreditScore(
        borrower.address,
        350,
        DATA_HASH
      );
      
      // Fast forward 1 year
      await ethers.provider.send("evm_increaseTime", [365 * 24 * 60 * 60]);
      await ethers.provider.send("evm_mine", []);
      
      const creditScore = await sproutReputation.getCreditScore(borrower.address);
      expect(creditScore.score).to.equal(300); // Minimum credit score
    });
  });

  describe("Access Control", function () {
    it("Should allow admin to pause and unpause", async function () {
      const { sproutReputation, owner } = await loadFixture(deployContractsFixture);
      
      await sproutReputation.connect(owner).pause();
      expect(await sproutReputation.paused()).to.be.true;
      
      await sproutReputation.connect(owner).unpause();
      expect(await sproutReputation.paused()).to.be.false;
    });

    it("Should allow admin to set credit score bounds", async function () {
      const { sproutReputation, owner } = await loadFixture(deployContractsFixture);
      
      await sproutReputation.connect(owner).setMinCreditScore(400);
      await sproutReputation.connect(owner).setMaxCreditScore(800);
      
      expect(await sproutReputation.minCreditScore()).to.equal(400);
      expect(await sproutReputation.maxCreditScore()).to.equal(800);
    });

    it("Should not allow invalid credit score bounds", async function () {
      const { sproutReputation, owner } = await loadFixture(deployContractsFixture);
      
      await expect(
        sproutReputation.connect(owner).setMinCreditScore(600) // Too high
      ).to.be.revertedWith("Invalid minimum credit score");
      
      await expect(
        sproutReputation.connect(owner).setMaxCreditScore(600) // Too low
      ).to.be.revertedWith("Invalid maximum credit score");
    });

    it("Should allow admin to reset user data", async function () {
      const { sproutReputation, operator, borrower } = await loadFixture(deployContractsFixture);
      
      // Set up some data
      await sproutReputation.connect(operator).updateCreditScore(
        borrower.address,
        CREDIT_SCORE,
        DATA_HASH
      );
      
      // Reset data
      await sproutReputation.resetUserData(borrower.address);
      
      const creditScore = await sproutReputation.getCreditScore(borrower.address);
      expect(creditScore.isValid).to.be.false;
    });
  });

  describe("Edge Cases", function () {
    it("Should handle multiple data hashes for same user", async function () {
      const { sproutReputation, celestia, borrower } = await loadFixture(deployContractsFixture);
      
      const hash1 = ethers.keccak256(ethers.toUtf8Bytes("hash1"));
      const hash2 = ethers.keccak256(ethers.toUtf8Bytes("hash2"));
      
      await sproutReputation.connect(celestia).storeDataHash(borrower.address, hash1);
      await sproutReputation.connect(celestia).storeDataHash(borrower.address, hash2);
      
      expect(await sproutReputation.verifyDataHash(borrower.address, hash1)).to.be.true;
      expect(await sproutReputation.verifyDataHash(borrower.address, hash2)).to.be.true;
    });

    it("Should handle zero loan amounts", async function () {
      const { sproutReputation, sproutMain, borrower } = await loadFixture(deployContractsFixture);
      
      await sproutReputation.connect(sproutMain).updateReputation(
        borrower.address,
        true,
        0,
        30 * 24 * 60 * 60
      );
      
      const reputationData = await sproutReputation.getReputationData(borrower.address);
      expect(reputationData.totalLoans).to.equal(1);
      expect(reputationData.totalBorrowed).to.equal(0);
    });
  });
});
