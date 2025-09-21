import hre from "hardhat";

async function main() {
    try {
        // @ts-ignore - Hardhat runtime environment types issue
        const ethers = hre.ethers;
        
        console.log("🔧 Testing Mantle Testnet connection...");
        
        // Check network
        const network = await ethers.provider.getNetwork();
        console.log("Connected to chain ID:", network.chainId.toString());
        
        // Get signers
        const signers = await ethers.getSigners();
        if (signers.length === 0) {
            console.error("❌ No signers found. Check your PRIVATE_KEY in .env");
            return;
        }
        
        const deployer = signers[0];
        console.log("Deployer address:", deployer.address);
        
        // Check balance
        const balance = await ethers.provider.getBalance(deployer.address);
        console.log("Balance:", ethers.formatEther(balance), "MNT");
        
        if (balance === 0n) {
            console.log("⚠️ Warning: No balance in account. You'll need testnet MNT to deploy.");
            console.log("Visit https://faucet.testnet.mantle.xyz to get testnet tokens.");
        }
        
        console.log("✅ Connection test successful!");
        
    } catch (error) {
        console.error("❌ Connection test failed:");
        console.error(error);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });