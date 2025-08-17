import { useState, useEffect } from 'react'
import { useAccount } from 'wagmi'
import { 
  Card, 
  CardBody, 
  CardHeader, 
  Button, 
  Input, 
  Chip, 
  Progress,
  Divider,
  Spinner
} from '@heroui/react'
import { 
  Play, 
  Trophy, 
  Clock, 
  Coins, 
  Eye, 
  EyeOff, 
  Crown,
  Target,
  Zap,
  Shield,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'
import { useGameContract } from '@/lib/hooks/useGameContract'
import { fheService } from '@/lib/fhe-service'
import { formatDistanceToNow, format } from 'date-fns'
import toast from 'react-hot-toast'

export default function GamePage() {
  const { address, isConnected } = useAccount()
  const { 
    gameStatus, 
    txLoading, 
    startGame, 
    placeBet, 
    endGame, 
    revealBets,
    decryptTotalBets,
    getPlayerTotalBets
  } = useGameContract()

  const [betAmount, setBetAmount] = useState('')
  const [revealedBets, setRevealedBets] = useState<string | null>(null)
  const [showBets, setShowBets] = useState(false)
  const [decrypting, setDecrypting] = useState(false)

  // Check if user has any bets
  const [hasEncryptedBets, setHasEncryptedBets] = useState(false)

  useEffect(() => {
    const checkUserBets = async () => {
      if (!address) return
      
      const encryptedBets = await getPlayerTotalBets()
      setHasEncryptedBets(encryptedBets !== null && encryptedBets !== '0')
    }

    checkUserBets()
  }, [address, getPlayerTotalBets, gameStatus])

  const handlePlaceBet = async () => {
    if (!betAmount || parseFloat(betAmount) < 0.01) {
      toast.error('Minimum bet is 0.01 ETH')
      return
    }

    await placeBet(betAmount)
    setBetAmount('')
  }

  const handleRevealBets = async () => {
    setDecrypting(true)
    try {
      const decrypted = await decryptTotalBets()
      if (decrypted) {
        setRevealedBets(decrypted)
        setShowBets(true)
        toast.success('Bets decrypted successfully!')
      }
    } catch (error) {
      toast.error('Failed to decrypt bets')
    } finally {
      setDecrypting(false)
    }
  }

  const getTimeLeftDisplay = () => {
    if (!gameStatus?.active || gameStatus.timeLeft <= 0) return "Game Ended"
    
    try {
      return formatDistanceToNow(new Date(Date.now() + gameStatus.timeLeft * 1000), { addSuffix: true })
    } catch {
      return `${Math.floor(gameStatus.timeLeft / 60)}m ${gameStatus.timeLeft % 60}s`
    }
  }

  const getGameEndTime = () => {
    if (!gameStatus?.endTime) return "Not Set"
    
    try {
      return format(new Date(gameStatus.endTime * 1000), 'MMM dd, yyyy HH:mm:ss')
    } catch {
      return "Invalid Date"
    }
  }

  const isOwner = address === '0x1234567890abcdef1234567890abcdef12345678' // Replace with actual owner check

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          FOMO3D Game
        </h1>
        <p className="text-gray-400 text-lg">
          Privacy-preserving last-player-wins gaming experience
        </p>
      </div>

      {/* Connection Warning */}
      {!isConnected && (
        <Card className="border border-yellow-500/30 bg-yellow-500/10">
          <CardBody className="p-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-yellow-400" />
              <div>
                <h3 className="text-yellow-400 font-semibold">Wallet Not Connected</h3>
                <p className="text-yellow-200 text-sm">
                  Please connect your wallet to participate in the game.
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* FHE Status Warning */}
      {isConnected && !fheService.isReady() && (
        <Card className="border border-red-500/30 bg-red-500/10">
          <CardBody className="p-6">
            <div className="flex items-center gap-3">
              <Shield className="w-6 h-6 text-red-400" />
              <div>
                <h3 className="text-red-400 font-semibold">Privacy Layer Not Ready</h3>
                <p className="text-red-200 text-sm">
                  FHEVM is still initializing. Please wait for the privacy layer to be ready.
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Game Status Panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Game Status */}
          <Card className="glass-dark border border-white/20">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between w-full">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Target className="w-6 h-6 text-purple-400" />
                  Game Status
                </h2>
                <Chip
                  color={gameStatus?.active ? "success" : "default"}
                  variant="flat"
                  startContent={gameStatus?.active ? <Zap className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                >
                  {gameStatus?.active ? "Active" : "Inactive"}
                </Chip>
              </div>
            </CardHeader>
            <CardBody className="space-y-6">
              {gameStatus ? (
                <>
                  {/* Game Stats Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center space-y-2">
                      <div className="w-12 h-12 mx-auto bg-purple-500/20 rounded-lg flex items-center justify-center">
                        <Trophy className="w-6 h-6 text-purple-400" />
                      </div>
                      <p className="text-gray-400 text-sm">Round</p>
                      <p className="text-white font-bold text-xl">#{gameStatus.roundId}</p>
                    </div>
                    
                    <div className="text-center space-y-2">
                      <div className="w-12 h-12 mx-auto bg-yellow-500/20 rounded-lg flex items-center justify-center">
                        <Coins className="w-6 h-6 text-yellow-400" />
                      </div>
                      <p className="text-gray-400 text-sm">Prize Pool</p>
                      <p className="text-white font-bold text-xl prize-gradient">
                        {parseFloat(gameStatus.prizePool).toFixed(4)} ETH
                      </p>
                    </div>
                    
                    <div className="text-center space-y-2">
                      <div className="w-12 h-12 mx-auto bg-green-500/20 rounded-lg flex items-center justify-center">
                        <Clock className="w-6 h-6 text-green-400" />
                      </div>
                      <p className="text-gray-400 text-sm">Time Left</p>
                      <p className="text-white font-bold text-lg timer-pulse">
                        {getTimeLeftDisplay()}
                      </p>
                    </div>
                    
                    <div className="text-center space-y-2">
                      <div className="w-12 h-12 mx-auto bg-pink-500/20 rounded-lg flex items-center justify-center">
                        <Crown className="w-6 h-6 text-pink-400" />
                      </div>
                      <p className="text-gray-400 text-sm">Leader</p>
                      <p className="text-white font-bold text-sm font-mono">
                        {gameStatus.leader !== '0x0000000000000000000000000000000000000000' 
                          ? `${gameStatus.leader.slice(0, 6)}...${gameStatus.leader.slice(-4)}`
                          : "None"
                        }
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar for Time Left */}
                  {gameStatus.active && gameStatus.timeLeft > 0 && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Game Progress</span>
                        <span className="text-white">{Math.floor(gameStatus.timeLeft / 60)}m {gameStatus.timeLeft % 60}s</span>
                      </div>
                      <Progress
                        value={Math.min((gameStatus.timeLeft / 600) * 100, 100)}
                        color="primary"
                        className="w-full"
                        classNames={{
                          indicator: "bg-gradient-to-r from-purple-500 to-pink-500"
                        }}
                      />
                    </div>
                  )}

                  {/* Game End Information */}
                  <div className="bg-black/40 rounded-lg p-4 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Game End Time:</span>
                      <span className="text-white font-mono text-sm">{getGameEndTime()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Winner Gets:</span>
                      <span className="text-green-400 font-semibold">95% of Prize Pool</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Platform Fee:</span>
                      <span className="text-gray-300">5%</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    {!gameStatus.active && isOwner && (
                      <Button
                        color="primary"
                        variant="solid"
                        startContent={<Play className="w-4 h-4" />}
                        onClick={startGame}
                        isLoading={txLoading}
                        className="bg-gradient-to-r from-purple-500 to-pink-500"
                      >
                        Start New Game
                      </Button>
                    )}
                    
                    {gameStatus.active && gameStatus.timeLeft <= 0 && (
                      <Button
                        color="success"
                        variant="solid"
                        startContent={<Trophy className="w-4 h-4" />}
                        onClick={endGame}
                        isLoading={txLoading}
                      >
                        End Game & Distribute Prize
                      </Button>
                    )}
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <Spinner size="lg" color="primary" />
                  <p className="text-gray-400 mt-4">Loading game status...</p>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Betting Panel */}
          {gameStatus?.active && gameStatus.timeLeft > 0 && (
            <Card className="glass-dark border border-white/20">
              <CardHeader>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Coins className="w-5 h-5 text-yellow-400" />
                  Place Your Bet
                </h3>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="space-y-2">
                  <label className="text-gray-300 text-sm font-medium">Bet Amount (ETH)</label>
                  <Input
                    type="number"
                    placeholder="0.01"
                    min="0.01"
                    step="0.01"
                    value={betAmount}
                    onChange={(e) => setBetAmount(e.target.value)}
                    startContent={<Coins className="w-4 h-4 text-gray-400" />}
                    classNames={{
                      input: "text-white",
                      inputWrapper: "bg-black/40 border border-white/20"
                    }}
                  />
                  <p className="text-gray-400 text-xs">
                    Minimum bet: 0.01 ETH • Each bet extends timer by 10 minutes
                  </p>
                </div>

                <Button
                  color="primary"
                  variant="solid"
                  size="lg"
                  startContent={<Target className="w-5 h-5" />}
                  onClick={handlePlaceBet}
                  isLoading={txLoading}
                  isDisabled={!isConnected || !fheService.isReady() || !betAmount || parseFloat(betAmount) < 0.01}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold"
                >
                  {txLoading ? 'Placing Bet...' : 'Place Encrypted Bet'}
                </Button>

                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-blue-400" />
                    <span className="text-blue-300 text-sm font-medium">Privacy Protected</span>
                  </div>
                  <p className="text-blue-200 text-xs mt-1">
                    Your bet amount is encrypted using FHEVM technology and remains completely private.
                  </p>
                </div>
              </CardBody>
            </Card>
          )}
        </div>

        {/* User Stats Panel */}
        <div className="space-y-6">
          {/* Personal Stats */}
          <Card className="glass-dark border border-white/20">
            <CardHeader>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-400" />
                Your Stats
              </h3>
            </CardHeader>
            <CardBody className="space-y-4">
              {isConnected ? (
                <>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Wallet:</span>
                      <code className="text-purple-300 text-sm">
                        {address?.slice(0, 6)}...{address?.slice(-4)}
                      </code>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Encrypted Bets:</span>
                      <Chip
                        color={hasEncryptedBets ? "success" : "default"}
                        variant="flat"
                        size="sm"
                      >
                        {hasEncryptedBets ? "Yes" : "None"}
                      </Chip>
                    </div>

                    {showBets && revealedBets && (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Total Bets:</span>
                        <span className="text-green-400 font-semibold">
                          {parseFloat(revealedBets).toFixed(4)} ETH
                        </span>
                      </div>
                    )}
                  </div>

                  <Divider className="bg-white/10" />

                  {/* Reveal Bets Section */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300 text-sm font-medium">Bet Revelation</span>
                      <Button
                        size="sm"
                        variant="light"
                        startContent={showBets ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        onClick={() => setShowBets(!showBets)}
                        className="text-gray-400 hover:text-white"
                      >
                        {showBets ? 'Hide' : 'Show'}
                      </Button>
                    </div>

                    {showBets && (
                      <div className="space-y-3">
                        {!revealedBets ? (
                          <Button
                            color="warning"
                            variant="flat"
                            size="sm"
                            startContent={<Eye className="w-4 h-4" />}
                            onClick={handleRevealBets}
                            isLoading={decrypting}
                            isDisabled={!hasEncryptedBets}
                            className="w-full"
                          >
                            {decrypting ? 'Decrypting...' : 'Reveal My Bets'}
                          </Button>
                        ) : (
                          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                            <div className="flex items-center gap-2">
                              <CheckCircle className="w-4 h-4 text-green-400" />
                              <span className="text-green-300 text-sm">Bets Revealed</span>
                            </div>
                            <p className="text-green-200 text-xs mt-1">
                              Your total bets: {parseFloat(revealedBets).toFixed(4)} ETH
                            </p>
                          </div>
                        )}

                        <Button
                          color="primary"
                          variant="flat"
                          size="sm"
                          startContent={<Trophy className="w-4 h-4" />}
                          onClick={revealBets}
                          isLoading={txLoading}
                          isDisabled={!hasEncryptedBets}
                          className="w-full"
                        >
                          Submit to Leaderboard
                        </Button>
                      </div>
                    )}

                    <p className="text-gray-400 text-xs">
                      Reveal your bets to appear on the public leaderboard while keeping individual bet amounts private.
                    </p>
                  </div>
                </>
              ) : (
                <div className="text-center py-6">
                  <Shield className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                  <p className="text-gray-400 text-sm">Connect wallet to view stats</p>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Game Info */}
          <Card className="glass-dark border border-white/20">
            <CardHeader>
              <h3 className="text-xl font-bold text-white">Game Info</h3>
            </CardHeader>
            <CardBody className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Min Bet:</span>
                <span className="text-white">0.01 ETH</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Timer Extension:</span>
                <span className="text-white">10 minutes</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Winner Share:</span>
                <span className="text-green-400">95%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Platform Fee:</span>
                <span className="text-gray-300">5%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Privacy:</span>
                <span className="text-blue-400">FHEVM Encrypted</span>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}
