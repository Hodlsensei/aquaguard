import { create } from "zustand";
import {
  type Borehole,
  type Alert,
  type SensorReading,
  type WaterStatus,
  initializeBoreholes,
  generateNewReading,
  generateAlerts,
} from "./sensor-data";

type ViewType = "dashboard" | "boreholes" | "borehole" | "alerts" | "analytics";

interface AppState {
  boreholes: Borehole[];
  activeView: ViewType;
  selectedBoreholeId: string | null;
  isLive: boolean;
  sidebarOpen: boolean;

  // Actions
  setActiveView: (view: ViewType) => void;
  selectBorehole: (id: string) => void;
  clearSelectedBorehole: () => void;
  toggleSidebar: () => void;
  toggleLive: () => void;
  updateSensorData: () => void;
  acknowledgeAlert: (boreholeId: string, alertId: string) => void;
  getSelectedBorehole: () => Borehole | undefined;
  getAllAlerts: () => Alert[];
  getAlertsBySeverity: () => Record<WaterStatus, Alert[]>;
  getOverviewStats: () => {
    totalBoreholes: number;
    safeCount: number;
    warningCount: number;
    dangerCount: number;
    avgPH: number;
    avgTurbidity: number;
    activeAlerts: number;
  };
}

export const useAppStore = create<AppState>((set, get) => ({
  boreholes: initializeBoreholes(),
  activeView: "dashboard",
  selectedBoreholeId: null,
  isLive: true,
  sidebarOpen: false,

  setActiveView: (view) => set({ activeView: view, selectedBoreholeId: view === "boreholes" ? null : get().selectedBoreholeId }),
  selectBorehole: (id) => set({ selectedBoreholeId: id, activeView: "borehole" }),
  clearSelectedBorehole: () => set({ selectedBoreholeId: null }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  toggleLive: () => set((s) => ({ isLive: !s.isLive })),

  updateSensorData: () => {
    set((state) => {
      const updatedBoreholes = state.boreholes.map((bh) => {
        const newReading = generateNewReading(bh.id, bh.lastReading);
        const newHistory = [...bh.history, newReading].slice(-100); // Keep last 100 readings
        const newAlerts = generateAlerts(bh.id, bh.name, newHistory);

        return {
          ...bh,
          lastReading: newReading,
          history: newHistory,
          alerts: newAlerts,
        };
      });

      return { boreholes: updatedBoreholes };
    });
  },

  acknowledgeAlert: (boreholeId, alertId) => {
    set((state) => ({
      boreholes: state.boreholes.map((bh) =>
        bh.id === boreholeId
          ? {
              ...bh,
              alerts: bh.alerts.map((a) =>
                a.id === alertId ? { ...a, acknowledged: true } : a
              ),
            }
          : bh
      ),
    }));
  },

  getSelectedBorehole: () => {
    const state = get();
    return state.boreholes.find((bh) => bh.id === state.selectedBoreholeId);
  },

  getAllAlerts: () => {
    return get()
      .boreholes.flatMap((bh) => bh.alerts)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },

  getAlertsBySeverity: () => {
    const allAlerts = get().getAllAlerts();
    return {
      safe: allAlerts.filter((a) => a.severity === "safe"),
      warning: allAlerts.filter((a) => a.severity === "warning"),
      danger: allAlerts.filter((a) => a.severity === "danger"),
    };
  },

  getOverviewStats: () => {
    const boreholes = get().boreholes;
    const readings = boreholes.map((bh) => bh.lastReading);

    return {
      totalBoreholes: boreholes.length,
      safeCount: readings.filter((r) => r.status === "safe").length,
      warningCount: readings.filter((r) => r.status === "warning").length,
      dangerCount: readings.filter((r) => r.status === "danger").length,
      avgPH: Math.round(
        (readings.reduce((sum, r) => sum + r.ph, 0) / readings.length) * 100
      ) / 100,
      avgTurbidity: Math.round(
        (readings.reduce((sum, r) => sum + r.turbidity, 0) / readings.length) * 100
      ) / 100,
      activeAlerts: boreholes.reduce(
        (sum, bh) => sum + bh.alerts.filter((a) => !a.acknowledged).length,
        0
      ),
    };
  },
}));
