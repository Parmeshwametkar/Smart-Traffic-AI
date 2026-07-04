import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { Intersection, IoTDevice, LiveTrafficStats, AISettings, DailyReport } from "./src/types.js";

dotenv.config();

const app = express();
app.use(express.json());
const PORT = 3000;

// --- STATE INITIALIZATION (In-Memory Simulation) ---

let aiSettings: AISettings = {
  signalTimingRules: {
    lowDensity: 15,
    mediumDensity: 35,
    highDensity: 60,
  },
  aiThreshold: 80,
  sensorCalibration: 1.1,
  devicePairingCode: "SMART-CITY-99X",
  isDarkMode: true,
  isNotificationsEnabled: true,
  apiKeys: {
    gemini: "",
    maps: "",
    mqtt: "",
  }
};

let intersections: Intersection[] = [
  {
    id: "A",
    name: "Broadway & Main St (Downtown)",
    lat: 40.7128,
    lng: -74.0060,
    density: 55,
    vehicleCount: 28,
    co2Level: 412,
    sensorHealth: 98,
    activeDirection: "NS",
    signalState: "green",
    emergencyStatus: "none",
    emergencyStatusActive: false,
    greenTime: 35,
    redTime: 35,
    safetyIndex: 98.6,
    accidentRateReduction: 45.8,
    nearMissCount: 1,
    collisionRisk: "minimal",
    directions: {
      NS: { density: 65, vehicleCount: 18, sensorValue: 145, timer: 35, isSkipped: false },
      EW: { density: 45, vehicleCount: 10, sensorValue: 92, timer: 35, isSkipped: false }
    }
  },
  {
    id: "B",
    name: "Tech Boulevard & 5th Ave",
    lat: 40.7250,
    lng: -73.9980,
    density: 30,
    vehicleCount: 14,
    co2Level: 395,
    sensorHealth: 95,
    activeDirection: "EW",
    signalState: "green",
    emergencyStatus: "none",
    emergencyStatusActive: false,
    greenTime: 15,
    redTime: 15,
    safetyIndex: 99.1,
    accidentRateReduction: 48.3,
    nearMissCount: 0,
    collisionRisk: "minimal",
    directions: {
      NS: { density: 15, vehicleCount: 3, sensorValue: 24, timer: 15, isSkipped: false },
      EW: { density: 45, vehicleCount: 11, sensorValue: 88, timer: 15, isSkipped: false }
    }
  },
  {
    id: "C",
    name: "Avenue of Hope & Care Rd (Hospital)",
    lat: 40.7180,
    lng: -74.0150,
    density: 40,
    vehicleCount: 19,
    co2Level: 402,
    sensorHealth: 100,
    activeDirection: "NS",
    signalState: "green",
    emergencyStatus: "none",
    emergencyStatusActive: false,
    greenTime: 35,
    redTime: 35,
    safetyIndex: 99.4,
    accidentRateReduction: 52.1,
    nearMissCount: 0,
    collisionRisk: "minimal",
    directions: {
      NS: { density: 30, vehicleCount: 7, sensorValue: 62, timer: 35, isSkipped: false },
      EW: { density: 50, vehicleCount: 12, sensorValue: 104, timer: 35, isSkipped: false }
    }
  },
  {
    id: "D",
    name: "Harbor Logistics Way & Terminal B",
    lat: 40.7050,
    lng: -74.0180,
    density: 80,
    vehicleCount: 42,
    co2Level: 458,
    sensorHealth: 92,
    activeDirection: "NS",
    signalState: "green",
    emergencyStatus: "none",
    emergencyStatusActive: false,
    greenTime: 60,
    redTime: 35,
    safetyIndex: 95.8,
    accidentRateReduction: 38.5,
    nearMissCount: 2,
    collisionRisk: "low",
    directions: {
      NS: { density: 85, vehicleCount: 31, sensorValue: 242, timer: 60, isSkipped: false },
      EW: { density: 25, vehicleCount: 11, sensorValue: 58, timer: 35, isSkipped: false }
    }
  }
];

