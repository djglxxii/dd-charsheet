"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";

export function OfflineIndicator() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    setIsOffline(!navigator.onLine);

    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      className={cn(
        "fixed top-14 inset-x-0 z-50 flex items-center justify-center gap-2",
        "bg-amber-500/90 text-amber-950 text-xs font-medium py-1.5 px-3",
        "backdrop-blur"
      )}
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      Offline — all data saved locally
    </div>
  );
}
