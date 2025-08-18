// FHEVM SDK Management - Pure JavaScript Service

// FHEVM functions - try real import first, fall back to mock
let initSDK: any = null;
let createInstance: any = null;
let SepoliaConfig: any = null;

// Mock implementations for development
const mockInitSDK = async () => {
  console.log('✨ Mock FHEVM SDK initialized');
  return Promise.resolve();
};

const mockCreateInstance = async (config: any) => {
  console.log('✨ Mock FHEVM instance created with config:', config);
  return {
    createEncryptedInput: (contractAddress: string, userAddress: string) => ({
      addEuint64: (value: number) => ({ 
        handles: [`0x${Math.random().toString(16).substr(2, 64)}`], 
        inputProof: '0x' + '0'.repeat(128) 
      }),
      encrypt: () => Promise.resolve({ 
        handles: [`0x${Math.random().toString(16).substr(2, 64)}`], 
        inputProof: '0x' + '0'.repeat(128) 
      })
    }),
    decrypt: async (handles: string[], signature: string) => {
      const results: { [key: string]: number } = {};
      handles.forEach(handle => {
        results[handle] = Math.floor(Math.random() * 1000);
      });
      return results;
    },
    publicDecrypt: async (handles: string[]) => {
      const results: { [key: string]: number } = {};
      handles.forEach(handle => {
        results[handle] = Math.floor(Math.random() * 1000);
      });
      return results;
    }
  };
};

const mockSepoliaConfig = {
  coprocessorAddress: '0x0000000000000000000000000000000000000000',
  oracleAddress: '0x0000000000000000000000000000000000000000',
  network: null as any
};

// Try to load real FHEVM SDK
async function loadFHEVM() {
  try {
    // First try: Check for CDN-loaded SDK (global window object)
    if (typeof window !== 'undefined' && (window as any).ZamaFHE) {
      const zamaFHE = (window as any).ZamaFHE;
      if (zamaFHE.initSDK && zamaFHE.createInstance && zamaFHE.SepoliaConfig) {
        initSDK = zamaFHE.initSDK;
        createInstance = zamaFHE.createInstance;
        SepoliaConfig = zamaFHE.SepoliaConfig;
        console.log('🌐 FHEVM SDK loaded from CDN successfully');
        return true;
      }
    }

    // Second try: Import from npm package
    const fhevmModule = await import('@zama-fhe/relayer-sdk/bundle');
    if (fhevmModule.initSDK && fhevmModule.createInstance && fhevmModule.SepoliaConfig) {
      initSDK = fhevmModule.initSDK;
      createInstance = fhevmModule.createInstance;
      SepoliaConfig = fhevmModule.SepoliaConfig;
      console.log('📦 FHEVM SDK loaded from npm package successfully');
      return true;
    }
  } catch (error) {
    console.warn('⚠️ Real FHEVM SDK not available from npm or CDN, using mock implementation:', error);
  }
  
  // Fall back to mock
  initSDK = mockInitSDK;
  createInstance = mockCreateInstance;
  SepoliaConfig = mockSepoliaConfig;
  console.log('🔧 Using mock FHEVM SDK for development');
  return false;
}

// Global state for FHEVM SDK
let globalInstance: any = null;
let isInitialized = false;
let isInitializing = false;
let isRealSDK = false;
let initError: string | null = null;

