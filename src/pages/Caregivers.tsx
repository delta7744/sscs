import { Plus, Phone, Mail, Trash2, UserCircle, Stethoscope, Heart } from "lucide-react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Caregiver {
  id: string;
  name: string;
  role: "family" | "doctor";
  phone: string;
  email: string;
  notificationsEnabled: boolean;
}

const mockCaregivers: Caregiver[] = [
  {
    id: "1",
    name: "Dr. Sarah Chen",
    role: "doctor",
    phone: "+1 (555) 123-4567",
    email: "dr.chen@hospital.com",
    notificationsEnabled: true,
  },
  {
    id: "2",
    name: "Michael Johnson",
    role: "family",
    phone: "+1 (555) 987-6543",
    email: "michael.j@email.com",
    notificationsEnabled: true,
  },
  {
    id: "3",
    name: "Emma Wilson",
    role: "family",
    phone: "+1 (555) 456-7890",
    email: "emma.w@email.com",
    notificationsEnabled: false,
  },
];

const roleConfig = {
  family: {
    icon: Heart,
    label: "Family",
    class: "text-status-normal bg-status-normal/10",
  },
  doctor: {
    icon: Stethoscope,
    label: "Doctor",
    class: "text-primary bg-primary/10",
  },
};

const CaregiverCard = ({ caregiver }: { caregiver: Caregiver }) => {
  const role = roleConfig[caregiver.role];
  const RoleIcon = role.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="vital-card"
    >
      <div className="flex items-start gap-3">
        <div className="p-3 rounded-xl bg-muted">
          <UserCircle className="w-8 h-8 text-muted-foreground" strokeWidth={1.5} />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-foreground">{caregiver.name}</h3>
            <span className={cn("px-2 py-0.5 rounded-full text-xs font-medium flex items-center gap-1", role.class)}>
              <RoleIcon className="w-3 h-3" />
              {role.label}
            </span>
          </div>
          <div className="space-y-1 mb-3">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Phone className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span className="text-sm">{caregiver.phone}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Mail className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span className="text-sm">{caregiver.email}</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className={cn(
              "text-xs font-medium",
              caregiver.notificationsEnabled ? "text-status-normal" : "text-muted-foreground"
            )}>
              {caregiver.notificationsEnabled ? "Alerts enabled" : "Alerts disabled"}
            </span>
            <button className="p-2 rounded-lg hover:bg-destructive/10 transition-colors">
              <Trash2 className="w-4 h-4 text-destructive" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const Caregivers = () => {
  return (
    <AppLayout>
      <div className="px-4 py-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground mb-1">Caregivers</h1>
              <p className="text-sm text-muted-foreground">
                Manage who receives alerts
              </p>
            </div>
            <Button size="icon" className="rounded-xl">
              <Plus className="w-5 h-5" />
            </Button>
          </div>
        </motion.div>

        {/* Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="vital-card bg-primary/5 border border-primary/20 mb-6"
        >
          <p className="text-sm text-foreground">
            Caregivers receive instant notifications when potential seizure activity is detected. 
            They can respond quickly and provide support.
          </p>
        </motion.div>

        {/* Caregivers List */}
        <div className="space-y-3">
          {mockCaregivers.map((caregiver, index) => (
            <motion.div
              key={caregiver.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.1 }}
            >
              <CaregiverCard caregiver={caregiver} />
            </motion.div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export default Caregivers;
