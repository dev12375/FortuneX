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
  console.log("\n🎯 Game Rules:");
  console.log("• Players place encrypted bets (minimum 0.01 ETH)");
  console.log("• Each bet extends the game by 10 minutes");
  console.log("• Last player when time runs out wins 95% of the prize pool");
  console.log("• 5% goes to the deployer as service fee");
  console.log("• All bet amounts are encrypted using FHEVM for privacy");
  
  console.log("\n🚀 Next Steps:");
  console.log("1. Call startGame() to begin the first round");
  console.log("2. Players can then place bets using placeBet()");
  console.log("3. Game automatically ends when timer expires");
  console.log("4. Anyone can call endGame() to finalize and distribute prizes");
  
  console.log("\n📊 Privacy Features:");
  console.log("• Bet amounts are fully encrypted");
  console.log("• Players can reveal their total bets for leaderboard");
  console.log("• ZK proofs ensure bet validity");
  
  console.log(`\n🌐 Etherscan: https://sepolia.etherscan.io/address/${fomo3dAddress}`);
};

export default func;
func.id = "deploy_fomo3d";
func.tags = ["FOMO3D"];