// Initialize FHEVM SDK
export async function initializeFHEVM() {
  // Return existing instance if already initialized
  if (isInitialized && globalInstance) {
    console.log('✅ FHEVM already initialized, returning existing instance');
    return {
      instance: globalInstance,
      isRealSDK,
      error: initError
    };
  }

  // Don't start multiple initialization processes
  if (isInitializing) {
    console.log('⏳ FHEVM initialization in progress, waiting...');
    while (isInitializing) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    return {
      instance: globalInstance,
      isRealSDK,
      error: initError
    };
  }

  console.log('🚀 Starting FHEVM SDK initialization...');
  
  try {
    isInitializing = true;
    initError = null;
    
    // Load SDK (real or mock)
    const realSDKLoaded = await loadFHEVM();
    isRealSDK = realSDKLoaded;
    
    // Check if ethereum is available for real SDK
    let ethereum = null;
    if (typeof window !== 'undefined' && window.ethereum) {
      ethereum = window.ethereum;
      
      // If there are multiple providers, try to use MetaMask
      if (ethereum.providers?.length > 0) {
        ethereum = ethereum.providers.find((provider: any) => provider.isMetaMask) || ethereum.providers[0];
      }
    } else if (realSDKLoaded) {
      console.warn('⚠️ Real SDK loaded but no Ethereum provider found');
    }
    
    // Initialize the SDK
    console.log('🔧 Calling initSDK()...');
    await initSDK();
    console.log('✅ initSDK() completed');
    
    // Create instance with config
    const config = { 
      ...SepoliaConfig, 
      network: ethereum || mockSepoliaConfig.network
    };
    console.log('🔧 Creating instance with config...');
    globalInstance = await createInstance(config);
    console.log('✅ FHEVM instance created successfully');
    
    isInitialized = true;
    isInitializing = false;
    
    console.log(`🎉 FHEVM SDK initialized successfully (${realSDKLoaded ? 'Real' : 'Mock'} mode)`);
    return {
      instance: globalInstance,
      isRealSDK,
      error: null
    };
  } catch (error: any) {
    console.error('❌ Failed to initialize FHEVM SDK:', error);
    initError = `SDK initialization failed: ${error.message}`;
    isInitializing = false;
    return {
      instance: null,
      isRealSDK: false,
      error: initError
    };
  }
}

// Get current FHEVM status
export function getFHEVMStatus() {
  return {
    instance: globalInstance,
    isInitialized,
    isInitializing,
    isRealSDK,
    error: initError
  };
}

// Create encrypted input
export async function createEncryptedInput(contractAddress: string, userAddress: string) {
  if (!globalInstance) {
    throw new Error('FHEVM instance not initialized. Call initializeFHEVM() first.');
  }
  return globalInstance.createEncryptedInput(contractAddress, userAddress);
}

// Decrypt values
export async function decrypt(handles: string[], signature: string) {
  if (!globalInstance) {
    throw new Error('FHEVM instance not initialized. Call initializeFHEVM() first.');
  }
  return globalInstance.decrypt(handles, signature);
}

export async function publicDecrypt(handles: string[]) {
  if (!globalInstance) {
    throw new Error('FHEVM instance not initialized. Call initializeFHEVM() first.');
  }
  return globalInstance.publicDecrypt(handles);
}

// Decrypt a single encrypted value
export async function decryptValue(encryptedBytes: string): Promise<number> {
  await loadFHEVM();
  if (!globalInstance) throw new Error('FHE instance not initialized. Call initializeFHEVM() first.');

  try {
    let handle = encryptedBytes;
    if (typeof handle === "string" && handle.startsWith("0x") && handle.length === 66) {
      const values = await globalInstance.publicDecrypt([handle]);
      return Number(values[handle]);
    } else {
      throw new Error('Invalid ciphertext handle for decryption');
    }
  } catch (error: any) {
    if (error?.message?.includes('Failed to fetch') || error?.message?.includes('NetworkError')) {
      throw new Error('Decryption service is temporarily unavailable. Please try again later.');
    }
    throw error;
  }
}

// Legacy singleton service for backwards compatibility
export class FHEService {
  private static instance: FHEService;

  private constructor() {}

  static getInstance(): FHEService {
    if (!FHEService.instance) {
      FHEService.instance = new FHEService();
    }
    return FHEService.instance;
  }

  async initialize() {
    return await initializeFHEVM();
  }

  getInitializationStatus(): 'pending' | 'ready' | 'failed' {
    const status = getFHEVMStatus();
    if (status.error) return 'failed';
    if (status.isInitialized) return 'ready';
    return 'pending';
  }

  async createEncryptedInput(contractAddress: string, userAddress: string) {
    return await createEncryptedInput(contractAddress, userAddress);
  }

  async decrypt(handles: string[], signature: string) {
    return await decrypt(handles, signature);
  }

  isReady(): boolean {
    return isInitialized;
  }
}

// Export singleton instance for legacy compatibility
export const fheService = FHEService.getInstance();

// Auto-initialize but don't throw errors
initializeFHEVM().catch((error) => {
  console.warn('⚠️ FHEVM Service initialization failed, but continuing:', error);
});