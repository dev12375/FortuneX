import { useEffect, useState } from 'react'
import { Card, CardBody, Chip, Spinner } from '@heroui/react'
import { Shield, ShieldCheck, ShieldX, AlertTriangle, Cpu } from 'lucide-react'
import { useFHEVM } from '@/contexts/FHEVMContext'

export function FHEInitializer() {
  const { isInitialized, isInitializing, isRealSDK, error, initializeSDK } = useFHEVM()
  const [showStatus, setShowStatus] = useState(true)

  useEffect(() => {
    // Auto-initialize SDK
    if (!isInitialized && !isInitializing && !error) {
      initializeSDK().catch(console.error)
    }
  }, [isInitialized, isInitializing, error, initializeSDK])

  useEffect(() => {
    // Hide status after successful initialization
    if (isInitialized) {
      setTimeout(() => setShowStatus(false), 4000)
    }
  }, [isInitialized])

  const getStatus = (): 'pending' | 'ready' | 'failed' => {
    if (error) return 'failed'
    if (isInitialized) return 'ready'
    return 'pending'
  }

  const status = getStatus()

  if (!showStatus && status === 'ready') {
    return null
  }

  const getStatusConfig = () => {
    switch (status) {
      case 'pending':
        return {
          color: 'warning' as const,
          icon: Shield,
          text: isInitializing ? 'Initializing FHEVM...' : 'Starting FHE...',
          description: 'Setting up privacy layer for encrypted transactions',
        }
      case 'ready':
        return {
          color: 'success' as const,
          icon: isRealSDK ? ShieldCheck : Cpu,
          text: isRealSDK ? 'FHEVM Ready' : 'Dev Mode Ready',
          description: isRealSDK 
            ? 'Full privacy layer active - all features enabled' 
            : 'Development mode - game is fully functional',
        }
      case 'failed':
        return {
          color: 'danger' as const,
          icon: AlertTriangle,
          text: 'FHEVM Error',
          description: error || 'Failed to initialize privacy layer',
        }
    }
  }

  const config = getStatusConfig()
  const Icon = config.icon

  return (
    <div className="fixed top-4 right-4 z-50">
      <Card className="bg-black/80 backdrop-blur-lg border border-white/20 shadow-2xl">
        <CardBody className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              {status === 'pending' && <Spinner size="sm" color="warning" />}
              <Icon className={`w-5 h-5 ${
                status === 'ready' ? 'text-green-400' : 
                status === 'failed' ? 'text-red-400' : 
                'text-yellow-400'
              }`} />
            </div>
            
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-white font-medium text-sm">
                  {config.text}
                </span>
                <Chip
                  color={config.color}
                  variant="flat"
                  size="sm"
                  className="text-xs"
                >
                  FHEVM
                </Chip>
              </div>
              <p className="text-gray-400 text-xs max-w-[200px]">
                {config.description}
              </p>
            </div>
          </div>
          
          {status === 'ready' && !isRealSDK && (
            <div className="mt-3 p-2 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-blue-400" />
                <span className="text-blue-400 text-xs">
                  Mock SDK Active
                </span>
              </div>
            </div>
          )}
          
          {status === 'failed' && (
            <div className="mt-3 p-2 bg-red-500/10 border border-red-500/20 rounded-lg">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                <span className="text-red-400 text-xs">
                  {error ? 'Initialization failed' : 'Privacy features unavailable'}
                </span>
              </div>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
