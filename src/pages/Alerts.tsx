import { Bell, BellOff, AlertTriangle, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { cn } from "@/lib/utils";

interface Alert {
  id: string;
  type: "warning" | "alert" | "resolved";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

const mockAlerts: Alert[] = [
  {
    id: "1",
    type: "resolved",
    title: "Alert Resolved",
    message: "Previous elevated heart rate has returned to normal",
    timestamp: "10 min ago",
    read: false,
  },
  {
    id: "2",
    type: "warning",
    title: "Elevated Stress Detected",
    message: "Stress levels above normal range. Consider relaxation techniques.",
    timestamp: "1 hour ago",
    read: true,
  },
  {
    id: "3",
    type: "alert",
    title: "Seizure Risk Detected",
    message: "Multiple vitals indicate elevated risk. Caregivers notified.",
    timestamp: "Yesterday, 3:42 PM",
    read: true,
  },
];

const AlertCard = ({ alert }: { alert: Alert }) => {
  const config = {
    warning: {
      icon: AlertTriangle,
      iconClass: "text-status-warning",
      bgClass: "bg-status-warning/10",
    },
    alert: {
      icon: Bell,
      iconClass: "text-status-danger",
      bgClass: "bg-status-danger/10",
    },
    resolved: {
      icon: CheckCircle,
      iconClass: "text-status-safe",
      bgClass: "bg-status-safe/10",
    },
  };

  const { icon: Icon, iconClass, bgClass } = config[alert.type];

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className={cn(
        "vital-card flex gap-4",
        !alert.read && "border-l-4 border-l-primary"
      )}
    >
      <div className={cn("p-2 rounded-xl h-fit", bgClass)}>
        <Icon className={cn("w-5 h-5", iconClass)} strokeWidth={1.5} />
      </div>
      <div className="flex-1">
        <div className="flex items-start justify-between mb-1">
          <h3 className="font-semibold text-foreground">{alert.title}</h3>
          {!alert.read && (
            <span className="w-2 h-2 rounded-full bg-primary" />
          )}
        </div>
        <p className="text-sm text-muted-foreground mb-2">{alert.message}</p>
        <p className="text-xs text-muted-foreground">{alert.timestamp}</p>
      </div>
    </motion.div>
  );
};

const Alerts = () => {
  const hasAlerts = mockAlerts.length > 0;

  return (
    <AppLayout>
      <div className="px-4 py-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-2xl font-bold text-foreground mb-1">Alerts</h1>
          <p className="text-sm text-muted-foreground">
            Stay informed about your health events
          </p>
        </motion.div>

        {/* Alerts List */}
        {hasAlerts ? (
          <div className="space-y-3">
            {mockAlerts.map((alert, index) => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <AlertCard alert={alert} />
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-16"
          >
            <div className="p-4 rounded-full bg-muted mb-4">
              <BellOff className="w-8 h-8 text-muted-foreground" strokeWidth={1.5} />
            </div>
            <h3 className="font-semibold text-foreground mb-1">No Alerts</h3>
            <p className="text-sm text-muted-foreground text-center">
              All systems are functioning normally
            </p>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
};

export default Alerts;
