import { Shield, ShieldAlert, ShieldCheck, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

type ConditionLevel = "safe" | "warning" | "danger";

interface ConditionStatusProps {
  level: ConditionLevel;
}

const conditionConfig = {
  safe: {
    icon: ShieldCheck,
    title: "SAFE",
    message: "All vitals are within normal range",
    bgClass: "bg-status-safe/10",
    textClass: "text-status-safe",
    borderClass: "border-status-safe/50",
    pulseClass: "status-indicator-safe",
  },
  warning: {
    icon: Shield,
    title: "WARNING",
    message: "Abnormal patterns detected - Monitoring closely",
    bgClass: "bg-status-warning/10",
    textClass: "text-status-warning",
    borderClass: "border-status-warning/50",
    pulseClass: "status-indicator-warning",
  },
  danger: {
    icon: ShieldAlert,
    title: "DANGER",
    message: "High seizure risk detected - Emergency mode active",
    bgClass: "bg-status-danger/10",
    textClass: "text-status-danger",
    borderClass: "border-status-danger/50",
    pulseClass: "status-indicator-danger",
  },
};

export const ConditionStatus = ({ level }: ConditionStatusProps) => {
  const config = conditionConfig[level];
  const Icon = config.icon;

  return (
    <motion.div
      key={level}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "rounded-2xl p-5 border-2 relative overflow-hidden",
        config.bgClass,
        config.borderClass
      )}
    >
      {/* Background pulse for danger */}
      {level === "danger" && (
        <motion.div
          className="absolute inset-0 bg-status-danger/5"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      )}

      <div className="flex items-center gap-4 relative z-10">
        {/* Animated Icon */}
        <div className="relative">
          <div
            className={cn(
              "w-16 h-16 rounded-2xl flex items-center justify-center",
              config.bgClass
            )}
          >
            <Icon className={cn("w-8 h-8", config.textClass)} strokeWidth={1.5} />
          </div>
          {/* Pulse indicator */}
          <div
            className={cn(
              "absolute -top-1 -right-1 w-4 h-4 rounded-full",
              config.pulseClass
            )}
          />
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className={cn("text-2xl font-bold", config.textClass)}>
              {config.title}
            </h3>
            {level === "danger" && (
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                <AlertTriangle className="w-6 h-6 text-status-danger" />
              </motion.div>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">{config.message}</p>
        </div>
      </div>

      {/* Emergency instructions for danger */}
      <AnimatePresence>
        {level === "danger" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 pt-4 border-t border-status-danger/30"
          >
            <p className="text-sm font-medium text-status-danger">
              Emergency Protocol Active:
            </p>
            <ul className="text-xs text-muted-foreground mt-2 space-y-1">
              <li>• Caregivers have been notified automatically</li>
              <li>• Live location is being shared</li>
              <li>• Stay calm and move to a safe position</li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
