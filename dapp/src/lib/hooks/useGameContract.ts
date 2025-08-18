import { useState, useCallback, useEffect } from 'react'
import { useAccount, useWalletClient, usePublicClient, useWriteContract } from 'wagmi'
import { formatEther, parseEther } from 'viem'
import { CONTRACTS } from '@/lib/contracts'
import { fheService } from '@/lib/fhe-service'
import toast from 'react-hot-toast'

export interface Pool {
  poolId: number
  creator: string
  totalPrize: string
  lastPlayer: string
  endTime: number
  participants: number
  isActive: boolean
  isFinalized: boolean
  winner: string
  createdAt: number
}

export interface GameStats {
  totalPools: number
  currentActivePool: number
  contractBalance: string
}

export interface PlayerParticipation {
  player: string
  timestamp: number
  hasParticipated: boolean
}

export function useGameContract() {
  const { address } = useAccount()
  const { data: walletClient } = useWalletClient()
  const publicClient = usePublicClient()
  const { writeContractAsync } = useWriteContract()

  const [pools, setPools] = useState<Pool[]>([])
  const [currentPool, setCurrentPool] = useState<Pool | null>(null)
  const [gameStats, setGameStats] = useState<GameStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [txLoading, setTxLoading] = useState(false)

  // Fetch game statistics
  const fetchGameStats = useCallback(async () => {
    if (!publicClient) return

    try {
      const result = await publicClient.readContract({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'getGameStats',
      }) as [bigint, bigint, bigint]

      setGameStats({
        totalPools: Number(result[0]),
        currentActivePool: Number(result[1]),
        contractBalance: formatEther(result[2]),
      })
    } catch (error) {
      console.error('Failed to fetch game stats:', error)
    }
  }, [publicClient])

  // Fetch pool information
  const fetchPool = useCallback(async (poolId: number): Promise<Pool | null> => {
    if (!publicClient || poolId <= 0) return null

    try {
      const result = await publicClient.readContract({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'getPool',
        args: [BigInt(poolId)],
      }) as [bigint, string, bigint, string, bigint, bigint, boolean, boolean, string, bigint]

      console.log(`Raw pool ${poolId} data:`, result)
      console.log(`Pool ${poolId} data type:`, typeof result, Array.isArray(result))

      // Handle tuple object returned by contract
      const poolData = Array.isArray(result) ? result : [
        result.poolId,
        result.creator,
        result.totalPrize,
        result.lastPlayer,
        result.endTime,
        result.participants,
        result.isActive,
        result.isFinalized,
        result.winner,
        result.createdAt
      ]

      if (!poolData || poolData.length < 10) {
        console.error(`Invalid pool data for pool ${poolId}:`, poolData)
        return null
      }

      return {
        poolId: Number(poolData[0]),
        creator: poolData[1],
        totalPrize: formatEther(poolData[2]),
        lastPlayer: poolData[3],
        endTime: Number(poolData[4]),
        participants: Number(poolData[5]),
        isActive: poolData[6],
        isFinalized: poolData[7],
        winner: poolData[8],
        createdAt: Number(poolData[9]),
      }
    } catch (error) {
      console.error(`Failed to fetch pool ${poolId}:`, error)
      return null
    }
  }, [publicClient])

  // Fetch current active pool
  const fetchCurrentPool = useCallback(async () => {
    if (!publicClient) return

    try {
      const result = await publicClient.readContract({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'getCurrentPool',
      }) as [bigint, string, bigint, string, bigint, bigint, boolean, boolean, string, bigint]

      console.log('Raw current pool data:', result)
      console.log('Current pool data type:', typeof result, Array.isArray(result))

      // Handle tuple object returned by contract
      const poolData = Array.isArray(result) ? result : [
        result.poolId,
        result.creator,
        result.totalPrize,
        result.lastPlayer,
        result.endTime,
        result.participants,
        result.isActive,
        result.isFinalized,
        result.winner,
        result.createdAt
      ]

      if (!poolData || poolData.length < 10) {
        console.error('Invalid current pool data:', poolData)
        setCurrentPool(null)
        return
      }

      const pool: Pool = {
        poolId: Number(poolData[0]),
        creator: poolData[1],
        totalPrize: formatEther(poolData[2]),
        lastPlayer: poolData[3],
        endTime: Number(poolData[4]),
        participants: Number(poolData[5]),
        isActive: poolData[6],
        isFinalized: poolData[7],
        winner: poolData[8],
        createdAt: Number(poolData[9]),
      }

      setCurrentPool(pool)
    } catch (error: any) {
      // This is expected when there's no active pool
      if (error.message?.includes('No active pool')) {
        console.log('ℹ️ No active pool found (this is normal if no pools have been created)')
        setCurrentPool(null)
        return
      }
      console.error('Failed to fetch current pool:', error)
      setCurrentPool(null)
    }
  }, [publicClient])

  // Fetch all pools
  const fetchAllPools = useCallback(async () => {
    if (!publicClient || !gameStats) return

    setLoading(true)
    try {
      const poolPromises = []
      for (let i = 1; i <= gameStats.totalPools; i++) {
        poolPromises.push(fetchPool(i))
      }

      const poolResults = await Promise.all(poolPromises)
      const validPools = poolResults.filter((pool): pool is Pool => pool !== null)
      
      // Sort pools by creation time (newest first)
      validPools.sort((a, b) => b.createdAt - a.createdAt)
      
      setPools(validPools)
    } catch (error) {
      console.error('Failed to fetch all pools:', error)
    } finally {
      setLoading(false)
    }
  }, [publicClient, gameStats, fetchPool])

  // Check if new pool can be created
  const canCreateNewPool = useCallback(async (): Promise<boolean> => {
    if (!publicClient) return false

    try {
      const result = await publicClient.readContract({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'canCreateNewPool',
      }) as boolean

      return result
    } catch (error) {
      console.error('Failed to check if new pool can be created:', error)
      return false
    }
  }, [publicClient])

  // Check if player has participated in a pool
  const hasPlayerParticipated = useCallback(async (poolId: number, playerAddress?: string): Promise<boolean> => {
    const target = playerAddress || address
    if (!target || !publicClient || poolId <= 0) return false

    try {
      const result = await publicClient.readContract({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'playerHasParticipated',
        args: [BigInt(poolId), target as `0x${string}`],
      }) as boolean

      return result
    } catch (error) {
      console.error('Failed to check player participation:', error)
      return false
    }
  }, [address, publicClient])

  // Create new pool
  const createPool = useCallback(async () => {
    if (!address) {
      toast.error('Please connect your wallet')
      return
    }

    console.log('🔍 Checking if new pool can be created...')
    const canCreate = await canCreateNewPool()
    console.log('✅ Can create pool result:', canCreate)
    
    if (!canCreate) {
      console.error('❌ Cannot create pool - checking contract state...')
      
      // Debug: Check game stats
      try {
        const stats = await fetchGameStats()
        console.log('📊 Current game stats:', stats)
      } catch (e) {
        console.error('Failed to fetch game stats:', e)
      }
      
      toast.error('Cannot create new pool: previous pool is still active')
      return
    }

    setTxLoading(true)
    try {
      const stakeAmount = parseEther('0.1') // Fixed 0.1 ETH stake

      const hash = await writeContractAsync({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'createPool',
        value: stakeAmount,
      })

      toast.success('Pool created successfully!')
      console.log('Create pool transaction:', hash)
      
      // Refresh data after a delay
      setTimeout(() => {
        fetchGameStats()
        fetchCurrentPool()
        fetchAllPools()
      }, 3000)
    } catch (error: any) {
      console.error('Failed to create pool:', error)
      if (error.message.includes('user rejected')) {
        toast.error('Transaction cancelled by user')
      } else if (error.message.includes('Previous pool is still active')) {
        toast.error('Cannot create pool: previous pool is still active')
      } else if (error.message.includes('Must stake minimum amount')) {
        toast.error('Must stake at least 0.1 ETH to create pool')
      } else {
        toast.error('Failed to create pool')
      }
    } finally {
      setTxLoading(false)
    }
  }, [address, writeContractAsync, canCreateNewPool, fetchGameStats, fetchCurrentPool, fetchAllPools])

  // Stake in current pool
  const stakeInCurrentPool = useCallback(async () => {
    if (!address) {
      toast.error('Please connect your wallet')
      return
    }

    if (!currentPool || !currentPool.isActive) {
      toast.error('No active pool to stake in')
      return
    }

    setTxLoading(true)
    try {
      const stakeAmount = parseEther('0.1') // Fixed 0.1 ETH stake

      const hash = await writeContractAsync({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'stakeInCurrentPool',
        value: stakeAmount,
      })

      toast.success('Staked successfully! Pool time extended by 10 minutes')
      console.log('Stake transaction:', hash)
      
      // Refresh data after a delay
      setTimeout(() => {
        fetchCurrentPool()
        fetchAllPools()
      }, 3000)
    } catch (error: any) {
      console.error('Failed to stake:', error)
      if (error.message.includes('user rejected')) {
        toast.error('Transaction cancelled by user')
      } else if (error.message.includes('Must stake exactly 0.1 ETH')) {
        toast.error('Must stake exactly 0.1 ETH')
      } else if (error.message.includes('Pool is not active')) {
        toast.error('Pool is not active')
      } else if (error.message.includes('Pool has ended')) {
        toast.error('Pool has ended')
      } else {
        toast.error('Failed to stake in pool')
      }
    } finally {
      setTxLoading(false)
    }
  }, [address, writeContractAsync, currentPool, fetchCurrentPool, fetchAllPools])

  // Finalize pool
  const finalizePool = useCallback(async (poolId: number) => {
    if (!address) {
      toast.error('Please connect your wallet')
      return
    }

    setTxLoading(true)
    try {
      const hash = await writeContractAsync({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'finalizePool',
        args: [BigInt(poolId)],
      })

      toast.success('Pool finalized successfully!')
      console.log('Finalize pool transaction:', hash)
      
      // Refresh data after a delay
      setTimeout(() => {
        fetchCurrentPool()
        fetchAllPools()
      }, 3000)
    } catch (error: any) {
      console.error('Failed to finalize pool:', error)
      if (error.message.includes('user rejected')) {
        toast.error('Transaction cancelled by user')
      } else if (error.message.includes('Pool has not ended yet')) {
        toast.error('Pool has not ended yet')
      } else if (error.message.includes('Pool already finalized')) {
        toast.error('Pool already finalized')
      } else {
        toast.error('Failed to finalize pool')
      }
    } finally {
      setTxLoading(false)
    }
  }, [address, writeContractAsync, fetchCurrentPool, fetchAllPools])

  // Claim winner prize
  const claimWinnerPrize = useCallback(async (poolId: number) => {
    if (!address) {
      toast.error('Please connect your wallet')
      return
    }

    setTxLoading(true)
    try {
      const hash = await writeContractAsync({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'claimWinnerPrize',
        args: [BigInt(poolId)],
      })

      toast.success('Prize claimed successfully!')
      console.log('Claim winner prize transaction:', hash)
      
      // Refresh data after a delay
      setTimeout(() => {
        fetchCurrentPool()
        fetchAllPools()
      }, 3000)
    } catch (error: any) {
      console.error('Failed to claim winner prize:', error)
      if (error.message.includes('user rejected')) {
        toast.error('Transaction cancelled by user')
      } else if (error.message.includes('Only winner can claim')) {
        toast.error('Only the winner can claim this prize')
      } else if (error.message.includes('Pool not finalized')) {
        toast.error('Pool is not finalized yet')
      } else if (error.message.includes('No prize to claim')) {
        toast.error('No prize to claim')
      } else {
        toast.error('Failed to claim prize')
      }
    } finally {
      setTxLoading(false)
    }
  }, [address, writeContractAsync, fetchCurrentPool, fetchAllPools])

  // Claim owner fee
  const claimOwnerFee = useCallback(async (poolId: number) => {
    if (!address) {
      toast.error('Please connect your wallet')
      return
    }

    setTxLoading(true)
    try {
      const hash = await writeContractAsync({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'claimOwnerFee',
        args: [BigInt(poolId)],
      })

      toast.success('Owner fee claimed successfully!')
      console.log('Claim owner fee transaction:', hash)
    } catch (error: any) {
      console.error('Failed to claim owner fee:', error)
      if (error.message.includes('user rejected')) {
        toast.error('Transaction cancelled by user')
      } else if (error.message.includes('Pool not finalized')) {
        toast.error('Pool is not finalized yet')
      } else if (error.message.includes('No fee to claim')) {
        toast.error('No fee to claim')
      } else {
        toast.error('Failed to claim owner fee')
      }
    } finally {
      setTxLoading(false)
    }
  }, [address, writeContractAsync])

  // Calculate prize amounts
  const calculateWinnerPrize = useCallback(async (poolId: number): Promise<string | null> => {
    if (!publicClient || poolId <= 0) return null

    try {
      const result = await publicClient.readContract({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'calculateWinnerPrize',
        args: [BigInt(poolId)],
      }) as bigint

      return formatEther(result)
    } catch (error) {
      console.error('Failed to calculate winner prize:', error)
      return null
    }
  }, [publicClient])

  const calculateOwnerFee = useCallback(async (poolId: number): Promise<string | null> => {
    if (!publicClient || poolId <= 0) return null

    try {
      const result = await publicClient.readContract({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'calculateOwnerFee',
        args: [BigInt(poolId)],
      }) as bigint

      return formatEther(result)
    } catch (error) {
      console.error('Failed to calculate owner fee:', error)
      return null
    }
  }, [publicClient])

  // Privacy functions using FHEVM
  const requestParticipationReveal = useCallback(async (poolId: number, playerAddress?: string) => {
    const target = playerAddress || address
    if (!target || !publicClient || poolId <= 0) {
      toast.error('Invalid parameters for participation reveal')
      return
    }

    setTxLoading(true)
    try {
      const hash = await writeContractAsync({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'requestParticipationReveal',
        args: [BigInt(poolId), target as `0x${string}`],
      })

      toast.success('Participation reveal requested!')
      console.log('Request participation reveal transaction:', hash)
    } catch (error: any) {
      console.error('Failed to request participation reveal:', error)
      if (error.message.includes('user rejected')) {
        toast.error('Transaction cancelled by user')
      } else if (error.message.includes('Not authorized')) {
        toast.error('Not authorized to reveal this data')
      } else if (error.message.includes('No encrypted data')) {
        toast.error('No encrypted data for this player')
      } else {
        toast.error('Failed to request participation reveal')
      }
    } finally {
      setTxLoading(false)
    }
  }, [address, publicClient, writeContractAsync])

  // Auto-refresh data
  useEffect(() => {
    fetchGameStats()
    fetchCurrentPool()
  }, [fetchGameStats, fetchCurrentPool])

  useEffect(() => {
    if (gameStats) {
      fetchAllPools()
    }
  }, [gameStats, fetchAllPools])

  // Auto-refresh every 60 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchGameStats()
      fetchCurrentPool()
    }, 60000)
    
    return () => clearInterval(interval)
  }, [fetchGameStats, fetchCurrentPool])

  return {
    // State
    pools,
    currentPool,
    gameStats,
    loading,
    txLoading,
    
    // Pool management
    createPool,
    stakeInCurrentPool,
    finalizePool,
    
    // Prize claiming
    claimWinnerPrize,
    claimOwnerFee,
    
    // Data fetching
    fetchPool,
    fetchCurrentPool,
    fetchAllPools,
    fetchGameStats,
    
    // Utility functions
    canCreateNewPool,
    hasPlayerParticipated,
    calculateWinnerPrize,
    calculateOwnerFee,
    
    // Privacy functions
    requestParticipationReveal,
    
    // Legacy functions for backward compatibility
    gameStatus: currentPool ? {
      active: currentPool.isActive,
      roundId: currentPool.poolId,
      endTime: currentPool.endTime,
      prizePool: currentPool.totalPrize,
      leader: currentPool.lastPlayer,
      timeLeft: Math.max(0, currentPool.endTime - Math.floor(Date.now() / 1000)),
      totalPot: currentPool.totalPrize,
      playerCount: currentPool.participants,
    } : null,
    enterGame: stakeInCurrentPool,
    claimPrize: () => currentPool ? claimWinnerPrize(currentPool.poolId) : Promise.resolve(),
    revealTotalPot: () => currentPool ? requestParticipationReveal(currentPool.poolId) : Promise.resolve(),
    revealMyBets: () => currentPool ? requestParticipationReveal(currentPool.poolId) : Promise.resolve(),
  }
}