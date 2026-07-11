import { useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, ArrowRightLeft } from "lucide-react"
import useApi from "../hooks/useApi"
import { getQueue, optimizeQueue } from "../utils/api"
import PatientCard, { Patient } from "../components/PatientCard"
import { Button } from "../components/ui/Button"

export default function QueueVisualization() {
  const { data: queueData, execute: fetchQueue, loading: queueLoading } = useApi(getQueue)
  const { execute: runOptimize, loading: optimizeLoading } = useApi(optimizeQueue)

  useEffect(() => {
    fetchQueue()
    const interval = setInterval(() => fetchQueue(), 15000)
    return () => clearInterval(interval)
  }, [])

  const handleOptimize = async () => {
    await runOptimize()
    fetchQueue()
  }

  const originalQueue = queueData?.original?.filter((p: Patient) => p.status === 'waiting') || []
  const optimizedQueue = queueData?.optimized?.filter((p: Patient) => p.status === 'waiting') || []

  return (
    <div className="container mx-auto px-4 py-8 max-w-[1600px]">
      <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Queue Optimization</h1>
          <p className="text-muted-foreground mt-1">Watch the AI dynamically reorder patients to minimize wait times.</p>
        </div>
        
        <Button 
          onClick={handleOptimize} 
          disabled={optimizeLoading || queueLoading}
          className="h-12 px-8 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25 transition-all hover:scale-105"
        >
          {optimizeLoading ? (
            <span className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 animate-spin" /> Optimizing...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" /> Run AI Optimization
            </span>
          )}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-16 relative">
        {/* Connection arrow for desktop */}
        <div className="hidden md:flex absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 items-center justify-center h-16 w-16 rounded-full bg-white shadow-xl border border-slate-100 z-10 text-primary">
          <ArrowRightLeft className="h-6 w-6" />
        </div>

        {/* Original Queue Column */}
        <div className="flex flex-col h-[calc(100vh-250px)]">
          <div className="bg-slate-100/50 rounded-t-2xl p-6 border border-b-0 border-slate-200">
            <h2 className="text-xl font-bold text-slate-800 flex items-center justify-between">
              Original Queue
              <span className="text-xs font-semibold bg-slate-200 text-slate-600 px-3 py-1 rounded-full">
                FCFS Order
              </span>
            </h2>
            <p className="text-sm text-slate-500 mt-1">Based purely on arrival time.</p>
          </div>
          
          <div className="flex-1 overflow-y-auto bg-slate-50/50 p-6 rounded-b-2xl border border-slate-200 border-t-0 custom-scrollbar">
            <AnimatePresence mode="popLayout">
              {originalQueue.map((patient: Patient, i: number) => (
                <div key={`orig-${patient.id}`} className="mb-4">
                  <PatientCard patient={{...patient, queue_position: i+1}} />
                </div>
              ))}
              {originalQueue.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                  <p>Queue is empty.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Optimized Queue Column */}
        <div className="flex flex-col h-[calc(100vh-250px)]">
          <div className="bg-gradient-to-r from-blue-50 to-teal-50 rounded-t-2xl p-6 border border-b-0 border-blue-100 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-teal-500"></div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center justify-between">
              AI Optimized Queue
              <span className="text-xs font-semibold bg-blue-100 text-blue-700 px-3 py-1 rounded-full flex items-center gap-1">
                <Sparkles className="h-3 w-3" /> Priority Order
              </span>
            </h2>
            <p className="text-sm text-slate-600 mt-1">Prioritizes emergencies, severity, and wait duration.</p>
          </div>
          
          <div className="flex-1 overflow-y-auto bg-gradient-to-b from-blue-50/30 to-transparent p-6 rounded-b-2xl border border-blue-100 border-t-0 custom-scrollbar">
            <AnimatePresence mode="popLayout">
              {optimizedQueue.map((patient: Patient) => (
                <div key={`opt-${patient.id}`} className="mb-4">
                  <PatientCard patient={patient} />
                </div>
              ))}
              {optimizedQueue.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                  <p>Queue is empty.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
