export interface ZoneData {
  id: string;
  name: string;
  capacity: number;
  currentCount: number;
  lat: number;
  lng: number;
  timestamp: string;
  trend: 'rising' | 'stable' | 'falling';
}

export type AlertLevel = 'ok' | 'warning' | 'critical';

export interface ZoneWithDensity extends ZoneData {
  density: number;
  alertLevel: AlertLevel;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language: string;
  timestamp: string;
}

export interface RouteStep {
  from: string;
  to: string;
  instruction: string;
  reason: string;
  crowdLevel: AlertLevel;
}

export interface NavigateResponse {
  route: RouteStep[];
  reasoning: string;
  avoidedZones: string[];
  estimatedMinutes: number;
}

export interface Alert {
  zoneId: string;
  zoneName: string;
  density: number;
  alertLevel: AlertLevel;
  recommendation: string;
}

export interface AlertsResponse {
  alerts: Alert[];
  summary: string;
  criticalZones: string[];
}

export interface UploadResult {
  success: boolean;
  zonesLoaded: number;
  warnings: string[];
  errors: string[];
}

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  zonesLoaded: number;
  version: string;
}

export interface CsvParseError {
  row: number;
  column: string;
  message: string;
  type: 'error' | 'warning';
}

export interface CsvParseResult {
  zones: ZoneData[];
  errors: CsvParseError[];
  warnings: CsvParseError[];
}

export interface CrowdSummary {
  totalCapacity: number;
  totalCurrent: number;
  overallDensity: number;
  criticalCount: number;
  warningCount: number;
  okCount: number;
}