let iotDevices: IoTDevice[] = [
  { id: "DEV-01", name: "Intersection A Master Controller", type: "Raspberry Pi", status: "online", battery: null, signal: 92, latency: 12, lastUpdated: new Date().toISOString() },
  { id: "DEV-02", name: "Intersection A Loop Detector NS", type: "IR Sensor", status: "online", battery: 84, signal: 88, latency: 18, lastUpdated: new Date().toISOString() },
  { id: "DEV-03", name: "Intersection A Ultrasonic EW", type: "Ultrasonic Sensor", status: "online", battery: 78, signal: 82, latency: 24, lastUpdated: new Date().toISOString() },
  { id: "DEV-04", name: "Intersection B ESP-Node", type: "ESP32", status: "online", battery: 90, signal: 75, latency: 45, lastUpdated: new Date().toISOString() },
  { id: "DEV-05", name: "Intersection C Emergency Transceiver", type: "Arduino", status: "online", battery: 95, signal: 96, latency: 8, lastUpdated: new Date().toISOString() },
  { id: "DEV-06", name: "Intersection D HD Traffic Camera", type: "Camera", status: "online", battery: null, signal: 85, latency: 55, lastUpdated: new Date().toISOString() },
  { id: "DEV-07", name: "MQTT Broker Core Node", type: "MQTT Broker", status: "online", battery: null, signal: 100, latency: 2, lastUpdated: new Date().toISOString() },
  { id: "DEV-08", name: "Fleet GPS Uplink Route-9", type: "GPS Module", status: "online", battery: 65, signal: 72, latency: 112, lastUpdated: new Date().toISOString() }
];

let liveStats: LiveTrafficStats = {
  totalVehicles: 103,
  avgDensity: 51,
  congestionIndex: "moderate",
  avgWaitingTime: 34,
  activeAlertsCount: 0,
  onlineDevicesCount: 8,
  weatherTemp: 24,
  weatherCondition: "Clear",
  airQualityIndex: 68, // US-AQI (Moderate)
  co2Trend: [405, 410, 415, 414, 412, 416, 417]
};

// Accumulator for totals
let cumulativeVehiclesProcessed = 5422;

// --- ADAPTIVE SIGNAL TIMING ALGORITHM & TICK ENGINE ---

let emergencyDurationCounters: Record<string, number> = {};

function adaptiveSignalTiming(density: number): number {
  if (density < 10) return 0; // Skip or direct to minimum
  if (density < 30) return aiSettings.signalTimingRules.lowDensity;   // e.g. 15s
  if (density < 70) return aiSettings.signalTimingRules.mediumDensity; // e.g. 35s
  return aiSettings.signalTimingRules.highDensity;                     // e.g. 60s
}

