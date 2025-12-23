import { Shield, ShieldAlert, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type SafetyLevel = "safe" | "warning" | "danger";

interface SafetyStatusProps {
  level: SafetyLevel;
}

const safetyConfig = {
  safe: {
    icon: ShieldCheck,
    title: "All Clear",
    message: "Your vitals are within normal range",
    bgClass: "bg-status-safe/10",
    textClass: "text-status-safe",
    borderClass: "border-status-safe/30",
  },
  warning: {
    icon: Shield,
    title: "Elevated Risk",
    message: "Some vitals need attention",
    bgClass: "bg-status-warning/10",
    textClass: "text-status-warning",
    borderClass: "border-status-warning/30",
  },
  danger: {
    icon: ShieldAlert,
    title: "Alert Active",
    message: "Potential seizure activity detected",
    bgClass: "bg-status-danger/10",
    textClass: "text-status-danger",
    borderClass: "border-status-danger/30",
  },
};

export const SafetyStatus = ({ level }: SafetyStatusProps) => {
  const config = safetyConfig[level] || safetyConfig.safe;
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "rounded-2xl p-4 border-2",
        config.bgClass,
        config.borderClass
      )}
    >
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center",
            config.bgClass
          )}
        >
          <Icon className={cn("w-6 h-6", config.textClass)} strokeWidth={1.5} />
        </div>
        <div>
          <h3 className={cn("font-semibold", config.textClass)}>
            {config.title}
          </h3>
          <p className="text-sm text-muted-foreground">{config.message}</p>
        </div>
      </div>
    </motion.div>
  );
};
