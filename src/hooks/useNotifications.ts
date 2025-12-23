import { useEffect, useRef, useCallback } from "react";
import { toast } from "sonner";

type ConditionLevel = "safe" | "warning" | "danger";

interface UseNotificationsReturn {
  sendNotification: (condition: ConditionLevel) => void;
  requestPermission: () => Promise<boolean>;
}

const notificationConfig = {
  safe: {
    title: "Status: Safe",
    body: "User is stable. All vitals are within normal range.",
    icon: "🟢",
  },
  warning: {
    title: "⚠️ Warning",
    body: "User condition is unstable. Some vitals need attention.",
    icon: "🟠",
  },
  danger: {
    title: "🚨 DANGER - EMERGENCY",
    body: "User is at high risk! Immediate assistance required.",
    icon: "🔴",
  },
};

export const useNotifications = (): UseNotificationsReturn => {
  const lastCondition = useRef<ConditionLevel | null>(null);
  const notificationTimeout = useRef<NodeJS.Timeout | null>(null);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!("Notification" in window)) {
      console.log("This browser does not support notifications");
      return false;
    }

    if (Notification.permission === "granted") {
      return true;
    }

    if (Notification.permission !== "denied") {
      const permission = await Notification.requestPermission();
      return permission === "granted";
    }

    return false;
  }, []);

  const sendNotification = useCallback((condition: ConditionLevel) => {
    // Don't send duplicate notifications for same condition
    if (lastCondition.current === condition) return;
    lastCondition.current = condition;

    // Clear any pending notification timeout
    if (notificationTimeout.current) {
      clearTimeout(notificationTimeout.current);
    }

    const config = notificationConfig[condition];

    // Show toast notification in app
    const toastConfig = {
      safe: () => toast.success(config.body, { 
        duration: 5000,
        description: "All vitals normal"
      }),
      warning: () => toast.warning(config.body, { 
        duration: 10000,
        description: "Please check on the user"
      }),
      danger: () => toast.error(config.body, { 
        duration: Infinity,
        description: "EMERGENCY - Immediate action required",
        action: {
          label: "Dismiss",
          onClick: () => {},
        },
      }),
    };

    toastConfig[condition]();

    // Send browser/system notification if permission granted
    if ("Notification" in window && Notification.permission === "granted") {
      try {
        const notification = new Notification(config.title, {
          body: config.body,
          icon: "/favicon.ico",
          tag: `neurapulse-${condition}`,
          requireInteraction: condition === "danger",
        });

        // Auto close safe notifications after 5 seconds
        if (condition === "safe") {
          setTimeout(() => notification.close(), 5000);
        }
      } catch (error) {
        console.error("Error sending notification:", error);
      }
    }
  }, []);

  // Request permission on mount
  useEffect(() => {
    requestPermission();
  }, [requestPermission]);

  return { sendNotification, requestPermission };
};