// Tick Simulation Loop every 1 second
setInterval(() => {
  let activeAlerts = 0;
  let totalDensity = 0;
  let totalVehicles = 0;

  intersections.forEach(inter => {
    // 1. Handle Emergency Override count down
    if (inter.emergencyStatusActive) {
      activeAlerts++;
      const durationRemaining = emergencyDurationCounters[inter.id] || 0;
      if (durationRemaining <= 1) {
        // Emergency vehicle cleared
        inter.emergencyStatusActive = false;
        inter.emergencyStatus = "none";
        delete emergencyDurationCounters[inter.id];
        
        // Return to normal NS active
        inter.activeDirection = "NS";
        inter.signalState = "green";
        inter.directions.NS.timer = adaptiveSignalTiming(inter.directions.NS.density) || 15;
        inter.directions.EW.timer = adaptiveSignalTiming(inter.directions.EW.density) || 15;
      } else {
        emergencyDurationCounters[inter.id] = durationRemaining - 1;
        // Keep active direction pinned green for emergency route (NS is default emergency lane)
        inter.signalState = "green";
        inter.directions[inter.activeDirection].timer = durationRemaining - 1;
      }
    } else if (inter.isManualMode) {
      // Handle static manual state timers and signals
      if (inter.manualState === "NS_GREEN") {
        inter.activeDirection = "NS";
        inter.signalState = "green";
        inter.directions.NS.timer = 99;
        inter.directions.EW.timer = 99;
      } else if (inter.manualState === "EW_GREEN") {
        inter.activeDirection = "EW";
        inter.signalState = "green";
        inter.directions.NS.timer = 99;
        inter.directions.EW.timer = 99;
      } else if (inter.manualState === "ALL_RED") {
        inter.signalState = "red";
        inter.directions.NS.timer = 99;
        inter.directions.EW.timer = 99;
      }
    } else {
      // Normal traffic cycle
      const activeDir = inter.activeDirection;
      const inactiveDir = activeDir === "NS" ? "EW" : "NS";

      // Decrement timer
      if (inter.directions[activeDir].timer > 0) {
        inter.directions[activeDir].timer--;
        
        // Yellow light transition
        if (inter.directions[activeDir].timer <= 3 && inter.directions[activeDir].timer > 0) {
          inter.signalState = "yellow";
        }
      } else {
        // Switch intersection active direction!
        inter.signalState = "green";
        inter.activeDirection = inactiveDir;
        
        // Calculate new green duration dynamically using Adaptive Algorithm
        const nextDensity = inter.directions[inactiveDir].density;
        let newDuration = adaptiveSignalTiming(nextDensity);
        
        // Skip cycle detection
        if (newDuration === 0) {
          inter.directions[inactiveDir].isSkipped = true;
          // Instantly cycle back to the other direction
          inter.activeDirection = activeDir;
          const retryDensity = inter.directions[activeDir].density;
          newDuration = adaptiveSignalTiming(retryDensity) || 15;
          inter.directions[activeDir].timer = newDuration;
        } else {
          inter.directions[inactiveDir].isSkipped = false;
          inter.directions[inactiveDir].timer = newDuration;
        }
      }
    }

    // 2. Simulated fluctuations of traffic density
    // Traffic grows or shrinks slightly
    const fluctuation = Math.floor(Math.random() * 5) - 2; // -2 to +2
    inter.directions.NS.density = Math.max(5, Math.min(100, inter.directions.NS.density + fluctuation));
    
    const fluctuationEW = Math.floor(Math.random() * 5) - 2;
    inter.directions.EW.density = Math.max(5, Math.min(100, inter.directions.EW.density + fluctuationEW));

    // Vehicle calculations
    inter.directions.NS.vehicleCount = Math.max(1, Math.floor(inter.directions.NS.density * 0.4));
    inter.directions.EW.vehicleCount = Math.max(1, Math.floor(inter.directions.EW.density * 0.3));

    // Overall Intersection metrics
    inter.density = Math.floor((inter.directions.NS.density + inter.directions.EW.density) / 2);
    inter.vehicleCount = inter.directions.NS.vehicleCount + inter.directions.EW.vehicleCount;
    
    // CO2 emission trends with traffic density
    inter.co2Level = 380 + Math.floor(inter.density * 1.2);

    // Simulate real-time safety index and accident rate based on active mode
    if (inter.isManualMode) {
      if (inter.manualState === "ALL_RED") {
        inter.collisionRisk = "minimal";
        inter.safetyIndex = Number(Math.min(100, Math.max(95, (inter.safetyIndex || 98.6) + (Math.random() * 0.05 - 0.025))).toFixed(1));
        inter.accidentRateReduction = Number(Math.min(95, Math.max(70, (inter.accidentRateReduction || 45.8) + (Math.random() * 0.05 - 0.025))).toFixed(1));
      } else {
        // Frustrated drivers, unoptimized loops
        inter.collisionRisk = "moderate";
        inter.safetyIndex = Number(Math.max(68, Math.min(88, (inter.safetyIndex || 80) - (Math.random() * 0.1))).toFixed(1));
        inter.accidentRateReduction = Number(Math.max(12, Math.min(35, (inter.accidentRateReduction || 25) - (Math.random() * 0.15))).toFixed(1));
        if (Math.random() > 0.99 && (inter.nearMissCount || 0) < 12) {
          inter.nearMissCount = (inter.nearMissCount || 0) + 1;
        }
      }
    } else if (inter.emergencyStatusActive) {
      inter.collisionRisk = "low";
      inter.safetyIndex = Number(Math.max(90, Math.min(96, (inter.safetyIndex || 94) + (Math.random() * 0.04 - 0.02))).toFixed(1));
      inter.accidentRateReduction = Number(Math.max(30, Math.min(55, (inter.accidentRateReduction || 45) + (Math.random() * 0.04 - 0.02))).toFixed(1));
    } else {
      // AI Adaptive Timing maximizes safety. Accident risks are extremely stable ("changes less" and stays minimal)
      inter.collisionRisk = "minimal";
      
      const targetSafety = inter.id === "A" ? 98.6 : inter.id === "B" ? 99.1 : inter.id === "C" ? 99.4 : 95.8;
      const currentSafety = inter.safetyIndex || targetSafety;
      
      // Extremely micro-adjustments so it is rock stable (changes less than 0.02 per tick, 95% of time staying exactly steady)
      if (Math.random() > 0.92) {
        inter.safetyIndex = Number((currentSafety + (targetSafety - currentSafety) * 0.02 + (Math.random() * 0.02 - 0.01)).toFixed(1));
      } else {
        inter.safetyIndex = Number(currentSafety.toFixed(1));
      }

      const targetReduction = inter.id === "A" ? 45.8 : inter.id === "B" ? 48.3 : inter.id === "C" ? 52.1 : 38.5;
      const currentReduction = inter.accidentRateReduction || targetReduction;
      
      if (Math.random() > 0.92) {
        inter.accidentRateReduction = Number((currentReduction + (targetReduction - currentReduction) * 0.02 + (Math.random() * 0.02 - 0.01)).toFixed(1));
      } else {
        inter.accidentRateReduction = Number(currentReduction.toFixed(1));
      }

      // Under AI timings, near-misses are rare and flat
      if (Math.random() > 0.995 && (inter.nearMissCount || 0) > 0) {
        inter.nearMissCount = (inter.nearMissCount || 0) - 1;
      }
    }
    
    totalDensity += inter.density;
    totalVehicles += inter.vehicleCount;

    // Simulate some cumulative stats
    if (Math.random() > 0.4) {
      cumulativeVehiclesProcessed += Math.floor(Math.random() * 3) + 1;
    }
  });

  // Calculate live global stats
  const avgDensity = Math.floor(totalDensity / intersections.length);
  liveStats.totalVehicles = totalVehicles;
  liveStats.avgDensity = avgDensity;
  
  if (avgDensity < 30) {
    liveStats.congestionIndex = "low";
    liveStats.avgWaitingTime = 18;
  } else if (avgDensity < 55) {
    liveStats.congestionIndex = "moderate";
    liveStats.avgWaitingTime = 32;
  } else if (avgDensity < 80) {
    liveStats.congestionIndex = "high";
    liveStats.avgWaitingTime = 48;
  } else {
    liveStats.congestionIndex = "critical";
    liveStats.avgWaitingTime = 64;
  }

  liveStats.activeAlertsCount = activeAlerts;

  // Jiggle device metrics slightly for real-time telemetry feeling
  iotDevices.forEach(dev => {
    if (dev.status === "online") {
      dev.latency = Math.max(2, dev.latency + (Math.random() > 0.5 ? 1 : -1));
      if (dev.battery !== null) {
        dev.battery = Math.max(5, dev.battery - (Math.random() > 0.95 ? 1 : 0));
      }
      dev.lastUpdated = new Date().toISOString();
    }
  });

}, 1000);

