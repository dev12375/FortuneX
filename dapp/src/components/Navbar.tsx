import { Link, useLocation } from 'react-router-dom'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { 
  Navbar as HeroNavbar, 
  NavbarBrand, 
  NavbarContent, 
  NavbarItem,
  Button
} from '@heroui/react'
import { Gamepad2, Trophy, Info, Home } from 'lucide-react'

export default function Navbar() {
  const location = useLocation()

  const navItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/game', label: 'Game', icon: Gamepad2 },
    { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { href: '/about', label: 'About', icon: Info },
  ]

  return (
    <HeroNavbar 
      className="bg-black/20 backdrop-blur-lg border-b border-white/10" 
      maxWidth="xl"
      height="80px"
    >
      <NavbarBrand>
        <Link to="/" className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
            <Gamepad2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              FOMO3D
            </h1>
            <p className="text-xs text-gray-400">Privacy Gaming</p>
          </div>
        </Link>
      </NavbarBrand>

      <NavbarContent className="hidden sm:flex gap-4" justify="center">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.href
          
          return (
            <NavbarItem key={item.href}>
              <Link to={item.href}>
                <Button
                  variant={isActive ? "solid" : "light"}
                  color={isActive ? "primary" : "default"}
                  startContent={<Icon className="w-4 h-4" />}
                  className={`
                    ${isActive 
                      ? 'bg-primary text-white shadow-lg' 
                      : 'text-gray-300 hover:text-white hover:bg-white/10'
                    }
                    transition-all duration-200
                  `}
                >
                  {item.label}
                </Button>
              </Link>
            </NavbarItem>
          )
        })}
      </NavbarContent>

      <NavbarContent justify="end">
        <NavbarItem>
          <ConnectButton.Custom>
            {({
              account,
              chain,
              openAccountModal,
              openChainModal,
              openConnectModal,
              mounted,
            }) => {
              const ready = mounted
              const connected = ready && account && chain

              return (
                <div
                  {...(!ready && {
                    'aria-hidden': true,
                    style: {
                      opacity: 0,
                      pointerEvents: 'none',
                      userSelect: 'none',
                    },
                  })}
                >
                  {(() => {
                    if (!connected) {
                      return (
                        <Button
                          onClick={openConnectModal}
                          color="primary"
                          variant="solid"
                          className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                        >
                          Connect Wallet
                        </Button>
                      )
                    }

                    if (chain.unsupported) {
                      return (
                        <Button
                          onClick={openChainModal}
                          color="danger"
                          variant="solid"
                          className="bg-red-500 text-white"
                        >
                          Wrong Network
                        </Button>
                      )
                    }

                    return (
                      <div className="flex items-center gap-2">
                        <Button
                          onClick={openChainModal}
                          variant="light"
                          className="text-gray-300 hover:text-white min-w-0 p-2"
                          isIconOnly
                        >
                          {chain.hasIcon && (
                            <div
                              style={{
                                background: chain.iconBackground,
                                width: 24,
                                height: 24,
                                borderRadius: 999,
                                overflow: 'hidden',
                              }}
                            >
                              {chain.iconUrl && (
                                <img
                                  alt={chain.name ?? 'Chain icon'}
                                  src={chain.iconUrl}
                                  style={{ width: 24, height: 24 }}
                                />
                              )}
                            </div>
                          )}
                        </Button>

                        <Button
                          onClick={openAccountModal}
                          variant="solid"
                          className="bg-white/10 backdrop-blur-lg border border-white/20 text-white hover:bg-white/20 transition-all duration-200"
                        >
                          <span className="hidden sm:inline">
                            {account.displayName}
                          </span>
                          <span className="sm:hidden">
                            {account.displayName?.slice(0, 6)}...
                          </span>
                          {account.displayBalance && (
                            <span className="text-gray-300 text-sm hidden md:inline">
                              ({account.displayBalance})
                            </span>
                          )}
                        </Button>
                      </div>
                    )
                  })()}
                </div>
              )
            }}
          </ConnectButton.Custom>
        </NavbarItem>
      </NavbarContent>
    </HeroNavbar>
  )
}
