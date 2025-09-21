import { ethers } from "hardhat";
import { Contract } from "ethers";

async function main() {
  console.log("Starting Sprout Protocol deployment...");

  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)));

  // Deploy MockUSDT (for testing)
  console.log("\n1. Deploying MockUSDT...");
  const MockUSDTFactory = await ethers.getContractFactory("MockUSDT");
  const mockUSDT = await MockUSDTFactory.deploy();
  await mockUSDT.waitForDeployment();
  const mockUSDTAddress = await mockUSDT.getAddress();
  console.log("MockUSDT deployed to:", mockUSDTAddress);

  // Deploy SproutReputation
  console.log("\n2. Deploying SproutReputation...");
  const SproutReputationFactory = await ethers.getContractFactory("SproutReputation");
  const sproutReputation = await SproutReputationFactory.deploy(
    ethers.ZeroAddress, // Will be set later
    deployer.address // Celestia address (using deployer for now)
  );
  await sproutReputation.waitForDeployment();
  const reputationAddress = await sproutReputation.getAddress();
  console.log("SproutReputation deployed to:", reputationAddress);

  // Deploy SproutPool
  console.log("\n3. Deploying SproutPool...");
  const SproutPoolFactory = await ethers.getContractFactory("SproutPool");
  const sproutPool = await SproutPoolFactory.deploy(
    mockUSDTAddress,
    ethers.ZeroAddress // Will be set later
  );
  await sproutPool.waitForDeployment();
  const poolAddress = await sproutPool.getAddress();
  console.log("SproutPool deployed to:", poolAddress);

  // Deploy SproutMain
  console.log("\n4. Deploying SproutMain...");
  const SproutMainFactory = await ethers.getContractFactory("SproutMain");
  const sproutMain = await SproutMainFactory.deploy(
    mockUSDTAddress,
    poolAddress,
    reputationAddress
  );
  await sproutMain.waitForDeployment();
  const mainAddress = await sproutMain.getAddress();
  console.log("SproutMain deployed to:", mainAddress);

  // Set up contract relationships
  console.log("\n5. Setting up contract relationships...");
  
  // Set main contract in pool
  const setPoolTx = await sproutPool.setMainContract(mainAddress);
  await setPoolTx.wait();
  console.log("✓ Pool main contract set");

  // Set main contract in reputation
  const setReputationTx = await sproutReputation.setMainContract(mainAddress);
  await setReputationTx.wait();
  console.log("✓ Reputation main contract set");

  // Set Celestia contract in reputation
  const setCelestiaTx = await sproutReputation.setCelestiaContract(deployer.address);
  await setCelestiaTx.wait();
  console.log("✓ Celestia contract set");

  // Grant operator role to deployer
  const operatorRole = await sproutMain.OPERATOR_ROLE();
  const grantOperatorTx = await sproutMain.grantRole(operatorRole, deployer.address);
  await grantOperatorTx.wait();
  console.log("✓ Operator role granted to deployer");

  // Verify deployments
  console.log("\n6. Verifying deployments...");
  
  const usdtAddress = await sproutMain.usdtToken();
  const poolContractAddress = await sproutMain.poolContract();
  const reputationContractAddress = await sproutMain.reputationContract();
  
  console.log("✓ USDT Token:", usdtAddress);
  console.log("✓ Pool Contract:", poolContractAddress);
  console.log("✓ Reputation Contract:", reputationContractAddress);

  // Display contract addresses
  console.log("\n" + "=".repeat(50));
  console.log("DEPLOYMENT SUMMARY");
  console.log("=".repeat(50));
  console.log("Network:", await ethers.provider.getNetwork().then(n => n.name));
  console.log("Deployer:", deployer.address);
  console.log("");
  console.log("Contract Addresses:");
  console.log("├── MockUSDT:", mockUSDTAddress);
  console.log("├── SproutMain:", mainAddress);
  console.log("├── SproutPool:", poolAddress);
  console.log("└── SproutReputation:", reputationAddress);
  console.log("");
  console.log("Next Steps:");
  console.log("1. Verify contracts on block explorer");
  console.log("2. Set up frontend integration");
  console.log("3. Configure real USDT token address");
  console.log("4. Set up Celestia integration");
  console.log("5. Deploy to mainnet when ready");
  console.log("=".repeat(50));

  // Save deployment info
  const deploymentInfo = {
    network: await ethers.provider.getNetwork().then(n => n.name),
    chainId: await ethers.provider.getNetwork().then(n => n.chainId),
    deployer: deployer.address,
    contracts: {
      MockUSDT: mockUSDTAddress,
      SproutMain: mainAddress,
      SproutPool: poolAddress,
      SproutReputation: reputationAddress
    },
    timestamp: new Date().toISOString()
  };

  // Write to file (you might want to save this to a JSON file)
  console.log("\nDeployment info saved to memory");
  
  return deploymentInfo;
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
