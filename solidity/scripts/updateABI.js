const fs = require('fs');
const path = require('path');

console.log('🔄 Updating frontend ABI with latest contract compilation...');

// Read the compiled ABI
const artifactPath = path.join(__dirname, '../artifacts/contracts/FOMO3D.sol/FOMO3D.json');
const frontendContractsPath = path.join(__dirname, '../../dapp/src/lib/contracts.ts');

try {
    // Read the artifact file
    const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
    const newABI = artifact.abi;
    
    console.log('✅ Read ABI from artifact, found', newABI.length, 'functions/events');
    
    // Read the current frontend contracts file
    const currentFile = fs.readFileSync(frontendContractsPath, 'utf8');
    
    // Extract the current contract address
    const addressMatch = currentFile.match(/FOMO3D:\s*['"`]([^'"`]+)['"`]/);
    const contractAddress = addressMatch ? addressMatch[1] : '0x594f4e8b3691922cA28B7a87865Aae9327eB1ce9';
    
    console.log('📄 Using contract address:', contractAddress);
    
    // Generate new contracts.ts content
    const newContent = `// Contract addresses - Update these after deployment
export const CONTRACT_ADDRESSES = {
  FOMO3D: '${contractAddress}', // Deployed on Sepolia - Multi-Pool Version
} as const;

// ABI for FOMO3D contract (auto-generated from artifacts)
export const FOMO3D_ABI = ${JSON.stringify(newABI, null, 2)} as const;

// Contract configuration
export const CONTRACTS = {
  FOMO3D: {
    address: CONTRACT_ADDRESSES.FOMO3D as \`0x\${string}\`,
    abi: FOMO3D_ABI,
  },
} as const;
`;
    
    // Write the new file
    fs.writeFileSync(frontendContractsPath, newContent);
    
    console.log('✅ Successfully updated frontend contracts.ts');
    console.log('🔍 Checking for key functions in ABI...');
    
    // Verify key functions exist
    const functionNames = newABI
        .filter(item => item.type === 'function')
        .map(item => item.name);
    
    const requiredFunctions = [
        'getGameStats',
        'getCurrentPool', 
        'canCreateNewPool',
        'createPool',
        'stakeInCurrentPool'
    ];
    
    const missingFunctions = requiredFunctions.filter(name => !functionNames.includes(name));
    const foundFunctions = requiredFunctions.filter(name => functionNames.includes(name));
    
    console.log('✅ Found required functions:', foundFunctions.join(', '));
    
    if (missingFunctions.length > 0) {
        console.error('❌ Missing required functions:', missingFunctions.join(', '));
        console.log('📋 All available functions:', functionNames.filter(name => name).sort().join(', '));
    } else {
        console.log('🎉 All required functions found in ABI!');
    }
    
} catch (error) {
    console.error('❌ Error updating ABI:', error.message);
    process.exit(1);
}
