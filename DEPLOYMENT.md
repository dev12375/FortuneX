# FOMO3D Deployment Guide

This guide will help you deploy the FOMO3D privacy-first gaming platform to production.

## 📋 Prerequisites

### Development Environment
- Node.js 20+
- npm or yarn
- Git

### Blockchain
- Ethereum wallet with private key
- Sepolia testnet ETH for deployment
- Etherscan API key (for contract verification)
- Infura or Alchemy RPC endpoint

### Frontend Hosting
- Vercel account (recommended)
- or Netlify/other static hosting

## 🚀 Step-by-Step Deployment

### 1. Clone and Setup

```bash
# Clone the repository
git clone https://github.com/your-username/fomo3d-fhevm.git
cd fomo3d-fhevm

# Install dependencies for both projects
cd solidity && npm install
cd ../dapp && npm install
cd ..
```

### 2. Configure Environment Variables

#### Smart Contract Environment (solidity/.env)
```bash
cd solidity
cp env.example .env
```

Edit `.env` with your configuration:
```env
# Ethereum wallet private key (without 0x prefix)
PRIVATE_KEY=your_private_key_here

# RPC URL for Sepolia testnet
PRIVATE_RPC_URL=https://sepolia.infura.io/v3/your_project_id

# Etherscan API key for contract verification
ETHERSCAN_API_KEY=your_etherscan_api_key

# Optional: Enable gas reporting
REPORT_GAS=false

# Optional: Coinmarketcap API key for USD gas reporting
COINMARKETCAP_API_KEY=your_coinmarketcap_api_key
```

#### Frontend Environment (dapp/.env)
```bash
cd ../dapp
cp .env.example .env.local  # Create if needed
```

Add any frontend-specific environment variables:
```env
# WalletConnect Project ID (get from https://cloud.walletconnect.com)
VITE_WALLETCONNECT_PROJECT_ID=your_project_id

# Optional: Analytics keys
VITE_VERCEL_ANALYTICS_ID=your_analytics_id
```

### 3. Deploy Smart Contracts

```bash
cd solidity

# Compile contracts
npm run compile

# Run tests to ensure everything works
npm test

# Deploy to Sepolia testnet
npm run deploy

# Verify contracts on Etherscan
npm run verify
```

**Important**: Save the deployed contract addresses from the deployment output!

### 4. Update Frontend Configuration

Edit `dapp/src/lib/contracts.ts` with your deployed contract address:

```typescript
// Update this with your deployed contract address
export const CONTRACT_ADDRESSES = {
  FOMO3D: '0xYourDeployedContractAddress', // Replace with actual address
} as const;
```

### 5. Test Locally

```bash
cd dapp

# Start local development server
npm run dev

# Test the application
# - Connect wallet to Sepolia
# - Ensure FHE initializes correctly
# - Test bet placement functionality
```

### 6. Deploy Frontend

#### Option A: Deploy to Vercel (Recommended)

1. **Via Vercel CLI:**
```bash
cd dapp

# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

2. **Via Vercel Dashboard:**
- Connect your GitHub repository to Vercel
- Import the project
- Set build settings:
  - Framework Preset: `Vite`
  - Build Command: `npm run build`
  - Output Directory: `dist`
  - Install Command: `npm install`

3. **Configure Environment Variables in Vercel:**
- Add your environment variables in the Vercel dashboard
- Redeploy if needed

#### Option B: Deploy to Netlify

```bash
cd dapp

# Build the project
npm run build

# Deploy to Netlify (install Netlify CLI first)
npm i -g netlify-cli
netlify deploy --prod --dir=dist
```

#### Option C: Deploy to GitHub Pages

```bash
cd dapp

# Install gh-pages
npm install --save-dev gh-pages

# Add to package.json scripts:
# "deploy": "gh-pages -d dist"

