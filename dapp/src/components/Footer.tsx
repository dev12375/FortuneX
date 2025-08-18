import { Link } from 'react-router-dom'
import { Github, Globe, Zap, Heart } from 'lucide-react'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-gray-50 border-t border-gray-200 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-gradient-to-br from-zama-orange to-zama-medium-yellow rounded-xl shadow-md">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-zama-orange">
                  FORTUNE-X
                </h3>
                <p className="text-xs text-gray-600">FHEVM Powered Gaming</p>
              </div>
            </div>
            <p className="text-gray-600 text-sm mb-4 max-w-md">
              The first fully private last-player-wins game built with Zama's FHEVM technology. 
              Experience gaming with complete privacy while maintaining transparency and fairness.
            </p>
            <div className="flex space-x-4">
              <a
                href="https://github.com/dev12375/FortuneX"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-500 hover:text-zama-orange transition-colors"
              >
                <Github className="w-5 h-5" />
              </a>
              <a
                href="https://zama.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-500 hover:text-zama-orange transition-colors"
              >
                <Globe className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-gray-900 font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-gray-600 hover:text-zama-orange transition-colors text-sm">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/game" className="text-gray-600 hover:text-zama-orange transition-colors text-sm">
                  Play Game
                </Link>
              </li>
              <li>
                <Link to="/leaderboard" className="text-gray-600 hover:text-zama-orange transition-colors text-sm">
                  Leaderboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-gray-900 font-semibold mb-4">Resources</h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://docs.zama.ai/fhevm"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-600 hover:text-zama-orange transition-colors text-sm"
                >
                  FHEVM Docs
                </a>
              </li>
              <li>
                <a
                  href="https://sepolia.etherscan.io"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-600 hover:text-zama-orange transition-colors text-sm"
                >
                  Sepolia Explorer
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/zama-ai/fhevm"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-600 hover:text-zama-orange transition-colors text-sm"
                >
                  FHEVM GitHub
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-600 hover:text-zama-orange transition-colors text-sm"
                >
                  Game Rules
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom section */}
        <div className="border-t border-gray-200 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center space-x-2 text-gray-600 text-sm">
              <span>© {currentYear} Fortune-X. Built with</span>
              <Heart className="w-4 h-4 text-red-500" />
              <span>and cutting-edge FHEVM technology</span>
            </div>
            
            <div className="flex items-center space-x-6 text-sm">
              <a
                href="#"
                className="text-gray-600 hover:text-zama-orange transition-colors"
              >
                Privacy Policy
              </a>
              <a
                href="#"
                className="text-gray-600 hover:text-zama-orange transition-colors"
              >
                Terms of Service
              </a>
            </div>
          </div>
          
          {/* Disclaimer */}
          <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-amber-700 text-xs text-center">
              ⚠️ This is experimental software running on Sepolia testnet. Do not use real funds beyond what you can afford to lose.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
