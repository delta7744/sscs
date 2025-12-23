import { cn } from "@/lib/utils";

type Status = "normal" | "warning" | "alert";

interface StatusIndicatorProps {
  status: Status;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

const statusConfig = {
  normal: {
    label: "Normal",
    className: "status-indicator-normal",
  },
  warning: {
    label: "Warning",
    className: "status-indicator-warning",
  },
  alert: {
    label: "Alert",
    className: "status-indicator-alert",
  },
};

const sizeConfig = {
  sm: "w-2 h-2",
  md: "w-3 h-3",
  lg: "w-4 h-4",
};

export const StatusIndicator = ({
  status,
  size = "md",
  showLabel = false,
  className,
}: StatusIndicatorProps) => {
  const config = statusConfig[status];

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        className={cn(
          "rounded-full",
          sizeConfig[size],
          config.className
        )}
      />
      {showLabel && (
        <span
          className={cn(
            "text-sm font-medium",
            status === "normal" && "text-status-normal",
            status === "warning" && "text-status-warning",
            status === "alert" && "text-status-alert"
          )}
        >
          {config.label}
        </span>
      )}
    </div>
  );
};
