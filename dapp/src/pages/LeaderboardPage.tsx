import { useState, useEffect } from 'react'
import { useAccount } from 'wagmi'
import { 
  Card, 
  CardBody, 
  CardHeader, 
  Chip, 
  Button,
  Spinner
} from '@heroui/react'
import { 
  Trophy, 
  Medal, 
  Crown, 
  RefreshCw,
  Users,
  Target,
  Clock,
  Coins,
  Award,
  Calendar,
  Zap
} from 'lucide-react'
import { useGameContract } from '@/lib/hooks/useGameContract'

interface Winner {
  poolId: number
  winner: string
  prize: string
  participants: number
  createdAt: number
  endTime: number
}

export default function LeaderboardPage() {
  const { currentPool, pools, gameStats, fetchAllPools, fetchCurrentPool, fetchGameStats, claimWinnerPrize, txLoading } = useGameContract()
  const { address, isConnected } = useAccount()
  
  const [winners, setWinners] = useState<Winner[]>([])
  const [refreshing, setRefreshing] = useState(false)

  const fetchWinners = async () => {
    setRefreshing(true)
    try {
      await fetchGameStats()
      await fetchCurrentPool()
      await fetchAllPools()
    } catch (error) {
      console.error('Failed to fetch winners:', error)
    } finally {
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchWinners()
  }, [])

  // Process pools data to extract winners
  useEffect(() => {
    if (pools && pools.length > 0) {
      const finishedPools = pools
        .filter(pool => pool.isFinalized && pool.winner && pool.winner !== '0x0000000000000000000000000000000000000000')
        .map(pool => ({
          poolId: pool.poolId,
          winner: pool.winner,
          prize: (parseFloat(pool.totalPrize) * 0.95).toFixed(4), // 95% to winner
          participants: pool.participants,
          createdAt: pool.createdAt,
          endTime: pool.endTime
        }))
        .sort((a, b) => b.poolId - a.poolId) // Sort by newest first
      
      setWinners(finishedPools)
    }
  }, [pools])

  const formatAddress = (address: string) => {
    return address // 显示完整地址
  }

  const formatTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString()
  }

  const timeRemaining = currentPool 
    ? Math.max(0, currentPool.endTime - Math.floor(Date.now() / 1000))
    : 0

  const formatTimeRemaining = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    
    if (hours > 0) {
      return `${hours}h ${mins}m ${secs}s`
    } else if (mins > 0) {
      return `${mins}m ${secs}s`
    } else {
      return `${secs}s`
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full text-primary font-medium mb-6">
            <Trophy className="w-4 h-4" />
            Hall of Champions
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-4">
            Leaderboard
          </h1>
          
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Current round status and historical winners of FORTUNE-X pools
          </p>
        </div>



        {/* Current Round Status */}
        {currentPool && (
          <Card className="border-2 border-primary/20 shadow-xl mb-8">
            <CardHeader className="text-center pb-4 bg-gradient-to-r from-primary/5 to-accent/5">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Zap className="h-6 w-6 text-primary" />
                <h2 className="text-2xl font-bold">Current Pool #{currentPool.poolId}</h2>
              </div>
              <Chip 
                color={currentPool.isActive ? "success" : "default"}
                variant="flat"
                className="text-sm"
              >
                {currentPool.isActive ? "Active" : "Ended"}
              </Chip>
            </CardHeader>

            <CardBody className="p-6">
              <div className="grid md:grid-cols-4 gap-6 text-center">
                <div>
                  <div className="flex items-center justify-center gap-1 mb-2">
                    <Coins className="h-5 w-5 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Prize Pool</span>
                  </div>
                  <div className="text-2xl font-bold text-primary">{currentPool.totalPrize} ETH</div>
                </div>
                
                <div>
                  <div className="flex items-center justify-center gap-1 mb-2">
                    <Users className="h-5 w-5 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Participants</span>
                  </div>
                  <div className="text-2xl font-bold">{currentPool.participants}</div>
                </div>
                
                <div>
                  <div className="flex items-center justify-center gap-1 mb-2">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Time Remaining</span>
                  </div>
                  <div
                    className={`text-2xl font-mono font-bold ${
                      timeRemaining < 60 ? "text-destructive animate-pulse" : "text-accent"
                    }`}
                  >
                    {formatTimeRemaining(timeRemaining)}
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center justify-center gap-1 mb-2">
                    <Crown className="h-5 w-5 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Last Player</span>
                  </div>
                  <div className="text-sm font-mono bg-muted px-2 py-1 rounded">
                    {formatAddress(currentPool.lastPlayer)}
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border border-border">
            <CardBody className="text-center space-y-2">
              <div className="w-12 h-12 mx-auto bg-primary/20 rounded-lg flex items-center justify-center">
                <Target className="w-6 h-6 text-primary" />
              </div>
              <p className="text-muted-foreground text-sm">Total Pools</p>
              <p className="font-bold text-2xl">{gameStats?.totalPools || 0}</p>
            </CardBody>
          </Card>

          <Card className="border border-border">
            <CardBody className="text-center space-y-2">
              <div className="w-12 h-12 mx-auto bg-accent/20 rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-accent" />
              </div>
              <p className="text-muted-foreground text-sm">Completed Pools</p>
              <p className="font-bold text-2xl">{winners.length}</p>
            </CardBody>
          </Card>

          <Card className="border border-border">
            <CardBody className="text-center space-y-2">
              <div className="w-12 h-12 mx-auto bg-chart-3/20 rounded-lg flex items-center justify-center">
                <Coins className="w-6 h-6 text-chart-3" />
              </div>
              <p className="text-muted-foreground text-sm">Total Distributed</p>
              <p className="font-bold text-2xl">
                {winners.reduce((sum, w) => sum + parseFloat(w.prize), 0).toFixed(2)} ETH
              </p>
            </CardBody>
          </Card>

          <Card className="border border-border">
            <CardBody className="text-center space-y-2 justify-between">
              <div className="w-12 h-12 mx-auto bg-chart-4/20 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-chart-4" />
              </div>
              <p className="text-muted-foreground text-sm">Active Pool</p>
              <p className="font-bold text-2xl">#{gameStats?.currentActivePool || 0}</p>
              <Button
                size="sm"
                variant="light"
                startContent={<RefreshCw className="w-4 h-4" />}
                onClick={fetchWinners}
                isLoading={refreshing}
                className="mt-2"
              >
                Refresh
              </Button>
            </CardBody>
          </Card>
        </div>

        {/* Historical Winners */}
        <Card className="border border-border">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between w-full">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Trophy className="w-6 h-6 text-primary" />
                Historical Winners
              </h2>
            </div>
          </CardHeader>
          <CardBody>
            {winners.length === 0 ? (
              <div className="text-center py-12">
                <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">No Winners Yet</h3>
                <p className="text-muted-foreground text-sm max-w-md mx-auto">
                  No pools have been completed yet. Be the first to win a pool and claim your place in history!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Latest Winner Highlight */}
                {winners.length > 0 && (
                  <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5">
                    <CardBody className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center">
                          <Crown className="w-8 h-8 text-primary" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-lg font-bold">Latest Winner</h3>
                            <Chip color="success" variant="flat" size="sm">Pool #{winners[0].poolId}</Chip>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {formatAddress(winners[0].winner)} won {winners[0].prize} ETH
                          </p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Users className="w-4 h-4" />
                              {winners[0].participants} participants
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {formatTime(winners[0].endTime)}
                            </span>
                          </div>
                        </div>
                        
                        {/* Claim button for latest winner */}
                        {address && winners[0].winner && 
                         address.toLowerCase() === winners[0].winner.toLowerCase() && (
                          <div className="mt-4">
                            <Button
                              className="bg-green-600 hover:bg-green-700 text-white"
                              onClick={() => claimWinnerPrize(winners[0].poolId)}
                              disabled={!isConnected || txLoading}
                              startContent={<Trophy className="w-4 h-4" />}
                            >
                              {txLoading ? "Claiming..." : `Claim ${winners[0].prize} ETH Prize`}
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardBody>
                  </Card>
                )}

                {/* Winners List */}
                <div className="space-y-3">
                  {winners.map((winner, index) => (
                    <Card key={winner.poolId} className="border border-border hover:border-primary/30 transition-colors">
                      <CardBody className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                              {index === 0 && <Crown className="w-5 h-5 text-yellow-500" />}
                              {index === 1 && <Medal className="w-5 h-5 text-gray-400" />}
                              {index === 2 && <Medal className="w-5 h-5 text-amber-600" />}
                              {index > 2 && (
                                <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center text-sm font-bold">
                                  #{index + 1}
                                </div>
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-bold">Pool #{winner.poolId}</span>
                                <Chip variant="flat" size="sm">Winner</Chip>
                              </div>
                              <p className="text-sm text-muted-foreground font-mono">
                                {formatAddress(winner.winner)}
                              </p>
                            </div>
                          </div>
                          
                          <div className="text-right space-y-2">
                            <div>
                              <p className="font-bold text-lg text-primary">{winner.prize} ETH</p>
                              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Users className="w-3 h-3" />
                                  {winner.participants}
                                </span>
                                <span>{formatTime(winner.endTime)}</span>
                              </div>
                            </div>
                            
                            {/* Claim button for winner */}
                            {address && winner.winner && 
                             address.toLowerCase() === winner.winner.toLowerCase() && (
                              <Button
                                size="sm"
                                className="bg-green-600 hover:bg-green-700 text-white"
                                onClick={() => claimWinnerPrize(winner.poolId)}
                                disabled={!isConnected || txLoading}
                                startContent={<Trophy className="w-3 h-3" />}
                              >
                                {txLoading ? "Claiming..." : "Claim Prize"}
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardBody>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
