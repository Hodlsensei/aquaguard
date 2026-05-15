'use client';

import { useAppStore } from "@/lib/store";
import {
  WHO_STANDARDS,
  formatTime,
  formatDate,
  STATUS_CONFIG,
} from "@/lib/sensor-data";
import { StatusBadge } from "@/components/status-badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Activity,
  Droplets,
  Thermometer,
  Bell,
  BellOff,
  MessageSquare,
  Phone,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Area,
  AreaChart,
} from "recharts";

export function BoreholeDetailView() {
  const { selectedBoreholeId, boreholes, setActiveView, clearSelectedBorehole, acknowledgeAlert } = useAppStore();
  const borehole = boreholes.find((b) => b.id === selectedBoreholeId);

  if (!borehole) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Droplets className="h-12 w-12 text-muted-foreground/30 mb-4" />
        <h3 className="text-lg font-semibold">No Borehole Selected</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Select a borehole from the dashboard to view details
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => setActiveView("boreholes")}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Boreholes
        </Button>
      </div>
    );
  }

  const { lastReading, history, alerts } = borehole;
  const config = STATUS_CONFIG[lastReading.status];

  // Prepare chart data - last 24 hours
  const chartData = history.slice(-25).map((r) => ({
    time: formatTime(r.timestamp),
    pH: r.ph,
    turbidity: r.turbidity,
    status: r.status,
  }));

  const recentAlerts = alerts
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 8);

  return (
    <div className="space-y-6">
      {/* Back button and header */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-xl h-9 w-9"
          onClick={() => {
            clearSelectedBorehole();
            setActiveView("boreholes");
          }}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl font-bold truncate">{borehole.name}</h2>
            <StatusBadge status={lastReading.status} />
          </div>
          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
            <MapPin className="h-3.5 w-3.5" />
            {borehole.location}, {borehole.region}
          </p>
        </div>
      </div>

      {/* Current Readings */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-border/50 overflow-hidden">
          <div className={cn("h-1", lastReading.status === "safe" ? "bg-safe" : lastReading.status === "warning" ? "bg-warning" : "bg-danger")} />
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">pH Level</p>
                <p className="text-3xl font-bold mt-1">{lastReading.ph}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  WHO: {WHO_STANDARDS.ph.min} – {WHO_STANDARDS.ph.max}
                </p>
              </div>
              <div className={cn(
                "w-14 h-14 rounded-2xl flex items-center justify-center",
                lastReading.ph >= WHO_STANDARDS.ph.min && lastReading.ph <= WHO_STANDARDS.ph.max
                  ? "bg-safe/10"
                  : lastReading.status === "danger"
                  ? "bg-danger/10"
                  : "bg-warning/10"
              )}>
                <Activity className={cn(
                  "h-7 w-7",
                  lastReading.ph >= WHO_STANDARDS.ph.min && lastReading.ph <= WHO_STANDARDS.ph.max
                    ? "text-safe"
                    : lastReading.status === "danger"
                    ? "text-danger"
                    : "text-warning"
                )} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 overflow-hidden">
          <div className={cn("h-1", lastReading.turbidity <= WHO_STANDARDS.turbidity.max ? "bg-safe" : lastReading.status === "danger" ? "bg-danger" : "bg-warning")} />
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Turbidity</p>
                <p className="text-3xl font-bold mt-1">{lastReading.turbidity}</p>
                <p className="text-xs text-muted-foreground mt-1">NTU (WHO: &lt;{WHO_STANDARDS.turbidity.max})</p>
              </div>
              <div className={cn(
                "w-14 h-14 rounded-2xl flex items-center justify-center",
                lastReading.turbidity <= WHO_STANDARDS.turbidity.max
                  ? "bg-safe/10"
                  : lastReading.status === "danger"
                  ? "bg-danger/10"
                  : "bg-warning/10"
              )}>
                <Droplets className={cn(
                  "h-7 w-7",
                  lastReading.turbidity <= WHO_STANDARDS.turbidity.max
                    ? "text-safe"
                    : lastReading.status === "danger"
                    ? "text-danger"
                    : "text-warning"
                )} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 overflow-hidden">
          <div className="h-1 bg-primary" />
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Temperature</p>
                <p className="text-3xl font-bold mt-1">{lastReading.temperature}°C</p>
                <p className="text-xs text-muted-foreground mt-1">Water temperature</p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Thermometer className="h-7 w-7 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">pH Level Trend (24h)</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="phGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0d9488" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.015 160)" />
                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 10, fill: "oklch(0.5 0.02 160)" }}
                    tickLine={false}
                    axisLine={{ stroke: "oklch(0.9 0.015 160)" }}
                  />
                  <YAxis
                    domain={[4, 11]}
                    tick={{ fontSize: 10, fill: "oklch(0.5 0.02 160)" }}
                    tickLine={false}
                    axisLine={{ stroke: "oklch(0.9 0.015 160)" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "oklch(1 0 0)",
                      border: "1px solid oklch(0.9 0.015 160)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <ReferenceLine y={WHO_STANDARDS.ph.min} stroke="#0d9488" strokeDasharray="5 5" strokeOpacity={0.5} />
                  <ReferenceLine y={WHO_STANDARDS.ph.max} stroke="#0d9488" strokeDasharray="5 5" strokeOpacity={0.5} />
                  <Area
                    type="monotone"
                    dataKey="pH"
                    stroke="#0d9488"
                    strokeWidth={2}
                    fill="url(#phGradient)"
                    dot={false}
                    activeDot={{ r: 4, fill: "#0d9488" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Turbidity Trend (24h)</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="turbGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.015 160)" />
                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 10, fill: "oklch(0.5 0.02 160)" }}
                    tickLine={false}
                    axisLine={{ stroke: "oklch(0.9 0.015 160)" }}
                  />
                  <YAxis
                    domain={[0, 10]}
                    tick={{ fontSize: 10, fill: "oklch(0.5 0.02 160)" }}
                    tickLine={false}
                    axisLine={{ stroke: "oklch(0.9 0.015 160)" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "oklch(1 0 0)",
                      border: "1px solid oklch(0.9 0.015 160)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <ReferenceLine y={WHO_STANDARDS.turbidity.max} stroke="#0ea5e9" strokeDasharray="5 5" strokeOpacity={0.5} />
                  <Area
                    type="monotone"
                    dataKey="turbidity"
                    stroke="#0ea5e9"
                    strokeWidth={2}
                    fill="url(#turbGradient)"
                    dot={false}
                    activeDot={{ r: 4, fill: "#0ea5e9" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts and Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Alerts */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-semibold">Recent Alerts</CardTitle>
              <Badge variant="secondary" className="text-[10px]">
                {recentAlerts.filter((a) => !a.acknowledged).length} active
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {recentAlerts.length === 0 ? (
              <div className="text-center py-6">
                <ShieldCheckIcon className="h-8 w-8 text-safe/40 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No alerts recorded</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
                {recentAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={cn(
                      "p-3 rounded-lg border text-sm",
                      alert.severity === "danger" && "bg-danger/5 border-danger/20",
                      alert.severity === "warning" && "bg-warning/5 border-warning/20"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className={cn(
                          "font-medium text-xs",
                          alert.severity === "danger" && "text-danger",
                          alert.severity === "warning" && "text-warning"
                        )}>
                          {alert.severity === "danger" ? "CRITICAL" : "WARNING"}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                          {alert.message}
                        </p>
                        <p className="text-[10px] text-muted-foreground/60 mt-1">
                          {formatDateTime(alert.timestamp)}
                        </p>
                      </div>
                      {!alert.acknowledged && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 shrink-0"
                          onClick={() => acknowledgeAlert(borehole.id, alert.id)}
                          title="Acknowledge alert"
                        >
                          <BellOff className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Borehole Info */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Site Information</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            <InfoRow icon={<MapPin className="h-4 w-4" />} label="Location" value={`${borehole.location}, ${borehole.region}`} />
            <Separator className="my-2" />
            <InfoRow icon={<Calendar className="h-4 w-4" />} label="Installed" value={formatDate(new Date(borehole.installedDate))} />
            <Separator className="my-2" />
            <InfoRow icon={<Activity className="h-4 w-4" />} label="Sensor ID" value={borehole.id} />
            <Separator className="my-2" />
            <InfoRow icon={<Droplets className="h-4 w-4" />} label="Coordinates" value={`${borehole.lat.toFixed(4)}°, ${borehole.lng.toFixed(4)}°`} />
            <Separator className="my-2" />

            <div className="pt-2">
              <p className="text-xs font-medium text-muted-foreground mb-2">Notification Channels</p>
              <div className="flex gap-2">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-safe/10 text-safe text-xs font-medium">
                  <MessageSquare className="h-3.5 w-3.5" />
                  SMS Active
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-safe/10 text-safe text-xs font-medium">
                  <Phone className="h-3.5 w-3.5" />
                  WhatsApp Active
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="text-muted-foreground">{icon}</div>
      <div className="flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}

function ShieldCheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

function formatDateTime(date: Date): string {
  return `${formatDate(date)} ${formatTime(date)}`;
}
