import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Brain, UserPlus, AlertTriangle } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "../components/ui/Card"
import { Input } from "../components/ui/Input"
import { Select } from "../components/ui/Select"
import { Button } from "../components/ui/Button"
import useApi from "../hooks/useApi"
import { addPatient, predictDuration } from "../utils/api"
import { toast } from "sonner"

export default function QueueSimulation() {
  const [formData, setFormData] = useState({
    name: "",
    age: "30",
    gender: "Male",
    department: "General Medicine",
    visit_type: "New",
    severity: "2",
    symptoms_count: "1",
    is_emergency: false,
    is_late_arrival: false,
  })

  const { data: prediction, execute: runPrediction, loading: predicting } = useApi(predictDuration)
  const { execute: submitPatient, loading: submitting } = useApi(addPatient)

  // Live prediction effect
  useEffect(() => {
    const timer = setTimeout(() => {
      runPrediction({
        age: parseInt(formData.age),
        gender: formData.gender,
        department: formData.department,
        visit_type: formData.visit_type,
        severity: parseInt(formData.severity),
        symptoms_count: parseInt(formData.symptoms_count),
        is_emergency: formData.is_emergency,
        is_late_arrival: formData.is_late_arrival
      })
    }, 500)
    return () => clearTimeout(timer)
  }, [formData, runPrediction])

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name) {
      toast.error("Please enter a patient name")
      return
    }
    
    try {
      await submitPatient({
        ...formData,
        age: parseInt(formData.age),
        severity: parseInt(formData.severity),
      })
      toast.success("Patient added successfully")
      setFormData(prev => ({...prev, name: ""})) // reset name
    } catch (err) {
      toast.error("Failed to add patient")
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Queue Registration</h1>
        <p className="text-muted-foreground mt-1">Register new patients and instantly see AI predictions.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Registration Form */}
        <div className="lg:col-span-7">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Patient Details</CardTitle>
              <CardDescription>Enter the required medical details for triaging.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Full Name</label>
                      <Input name="name" value={formData.name} onChange={handleChange} placeholder="John Doe" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Age</label>
                      <Input name="age" type="number" min="1" max="100" value={formData.age} onChange={handleChange} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Gender</label>
                      <Select name="gender" value={formData.gender} onChange={handleChange}>
                        <option>Male</option>
                        <option>Female</option>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Department</label>
                      <Select name="department" value={formData.department} onChange={handleChange}>
                        <option>General Medicine</option>
                        <option>Cardiology</option>
                        <option>Orthopedics</option>
                        <option>Pediatrics</option>
                        <option>Dermatology</option>
                        <option>ENT</option>
                        <option>Ophthalmology</option>
                        <option>Gynecology</option>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Severity (1-5)</label>
                      <Select name="severity" value={formData.severity} onChange={handleChange}>
                        <option value="1">1 - Mild</option>
                        <option value="2">2 - Moderate</option>
                        <option value="3">3 - Serious</option>
                        <option value="4">4 - Severe</option>
                        <option value="5">5 - Critical</option>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Visit Type</label>
                      <Select name="visit_type" value={formData.visit_type} onChange={handleChange}>
                        <option>New</option>
                        <option>Follow-up</option>
                        <option>Emergency</option>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="flex gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50/50 mt-4">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" name="is_emergency" checked={formData.is_emergency} onChange={handleChange} className="w-5 h-5 rounded text-red-500 focus:ring-red-500 border-slate-300" />
                      <span className="font-medium text-red-600 flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4" /> Emergency Case
                      </span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" name="is_late_arrival" checked={formData.is_late_arrival} onChange={handleChange} className="w-5 h-5 rounded text-amber-500 focus:ring-amber-500 border-slate-300" />
                      <span className="font-medium text-amber-600">Late Arrival</span>
                    </label>
                  </div>
                </div>

                <Button type="submit" disabled={submitting} className="w-full h-12 text-base">
                  {submitting ? "Processing..." : (
                    <><UserPlus className="mr-2 h-5 w-5" /> Register Patient to Queue</>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Live AI Prediction Pane */}
        <div className="lg:col-span-5 relative">
          <div className="sticky top-24">
            <motion.div
              animate={{
                boxShadow: predicting 
                  ? "0 0 0 0 rgba(37, 99, 235, 0)" 
                  : "0 0 20px 2px rgba(37, 99, 235, 0.15)"
              }}
              transition={{ duration: 0.5 }}
              className="rounded-2xl border border-primary/20 bg-gradient-to-br from-white to-blue-50/50 p-[1px]"
            >
              <Card className="border-0 shadow-none bg-transparent">
                <CardHeader className="border-b border-primary/10 bg-white/50 rounded-t-2xl pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2 text-primary">
                      <Brain className="h-5 w-5" /> Live AI Prediction
                    </CardTitle>
                    {predicting && <span className="flex h-3 w-3 rounded-full bg-primary animate-ping"></span>}
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  {prediction ? (
                    <motion.div 
                      key={prediction.predicted_duration}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-6"
                    >
                      <div className="text-center p-6 rounded-xl bg-white border border-primary/10 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
                        <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Est. Consultation Time</p>
                        <h2 className="text-5xl font-bold tracking-tighter text-slate-900">
                          {prediction.predicted_duration}<span className="text-2xl text-slate-500 ml-1 font-semibold tracking-normal">min</span>
                        </h2>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between text-sm font-medium mb-2">
                            <span className="text-slate-600">Model Confidence</span>
                            <span className="text-primary">{prediction.confidence}</span>
                          </div>
                          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: prediction.confidence === 'High' ? '85%' : prediction.confidence === 'Medium' ? '60%' : '30%' }}
                              className="h-full bg-primary"
                            />
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 mt-6">
                          <div className="p-4 rounded-xl bg-white border border-slate-100">
                            <p className="text-xs text-muted-foreground uppercase mb-1">Model Used</p>
                            <p className="font-semibold text-sm">{prediction.model_name}</p>
                          </div>
                          <div className="p-4 rounded-xl bg-white border border-slate-100">
                            <p className="text-xs text-muted-foreground uppercase mb-1">MAE</p>
                            <p className="font-semibold text-sm">{prediction.model_metrics?.mae?.toFixed(2)} min</p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="h-48 flex items-center justify-center text-muted-foreground">
                      Waiting for input...
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
