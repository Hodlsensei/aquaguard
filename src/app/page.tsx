'use client';

import { useEffect } from "react";
import { ThemeProvider } from "next-themes";
import { AppSidebar } from "@/components/app-sidebar";
import { Header } from "@/components/header";
import { DashboardView } from "@/components/dashboard-view";
import { BoreholeDetailView } from "@/components/borehole-detail-view";
import { BoreholesView } from "@/components/boreholes-view";
import { AlertsView } from "@/components/alerts-view";
import { AnalyticsView } from "@/components/analytics-view";
import { useAppStore } from "@/lib/store";

function AppContent() {
  const { activeView, isLive, updateSensorData } = useAppStore();

  // Simulate real-time sensor updates
  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      updateSensorData();
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, [isLive, updateSensorData]);

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar />
      <div className="lg:pl-72 min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 p-4 lg:p-8">
          {activeView === "dashboard" && <DashboardView />}
          {activeView === "boreholes" && <BoreholesView />}
          {activeView === "borehole" && <BoreholeDetailView />}
          {activeView === "alerts" && <AlertsView />}
          {activeView === "analytics" && <AnalyticsView />}
        </main>

        {/* Footer */}
        <footer className="border-t border-border/50 px-4 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground/70">AquaGuard</span>
              <span>•</span>
              <span>IoT Water Quality Monitoring System</span>
            </div>
            <div className="flex items-center gap-2">
              <span>Potable Water Monitoring Project</span>
              <span>•</span>
              <span>Simulated Data</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
    >
      <AppContent />
    </ThemeProvider>
  );
}
