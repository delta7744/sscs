import { useEffect, useState } from "react";
import { MapPin, Navigation, AlertTriangle, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type ConditionLevel = "safe" | "warning" | "danger";

interface LocationMapProps {
  condition: ConditionLevel;
  showMap: boolean;
}

export const LocationMap = ({ condition, showMap }: LocationMapProps) => {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);

  // Get user's current location
  useEffect(() => {
    if (!showMap) return;

    if ("geolocation" in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setLocation(newLocation);
          setLocationError(null);
          
          // Get address from coordinates
          getAddressFromCoordinates(newLocation.lat, newLocation.lng);
        },
        (error) => {
          console.error("Geolocation error:", error);
          setLocationError("Unable to get location. Please enable location services.");
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 5000,
        }
      );

      return () => navigator.geolocation.clearWatch(watchId);
    } else {
      setLocationError("Geolocation is not supported by this browser.");
    }
  }, [showMap]);

  // Reverse geocode to get address from coordinates
  const getAddressFromCoordinates = async (lat: number, lng: number) => {
    setIsLoadingAddress(true);
    try {
      // Using OpenStreetMap Nominatim API (free, no API key needed)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      const data = await response.json();
      
      if (data && data.display_name) {
        setAddress(data.display_name);
      } else {
        // Fallback to coordinates if address lookup fails
        setAddress(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
      }
    } catch (error) {
      console.error("Address lookup error:", error);
      // Fallback to coordinates
      setAddress(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
    } finally {
      setIsLoadingAddress(false);
    }
  };

  // Open Google Maps with the location
  const openGoogleMaps = () => {
    if (!location) return;
    
    const url = `https://www.google.com/maps?q=${location.lat},${location.lng}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (!showMap) return null;

  const conditionConfig = {
    warning: {
      label: "Location Sharing Active",
      sublabel: "Caregivers can see your location",
      icon: MapPin,
    },
    danger: {
      label: "EMERGENCY - Live Location",
      sublabel: "All caregivers have been notified",
      icon: AlertTriangle,
    },
    safe: {
      label: "Location Available",
      sublabel: "Not currently sharing",
      icon: Navigation,
    },
  };

  const config = conditionConfig[condition];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-2xl overflow-hidden border-2 border-border"
    >
      {/* Location Header */}
      <div
        className={cn(
          "px-4 py-3 flex items-center gap-3",
          condition === "danger" && "bg-status-danger/20",
          condition === "warning" && "bg-status-warning/20",
          condition === "safe" && "bg-status-safe/20"
        )}
      >
        <div
          className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center",
            condition === "danger" && "bg-status-danger text-white",
            condition === "warning" && "bg-status-warning text-white",
            condition === "safe" && "bg-status-safe text-white"
          )}
        >
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <p
            className={cn(
              "font-semibold",
              condition === "danger" && "text-status-danger",
              condition === "warning" && "text-status-warning",
              condition === "safe" && "text-status-safe"
            )}
          >
            {config.label}
          </p>
          <p className="text-xs text-muted-foreground">{config.sublabel}</p>
        </div>
      </div>

      {/* Address Display */}
      <div className="p-4 bg-card">
        {locationError ? (
          <div className="text-center py-4">
            <p className="text-sm text-status-danger">{locationError}</p>
          </div>
        ) : location ? (
          <button
            onClick={openGoogleMaps}
            className={cn(
              "w-full text-left p-4 rounded-lg border-2 transition-all duration-200 hover:shadow-md",
              "flex items-center gap-3 group",
              condition === "danger" && "border-status-danger/50 bg-status-danger/5 hover:bg-status-danger/10",
              condition === "warning" && "border-status-warning/50 bg-status-warning/5 hover:bg-status-warning/10",
              condition === "safe" && "border-status-safe/50 bg-status-safe/5 hover:bg-status-safe/10"
            )}
          >
            <div className={cn(
              "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center",
              condition === "danger" && "bg-status-danger/20 text-status-danger",
              condition === "warning" && "bg-status-warning/20 text-status-warning",
              condition === "safe" && "bg-status-safe/20 text-status-safe"
            )}>
              <MapPin className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              {isLoadingAddress ? (
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded animate-pulse" />
                  <div className="h-3 bg-muted rounded animate-pulse w-3/4" />
                </div>
              ) : address ? (
                <>
                  <p className={cn(
                    "font-medium text-sm break-words",
                    condition === "danger" && "text-status-danger",
                    condition === "warning" && "text-status-warning",
                    condition === "safe" && "text-status-safe"
                  )}>
                    {address}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Click to open in Google Maps
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Getting address...
                </p>
              )}
            </div>
            <ExternalLink className={cn(
              "w-5 h-5 flex-shrink-0 transition-transform group-hover:translate-x-1",
              condition === "danger" && "text-status-danger",
              condition === "warning" && "text-status-warning",
              condition === "safe" && "text-status-safe"
            )} />
          </button>
        ) : (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground">Getting your location...</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};
