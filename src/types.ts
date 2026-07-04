export interface RoadDirection {
  density: number; // 0 - 100
  vehicleCount: number;
  sensorValue: number; // raw value
  timer: number; // remaining green/red time
  isSkipped: boolean;
}

export interface Intersection {
  id: string;
  name: string;
  lat: number;
  lng: number;
  density: number; // Overall average density
  vehicleCount: number;
  co2Level: number; // ppm
  sensorHealth: number; // 0-100%
  activeDirection: 'NS' | 'EW';
  signalState: 'green' | 'yellow' | 'red';
  emergencyStatus: 'none' | 'ambulance' | 'fire_truck' | 'police';
  emergencyStatusActive: boolean;
  greenTime: number; // assigned green duration
  redTime: number; // assigned red duration
  isManualMode?: boolean;
  manualState?: 'NS_GREEN' | 'EW_GREEN' | 'ALL_RED';
  safetyIndex?: number; // 0-100%
  accidentRateReduction?: number; // % reduction
  nearMissCount?: number; // number of near misses
  collisionRisk?: 'minimal' | 'low' | 'moderate' | 'high';
  directions: {
    NS: RoadDirection;
    EW: RoadDirection;
  };
}

export interface IoTDevice {
  id: string;
  name: string;
  type: 'Arduino' | 'ESP32' | 'Raspberry Pi' | 'IR Sensor' | 'Ultrasonic Sensor' | 'Camera' | 'GPS Module' | 'Temperature Sensor' | 'MQTT Broker';
  status: 'online' | 'offline' | 'warning';
  battery: number | null; // null if wall-powered
  signal: number; // percentage signal strength
  latency: number; // ms
  lastUpdated: string;
}

export interface LiveTrafficStats {
  totalVehicles: number;
  avgDensity: number;
  congestionIndex: 'low' | 'moderate' | 'high' | 'critical';
  avgWaitingTime: number; // seconds
  activeAlertsCount: number;
  onlineDevicesCount: number;
  weatherTemp: number; // Celsius
  weatherCondition: string;
  airQualityIndex: number; // US-AQI
  co2Trend: number[];
}

export interface AISettings {
  signalTimingRules: {
    lowDensity: number; // 15
    mediumDensity: number; // 35
    highDensity: number; // 60
  };
  aiThreshold: number; // 85% density trigger
  sensorCalibration: number; // factor multiplier
  devicePairingCode: string;
  isDarkMode: boolean;
  isNotificationsEnabled: boolean;
  apiKeys: {
    gemini: string;
    maps: string;
    mqtt: string;
  };
}

export interface DailyReport {
  date: string;
  totalVehicles: number;
  peakHour: string;
  peakCount: number;
  signalEfficiency: number; // %
  co2Reduction: number; // %
  delayReduced: number; // %
}
