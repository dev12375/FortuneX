import React, { useState, useEffect } from 'react'
import { useAccount } from 'wagmi'
import { Button, Card, CardBody, CardHeader, Chip } from '@heroui/react'
import { 
  Trophy, 
  Clock, 
  Users, 
  AlertTriangle, 
  Sparkles,
  Play,
  Zap,
  Shield,
  Timer,
  Coins,
  Plus,
  Crown
} from 'lucide-react'
import { useFHEVM } from '@/contexts/FHEVMContext'
import { useGameContract } from '@/lib/hooks/useGameContract'

export default function GamePage() {
  const { address, isConnected } = useAccount()
  const { instance, isInitialized } = useFHEVM()
  const { 
    currentPool, 
    pools, 
    gameStats,
    createPool, 
    stakeInCurrentPool, 
    finalizePool,
    claimWinnerPrize,
    loading, 
    txLoading,
    fetchCurrentPool,
    fetchAllPools,
    fetchGameStats
  } = useGameContract()
  

  const [error, setError] = useState('')

  // Refresh data on component mount
  useEffect(() => {
    if (isConnected) {
      fetchGameStats()
      fetchCurrentPool()
      fetchAllPools()
    }
  }, [isConnected, fetchGameStats, fetchCurrentPool, fetchAllPools])

  // Format time in MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handleStake = async () => {
    if (!address || !isConnected) {
      setError('Please connect your wallet')
      return
    }

    if (!currentPool || !currentPool.isActive) {
      setError('No active pool to stake in')
      return
    }

    try {
      setError('')
      await stakeInCurrentPool()
    } catch (err: any) {
      setError(err.message || 'Failed to stake')
    }
  }

  const handleCreatePool = async () => {
    if (!address || !isConnected) {
      setError('Please connect your wallet')
      return
    }

    try {
      setError('')
      console.log('🚀 Starting pool creation...')
      console.log('📄 Contract address:', '0x594f4e8b3691922cA28B7a87865Aae9327eB1ce9')
      console.log('👤 User address:', address)
      
      await createPool()
    } catch (err: any) {
      console.error('❌ Pool creation failed:', err)
      setError(err.message || 'Failed to create pool')
    }
  }

  // Calculate time remaining for current pool
  const timeRemaining = currentPool 
    ? Math.max(0, currentPool.endTime - Math.floor(Date.now() / 1000))
    : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full text-primary font-medium mb-6">
            <Crown className="w-4 h-4" />
            Multi-Pool Arena
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-4">
            FORTUNE-X
          </h1>
          
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Last player wins 95% of the pool! Stake 0.1 ETH to extend countdown by 10 minutes
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <Card className="border border-destructive/30 bg-destructive/5 mb-8">
            <CardBody className="p-6">
              <div className="flex items-center gap-4">
                <AlertTriangle className="w-8 h-8 text-destructive flex-shrink-0" />
                <div>
                  <h3 className="font-bold text-destructive text-lg">Error</h3>
                  <p className="text-destructive/80">{error}</p>
                </div>
              </div>
            </CardBody>
          </Card>
        )}

        {/* Connection Warning */}
        {!isConnected && (
          <Card className="border border-amber-500/30 bg-amber-50/80 mb-8">
            <CardBody className="p-6">
              <div className="flex items-center gap-4">
                <AlertTriangle className="w-8 h-8 text-amber-600 flex-shrink-0" />
                <div>
                  <h3 className="font-bold text-amber-800 text-lg">Connect Your Wallet</h3>
                  <p className="text-amber-700">Please connect your wallet to participate in pools.</p>
                </div>
              </div>
            </CardBody>
          </Card>
        )}



        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Game Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Current Pool */}
            {currentPool ? (
              <Card className="border-2 border-primary/20 shadow-xl">
                <CardHeader className="text-center pb-4 bg-gradient-to-r from-primary/5 to-accent/5">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Trophy className="h-6 w-6 text-primary" />
                    <h2 className="text-2xl font-bold">Pool #{currentPool.poolId}</h2>
                  </div>
                  <div className="text-5xl font-bold text-primary mb-2">
                    {currentPool.totalPrize} ETH
                  </div>
                  <Chip 
                    color={currentPool.isActive ? "success" : "default"}
                    variant="flat"
                    className="text-sm"
                  >
                    {currentPool.isActive ? "Active" : "Ended"}
                  </Chip>
                </CardHeader>

                <CardBody className="space-y-6 p-6">
                  {/* Countdown */}
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <Clock className="h-5 w-5 text-accent" />
                      <span className="text-sm text-muted-foreground">Time Remaining</span>
                    </div>
                    <div
                      className={`text-4xl font-mono font-bold ${
                        timeRemaining < 60 ? "text-destructive animate-pulse" : "text-accent"
                      }`}
                    >
                      {formatTime(timeRemaining)}
                    </div>
                  </div>

                  <div className="border-t border-border my-6"></div>

                  {/* Game Info */}
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">Participants</span>
                      </div>
                      <div className="text-2xl font-bold">{currentPool.participants}</div>
                    </div>
                    <div>
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Zap className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">Last Player</span>
                      </div>
                      <div className="text-sm font-mono bg-muted px-2 py-1 rounded">
                        {currentPool.lastPlayer}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-border my-6"></div>

                  {/* Action Buttons */}
                  <div className="text-center space-y-4">
                    {timeRemaining > 0 && currentPool.isActive ? (
                      // Pool is still active - show stake button
                      <>
                        <div className="text-sm text-muted-foreground">Stake 0.1 ETH to extend by 10 minutes</div>
                        <Button
                          size="lg"
                          className="w-full text-lg font-bold bg-primary hover:bg-primary/90"
                          onClick={handleStake}
                          disabled={!isConnected || txLoading}
                        >
                          {txLoading ? (
                            <div className="flex items-center gap-2">
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                              Processing...
                            </div>
                          ) : (
                            <>
                              <Coins className="mr-2 h-5 w-5" />
                              Stake 0.1 ETH
                            </>
                          )}
                        </Button>
                      </>
                    ) : timeRemaining === 0 && currentPool.isActive ? (
                      // Pool has ended but not finalized - show finalize button
                      <>
                        <div className="text-sm text-destructive">⏰ Pool has ended! It needs to be finalized.</div>
                        <Button
                          size="lg"
                          className="w-full text-lg font-bold bg-orange-500 hover:bg-orange-600"
                          onClick={() => finalizePool(currentPool.poolId)}
                          disabled={!isConnected || txLoading}
                        >
                          {txLoading ? (
                            <div className="flex items-center gap-2">
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                              Processing...
                            </div>
                          ) : (
                            <>
                              <Trophy className="mr-2 h-5 w-5" />
                              Finalize Pool
                            </>
                          )}
                        </Button>
                      </>
                    ) : (
                      // Pool has been finalized
                      <div className="text-center space-y-4">
                        <div className="text-sm text-muted-foreground">🏆 Pool has been finalized</div>
                        <div className="text-sm text-primary font-semibold">
                          Winner: {currentPool.winner}
                        </div>
                        
                        {/* Claim Prize Button for Winner */}
                        {address && currentPool.winner && 
                         address.toLowerCase() === currentPool.winner.toLowerCase() && (
                          <div className="space-y-2">
                            <div className="text-sm text-green-600 font-medium">
                              🎉 Congratulations! You won this pool!
                            </div>
                            <Button
                              size="lg"
                              className="w-full text-lg font-bold bg-green-600 hover:bg-green-700"
                              onClick={() => claimWinnerPrize(currentPool.poolId)}
                              disabled={!isConnected || txLoading}
                            >
                              {txLoading ? (
                                <div className="flex items-center gap-2">
                                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                  Claiming...
                                </div>
                              ) : (
                                <>
                                  <Trophy className="mr-2 h-5 w-5" />
                                  Claim Prize ({(parseFloat(currentPool.totalPrize) * 0.95).toFixed(3)} ETH)
                                </>
                              )}
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Prize Distribution */}
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">Prize Distribution</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Winner (95%)</span>
                        <span className="font-bold text-primary">
                          {(parseFloat(currentPool.totalPrize) * 0.95).toFixed(3)} ETH
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Platform Fee (5%)</span>
                        <span className="text-muted-foreground">
                          {(parseFloat(currentPool.totalPrize) * 0.05).toFixed(3)} ETH
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Privacy Notice */}
                  <div className="bg-green-50/50 border border-green-200 p-4 rounded-lg">
                    <div className="flex items-start gap-3">
                      <Shield className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-green-800 mb-1">Privacy Protected</h4>
                        <p className="text-sm text-green-700">
                          Using Zama FHEVM technology, your participation data is encrypted to ensure fairness while protecting privacy.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>
            ) : !loading && (
              <Card className="border-2 border-dashed border-muted-foreground/30">
                <CardBody className="p-8 text-center">
                  <Trophy className="w-16 h-16 text-muted-foreground/50 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-muted-foreground mb-2">No Active Pool</h2>
                  <p className="text-muted-foreground mb-6">
                    Create the first pool to start the game!
                  </p>
                  <Button
                    size="lg"
                    className="bg-primary hover:bg-primary/90"
                    onClick={handleCreatePool}
                    disabled={!isConnected || txLoading}
                  >
                    <Plus className="mr-2 h-5 w-5" />
                    Create First Pool
                  </Button>
                </CardBody>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Game Stats */}
            {gameStats && (
              <Card>
                <CardHeader>
                  <h3 className="text-xl font-bold">Game Statistics</h3>
                </CardHeader>
                <CardBody className="space-y-3">
                  <div className="flex justify-between">
                    <span>Total Pools:</span>
                    <span className="font-bold">{gameStats.totalPools}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Current Active Pool:</span>
                    <span className="font-bold">{gameStats.currentActivePool || 'None'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Contract Balance:</span>
                    <span className="font-bold">{gameStats.contractBalance} ETH</span>
                  </div>
                </CardBody>
              </Card>
            )}

            {/* Create Pool */}
            <Card>
              <CardHeader>
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Create Pool
                </h3>
              </CardHeader>
              <CardBody className="space-y-4">
                {!currentPool ? (
                  // No pool exists
                  <div className="space-y-3">
                    <div className="text-sm text-muted-foreground">
                      No active pool. Create the first pool!
                    </div>
                    <Button 
                      className="w-full bg-primary hover:bg-primary/90"
                      onClick={handleCreatePool}
                      disabled={!isConnected || txLoading}
                    >
                      {txLoading ? "Creating..." : "Create First Pool"}
                    </Button>
                  </div>
                ) : timeRemaining > 0 && currentPool.isActive ? (
                  // Pool is still active
                  <div className="text-center space-y-2">
                    <div className="text-sm text-muted-foreground">Pool #{currentPool.poolId} is still active</div>
                    <div className="text-xs text-muted-foreground">Wait for current pool to end</div>
                  </div>
                ) : timeRemaining === 0 && currentPool.isActive ? (
                  // Pool ended but not finalized
                  <div className="space-y-3">
                    <div className="text-sm text-orange-600">
                      ⏰ Current pool has ended. You can create a new pool (it will auto-finalize the previous one).
                    </div>
                    <Button 
                      className="w-full bg-primary hover:bg-primary/90"
                      onClick={handleCreatePool}
                      disabled={!isConnected || txLoading}
                    >
                      {txLoading ? "Creating..." : "Create New Pool"}
                    </Button>
                  </div>
                ) : (
                  // Pool finalized - can create new one
                  <div className="space-y-3">
                    <div className="text-sm text-muted-foreground">
                      Previous pool completed. Ready for new pool!
                    </div>
                    <Button 
                      className="w-full bg-primary hover:bg-primary/90"
                      onClick={handleCreatePool}
                      disabled={!isConnected || txLoading}
                    >
                      {txLoading ? "Creating..." : "Create New Pool"}
                    </Button>
                  </div>
                )}
                <div className="text-xs text-muted-foreground text-center">
                  Creates pool with 0.1 ETH stake
                </div>
              </CardBody>
            </Card>

            {/* Pool History */}
            {pools.length > 0 && (
              <Card>
                <CardHeader>
                  <h3 className="text-xl font-bold">Pool History</h3>
                </CardHeader>
                <CardBody className="space-y-3">
                  {pools.slice(0, 5).map((pool) => (
                    <div
                      key={pool.poolId}
                      className="p-3 rounded-lg border border-border"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-semibold">Pool #{pool.poolId}</span>
                        <Chip 
                          color={pool.isActive ? "success" : "default"}
                          variant="flat"
                          size="sm"
                        >
                          {pool.isActive ? "Active" : "Ended"}
                        </Chip>
                      </div>
                      <div className="text-lg font-bold text-primary mb-1">
                        {pool.totalPrize} ETH
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {pool.participants} participants
                      </div>
                      {pool.winner && !pool.isActive && (
                        <div className="space-y-2 mt-2">
                          <div className="text-xs text-muted-foreground">
                            Winner: {pool.winner}
                          </div>
                          
                          {/* Claim button for winner */}
                          {address && pool.winner && 
                           address.toLowerCase() === pool.winner.toLowerCase() && (
                            <Button
                              size="sm"
                              className="w-full text-xs bg-green-600 hover:bg-green-700"
                              onClick={() => claimWinnerPrize(pool.poolId)}
                              disabled={!isConnected || txLoading}
                            >
                              {txLoading ? "Claiming..." : "Claim Prize"}
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </CardBody>
              </Card>
            )}

            {/* Game Rules */}
            <Card>
              <CardHeader>
                <h3 className="text-xl font-bold">Game Rules</h3>
              </CardHeader>
              <CardBody className="space-y-2 text-sm">
                <div>• Anyone can create a pool</div>
                <div>• Previous pool must end before creating new one</div>
                <div>• Stake 0.1 ETH to extend countdown by 10 minutes</div>
                <div>• Last player wins 95% of the pool</div>
                <div>• Platform takes 5% service fee</div>
                <div>• Game ends when countdown reaches zero</div>
                <div>• FHEVM protects privacy data</div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}