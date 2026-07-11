import { useEffect } from "react"
import { motion } from "framer-motion"
import { Users, Clock, AlertCircle, UserCheck, Activity } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card"
import StatsCard from "../components/StatsCard"
import useApi from "../hooks/useApi"
import { getDashboard, getQueue } from "../utils/api"
import { Badge } from "../components/ui/Badge"

export default function AdminDashboard() {
  const { data: dashboard, execute: fetchDashboard } = useApi(getDashboard)
  const { data: queueData, execute: fetchQueue } = useApi(getQueue)

  useEffect(() => {
    fetchDashboard()
    fetchQueue()
    const interval = setInterval(() => {
      fetchDashboard()
      fetchQueue()
    }, 10000)
    return () => clearInterval(interval)
  }, [])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  }

  const waitingPatients = queueData?.optimized?.filter((p: any) => p.status === 'waiting') || []

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 flex flex-col gap-2"
      >
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Hospital Overview</h1>
        <p className="text-muted-foreground">Real-time metrics and patient flow.</p>
      </motion.div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8"
      >
        <motion.div variants={itemVariants}>
          <StatsCard 
            title="Patients Today" 
            value={dashboard?.total_patients || 0} 
            icon={Users} 
            color="text-blue-600"
          />
        </motion.div>
        <motion.div variants={itemVariants}>
          <StatsCard 
            title="Avg Wait Time" 
            value={`${dashboard?.avg_wait_time?.toFixed(0) || 0}m`} 
            icon={Clock} 
            color="text-amber-500" 
            trend="-12%"
          />
        </motion.div>
        <motion.div variants={itemVariants}>
          <StatsCard 
            title="Currently Waiting" 
            value={dashboard?.patients_waiting || 0} 
            icon={Activity} 
            color="text-indigo-500" 
          />
        </motion.div>
        <motion.div variants={itemVariants}>
          <StatsCard 
            title="Doctors Active" 
            value={`${dashboard?.doctors_available || 0}/${dashboard?.total_doctors || 10}`} 
            icon={UserCheck} 
            color="text-teal-500"
          />
        </motion.div>
        <motion.div variants={itemVariants}>
          <StatsCard 
            title="Emergencies" 
            value={dashboard?.emergencies_today || 0} 
            icon={AlertCircle} 
            color="text-red-500"
          />
        </motion.div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2"
        >
          <Card className="glass-card h-full">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Live Patient Queue</CardTitle>
            </CardHeader>
            <CardContent>
              {waitingPatients.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Activity className="h-12 w-12 text-slate-200 mb-4" />
                  <p>No patients currently waiting.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-slate-50/50">
                      <tr>
                        <th className="px-4 py-3 font-medium rounded-tl-lg">Pos</th>
                        <th className="px-4 py-3 font-medium">Patient</th>
                        <th className="px-4 py-3 font-medium">Department</th>
                        <th className="px-4 py-3 font-medium">Severity</th>
                        <th className="px-4 py-3 font-medium rounded-tr-lg text-right">Est. Wait</th>
                      </tr>
                    </thead>
                    <tbody>
                      {waitingPatients.slice(0, 8).map((patient: any) => (
                        <tr key={patient.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors">
                          <td className="px-4 py-3 font-semibold text-slate-700">#{patient.queue_position}</td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-slate-900 flex items-center gap-2">
                              {patient.name}
                              {patient.is_emergency && <span className="flex h-2 w-2 rounded-full bg-red-500 animate-pulse"></span>}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">{patient.department}</td>
                          <td className="px-4 py-3">
                            <Badge variant={`severity-${patient.severity}` as any}>
                              Level {patient.severity}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-slate-700">
                            {patient.predicted_wait_time} min
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="glass-card h-full bg-gradient-to-br from-white to-slate-50/50">
            <CardHeader>
              <CardTitle className="text-lg">AI Performance</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center pt-6">
              <div className="relative flex items-center justify-center w-48 h-48">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="96" cy="96" r="80" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-100" />
                  <motion.circle
                    initial={{ strokeDasharray: "0 1000" }}
                    animate={{ strokeDasharray: `${(dashboard?.prediction_accuracy || 0.79) * 502} 1000` }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    cx="96" cy="96" r="80" stroke="currentColor" strokeWidth="12" fill="transparent"
                    className="text-primary drop-shadow-[0_0_8px_rgba(37,99,235,0.5)]"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold text-slate-900">{((dashboard?.prediction_accuracy || 0.792) * 100).toFixed(1)}%</span>
                  <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider mt-1">R² Score</span>
                </div>
              </div>
              
              <div className="mt-8 w-full space-y-4">
                <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <BrainCircuit className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-medium uppercase">Active Model</p>
                    <p className="font-semibold text-slate-900">Gradient Boosting</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

// Temporary icon to fix import
function BrainCircuit(props: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M12 4.5a2.5 2.5 0 0 0-4.96-.46 2.5 2.5 0 0 0-1.98 3 2.5 2.5 0 0 0-1.32 4.24 3 3 0 0 0 .34 5.58 2.5 2.5 0 0 0 2.96 3.08 2.5 2.5 0 0 0 4.91.05L12 20V4.5Z"/><path d="M16 8V5c0-1.1.9-2 2-2"/><path d="M12 13h4"/><path d="M12 17h6"/><path d="M19 13v4"/><path d="M22 17h-3"/></svg>
}
