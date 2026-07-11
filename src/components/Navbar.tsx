import { NavLink } from "react-router-dom"
import { Activity } from "lucide-react"

export default function Navbar() {
  const navItems = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Simulate", path: "/simulate" },
    { name: "Queue", path: "/queue" },
    { name: "Doctors", path: "/doctors" },
    { name: "Analytics", path: "/analytics" },
    { name: "AI Model", path: "/model" },
  ]

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/20 bg-white/60 backdrop-blur-xl supports-[backdrop-filter]:bg-white/40">
      <div className="container mx-auto flex h-16 items-center px-4 md:px-8">
        <div className="mr-8 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <Activity className="h-5 w-5" />
          </div>
          <span className="font-semibold tracking-tight text-lg">MedQueue AI</span>
        </div>
        
        <nav className="flex items-center gap-6 text-sm font-medium">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `transition-colors hover:text-primary ${isActive ? "text-primary" : "text-muted-foreground"}`
            }
          >
            Overview
          </NavLink>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `transition-colors hover:text-primary ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
