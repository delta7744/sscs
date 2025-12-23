import { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface VitalCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  unit: string;
  trend?: "up" | "down" | "stable";
  status?: "safe" | "warning" | "danger";
  animate?: boolean;
  className?: string;
}

export const VitalCard = ({
  icon: Icon,
  label,
  value,
  unit,
  status = "safe",
  animate = false,
  className,
}: VitalCardProps) => {
  const statusColors = {
    safe: "text-status-safe",
    warning: "text-status-warning",
    danger: "text-status-danger",
  };

  const statusBg = {
    safe: "bg-status-safe/10",
    warning: "bg-status-warning/10",
    danger: "bg-status-danger/10",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn("vital-card", className)}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={cn("p-2 rounded-xl", statusBg[status])}>
          <Icon
            className={cn(
              "w-5 h-5",
              statusColors[status],
              animate && "animate-heartbeat"
            )}
            strokeWidth={1.5}
          />
        </div>
      </div>
      <p className="text-sm text-muted-foreground mb-1">{label}</p>
      <div className="flex items-baseline gap-1">
        <span className={cn("text-2xl font-semibold", statusColors[status])}>
          {value}
        </span>
        <span className="text-sm text-muted-foreground">{unit}</span>
      </div>
    </motion.div>
  );
};
