import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { initializeFHEVM, getFHEVMStatus, createEncryptedInput, decrypt, publicDecrypt } from '@/lib/fhe-service';

// Context type definition
interface FHEVMContextType {
  instance: any | null;
  isInitialized: boolean;
  isInitializing: boolean;
  isRealSDK: boolean;
  error: string | null;
  initializeSDK: () => Promise<any>;
  createEncryptedInput: (contractAddress: string, userAddress: string) => Promise<any>;
  decrypt: (handles: string[], signature: string) => Promise<any>;
  publicDecrypt: (handles: string[]) => Promise<any>;
}

// Create context
const FHEVMContext = createContext<FHEVMContextType | undefined>(undefined);

// Provider component
interface FHEVMProviderProps {
  children: ReactNode;
}

export const FHEVMProvider: React.FC<FHEVMProviderProps> = ({ children }) => {
  const [instance, setInstance] = useState<any>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [isRealSDK, setIsRealSDK] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Update state from service
  const updateState = useCallback(() => {
    const status = getFHEVMStatus();
    setInstance(status.instance);
    setIsInitialized(status.isInitialized);
    setIsInitializing(status.isInitializing);
    setIsRealSDK(status.isRealSDK);
    setError(status.error);
  }, []);

  // Initialize SDK
  const initializeSDK = useCallback(async () => {
    console.log('🔧 Initializing FHEVM SDK via context...');
    try {
      const result = await initializeFHEVM();
      updateState();
      return result.instance;
    } catch (error) {
      updateState();
      throw error;
    }
  }, [updateState]);

  // Wrapper functions
  const contextCreateEncryptedInput = useCallback(async (contractAddress: string, userAddress: string) => {
    return await createEncryptedInput(contractAddress, userAddress);
  }, []);

  const contextDecrypt = useCallback(async (handles: string[], signature: string) => {
    return await decrypt(handles, signature);
  }, []);

  const contextPublicDecrypt = useCallback(async (handles: string[]) => {
    return await publicDecrypt(handles);
  }, []);

  // Auto-initialize on mount
  useEffect(() => {
    updateState();
    if (!isInitialized && !isInitializing && !error) {
      initializeSDK().catch(console.error);
    }
  }, []);

  // Periodic state sync
  useEffect(() => {
    const interval = setInterval(updateState, 1000);
    return () => clearInterval(interval);
  }, [updateState]);

  return (
    <FHEVMContext.Provider value={{
      instance,
      isInitialized,
      isInitializing,
      isRealSDK,
      error,
      initializeSDK,
      createEncryptedInput: contextCreateEncryptedInput,
      decrypt: contextDecrypt,
      publicDecrypt: contextPublicDecrypt,
    }}>
      {children}
    </FHEVMContext.Provider>
  );
};

// Hook to use FHEVM context
export const useFHEVM = () => {
  const context = useContext(FHEVMContext);
  if (context === undefined) {
    throw new Error('useFHEVM must be used within a FHEVMProvider');
  }
  return context;
};
