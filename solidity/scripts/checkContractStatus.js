const { ethers } = require("hardhat");

async function main() {
    // Contract address from deployment
    const contractAddress = "0x594f4e8b3691922cA28B7a87865Aae9327eB1ce9";
    
    // Get contract instance
    const FOMO3D = await ethers.getContractFactory("FOMO3D");
    const contract = FOMO3D.attach(contractAddress);
    
    console.log("🔍 Checking FOMO3D Contract Status...");
    console.log("📄 Contract Address:", contractAddress);
    console.log("");
    
    try {
        // Get game stats
        const [totalPools, currentActivePool, contractBalance] = await contract.getGameStats();
        
        console.log("📊 Game Statistics:");
        console.log("• Total Pools Created:", totalPools.toString());
        console.log("• Current Active Pool:", currentActivePool.toString());
        console.log("• Contract Balance:", ethers.formatEther(contractBalance), "ETH");
        console.log("");
        
        // Check if new pool can be created
        const canCreate = await contract.canCreateNewPool();
        console.log("🆕 Can Create New Pool:", canCreate ? "✅ YES" : "❌ NO");
        console.log("");
        
        // If there's an active pool, get its details
        if (currentActivePool > 0) {
            try {
                const currentPool = await contract.getCurrentPool();
                const now = Math.floor(Date.now() / 1000);
                const timeLeft = Math.max(0, Number(currentPool.endTime) - now);
                
                console.log("🎮 Current Active Pool Details:");
                console.log("• Pool ID:", currentPool.poolId.toString());
                console.log("• Creator:", currentPool.creator);
                console.log("• Total Prize:", ethers.formatEther(currentPool.totalPrize), "ETH");
                console.log("• Last Player:", currentPool.lastPlayer);
                console.log("• Participants:", currentPool.participants.toString());
                console.log("• Is Active:", currentPool.isActive);
                console.log("• Is Finalized:", currentPool.isFinalized);
                console.log("• End Time:", new Date(Number(currentPool.endTime) * 1000).toLocaleString());
                console.log("• Time Left:", Math.floor(timeLeft / 60), "minutes", timeLeft % 60, "seconds");
                
                if (timeLeft > 0) {
                    console.log("");
                    console.log("⏰ Pool is still active! You need to wait until the countdown ends.");
                    console.log("⏰ Or stake 0.1 ETH to extend the time and become the last player!");
                } else {
                    console.log("");
                    console.log("⏰ Pool has ended! Someone can finalize it or create a new pool.");
                }
                
            } catch (error) {
                console.log("❌ Error getting current pool details:", error.message);
            }
        } else {
            console.log("🎮 No active pool found. You can create the first pool!");
        }
        
    } catch (error) {
        console.error("❌ Error checking contract status:", error.message);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
