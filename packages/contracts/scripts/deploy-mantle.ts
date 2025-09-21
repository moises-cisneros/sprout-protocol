import hre from "hardhat";

async function main() {
    // @ts-ignore - Hardhat runtime environment types issue
    const ethers = hre.ethers;
    
    const [deployer] = await ethers.getSigners();
    console.log("Deploying contracts with the account:", deployer.address);

    const balance = await ethers.provider.getBalance(deployer.address);
    console.log("Account balance:", ethers.formatEther(balance), "MNT");

    // USDT Token address on Mantle Testnet
    const USDT_ADDRESS = process.env.USDT_ADDRESS_MANTLE || "0x201EBa5CC46D216Ce6DC03F6a759e8E766e956aE";
    
    console.log("USDT Token Address:", USDT_ADDRESS);

    // Deploy SproutReputation first
    console.log("\n🚀 Deploying SproutReputation...");
    // @ts-ignore - Hardhat runtime environment types issue
    const SproutReputation = await hre.ethers.getContractFactory("SproutReputation");
    const reputation = await SproutReputation.deploy(
        deployer.address, // admin
        "0x0000000000000000000000000000000000000000" // celestia contract (will be set later)
    );
    await reputation.waitForDeployment();
    const reputationAddress = await reputation.getAddress();
    console.log("✅ SproutReputation deployed to:", reputationAddress);

    // Deploy SproutPool
    console.log("\n🚀 Deploying SproutPool...");
    // @ts-ignore
    const SproutPool = await hre.ethers.getContractFactory("SproutPool");
    const pool = await SproutPool.deploy(
        USDT_ADDRESS,
        "0x0000000000000000000000000000000000000000" // main contract (will be set later)
    );
    await pool.waitForDeployment();
    const poolAddress = await pool.getAddress();
    console.log("✅ SproutPool deployed to:", poolAddress);

    // Deploy SproutMain
    console.log("\n🚀 Deploying SproutMain...");
    // @ts-ignore
    const SproutMain = await hre.ethers.getContractFactory("SproutMain");
    const main = await SproutMain.deploy(
        USDT_ADDRESS,
        poolAddress,
        reputationAddress
    );
    await main.waitForDeployment();
    const mainAddress = await main.getAddress();
    console.log("✅ SproutMain deployed to:", mainAddress);

    // Set cross-contract references
    console.log("\n🔧 Setting up contract relationships...");
    
    // Set main contract in pool
    const setMainTx = await pool.setMainContract(mainAddress);
    await setMainTx.wait();
    console.log("✅ Main contract set in Pool");

    // Set main contract in reputation
    const setMainInReputationTx = await reputation.setMainContract(mainAddress);
    await setMainInReputationTx.wait();
    console.log("✅ Main contract set in Reputation");

    // Grant operator role to main contract in pool
    const OPERATOR_ROLE = await pool.OPERATOR_ROLE();
    const grantOperatorTx = await pool.grantRole(OPERATOR_ROLE, mainAddress);
    await grantOperatorTx.wait();
    console.log("✅ Operator role granted to Main contract in Pool");

    // Grant operator role to main contract in reputation
    const grantOperatorReputationTx = await reputation.grantRole(OPERATOR_ROLE, mainAddress);
    await grantOperatorReputationTx.wait();
    console.log("✅ Operator role granted to Main contract in Reputation");

    // Setup initial credit score ranges
    console.log("\n📊 Setting up credit score ranges...");
    const setupCreditRangesTx = await main.setupCreditRanges(
        [300, 500, 650, 750], // credit ranges
        [2000, 1500, 1000, 500] // commission rates in basis points (20%, 15%, 10%, 5%)
    );
    await setupCreditRangesTx.wait();
    console.log("✅ Credit score ranges configured");

    console.log("\n🎉 All contracts deployed successfully!");
    console.log("\n📋 Contract Addresses:");
    console.log("USDT Token:", USDT_ADDRESS);
    console.log("SproutMain:", mainAddress);
    console.log("SproutPool:", poolAddress);
    console.log("SproutReputation:", reputationAddress);

    console.log("\n📝 Environment Variables for .env:");
    console.log(`SPROUT_MAIN_ADDRESS=${mainAddress}`);
    console.log(`SPROUT_POOL_ADDRESS=${poolAddress}`);
    console.log(`SPROUT_REPUTATION_ADDRESS=${reputationAddress}`);
    console.log(`USDT_ADDRESS_MANTLE=${USDT_ADDRESS}`);

    // Verify contracts on explorer (optional)
    if (process.env.MANTLE_EXPLORER_API_KEY) {
        console.log("\n🔍 Verifying contracts...");
        try {
            await new Promise(resolve => setTimeout(resolve, 30000)); // Wait 30 seconds
            
            // Verify SproutReputation
            await hre.run("verify:verify", {
                address: reputationAddress,
                constructorArguments: [deployer.address, "0x0000000000000000000000000000000000000000"],
            });
            
            // Verify SproutPool
            await hre.run("verify:verify", {
                address: poolAddress,
                constructorArguments: [USDT_ADDRESS, "0x0000000000000000000000000000000000000000"],
            });
            
            // Verify SproutMain
            await hre.run("verify:verify", {
                address: mainAddress,
                constructorArguments: [USDT_ADDRESS, poolAddress, reputationAddress],
            });
            
            console.log("✅ All contracts verified!");
        } catch (error) {
            console.log("⚠️ Verification failed:", error);
        }
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });