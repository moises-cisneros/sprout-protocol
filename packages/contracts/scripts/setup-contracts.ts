import hre from "hardhat";

async function main() {
    // @ts-ignore - Hardhat runtime environment types issue
    const ethers = hre.ethers;
    
    const [deployer] = await ethers.getSigners();
    console.log("Setting up contracts with the account:", deployer.address);

    const balance = await ethers.provider.getBalance(deployer.address);
    console.log("Account balance:", ethers.formatEther(balance), "MNT");

    // Contract addresses (latest deployment)
    const SPROUT_MAIN_ADDRESS = "0xF17E12eCae4C5B30c4e6Dad49D6F5b7d2257395E";
    const SPROUT_POOL_ADDRESS = "0x6425c85d13C60cc67DdDBBC67Df84fce5de4764b";
    const SPROUT_REPUTATION_ADDRESS = "0xC1F5e2A8cA707Da8dF4d84BD6fa9483303CBF9f7";

    console.log("\n🔧 Connecting to deployed contracts...");

    // @ts-ignore
    const SproutMain = await hre.ethers.getContractFactory("SproutMain");
    // @ts-ignore
    const SproutPool = await hre.ethers.getContractFactory("SproutPool");
    // @ts-ignore
    const SproutReputation = await hre.ethers.getContractFactory("SproutReputation");

    const main = SproutMain.attach(SPROUT_MAIN_ADDRESS);
    const pool = SproutPool.attach(SPROUT_POOL_ADDRESS);
    const reputation = SproutReputation.attach(SPROUT_REPUTATION_ADDRESS);

    console.log("✅ Connected to contracts");

    // Add delays between transactions to avoid nonce issues
    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    try {
        // Grant operator role to main contract in pool
        console.log("\n📝 Granting operator role in Pool...");
        const OPERATOR_ROLE = await pool.OPERATOR_ROLE();
        const grantOperatorTx = await pool.grantRole(OPERATOR_ROLE, SPROUT_MAIN_ADDRESS);
        await grantOperatorTx.wait();
        console.log("✅ Operator role granted to Main contract in Pool");
        
        await delay(3000); // Wait 3 seconds

        // Grant operator role to main contract in reputation
        console.log("\n📝 Granting operator role in Reputation...");
        const grantOperatorReputationTx = await reputation.grantRole(OPERATOR_ROLE, SPROUT_MAIN_ADDRESS);
        await grantOperatorReputationTx.wait();
        console.log("✅ Operator role granted to Main contract in Reputation");

        await delay(3000); // Wait 3 seconds

        // Setup initial credit score ranges
        console.log("\n📊 Setting up credit score ranges...");
        const setupCreditRangesTx = await main.setCommissionRates(
            [300, 500, 650, 750, 800], // credit ranges
            [2000, 1500, 1000, 500, 300] // commission rates in basis points (20%, 15%, 10%, 5%, 3%)
        );
        await setupCreditRangesTx.wait();
        console.log("✅ Credit score ranges configured");

        console.log("\n🎉 Contract setup completed successfully!");

    } catch (error) {
        console.error("❌ Error during setup:", error);
        throw error;
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });