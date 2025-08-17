# FOMO3D - Privacy-First Last Player Wins Game

> 🎮 A decentralized last-player-wins game built with Zama's FHEVM for complete privacy and security.

## 🌟 Overview

FOMO3D is the first privacy-preserving blockchain game that combines the excitement of last-player-wins mechanics with cutting-edge Fully Homomorphic Encryption (FHE) technology. Unlike traditional blockchain games where all transaction data is publicly visible, FOMO3D encrypts all sensitive betting information while maintaining the transparency and security benefits of blockchain technology.

**🔗 Live Demo:** [https://fomo3d-fhevm.vercel.app](https://fomo3d-fhevm.vercel.app)

## 🎯 Game Concept

- **Objective**: Be the last player to place a bet when the timer runs out
- **Privacy**: All bet amounts are encrypted using FHEVM technology
- **Timer**: Each bet extends the game by 10 minutes
- **Prize**: Winner gets 95% of the prize pool, 5% goes to platform development
- **Minimum Bet**: 0.01 ETH on Sepolia testnet

## 🔐 Privacy Features

- **End-to-End Encryption**: All bet amounts encrypted using Fully Homomorphic Encryption
- **No Data Leakage**: Individual betting patterns remain completely private
- **Optional Revelation**: Players can choose to reveal their total bets for leaderboard
- **Auditable**: Smart contracts are open-source and verifiable
- **Decentralized**: No central authority has access to your betting data

## 🏗️ Architecture

```
FOMO3D/
├── solidity/          # Smart contracts (FHEVM)
│   ├── contracts/     # Solidity contracts
│   ├── deploy/        # Deployment scripts
│   ├── test/          # Contract tests
│   └── README.md      # Contract documentation
├── dapp/             # Frontend application
│   ├── src/          # React TypeScript source
│   ├── public/       # Static assets
│   └── README.md     # Frontend documentation
└── README.md         # This file
```

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- npm or yarn
- MetaMask or compatible Web3 wallet
- Sepolia testnet ETH

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/fomo3d-fhevm.git
cd fomo3d-fhevm
```

### 2. Smart Contract Setup

```bash
cd solidity
npm install

# Configure environment
cp env.example .env
# Edit .env with your configuration

# Compile contracts
npm run compile

# Run tests
npm test

# Deploy to Sepolia
npm run deploy
```

### 3. Frontend Setup

```bash
cd ../dapp
npm install

# Start development server
npm run dev
```

### 4. Access the Game

- Open `http://localhost:3000`
- Connect your Web3 wallet
- Switch to Sepolia testnet
- Start playing!

## 🎮 How to Play

1. **Connect Wallet**: Connect your Web3 wallet to Sepolia testnet
2. **Wait for FHE**: Allow the privacy layer to initialize
3. **Place Bet**: Enter your bet amount (minimum 0.01 ETH) - it will be encrypted
4. **Extend Timer**: Your bet automatically extends the game by 10 minutes
5. **Win Prize**: Be the last player when timer hits zero to win 95% of the pool
6. **Optional**: Reveal your total bets to appear on the leaderboard

## 📊 Game Mechanics

### Core Rules
- **Minimum Bet**: 0.01 ETH
- **Timer Extension**: 10 minutes per bet
- **Prize Distribution**: 95% to winner, 5% platform fee
- **Privacy**: All individual bet amounts encrypted

### Smart Contract Features
- ✅ FHEVM encrypted bet amounts
- ✅ Automatic timer extension
- ✅ Secure prize distribution
- ✅ Emergency controls
- ✅ Multi-round support
- ✅ Optional bet revelation

### Frontend Features
- ✅ Real-time game status
- ✅ Encrypted bet placement
- ✅ Privacy-protected leaderboard
- ✅ Responsive design
- ✅ Wallet integration
- ✅ FHE status monitoring

## 🛠️ Technology Stack

### Blockchain
- **Network**: Sepolia Ethereum Testnet
- **Smart Contracts**: Solidity 0.8.24
- **Privacy**: Zama FHEVM
- **Security**: OpenZeppelin libraries

### Frontend
- **Framework**: React 18 + TypeScript
- **UI Library**: HeroUI
- **Wallet Integration**: RainbowKit + Wagmi
- **State Management**: TanStack Query
- **Styling**: Tailwind CSS

### Privacy Technology
- **Encryption**: Fully Homomorphic Encryption (FHE)
- **Library**: Zama FHEVM SDK
- **Proofs**: Zero-knowledge validation
- **Decryption**: User-controlled optional revelation

## 📁 Project Structure

### Smart Contracts (`/solidity`)
```
contracts/
├── FOMO3D.sol              # Main game contract
├── config/
│   └── ZamaConfig.sol      # FHEVM configuration
deploy/
├── deploy.ts               # Deployment script
test/
├── FOMO3D.ts              # Contract tests
```

### Frontend (`/dapp`)
```
src/
├── components/             # React components
├── pages/                 # Page components
├── lib/                   # Utilities and hooks
│   ├── fhe-service.ts     # FHE SDK integration
│   ├── contracts.ts       # Contract configuration
│   └── hooks/             # Custom React hooks
└── styles/                # Global styles
```

## 🔒 Security Considerations

- **Privacy**: All bet amounts encrypted using FHEVM
- **Reentrancy Protection**: Contract includes reentrancy guards
- **Access Control**: Owner-only functions for game management
- **Input Validation**: All user inputs are validated
- **Emergency Controls**: Emergency stop and withdrawal functions

## 🌍 Network Information

- **Testnet**: Sepolia Ethereum Testnet
- **Chain ID**: 11155111
- **Currency**: SEP (Sepolia ETH)
- **RPC**: https://rpc.sepolia.org
- **Explorer**: https://sepolia.etherscan.io

## 📖 Documentation

- [Smart Contract Documentation](./solidity/README.md)
- [Frontend Documentation](./dapp/README.md)
- [FHEVM Documentation](https://docs.zama.ai/fhevm)
- [Game Rules & FAQ](./docs/GAME_RULES.md)

## 🧪 Testing

### Smart Contract Tests
```bash
cd solidity
npm test
```

### Frontend Testing
```bash
cd dapp
npm run test  # If tests are added
```

## 🚀 Deployment

### Contracts
```bash
cd solidity
npm run deploy  # Deploy to Sepolia
npm run verify  # Verify on Etherscan
```

### Frontend
The frontend is configured for Vercel deployment:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-username/fomo3d-fhevm)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Zama](https://zama.ai) for pioneering FHEVM technology
- [OpenZeppelin](https://openzeppelin.com) for secure smart contract libraries
- [HeroUI](https://heroui.com) for beautiful React components
- [RainbowKit](https://rainbowkit.com) for seamless wallet integration

## ⚠️ Disclaimer

This is experimental software running on a testnet for educational and demonstration purposes. Do not use real funds beyond what you can afford to lose. The project is provided as-is for showcasing FHEVM technology capabilities.

## 🔗 Links

- **Live Demo**: [https://fomo3d-fhevm.vercel.app](https://fomo3d-fhevm.vercel.app)
- **Zama FHEVM**: [https://docs.zama.ai/fhevm](https://docs.zama.ai/fhevm)
- **Smart Contract**: [View on Sepolia Etherscan](https://sepolia.etherscan.io)

---

**Built with ❤️ and cutting-edge FHE technology**
