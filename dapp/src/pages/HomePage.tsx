import { Link } from 'react-router-dom'
import { Button, Card, CardBody, CardHeader, Chip } from '@heroui/react'
import { 
  Sparkles, 
  Shield, 
  Eye, 
  Clock, 
  Trophy, 
  Users,
  Zap,
  ArrowRight,
  Play,
  BarChart3,
  Lock,
  Timer
} from 'lucide-react'
import { useGameContract } from '@/lib/hooks/useGameContract'

export default function HomePage() {
  const { gameStatus } = useGameContract()

  return (
    <div className="bg-background">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5"></div>
        <div className="absolute top-20 left-20 w-32 h-32 bg-primary/10 rounded-full blur-xl"></div>
        <div className="absolute bottom-20 right-20 w-40 h-40 bg-accent/10 rounded-full blur-xl"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full text-primary font-medium mb-8">
              <Sparkles className="w-4 h-4" />
              Powered by Zama FHEVM
            </div>
            
            {/* Main Title */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold text-foreground mb-6">
              <span className="block bg-gradient-to-r from-primary via-accent to-chart-3 bg-clip-text text-transparent">
                FORTUNE-X
              </span>
              <span className="block text-2xl sm:text-3xl lg:text-4xl mt-2 text-muted-foreground font-medium">
                Privacy-First Multi-Pool Gaming
              </span>
            </h1>
            
            {/* Description */}
            <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto mb-12 leading-relaxed">
              Experience the ultimate multi-pool last-player-wins game with complete privacy.
              <br />
              Built on <span className="font-semibold text-primary">Zama's FHEVM</span> for encrypted gameplay,
              <span className="font-semibold text-chart-3"> transparent results</span>, and
              <span className="font-semibold text-accent"> instant rewards</span>.
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
              <Button
                as={Link}
                to="/game"
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                endContent={<Play className="w-5 h-5" />}
              >
                Start Playing
              </Button>
              <Button
                as={Link}
                to="/leaderboard"
                variant="bordered"
                size="lg"
                className="border-primary text-primary hover:bg-primary/5 font-semibold px-8 py-3 rounded-xl transition-all duration-200"
                endContent={<BarChart3 className="w-5 h-5" />}
              >
                View Leaderboard
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Game Status Card */}
      {gameStatus && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
          <Card className="bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/20 shadow-lg">
            <CardHeader className="text-center pb-4">
              <h2 className="text-2xl font-bold text-foreground">Current Active Pool</h2>
              <p className="text-muted-foreground">Pool #{gameStatus.roundId}</p>
            </CardHeader>
            <CardBody>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full mx-auto mb-3">
                    <Trophy className="w-6 h-6 text-primary" />
                  </div>
                  <p className="text-sm text-muted-foreground mb-1">Total Prize</p>
                  <p className="text-2xl font-bold text-primary">{gameStatus.totalPot} ETH</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-accent/10 rounded-full mx-auto mb-3">
                    <Clock className="w-6 h-6 text-accent" />
                  </div>
                  <p className="text-sm text-muted-foreground mb-1">Time Remaining</p>
                  <p className="text-2xl font-bold text-accent">
                    {Math.floor(gameStatus.timeLeft / 60)}:{(gameStatus.timeLeft % 60).toString().padStart(2, '0')}
                  </p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-chart-3/10 rounded-full mx-auto mb-3">
                    <Users className="w-6 h-6 text-chart-3" />
                  </div>
                  <p className="text-sm text-muted-foreground mb-1">Participants</p>
                  <p className="text-2xl font-bold text-chart-3">{gameStatus.playerCount || 0}</p>
                </div>
              </div>
              <div className="mt-6 text-center">
                <div className="bg-muted/50 p-3 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    Last Player: <span className="font-mono font-semibold">{gameStatus.leader}</span>
                  </p>
                </div>
              </div>
            </CardBody>
          </Card>
        </section>
      )}

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Why Choose Fortune-X?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Built with cutting-edge privacy technology for a truly fair and transparent multi-pool gaming experience.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <Card className="p-6 border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-200">
            <CardBody className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-full mx-auto mb-4">
                <Shield className="w-8 h-8 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Multi-Pool System</h3>
              <p className="text-muted-foreground">
                Anyone can create new pools. Previous pool must end before next one starts.
                Fixed 0.1 ETH stake amount, simple and fair.
              </p>
            </CardBody>
          </Card>

          {/* Feature 2 */}
          <Card className="p-6 border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-200">
            <CardBody className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-chart-1 to-chart-2 rounded-full mx-auto mb-4">
                <Eye className="w-8 h-8 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Privacy Protection</h3>
              <p className="text-muted-foreground">
                Using Zama FHEVM technology to protect participant privacy data,
                ensuring game fairness while protecting personal information.
              </p>
            </CardBody>
          </Card>

          {/* Feature 3 */}
          <Card className="p-6 border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-200">
            <CardBody className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-chart-3 to-chart-4 rounded-full mx-auto mb-4">
                <Zap className="w-8 h-8 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Instant Rewards</h3>
              <p className="text-muted-foreground">
                Automatic prize distribution through smart contracts.
                Winner gets 95% of pool, platform takes 5% service fee.
              </p>
            </CardBody>
          </Card>

          {/* Feature 4 */}
          <Card className="p-6 border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-200">
            <CardBody className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-destructive to-chart-5 rounded-full mx-auto mb-4">
                <Lock className="w-8 h-8 text-destructive-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Secure & Audited</h3>
              <p className="text-muted-foreground">
                Built on thoroughly security-audited smart contracts,
                open source and transparent code ensuring game fairness and security.
              </p>
            </CardBody>
          </Card>

          {/* Feature 5 */}
          <Card className="p-6 border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-200">
            <CardBody className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-accent to-primary rounded-full mx-auto mb-4">
                <Timer className="w-8 h-8 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Dynamic Countdown</h3>
              <p className="text-muted-foreground">
                Each stake extends countdown by 10 minutes, creating exciting
                last-moment gameplay with increased tension and fun.
              </p>
            </CardBody>
          </Card>

          {/* Feature 6 */}
          <Card className="p-6 border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-200">
            <CardBody className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-chart-4 to-chart-1 rounded-full mx-auto mb-4">
                <Trophy className="w-8 h-8 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Fair Competition</h3>
              <p className="text-muted-foreground">
                No house edge, no manipulation. Pure skill and timing determine
                the winner in this provably fair game.
              </p>
            </CardBody>
          </Card>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-muted/20 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Fortune-X Multi-Pool Mechanism
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Simple rules, exciting gameplay, and revolutionary privacy protection technology.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Step 1 */}
            <div className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-primary text-primary-foreground rounded-full text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Create or Join Pool</h3>
              <p className="text-muted-foreground">
                Anyone can create a new pool or join an existing active pool.
                Each participation requires a fixed 0.1 ETH stake.
              </p>
            </div>

            {/* Step 2 */}
            <div className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-primary text-primary-foreground rounded-full text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Privacy-Protected Staking</h3>
              <p className="text-muted-foreground">
                Using FHEVM technology to encrypt your participation data.
                Protecting privacy while ensuring game fairness and transparency.
              </p>
            </div>

            {/* Step 3 */}
            <div className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-primary text-primary-foreground rounded-full text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Extend Countdown</h3>
              <p className="text-muted-foreground">
                Each stake extends the countdown by 10 minutes.
                The last staker becomes the potential winner!
              </p>
            </div>

            {/* Step 4 */}
            <div className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-primary text-primary-foreground rounded-full text-2xl font-bold mx-auto mb-4">
                4
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Win the Pool</h3>
              <p className="text-muted-foreground">
                When countdown ends, the last staker
                automatically receives 95% of the pool prize.
              </p>
            </div>
          </div>

          {/* Pool Sequence Info */}
          <div className="mt-16 bg-card border border-border rounded-lg p-8">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-foreground mb-4">Sequential Pool Opening</h3>
              <p className="text-muted-foreground max-w-3xl mx-auto">
                Fortune-X uses a unique sequential pool system. Only after the previous pool ends can a new pool be created.
                This ensures the community focuses on a single active pool, increasing pool size and game intensity.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="p-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Play className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">Active Pool</h4>
                <p className="text-sm text-muted-foreground">
                  Currently ongoing pool where players can stake and participate
                </p>
              </div>
              
              <div className="p-4">
                <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Clock className="w-6 h-6 text-accent" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">Waiting Period</h4>
                <p className="text-sm text-muted-foreground">
                  After current pool ends, new pools can be created
                </p>
              </div>
              
              <div className="p-4">
                <div className="w-12 h-12 bg-chart-3/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="w-6 h-6 text-chart-3" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">New Pool</h4>
                <p className="text-sm text-muted-foreground">
                  Anyone can create a new pool and start the game
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-accent">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-primary-foreground mb-4">
            Ready to Experience the Future of Gaming?
          </h2>
          <p className="text-xl text-primary-foreground/90 mb-8">
            Join the first fully private multi-pool gaming platform powered by Zama's revolutionary technology.
          </p>
          <Button
            as={Link}
            to="/game"
            size="lg"
            className="bg-background text-foreground hover:bg-background/90 font-bold px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
          >
            <span className="mr-2">Start Your First Pool</span>
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </section>
    </div>
  )
}