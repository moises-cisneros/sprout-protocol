import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { SproutMain, SproutPool, SproutReputation, MockUSDT } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("SproutPool", function () {
  let sproutMain: SproutMain;
  let sproutPool: SproutPool;
  let sproutReputation: SproutReputation;
  let mockUSDT: MockUSDT;
  let owner: SignerWithAddress;
  let lender1: SignerWithAddress;
  let lender2: SignerWithAddress;
  let borrower: SignerWithAddress;
  let operator: SignerWithAddress;

  const DEPOSIT_AMOUNT = ethers.parseUnits("5000", 6); // 5000 USDT
  const LOAN_AMOUNT = ethers.parseUnits("1000", 6); // 1000 USDT
  const COLLATERAL_AMOUNT = ethers.parseUnits("200", 6); // 200 USDT

  async function deployContractsFixture() {
    [owner, lender1, lender2, borrower, operator] = await ethers.getSigners();

    // Deploy MockUSDT
    const MockUSDTFactory = await ethers.getContractFactory("MockUSDT");
    mockUSDT = await MockUSDTFactory.deploy();

    // Deploy SproutReputation
    const SproutReputationFactory = await ethers.getContractFactory("SproutReputation");
    sproutReputation = await SproutReputationFactory.deploy(
      ethers.ZeroAddress,
      ethers.ZeroAddress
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

    // Grant operator role
    await sproutMain.grantRole(await sproutMain.OPERATOR_ROLE(), operator.address);

    // Mint USDT to all participants
    await mockUSDT.mint(lender1.address, ethers.parseUnits("10000", 6));
    await mockUSDT.mint(lender2.address, ethers.parseUnits("10000", 6));
    await mockUSDT.mint(borrower.address, ethers.parseUnits("10000", 6));

    // Approve contracts to spend USDT
    await mockUSDT.connect(lender1).approve(await sproutPool.getAddress(), ethers.parseUnits("10000", 6));
    await mockUSDT.connect(lender2).approve(await sproutPool.getAddress(), ethers.parseUnits("10000", 6));
    await mockUSDT.connect(borrower).approve(await sproutMain.getAddress(), ethers.parseUnits("10000", 6));

    // Set up credit score for borrower
    await sproutReputation.updateCreditScore(
      borrower.address,
      750,
      ethers.keccak256(ethers.toUtf8Bytes("credit-data-hash"))
    );

    return { sproutMain, sproutPool, sproutReputation, mockUSDT, owner, lender1, lender2, borrower, operator };
  }

  describe("Deployment", function () {
    it("Should set the correct USDT token address", async function () {
      const { sproutPool, mockUSDT } = await loadFixture(deployContractsFixture);
      expect(await sproutPool.usdtToken()).to.equal(await mockUSDT.getAddress());
    });

    it("Should initialize with zero total liquidity", async function () {
      const { sproutPool } = await loadFixture(deployContractsFixture);
      expect(await sproutPool.getTotalLiquidity()).to.equal(0);
    });
  });

  describe("Liquidity Deposits", function () {
    it("Should allow lenders to deposit liquidity", async function () {
      const { sproutPool, mockUSDT, lender1 } = await loadFixture(deployContractsFixture);
      
      const tx = await sproutPool.connect(lender1).depositLiquidity(DEPOSIT_AMOUNT);
      const receipt = await tx.wait();
      
      expect(receipt).to.emit(sproutPool, "LiquidityDeposited");
      expect(await sproutPool.getTotalLiquidity()).to.equal(DEPOSIT_AMOUNT);
      expect(await sproutPool.getLenderBalance(lender1.address)).to.equal(DEPOSIT_AMOUNT);
    });

    it("Should not allow deposits below minimum", async function () {
      const { sproutPool, lender1 } = await loadFixture(deployContractsFixture);
      
      const minDeposit = ethers.parseUnits("50", 6); // Below 100 USDT minimum
      await expect(
        sproutPool.connect(lender1).depositLiquidity(minDeposit)
      ).to.be.revertedWith("Amount below minimum");
    });

    it("Should not allow deposits with insufficient balance", async function () {
      const { sproutPool, lender1 } = await loadFixture(deployContractsFixture);
      
      const largeAmount = ethers.parseUnits("50000", 6); // More than minted
      await expect(
        sproutPool.connect(lender1).depositLiquidity(largeAmount)
      ).to.be.revertedWith("Insufficient USDT balance");
    });

    it("Should track multiple lenders correctly", async function () {
      const { sproutPool, lender1, lender2 } = await loadFixture(deployContractsFixture);
      
      await sproutPool.connect(lender1).depositLiquidity(DEPOSIT_AMOUNT);
      await sproutPool.connect(lender2).depositLiquidity(DEPOSIT_AMOUNT);
      
      expect(await sproutPool.getTotalLiquidity()).to.equal(DEPOSIT_AMOUNT * 2n);
      expect(await sproutPool.getLenderBalance(lender1.address)).to.equal(DEPOSIT_AMOUNT);
      expect(await sproutPool.getLenderBalance(lender2.address)).to.equal(DEPOSIT_AMOUNT);
    });
  });

  describe("Withdrawal System", function () {
    it("Should allow lenders to request withdrawals", async function () {
      const { sproutPool, lender1 } = await loadFixture(deployContractsFixture);
      
      await sproutPool.connect(lender1).depositLiquidity(DEPOSIT_AMOUNT);
      
      const withdrawalAmount = ethers.parseUnits("1000", 6);
      const tx = await sproutPool.connect(lender1).requestWithdrawal(withdrawalAmount);
      const receipt = await tx.wait();
      
      expect(receipt).to.emit(sproutPool, "WithdrawalRequested");
      
      const lenderInfo = await sproutPool.getLenderInfo(lender1.address);
      expect(lenderInfo.hasActiveWithdrawal).to.be.true;
      expect(lenderInfo.pendingWithdrawal).to.equal(withdrawalAmount);
    });

    it("Should not allow withdrawal requests exceeding available shares", async function () {
      const { sproutPool, sproutMain, lender1, borrower, operator } = await loadFixture(deployContractsFixture);
      
      await sproutPool.connect(lender1).depositLiquidity(DEPOSIT_AMOUNT);
      
      // Create a loan to lock some liquidity
      await sproutMain.connect(borrower).depositCollateral(COLLATERAL_AMOUNT);
      await sproutMain.connect(borrower).requestLoan(LOAN_AMOUNT, 30);
      await sproutMain.connect(operator).approveLoan(1);
      
      // Try to withdraw more than available
      await expect(
        sproutPool.connect(lender1).requestWithdrawal(DEPOSIT_AMOUNT)
      ).to.be.revertedWith("Insufficient available shares");
    });

    it("Should enforce withdrawal timelock", async function () {
      const { sproutPool, lender1 } = await loadFixture(deployContractsFixture);
      
      await sproutPool.connect(lender1).depositLiquidity(DEPOSIT_AMOUNT);
      
      const withdrawalAmount = ethers.parseUnits("1000", 6);
      await sproutPool.connect(lender1).requestWithdrawal(withdrawalAmount);
      
      // Try to withdraw before timelock expires
      await expect(
        sproutPool.connect(lender1).withdrawLiquidity()
      ).to.be.revertedWith("Withdrawal timelock not expired");
    });

    it("Should allow withdrawals after timelock expires", async function () {
      const { sproutPool, lender1 } = await loadFixture(deployContractsFixture);
      
      await sproutPool.connect(lender1).depositLiquidity(DEPOSIT_AMOUNT);
      
      const withdrawalAmount = ethers.parseUnits("1000", 6);
      await sproutPool.connect(lender1).requestWithdrawal(withdrawalAmount);
      
      // Fast forward time past timelock
      await ethers.provider.send("evm_increaseTime", [25 * 60 * 60]); // 25 hours
      await ethers.provider.send("evm_mine", []);
      
      const tx = await sproutPool.connect(lender1).withdrawLiquidity();
      const receipt = await tx.wait();
      
      expect(receipt).to.emit(sproutPool, "LiquidityWithdrawn");
      
      const lenderInfo = await sproutPool.getLenderInfo(lender1.address);
      expect(lenderInfo.hasActiveWithdrawal).to.be.false;
      expect(lenderInfo.pendingWithdrawal).to.equal(0);
    });
  });

  describe("Loan Funding", function () {
    it("Should allow main contract to fund loans", async function () {
      const { sproutPool, sproutMain, lender1, borrower, operator } = await loadFixture(deployContractsFixture);
      
      await sproutPool.connect(lender1).depositLiquidity(DEPOSIT_AMOUNT);
      
      // Create and approve loan
      await sproutMain.connect(borrower).depositCollateral(COLLATERAL_AMOUNT);
      await sproutMain.connect(borrower).requestLoan(LOAN_AMOUNT, 30);
      await sproutMain.connect(operator).approveLoan(1);
      
      expect(await sproutPool.getAvailableLiquidity()).to.equal(DEPOSIT_AMOUNT - LOAN_AMOUNT);
    });

    it("Should not allow funding loans with insufficient liquidity", async function () {
      const { sproutPool, sproutMain, borrower, operator } = await loadFixture(deployContractsFixture);
      
      // Try to fund loan without any liquidity
      await sproutMain.connect(borrower).depositCollateral(COLLATERAL_AMOUNT);
      await sproutMain.connect(borrower).requestLoan(LOAN_AMOUNT, 30);
      
      await expect(
        sproutMain.connect(operator).approveLoan(1)
      ).to.be.revertedWith("Insufficient pool liquidity");
    });
  });

  describe("Interest Distribution", function () {
    it("Should allow main contract to distribute interest", async function () {
      const { sproutPool, sproutMain, lender1 } = await loadFixture(deployContractsFixture);
      
      await sproutPool.connect(lender1).depositLiquidity(DEPOSIT_AMOUNT);
      
      const interestAmount = ethers.parseUnits("100", 6);
      
      // Approve pool to spend USDT for interest distribution
      await mockUSDT.connect(owner).approve(await sproutPool.getAddress(), interestAmount);
      
      const tx = await sproutPool.connect(owner).distributeInterest(interestAmount);
      const receipt = await tx.wait();
      
      expect(receipt).to.emit(sproutPool, "InterestDistributed");
    });

    it("Should not allow non-main contract to distribute interest", async function () {
      const { sproutPool, lender1 } = await loadFixture(deployContractsFixture);
      
      await sproutPool.connect(lender1).depositLiquidity(DEPOSIT_AMOUNT);
      
      const interestAmount = ethers.parseUnits("100", 6);
      
      await expect(
        sproutPool.connect(lender1).distributeInterest(interestAmount)
      ).to.be.revertedWith("Only main contract");
    });
  });

  describe("Access Control", function () {
    it("Should allow admin to pause and unpause", async function () {
      const { sproutPool, owner } = await loadFixture(deployContractsFixture);
      
      await sproutPool.connect(owner).pause();
      expect(await sproutPool.paused()).to.be.true;
      
      await sproutPool.connect(owner).unpause();
      expect(await sproutPool.paused()).to.be.false;
    });

    it("Should not allow non-admin to pause", async function () {
      const { sproutPool, lender1 } = await loadFixture(deployContractsFixture);
      
      await expect(
        sproutPool.connect(lender1).pause()
      ).to.be.revertedWith("AccessControl: account");
    });

    it("Should allow admin to set withdrawal timelock", async function () {
      const { sproutPool, owner } = await loadFixture(deployContractsFixture);
      
      const newTimelock = 2 * 24 * 60 * 60; // 2 days
      await sproutPool.connect(owner).setWithdrawalTimelock(newTimelock);
      
      expect(await sproutPool.withdrawalTimelock()).to.equal(newTimelock);
    });

    it("Should not allow setting timelock too high", async function () {
      const { sproutPool, owner } = await loadFixture(deployContractsFixture);
      
      const tooHighTimelock = 8 * 24 * 60 * 60; // 8 days
      await expect(
        sproutPool.connect(owner).setWithdrawalTimelock(tooHighTimelock)
      ).to.be.revertedWith("Timelock too long");
    });
  });

  describe("Edge Cases", function () {
    it("Should handle multiple withdrawal requests from same lender", async function () {
      const { sproutPool, lender1 } = await loadFixture(deployContractsFixture);
      
      await sproutPool.connect(lender1).depositLiquidity(DEPOSIT_AMOUNT);
      
      // First withdrawal request
      await sproutPool.connect(lender1).requestWithdrawal(ethers.parseUnits("1000", 6));
      
      // Should not allow second withdrawal request
      await expect(
        sproutPool.connect(lender1).requestWithdrawal(ethers.parseUnits("1000", 6))
      ).to.be.revertedWith("Withdrawal already pending");
    });

    it("Should handle zero amount deposits", async function () {
      const { sproutPool, lender1 } = await loadFixture(deployContractsFixture);
      
      await expect(
        sproutPool.connect(lender1).depositLiquidity(0)
      ).to.be.revertedWith("Amount below minimum");
    });
  });
});
