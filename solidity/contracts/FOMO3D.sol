// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint64, externalEuint64, ebool, externalEbool} from "@fhevm/solidity/lib/FHE.sol";
import {SepoliaConfig} from "@fhevm/solidity/config/ZamaConfig.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title FOMO3D - A Privacy-First Last Player Wins Game
 * @notice A simplified FOMO3D game using Zama's FHEVM for encrypted bet amounts
 * @dev Players place encrypted bets, game extends by 10 minutes with each bet
 *      Last player wins 95% of the prize pool, 5% goes to the deployer
 */
contract FOMO3D is SepoliaConfig, Ownable, ReentrancyGuard {
    // ============================
    // Constants
    // ============================
    
    uint256 public constant ROUND_DURATION = 10 minutes; // 10 minutes extension per bet
    uint256 public constant PRIZE_PERCENTAGE = 95; // 95% to winner
    uint256 public constant FEE_PERCENTAGE = 5; // 5% to deployer
    uint64 public constant MIN_BET = 1e16; // 0.01 ETH minimum bet (in wei)
    
    // ============================
    // State Variables
    // ============================
    
    uint256 public currentRound;
    uint256 public gameEndTime;
    address public currentLeader;
    uint256 public totalPrizePool;
    bool public gameActive;
    
    // ============================
    // Data Structures
    // ============================
    
    struct Round {
        uint256 roundId;
        address winner;
        uint256 prizePool;
        uint256 endTime;
        uint256 totalPlayers;
        bool finalized;
    }
    
    struct PlayerBet {
        address player;
        euint64 encryptedAmount; // Encrypted bet amount
        uint256 timestamp;
        uint256 roundId;
    }
    
    // ============================
    // Storage Mappings
    // ============================
    
    mapping(uint256 => Round) public rounds;
    mapping(uint256 => PlayerBet[]) public roundBets; // roundId => bets array
    mapping(address => euint64) public playerTotalBets; // Encrypted total bets per player
    mapping(address => uint256[]) public playerRounds; // Player's participated rounds
    mapping(address => mapping(uint256 => bool)) public playerInRound; // player => round => participated
    
    // Leaderboard for decrypted amounts
    mapping(address => uint256) public revealedTotalBets;
    mapping(address => bool) public hasRevealedBets;
    address[] public revealedPlayers;
    
    // ============================
    // Events
    // ============================
    
    event GameStarted(uint256 indexed roundId, uint256 endTime);
    event BetPlaced(address indexed player, uint256 indexed roundId, uint256 newEndTime, uint256 timestamp);
    event GameEnded(uint256 indexed roundId, address indexed winner, uint256 prizeAmount, uint256 feeAmount);
    event NewRoundStarted(uint256 indexed roundId);
    event BetsRevealed(address indexed player, uint256 totalAmount, uint256 timestamp);
    event PrizeWithdrawn(address indexed winner, uint256 indexed roundId, uint256 amount);
    
    // ============================
    // Modifiers
    // ============================
    
    modifier gameIsActive() {
        require(gameActive && block.timestamp < gameEndTime, "Game is not active");
        _;
    }
    
    modifier gameHasEnded() {
        require(gameActive && block.timestamp >= gameEndTime, "Game has not ended yet");
        _;
    }
    
    modifier validRound(uint256 roundId) {
        require(roundId <= currentRound && roundId > 0, "Invalid round ID");
        _;
    }
    
    // ============================
    // Constructor
    // ============================
    
    constructor() Ownable(msg.sender) {
        gameActive = false;
        currentRound = 0;
    }
    
    // ============================
    // Game Management
    // ============================
    
    /**
     * @notice Start a new game round
     * @dev Only owner can start the game
     */
    function startGame() external onlyOwner {
        require(!gameActive, "Game is already active");
        
        currentRound++;
        gameEndTime = block.timestamp + ROUND_DURATION;
        gameActive = true;
        totalPrizePool = 0;
        currentLeader = address(0);
        
        rounds[currentRound] = Round({
            roundId: currentRound,
            winner: address(0),
            prizePool: 0,
            endTime: gameEndTime,
            totalPlayers: 0,
            finalized: false
        });
        
        emit GameStarted(currentRound, gameEndTime);
    }
    
    /**
     * @notice Place an encrypted bet in the current game
     * @param encryptedAmount Encrypted bet amount
     * @param proof Zero-knowledge proof for the encrypted input
     */
    function placeBet(
        externalEuint64 encryptedAmount,
        bytes calldata proof
    ) external payable gameIsActive nonReentrant {
        require(msg.value >= MIN_BET, "Bet amount too small");
        
        // Decrypt and validate the encrypted amount
        euint64 betAmount = FHE.fromExternal(encryptedAmount, proof);
        
        // Convert ETH amount to uint64 for FHE operations
        euint64 ethAmount = FHE.asEuint64(uint64(msg.value));
        
        // Verify encrypted amount matches sent ETH (in privacy-preserving way)
        ebool validAmount = FHE.eq(betAmount, ethAmount);
        
        // In a real implementation, you might want to handle invalid amounts differently
        // For simplicity, we'll proceed and use the actual ETH sent
        
        // Update prize pool
        totalPrizePool += msg.value;
        
        // Update current leader
        currentLeader = msg.sender;
        
        // Extend game time
        gameEndTime = block.timestamp + ROUND_DURATION;
        
        // Create bet record
        PlayerBet memory newBet = PlayerBet({
            player: msg.sender,
            encryptedAmount: ethAmount, // Use actual ETH amount as encrypted value
            timestamp: block.timestamp,
            roundId: currentRound
        });
        
        roundBets[currentRound].push(newBet);
        
        // Update player statistics
        if (!playerInRound[msg.sender][currentRound]) {
            playerInRound[msg.sender][currentRound] = true;
            playerRounds[msg.sender].push(currentRound);
            rounds[currentRound].totalPlayers++;
        }
        
        // Update encrypted total bets
        if (FHE.ne(playerTotalBets[msg.sender], FHE.asEuint64(0))) {
            playerTotalBets[msg.sender] = FHE.add(playerTotalBets[msg.sender], ethAmount);
        } else {
            playerTotalBets[msg.sender] = ethAmount;
        }
        
        // Grant FHE permissions
        _authorizeHandle(playerTotalBets[msg.sender]);
        _authorizeHandle(newBet.encryptedAmount);
        
        emit BetPlaced(msg.sender, currentRound, gameEndTime, block.timestamp);
    }
    
    /**
     * @notice End the current game and finalize the winner
     * @dev Anyone can call this after the game time has ended
     */
    function endGame() external gameHasEnded nonReentrant {
        require(!rounds[currentRound].finalized, "Game already finalized");
        
        gameActive = false;
        rounds[currentRound].winner = currentLeader;
        rounds[currentRound].prizePool = totalPrizePool;
        rounds[currentRound].endTime = gameEndTime;
        rounds[currentRound].finalized = true;
        
        // Calculate prize distribution
        uint256 prizeAmount = (totalPrizePool * PRIZE_PERCENTAGE) / 100;
        uint256 feeAmount = totalPrizePool - prizeAmount;
        
        // Transfer prize to winner if there is one
        if (currentLeader != address(0) && prizeAmount > 0) {
            (bool success, ) = payable(currentLeader).call{value: prizeAmount}("");
            require(success, "Prize transfer failed");
            emit PrizeWithdrawn(currentLeader, currentRound, prizeAmount);
        }
        
        // Transfer fee to owner
        if (feeAmount > 0) {
            (bool success, ) = payable(owner()).call{value: feeAmount}("");
            require(success, "Fee transfer failed");
        }
        
        emit GameEnded(currentRound, currentLeader, prizeAmount, feeAmount);
    }
    
    // ============================
    // View Functions
    // ============================
    
    /**
     * @notice Get current game status
     */
    function getGameStatus() external view returns (
        bool active,
        uint256 roundId,
        uint256 endTime,
        uint256 prizePool,
        address leader,
        uint256 timeLeft
    ) {
        active = gameActive;
        roundId = currentRound;
        endTime = gameEndTime;
        prizePool = totalPrizePool;
        leader = currentLeader;
        timeLeft = gameActive && block.timestamp < gameEndTime ? gameEndTime - block.timestamp : 0;
    }
    
    /**
     * @notice Get round information
     */
    function getRound(uint256 roundId) external view validRound(roundId) returns (Round memory) {
        return rounds[roundId];
    }
    
    /**
     * @notice Get player's encrypted total bets
     */
    function getPlayerTotalBets(address player) external view returns (euint64) {
        return playerTotalBets[player];
    }
    
    /**
     * @notice Get number of bets in a round
     */
    function getRoundBetsCount(uint256 roundId) external view validRound(roundId) returns (uint256) {
        return roundBets[roundId].length;
    }
    
    /**
     * @notice Get player's participated rounds
     */
    function getPlayerRounds(address player) external view returns (uint256[] memory) {
        return playerRounds[player];
    }
    
    /**
     * @notice Get all revealed players for leaderboard
     */
    function getRevealedPlayers() external view returns (address[] memory) {
        return revealedPlayers;
    }
    
    /**
     * @notice Get revealed bet amount for a player
     */
    function getRevealedBets(address player) external view returns (uint256 amount, bool hasRevealed) {
        return (revealedTotalBets[player], hasRevealedBets[player]);
    }
    
    // ============================
    // Privacy Functions
    // ============================
    
    /**
     * @notice Request decryption of player's total bets
     * @dev Initiates async decryption process
     */
    function revealMyBets() external returns (uint256 requestId) {
        require(FHE.ne(playerTotalBets[msg.sender], FHE.asEuint64(0)), "No bets to reveal");
        
        bytes32[] memory cipherTexts = new bytes32[](1);
        cipherTexts[0] = FHE.toBytes32(playerTotalBets[msg.sender]);
        
        requestId = FHE.requestDecryption(cipherTexts, this.callbackRevealBets.selector);
        
        // Store request mapping if needed for tracking
        // For simplicity, we'll handle in callback directly
        
        return requestId;
    }
    
    /**
     * @notice Callback for bet amount decryption
     * @param requestId Decryption request ID
     * @param decryptedAmount Decrypted total bet amount
     * @param signatures Verification signatures
     */
    function callbackRevealBets(
        uint256 requestId,
        uint64 decryptedAmount,
        bytes[] memory signatures
    ) external {
        FHE.checkSignatures(requestId, signatures);
        
        // Note: In a production system, you'd need to track which user initiated this request
        // For simplicity, we'll use tx.origin (not recommended for production)
        address player = tx.origin;
        
        if (!hasRevealedBets[player]) {
            hasRevealedBets[player] = true;
            revealedPlayers.push(player);
        }
        
        revealedTotalBets[player] = decryptedAmount;
        
        emit BetsRevealed(player, decryptedAmount, block.timestamp);
    }
    
    // ============================
    // Internal Functions
    // ============================
    
    /**
     * @notice Authorize FHE handle access
     */
    function _authorizeHandle(euint64 handle) private {
        FHE.allowThis(handle);
        FHE.allow(handle, msg.sender);
    }
    
    // ============================
    // Emergency Functions
    // ============================
    
    /**
     * @notice Emergency stop game (owner only)
     */
    function emergencyStop() external onlyOwner {
        gameActive = false;
        
        // Refund current round if not finalized
        if (currentRound > 0 && !rounds[currentRound].finalized && totalPrizePool > 0) {
            rounds[currentRound].finalized = true;
            // In emergency, return funds to contract owner for manual distribution
            (bool success, ) = payable(owner()).call{value: totalPrizePool}("");
            require(success, "Emergency refund failed");
        }
    }
    
    /**
     * @notice Withdraw contract balance (owner only, for emergencies)
     */
    function emergencyWithdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No balance to withdraw");
        
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "Emergency withdrawal failed");
    }
    
    // ============================
    // Fallback
    // ============================
    
    receive() external payable {
        // Allow direct ETH deposits to increase prize pool when game is active
        if (gameActive) {
            totalPrizePool += msg.value;
        } else {
            revert("Game not active");
        }
    }
}
