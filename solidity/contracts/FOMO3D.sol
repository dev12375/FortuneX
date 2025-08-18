// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint64, externalEuint64, ebool, externalEbool} from "@fhevm/solidity/lib/FHE.sol";
import {SepoliaConfig} from "@fhevm/solidity/config/ZamaConfig.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title FOMO3D - A Privacy-First Multi-Pool Last Player Wins Game
 * @notice Multiple sequential pools where players can stake 0.1 ETH to extend time
 * @dev Using Zama's FHEVM for encrypted participant tracking while keeping stakes transparent
 *      Last player wins 95% of the pool, 5% goes to the owner
 */
contract FOMO3D is SepoliaConfig, Ownable, ReentrancyGuard {
    // ============================
    // Constants
    // ============================
    
    uint256 public constant ROUND_DURATION = 10 minutes; // 10 minutes extension per stake
    uint256 public constant STAKE_AMOUNT = 0.1 ether; // Fixed stake amount
    uint256 public constant PRIZE_PERCENTAGE = 95; // 95% to winner
    uint256 public constant FEE_PERCENTAGE = 5; // 5% to owner
    uint256 public constant INITIAL_POOL_DURATION = 30 minutes; // Initial duration for new pools
    
    // ============================
    // State Variables
    // ============================
    
    uint256 public totalPools; // Total number of pools created
    uint256 public currentActivePool; // Currently active pool ID
    
    // ============================
    // Data Structures
    // ============================
    
    struct Pool {
        uint256 poolId;
        address creator;
        uint256 totalPrize;
        address lastPlayer;
        uint256 endTime;
        uint256 participants;
        bool isActive;
        bool isFinalized;
        address winner;
        uint256 createdAt;
    }
    
    struct PlayerParticipation {
        address player;
        uint256 timestamp;
        euint64 encryptedParticipantId; // Encrypted participant identifier for privacy
    }
    
    // ============================
    // Storage Mappings
    // ============================
    
    mapping(uint256 => Pool) public pools; // poolId => Pool
    mapping(uint256 => PlayerParticipation[]) public poolParticipations; // poolId => participations
    mapping(uint256 => mapping(address => bool)) public hasParticipated; // poolId => player => participated
    mapping(uint256 => mapping(address => euint64)) public encryptedParticipations; // poolId => player => encrypted data
    
    // For revealing encrypted data
    mapping(uint256 => mapping(address => uint256)) public revealedParticipations;
    
    // ============================
    // Events
    // ============================
    
    event PoolCreated(uint256 indexed poolId, address indexed creator, uint256 endTime);
    event PlayerStaked(uint256 indexed poolId, address indexed player, uint256 newEndTime);
    event PoolFinalized(uint256 indexed poolId, address indexed winner, uint256 prizeAmount);
    event PrizesClaimed(uint256 indexed poolId, address indexed winner, uint256 amount);
    event OwnerFeeClaimed(uint256 indexed poolId, uint256 amount);
    
    // ============================
    // Modifiers
    // ============================
    
    modifier poolExists(uint256 poolId) {
        require(poolId > 0 && poolId <= totalPools, "Pool does not exist");
        _;
    }
    
    modifier poolActive(uint256 poolId) {
        require(pools[poolId].isActive, "Pool is not active");
        require(block.timestamp < pools[poolId].endTime, "Pool has ended");
        _;
    }
    
    modifier poolEnded(uint256 poolId) {
        require(block.timestamp >= pools[poolId].endTime, "Pool has not ended yet");
        _;
    }
    
    // ============================
    // Constructor
    // ============================
    
    constructor() Ownable(msg.sender) {
        // Initialize with pool 0 as placeholder
        totalPools = 0;
        currentActivePool = 0;
    }
    
    // ============================
    // Pool Management Functions
    // ============================
    
    /**
     * @notice Create a new pool (only if previous pool has ended)
     * @dev Anyone can create a pool, but only if the previous one has ended
     */
    function createPool() external payable nonReentrant {
        // Check if there's an active pool that hasn't ended
        if (currentActivePool > 0) {
            require(
                block.timestamp >= pools[currentActivePool].endTime,
                "Previous pool is still active"
            );
            
            // Finalize previous pool if not already done
            if (!pools[currentActivePool].isFinalized) {
                _finalizePool(currentActivePool);
            }
        }
        
        // Require minimum stake to create pool
        require(msg.value >= STAKE_AMOUNT, "Must stake minimum amount to create pool");
        
        // Create new pool
        totalPools++;
        uint256 newPoolId = totalPools;
        
        pools[newPoolId] = Pool({
            poolId: newPoolId,
            creator: msg.sender,
            totalPrize: msg.value,
            lastPlayer: msg.sender,
            endTime: block.timestamp + INITIAL_POOL_DURATION,
            participants: 1,
            isActive: true,
            isFinalized: false,
            winner: address(0),
            createdAt: block.timestamp
        });
        
        currentActivePool = newPoolId;
        
        // Record creator's participation with encrypted data
        euint64 encryptedId = FHE.asEuint64(1); // First participant
        encryptedParticipations[newPoolId][msg.sender] = encryptedId;
        hasParticipated[newPoolId][msg.sender] = true;
        
        poolParticipations[newPoolId].push(PlayerParticipation({
            player: msg.sender,
            timestamp: block.timestamp,
            encryptedParticipantId: encryptedId
        }));
        
        emit PoolCreated(newPoolId, msg.sender, pools[newPoolId].endTime);
        emit PlayerStaked(newPoolId, msg.sender, pools[newPoolId].endTime);
    }
    
    /**
     * @notice Stake ETH to extend the current active pool
     * @dev Stakes exactly 0.1 ETH and extends time by 10 minutes
     */
    function stakeInCurrentPool() external payable nonReentrant poolActive(currentActivePool) {
        require(msg.value == STAKE_AMOUNT, "Must stake exactly 0.1 ETH");
        require(currentActivePool > 0, "No active pool");
        
        Pool storage pool = pools[currentActivePool];
        
        // Update pool state
        pool.totalPrize += msg.value;
        pool.lastPlayer = msg.sender;
        pool.endTime += ROUND_DURATION; // Extend by 10 minutes
        
        // Update participant count and encrypted data
        if (!hasParticipated[currentActivePool][msg.sender]) {
            pool.participants++;
            hasParticipated[currentActivePool][msg.sender] = true;
            
            // Create encrypted participant ID
            euint64 encryptedId = FHE.asEuint64(uint64(pool.participants));
            encryptedParticipations[currentActivePool][msg.sender] = encryptedId;
            
            poolParticipations[currentActivePool].push(PlayerParticipation({
                player: msg.sender,
                timestamp: block.timestamp,
                encryptedParticipantId: encryptedId
            }));
        }
        
        emit PlayerStaked(currentActivePool, msg.sender, pool.endTime);
    }
    
    /**
     * @notice Finalize a pool that has ended
     * @param poolId The pool to finalize
     */
    function finalizePool(uint256 poolId) external poolExists(poolId) poolEnded(poolId) {
        require(!pools[poolId].isFinalized, "Pool already finalized");
        _finalizePool(poolId);
    }
    
    /**
     * @notice Internal function to finalize a pool
     * @param poolId The pool to finalize
     */
    function _finalizePool(uint256 poolId) internal {
        Pool storage pool = pools[poolId];
        
        pool.isActive = false;
        pool.isFinalized = true;
        pool.winner = pool.lastPlayer;
        
        emit PoolFinalized(poolId, pool.winner, pool.totalPrize);
    }
    
    // ============================
    // Prize Claiming Functions
    // ============================
    
    /**
     * @notice Winner claims their prize (95% of pool)
     * @param poolId The pool to claim from
     */
    function claimWinnerPrize(uint256 poolId) external nonReentrant poolExists(poolId) {
        Pool storage pool = pools[poolId];
        require(pool.isFinalized, "Pool not finalized");
        require(msg.sender == pool.winner, "Only winner can claim");
        require(pool.totalPrize > 0, "No prize to claim");
        
        uint256 winnerAmount = (pool.totalPrize * PRIZE_PERCENTAGE) / 100;
        pool.totalPrize = 0; // Prevent re-entrancy
        
        (bool success, ) = payable(msg.sender).call{value: winnerAmount}("");
        require(success, "Prize transfer failed");
        
        emit PrizesClaimed(poolId, msg.sender, winnerAmount);
    }
    
    /**
     * @notice Owner claims their fee (5% of pool)
     * @param poolId The pool to claim from
     */
    function claimOwnerFee(uint256 poolId) external nonReentrant onlyOwner poolExists(poolId) {
        Pool storage pool = pools[poolId];
        require(pool.isFinalized, "Pool not finalized");
        
        uint256 feeAmount = (pool.totalPrize * FEE_PERCENTAGE) / 100;
        require(feeAmount > 0, "No fee to claim");
        
        (bool success, ) = payable(owner()).call{value: feeAmount}("");
        require(success, "Fee transfer failed");
        
        emit OwnerFeeClaimed(poolId, feeAmount);
    }
    
    // ============================
    // Privacy Functions (FHEVM)
    // ============================
    
    /**
     * @notice Request decryption of a player's encrypted participation data
     * @param poolId The pool ID
     * @param player The player address
     * @return The request ID for the decryption
     */
    function requestParticipationReveal(uint256 poolId, address player) 
        external 
        poolExists(poolId) 
        returns (uint256) 
    {
        require(
            msg.sender == player || msg.sender == owner() || pools[poolId].isFinalized,
            "Not authorized to reveal this data"
        );
        
        euint64 encryptedData = encryptedParticipations[poolId][player];
        require(FHE.isInitialized(encryptedData), "No encrypted data for this player");
        
        // Prepare ciphertext array for decryption
        bytes32[] memory cipherTexts = new bytes32[](1);
        cipherTexts[0] = FHE.toBytes32(encryptedData);
        
        // Send decryption request
        return FHE.requestDecryption(cipherTexts, this.callbackRevealParticipation.selector);
    }
    
    /**
     * @notice Callback function for decryption results
     * @param requestId The decryption request ID
     * @param decryptedValue The decrypted value
     * @param signatures The signatures from the oracle
     */
    function callbackRevealParticipation(
        uint256 requestId,
        uint64 decryptedValue,
        bytes[] memory signatures
    ) external {
        FHE.checkSignatures(requestId, signatures);
        
        // Store the revealed participation data
        // Note: This is a simplified callback - in production you'd want to map requestId to poolId/player
        // For now, we'll store it in a general mapping
        revealedParticipations[requestId][msg.sender] = decryptedValue;
    }
    
    // ============================
    // View Functions
    // ============================
    
    /**
     * @notice Get pool information
     * @param poolId The pool ID to query
     * @return Pool struct with all pool data
     */
    function getPool(uint256 poolId) external view poolExists(poolId) returns (Pool memory) {
        return pools[poolId];
    }
    
    /**
     * @notice Get current active pool information
     * @return Pool struct of the current active pool
     */
    function getCurrentPool() external view returns (Pool memory) {
        require(currentActivePool > 0, "No active pool");
        return pools[currentActivePool];
    }
    
    /**
     * @notice Get all pool IDs
     * @return Array of all pool IDs
     */
    function getAllPoolIds() external view returns (uint256[] memory) {
        uint256[] memory poolIds = new uint256[](totalPools);
        for (uint256 i = 1; i <= totalPools; i++) {
            poolIds[i - 1] = i;
        }
        return poolIds;
    }
    
    /**
     * @notice Check if a pool can be created (previous pool has ended)
     * @return True if a new pool can be created
     */
    function canCreateNewPool() external view returns (bool) {
        if (currentActivePool == 0) return true;
        return block.timestamp >= pools[currentActivePool].endTime;
    }
    
    /**
     * @notice Get participation count for a pool
     * @param poolId The pool ID
     * @return Number of participations in the pool
     */
    function getParticipationCount(uint256 poolId) external view poolExists(poolId) returns (uint256) {
        return poolParticipations[poolId].length;
    }
    
    /**
     * @notice Check if a player has participated in a pool
     * @param poolId The pool ID
     * @param player The player address
     * @return True if the player has participated
     */
    function playerHasParticipated(uint256 poolId, address player) 
        external 
        view 
        poolExists(poolId) 
        returns (bool) 
    {
        return hasParticipated[poolId][player];
    }
    
    // ============================
    // Utility Functions
    // ============================
    
    /**
     * @notice Calculate winner prize for a pool
     * @param poolId The pool ID
     * @return The amount the winner would receive
     */
    function calculateWinnerPrize(uint256 poolId) external view poolExists(poolId) returns (uint256) {
        return (pools[poolId].totalPrize * PRIZE_PERCENTAGE) / 100;
    }
    
    /**
     * @notice Calculate owner fee for a pool
     * @param poolId The pool ID
     * @return The amount the owner would receive
     */
    function calculateOwnerFee(uint256 poolId) external view poolExists(poolId) returns (uint256) {
        return (pools[poolId].totalPrize * FEE_PERCENTAGE) / 100;
    }
    
    // ============================
    // Emergency Functions
    // ============================
    
    /**
     * @notice Emergency function to withdraw stuck funds (only owner)
     * @dev Only callable if contract has been inactive for a long time
     */
    function emergencyWithdraw() external onlyOwner {
        require(
            currentActivePool == 0 || 
            (pools[currentActivePool].isFinalized && block.timestamp > pools[currentActivePool].endTime + 30 days),
            "Cannot emergency withdraw while pools are active"
        );
        
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");
        
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "Emergency withdrawal failed");
    }
    
    // ============================
    // Contract Info
    // ============================
    
    /**
     * @notice Get contract balance
     * @return Current contract balance
     */
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }
    
    /**
     * @notice Get game statistics
     * @return totalPools, currentActivePool, contractBalance
     */
    function getGameStats() external view returns (uint256, uint256, uint256) {
        return (totalPools, currentActivePool, address(this).balance);
    }
}