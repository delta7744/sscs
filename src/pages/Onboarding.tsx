import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Shield, Bell, Users, Bluetooth, ArrowRight, Check, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppLayout } from "@/components/layout/AppLayout";
import { cn } from "@/lib/utils";
import { useBluetoothContext } from "@/contexts/BluetoothContext";

const steps = [
  {
    icon: Shield,
    title: "Stay Protected",
    description: "NeuraPulse monitors your vitals in real-time to detect potential seizure activity before it happens.",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: Bell,
    title: "Instant Alerts",
    description: "Receive immediate notifications when unusual patterns are detected. Your safety is our priority.",
    color: "text-status-warning",
    bg: "bg-status-warning/10",
  },
  {
    icon: Users,
    title: "Connect Caregivers",
    description: "Add family members and doctors who will be automatically notified in case of an emergency.",
    color: "text-status-normal",
    bg: "bg-status-normal/10",
  },
  {
    icon: Bluetooth,
    title: "Pair Your Device",
    description: "Connect your NeuraPulse wearable band to start real-time monitoring.",
    color: "text-secondary",
    bg: "bg-secondary/10",
  },
];

const Onboarding = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const navigate = useNavigate();
  const { isConnected, isConnecting, connect, error, isBluetoothSupported } = useBluetoothContext();

  const isLastStep = currentStep === steps.length - 1;
  const step = steps[currentStep];
  const Icon = step.icon;

  const handleNext = async () => {
    if (isLastStep) {
      if (!isConnected) {
        // Attempt real Bluetooth pairing
        const success = await connect();
        if (success) {
          // Wait a moment to show success state, then navigate
          setTimeout(() => navigate("/"), 1500);
        }
      } else {
        navigate("/");
      }
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleSkip = () => {
    navigate("/");
  };

  const getButtonText = () => {
    if (isConnecting) return "Pairing...";
    if (isConnected && isLastStep) return "Get Started";
    if (isLastStep) return "Pair Device";
    return (
      <>
        Continue
        <ArrowRight className="w-5 h-5 ml-2" />
      </>
    );
  };

  const getStepContent = () => {
    if (isConnecting) {
      return {
        title: "Searching...",
        description: "Looking for your NeuraPulse band nearby. Make sure your device is powered on.",
      };
    }
    if (isConnected && isLastStep) {
      return {
        title: "Connected!",
        description: "Your NeuraPulse band is ready to use",
      };
    }
    if (error && isLastStep) {
      return {
        title: "Connection Failed",
        description: error,
      };
    }
    return {
      title: step.title,
      description: step.description,
    };
  };

  const content = getStepContent();

  return (
    <AppLayout showNav={false}>
      <div className="min-h-screen flex flex-col px-6 py-8">
        {/* Skip Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex justify-end"
        >
          <button
            onClick={handleSkip}
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Skip
          </button>
        </motion.div>

        {/* Content */}
        <div className="flex-1 flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${currentStep}-${isConnecting}-${isConnected}-${error}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="text-center"
            >
              {/* Icon */}
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1 }}
                className={cn(
                  "w-24 h-24 rounded-3xl mx-auto mb-8 flex items-center justify-center",
                  error && isLastStep ? "bg-status-alert/10" : step.bg
                )}
              >
                {isConnecting ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <Bluetooth className={cn("w-12 h-12", step.color)} strokeWidth={1.5} />
                  </motion.div>
                ) : isConnected && isLastStep ? (
                  <Check className="w-12 h-12 text-status-normal" strokeWidth={1.5} />
                ) : error && isLastStep ? (
                  <AlertCircle className="w-12 h-12 text-status-alert" strokeWidth={1.5} />
                ) : (
                  <Icon className={cn("w-12 h-12", step.color)} strokeWidth={1.5} />
                )}
              </motion.div>

              {/* Text */}
              <h1 className="text-2xl font-bold text-foreground mb-3">
                {content.title}
              </h1>
              <p className="text-muted-foreground max-w-xs mx-auto">
                {content.description}
              </p>

              {/* Bluetooth not supported warning */}
              {isLastStep && !isBluetoothSupported && (
                <div className="mt-4 p-3 bg-status-warning/10 rounded-xl">
                  <p className="text-sm text-status-warning">
                    Web Bluetooth is not supported in this browser. Please use Chrome on Android or a compatible browser.
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Progress & Button */}
        <div className="space-y-6">
          {/* Progress Dots */}
          <div className="flex justify-center gap-2">
            {steps.map((_, index) => (
              <motion.div
                key={index}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  index === currentStep
                    ? "w-8 bg-primary"
                    : index < currentStep
                    ? "w-2 bg-primary/50"
                    : "w-2 bg-muted"
                )}
              />
            ))}
          </div>

          {/* Button */}
          <Button
            onClick={handleNext}
            disabled={isConnecting || (isLastStep && !isBluetoothSupported)}
            className="w-full h-14 rounded-2xl text-base font-semibold"
          >
            {getButtonText()}
          </Button>
        </div>
      </div>
    </AppLayout>
  );
};

export default Onboarding;
