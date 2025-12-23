import { Battery, Bluetooth, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface DeviceStatusProps {
  batteryLevel: number;
  isConnected: boolean;
  isConnecting?: boolean;
  onConnect?: () => void;
}

export const DeviceStatus = ({ 
  batteryLevel, 
  isConnected, 
  isConnecting,
  onConnect 
}: DeviceStatusProps) => {
  const getBatteryColor = () => {
    if (!isConnected) return "text-muted-foreground";
    if (batteryLevel > 50) return "text-status-normal";
    if (batteryLevel > 20) return "text-status-warning";
    return "text-status-alert";
  };

  const handleClick = () => {
    if (!isConnected && !isConnecting && onConnect) {
      onConnect();
    }
  };

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-1.5">
        <div className={cn(
          "w-2 h-2 rounded-full",
          isConnected ? "bg-status-normal animate-pulse" : "bg-muted-foreground"
        )} />
        <span className="text-xs font-medium text-muted-foreground">
          {isConnected ? "Simulation Active" : "Simulation Ready"}
        </span>
      </div>
      {isConnected && (
        <div className="flex items-center gap-1.5">
          <Battery className={cn("w-4 h-4", getBatteryColor())} strokeWidth={2} />
          <span className="text-xs font-medium text-muted-foreground">
            {batteryLevel}%
          </span>
        </div>
      )}
    </div>
  );
};
