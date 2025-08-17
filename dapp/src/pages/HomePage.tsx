import { Link } from 'react-router-dom'
import { Button, Card, CardBody, Chip } from '@heroui/react'
import { 
  Play, 
  Shield, 
  Trophy, 
  Zap, 
  Clock, 
  Coins, 
  Eye, 
  Lock,
  ArrowRight,
  Gamepad2
} from 'lucide-react'
import { useGameContract } from '@/lib/hooks/useGameContract'
import { formatDistanceToNow } from 'date-fns'

export default function HomePage() {
  const { gameStatus } = useGameContract()

  const features = [
    {
      icon: Shield,
      title: 'Privacy-First',
      description: 'All bet amounts are encrypted using FHEVM technology. Your privacy is guaranteed.',
      color: 'text-blue-400'
    },
    {
      icon: Zap,
      title: 'Instant Gameplay',
      description: 'Join the game instantly. Each bet extends the timer by 10 minutes.',
      color: 'text-yellow-400'
    },
    {
      icon: Trophy,
      title: 'Winner Takes All',
      description: 'Last player when timer hits zero wins 95% of the total prize pool.',
      color: 'text-green-400'
    },
    {
      icon: Eye,
      title: 'Optional Transparency',
      description: 'Choose to reveal your bets for leaderboard glory while keeping them private.',
      color: 'text-purple-400'
    }
  ]

  const rules = [
    {
      icon: Coins,
      title: 'Minimum Bet',
      description: '0.01 ETH minimum bet to participate'
    },
    {
      icon: Clock,
      title: 'Timer Extension',
      description: 'Each bet extends the game by 10 minutes'
    },
    {
      icon: Trophy,
      title: 'Prize Distribution',
      description: '95% to winner, 5% platform fee'
    },
    {
      icon: Lock,
      title: 'Privacy Guaranteed',
      description: 'All amounts encrypted with FHEVM'
    }
  ]

  return (
    <div className="space-y-20">
      {/* Hero Section */}
      <section className="text-center space-y-8">
        <div className="space-y-4">
          <div className="flex justify-center">
            <Chip
              color="primary"
              variant="flat"
              startContent={<Shield className="w-4 h-4" />}
              className="mb-4"
            >
              Powered by Zama FHEVM
            </Chip>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold">
            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
              FOMO3D
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto">
            The first privacy-preserving last-player-wins game on blockchain. 
            Place encrypted bets and win the entire prize pool.
          </p>
        </div>

        {/* Game Status Card */}
        {gameStatus && (
          <Card className="max-w-2xl mx-auto glass-dark border border-white/20">
            <CardBody className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-gray-400 text-sm">Status</p>
                  <Chip
                    color={gameStatus.active ? "success" : "default"}
                    variant="flat"
                    size="sm"
                  >
                    {gameStatus.active ? "Active" : "Waiting"}
                  </Chip>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Round</p>
                  <p className="text-white font-bold text-lg">#{gameStatus.roundId}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Prize Pool</p>
                  <p className="text-white font-bold text-lg prize-gradient">
                    {parseFloat(gameStatus.prizePool).toFixed(4)} ETH
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Time Left</p>
                  <p className="text-white font-bold text-lg">
                    {gameStatus.active && gameStatus.timeLeft > 0
                      ? formatDistanceToNow(new Date(Date.now() + gameStatus.timeLeft * 1000))
                      : "0m"
                    }
                  </p>
                </div>
              </div>
              
              {gameStatus.active && gameStatus.leader !== '0x0000000000000000000000000000000000000000' && (
                <div className="mt-4 p-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-lg border border-purple-500/30">
                  <div className="flex items-center justify-center gap-2">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                    <span className="text-white font-medium">Current Leader:</span>
                    <code className="text-purple-300 font-mono text-sm">
                      {gameStatus.leader.slice(0, 6)}...{gameStatus.leader.slice(-4)}
                    </code>
                  </div>
                </div>
              )}
            </CardBody>
          </Card>
        )}

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/game">
            <Button
              size="lg"
              color="primary"
              variant="solid"
              startContent={<Play className="w-5 h-5" />}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold px-8 py-6 text-lg shadow-2xl hover:shadow-purple-500/25 transition-all duration-300"
            >
              Play Now
            </Button>
          </Link>
          <Link to="/leaderboard">
            <Button
              size="lg"
              variant="bordered"
              startContent={<Trophy className="w-5 h-5" />}
              className="border-white/30 text-white hover:bg-white/10 px-8 py-6 text-lg transition-all duration-300"
            >
              Leaderboard
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-white">
            Why Choose FOMO3D?
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Experience the future of private gaming with cutting-edge homomorphic encryption
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <Card key={index} className="glass-dark border border-white/10 hover:border-white/20 transition-all duration-300">
                <CardBody className="p-6 text-center space-y-4">
                  <div className={`w-12 h-12 mx-auto rounded-lg bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center`}>
                    <Icon className={`w-6 h-6 ${feature.color}`} />
                  </div>
                  <h3 className="text-white font-semibold text-lg">{feature.title}</h3>
                  <p className="text-gray-400 text-sm">{feature.description}</p>
                </CardBody>
              </Card>
            )
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-white">
            How It Works
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Simple, fair, and completely private gameplay
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              step: "1",
              title: "Connect Wallet",
              description: "Connect your Web3 wallet to the Sepolia testnet"
            },
            {
              step: "2", 
              title: "Place Encrypted Bet",
              description: "Bet minimum 0.01 ETH with full privacy protection"
            },
            {
              step: "3",
              title: "Extend Timer",
              description: "Each bet extends the game timer by 10 minutes"
            },
            {
              step: "4",
              title: "Win The Pool",
              description: "Last player when timer hits zero wins 95% of the pool"
            }
          ].map((step, index) => (
            <div key={index} className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-xl">{step.step}</span>
              </div>
              <h3 className="text-white font-semibold text-lg">{step.title}</h3>
              <p className="text-gray-400 text-sm">{step.description}</p>
              {index < 3 && (
                <div className="hidden lg:block absolute top-8 left-full w-full">
                  <ArrowRight className="w-6 h-6 text-purple-400 mx-auto" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Game Rules */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-white">
            Game Rules
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Fair and transparent rules for everyone
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {rules.map((rule, index) => {
            const Icon = rule.icon
            return (
              <Card key={index} className="glass-dark border border-white/10">
                <CardBody className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg flex items-center justify-center">
                      <Icon className="w-6 h-6 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-white font-semibold text-lg">{rule.title}</h3>
                      <p className="text-gray-400 text-sm">{rule.description}</p>
                    </div>
                  </div>
                </CardBody>
              </Card>
            )
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="text-center space-y-8 py-20">
        <div className="space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-white">
            Ready to Play?
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Join the most exciting privacy-preserving game on blockchain. 
            Your bets are encrypted, your chance to win is real.
          </p>
        </div>

        <Link to="/game">
          <Button
            size="lg"
            color="primary"
            variant="solid"
            startContent={<Gamepad2 className="w-6 h-6" />}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold px-12 py-8 text-xl shadow-2xl hover:shadow-purple-500/30 transition-all duration-300 animate-pulse-slow"
          >
            Start Playing FOMO3D
          </Button>
        </Link>
      </section>
    </div>
  )
}
