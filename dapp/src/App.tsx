import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { FHEVMProvider } from '@/contexts/FHEVMContext'
import Navbar from '@/components/Navbar'
import HomePage from '@/pages/HomePage'
import GamePage from '@/pages/GamePage'
import LeaderboardPage from '@/pages/LeaderboardPage'
import Footer from '@/components/Footer'
import { FHEInitializer } from '@/components/FHEInitializer'

function App() {
  return (
    <FHEVMProvider>
      <Router>
        <div className="min-h-screen bg-background text-foreground">
          {/* FHEVM Initializer - floating top notification */}
          <FHEInitializer />
          
          {/* Professional Header */}
          <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-lg">
            <Navbar />
          </header>
          
          {/* Main Content Area */}
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/game" element={<GamePage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
            </Routes>
          </main>
          
          {/* Footer */}
          <Footer />
        </div>
      </Router>
    </FHEVMProvider>
  )
}

export default App
