import { 
  Card, 
  CardBody, 
  CardHeader,
  Button,
  Chip,
  Divider
} from '@heroui/react'
import { 
  Shield, 
  Zap, 
  Trophy, 
  Lock, 
  Eye, 
  Clock,
  Coins,
  Users,
  ArrowRight,
  ExternalLink,
  Github,
  Book,
  Target
} from 'lucide-react'

export default function AboutPage() {
  const features = [
    {
      icon: Shield,
      title: 'Fully Homomorphic Encryption',
      description: 'Built on Zama\'s FHEVM, ensuring all bet amounts are completely encrypted and private.',
      technical: 'Uses FHE to perform computations on encrypted data without decryption.'
    },
    {
      icon: Zap,
      title: 'Real-time Gameplay',
      description: 'Instant bet placement with automatic timer extension for dynamic gameplay.',
      technical: 'Smart contract automatically extends game timer by 10 minutes per bet.'
    },
    {
      icon: Trophy,
      title: 'Fair Prize Distribution',
      description: 'Transparent and automated prize distribution with 95% going to the winner.',
      technical: 'Winner receives 95% of prize pool, 5% platform fee for sustainability.'
    },
    {
      icon: Eye,
      title: 'Optional Transparency',
      description: 'Players can choose to reveal bet totals for leaderboard while keeping individual bets private.',
      technical: 'Selective decryption allows public leaderboard participation with privacy.'
    }
  ]

  const gameRules = [
    {
      title: 'Minimum Bet',
      description: '0.01 ETH minimum bet to participate',
      icon: Coins
    },
    {
      title: 'Timer Mechanics',
      description: 'Each bet extends the game timer by exactly 10 minutes',
      icon: Clock
    },
    {
      title: 'Winner Selection',
      description: 'Last player to bet when timer reaches zero wins',
      icon: Target
    },
    {
      title: 'Prize Distribution',
      description: '95% to winner, 5% platform fee for development',
      icon: Trophy
    }
  ]

  const technicalSpecs = [
    {
      category: 'Blockchain',
      items: [
        'Network: Sepolia Ethereum Testnet',
        'Smart Contract: Solidity 0.8.24',
        'Security: OpenZeppelin libraries',
        'Privacy: Zama FHEVM integration'
      ]
    },
    {
      category: 'Frontend',
      items: [
        'Framework: React 18 with TypeScript',
        'UI: HeroUI components',
        'Wallet: RainbowKit integration',
        'State: Wagmi + TanStack Query'
      ]
    },
    {
      category: 'Privacy Tech',
      items: [
        'Encryption: Fully Homomorphic Encryption',
        'Library: Zama FHEVM SDK',
        'Proofs: Zero-knowledge validation',
        'Decryption: Optional user-controlled'
      ]
    }
  ]

  return (
    <div className="space-y-12 max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="text-center space-y-6">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            About FOMO3D
          </h1>
          <p className="text-gray-400 text-lg max-w-3xl mx-auto">
            The world's first privacy-preserving last-player-wins game built on blockchain technology. 
            Experience the thrill of competition with complete privacy protection.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          <Chip color="primary" variant="flat" startContent={<Shield className="w-4 h-4" />}>
            FHEVM Powered
          </Chip>
          <Chip color="success" variant="flat" startContent={<Lock className="w-4 h-4" />}>
            Privacy First
          </Chip>
          <Chip color="warning" variant="flat" startContent={<Zap className="w-4 h-4" />}>
            Real-time Gaming
          </Chip>
        </div>
      </div>

      {/* What is FOMO3D */}
      <section className="space-y-6">
        <Card className="glass-dark border border-white/20">
          <CardHeader>
            <h2 className="text-2xl font-bold text-white">What is FOMO3D?</h2>
          </CardHeader>
          <CardBody className="space-y-4">
            <p className="text-gray-300 leading-relaxed">
              FOMO3D is a revolutionary blockchain game that combines the excitement of last-player-wins mechanics 
              with cutting-edge privacy technology. Unlike traditional blockchain games where all transaction data 
              is publicly visible, FOMO3D uses Fully Homomorphic Encryption (FHE) to keep your bet amounts completely private.
            </p>
            
            <p className="text-gray-300 leading-relaxed">
              The game is simple yet thrilling: players place encrypted bets, and each bet extends the game timer by 10 minutes. 
              When the timer reaches zero, the last player to have placed a bet wins 95% of the entire prize pool. 
              The remaining 5% goes to platform development and maintenance.
            </p>

            <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-5 h-5 text-purple-400" />
                <span className="text-purple-300 font-semibold">Privacy Innovation</span>
              </div>
              <p className="text-purple-200 text-sm">
                FOMO3D is built on Zama's FHEVM, the first blockchain that enables smart contracts to perform 
                computations on encrypted data without ever decrypting it, ensuring unprecedented privacy.
              </p>
            </div>
          </CardBody>
        </Card>
      </section>

      {/* Key Features */}
      <section className="space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Key Features</h2>
          <p className="text-gray-400">
            Advanced technology meets intuitive gameplay
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <Card key={index} className="glass-dark border border-white/10 hover:border-white/20 transition-all duration-300">
                <CardBody className="p-6 space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg flex items-center justify-center">
                      <Icon className="w-6 h-6 text-purple-400" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-white font-semibold text-lg mb-2">{feature.title}</h3>
                      <p className="text-gray-300 text-sm mb-3">{feature.description}</p>
                      <div className="bg-black/40 rounded-lg p-3">
                        <p className="text-gray-400 text-xs">
                          <span className="text-blue-400 font-medium">Technical:</span> {feature.technical}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>
            )
          })}
        </div>
      </section>

      {/* Game Rules */}
      <section className="space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Game Rules</h2>
          <p className="text-gray-400">
            Simple, transparent, and fair for everyone
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {gameRules.map((rule, index) => {
            const Icon = rule.icon
            return (
              <Card key={index} className="glass-dark border border-white/10 text-center">
                <CardBody className="p-6 space-y-3">
                  <div className="w-12 h-12 mx-auto bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-lg flex items-center justify-center">
                    <Icon className="w-6 h-6 text-blue-400" />
                  </div>
                  <h3 className="text-white font-semibold">{rule.title}</h3>
                  <p className="text-gray-400 text-sm">{rule.description}</p>
                </CardBody>
              </Card>
            )
          })}
        </div>
      </section>

      {/* Technical Specifications */}
      <section className="space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Technical Specifications</h2>
          <p className="text-gray-400">
            Built with cutting-edge technology stack
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {technicalSpecs.map((spec, index) => (
            <Card key={index} className="glass-dark border border-white/10">
              <CardHeader>
                <h3 className="text-white font-semibold text-lg">{spec.category}</h3>
              </CardHeader>
              <CardBody className="pt-0">
                <ul className="space-y-2">
                  {spec.items.map((item, itemIndex) => (
                    <li key={itemIndex} className="flex items-center gap-2">
                      <ArrowRight className="w-3 h-3 text-purple-400" />
                      <span className="text-gray-300 text-sm">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          ))}
        </div>
      </section>

      {/* Privacy & Security */}
      <section className="space-y-6">
        <Card className="glass-dark border border-green-500/30 bg-green-500/5">
          <CardHeader>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Lock className="w-6 h-6 text-green-400" />
              Privacy & Security
            </h2>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="text-green-300 font-semibold">What's Private</h3>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-green-400" />
                    <span className="text-gray-300 text-sm">Individual bet amounts</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-green-400" />
                    <span className="text-gray-300 text-sm">Player betting patterns</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-green-400" />
                    <span className="text-gray-300 text-sm">Total player investments (unless revealed)</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-blue-300 font-semibold">What's Public</h3>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-blue-400" />
                    <span className="text-gray-300 text-sm">Game timer and status</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-blue-400" />
                    <span className="text-gray-300 text-sm">Total prize pool amount</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-blue-400" />
                    <span className="text-gray-300 text-sm">Current leading player address</span>
                  </li>
                </ul>
              </div>
            </div>

            <Divider className="bg-white/10" />

            <div className="bg-black/40 rounded-lg p-4">
              <h4 className="text-white font-semibold mb-2">How It Works</h4>
              <p className="text-gray-300 text-sm leading-relaxed">
                When you place a bet, your ETH amount is encrypted using Fully Homomorphic Encryption before 
                being processed by the smart contract. The contract can perform all necessary computations 
                (timer extension, prize pool updates) on the encrypted data without ever decrypting it. 
                Only you can choose to decrypt and reveal your total betting amount for leaderboard participation.
              </p>
            </div>
          </CardBody>
        </Card>
      </section>

      {/* Resources & Links */}
      <section className="space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Resources & Links</h2>
          <p className="text-gray-400">
            Learn more about the technology and project
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button
            as="a"
            href="https://docs.zama.ai/fhevm"
            target="_blank"
            variant="bordered"
            startContent={<Book className="w-4 h-4" />}
            endContent={<ExternalLink className="w-4 h-4" />}
            className="h-16 border-white/20 text-white hover:bg-white/10"
          >
            <div className="text-center">
              <p className="font-semibold">FHEVM Docs</p>
              <p className="text-xs text-gray-400">Technical Documentation</p>
            </div>
          </Button>

          <Button
            as="a"
            href="https://github.com/zama-ai/fhevm"
            target="_blank"
            variant="bordered"
            startContent={<Github className="w-4 h-4" />}
            endContent={<ExternalLink className="w-4 h-4" />}
            className="h-16 border-white/20 text-white hover:bg-white/10"
          >
            <div className="text-center">
              <p className="font-semibold">FHEVM GitHub</p>
              <p className="text-xs text-gray-400">Source Code</p>
            </div>
          </Button>

          <Button
            as="a"
            href="https://sepolia.etherscan.io"
            target="_blank"
            variant="bordered"
            startContent={<ExternalLink className="w-4 h-4" />}
            endContent={<ExternalLink className="w-4 h-4" />}
            className="h-16 border-white/20 text-white hover:bg-white/10"
          >
            <div className="text-center">
              <p className="font-semibold">Sepolia Explorer</p>
              <p className="text-xs text-gray-400">Blockchain Explorer</p>
            </div>
          </Button>

          <Button
            as="a"
            href="https://zama.ai"
            target="_blank"
            variant="bordered"
            startContent={<Shield className="w-4 h-4" />}
            endContent={<ExternalLink className="w-4 h-4" />}
            className="h-16 border-white/20 text-white hover:bg-white/10"
          >
            <div className="text-center">
              <p className="font-semibold">Zama.ai</p>
              <p className="text-xs text-gray-400">Privacy Technology</p>
            </div>
          </Button>
        </div>
      </section>

      {/* Disclaimer */}
      <section>
        <Card className="border border-yellow-500/30 bg-yellow-500/10">
          <CardBody className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-6 h-6 text-yellow-400 mt-1">⚠️</div>
              <div>
                <h3 className="text-yellow-300 font-semibold mb-2">Important Disclaimer</h3>
                <div className="space-y-2 text-yellow-200 text-sm">
                  <p>
                    This is experimental software running on Sepolia testnet for educational and testing purposes only. 
                    Do not use real funds beyond what you can afford to lose.
                  </p>
                  <p>
                    The game mechanics, smart contracts, and privacy features are provided as-is for demonstration 
                    of FHEVM technology capabilities. Always conduct your own research before participating.
                  </p>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      </section>
    </div>
  )
}
