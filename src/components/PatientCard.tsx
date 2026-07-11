import { motion } from "framer-motion"
import { Clock, AlertTriangle, User, UserCheck } from "lucide-react"
import { Card } from "./ui/Card"
import { Badge } from "./ui/Badge"
import { Button } from "./ui/Button"

// Assuming Patient type
export interface Patient {
  id?: number
  name: string
  age: number
  gender: string
  department: string
  severity: number
  visit_type: string
  predicted_duration?: number
  predicted_wait_time?: number
  is_emergency?: boolean
  is_late_arrival?: boolean
  queue_position?: number
  status?: string
}

export default function PatientCard({ 
  patient, 
  index, 
  showActions = false, 
  onComplete 
}: { 
  patient: Patient
  index?: number
  showActions?: boolean
  onComplete?: (id: number) => void
}) {
  const severityColor = `severity-${patient.severity}` as "severity-1" | "severity-2" | "severity-3" | "severity-4" | "severity-5"
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className="relative group"
    >
      <Card className="glass-card overflow-hidden">
        {/* Left colored accent bar */}
        <div className={`absolute left-0 top-0 bottom-0 w-1 bg-${severityColor} opacity-70`} />
        
        <div className="p-5 pl-6">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 font-semibold">
                {patient.name.charAt(0)}
              </div>
              <div>
                <h3 className="font-semibold text-foreground flex items-center gap-2">
                  {patient.name}
                  {patient.is_emergency && (
                    <motion.div 
                      animate={{ opacity: [1, 0.5, 1] }} 
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      <Badge variant="destructive" className="h-5 px-1.5 text-[10px]">EMERGENCY</Badge>
                    </motion.div>
                  )}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {patient.age}y • {patient.gender} • {patient.department}
                </p>
              </div>
            </div>
            
            <div className="flex flex-col items-end gap-1">
              <Badge variant={severityColor}>Severity {patient.severity}</Badge>
              <Badge variant="outline" className="text-[10px] text-muted-foreground border-slate-200">
                {patient.visit_type}
              </Badge>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2 text-sm">
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-50 text-blue-600">
                <Clock className="h-3.5 w-3.5" />
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Duration</p>
                <p className="font-semibold text-slate-700">{patient.predicted_duration} min</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 text-sm">
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-teal-50 text-teal-600">
                <AlertTriangle className="h-3.5 w-3.5" />
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Est. Wait</p>
                <p className="font-semibold text-slate-700">{patient.predicted_wait_time} min</p>
              </div>
            </div>
          </div>
          
          {showActions && onComplete && patient.id && (
            <div className="mt-4 pt-3">
              <Button 
                onClick={() => onComplete(patient.id!)}
                className="w-full text-xs h-8"
                variant="default"
              >
                Mark Completed
              </Button>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  )
}