# Build and deploy
npm run build
npm run deploy
```

### 7. Configure Custom Domain (Optional)

#### For Vercel:
1. Go to your project dashboard
2. Navigate to Settings > Domains
3. Add your custom domain
4. Configure DNS as instructed

#### For Netlify:
1. Go to Site settings > Domain management
2. Add custom domain
3. Configure DNS records

### 8. Post-Deployment Verification

1. **Smart Contract Verification:**
   - Verify contract appears on [Sepolia Etherscan](https://sepolia.etherscan.io)
   - Check that contract is verified (green checkmark)
   - Test contract functions through Etherscan interface

2. **Frontend Verification:**
   - Visit your deployed URL
   - Test wallet connection
   - Verify FHE initialization works
   - Test game functionality
   - Check responsive design on mobile

3. **Integration Testing:**
   - Place a test bet
   - Verify timer extension works
   - Test bet revelation functionality
   - Check leaderboard updates

## 🔧 Configuration Options

### Smart Contract Configuration

You can modify game parameters in the contract:

```solidity
// In FOMO3D.sol
uint256 public constant ROUND_DURATION = 10 minutes; // Timer extension
uint256 public constant PRIZE_PERCENTAGE = 95;       // Winner percentage
uint256 public constant FEE_PERCENTAGE = 5;          // Platform fee
uint64 public constant MIN_BET = 1e16;              // 0.01 ETH minimum
```

### Frontend Configuration

Key configuration files:
- `dapp/src/lib/contracts.ts` - Contract addresses and ABIs
- `dapp/tailwind.config.js` - Styling configuration
- `dapp/vite.config.ts` - Build configuration

## 🛡️ Security Checklist

- [ ] Private keys are secure and not committed to git
- [ ] Environment variables are properly configured
- [ ] Contract verification is successful
- [ ] FHEVM integration is working correctly
- [ ] Frontend security headers are configured
- [ ] SSL/TLS is enabled for custom domains
- [ ] Test all functionality thoroughly

## 📊 Monitoring and Analytics

### Contract Monitoring
- Monitor contract events through Etherscan
- Set up alerts for large transactions
- Track gas usage and optimization opportunities

### Frontend Analytics
- Configure Vercel Analytics or Google Analytics
- Monitor user interactions and errors
- Track FHE initialization success rates

### Performance Monitoring
- Monitor page load times
- Track wallet connection success rates
- Monitor FHEVM SDK initialization times

## 🔄 Updates and Maintenance

### Smart Contract Updates
```bash
# For contract updates (if upgradeability is implemented)
cd solidity
npm run deploy  # Deploy new version
npm run verify  # Verify new contract
```

### Frontend Updates
```bash
cd dapp
git pull origin main
npm install        # Install new dependencies
npm run build     # Build updated version
npm run deploy    # Deploy to hosting platform
```

## 🆘 Troubleshooting

### Common Issues

1. **Contract Deployment Fails:**
   - Check Sepolia ETH balance
   - Verify RPC URL is correct
   - Ensure private key has proper permissions

2. **Frontend FHE Initialization Fails:**
   - Check browser console for errors
   - Verify FHEVM SDK version compatibility
   - Ensure MetaMask is on Sepolia network

3. **Wallet Connection Issues:**
   - Check WalletConnect project ID
   - Verify network configuration
   - Clear browser cache and try again

4. **Build Errors:**
   - Clear node_modules and reinstall
   - Check Node.js version compatibility
   - Verify all environment variables are set

### Getting Help

- Check the [Issues](https://github.com/your-username/fomo3d-fhevm/issues) page
- Consult [FHEVM Documentation](https://docs.zama.ai/fhevm)
- Review [Vercel Documentation](https://vercel.com/docs)

## 🎯 Production Checklist

- [ ] Smart contracts deployed and verified
- [ ] Frontend deployed and accessible
- [ ] Custom domain configured (if applicable)
- [ ] SSL certificate active
- [ ] Analytics configured
- [ ] Error monitoring set up
- [ ] Backup and recovery plan in place
- [ ] Documentation updated
- [ ] Team access configured
- [ ] Security audit completed (for mainnet)

---

**🎉 Congratulations!** Your FOMO3D privacy-first gaming platform is now live!

For questions or support, please open an issue or contact the development team.
