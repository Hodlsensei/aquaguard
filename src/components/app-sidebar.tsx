'use client';

import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Droplets,
  AlertTriangle,
  BarChart3,
  Menu,
  X,
  Radio,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";

const NAV_ITEMS = [
  { id: "dashboard" as const, label: "Dashboard", icon: LayoutDashboard },
  { id: "boreholes" as const, label: "Boreholes", icon: Droplets },
  { id: "alerts" as const, label: "Alerts", icon: AlertTriangle },
  { id: "analytics" as const, label: "Analytics", icon: BarChart3 },
];

export function AppSidebar() {
  const { activeView, setActiveView, sidebarOpen, toggleSidebar, getOverviewStats, isLive, toggleLive } =
    useAppStore();
  const stats = getOverviewStats();

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-40 lg:hidden"
            onClick={toggleSidebar}
          />
        )}
      </AnimatePresence>

      {/* Mobile toggle button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleSidebar}
        className="fixed top-4 left-4 z-50 lg:hidden bg-sidebar text-sidebar-foreground rounded-xl shadow-lg"
      >
        {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-40 h-full w-72 bg-sidebar text-sidebar-foreground transition-transform duration-300 ease-in-out lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo area */}
          <div className="p-6 pb-2">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-xl bg-sidebar-primary/20 flex items-center justify-center">
                <Droplets className="h-6 w-6 text-sidebar-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">AquaGuard</h1>
                <p className="text-xs text-sidebar-foreground/50">IoT Water Monitor</p>
              </div>
            </div>
          </div>

          {/* Live indicator */}
          <div className="px-6 py-3">
            <button
              onClick={toggleLive}
              className="flex items-center gap-2 text-sm group"
            >
              <span className="relative flex h-2.5 w-2.5">
                {isLive && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-safe opacity-75" />
                )}
                <span
                  className={cn(
                    "relative inline-flex rounded-full h-2.5 w-2.5",
                    isLive ? "bg-safe" : "bg-muted-foreground/40"
                  )}
                />
              </span>
              <span className="text-sidebar-foreground/60 group-hover:text-sidebar-foreground transition-colors">
                {isLive ? "Live Monitoring" : "Paused"}
              </span>
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-2">
            <div className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                const alertCount =
                  item.id === "alerts" ? stats.activeAlerts : 0;

                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveView(item.id);
                      if (sidebarOpen) toggleSidebar();
                    }}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                      isActive
                        ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-md"
                        : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                    )}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span className="flex-1 text-left">{item.label}</span>
                    {alertCount > 0 && (
                      <Badge
                        variant="destructive"
                        className="h-5 min-w-[20px] flex items-center justify-center text-[10px] px-1.5"
                      >
                        {alertCount}
                      </Badge>
                    )}
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Stats footer */}
          <div className="p-4 mx-3 mb-4 rounded-xl bg-sidebar-accent/50">
            <div className="flex items-center gap-2 mb-3">
              <Radio className="h-4 w-4 text-sidebar-primary" />
              <span className="text-xs font-medium text-sidebar-foreground/60">
                MONITORED SITES
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="text-center">
                <div className="text-lg font-bold text-safe">{stats.safeCount}</div>
                <div className="text-[10px] text-sidebar-foreground/40">Safe</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-warning">{stats.warningCount}</div>
                <div className="text-[10px] text-sidebar-foreground/40">Warning</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-danger">{stats.dangerCount}</div>
                <div className="text-[10px] text-sidebar-foreground/40">Critical</div>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
