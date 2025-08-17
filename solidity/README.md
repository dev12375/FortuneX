# FOMO3D - Privacy-First Last Player Wins Game

> A decentralized last-player-wins game built with Zama's FHEVM for complete privacy and security.

## 🌟 Overview

FOMO3D is an innovative blockchain game that leverages **Zama's FHEVM** (Fully Homomorphic Encryption Virtual Machine) to enable **completely private** gaming. Unlike traditional games where transaction amounts are publicly visible, FOMO3D encrypts all sensitive betting information while maintaining the transparency and security benefits of blockchain technology.

## 🎮 Game Rules

- **Objective**: Be the last player to place a bet when the timer runs out
- **Minimum Bet**: 0.01 ETH
- **Timer Extension**: Each bet extends the game by 10 minutes
- **Prize Distribution**: Winner gets 95% of the prize pool, 5% goes to deployer
- **Privacy**: All bet amounts are encrypted using FHEVM

## 🔐 Privacy Features

- **End-to-End Encryption**: All bet amounts are encrypted using FHE
- **No Data Leakage**: Betting patterns and amounts remain private
- **Optional Revelation**: Players can choose to reveal their total bets for leaderboard
- **Auditable**: Smart contracts are open-source and verifiable

## 📋 Contract Features

### Core Functionality
- ✅ Encrypted bet placement
- ✅ Automatic timer extension
- ✅ Secure prize distribution
- ✅ Multi-round support
- ✅ Emergency controls

### Privacy Features  
- ✅ FHEVM encrypted amounts
- ✅ Zero-knowledge proofs
- ✅ Voluntary bet revelation
- ✅ Encrypted leaderboard

### Security Features
- ✅ Reentrancy protection
- ✅ Owner access controls
- ✅ Emergency stop mechanism
- ✅ Input validation

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- npm or yarn
- Git

### Installation

1. **Clone and install dependencies**
   ```bash
   cd solidity
   npm install
   ```

2. **Configure environment**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

3. **Compile contracts**
   ```bash
   npm run compile
   ```

4. **Run tests**
   ```bash
   npm test
   ```

5. **Deploy to Sepolia**
   ```bash
   npm run deploy
   ```

## 📖 Usage

### Starting a Game

Only the contract owner can start a new game:

```solidity
// Start the first round
fomo3d.startGame();
```

### Placing Bets

Players can place encrypted bets:

```javascript
// Create encrypted input
const encryptedInput = fheService.createEncryptedInput(contractAddress, playerAddress);
encryptedInput.add64(betAmountInWei);
const encrypted = await encryptedInput.encrypt();

// Place bet
await fomo3d.placeBet(
  encrypted.handles[0],
  encrypted.inputProof,
  { value: betAmountInWei }
);
```

### Ending the Game

Anyone can finalize the game after time expires:

```solidity
// End game and distribute prizes
fomo3d.endGame();
```

### Revealing Bets (Optional)

Players can reveal their total bets for leaderboard:

```solidity
// Request decryption of total bets
fomo3d.revealMyBets();
```

## 🔧 Development

### Available Scripts

```bash
# Compile contracts
npm run compile

# Run tests
npm test

# Deploy contracts
npm run deploy

# Verify contracts
npm run verify

# Clean build artifacts
npm run clean

# Format code
npm run prettier:write

# Lint code
npm run lint
```

### Testing

The project includes comprehensive tests covering:

- Basic game functionality
- Privacy features
- Security measures
- Edge cases
- Multi-round scenarios

Run tests in FHEVM mock environment:

```bash
npm test
```

### Contract Verification

After deployment, verify your contract:

```bash
npx hardhat verify --network sepolia <CONTRACT_ADDRESS>
```

## 📊 Contract Architecture

```
FOMO3D Contract
├── Game Management
│   ├── startGame()
│   ├── endGame()
│   └── emergencyStop()
├── Betting System
│   ├── placeBet()
│   └── Encrypted amount handling
├── Privacy Layer
│   ├── FHEVM integration
│   ├── revealMyBets()
│   └── Decryption callbacks
└── Prize Distribution
    ├── Automatic distribution
    └── Fee collection
```

## 🌍 Network Information

- **Testnet**: Sepolia Ethereum Testnet
- **Chain ID**: 11155111
- **Currency**: SEP (Sepolia ETH)
- **RPC**: https://rpc.sepolia.org
- **Explorer**: https://sepolia.etherscan.io

## 🔒 Security Considerations

- All bet amounts are encrypted using FHEVM
- Contract includes reentrancy protection
- Emergency stop functionality for owner
- Input validation on all user interactions
- Prize distribution is automatic and secure

## 📝 Environment Variables

Required environment variables:

```bash
PRIVATE_KEY=your_wallet_private_key
PRIVATE_RPC_URL=your_sepolia_rpc_url
ETHERSCAN_API_KEY=your_etherscan_api_key
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## ⚠️ Disclaimer

This is experimental software running on a testnet. Do not use real funds beyond what you can afford to lose. This project is for educational and testing purposes.

## 🔗 Links

- [Zama FHEVM Documentation](https://docs.zama.ai/fhevm)
- [Hardhat Documentation](https://hardhat.org/docs)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts)

---

**Built with ❤️ and cutting-edge FHE technology**