// --- REST API ENDPOINTS ---

// Traffic Overview
app.get("/api/traffic", (req, res) => {
  res.json({
    ...liveStats,
    cumulativeProcessed: cumulativeVehiclesProcessed,
    intersections
  });
});

// Connected Intersections
app.get("/api/signals", (req, res) => {
  res.json(intersections);
});

// Update signal timing rules
app.post("/api/signals/rules", (req, res) => {
  const { lowDensity, mediumDensity, highDensity } = req.body;
  if (lowDensity) aiSettings.signalTimingRules.lowDensity = Number(lowDensity);
  if (mediumDensity) aiSettings.signalTimingRules.mediumDensity = Number(mediumDensity);
  if (highDensity) aiSettings.signalTimingRules.highDensity = Number(highDensity);
  res.json({ success: true, rules: aiSettings.signalTimingRules });
});

// Sensor Node list
app.get("/api/sensors", (req, res) => {
  const sensors = intersections.map(inter => ([
    {
      id: `SNS-${inter.id}-NS`,
      intersectionName: inter.name,
      direction: "North-South",
      type: "Inductive Loop",
      density: inter.directions.NS.density,
      vehicleCount: inter.directions.NS.vehicleCount,
      health: inter.sensorHealth,
      status: inter.sensorHealth > 50 ? "online" : "malfunction"
    },
    {
      id: `SNS-${inter.id}-EW`,
      intersectionName: inter.name,
      direction: "East-West",
      type: "Radar / Camera",
      density: inter.directions.EW.density,
      vehicleCount: inter.directions.EW.vehicleCount,
      health: Math.max(10, inter.sensorHealth - 4),
      status: inter.sensorHealth > 50 ? "online" : "malfunction"
    }
  ])).flat();
  res.json(sensors);
});

// IoT Device lists
app.get("/api/devices", (req, res) => {
  res.json(iotDevices);
});

// Toggle Device Connection Status (Simulate MQTT reconnects)
app.post("/api/devices/toggle", (req, res) => {
  const { deviceId } = req.body;
  const dev = iotDevices.find(d => d.id === deviceId);
  if (dev) {
    dev.status = dev.status === "online" ? "offline" : "online";
    dev.lastUpdated = new Date().toISOString();
    res.json({ success: true, device: dev });
  } else {
    res.status(404).json({ error: "Device not found" });
  }
});

