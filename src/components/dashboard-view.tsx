'use client';

import { useAppStore } from "@/lib/store";
import { formatTime, STATUS_CONFIG, WHO_STANDARDS } from "@/lib/sensor-data";
import { StatusBadge } from "@/components/status-badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  Droplets,
  Thermometer,
  Activity,
  MapPin,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  TrendingUp,
} from "lucide-react";
import { motion } from "framer-motion";

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: "easeOut" },
  }),
};

export function DashboardView() {
  const { boreholes, selectBorehole, getOverviewStats } = useAppStore();
  const stats = getOverviewStats();

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div custom={0} variants={cardVariants} initial="hidden" animate="visible">
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-4 lg:p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Total Sites</p>
                  <p className="text-2xl lg:text-3xl font-bold mt-1">{stats.totalBoreholes}</p>
                  <p className="text-[11px] text-muted-foreground mt-1">Across 2 regions</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <MapPin className="h-5 w-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div custom={1} variants={cardVariants} initial="hidden" animate="visible">
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-4 lg:p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Avg pH Level</p>
                  <p className="text-2xl lg:text-3xl font-bold mt-1">{stats.avgPH}</p>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    WHO: {WHO_STANDARDS.ph.min}-{WHO_STANDARDS.ph.max}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-chart-1/10 flex items-center justify-center">
                  <Activity className="h-5 w-5 text-chart-1" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div custom={2} variants={cardVariants} initial="hidden" animate="visible">
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-4 lg:p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Avg Turbidity</p>
                  <p className="text-2xl lg:text-3xl font-bold mt-1">{stats.avgTurbidity}</p>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    WHO: &lt;{WHO_STANDARDS.turbidity.max} NTU
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-chart-2/10 flex items-center justify-center">
                  <Droplets className="h-5 w-5 text-chart-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div custom={3} variants={cardVariants} initial="hidden" animate="visible">
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-4 lg:p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Active Alerts</p>
                  <p className={cn(
                    "text-2xl lg:text-3xl font-bold mt-1",
                    stats.activeAlerts > 0 ? "text-danger" : "text-safe"
                  )}>
                    {stats.activeAlerts}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-1">Unacknowledged</p>
                </div>
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center",
                  stats.activeAlerts > 0 ? "bg-danger/10" : "bg-safe/10"
                )}>
                  {stats.activeAlerts > 0 ? (
                    <AlertTriangle className="h-5 w-5 text-danger" />
                  ) : (
                    <ShieldCheck className="h-5 w-5 text-safe" />
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Borehole Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold">Monitored Boreholes</h3>
            <p className="text-sm text-muted-foreground">
              Real-time water quality across all sites
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <TrendingUp className="h-3.5 w-3.5" />
            Updated {formatTime(new Date())}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {boreholes.map((borehole, i) => {
            const { lastReading } = borehole;
            const config = STATUS_CONFIG[lastReading.status];
            const phPercent = Math.min(100, Math.max(0, ((lastReading.ph - 4) / 7) * 100));
            const turbPercent = Math.min(100, Math.max(0, (lastReading.turbidity / 10) * 100));

            return (
              <motion.div key={borehole.id} custom={i + 4} variants={cardVariants} initial="hidden" animate="visible">
                <Card
                  className={cn(
                    "cursor-pointer card-hover border-border/50 overflow-hidden",
                    lastReading.status === "danger" && "ring-2 ring-danger/30"
                  )}
                  onClick={() => selectBorehole(borehole.id)}
                >
                  {/* Status banner */}
                  <div className={cn(
                    "h-1.5 w-full",
                    lastReading.status === "safe" && "bg-safe",
                    lastReading.status === "warning" && "bg-warning",
                    lastReading.status === "danger" && "bg-danger"
                  )} />

                  <CardHeader className="pb-3 pt-4 px-5">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-sm font-semibold leading-snug truncate">
                          {borehole.name}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {borehole.location}, {borehole.region}
                        </p>
                      </div>
                      <StatusBadge status={lastReading.status} size="sm" />
                    </div>
                  </CardHeader>

                  <CardContent className="px-5 pb-5 pt-0 space-y-4">
                    {/* pH Meter */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground flex items-center gap-1">
                          <Activity className="h-3.5 w-3.5" />
                          pH Level
                        </span>
                        <span className={cn(
                          "font-bold",
                          lastReading.status === "safe" && "text-safe",
                          lastReading.status === "warning" && "text-warning",
                          lastReading.status === "danger" && "text-danger"
                        )}>
                          {lastReading.ph}
                        </span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          className={cn(
                            "h-full rounded-full",
                            lastReading.ph >= WHO_STANDARDS.ph.min && lastReading.ph <= WHO_STANDARDS.ph.max
                              ? "bg-safe"
                              : lastReading.status === "danger"
                              ? "bg-danger"
                              : "bg-warning"
                          )}
                          initial={{ width: 0 }}
                          animate={{ width: `${phPercent}%` }}
                          transition={{ duration: 1, ease: "easeOut" }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-muted-foreground/60">
                        <span>Acidic</span>
                        <span className="text-safe/80">Safe: 6.5-8.5</span>
                        <span>Alkaline</span>
                      </div>
                    </div>

                    {/* Turbidity Meter */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground flex items-center gap-1">
                          <Droplets className="h-3.5 w-3.5" />
                          Turbidity
                        </span>
                        <span className={cn(
                          "font-bold",
                          lastReading.turbidity <= WHO_STANDARDS.turbidity.max
                            ? "text-safe"
                            : lastReading.status === "danger"
                            ? "text-danger"
                            : "text-warning"
                        )}>
                          {lastReading.turbidity} NTU
                        </span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          className={cn(
                            "h-full rounded-full",
                            lastReading.turbidity <= WHO_STANDARDS.turbidity.max
                              ? "bg-safe"
                              : lastReading.status === "danger"
                              ? "bg-danger"
                              : "bg-warning"
                          )}
                          initial={{ width: 0 }}
                          animate={{ width: `${turbPercent}%` }}
                          transition={{ duration: 1, ease: "easeOut", delay: 0.1 }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-muted-foreground/60">
                        <span>Clear</span>
                        <span className="text-safe/80">WHO: &lt;4 NTU</span>
                        <span>Murky</span>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-2 border-t border-border/50">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Thermometer className="h-3 w-3" />
                        <span>{lastReading.temperature}°C</span>
                      </div>
                      <button className="flex items-center gap-1 text-xs text-primary hover:underline font-medium">
                        View Details
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Quick Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border/50 bg-card/50">
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-safe/10 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-4.5 w-4.5 text-safe" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Safe Range</h4>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  pH between 6.5–8.5 and turbidity below 4 NTU meets WHO drinking water guidelines for safe consumption.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-card/50">
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-warning/10 flex items-center justify-center shrink-0">
                <AlertTriangle className="h-4.5 w-4.5 text-warning" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Warning Zone</h4>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  pH below 6.0 or above 9.0, or turbidity above 3 NTU signals declining water quality requiring investigation.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-card/50">
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-danger/10 flex items-center justify-center shrink-0">
                <AlertOctagon className="h-4.5 w-4.5 text-danger" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Critical Alert</h4>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  pH outside 5.5–9.5 or turbidity exceeding 5 NTU means water is unsafe. Immediate community notification is sent.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
