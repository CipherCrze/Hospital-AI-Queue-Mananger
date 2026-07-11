import { motion } from "framer-motion"
import { Brain, Database, Cpu, Activity, CheckCircle2 } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card"
import { Badge } from "../components/ui/Badge"

export default function AIModelPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="mb-10 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-primary/10 text-primary mb-6"
        >
          <Brain className="h-8 w-8" />
        </motion.div>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">Inside the AI Engine</h1>
        <p className="text-lg text-muted-foreground mt-3 max-w-2xl mx-auto text-balance">
          Discover how our Machine Learning pipeline predicts consultation durations with high accuracy to optimize hospital queues dynamically.
        </p>
      </div>

      <div className="space-y-12">
        {/* Pipeline Overview */}
        <section>
          <div className="flex items-center gap-2 mb-6">
            <Database className="h-6 w-6 text-blue-600" />
            <h2 className="text-2xl font-bold">1. Training Data</h2>
          </div>
          <Card className="glass-card">
            <CardContent className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div>
                  <p className="text-slate-600 leading-relaxed mb-4">
                    The model was trained on <strong className="text-slate-900">10,000 synthetic patient records</strong> designed to mirror real-world hospital dynamics. The dataset includes complex correlations, such as:
                  </p>
                  <ul className="space-y-3">
                    {['Base duration: 8-12 minutes', 'Emergencies add 5-10 minutes', 'High severity adds exponential time', 'Cardiology/Orthopedics take longer'].map((item, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm text-slate-700">
                        <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 font-mono text-xs text-slate-600 overflow-hidden shadow-inner">
                  <div className="mb-2 text-slate-400">// Sample Record</div>
                  <div className="space-y-1">
                    <p><span className="text-blue-600">age:</span> 65</p>
                    <p><span className="text-blue-600">department:</span> Cardiology</p>
                    <p><span className="text-blue-600">severity:</span> 4</p>
                    <p><span className="text-blue-600">is_emergency:</span> 1</p>
                    <p className="pt-2 border-t border-slate-200 mt-2 font-bold text-green-600">
                      duration: 32.5 min
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* The Model */}
        <section>
          <div className="flex items-center gap-2 mb-6">
            <Cpu className="h-6 w-6 text-purple-600" />
            <h2 className="text-2xl font-bold">2. The Model: Gradient Boosting</h2>
          </div>
          <Card className="glass-card border-purple-100">
            <CardContent className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4 text-slate-600 leading-relaxed">
                  <p>
                    We trained three distinct models (Random Forest, Linear Regression, and Gradient Boosting) and selected the highest performer.
                  </p>
                  <p>
                    <strong className="text-slate-900">Gradient Boosting Regressor</strong> was chosen for its ability to capture complex non-linear relationships in the features (e.g., the combination of an elderly patient in cardiology with a high severity score).
                  </p>
                  <div className="flex flex-wrap gap-2 pt-4">
                    <Badge variant="secondary">n_estimators=100</Badge>
                    <Badge variant="secondary">StandardScaler()</Badge>
                    <Badge variant="secondary">Scikit-learn Pipeline</Badge>
                  </div>
                </div>
                
                {/* Metrics */}
                <div className="space-y-4">
                  <div className="bg-gradient-to-br from-purple-50 to-white p-4 rounded-xl border border-purple-100 text-center shadow-sm">
                    <p className="text-xs text-muted-foreground uppercase font-medium">MAE</p>
                    <p className="text-3xl font-bold text-purple-700">2.02<span className="text-sm font-normal text-purple-500 ml-1">min</span></p>
                  </div>
                  <div className="bg-gradient-to-br from-indigo-50 to-white p-4 rounded-xl border border-indigo-100 text-center shadow-sm">
                    <p className="text-xs text-muted-foreground uppercase font-medium">R² Score</p>
                    <p className="text-3xl font-bold text-indigo-700">0.79</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Feature Importance */}
        <section>
          <div className="flex items-center gap-2 mb-6">
            <Activity className="h-6 w-6 text-teal-600" />
            <h2 className="text-2xl font-bold">3. Feature Importance</h2>
          </div>
          <Card className="glass-card">
            <CardContent className="p-8">
              <p className="text-slate-600 mb-6">
                What drives a longer consultation? The model heavily weighs the patient's severity and emergency status over basic demographics like gender.
              </p>
              
              <div className="space-y-4">
                {[
                  { name: "Severity Score", width: "95%", color: "bg-red-500" },
                  { name: "Is Emergency", width: "80%", color: "bg-amber-500" },
                  { name: "Department", width: "65%", color: "bg-blue-500" },
                  { name: "Age", width: "40%", color: "bg-teal-500" },
                  { name: "Symptoms Count", width: "25%", color: "bg-slate-400" },
                ].map((feature) => (
                  <div key={feature.name}>
                    <div className="flex justify-between text-sm font-medium mb-1.5 text-slate-700">
                      <span>{feature.name}</span>
                    </div>
                    <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        whileInView={{ width: feature.width }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className={`h-full ${feature.color}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  )
}
