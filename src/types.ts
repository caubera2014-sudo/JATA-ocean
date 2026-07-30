export type FlagStatus = 'green' | 'yellow' | 'red' | 'black' | 'purple';

export type SpotType = 'surf' | 'beach' | 'port' | 'cove';

export interface CoastalSpot {
  id: string;
  name: string;
  region: string;
  province: string;
  country: string;
  lat: number;
  lng: number;
  spotType: SpotType;
  webcamSnapshotUrl: string;
  webcamVideoUrl?: string;
  popularFor: string[];
  description: string;
}

export interface MarineWeather {
  timestamp: string;
  waveHeight: number; // in meters
  maxWaveHeight: number;
  wavePeriod: number; // in seconds
  waveDirection: number; // in degrees
  waveDirectionText: string;
  swellHeight: number;
  swellPeriod: number;
  swellDirectionText: string;
  seaTemp: number; // °C
  airTemp: number; // °C
  windSpeedKnots: number;
  windSpeedKmh: number;
  windGustsKmh: number;
  windDirection: number;
  windDirectionText: string;
  pressureHpa: number;
  uvIndex: number;
  visibilityKm: number;
  waterClarity: 'Excelente' | 'Buena' | 'Regular' | 'Turbia';
  flagStatus: FlagStatus;
  currentTideStatus: 'Subiendo' | 'Bajando' | 'Pleamar' | 'Bajamar';
}

export interface TidePoint {
  time: string;
  height: number; // in meters
  type: 'high' | 'low' | 'current';
  label?: string;
}

export interface HourlyForecast {
  time: string; // e.g. "10:00"
  waveHeight: number;
  wavePeriod: number;
  windSpeedKmh: number;
  windDirectionText: string;
  seaTemp: number;
}

export interface AiSeaReport {
  summary: string;
  overallRating: number; // 1-10
  surfingCondition: 'Excelente' | 'Bueno' | 'Regular' | 'Peligroso' | 'No Apto';
  swimmingCondition: 'Muy Seguro' | 'Seguro' | 'Precaución' | 'Peligroso';
  nauticalCondition: 'Ideal' | 'Favorable' | 'Moderado' | 'Adverso';
  safetyAlerts: string[];
  recommendedActivities: string[];
  bestHoursToVisit: string;
  advice: string;
  lastUpdated: string;
}

export interface SpotFullData {
  spot: CoastalSpot;
  weather: MarineWeather;
  tides: TidePoint[];
  forecast: HourlyForecast[];
  aiReport?: AiSeaReport;
}
