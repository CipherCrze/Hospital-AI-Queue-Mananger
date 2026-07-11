import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { Toaster } from "sonner"
import Navbar from "./components/Navbar"
import LandingPage from "./pages/LandingPage"
import AdminDashboard from "./pages/AdminDashboard"
import QueueSimulation from "./pages/QueueSimulation"
import QueueVisualization from "./pages/QueueVisualization"
import DoctorDashboard from "./pages/DoctorDashboard"
import AnalyticsDashboard from "./pages/AnalyticsDashboard"
import AIModelPage from "./pages/AIModelPage"

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background flex flex-col font-sans">
        <Navbar />
        <main className="flex-1 w-full">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<AdminDashboard />} />
            <Route path="/simulate" element={<QueueSimulation />} />
            <Route path="/queue" element={<QueueVisualization />} />
            <Route path="/doctors" element={<DoctorDashboard />} />
            <Route path="/analytics" element={<AnalyticsDashboard />} />
            <Route path="/model" element={<AIModelPage />} />
          </Routes>
        </main>
      </div>
      <Toaster position="top-right" richColors />
    </Router>
  )
}

export default App
