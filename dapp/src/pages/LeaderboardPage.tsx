import { useState, useEffect } from 'react'
import { 
  Card, 
  CardBody, 
  CardHeader, 
  Chip, 
  Button,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Spinner,
  Avatar
} from '@heroui/react'
import { 
  Trophy, 
  Medal, 
  Crown, 
  Eye, 
  Refresh,
  TrendingUp,
  Users,
  Target
} from 'lucide-react'
import { useGameContract } from '@/lib/hooks/useGameContract'

interface LeaderboardEntry {
  rank: number
  player: string
  amount: string
  hasRevealed: boolean
}

export default function LeaderboardPage() {
  const { getRevealedPlayers, gameStatus } = useGameContract()
  
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  const fetchLeaderboard = async () => {
    setLoading(true)
    try {
      const revealedBets = await getRevealedPlayers()
      
      const entries: LeaderboardEntry[] = revealedBets.map((bet, index) => ({
        rank: index + 1,
        player: bet.player,
        amount: bet.amount,
        hasRevealed: bet.hasRevealed
      }))

      setLeaderboard(entries)
      setLastUpdate(new Date())
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLeaderboard()
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchLeaderboard, 30000)
    return () => clearInterval(interval)
  }, [])

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-5 h-5 text-yellow-400" />
      case 2:
        return <Medal className="w-5 h-5 text-gray-300" />
      case 3:
        return <Medal className="w-5 h-5 text-amber-600" />
      default:
        return <span className="text-gray-400 font-bold">#{rank}</span>
    }
  }

  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-r from-yellow-400/20 to-yellow-600/20 border-yellow-400/30"
      case 2:
        return "bg-gradient-to-r from-gray-300/20 to-gray-500/20 border-gray-300/30"
      case 3:
        return "bg-gradient-to-r from-amber-600/20 to-amber-800/20 border-amber-600/30"
      default:
        return "bg-white/5 border-white/10"
    }
  }

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const totalRevealed = leaderboard.length
  const totalBetsRevealed = leaderboard.reduce((sum, entry) => sum + parseFloat(entry.amount), 0)

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          Leaderboard
        </h1>
        <p className="text-gray-400 text-lg">
          Top players who revealed their encrypted bets
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="glass-dark border border-white/20">
          <CardBody className="text-center space-y-2">
            <div className="w-12 h-12 mx-auto bg-purple-500/20 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-400" />
            </div>
            <p className="text-gray-400 text-sm">Revealed Players</p>
            <p className="text-white font-bold text-2xl">{totalRevealed}</p>
          </CardBody>
        </Card>

        <Card className="glass-dark border border-white/20">
          <CardBody className="text-center space-y-2">
            <div className="w-12 h-12 mx-auto bg-yellow-500/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-yellow-400" />
            </div>
            <p className="text-gray-400 text-sm">Total Revealed</p>
            <p className="text-white font-bold text-2xl">{totalBetsRevealed.toFixed(4)} ETH</p>
          </CardBody>
        </Card>

        <Card className="glass-dark border border-white/20">
          <CardBody className="text-center space-y-2">
            <div className="w-12 h-12 mx-auto bg-green-500/20 rounded-lg flex items-center justify-center">
              <Target className="w-6 h-6 text-green-400" />
            </div>
            <p className="text-gray-400 text-sm">Current Round</p>
            <p className="text-white font-bold text-2xl">#{gameStatus?.roundId || 0}</p>
          </CardBody>
        </Card>

        <Card className="glass-dark border border-white/20">
          <CardBody className="text-center space-y-2">
            <div className="w-12 h-12 mx-auto bg-pink-500/20 rounded-lg flex items-center justify-center">
              <Trophy className="w-6 h-6 text-pink-400" />
            </div>
            <p className="text-gray-400 text-sm">Prize Pool</p>
            <p className="text-white font-bold text-2xl prize-gradient">
              {gameStatus ? parseFloat(gameStatus.prizePool).toFixed(4) : '0.0000'} ETH
            </p>
          </CardBody>
        </Card>
      </div>

      {/* Leaderboard Table */}
      <Card className="glass-dark border border-white/20">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between w-full">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Trophy className="w-6 h-6 text-yellow-400" />
              Top Players
            </h2>
            <div className="flex items-center gap-3">
              {lastUpdate && (
                <span className="text-gray-400 text-sm">
                  Last updated: {lastUpdate.toLocaleTimeString()}
                </span>
              )}
              <Button
                size="sm"
                variant="light"
                startContent={<Refresh className="w-4 h-4" />}
                onClick={fetchLeaderboard}
                isLoading={loading}
                className="text-gray-400 hover:text-white"
              >
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="text-center py-12">
              <Spinner size="lg" color="primary" />
              <p className="text-gray-400 mt-4">Loading leaderboard...</p>
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="text-center py-12">
              <Eye className="w-12 h-12 text-gray-500 mx-auto mb-4" />
              <h3 className="text-gray-300 font-semibold text-lg mb-2">No Revealed Bets Yet</h3>
              <p className="text-gray-400 text-sm max-w-md mx-auto">
                Players haven't revealed their encrypted bets yet. Be the first to appear on the leaderboard 
                by revealing your bets in the game!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Top 3 Podium */}
              {leaderboard.length >= 3 && (
                <div className="grid grid-cols-3 gap-4 mb-8">
                  {/* 2nd Place */}
                  <div className="order-1">
                    <Card className={`${getRankStyle(2)} h-32`}>
                      <CardBody className="text-center space-y-2">
                        <Medal className="w-8 h-8 text-gray-300 mx-auto" />
                        <p className="text-gray-300 font-bold">2nd</p>
                        <p className="text-white text-sm font-mono">
                          {formatAddress(leaderboard[1].player)}
                        </p>
                        <p className="text-gray-300 font-semibold">
                          {parseFloat(leaderboard[1].amount).toFixed(4)} ETH
                        </p>
                      </CardBody>
                    </Card>
                  </div>
                  
                  {/* 1st Place */}
                  <div className="order-2">
                    <Card className={`${getRankStyle(1)} h-40`}>
                      <CardBody className="text-center space-y-2">
                        <Crown className="w-10 h-10 text-yellow-400 mx-auto animate-pulse-slow" />
                        <p className="text-yellow-400 font-bold text-lg">1st</p>
                        <p className="text-white font-bold font-mono">
                          {formatAddress(leaderboard[0].player)}
                        </p>
                        <p className="text-yellow-400 font-bold text-lg">
                          {parseFloat(leaderboard[0].amount).toFixed(4)} ETH
                        </p>
                        <Chip color="warning" variant="flat" size="sm">
                          Top Player
                        </Chip>
                      </CardBody>
                    </Card>
                  </div>
                  
                  {/* 3rd Place */}
                  <div className="order-3">
                    <Card className={`${getRankStyle(3)} h-32`}>
                      <CardBody className="text-center space-y-2">
                        <Medal className="w-8 h-8 text-amber-600 mx-auto" />
                        <p className="text-amber-600 font-bold">3rd</p>
                        <p className="text-white text-sm font-mono">
                          {formatAddress(leaderboard[2].player)}
                        </p>
                        <p className="text-amber-600 font-semibold">
                          {parseFloat(leaderboard[2].amount).toFixed(4)} ETH
                        </p>
                      </CardBody>
                    </Card>
                  </div>
                </div>
              )}

              {/* Full Leaderboard Table */}
              <Table
                aria-label="Leaderboard"
                classNames={{
                  wrapper: "bg-transparent",
                  th: "bg-white/10 text-gray-300",
                  tbody: "space-y-2",
                }}
              >
                <TableHeader>
                  <TableColumn>RANK</TableColumn>
                  <TableColumn>PLAYER</TableColumn>
                  <TableColumn>TOTAL BETS</TableColumn>
                  <TableColumn>STATUS</TableColumn>
                </TableHeader>
                <TableBody>
                  {leaderboard.map((entry) => (
                    <TableRow 
                      key={entry.player}
                      className={`${getRankStyle(entry.rank)} rounded-lg border`}
                    >
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getRankIcon(entry.rank)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar
                            size="sm"
                            name={entry.player}
                            className="bg-gradient-to-br from-purple-500 to-pink-500"
                          />
                          <div>
                            <p className="text-white font-mono text-sm">
                              {formatAddress(entry.player)}
                            </p>
                            <p className="text-gray-400 text-xs">
                              {entry.rank <= 3 ? 'Top Player' : 'Player'}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-right">
                          <p className="text-white font-bold">
                            {parseFloat(entry.amount).toFixed(4)} ETH
                          </p>
                          <p className="text-gray-400 text-xs">
                            ${(parseFloat(entry.amount) * 2000).toFixed(2)} USD
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Chip
                          color="success"
                          variant="flat"
                          size="sm"
                          startContent={<Eye className="w-3 h-3" />}
                        >
                          Revealed
                        </Chip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Privacy Notice */}
      <Card className="glass-dark border border-blue-500/30 bg-blue-500/10">
        <CardBody className="p-6">
          <div className="flex items-start gap-4">
            <Eye className="w-6 h-6 text-blue-400 mt-1" />
            <div>
              <h3 className="text-blue-300 font-semibold mb-2">Privacy Notice</h3>
              <p className="text-blue-200 text-sm leading-relaxed">
                This leaderboard only shows players who have voluntarily revealed their total bet amounts. 
                All individual bet transactions remain encrypted and private. Players can choose to reveal 
                their totals for leaderboard participation while maintaining transaction-level privacy.
              </p>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
