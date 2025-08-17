import { useEffect, useState } from 'react'
import { Card, CardBody, Chip, Spinner } from '@heroui/react'
import { Shield, ShieldCheck, ShieldX, AlertTriangle } from 'lucide-react'
import { fheService } from '@/lib/fhe-service'

export function FHEInitializer() {
  const [status, setStatus] = useState<'pending' | 'ready' | 'failed'>('pending')
  const [showStatus, setShowStatus] = useState(true)

  useEffect(() => {
    const checkStatus = () => {
      const currentStatus = fheService.getInitializationStatus()
      setStatus(currentStatus)
      
      // Hide status after successful initialization
      if (currentStatus === 'ready') {
        setTimeout(() => setShowStatus(false), 3000)
      }
    }

    checkStatus()
    const interval = setInterval(checkStatus, 1000)
    
    return () => clearInterval(interval)
  }, [])

  if (!showStatus && status === 'ready') {
    return null
  }

  const getStatusConfig = () => {
    switch (status) {
      case 'pending':
        return {
          color: 'warning' as const,
          icon: Shield,
          text: 'Initializing FHE...',
          description: 'Setting up privacy layer for encrypted transactions',
        }
      case 'ready':
        return {
          color: 'success' as const,
          icon: ShieldCheck,
          text: 'FHE Ready',
          description: 'Privacy layer initialized successfully',
        }
      case 'failed':
        return {
          color: 'danger' as const,
          icon: ShieldX,
          text: 'FHE Failed',
          description: 'Please refresh the page or check your wallet connection',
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
          
          {status === 'failed' && (
            <div className="mt-3 p-2 bg-red-500/10 border border-red-500/20 rounded-lg">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                <span className="text-red-400 text-xs">
                  Privacy features unavailable
                </span>
              </div>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
