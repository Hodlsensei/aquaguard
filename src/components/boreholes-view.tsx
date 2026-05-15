'use client';

import { useAppStore } from "@/lib/store";
import { STATUS_CONFIG, formatDate, formatTime } from "@/lib/sensor-data";
import { StatusBadge } from "@/components/status-badge";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  MapPin,
  ArrowRight,
  Activity,
  Droplets,
  Calendar,
  Radio,
} from "lucide-react";
import { motion } from "framer-motion";

export function BoreholesView() {
  const { boreholes, selectBorehole } = useAppStore();

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold">All Borehole Sites</h3>
        <p className="text-sm text-muted-foreground">
          {boreholes.length} monitored sites across rural Tanzania
        </p>
      </div>

      <div className="space-y-3">
        {boreholes.map((borehole, i) => {
          const { lastReading, history, alerts } = borehole;
          const config = STATUS_CONFIG[lastReading.status];
          const safeCount = history.filter((r) => r.status === "safe").length;
          const safePercent = Math.round((safeCount / history.length) * 100);
          const activeAlerts = alerts.filter((a) => !a.acknowledged).length;

          return (
            <motion.div
              key={borehole.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06, duration: 0.3 }}
            >
              <Card
                className={cn(
                  "cursor-pointer card-hover border-border/50 overflow-hidden",
                  lastReading.status === "danger" && "ring-1 ring-danger/20"
                )}
                onClick={() => selectBorehole(borehole.id)}
              >
                <div className="flex flex-col sm:flex-row">
                  {/* Status bar */}
                  <div className={cn(
                    "w-full sm:w-1 h-1.5 sm:h-auto shrink-0",
                    lastReading.status === "safe" && "bg-safe",
                    lastReading.status === "warning" && "bg-warning",
                    lastReading.status === "danger" && "bg-danger"
                  )} />

                  <CardContent className="flex-1 p-4 sm:p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
                      {/* Main info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-semibold">{borehole.name}</h4>
                          <StatusBadge status={lastReading.status} size="sm" />
                          {activeAlerts > 0 && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-danger/10 text-danger font-medium">
                              {activeAlerts} alert{activeAlerts > 1 ? "s" : ""}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {borehole.location}, {borehole.region}
                        </p>
                      </div>

                      {/* Stats row */}
                      <div className="flex items-center gap-4 sm:gap-6">
                        <div className="text-center">
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Activity className="h-3 w-3" />
                            pH
                          </div>
                          <p className={cn(
                            "text-lg font-bold font-mono",
                            lastReading.ph >= 6.5 && lastReading.ph <= 8.5 ? "text-safe" : "text-danger"
                          )}>
                            {lastReading.ph}
                          </p>
                        </div>

                        <div className="text-center">
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Droplets className="h-3 w-3" />
                            Turb
                          </div>
                          <p className={cn(
                            "text-lg font-bold font-mono",
                            lastReading.turbidity <= 4 ? "text-safe" : "text-danger"
                          )}>
                            {lastReading.turbidity}
                          </p>
                        </div>

                        <div className="text-center hidden sm:block">
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Radio className="h-3 w-3" />
                            Safe
                          </div>
                          <p className={cn(
                            "text-lg font-bold",
                            safePercent >= 90 ? "text-safe" : safePercent >= 70 ? "text-warning" : "text-danger"
                          )}>
                            {safePercent}%
                          </p>
                        </div>

                        <button className="text-primary hover:text-primary/80">
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Bottom row */}
                    <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border/30 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Installed: {formatDate(new Date(borehole.installedDate))}
                      </span>
                      <span>•</span>
                      <span>Last reading: {formatTime(lastReading.timestamp)}</span>
                      <span>•</span>
                      <span>Coords: {borehole.lat.toFixed(2)}°, {borehole.lng.toFixed(2)}°</span>
                    </div>
                  </CardContent>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