// Trigger Emergency override corridor
app.post("/api/emergency", (req, res) => {
  const { intersectionId, vehicleType } = req.body;
  const inter = intersections.find(i => i.id === intersectionId);

  if (inter) {
    inter.emergencyStatus = vehicleType || "ambulance";
    inter.emergencyStatusActive = true;
    
    // Give green immediately to the direction that currently has higher vehicle density or just default NS corridor
    const targetDirection = inter.directions.NS.density >= inter.directions.EW.density ? "NS" : "EW";
    inter.activeDirection = targetDirection;
    inter.signalState = "green";
    
    // Lock signal green for 12 seconds to let emergency vehicle pass
    emergencyDurationCounters[inter.id] = 12;
    inter.directions[targetDirection].timer = 12;

    res.json({
      success: true,
      message: `Emergency vehicle override triggered for Intersection ${inter.id}`,
      intersection: inter
    });
  } else {
    res.status(404).json({ error: "Intersection not found" });
  }
});

// Manual signal override endpoint
app.post("/api/signals/override", (req, res) => {
  const { intersectionId, overrideType } = req.body; // 'NS_GREEN', 'EW_GREEN', 'ALL_RED', 'AUTO'
  const inter = intersections.find(i => i.id === intersectionId);

  if (inter) {
    if (overrideType === "NS_GREEN") {
      inter.emergencyStatusActive = false;
      inter.emergencyStatus = "none";
      inter.isManualMode = true;
      inter.manualState = "NS_GREEN";
      inter.activeDirection = "NS";
      inter.signalState = "green";
      inter.directions.NS.timer = 99;
      inter.directions.EW.timer = 99;
    } else if (overrideType === "EW_GREEN") {
      inter.emergencyStatusActive = false;
      inter.emergencyStatus = "none";
      inter.isManualMode = true;
      inter.manualState = "EW_GREEN";
      inter.activeDirection = "EW";
      inter.signalState = "green";
      inter.directions.NS.timer = 99;
      inter.directions.EW.timer = 99;
    } else if (overrideType === "ALL_RED") {
      inter.emergencyStatusActive = false;
      inter.emergencyStatus = "none";
      inter.isManualMode = true;
      inter.manualState = "ALL_RED";
      inter.signalState = "red";
      inter.directions.NS.timer = 99;
      inter.directions.EW.timer = 99;
    } else {
      // Return to auto mode
      inter.emergencyStatusActive = false;
      inter.emergencyStatus = "none";
      inter.isManualMode = false;
      inter.manualState = undefined;
      inter.activeDirection = "NS";
      inter.signalState = "green";
      inter.directions.NS.timer = 35;
      inter.directions.EW.timer = 35;
    }
    res.json({
      success: true,
      message: `Manual override '${overrideType}' applied for Intersection ${inter.id}`,
      intersection: inter
    });
  } else {
    res.status(404).json({ error: "Intersection not found" });
  }
});

// AI Settings Endpoint
app.get("/api/settings", (req, res) => {
  res.json(aiSettings);
});

app.post("/api/settings", (req, res) => {
  aiSettings = { ...aiSettings, ...req.body };
  res.json({ success: true, settings: aiSettings });
});

// Historical Analytics Data
app.get("/api/analytics", (req, res) => {
  const hourlyTraffic = [
    { hour: "00:00", vehicles: 450, delay: 14, co2: 382 },
    { hour: "03:00", vehicles: 210, delay: 8, co2: 375 },
    { hour: "06:00", vehicles: 980, delay: 28, co2: 410 },
    { hour: "09:00", vehicles: 2450, delay: 58, co2: 485 },
    { hour: "12:00", vehicles: 1850, delay: 42, co2: 440 },
    { hour: "15:00", vehicles: 2100, delay: 48, co2: 462 },
    { hour: "18:00", vehicles: 2800, delay: 65, co2: 512 },
    { hour: "21:00", vehicles: 1100, delay: 30, co2: 425 }
  ];

  const vehicleCategories = [
    { name: "Sedan / SUVs", value: 58, color: "#3B82F6" },
    { name: "Buses", value: 12, color: "#22C55E" },
    { name: "Trucks / Logistics", value: 18, color: "#F59E0B" },
    { name: "Bikes & Scooters", value: 12, color: "#EF4444" }
  ];

  const roadUtilization = [
    { name: "Broadway Core", standard: 85, adaptive: 45, optimization: 47 },
    { name: "Tech Boulevard", standard: 60, adaptive: 35, optimization: 41 },
    { name: "Hospital Avenue", standard: 55, adaptive: 28, optimization: 49 },
    { name: "Harbor logistics", standard: 90, adaptive: 55, optimization: 38 }
  ];

  res.json({
    hourlyTraffic,
    vehicleCategories,
    roadUtilization
  });
});

