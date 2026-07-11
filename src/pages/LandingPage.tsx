import { motion } from "framer-motion"
import { Brain, Zap, Clock, UserCheck, Activity, BarChart, ArrowRight } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { Button } from "../components/ui/Button"
import { Card, CardContent } from "../components/ui/Card"

const features = [
  {
    title: "AI Predictions",
    description: "Real ML model predicts consultation durations with high accuracy.",
    icon: Brain,
    color: "text-blue-500",
    bg: "bg-blue-500/10"
  },
  {
    title: "Dynamic Optimization",
    description: "Priority-based scheduling that adapts to real-time changes.",
    icon: Zap,
    color: "text-teal-500",
    bg: "bg-teal-500/10"
  },
  {
    title: "Emergency Handling",
    description: "Instant, intelligent insertion of emergency cases into the queue.",
    icon: Activity,
    color: "text-red-500",
    bg: "bg-red-500/10"
  },
  {
    title: "Wait Reduction",
    description: "Reduce patient wait times by up to 40% through smart algorithms.",
    icon: Clock,
    color: "text-amber-500",
    bg: "bg-amber-500/10"
  },
  {
    title: "Smart Arrivals",
    description: "AI suggests the optimal arrival time for scheduled patients.",
    icon: UserCheck,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10"
  },
  {
    title: "Live Analytics",
    description: "Real-time performance metrics and hospital KPIs dashboard.",
    icon: BarChart,
    color: "text-purple-500",
    bg: "bg-purple-500/10"
  }
]

export default function LandingPage() {
  const navigate = useNavigate()
  
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="relative flex-1 flex flex-col md:flex-row items-center justify-center overflow-hidden py-20 px-6 max-w-7xl mx-auto w-full gap-12">
        
        {/* Left Column - Content */}
        <div className="flex-1 space-y-8 z-10 text-center md:text-left">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-6">
              <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse"></span>
              Live ML Model Active
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground text-balance">
              AI-Powered <br className="hidden md:block"/> Queue Optimization
            </h1>
            <p className="mt-6 text-lg md:text-xl text-muted-foreground text-balance max-w-2xl mx-auto md:mx-0">
              Transform your hospital's efficiency. Reduce waiting times by up to 40% with intelligent scheduling powered by machine learning.
            </p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4"
          >
            <Button size="lg" onClick={() => navigate('/simulate')} className="w-full sm:w-auto h-12 px-8 text-base shadow-lg shadow-primary/25">
              Start Simulation
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate('/dashboard')} className="w-full sm:w-auto h-12 px-8 text-base bg-white/50 backdrop-blur-sm">
              View Dashboard
            </Button>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="flex items-center justify-center md:justify-start gap-8 pt-8 border-t border-slate-200/60"
          >
            <div>
              <p className="text-3xl font-bold text-foreground">40%</p>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Wait Reduction</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-foreground">95%</p>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Prediction Accuracy</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-foreground">10k+</p>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Training Records</p>
            </div>
          </motion.div>
        </div>

        {/* Right Column - Abstract Dashboard Illustration */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex-1 relative hidden md:block w-full max-w-lg"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 via-teal-500/10 to-transparent blur-3xl rounded-full opacity-60"></div>
          
          <div className="relative rounded-2xl border border-white/40 bg-white/40 backdrop-blur-3xl shadow-2xl p-6 overflow-hidden">
            <div className="flex items-center gap-2 mb-6 border-b border-white/50 pb-4">
              <div className="h-3 w-3 rounded-full bg-red-400"></div>
              <div className="h-3 w-3 rounded-full bg-amber-400"></div>
              <div className="h-3 w-3 rounded-full bg-green-400"></div>
            </div>
            
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="h-24 flex-1 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-600/10 border border-blue-500/20 p-4">
                  <div className="h-2 w-1/2 bg-blue-500/40 rounded-full mb-3"></div>
                  <div className="h-6 w-3/4 bg-blue-500/60 rounded-md"></div>
                </div>
                <div className="h-24 flex-1 rounded-xl bg-gradient-to-br from-teal-500/20 to-teal-600/10 border border-teal-500/20 p-4">
                  <div className="h-2 w-1/2 bg-teal-500/40 rounded-full mb-3"></div>
                  <div className="h-6 w-3/4 bg-teal-500/60 rounded-md"></div>
                </div>
              </div>
              
              <div className="rounded-xl border border-white/50 bg-white/50 p-4 relative overflow-hidden">
                <div className="h-3 w-1/4 bg-slate-200 rounded-full mb-4"></div>
                <div className="space-y-3">
                  {[1,2,3].map(i => (
                    <motion.div 
                      key={i}
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.5 + (i * 0.1) }}
                      className="h-10 w-full rounded-lg bg-white/80 border border-slate-100 flex items-center px-3 gap-3"
                    >
                      <div className="h-6 w-6 rounded-full bg-slate-200"></div>
                      <div className="h-2 w-1/3 bg-slate-200 rounded-full"></div>
                      <div className="ml-auto h-4 w-12 bg-primary/20 rounded-full"></div>
                    </motion.div>
                  ))}
                </div>
                {/* Scanning line animation */}
                <motion.div 
                  animate={{ top: ['0%', '100%', '0%'] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  className="absolute left-0 right-0 h-[2px] bg-primary/40 shadow-[0_0_10px_rgba(37,99,235,0.5)] z-10"
                />
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6 max-w-7xl mx-auto w-full">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight mb-4">A complete intelligent scheduling system</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Built from the ground up to solve hospital wait times using state-of-the-art machine learning algorithms.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              whileHover={{ y: -5 }}
            >
              <Card className="h-full glass-card border-slate-200/60">
                <CardContent className="p-8">
                  <div className={`h-12 w-12 rounded-xl ${feature.bg} flex items-center justify-center mb-6`}>
                    <feature.icon className={`h-6 w-6 ${feature.color}`} />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/60 bg-white/40 backdrop-blur-lg py-8 mt-auto">
        <div className="container mx-auto px-6 text-center text-sm text-slate-500 font-medium">
          Built for Engineering Experiential Learning • Hospital AI Queue Optimizer
        </div>
      </footer>
    </div>
  )
}
