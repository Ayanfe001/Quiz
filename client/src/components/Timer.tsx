import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface TimerProps {
  durationSeconds: number;
  onExpire: () => void;
  isActive: boolean;
}

export function Timer({ durationSeconds, onExpire, isActive }: TimerProps) {
  const [timeLeft, setTimeLeft] = useState(durationSeconds);

  useEffect(() => {
    if (!isActive) return;

    if (timeLeft <= 0) {
      onExpire();
      return;
    }

    const intervalId = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalId);
          onExpire();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [isActive, timeLeft, onExpire]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const isUrgent = timeLeft < 60; // Less than 1 minute

  return (
    <div className={cn(
      "flex items-center gap-2 px-4 py-2 rounded-full font-mono font-bold text-lg shadow-sm border transition-colors",
      isUrgent 
        ? "bg-destructive/10 text-destructive border-destructive/20 animate-pulse" 
        : "bg-background text-primary border-border"
    )}>
      <Clock className="w-5 h-5" />
      <span>
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </span>
    </div>
  );
}
