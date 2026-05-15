// Types for the water monitoring system

export type WaterStatus = "safe" | "warning" | "danger";

export interface SensorReading {
  id: string;
  boreholeId: string;
  ph: number;
  turbidity: number;
  temperature: number;
  status: WaterStatus;
  timestamp: Date;
}

export interface Borehole {
  id: string;
  name: string;
  location: string;
  region: string;
  lat: number;
  lng: number;
  installedDate: string;
  lastReading: SensorReading;
  history: SensorReading[];
  alerts: Alert[];
}

export type AlertType = "ph" | "turbidity" | "both" | "safe";

export interface Alert {
  id: string;
  boreholeId: string;
  boreholeName: string;
  type: AlertType;
  message: string;
  severity: WaterStatus;
  timestamp: Date;
  acknowledged: boolean;
}

// WHO Water Quality Standards
export const WHO_STANDARDS = {
  ph: { min: 6.5, max: 8.5 },
  turbidity: { max: 4.0 }, // NTU
  temperature: { min: 20, max: 30 },
};

// Calculate water status based on readings
export function calculateStatus(ph: number, turbidity: number): WaterStatus {
  const phWarning = ph < 6.0 || ph > 9.0;
  const phDanger = ph < 5.5 || ph > 9.5;
  const turbWarning = turbidity > 3.0 && turbidity <= 5.0;
  const turbDanger = turbidity > 5.0;

  if (phDanger || turbDanger) return "danger";
  if (phWarning || turbWarning) return "warning";
  if (ph >= WHO_STANDARDS.ph.min && ph <= WHO_STANDARDS.ph.max && turbidity <= WHO_STANDARDS.turbidity.max) {
    return "safe";
  }
  return "warning";
}

// Status config for UI
export const STATUS_CONFIG = {
  safe: {
    label: "Safe",
    color: "safe" as const,
    bgColor: "bg-safe/10",
    textColor: "text-safe",
    borderColor: "border-safe/20",
    dotColor: "bg-safe",
    description: "Water quality meets WHO standards",
  },
  warning: {
    label: "Warning",
    color: "warning" as const,
    bgColor: "bg-warning/10",
    textColor: "text-warning",
    borderColor: "border-warning/20",
    dotColor: "bg-warning",
    description: "Water quality approaching unsafe levels",
  },
  danger: {
    label: "Critical",
    color: "danger" as const,
    bgColor: "bg-danger/10",
    textColor: "text-danger",
    borderColor: "border-danger/20",
    dotColor: "bg-danger",
    description: "Water quality is unsafe for consumption",
  },
};

// Generate initial borehole data
export const BOREHOLES_CONFIG = [
  {
    id: "bh-001",
    name: "Mvomero Main Borehole",
    location: "Mvomero Village",
    region: "Morogoro",
    lat: -6.8270,
    lng: 37.6530,
    installedDate: "2025-06-15",
    basePH: 7.2,
    baseTurbidity: 1.5,
  },
  {
    id: "bh-002",
    name: "Kilosa Community Well",
    location: "Kilosa Town",
    region: "Morogoro",
    lat: -6.8489,
    lng: 36.9853,
    installedDate: "2025-08-22",
    basePH: 7.0,
    baseTurbidity: 2.0,
  },
  {
    id: "bh-003",
    name: "Mkundi Primary School Borehole",
    location: "Mkundi Ward",
    region: "Dodoma",
    lat: -6.1630,
    lng: 35.7516,
    installedDate: "2025-09-10",
    basePH: 7.5,
    baseTurbidity: 0.8,
  },
  {
    id: "bh-004",
    name: "Chamwino Health Center Borehole",
    location: "Chamwino District",
    region: "Dodoma",
    lat: -6.3333,
    lng: 35.8333,
    installedDate: "2025-10-05",
    basePH: 6.9,
    baseTurbidity: 1.2,
  },
  {
    id: "bh-005",
    name: "Kondoa Rural Supply",
    location: "Kondoa Town",
    region: "Dodoma",
    lat: -4.9000,
    lng: 36.0500,
    installedDate: "2025-11-18",
    basePH: 7.8,
    baseTurbidity: 2.5,
  },
];

// Generate historical data for the last 24 hours
function generateHistory(
  boreholeId: string,
  basePH: number,
  baseTurbidity: number,
  hours: number = 24
): SensorReading[] {
  const readings: SensorReading[] = [];
  const now = new Date();

  for (let i = hours; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 60 * 60 * 1000);

    // Simulate natural fluctuations with occasional anomalies
    const timeFactor = Math.sin((i / hours) * Math.PI * 4) * 0.3;
    const randomFactor = (Math.random() - 0.5) * 0.4;

    // Occasionally create an anomaly (5% chance)
    const isAnomaly = Math.random() < 0.05;
    const anomalyBoost = isAnomaly ? (Math.random() > 0.5 ? 2.5 : -1.5) : 0;

    const ph = Math.round(
      (basePH + timeFactor + randomFactor + anomalyBoost) * 100
    ) / 100;
    const turbidity = Math.round(
      Math.max(0, baseTurbidity + timeFactor * 0.5 + randomFactor * 0.3 + (isAnomaly ? 3 : 0)) * 100
    ) / 100;
    const temperature = Math.round(
      (24 + timeFactor * 2 + randomFactor) * 100
    ) / 100;

    readings.push({
      id: `reading-${boreholeId}-${i}`,
      boreholeId,
      ph: Math.max(4.0, Math.min(11.0, ph)),
      turbidity: Math.max(0, Math.min(15.0, turbidity)),
      temperature: Math.max(18, Math.min(35, temperature)),
      status: calculateStatus(
        Math.max(4.0, Math.min(11.0, ph)),
        Math.max(0, Math.min(15.0, turbidity))
      ),
      timestamp,
    });
  }

  return readings;
}

