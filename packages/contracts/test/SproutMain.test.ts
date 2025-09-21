import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { SproutMain, SproutPool, SproutReputation, MockUSDT } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("SproutMain", function () {
  let sproutMain: SproutMain;
  let sproutPool: SproutPool;
  let sproutReputation: SproutReputation;
  let mockUSDT: MockUSDT;
  let owner: SignerWithAddress;
  let borrower: SignerWithAddress;
  let lender: SignerWithAddress;
  let operator: SignerWithAddress;

  const LOAN_AMOUNT = ethers.parseUnits("1000", 6); // 1000 USDT
  const COLLATERAL_AMOUNT = ethers.parseUnits("200", 6); // 200 USDT (20%)
  const LOAN_TERM = 30; // 30 days

  async function deployContractsFixture() {
    [owner, borrower, lender, operator] = await ethers.getSigners();

    // Deploy MockUSDT
    const MockUSDTFactory = await ethers.getContractFactory("MockUSDT");
    mockUSDT = await MockUSDTFactory.deploy();

    // Deploy SproutReputation
    const SproutReputationFactory = await ethers.getContractFactory("SproutReputation");
    sproutReputation = await SproutReputationFactory.deploy(
      ethers.ZeroAddress, // Will be set later
      ethers.ZeroAddress  // Will be set later
    );

    // Deploy SproutPool
    const SproutPoolFactory = await ethers.getContractFactory("SproutPool");
    sproutPool = await SproutPoolFactory.deploy(
      await mockUSDT.getAddress(),
      ethers.ZeroAddress // Will be set later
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

    // Grant operator role
    await sproutMain.grantRole(await sproutMain.OPERATOR_ROLE(), operator.address);

    // Mint USDT to borrower and lender
    await mockUSDT.mint(borrower.address, ethers.parseUnits("10000", 6));
    await mockUSDT.mint(lender.address, ethers.parseUnits("10000", 6));

    // Approve contracts to spend USDT
    await mockUSDT.connect(borrower).approve(await sproutMain.getAddress(), ethers.parseUnits("10000", 6));
    await mockUSDT.connect(lender).approve(await sproutPool.getAddress(), ethers.parseUnits("10000", 6));

    // Set up credit score for borrower
    await sproutReputation.updateCreditScore(
      borrower.address,
      750, // Good credit score
      ethers.keccak256(ethers.toUtf8Bytes("credit-data-hash"))
    );

    return { sproutMain, sproutPool, sproutReputation, mockUSDT, owner, borrower, lender, operator };
  }

  describe("Deployment", function () {
    it("Should set the correct USDT token address", async function () {
      const { sproutMain, mockUSDT } = await loadFixture(deployContractsFixture);
      expect(await sproutMain.usdtToken()).to.equal(await mockUSDT.getAddress());
    });

    it("Should set the correct pool contract address", async function () {
      const { sproutMain, sproutPool } = await loadFixture(deployContractsFixture);
      expect(await sproutMain.poolContract()).to.equal(await sproutPool.getAddress());
    });

    it("Should set the correct reputation contract address", async function () {
      const { sproutMain, sproutReputation } = await loadFixture(deployContractsFixture);
      expect(await sproutMain.reputationContract()).to.equal(await sproutReputation.getAddress());
    });
  });

  describe("Collateral Management", function () {
    it("Should allow users to deposit collateral", async function () {
      const { sproutMain, mockUSDT, borrower } = await loadFixture(deployContractsFixture);
      
      await sproutMain.connect(borrower).depositCollateral(COLLATERAL_AMOUNT);
      
      expect(await sproutMain.getTotalCollateral(borrower.address)).to.equal(COLLATERAL_AMOUNT);
    });

    it("Should allow users to withdraw available collateral", async function () {
      const { sproutMain, mockUSDT, borrower } = await loadFixture(deployContractsFixture);
      
      await sproutMain.connect(borrower).depositCollateral(COLLATERAL_AMOUNT);
      await sproutMain.connect(borrower).withdrawCollateral(COLLATERAL_AMOUNT);
      
      expect(await sproutMain.getTotalCollateral(borrower.address)).to.equal(0);
    });

    it("Should not allow withdrawal of locked collateral", async function () {
      const { sproutMain, mockUSDT, borrower, operator } = await loadFixture(deployContractsFixture);
      
      await sproutMain.connect(borrower).depositCollateral(COLLATERAL_AMOUNT);
      await sproutMain.connect(borrower).requestLoan(LOAN_AMOUNT, LOAN_TERM);
      await sproutMain.connect(operator).approveLoan(1);
      
      await expect(
        sproutMain.connect(borrower).withdrawCollateral(COLLATERAL_AMOUNT)
      ).to.be.revertedWith("Insufficient available collateral");
    });
  });

  describe("Loan Management", function () {
    it("Should allow users to request loans", async function () {
      const { sproutMain, borrower } = await loadFixture(deployContractsFixture);
      
      await sproutMain.connect(borrower).depositCollateral(COLLATERAL_AMOUNT);
      
      const tx = await sproutMain.connect(borrower).requestLoan(LOAN_AMOUNT, LOAN_TERM);
      const receipt = await tx.wait();
      
      expect(receipt).to.emit(sproutMain, "LoanRequested");
      expect(await sproutMain.getBorrowerLoans(borrower.address)).to.have.lengthOf(1);
    });

    it("Should not allow loan requests without sufficient collateral", async function () {
      const { sproutMain, borrower } = await loadFixture(deployContractsFixture);
      
      await expect(
        sproutMain.connect(borrower).requestLoan(LOAN_AMOUNT, LOAN_TERM)
      ).to.be.revertedWith("Insufficient collateral");
    });

    it("Should not allow loan requests with invalid amounts", async function () {
      const { sproutMain, borrower } = await loadFixture(deployContractsFixture);
      
      await sproutMain.connect(borrower).depositCollateral(COLLATERAL_AMOUNT);
      
      await expect(
        sproutMain.connect(borrower).requestLoan(ethers.parseUnits("50", 6), LOAN_TERM)
      ).to.be.revertedWith("Invalid loan amount");
      
      await expect(
        sproutMain.connect(borrower).requestLoan(ethers.parseUnits("20000", 6), LOAN_TERM)
      ).to.be.revertedWith("Invalid loan amount");
    });

    it("Should allow operators to approve loans", async function () {
      const { sproutMain, sproutPool, borrower, operator, lender } = await loadFixture(deployContractsFixture);
      
      // Add liquidity to pool
      await sproutPool.connect(lender).depositLiquidity(ethers.parseUnits("5000", 6));
      
      await sproutMain.connect(borrower).depositCollateral(COLLATERAL_AMOUNT);
      await sproutMain.connect(borrower).requestLoan(LOAN_AMOUNT, LOAN_TERM);
      
      const tx = await sproutMain.connect(operator).approveLoan(1);
      const receipt = await tx.wait();
      
      expect(receipt).to.emit(sproutMain, "LoanApproved");
      
      const loan = await sproutMain.getLoan(1);
      expect(loan.status).to.equal(1); // Active status
    });

    it("Should not allow non-operators to approve loans", async function () {
      const { sproutMain, borrower } = await loadFixture(deployContractsFixture);
      
      await sproutMain.connect(borrower).depositCollateral(COLLATERAL_AMOUNT);
      await sproutMain.connect(borrower).requestLoan(LOAN_AMOUNT, LOAN_TERM);
      
      await expect(
        sproutMain.connect(borrower).approveLoan(1)
      ).to.be.revertedWith("AccessControl: account");
    });

    it("Should allow borrowers to repay loans", async function () {
      const { sproutMain, sproutPool, borrower, operator, lender } = await loadFixture(deployContractsFixture);
      
      // Add liquidity to pool
      await sproutPool.connect(lender).depositLiquidity(ethers.parseUnits("5000", 6));
      
      await sproutMain.connect(borrower).depositCollateral(COLLATERAL_AMOUNT);
      await sproutMain.connect(borrower).requestLoan(LOAN_AMOUNT, LOAN_TERM);
      await sproutMain.connect(operator).approveLoan(1);
      
      // Calculate total owed (principal + interest)
      const loan = await sproutMain.getLoan(1);
      const interest = (loan.amount * loan.interestRate * BigInt(30)) / (BigInt(365) * BigInt(10000));
      const totalOwed = loan.amount + interest;
      
      const tx = await sproutMain.connect(borrower).repayLoan(1, totalOwed);
      const receipt = await tx.wait();
      
      expect(receipt).to.emit(sproutMain, "LoanRepaid");
      
      const updatedLoan = await sproutMain.getLoan(1);
      expect(updatedLoan.status).to.equal(2); // Repaid status
    });

    it("Should allow liquidation of defaulted loans", async function () {
      const { sproutMain, sproutPool, borrower, operator, lender } = await loadFixture(deployContractsFixture);
      
      // Add liquidity to pool
      await sproutPool.connect(lender).depositLiquidity(ethers.parseUnits("5000", 6));
      
      await sproutMain.connect(borrower).depositCollateral(COLLATERAL_AMOUNT);
      await sproutMain.connect(borrower).requestLoan(LOAN_AMOUNT, LOAN_TERM);
      await sproutMain.connect(operator).approveLoan(1);
      
      // Fast forward time to make loan overdue
      await ethers.provider.send("evm_increaseTime", [31 * 24 * 60 * 60]); // 31 days
      await ethers.provider.send("evm_mine", []);
      
      const tx = await sproutMain.connect(operator).liquidateLoan(1);
      const receipt = await tx.wait();
      
      expect(receipt).to.emit(sproutMain, "LoanLiquidated");
      
      const loan = await sproutMain.getLoan(1);
      expect(loan.status).to.equal(4); // Liquidated status
    });
  });

  describe("Access Control", function () {
    it("Should allow admin to pause and unpause", async function () {
      const { sproutMain, owner } = await loadFixture(deployContractsFixture);
      
      await sproutMain.connect(owner).pause();
      expect(await sproutMain.paused()).to.be.true;
      
      await sproutMain.connect(owner).unpause();
      expect(await sproutMain.paused()).to.be.false;
    });

    it("Should not allow non-admin to pause", async function () {
      const { sproutMain, borrower } = await loadFixture(deployContractsFixture);
      
      await expect(
        sproutMain.connect(borrower).pause()
      ).to.be.revertedWith("AccessControl: account");
    });
  });

  describe("Edge Cases", function () {
    it("Should handle multiple loans from same borrower", async function () {
      const { sproutMain, sproutPool, borrower, operator, lender } = await loadFixture(deployContractsFixture);
      
      // Add liquidity to pool
      await sproutPool.connect(lender).depositLiquidity(ethers.parseUnits("10000", 6));
      
      await sproutMain.connect(borrower).depositCollateral(ethers.parseUnits("400", 6)); // 2x collateral
      
      // Request first loan
      await sproutMain.connect(borrower).requestLoan(LOAN_AMOUNT, LOAN_TERM);
      await sproutMain.connect(operator).approveLoan(1);
      
      // Request second loan
      await sproutMain.connect(borrower).requestLoan(LOAN_AMOUNT, LOAN_TERM);
      await sproutMain.connect(operator).approveLoan(2);
      
      const borrowerLoans = await sproutMain.getBorrowerLoans(borrower.address);
      expect(borrowerLoans).to.have.lengthOf(2);
    });

    it("Should calculate correct interest rates based on credit score", async function () {
      const { sproutMain, sproutReputation, borrower } = await loadFixture(deployContractsFixture);
      
      // Test different credit scores
      await sproutReputation.updateCreditScore(borrower.address, 800, ethers.keccak256(ethers.toUtf8Bytes("high-score")));
      await sproutMain.connect(borrower).depositCollateral(COLLATERAL_AMOUNT);
      await sproutMain.connect(borrower).requestLoan(LOAN_AMOUNT, LOAN_TERM);
      
      const loan = await sproutMain.getLoan(1);
      expect(loan.interestRate).to.equal(300); // 3% for 800+ credit score
    });
  });
});
