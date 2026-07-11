import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { CheckCircle2, UserCircle2, Clock } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card"
import PatientCard, { Patient } from "../components/PatientCard"
import useApi from "../hooks/useApi"
import { getDoctorById, completePatient, getDashboard } from "../utils/api"
import { toast } from "sonner"

export default function DoctorDashboard() {
  const [doctorId, setDoctorId] = useState<number>(0)
  const { data: dashboard, execute: fetchDashboard } = useApi(getDashboard)
  const { data: doctorData, execute: fetchDoctorQueue, loading } = useApi(getDoctorById)
  const { execute: markComplete } = useApi(completePatient)

  useEffect(() => {
    fetchDashboard()
    fetchDoctorQueue(doctorId)
    const interval = setInterval(() => {
      fetchDoctorQueue(doctorId)
    }, 15000)
    return () => clearInterval(interval)
  }, [doctorId])

  const handleComplete = async (patientId: number) => {
    try {
      await markComplete(doctorId, patientId)
      toast.success("Consultation completed")
      fetchDoctorQueue(doctorId)
    } catch (err) {
      toast.error("Failed to complete consultation")
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Doctor Portal</h1>
          <p className="text-muted-foreground mt-1">Manage your active queue and current patient.</p>
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-slate-700">Select Doctor ID</label>
          <select 
            value={doctorId}
            onChange={(e) => setDoctorId(Number(e.target.value))}
            className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            {[...Array(dashboard?.total_doctors || 10)].map((_, i) => (
              <option key={i} value={i}>Doctor ID: {i}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Current Patient */}
        <div className="lg:col-span-7">
          <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
            <UserCircle2 className="h-5 w-5 text-blue-600" /> Current Consultation
          </h2>
          
          <AnimatePresence mode="wait">
            {doctorData?.current_patient ? (
              <motion.div
                key={doctorData.current_patient.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
              >
                <Card className="border-2 border-blue-500/20 shadow-[0_0_30px_-5px_rgba(37,99,235,0.2)] bg-gradient-to-br from-white to-blue-50/30">
                  <CardContent className="p-8">
                    <div className="flex flex-col items-center text-center pb-8 border-b border-slate-100">
                      <div className="h-24 w-24 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-3xl font-bold mb-4 shadow-sm">
                        {doctorData.current_patient.name.charAt(0)}
                      </div>
                      <h3 className="text-3xl font-bold text-slate-900">{doctorData.current_patient.name}</h3>
                      <p className="text-muted-foreground mt-1">
                        {doctorData.current_patient.age}y • {doctorData.current_patient.gender} • Severity {doctorData.current_patient.severity}
                      </p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-6 mt-8">
                      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Target Duration</p>
                        <p className="text-2xl font-bold text-slate-800">{doctorData.current_patient.predicted_duration} <span className="text-sm font-normal text-muted-foreground">min</span></p>
                      </div>
                      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Status</p>
                        <p className="text-xl font-bold text-emerald-600 flex items-center gap-2">
                          <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span> In Progress
                        </p>
                      </div>
                    </div>

                    <button 
                      onClick={() => handleComplete(doctorData.current_patient.id)}
                      className="mt-8 w-full h-14 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-xl font-bold text-lg shadow-lg shadow-emerald-500/30 transition-all hover:-translate-y-1 flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="h-6 w-6" /> Mark Complete & Call Next
                    </button>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <Card className="border-dashed border-2 border-slate-200 bg-slate-50/50">
                  <CardContent className="p-16 flex flex-col items-center text-center">
                    <div className="h-20 w-20 rounded-full bg-slate-100 flex items-center justify-center mb-6">
                      <Clock className="h-10 w-10 text-slate-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-700">No Active Patient</h3>
                    <p className="text-slate-500 mt-2 max-w-sm">
                      You have no patient currently in consultation. Your next patient will appear here when you call them.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Up Next Queue */}
        <div className="lg:col-span-5">
          <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5 text-indigo-600" /> Up Next
          </h2>
          <Card className="glass-card bg-slate-50/30">
            <CardContent className="p-4 h-[600px] overflow-y-auto custom-scrollbar">
              {loading && !doctorData ? (
                <div className="flex justify-center p-8"><span className="animate-pulse">Loading queue...</span></div>
              ) : doctorData?.queue && doctorData.queue.length > 0 ? (
                <div className="space-y-4">
                  <AnimatePresence>
                    {doctorData.queue.map((patient: Patient, i: number) => (
                      <div key={patient.id}>
                        {i === 0 && (
                          <div className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2 ml-1">Next Patient</div>
                        )}
                        <PatientCard 
                          patient={patient} 
                          showActions={!doctorData.current_patient && i === 0} 
                          onComplete={() => handleComplete(patient.id!)}
                        />
                      </div>
                    ))}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400 p-8 text-center">
                  <p>Your queue is empty for today.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  )
}
