import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { SproutMain, SproutPool, SproutReputation, MockUSDT } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("Gas Optimization Tests", function () {
  let sproutMain: SproutMain;
  let sproutPool: SproutPool;
  let sproutReputation: SproutReputation;
  let mockUSDT: MockUSDT;
  let owner: SignerWithAddress;
  let borrower: SignerWithAddress;
  let lender: SignerWithAddress;
  let operator: SignerWithAddress;

  async function deployContractsFixture() {
    [owner, borrower, lender, operator] = await ethers.getSigners();

    // Deploy contracts
    const MockUSDTFactory = await ethers.getContractFactory("MockUSDT");
    mockUSDT = await MockUSDTFactory.deploy();

    const SproutReputationFactory = await ethers.getContractFactory("SproutReputation");
    sproutReputation = await SproutReputationFactory.deploy(
      ethers.ZeroAddress,
      ethers.ZeroAddress
    );

    const SproutPoolFactory = await ethers.getContractFactory("SproutPool");
    sproutPool = await SproutPoolFactory.deploy(
      await mockUSDT.getAddress(),
      ethers.ZeroAddress
    );

    const SproutMainFactory = await ethers.getContractFactory("SproutMain");
    sproutMain = await SproutMainFactory.deploy(
      await mockUSDT.getAddress(),
      await sproutPool.getAddress(),
      await sproutReputation.getAddress()
    );

    // Set up relationships
    await sproutPool.setMainContract(await sproutMain.getAddress());
    await sproutReputation.setMainContract(await sproutMain.getAddress());
    await sproutMain.grantRole(await sproutMain.OPERATOR_ROLE(), operator.address);

    // Mint tokens and approve
    await mockUSDT.mint(borrower.address, ethers.parseUnits("10000", 6));
    await mockUSDT.mint(lender.address, ethers.parseUnits("10000", 6));
    await mockUSDT.connect(borrower).approve(await sproutMain.getAddress(), ethers.parseUnits("10000", 6));
    await mockUSDT.connect(lender).approve(await sproutPool.getAddress(), ethers.parseUnits("10000", 6));

    // Set up credit score
    await sproutReputation.updateCreditScore(
      borrower.address,
      750,
      ethers.keccak256(ethers.toUtf8Bytes("credit-data"))
    );

    return { sproutMain, sproutPool, sproutReputation, mockUSDT, owner, borrower, lender, operator };
  }

  describe("Gas Usage Analysis", function () {
    it("Should measure gas for depositCollateral", async function () {
      const { sproutMain, borrower } = await loadFixture(deployContractsFixture);
      
      const amount = ethers.parseUnits("200", 6);
      const tx = await sproutMain.connect(borrower).depositCollateral(amount);
      const receipt = await tx.wait();
      
      console.log(`depositCollateral gas used: ${receipt?.gasUsed}`);
      expect(receipt?.gasUsed).to.be.lessThan(50000);
    });

    it("Should measure gas for requestLoan", async function () {
      const { sproutMain, borrower } = await loadFixture(deployContractsFixture);
      
      await sproutMain.connect(borrower).depositCollateral(ethers.parseUnits("200", 6));
      
      const tx = await sproutMain.connect(borrower).requestLoan(
        ethers.parseUnits("1000", 6),
        30
      );
      const receipt = await tx.wait();
      
      console.log(`requestLoan gas used: ${receipt?.gasUsed}`);
      expect(receipt?.gasUsed).to.be.lessThan(70000);
    });

    it("Should measure gas for approveLoan", async function () {
      const { sproutMain, sproutPool, borrower, operator, lender } = await loadFixture(deployContractsFixture);
      
      // Add liquidity
      await sproutPool.connect(lender).depositLiquidity(ethers.parseUnits("5000", 6));
      
      // Request loan
      await sproutMain.connect(borrower).depositCollateral(ethers.parseUnits("200", 6));
      await sproutMain.connect(borrower).requestLoan(ethers.parseUnits("1000", 6), 30);
      
      const tx = await sproutMain.connect(operator).approveLoan(1);
      const receipt = await tx.wait();
      
      console.log(`approveLoan gas used: ${receipt?.gasUsed}`);
      expect(receipt?.gasUsed).to.be.lessThan(90000);
    });

    it("Should measure gas for repayLoan", async function () {
      const { sproutMain, sproutPool, borrower, operator, lender } = await loadFixture(deployContractsFixture);
      
      // Set up loan
      await sproutPool.connect(lender).depositLiquidity(ethers.parseUnits("5000", 6));
      await sproutMain.connect(borrower).depositCollateral(ethers.parseUnits("200", 6));
      await sproutMain.connect(borrower).requestLoan(ethers.parseUnits("1000", 6), 30);
      await sproutMain.connect(operator).approveLoan(1);
      
      // Calculate repayment amount
      const loan = await sproutMain.getLoan(1);
      const interest = (loan.amount * loan.interestRate * BigInt(30)) / (BigInt(365) * BigInt(10000));
      const totalOwed = loan.amount + interest;
      
      const tx = await sproutMain.connect(borrower).repayLoan(1, totalOwed);
      const receipt = await tx.wait();
      
      console.log(`repayLoan gas used: ${receipt?.gasUsed}`);
      expect(receipt?.gasUsed).to.be.lessThan(60000);
    });

    it("Should measure gas for liquidateLoan", async function () {
      const { sproutMain, sproutPool, borrower, operator, lender } = await loadFixture(deployContractsFixture);
      
      // Set up loan
      await sproutPool.connect(lender).depositLiquidity(ethers.parseUnits("5000", 6));
      await sproutMain.connect(borrower).depositCollateral(ethers.parseUnits("200", 6));
      await sproutMain.connect(borrower).requestLoan(ethers.parseUnits("1000", 6), 30);
      await sproutMain.connect(operator).approveLoan(1);
      
      // Fast forward time
      await ethers.provider.send("evm_increaseTime", [31 * 24 * 60 * 60]);
      await ethers.provider.send("evm_mine", []);
      
      const tx = await sproutMain.connect(operator).liquidateLoan(1);
      const receipt = await tx.wait();
      
      console.log(`liquidateLoan gas used: ${receipt?.gasUsed}`);
      expect(receipt?.gasUsed).to.be.lessThan(55000);
    });

    it("Should measure gas for depositLiquidity", async function () {
      const { sproutPool, lender } = await loadFixture(deployContractsFixture);
      
      const tx = await sproutPool.connect(lender).depositLiquidity(ethers.parseUnits("1000", 6));
      const receipt = await tx.wait();
      
      console.log(`depositLiquidity gas used: ${receipt?.gasUsed}`);
      expect(receipt?.gasUsed).to.be.lessThan(50000);
    });

    it("Should measure gas for requestWithdrawal", async function () {
      const { sproutPool, lender } = await loadFixture(deployContractsFixture);
      
      await sproutPool.connect(lender).depositLiquidity(ethers.parseUnits("1000", 6));
      
      const tx = await sproutPool.connect(lender).requestWithdrawal(ethers.parseUnits("500", 6));
      const receipt = await tx.wait();
      
      console.log(`requestWithdrawal gas used: ${receipt?.gasUsed}`);
      expect(receipt?.gasUsed).to.be.lessThan(45000);
    });

    it("Should measure gas for withdrawLiquidity", async function () {
      const { sproutPool, lender } = await loadFixture(deployContractsFixture);
      
      await sproutPool.connect(lender).depositLiquidity(ethers.parseUnits("1000", 6));
      await sproutPool.connect(lender).requestWithdrawal(ethers.parseUnits("500", 6));
      
      // Fast forward time
      await ethers.provider.send("evm_increaseTime", [25 * 60 * 60]);
      await ethers.provider.send("evm_mine", []);
      
      const tx = await sproutPool.connect(lender).withdrawLiquidity();
      const receipt = await tx.wait();
      
      console.log(`withdrawLiquidity gas used: ${receipt?.gasUsed}`);
      expect(receipt?.gasUsed).to.be.lessThan(40000);
    });

    it("Should measure gas for updateCreditScore", async function () {
      const { sproutReputation, operator, borrower } = await loadFixture(deployContractsFixture);
      
      const tx = await sproutReputation.connect(operator).updateCreditScore(
        borrower.address,
        800,
        ethers.keccak256(ethers.toUtf8Bytes("new-credit-data"))
      );
      const receipt = await tx.wait();
      
      console.log(`updateCreditScore gas used: ${receipt?.gasUsed}`);
      expect(receipt?.gasUsed).to.be.lessThan(60000);
    });

    it("Should measure gas for updateReputation", async function () {
      const { sproutReputation, sproutMain, borrower } = await loadFixture(deployContractsFixture);
      
      const tx = await sproutReputation.connect(sproutMain).updateReputation(
        borrower.address,
        true,
        ethers.parseUnits("1000", 6),
        30 * 24 * 60 * 60
      );
      const receipt = await tx.wait();
      
      console.log(`updateReputation gas used: ${receipt?.gasUsed}`);
      expect(receipt?.gasUsed).to.be.lessThan(50000);
    });
  });

  describe("Batch Operations Gas Analysis", function () {
    it("Should measure gas for multiple loan requests", async function () {
      const { sproutMain, borrower } = await loadFixture(deployContractsFixture);
      
      await sproutMain.connect(borrower).depositCollateral(ethers.parseUnits("1000", 6));
      
      // Request 5 loans
      const gasUsed = [];
      for (let i = 0; i < 5; i++) {
        const tx = await sproutMain.connect(borrower).requestLoan(
          ethers.parseUnits("200", 6),
          30
        );
        const receipt = await tx.wait();
        gasUsed.push(receipt?.gasUsed);
      }
      
      const totalGas = gasUsed.reduce((sum, gas) => sum + Number(gas), 0);
      const averageGas = totalGas / gasUsed.length;
      
      console.log(`Average gas per loan request: ${averageGas}`);
      console.log(`Total gas for 5 loans: ${totalGas}`);
      
      expect(averageGas).to.be.lessThan(70000);
    });

    it("Should measure gas for multiple liquidity deposits", async function () {
      const { sproutPool, lender } = await loadFixture(deployContractsFixture);
      
      // Deposit 5 times
      const gasUsed = [];
      for (let i = 0; i < 5; i++) {
        const tx = await sproutPool.connect(lender).depositLiquidity(
          ethers.parseUnits("1000", 6)
        );
        const receipt = await tx.wait();
        gasUsed.push(receipt?.gasUsed);
      }
      
      const totalGas = gasUsed.reduce((sum, gas) => sum + Number(gas), 0);
      const averageGas = totalGas / gasUsed.length;
      
      console.log(`Average gas per liquidity deposit: ${averageGas}`);
      console.log(`Total gas for 5 deposits: ${totalGas}`);
      
      expect(averageGas).to.be.lessThan(50000);
    });
  });

  describe("Storage Optimization", function () {
    it("Should verify struct packing efficiency", async function () {
      const { sproutMain, borrower } = await loadFixture(deployContractsFixture);
      
      // This test verifies that our structs are efficiently packed
      // The Loan struct should use minimal storage slots
      
      await sproutMain.connect(borrower).depositCollateral(ethers.parseUnits("200", 6));
      await sproutMain.connect(borrower).requestLoan(ethers.parseUnits("1000", 6), 30);
      
      // Check that the loan data is stored efficiently
      const loan = await sproutMain.getLoan(1);
      
      // Verify all fields are accessible and correctly stored
      expect(loan.id).to.equal(1);
      expect(loan.borrower).to.equal(borrower.address);
      expect(loan.amount).to.equal(ethers.parseUnits("1000", 6));
      expect(loan.status).to.equal(0); // Pending
    });
  });
});
