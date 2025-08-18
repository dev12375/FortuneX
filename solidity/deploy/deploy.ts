import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";
import { ethers } from "hardhat";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  console.log("🎮 Starting FOMO3D contract deployment...");
  console.log("👤 Deployer:", deployer);

  // Deploy FOMO3D contract
  console.log("📄 Deploying FOMO3D contract...");
  const FOMO3D = await ethers.getContractFactory("FOMO3D");
  const fomo3d = await FOMO3D.deploy();
  await fomo3d.waitForDeployment();
  const fomo3dAddress = await fomo3d.getAddress();

  console.log(`✅ FOMO3D contract deployed at: ${fomo3dAddress}`);

  // Wait for transaction confirmation and Etherscan sync
  console.log("\n⏳ Waiting for transaction confirmation and Etherscan sync...");
  console.log("Waiting 30 seconds...");
  await new Promise(resolve => setTimeout(resolve, 30000));

  // Verify contract
  console.log("🔍 Starting contract verification...");
  
  const verifyContract = async (contractName: string, address: string, constructorArguments: any[] = []) => {
    try {
      console.log(`Verifying ${contractName} contract...`);
      await hre.run("verify:verify", {
        address: address,
        constructorArguments: constructorArguments,
      });
      console.log(`✅ ${contractName} contract verification successful!`);
      return true;
    } catch (error: any) {
      if (error.message.includes("already verified")) {
        console.log(`✅ ${contractName} contract already verified!`);
        return true;
      } else if (error.message.includes("does not have bytecode")) {
        console.log(`⏳ ${contractName} contract bytecode not yet synced to Etherscan, please verify manually later`);
        console.log(`   Address: ${address}`);
        return false;
      } else {
        console.log(`❌ ${contractName} contract verification failed:`, error.message);
        return false;
      }
    }
  };

  // Verify FOMO3D contract
  await verifyContract("FOMO3D", fomo3dAddress, []);

  console.log("\n🎉 FOMO3D deployment completed!");
  console.log("📋 Contract Information:");
  console.log("═══════════════════════════════════════");
  console.log(`🎮 FOMO3D: ${fomo3dAddress}`);
  console.log(`👤 Owner: ${deployer}`);
  console.log("\n🎯 Multi-Pool Game Rules:");
  console.log("• Anyone can create a new pool (0.1 ETH fixed stake)");
  console.log("• Only one pool can be active at a time (sequential pools)");
  console.log("• Each stake extends the pool timer by 10 minutes");
  console.log("• Last player when time runs out wins 95% of the pool");
  console.log("• 5% goes to the owner as service fee");
  console.log("• Participant data encrypted using FHEVM for privacy");
  
  console.log("\n🚀 Next Steps:");
  console.log("1. Anyone can call createPool() to start the first pool");
  console.log("2. Players can then stake using stakeInCurrentPool()");
  console.log("3. Pool automatically ends when timer expires");
  console.log("4. Winner can call claimWinnerPrize() to collect rewards");
  console.log("5. Owner can call claimOwnerFee() to collect service fee");
  
  console.log("\n📊 Privacy Features:");
  console.log("• Participant IDs are fully encrypted");
  console.log("• Players can request participation data reveal");
  console.log("• Sequential pool system ensures focused gameplay");
  
  console.log(`\n🌐 Etherscan: https://sepolia.etherscan.io/address/${fomo3dAddress}`);
};

export default func;
func.id = "deploy_fomo3d";
func.tags = ["FOMO3D"];
