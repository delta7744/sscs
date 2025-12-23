import { Heart, Thermometer, Activity, Zap, Play, Square } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { VitalCard } from "@/components/dashboard/VitalCard";
import { DeviceStatus } from "@/components/dashboard/DeviceStatus";
import { ConditionStatus } from "@/components/dashboard/ConditionStatus";
import { LocationMap } from "@/components/dashboard/LocationMap";
import { useNotifications } from "@/hooks/useNotifications";
import { useSimulation } from "@/hooks/useSimulation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ConditionLevel } from "@/hooks/useBluetooth";

const Dashboard = () => {
  const { isRunning, phase, progress, vitalData, startSimulation, stopSimulation } = useSimulation();
  const { sendNotification } = useNotifications();
  const lastCondition = useRef<ConditionLevel | null>(null);

  // Auto-start simulation on mount
  useEffect(() => {
    if (!isRunning) {
      startSimulation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  // Use simulation data
  const vitals = {
    heartRate: vitalData?.heartRate ?? 0,
    temperature: vitalData?.temperature ?? 0,
    muscleActivity: vitalData?.emg ?? 0,
    stressLevel: vitalData?.eda ?? 0,
  };

  const deviceStatus = {
    batteryLevel: vitalData?.batteryLevel ?? 85,
    isConnected: isRunning,
  };

  const conditionLevel: ConditionLevel = vitalData?.seizureRisk ?? "safe";

  // Send notifications when condition changes
  useEffect(() => {
    if (isRunning && conditionLevel !== lastCondition.current) {
      sendNotification(conditionLevel);
      lastCondition.current = conditionLevel;
    }
  }, [conditionLevel, isRunning, sendNotification]);

  const getVitalStatus = (value: number, type: string): "safe" | "warning" | "danger" => {
    if (!isRunning) return "safe";
    
    switch (type) {
      case "heartRate":
        if (value > 110) return "danger";
        if (value > 90) return "warning";
        return "safe";
      case "temperature":
        if (value > 38) return "danger";
        if (value > 37.5) return "warning";
        return "safe";
      case "emg":
        if (value > 70) return "danger";
        if (value > 45) return "warning";
        return "safe";
      case "stress":
        if (value > 75) return "danger";
        if (value > 50) return "warning";
        return "safe";
      default:
        return "safe";
    }
  };

  const formatLastUpdate = () => {
    if (!vitalData?.timestamp) return "Not running";
    return "Live";
  };

  // Get background class based on condition
  const getConditionBgClass = () => {
    switch (conditionLevel) {
      case "danger":
        return "condition-danger";
      case "warning":
        return "condition-warning";
      case "safe":
      default:
        return "condition-safe";
    }
  };

  // Show map for warning and danger conditions
  const shouldShowMap = isRunning && (conditionLevel === "warning" || conditionLevel === "danger");

  // Get phase display text
  const getPhaseText = () => {
    switch (phase) {
      case 'safe': return 'Safe Phase';
      case 'warning': return 'Warning Phase';
      case 'danger': return 'Danger Phase';
      case 'recovery': return 'Recovery Phase';
    }
  };

  return (
    <AppLayout>
      <motion.div 
        className={cn(
          "min-h-screen transition-colors duration-500",
          isRunning ? getConditionBgClass() : "bg-background"
        )}
      >
        <div className="px-4 py-6 pb-24">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-foreground">NeuraPulse</h1>
                <p className="text-sm text-muted-foreground">
                  {isRunning ? "Demo Mode - Live Simulation" : "Simulation Ready"}
                </p>
              </div>
              <DeviceStatus {...deviceStatus} onConnect={undefined} isConnecting={false} />
            </div>
          </motion.div>

          {/* Simulation Control */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-card rounded-2xl border border-border"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-foreground">
                  {isRunning ? getPhaseText() : "Simulation Ready"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {isRunning 
                    ? `Progress: ${Math.round(progress)}% - Values increasing step by step`
                    : "Simulation will start automatically"
                  }
                </p>
              </div>
              <Button 
                onClick={isRunning ? stopSimulation : startSimulation}
                variant={isRunning ? "destructive" : "default"}
                size="lg"
                className="gap-2"
              >
                {isRunning ? (
                  <>
                    <Square className="w-4 h-4" />
                    Stop
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Start
                  </>
                )}
              </Button>
            </div>

            {/* Progress bar */}
            {isRunning && (
              <div className="mt-4">
                <div className="flex justify-between text-xs text-muted-foreground mb-2">
                  <span>Safe</span>
                  <span>Warning</span>
                  <span>Danger</span>
                  <span>Recovery</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div 
                    className={cn(
                      "h-full transition-colors duration-300",
                      conditionLevel === "safe" && "bg-status-safe",
                      conditionLevel === "warning" && "bg-status-warning",
                      conditionLevel === "danger" && "bg-status-danger"
                    )}
                    initial={{ width: 0 }}
                    animate={{ 
                      width: `${
                        (phase === 'safe' ? 0 : phase === 'warning' ? 25 : phase === 'danger' ? 50 : 75) + 
                        (progress / 100) * 25
                      }%` 
                    }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
            )}
          </motion.div>

          {/* Condition Status - Main indicator */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-6"
          >
            <ConditionStatus level={conditionLevel} />
          </motion.div>

          {/* Location Map - Only for Warning and Danger */}
          <AnimatePresence>
            {shouldShowMap && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6"
              >
                <LocationMap condition={conditionLevel} showMap={shouldShowMap} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Vitals Grid */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-lg font-semibold text-foreground mb-3">Vital Signs</h2>
            <div className="grid grid-cols-2 gap-3">
              <VitalCard
                icon={Heart}
                label="Heart Rate"
                value={isRunning ? vitals.heartRate : "--"}
                unit="bpm"
                status={getVitalStatus(vitals.heartRate, "heartRate")}
                animate={isRunning && vitals.heartRate > 90}
              />
              <VitalCard
                icon={Thermometer}
                label="Temperature"
                value={isRunning ? vitals.temperature.toFixed(1) : "--"}
                unit="°C"
                status={getVitalStatus(vitals.temperature, "temperature")}
              />
              <VitalCard
                icon={Activity}
                label="Muscle Activity"
                value={isRunning ? vitals.muscleActivity : "--"}
                unit="%"
                status={getVitalStatus(vitals.muscleActivity, "emg")}
              />
              <VitalCard
                icon={Zap}
                label="Stress Level"
                value={isRunning ? vitals.stressLevel : "--"}
                unit="%"
                status={getVitalStatus(vitals.stressLevel, "stress")}
              />
            </div>
          </motion.div>

          {/* Last Update */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-center text-xs text-muted-foreground mt-6"
          >
            {isRunning ? "🔴 Live simulation running" : "Press Start Demo to begin"}
          </motion.p>
        </div>
      </motion.div>
    </AppLayout>
  );
};

export default Dashboard;
