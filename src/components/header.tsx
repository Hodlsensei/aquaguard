'use client';

import { useAppStore } from "@/lib/store";
import { Bell, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "next-themes";

export function Header() {
  const { getOverviewStats, activeView } = useAppStore();
  const stats = getOverviewStats();
  const { theme, setTheme } = useTheme();

  const viewTitles: Record<string, string> = {
    dashboard: "Dashboard",
    boreholes: "Boreholes",
    borehole: "Borehole Details",
    alerts: "Alert Center",
    analytics: "Analytics & Trends",
  };

  return (
    <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="flex items-center justify-between h-16 px-4 lg:px-8">
        <div className="flex items-center gap-3 pl-12 lg:pl-0">
          <h2 className="text-lg font-semibold text-foreground">
            {viewTitles[activeView] || "Dashboard"}
          </h2>
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-safe/10 text-safe text-xs font-medium">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-safe opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-safe" />
            </span>
            Live
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="rounded-xl h-9 w-9"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>
          <Button variant="ghost" size="icon" className="relative rounded-xl h-9 w-9">
            <Bell className="h-4 w-4" />
            {stats.activeAlerts > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-4 min-w-[16px] flex items-center justify-center text-[9px] px-1 rounded-full"
              >
                {stats.activeAlerts}
              </Badge>
            )}
          </Button>
          <div className="hidden sm:flex items-center gap-2 ml-2 pl-4 border-l border-border">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-semibold">
              W
            </div>
            <div className="text-sm">
              <p className="font-medium leading-none">Water Committee</p>
              <p className="text-xs text-muted-foreground">Admin</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
