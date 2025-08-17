import { useState, useCallback, useEffect } from 'react'
import { useAccount, useWalletClient, usePublicClient, useWriteContract } from 'wagmi'
import { formatEther, parseEther } from 'viem'
import { CONTRACTS } from '@/lib/contracts'
import { fheService } from '@/lib/fhe-service'
import toast from 'react-hot-toast'

export interface GameStatus {
  active: boolean
  roundId: number
  endTime: number
  prizePool: string
  leader: string
  timeLeft: number
}

export interface Round {
  roundId: number
  winner: string
  prizePool: string
  endTime: number
  totalPlayers: number
  finalized: boolean
}

export interface RevealedBet {
  player: string
  amount: string
  hasRevealed: boolean
}

export function useGameContract() {
  const { address } = useAccount()
  const { data: walletClient } = useWalletClient()
  const publicClient = usePublicClient()
  const { writeContractAsync } = useWriteContract()

  const [gameStatus, setGameStatus] = useState<GameStatus | null>(null)
  const [loading, setLoading] = useState(false)
  const [txLoading, setTxLoading] = useState(false)

  // Fetch game status
  const fetchGameStatus = useCallback(async () => {
    if (!publicClient) return

    try {
      const result = await publicClient.readContract({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'getGameStatus',
      }) as [boolean, bigint, bigint, bigint, string, bigint]

      setGameStatus({
        active: result[0],
        roundId: Number(result[1]),
        endTime: Number(result[2]),
        prizePool: formatEther(result[3]),
        leader: result[4],
        timeLeft: Number(result[5]),
      })
    } catch (error) {
      console.error('Failed to fetch game status:', error)
    }
  }, [publicClient])

  // Get round information
  const getRound = useCallback(async (roundId: number): Promise<Round | null> => {
    if (!publicClient) return null

    try {
      const result = await publicClient.readContract({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'getRound',
        args: [BigInt(roundId)],
      }) as [bigint, string, bigint, bigint, bigint, boolean]

      return {
        roundId: Number(result[0]),
        winner: result[1],
        prizePool: formatEther(result[2]),
        endTime: Number(result[3]),
        totalPlayers: Number(result[4]),
        finalized: result[5],
      }
    } catch (error) {
      console.error('Failed to fetch round:', error)
      return null
    }
  }, [publicClient])

  // Get player's encrypted total bets
  const getPlayerTotalBets = useCallback(async (playerAddress?: string): Promise<string | null> => {
    const target = playerAddress || address
    if (!target || !publicClient) return null

    try {
      const result = await publicClient.readContract({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'getPlayerTotalBets',
        args: [target as `0x${string}`],
      })

      return String(result)
    } catch (error) {
      console.error('Failed to get player bets:', error)
      return null
    }
  }, [address, publicClient])

  // Get revealed players for leaderboard
  const getRevealedPlayers = useCallback(async (): Promise<RevealedBet[]> => {
    if (!publicClient) return []

    try {
      const players = await publicClient.readContract({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'getRevealedPlayers',
      }) as string[]

      const revealedBets: RevealedBet[] = []

      for (const player of players) {
        try {
          const result = await publicClient.readContract({
            address: CONTRACTS.FOMO3D.address,
            abi: CONTRACTS.FOMO3D.abi,
            functionName: 'getRevealedBets',
            args: [player as `0x${string}`],
          }) as [bigint, boolean]

          revealedBets.push({
            player,
            amount: formatEther(result[0]),
            hasRevealed: result[1],
          })
        } catch (error) {
          console.error(`Failed to get revealed bets for ${player}:`, error)
        }
      }

      return revealedBets.sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount))
    } catch (error) {
      console.error('Failed to get revealed players:', error)
      return []
    }
  }, [publicClient])

  // Start game (owner only)
  const startGame = useCallback(async () => {
    if (!address) {
      toast.error('Please connect your wallet')
      return
    }

    setTxLoading(true)
    try {
      const hash = await writeContractAsync({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'startGame',
      })

      toast.success('Game started! Transaction submitted')
      console.log('Start game transaction:', hash)
      
      // Refresh game status after a delay
      setTimeout(fetchGameStatus, 3000)
    } catch (error: any) {
      console.error('Failed to start game:', error)
      if (error.message.includes('user rejected')) {
        toast.error('Transaction cancelled by user')
      } else if (error.message.includes('already active')) {
        toast.error('Game is already active')
      } else {
        toast.error('Failed to start game')
      }
    } finally {
      setTxLoading(false)
    }
  }, [address, writeContractAsync, fetchGameStatus])

  // Place bet
  const placeBet = useCallback(async (betAmount: string) => {
    if (!address || !fheService.isReady()) {
      toast.error('Please ensure wallet is connected and FHE is ready')
      return
    }

    if (!betAmount || parseFloat(betAmount) <= 0) {
      toast.error('Please enter a valid bet amount')
      return
    }

    const betWei = parseEther(betAmount)
    
    setTxLoading(true)
    try {
      // Create encrypted input for the bet amount
      const encryptedInput = fheService.createEncryptedInput(CONTRACTS.FOMO3D.address, address)
      encryptedInput.add64(Number(betWei))
      const encrypted = await encryptedInput.encrypt()

      const hash = await writeContractAsync({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'placeBet',
        args: [
          `0x${Array.from(encrypted.handles[0]).map(b => b.toString(16).padStart(2, '0')).join('')}` as `0x${string}`,
          `0x${Array.from(encrypted.inputProof).map(b => b.toString(16).padStart(2, '0')).join('')}` as `0x${string}`,
        ],
        value: betWei,
      })

      toast.success('Bet placed! Transaction submitted')
      console.log('Place bet transaction:', hash)
      
      // Refresh game status after a delay
      setTimeout(fetchGameStatus, 3000)
    } catch (error: any) {
      console.error('Failed to place bet:', error)
      if (error.message.includes('user rejected')) {
        toast.error('Transaction cancelled by user')
      } else if (error.message.includes('too small')) {
        toast.error('Bet amount too small (minimum 0.01 ETH)')
      } else if (error.message.includes('not active')) {
        toast.error('Game is not active')
      } else {
        toast.error('Failed to place bet')
      }
    } finally {
      setTxLoading(false)
    }
  }, [address, writeContractAsync, fetchGameStatus])

  // End game
  const endGame = useCallback(async () => {
    if (!address) {
      toast.error('Please connect your wallet')
      return
    }

    setTxLoading(true)
    try {
      const hash = await writeContractAsync({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'endGame',
      })

      toast.success('Game ended! Prize distributed')
      console.log('End game transaction:', hash)
      
      // Refresh game status after a delay
      setTimeout(fetchGameStatus, 3000)
    } catch (error: any) {
      console.error('Failed to end game:', error)
      if (error.message.includes('user rejected')) {
        toast.error('Transaction cancelled by user')
      } else if (error.message.includes('not ended')) {
        toast.error('Game has not ended yet')
      } else if (error.message.includes('already finalized')) {
        toast.error('Game already finalized')
      } else {
        toast.error('Failed to end game')
      }
    } finally {
      setTxLoading(false)
    }
  }, [address, writeContractAsync, fetchGameStatus])

  // Reveal player bets
  const revealBets = useCallback(async () => {
    if (!address) {
      toast.error('Please connect your wallet')
      return
    }

    setTxLoading(true)
    try {
      const hash = await writeContractAsync({
        address: CONTRACTS.FOMO3D.address,
        abi: CONTRACTS.FOMO3D.abi,
        functionName: 'revealMyBets',
      })

      toast.success('Bet revelation request submitted')
      console.log('Reveal bets transaction:', hash)
    } catch (error: any) {
      console.error('Failed to reveal bets:', error)
      if (error.message.includes('user rejected')) {
        toast.error('Transaction cancelled by user')
      } else if (error.message.includes('No bets')) {
        toast.error('No bets to reveal')
      } else {
        toast.error('Failed to reveal bets')
      }
    } finally {
      setTxLoading(false)
    }
  }, [address, writeContractAsync])

  // Decrypt player's total bets
  const decryptTotalBets = useCallback(async (): Promise<string | null> => {
    if (!address || !walletClient) {
      toast.error('Please connect your wallet')
      return null
    }

    const encryptedBets = await getPlayerTotalBets()
    if (!encryptedBets || encryptedBets === '0') {
      toast.error('No bets to decrypt')
      return null
    }

    try {
      const results = await fheService.decryptMultipleValuesWithWalletClient(
        [encryptedBets],
        CONTRACTS.FOMO3D.address,
        walletClient
      )

      const decrypted = results[encryptedBets]
      return formatEther(BigInt(decrypted.toString()))
    } catch (error: any) {
      console.error('Failed to decrypt bets:', error)
      if (error.message.includes('user rejected')) {
        toast.error('Decryption cancelled by user')
      } else {
        toast.error('Failed to decrypt bet amount')
      }
      return null
    }
  }, [address, walletClient, getPlayerTotalBets])

  // Auto-refresh game status
  useEffect(() => {
    fetchGameStatus()
    const interval = setInterval(fetchGameStatus, 5000) // Refresh every 5 seconds
    return () => clearInterval(interval)
  }, [fetchGameStatus])

  return {
    gameStatus,
    loading,
    txLoading,
    fetchGameStatus,
    getRound,
    getPlayerTotalBets,
    getRevealedPlayers,
    startGame,
    placeBet,
    endGame,
    revealBets,
    decryptTotalBets,
  }
}
