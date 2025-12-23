import { Calendar, Clock, Zap, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { cn } from "@/lib/utils";

interface Event {
  id: string;
  date: string;
  time: string;
  duration: string;
  intensity: "low" | "moderate" | "high";
  type: string;
}

const mockEvents: Event[] = [
  {
    id: "1",
    date: "Dec 20, 2024",
    time: "3:42 PM",
    duration: "45 sec",
    intensity: "moderate",
    type: "Focal Seizure",
  },
  {
    id: "2",
    date: "Dec 18, 2024",
    time: "11:23 AM",
    duration: "1 min 12 sec",
    intensity: "high",
    type: "Generalized Seizure",
  },
  {
    id: "3",
    date: "Dec 15, 2024",
    time: "7:15 PM",
    duration: "28 sec",
    intensity: "low",
    type: "Absence Seizure",
  },
];

const intensityConfig = {
  low: {
    label: "Low",
    class: "text-status-normal bg-status-normal/10",
  },
  moderate: {
    label: "Moderate",
    class: "text-status-warning bg-status-warning/10",
  },
  high: {
    label: "High",
    class: "text-status-alert bg-status-alert/10",
  },
};

const EventCard = ({ event }: { event: Event }) => {
  const intensity = intensityConfig[event.intensity];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="vital-card"
    >
      <div className="flex items-start justify-between mb-3">
        <span className={cn("px-2 py-1 rounded-lg text-xs font-medium", intensity.class)}>
          {intensity.label} Intensity
        </span>
      </div>
      <h3 className="font-semibold text-foreground mb-3">{event.type}</h3>
      <div className="grid grid-cols-3 gap-2">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span className="text-xs">{event.date}</span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span className="text-xs">{event.time}</span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Zap className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span className="text-xs">{event.duration}</span>
        </div>
      </div>
    </motion.div>
  );
};

const History = () => {
  return (
    <AppLayout>
      <div className="px-4 py-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-2xl font-bold text-foreground mb-1">History</h1>
          <p className="text-sm text-muted-foreground">
            Track your seizure events over time
          </p>
        </motion.div>

        {/* Stats Summary */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="vital-card mb-6"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-xl bg-primary/10">
              <TrendingUp className="w-5 h-5 text-primary" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Monthly Summary</h3>
              <p className="text-xs text-muted-foreground">December 2024</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">3</p>
              <p className="text-xs text-muted-foreground">Events</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">1.5</p>
              <p className="text-xs text-muted-foreground">Avg Duration (min)</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-status-normal">-25%</p>
              <p className="text-xs text-muted-foreground">vs Last Month</p>
            </div>
          </div>
        </motion.div>

        {/* Events List */}
        <h2 className="font-semibold text-foreground mb-3">Recent Events</h2>
        <div className="space-y-3">
          {mockEvents.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.1 }}
            >
              <EventCard event={event} />
            </motion.div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export default History;
