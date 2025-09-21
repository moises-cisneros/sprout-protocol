const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("SproutMain", function () {
  let sproutMain, sproutPool, sproutReputation, mockUSDT;
  let owner, borrower, lender, operator;

  const LOAN_AMOUNT = ethers.parseUnits("1000", 6); // 1000 USDT
  const COLLATERAL_AMOUNT = ethers.parseUnits("200", 6); // 200 USDT (20%)
  const LOAN_TERM = 30; // 30 days

  beforeEach(async function () {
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
  });

  describe("Deployment", function () {
    it("Should set the correct USDT token address", async function () {
      expect(await sproutMain.usdtToken()).to.equal(await mockUSDT.getAddress());
    });

    it("Should set the correct pool contract address", async function () {
      expect(await sproutMain.poolContract()).to.equal(await sproutPool.getAddress());
    });

    it("Should set the correct reputation contract address", async function () {
      expect(await sproutMain.reputationContract()).to.equal(await sproutReputation.getAddress());
    });
  });

  describe("Collateral Management", function () {
    it("Should allow users to deposit collateral", async function () {
      await sproutMain.connect(borrower).depositCollateral(COLLATERAL_AMOUNT);
      
      expect(await sproutMain.getTotalCollateral(borrower.address)).to.equal(COLLATERAL_AMOUNT);
    });

    it("Should allow users to withdraw available collateral", async function () {
      await sproutMain.connect(borrower).depositCollateral(COLLATERAL_AMOUNT);
      await sproutMain.connect(borrower).withdrawCollateral(COLLATERAL_AMOUNT);
      
      expect(await sproutMain.getTotalCollateral(borrower.address)).to.equal(0);
    });
  });

  describe("Loan Management", function () {
    it("Should allow users to request loans", async function () {
      await sproutMain.connect(borrower).depositCollateral(COLLATERAL_AMOUNT);
      
      const tx = await sproutMain.connect(borrower).requestLoan(LOAN_AMOUNT, LOAN_TERM);
      const receipt = await tx.wait();
      
      expect(receipt).to.emit(sproutMain, "LoanRequested");
      expect(await sproutMain.getBorrowerLoans(borrower.address)).to.have.lengthOf(1);
    });

    it("Should not allow loan requests without sufficient collateral", async function () {
      await expect(
        sproutMain.connect(borrower).requestLoan(LOAN_AMOUNT, LOAN_TERM)
      ).to.be.revertedWith("Insufficient collateral");
    });

    it("Should allow operators to approve loans", async function () {
      // Add liquidity to pool first
      await sproutPool.connect(lender).depositLiquidity(ethers.parseUnits("5000", 6));
      
      await sproutMain.connect(borrower).depositCollateral(COLLATERAL_AMOUNT);
      await sproutMain.connect(borrower).requestLoan(LOAN_AMOUNT, LOAN_TERM);
      
      const tx = await sproutMain.connect(operator).approveLoan(1);
      const receipt = await tx.wait();
      
      expect(receipt).to.emit(sproutMain, "LoanApproved");
      
      const loan = await sproutMain.getLoan(1);
      expect(loan.status).to.equal(1); // Active status
    });
  });

  describe("Access Control", function () {
    it("Should allow admin to pause and unpause", async function () {
      await sproutMain.connect(owner).pause();
      expect(await sproutMain.paused()).to.be.true;
      
      await sproutMain.connect(owner).unpause();
      expect(await sproutMain.paused()).to.be.false;
    });

    it("Should not allow non-admin to pause", async function () {
      await expect(
        sproutMain.connect(borrower).pause()
      ).to.be.revertedWithCustomError(sproutMain, "AccessControlUnauthorizedAccount");
    });
  });
});
