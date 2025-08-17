import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import { fheService } from '@/lib/fhe-service'
import Navbar from '@/components/Navbar'
import HomePage from '@/pages/HomePage'
import GamePage from '@/pages/GamePage'
import LeaderboardPage from '@/pages/LeaderboardPage'
import AboutPage from '@/pages/AboutPage'
import Footer from '@/components/Footer'
import { FHEInitializer } from '@/components/FHEInitializer'

function App() {
  useEffect(() => {
    // Initialize FHE service on app start
    const initializeFHE = async () => {
      try {
        await fheService.initialize()
        console.log('✅ FHE Service initialized successfully')
      } catch (error) {
        console.error('❌ Failed to initialize FHE Service:', error)
      }
    }

    initializeFHE()
  }, [])

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white overflow-hidden">
        {/* Background particles */}
        <div className="particles fixed inset-0 pointer-events-none" />
        
        {/* Main content */}
        <div className="relative z-10">
          <FHEInitializer />
          <Navbar />
          
          <main className="container mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/game" element={<GamePage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/about" element={<AboutPage />} />
            </Routes>
          </main>
          
          <Footer />
        </div>
      </div>
    </Router>
  )
}

export default App