// PDF / Excel Mock Reports Generation
app.get("/api/reports", (req, res) => {
  const reports: DailyReport[] = [
    { date: "2026-07-03", totalVehicles: 8421, peakHour: "18:00 - 19:00", peakCount: 2950, signalEfficiency: 94.2, co2Reduction: 22.4, delayReduced: 38.2 },
    { date: "2026-07-02", totalVehicles: 7912, peakHour: "08:00 - 09:00", peakCount: 2410, signalEfficiency: 92.8, co2Reduction: 21.0, delayReduced: 36.5 },
    { date: "2026-07-01", totalVehicles: 8122, peakHour: "18:00 - 19:00", peakCount: 2780, signalEfficiency: 93.5, co2Reduction: 21.8, delayReduced: 37.0 },
    { date: "2026-06-30", totalVehicles: 7654, peakHour: "08:00 - 09:00", peakCount: 2320, signalEfficiency: 91.1, co2Reduction: 19.5, delayReduced: 34.2 },
    { date: "2026-06-29", totalVehicles: 8245, peakHour: "18:00 - 19:00", peakCount: 2850, signalEfficiency: 93.9, co2Reduction: 22.1, delayReduced: 37.8 }
  ];
  res.json(reports);
});

// --- GEMINI AI INTEGRATION ROUTE ---

app.get("/api/gemini/insights", async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    
    // Robust check - if API Key is unavailable, output dynamic high-quality deterministic advice
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      const defaultInsights = [
        "**Congestion Wave Identified**: Elevated logistics traffic detected on *Harbor Logistics Way*. Suggesting extending North-South green-cycle by 12% during off-peak hours.",
        "**Eco Optimization Active**: Intelligent signal cascading on *Broadway Core* has reduced stationary idling by 24%, resulting in an estimated 1.8 metric ton reduction in CO₂ emissions over the last 24 hours.",
        "**Smart Route Dispatch**: Active signal prioritization on *Care Road* is successfully pre-clearing ambulance lanes, reducing emergency response latency from 6.8 to 4.2 minutes.",
        "**Pollution Alert**: Dynamic Air Quality Index is currently 68 (Moderate). Recommend enabling weather-correlated traffic pacing at Intersection D to reduce diesel smog accumulation."
      ].join("\n\n");
      
      return res.json({
        insight: defaultInsights,
        timestamp: new Date().toISOString(),
        isSimulated: true
      });
    }

    // Initialize modern @google/genai SDK
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    // Package current intersection states for Gemini to review
    const dataContext = intersections.map(i => ({
      id: i.id,
      name: i.name,
      density: i.density,
      vehicleCount: i.vehicleCount,
      activeDirection: i.activeDirection,
      co2Level: i.co2Level
    }));

    const prompt = `You are the Smart City AI Traffic Controller. Analyze the current real-time intersections density, carbon metrics, and signal statuses. 

Current Intersection Telemetry:
${JSON.stringify(dataContext, null, 2)}

Provide exactly 4 highly-actionable, expert-level bullets or paragraphs outlining:
1. Critical congestion warnings or optimization suggestions for specific intersections.
2. Environmental/pollution mitigation actions (based on CO2 levels).
3. Emergency coordination updates.
4. Smart-city infrastructure recommendations.

Make the output feel authoritative, scientific, and futuristic. Use clean Markdown styling. Do not output generic lists.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.8,
        systemInstruction: "You are an advanced AI Smart City Coordinator optimizing urban traffic and reducing environmental impact."
      }
    });

    res.json({
      insight: response.text,
      timestamp: new Date().toISOString(),
      isSimulated: false
    });
  } catch (error: any) {
    console.error("Gemini Insights Error:", error);
    res.json({
      insight: "Error querying Gemini API. Check your API credentials. Fallback telemetry suggests traffic signals are running at 94% timing efficiency.",
      timestamp: new Date().toISOString(),
      isSimulated: true
    });
  }
});

// Serve Vite SPA or Production static assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
