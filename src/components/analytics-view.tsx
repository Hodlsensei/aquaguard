'use client';

import { useAppStore } from "@/lib/store";
import { WHO_STANDARDS, formatTime, formatDate } from "@/lib/sensor-data";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  Activity,
  Droplets,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  BarChart,
  Bar,
  Cell,
  Legend,
} from "recharts";
import { useMemo } from "react";

export function AnalyticsView() {
  const { boreholes } = useAppStore();

  // Aggregate stats per borehole
  const boreholeStats = useMemo(() => {
    return boreholes.map((bh) => {
      const readings = bh.history;
      const avgPH = readings.reduce((s, r) => s + r.ph, 0) / readings.length;
      const avgTurb = readings.reduce((s, r) => s + r.turbidity, 0) / readings.length;
      const maxPH = Math.max(...readings.map((r) => r.ph));
      const minPH = Math.min(...readings.map((r) => r.ph));
      const maxTurb = Math.max(...readings.map((r) => r.turbidity));
      const safeReadings = readings.filter((r) => r.status === "safe").length;
      const safePercent = Math.round((safeReadings / readings.length) * 100);
      const latestPH = readings[readings.length - 1].ph;
      const prevPH = readings[readings.length - 6]?.ph || latestPH;
      const phTrend = latestPH > prevPH ? "up" : latestPH < prevPH ? "down" : "stable";
      const latestTurb = readings[readings.length - 1].turbidity;
      const prevTurb = readings[readings.length - 6]?.turbidity || latestTurb;
      const turbTrend = latestTurb > prevTurb ? "up" : latestTurb < prevTurb ? "down" : "stable";

      return {
        id: bh.id,
        name: bh.name.split(" ").slice(0, 2).join(" "),
        fullName: bh.name,
        avgPH: Math.round(avgPH * 100) / 100,
        avgTurb: Math.round(avgTurb * 100) / 100,
        maxPH: Math.round(maxPH * 100) / 100,
        minPH: Math.round(minPH * 100) / 100,
        maxTurb: Math.round(maxTurb * 100) / 100,
        safePercent,
        phTrend,
        turbTrend,
      };
    });
  }, [boreholes]);

  // Combined chart data - average readings across all boreholes over time
  const combinedChartData = useMemo(() => {
    const maxLen = Math.max(...boreholes.map((bh) => bh.history.length));
    const result = [];
    for (let i = 0; i < maxLen; i++) {
      const readings = boreholes
        .map((bh) => bh.history[i])
        .filter(Boolean);
      if (readings.length > 0) {
        result.push({
          time: formatTime(readings[0].timestamp),
          avgPH: Math.round((readings.reduce((s, r) => s + r.ph, 0) / readings.length) * 100) / 100,
          avgTurb: Math.round((readings.reduce((s, r) => s + r.turbidity, 0) / readings.length) * 100) / 100,
        });
      }
    }
    return result.slice(-30); // Last 30 data points
  }, [boreholes]);

  // Compliance chart data
  const complianceData = boreholeStats.map((s) => ({
    name: s.name,
    safe: s.safePercent,
    unsafe: 100 - s.safePercent,
  }));

  return (
    <div className="space-y-6">
      {/* Aggregate Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {boreholeStats.map((stat) => (
          <Card key={stat.id} className="border-border/50 bg-card/50">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground font-medium truncate">{stat.name}</p>
              <div className="mt-2 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">pH</span>
                  <span className="text-sm font-bold flex items-center gap-1">
                    {stat.avgPH}
                    <TrendIcon trend={stat.phTrend} />
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">Turb.</span>
                  <span className="text-sm font-bold flex items-center gap-1">
                    {stat.avgTurb}
                    <TrendIcon trend={stat.turbTrend} />
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">Safe</span>
                  <span className={cn(
                    "text-xs font-semibold",
                    stat.safePercent >= 90 ? "text-safe" : stat.safePercent >= 70 ? "text-warning" : "text-danger"
                  )}>
                    {stat.safePercent}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Combined Trends Chart */}
      <Card className="border-border/50">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold">Network-Wide Average Trends</CardTitle>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-teal-600 rounded" />
                Avg pH
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-cyan-500 rounded" />
                Avg Turbidity
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={combinedChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.015 160)" />
                <XAxis
                  dataKey="time"
                  tick={{ fontSize: 10, fill: "oklch(0.5 0.02 160)" }}
                  tickLine={false}
                  axisLine={{ stroke: "oklch(0.9 0.015 160)" }}
                />
                <YAxis
                  yAxisId="ph"
                  domain={[4, 11]}
                  tick={{ fontSize: 10, fill: "oklch(0.5 0.02 160)" }}
                  tickLine={false}
                  axisLine={{ stroke: "oklch(0.9 0.015 160)" }}
                />
                <YAxis
                  yAxisId="turb"
                  orientation="right"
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
                <ReferenceLine yAxisId="ph" y={WHO_STANDARDS.ph.min} stroke="#0d9488" strokeDasharray="5 5" strokeOpacity={0.3} />
                <ReferenceLine yAxisId="ph" y={WHO_STANDARDS.ph.max} stroke="#0d9488" strokeDasharray="5 5" strokeOpacity={0.3} />
                <ReferenceLine yAxisId="turb" y={WHO_STANDARDS.turbidity.max} stroke="#06b6d4" strokeDasharray="5 5" strokeOpacity={0.3} />
                <Line
                  yAxisId="ph"
                  type="monotone"
                  dataKey="avgPH"
                  stroke="#0d9488"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
                <Line
                  yAxisId="turb"
                  type="monotone"
                  dataKey="avgTurb"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Compliance and Detailed Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* WHO Compliance */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">WHO Compliance Rate (24h)</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={complianceData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.015 160)" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tick={{ fontSize: 10, fill: "oklch(0.5 0.02 160)" }}
                    tickLine={false}
                    axisLine={{ stroke: "oklch(0.9 0.015 160)" }}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={120}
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
                    formatter={(value: number) => `${value}%`}
                  />
                  <Bar dataKey="safe" radius={[0, 4, 4, 0]} barSize={20}>
                    {complianceData.map((entry, index) => (
                      <Cell
                        key={index}
                        fill={
                          entry.safe >= 90
                            ? "#0d9488"
                            : entry.safe >= 70
                            ? "#d97706"
                            : "#dc2626"
                        }
                        fillOpacity={0.8}
                      />
                    ))}
                  </Bar>
                  <Bar dataKey="unsafe" radius={[0, 4, 4, 0]} barSize={20} fill="oklch(0.85 0.01 160)" fillOpacity={0.3} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Stats Table */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Detailed Statistics</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border/50">
                    <th className="text-left py-2.5 font-medium text-muted-foreground pr-3">Site</th>
                    <th className="text-right py-2.5 font-medium text-muted-foreground px-2">Avg pH</th>
                    <th className="text-right py-2.5 font-medium text-muted-foreground px-2">Range</th>
                    <th className="text-right py-2.5 font-medium text-muted-foreground px-2">Avg Turb</th>
                    <th className="text-right py-2.5 font-medium text-muted-foreground px-2">Max Turb</th>
                    <th className="text-right py-2.5 font-medium text-muted-foreground pl-3">Compliance</th>
                  </tr>
                </thead>
                <tbody>
                  {boreholeStats.map((stat) => (
                    <tr key={stat.id} className="border-b border-border/30 last:border-0">
                      <td className="py-2.5 pr-3 font-medium truncate max-w-[120px]">{stat.name}</td>
                      <td className={cn(
                        "text-right py-2.5 px-2 font-mono font-semibold",
                        stat.avgPH >= WHO_STANDARDS.ph.min && stat.avgPH <= WHO_STANDARDS.ph.max
                          ? "text-safe"
                          : "text-danger"
                      )}>
                        {stat.avgPH}
                      </td>
                      <td className="text-right py-2.5 px-2 font-mono text-muted-foreground">
                        {stat.minPH}–{stat.maxPH}
                      </td>
                      <td className={cn(
                        "text-right py-2.5 px-2 font-mono font-semibold",
                        stat.avgTurb <= WHO_STANDARDS.turbidity.max
                          ? "text-safe"
                          : "text-danger"
                      )}>
                        {stat.avgTurb}
                      </td>
                      <td className={cn(
                        "text-right py-2.5 px-2 font-mono",
                        stat.maxTurb <= WHO_STANDARDS.turbidity.max
                          ? "text-muted-foreground"
                          : "text-danger"
                      )}>
                        {stat.maxTurb}
                      </td>
                      <td className="text-right py-2.5 pl-3">
                        <span className={cn(
                          "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold",
                          stat.safePercent >= 90 ? "bg-safe/10 text-safe" :
                          stat.safePercent >= 70 ? "bg-warning/10 text-warning" :
                          "bg-danger/10 text-danger"
                        )}>
                          {stat.safePercent}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Info footer */}
      <Card className="border-border/50 bg-primary/5">
        <CardContent className="p-5">
          <div className="flex items-start gap-3">
            <Activity className="h-5 w-5 text-primary mt-0.5 shrink-0" />
            <div>
              <h4 className="text-sm font-semibold">About These Analytics</h4>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                This analytics dashboard processes simulated sensor data from all monitored boreholes. In a production deployment, 
                these charts would display real-time data from physical IoT sensors installed in the field. The WHO compliance rate 
                shows the percentage of readings within safe drinking water standards (pH 6.5–8.5, turbidity &lt;4 NTU). Historical 
                trend analysis helps identify patterns, such as seasonal variations or contamination events following heavy rainfall.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TrendIcon({ trend }: { trend: "up" | "down" | "stable" }) {
  if (trend === "up") return <TrendingUp className="h-3 w-3 text-danger" />;
  if (trend === "down") return <TrendingDown className="h-3 w-3 text-safe" />;
  return <Minus className="h-3 w-3 text-muted-foreground" />;
}
