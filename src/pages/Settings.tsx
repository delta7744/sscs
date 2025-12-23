import { 
  Bell, 
  Bluetooth, 
  Info, 
  ChevronRight, 
  Smartphone, 
  Battery, 
  Shield,
  Volume2,
  Vibrate
} from "lucide-react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

interface SettingItemProps {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number | string }>;
  label: string;
  description?: string;
  action?: "toggle" | "link";
  value?: boolean;
  onToggle?: () => void;
}

const SettingItem = ({ icon: Icon, label, description, action, value, onToggle }: SettingItemProps) => {
  return (
    <div className="flex items-center gap-4 py-4 border-b border-border last:border-0">
      <div className="p-2 rounded-xl bg-muted">
        <Icon className="w-5 h-5 text-muted-foreground" strokeWidth={1.5} />
      </div>
      <div className="flex-1">
        <p className="font-medium text-foreground">{label}</p>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {action === "toggle" && (
        <Switch checked={value} onCheckedChange={onToggle} />
      )}
      {action === "link" && (
        <ChevronRight className="w-5 h-5 text-muted-foreground" />
      )}
    </div>
  );
};

const Settings = () => {
  return (
    <AppLayout>
      <div className="px-4 py-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-2xl font-bold text-foreground mb-1">Settings</h1>
          <p className="text-sm text-muted-foreground">
            Configure your NeuraPulse experience
          </p>
        </motion.div>

        {/* Device Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Device
          </h2>
          <div className="vital-card">
            <SettingItem
              icon={Bluetooth}
              label="NeuraPulse Band"
              description="Connected • 78% battery"
              action="link"
            />
            <SettingItem
              icon={Battery}
              label="Battery Saver Mode"
              description="Reduce sync frequency"
              action="toggle"
              value={false}
            />
          </div>
        </motion.div>

        {/* Notifications Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Notifications
          </h2>
          <div className="vital-card">
            <SettingItem
              icon={Bell}
              label="Push Notifications"
              description="Receive instant alerts"
              action="toggle"
              value={true}
            />
            <SettingItem
              icon={Volume2}
              label="Sound Alerts"
              description="Play sound on alert"
              action="toggle"
              value={true}
            />
            <SettingItem
              icon={Vibrate}
              label="Vibration"
              description="Vibrate on alert"
              action="toggle"
              value={true}
            />
          </div>
        </motion.div>

        {/* Privacy Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-6"
        >
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Privacy & Security
          </h2>
          <div className="vital-card">
            <SettingItem
              icon={Shield}
              label="Data Privacy"
              description="Manage your health data"
              action="link"
            />
          </div>
        </motion.div>

        {/* About Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            About
          </h2>
          <div className="vital-card">
            <SettingItem
              icon={Smartphone}
              label="App Version"
              description="1.0.0"
            />
            <SettingItem
              icon={Info}
              label="About NeuraPulse"
              action="link"
            />
          </div>
        </motion.div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-xs text-muted-foreground mt-8"
        >
          NeuraPulse © 2024 • All rights reserved
        </motion.p>
      </div>
    </AppLayout>
  );
};

export default Settings;