// Generate a new sensor reading
export function generateNewReading(
  boreholeId: string,
  lastReading: SensorReading
): SensorReading {
  const phDelta = (Math.random() - 0.5) * 0.3;
  const turbDelta = (Math.random() - 0.5) * 0.4;
  const tempDelta = (Math.random() - 0.5) * 0.5;

  // 3% chance of anomaly
  const isAnomaly = Math.random() < 0.03;
  const anomalyPH = isAnomaly ? (Math.random() > 0.5 ? 2 : -2) : 0;
  const anomalyTurb = isAnomaly ? (Math.random() > 0.5 ? 4 : 0) : 0;

  const ph = Math.round(
    Math.max(4.0, Math.min(11.0, lastReading.ph + phDelta + anomalyPH)) * 100
  ) / 100;
  const turbidity = Math.round(
    Math.max(0, Math.min(15.0, lastReading.turbidity + turbDelta + anomalyTurb)) * 100
  ) / 100;
  const temperature = Math.round(
    Math.max(18, Math.min(35, lastReading.temperature + tempDelta)) * 100
  ) / 100;

  return {
    id: `reading-${boreholeId}-${Date.now()}`,
    boreholeId,
    ph,
    turbidity,
    temperature,
    status: calculateStatus(ph, turbidity),
    timestamp: new Date(),
  };
}

// Generate alerts from history (includes safe, warning, and danger)
export function generateAlerts(boreholeId: string, boreholeName: string, history: SensorReading[]): Alert[] {
  const alerts: Alert[] = [];

  // Detect status transitions (changes from one status to another)
  for (let i = 1; i < history.length; i++) {
    const prev = history[i - 1];
    const curr = history[i];

    // Only create alert on status change or for severe readings
    if (curr.status !== prev.status || curr.status === "danger" || curr.status === "warning") {
      if (curr.status === "safe" && prev.status !== "safe") {
        // Recovered to safe
        alerts.push({
          id: `alert-${boreholeId}-${i}`,
          boreholeId,
          boreholeName,
          type: "safe" as const,
          message: `SAFE: Water quality restored - pH ${curr.ph}, turbidity ${curr.turbidity} NTU. Water meets WHO drinking standards.`,
          severity: "safe" as const,
          timestamp: curr.timestamp,
          acknowledged: true,
        });
      } else if (curr.status === "danger") {
        const isBothBad = (curr.ph < WHO_STANDARDS.ph.min || curr.ph > WHO_STANDARDS.ph.max) && curr.turbidity > WHO_STANDARDS.turbidity.max;
        alerts.push({
          id: `alert-${boreholeId}-${i}`,
          boreholeId,
          boreholeName,
          type: (isBothBad ? "both" as const
            : curr.turbidity > WHO_STANDARDS.turbidity.max ? "turbidity" as const
            : "ph" as const),
          message: isBothBad
            ? `CRITICAL: pH at ${curr.ph} and turbidity at ${curr.turbidity} NTU - Water is unsafe!`
            : curr.turbidity > 5
            ? `CRITICAL: Turbidity at ${curr.turbidity} NTU - Extremely high contamination!`
            : `CRITICAL: pH at ${curr.ph} - Extremely acidic/alkaline water!`,
          severity: "danger" as const,
          timestamp: curr.timestamp,
          acknowledged: Math.random() > 0.6,
        });
      } else if (curr.status === "warning" && prev.status !== "warning") {
        alerts.push({
          id: `alert-${boreholeId}-${i}`,
          boreholeId,
          boreholeName,
          type: curr.turbidity > WHO_STANDARDS.turbidity.max ? "turbidity" as const : "ph" as const,
          message: curr.turbidity > 3
            ? `WARNING: Turbidity rising to ${curr.turbidity} NTU - Approaching unsafe levels`
            : `WARNING: pH at ${curr.ph} - Deviating from safe range`,
          severity: "warning" as const,
          timestamp: curr.timestamp,
          acknowledged: Math.random() > 0.5,
        });
      }
    }
  }

  // Also add a "latest safe" notification for the most recent reading if safe
  const latestReading = history[history.length - 1];
  if (latestReading.status === "safe" && (alerts.length === 0 || alerts[alerts.length - 1].severity !== "safe")) {
    alerts.push({
      id: `alert-${boreholeId}-latest`,
      boreholeId,
      boreholeName,
      type: "safe" as const,
      message: `SAFE: Water quality is good - pH ${latestReading.ph}, turbidity ${latestReading.turbidity} NTU. All readings within WHO standards.`,
      severity: "safe" as const,
      timestamp: latestReading.timestamp,
      acknowledged: true,
    });
  }

  // Return the most recent 15 alerts
  return alerts.slice(-15);
}

// Initialize all boreholes
export function initializeBoreholes(): Borehole[] {
  return BOREHOLES_CONFIG.map((config) => {
    const history = generateHistory(config.id, config.basePH, config.baseTurbidity);
    const lastReading = history[history.length - 1];
    const alerts = generateAlerts(config.id, config.name, history);

    return {
      id: config.id,
      name: config.name,
      location: config.location,
      region: config.region,
      lat: config.lat,
      lng: config.lng,
      installedDate: config.installedDate,
      lastReading,
      history,
      alerts,
    };
  });
}

// Format date for display
export function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(date: Date): string {
  return `${formatDate(date)} ${formatTime(date)}`;
}
