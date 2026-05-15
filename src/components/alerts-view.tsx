'use client';

import { useAppStore } from "@/lib/store";
import { STATUS_CONFIG } from "@/lib/sensor-data";
import { StatusBadge } from "@/components/status-badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  AlertOctagon,
  BellOff,
  CheckCircle2,
  Clock,
  Filter,
  Droplets,
  Activity,
  ShieldCheck,
} from "lucide-react";
import { formatTime, formatDate } from "@/lib/sensor-data";
import { useState } from "react";

type FilterType = "all" | "danger" | "warning" | "safe";

export function AlertsView() {
  const { boreholes, acknowledgeAlert, setActiveView, selectBorehole } = useAppStore();
  const [filter, setFilter] = useState<FilterType>("all");

  // Collect all alerts from all boreholes
  const allAlerts = boreholes
    .flatMap((bh) =>
      bh.alerts.map((a) => ({ ...a, boreholeName: bh.name, boreholeLocation: bh.location }))
    )
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const filteredAlerts = filter === "all" ? allAlerts : allAlerts.filter((a) => a.severity === filter);
  const unacknowledgedCount = allAlerts.filter((a) => !a.acknowledged).length;
  const dangerCount = allAlerts.filter((a) => a.severity === "danger").length;
  const warningCount = allAlerts.filter((a) => a.severity === "warning").length;
  const safeCount = allAlerts.filter((a) => a.severity === "safe").length;

  return (
    <div className="space-y-6">
      {/* Header stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="border-border/50">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-danger/10 flex items-center justify-center">
              <AlertOctagon className="h-5 w-5 text-danger" />
            </div>
            <div>
              <p className="text-2xl font-bold text-danger">{dangerCount}</p>
              <p className="text-xs text-muted-foreground">Critical</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold text-warning">{warningCount}</p>
              <p className="text-xs text-muted-foreground">Warnings</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-safe/10 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-safe" />
            </div>
            <div>
              <p className="text-2xl font-bold text-safe">{safeCount}</p>
              <p className="text-xs text-muted-foreground">Safe</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{allAlerts.filter((a) => a.acknowledged).length}</p>
              <p className="text-xs text-muted-foreground">Acknowledged</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Filter:</span>
          <div className="flex gap-1">
            {[
              { id: "all" as FilterType, label: "All", count: allAlerts.length },
              { id: "danger" as FilterType, label: "Critical", count: dangerCount },
              { id: "warning" as FilterType, label: "Warning", count: warningCount },
              { id: "safe" as FilterType, label: "Safe", count: safeCount },
            ].map((f) => (
              <Button
                key={f.id}
                variant={filter === f.id ? "default" : "outline"}
                size="sm"
                className="h-8 text-xs rounded-lg"
                onClick={() => setFilter(f.id)}
              >
                {f.label}
                <Badge variant="secondary" className="ml-1.5 text-[10px] h-4 min-w-[16px] px-1">
                  {f.count}
                </Badge>
              </Button>
            ))}
          </div>
        </div>
        <p className="text-xs text-muted-foreground hidden sm:block">
          {filteredAlerts.length} alert{filteredAlerts.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Alert list */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <Card className="border-border/50">
            <CardContent className="py-12 text-center">
              <CheckCircle2 className="h-10 w-10 text-safe/30 mx-auto mb-3" />
              <h3 className="font-semibold text-muted-foreground">All Clear!</h3>
              <p className="text-sm text-muted-foreground mt-1">
                No alerts matching the current filter
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredAlerts.map((alert) => (
            <Card
              key={alert.id}
              className={cn(
                "border-border/50 overflow-hidden transition-all hover:shadow-md",
                !alert.acknowledged && alert.severity === "danger" && "ring-1 ring-danger/20",
                !alert.acknowledged && alert.severity === "warning" && "ring-1 ring-warning/20"
              )}
            >
              <div className="flex">
                {/* Color bar */}
                <div className={cn(
                  "w-1.5 shrink-0",
                  alert.severity === "danger" ? "bg-danger" : alert.severity === "warning" ? "bg-warning" : "bg-safe"
                )} />
                <CardContent className="p-4 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <StatusBadge status={alert.severity} size="sm" />
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-mono">
                          {alert.type === "safe" ? "ALL CLEAR" : alert.type === "both" ? "pH + TURBIDITY" : alert.type === "turbidity" ? "TURBIDITY" : "pH"}
                        </span>
                        {!alert.acknowledged && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-destructive/10 text-destructive font-medium animate-pulse">
                            NEW
                          </span>
                        )}
                      </div>

                      <p className="text-sm leading-relaxed">{alert.message}</p>

                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDate(alert.timestamp)} at {formatTime(alert.timestamp)}
                        </span>
                        <span>•</span>
                        <button
                          className="text-primary hover:underline font-medium"
                          onClick={() => selectBorehole(alert.boreholeId)}
                        >
                          {alert.boreholeName}
                        </button>
                      </div>
                    </div>

                    {!alert.acknowledged && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="shrink-0 text-xs rounded-lg h-8"
                        onClick={() => acknowledgeAlert(alert.boreholeId, alert.id)}
                      >
                        <BellOff className="h-3.5 w-3.5 mr-1.5" />
                        Dismiss
                      </Button>
                    )}
                    {alert.acknowledged && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                        <CheckCircle2 className="h-3.5 w-3.5 text-safe" />
                        <span className="hidden sm:inline">Seen</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
