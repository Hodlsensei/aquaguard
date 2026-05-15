'use client';

import { cn } from "@/lib/utils";
import { STATUS_CONFIG } from "@/lib/sensor-data";
import type { WaterStatus } from "@/lib/sensor-data";

interface StatusBadgeProps {
  status: WaterStatus;
  size?: "sm" | "md" | "lg";
  showDot?: boolean;
  className?: string;
}

export function StatusBadge({ status, size = "md", showDot = true, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  const sizeClasses = {
    sm: "text-[10px] px-2 py-0.5 gap-1",
    md: "text-xs px-2.5 py-1 gap-1.5",
    lg: "text-sm px-3 py-1.5 gap-2",
  };

  const dotSizeClasses = {
    sm: "h-1.5 w-1.5",
    md: "h-2 w-2",
    lg: "h-2.5 w-2.5",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center font-semibold rounded-full",
        config.bgColor,
        config.textColor,
        config.borderColor,
        "border",
        sizeClasses[size],
        className
      )}
    >
      {showDot && (
        <span
          className={cn(
            "rounded-full shrink-0",
            config.dotColor,
            dotSizeClasses[size],
            status === "danger" && "animate-pulse"
          )}
        />
      )}
      {config.label}
    </span>
  );
}
