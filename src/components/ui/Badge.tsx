import * as React from "react"
import { cn } from "@/utils/cn"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "severity-1" | "severity-2" | "severity-3" | "severity-4" | "severity-5";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        {
          "border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80": variant === "default",
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80": variant === "secondary",
          "border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80": variant === "destructive",
          "text-foreground": variant === "outline",
          "border-transparent bg-[#10B981]/20 text-[#10B981]": variant === "severity-1",
          "border-transparent bg-[#3B82F6]/20 text-[#3B82F6]": variant === "severity-2",
          "border-transparent bg-[#F59E0B]/20 text-[#F59E0B]": variant === "severity-3",
          "border-transparent bg-[#F97316]/20 text-[#F97316]": variant === "severity-4",
          "border-transparent bg-[#EF4444]/20 text-[#EF4444]": variant === "severity-5",
        },
        className
      )}
      {...props}
    />
  )
}

export { Badge }
