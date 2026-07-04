import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Activity, ShieldAlert, Cpu, Radio, Video, AlertTriangle, 
  Clock, CloudSun, Eye, Zap, Volume2, ShieldCheck, MapPin, Gauge
} from "lucide-react";

// Sub-components
import LandingPage from "./components/LandingPage.js";
import Sidebar, { SidebarTab } from "./components/Sidebar.js";
import SmartMap from "./components/SmartMap.js";
import TrafficLightSim from "./components/TrafficLightSim.js";
import DevicePanel from "./components/DevicePanel.js";
import ReportsPanel from "./components/ReportsPanel.js";
import SettingsPanel from "./components/SettingsPanel.js";
import AnalyticsPanel from "./components/AnalyticsPanel.js";
import GeminiInsights from "./components/GeminiInsights.js";

import { Intersection, IoTDevice, LiveTrafficStats, AISettings, DailyReport } from "./types.js";

export default function App() {
  const [started, setStarted] = useState(false);
  const [activeTab, setActiveTab] = useState<SidebarTab>("dashboard");
  
  // Real-time server states
  const [intersections, setIntersections] = useState<Intersection[]>([]);
  const [liveStats, setLiveStats] = useState<LiveTrafficStats | null>(null);
  const [cumulativeVehicles, setCumulativeVehicles] = useState(5422);
  const [iotDevices, setIotDevices] = useState<IoTDevice[]>([]);
  const [reports, setReports] = useState<DailyReport[]>([]);
  const [aiSettings, setAiSettings] = useState<AISettings | null>(null);
  const [analyticsData, setAnalyticsData] = useState<any>(null);

  // Poll state from Express backend
  const fetchData = async () => {
    try {
      // Live traffic and stats
      const statsRes = await fetch("/api/traffic");
      if (statsRes.ok) {
        const stats = await statsRes.json();
        setIntersections(stats.intersections || []);
        setCumulativeVehicles(stats.cumulativeProcessed || 5422);
        setLiveStats({
          totalVehicles: stats.totalVehicles,
          avgDensity: stats.avgDensity,
          congestionIndex: stats.congestionIndex,
          avgWaitingTime: stats.avgWaitingTime,
          activeAlertsCount: stats.activeAlertsCount,
          onlineDevicesCount: stats.onlineDevicesCount,
          weatherTemp: stats.weatherTemp,
          weatherCondition: stats.weatherCondition,
          airQualityIndex: stats.airQualityIndex,
          co2Trend: stats.co2Trend
        });
      }

      // IoT devices
      const devicesRes = await fetch("/api/devices");
      if (devicesRes.ok) {
        const devices = await devicesRes.json();
        setIotDevices(devices);
      }
    } catch (error) {
      console.error("Error polling smart city state:", error);
    }
  };

  // Initial loads
  useEffect(() => {
    // Poll every 1.5s
    const pollInterval = setInterval(() => {
      fetchData();
    }, 1500);

    // Fetch settings and analytics once
    const fetchInitials = async () => {
      try {
        const settingsRes = await fetch("/api/settings");
        if (settingsRes.ok) {
          const settings = await settingsRes.json();
          setAiSettings(settings);
        }

        const analyticsRes = await fetch("/api/analytics");
        if (analyticsRes.ok) {
          const analytics = await analyticsRes.json();
          setAnalyticsData(analytics);
        }

        const reportsRes = await fetch("/api/reports");
        if (reportsRes.ok) {
          const reps = await reportsRes.json();
          setReports(reps);
        }
      } catch (e) {
        console.error("Initial fetches error:", e);
      }
    };

    fetchInitials();
    fetchData(); // first instant fetch

    return () => clearInterval(pollInterval);
  }, []);

  // Handle emergency vehicle corridor override triggers
  const handleTriggerEmergency = async (intersectionId: string, vehicleType: 'ambulance' | 'fire_truck' | 'police') => {
    try {
      const res = await fetch("/api/emergency", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intersectionId, vehicleType })
      });
      if (res.ok) {
        // Instant refresh
        fetchData();
      }
    } catch (e) {
      console.error("Error triggering emergency priority:", e);
    }
  };

  // Handle manual signal override triggers
  const handleTriggerManualOverride = async (intersectionId: string, overrideType: 'NS_GREEN' | 'EW_GREEN' | 'ALL_RED' | 'AUTO') => {
    try {
      const res = await fetch("/api/signals/override", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intersectionId, overrideType })
      });
      if (res.ok) {
        fetchData();
      }
    } catch (e) {
      console.error("Error triggering manual override:", e);
    }
  };

  // Toggle devices (simulating field MQTT pings)
  const handleToggleDevice = async (deviceId: string) => {
    try {
      const res = await fetch("/api/devices/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId })
      });
      if (res.ok) {
        fetchData();
      }
    } catch (e) {
      console.error("Error toggling device:", e);
    }
  };

  // Save AI Settings to Express server
  const handleSaveSettings = async (newSettings: AISettings): Promise<boolean> => {
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newSettings)
      });
      if (res.ok) {
        setAiSettings(newSettings);
        return true;
      }
    } catch (e) {
      console.error("Error saving rules:", e);
    }
    return false;
  };

  if (!started) {
    return <LandingPage onStartMonitoring={() => setStarted(true)} />;
  }

  // Active emergency flags
  const isEmergencyActive = intersections.some(i => i.emergencyStatusActive);
  const activeEmergencyInter = intersections.find(i => i.emergencyStatusActive);

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-950 text-slate-100 font-sans antialiased overflow-x-hidden">
      
      {/* Dynamic Floating HUD Overlay for Emergency Alerts */}
      <AnimatePresence>
        {isEmergencyActive && activeEmergencyInter && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-4 right-4 md:left-[280px] md:right-6 z-50 bg-red-600 text-white p-4 rounded-2xl shadow-xl shadow-red-600/20 border border-red-500 flex flex-col md:flex-row justify-between items-center gap-3"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-white" />
              </span>
              <div className="text-left">
                <span className="text-[10px] font-mono tracking-widest font-black uppercase">EMERGENCY CORRIDOR OVERRIDE ACTIVATED</span>
                <p className="text-sm font-display font-bold leading-tight mt-0.5">
                  Priority corridor locked at <span className="underline">{activeEmergencyInter.name}</span> for dispatch route.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs bg-slate-950/20 px-3 py-1.5 rounded-lg border border-white/20">
              <Clock className="h-4 w-4 animate-spin" />
              <span>TIMER LOCK: {activeEmergencyInter.directions[activeEmergencyInter.activeDirection].timer}s</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        emergencyActive={isEmergencyActive}
        onlineDevicesCount={iotDevices.filter(d => d.status === "online").length}
      />

      {/* Primary Dashboard Content Panel */}
      <main className="flex-1 p-4 sm:p-6 md:p-8 flex flex-col gap-6 md:max-w-[calc(100vw-16rem)]">
        
        {/* Header telemetry ribbon */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-900 pb-5">
          <div className="text-left">
            <h1 className="font-display font-extrabold text-2xl tracking-tight uppercase flex items-center gap-2">
              Smart City AI <span className="text-emerald-400 font-mono text-xs px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 tracking-wider">COMMAND CENTER</span>
            </h1>
            <p className="text-xs font-mono text-slate-500 mt-1">OPERATOR DESK • SECURE BROADWAY CORE CLUSTER</p>
          </div>

          {/* Localized environmental weather metrics */}
          <div className="flex items-center gap-4 font-mono text-xs text-slate-400">
            <div className="flex items-center gap-1.5 glass-panel-light border border-slate-900 rounded-xl p-2 px-3">
              <CloudSun className="h-4 w-4 text-amber-400" />
              <span>{liveStats?.weatherTemp || 24}°C • {liveStats?.weatherCondition || "Clear"}</span>
            </div>
            <div className="flex items-center gap-1.5 glass-panel-light border border-slate-900 rounded-xl p-2 px-3">
              <span className={`w-2 h-2 rounded-full ${liveStats && liveStats.airQualityIndex < 50 ? "bg-emerald-400" : "bg-amber-400"}`} />
              <span>AQI: {liveStats?.airQualityIndex || 68} (US-AQI)</span>
            </div>
          </div>
        </header>

        {/* Tab switcher renderer */}
        <div className="flex-1">
          <AnimatePresence mode="wait">
            {activeTab === "dashboard" && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* 4 Widgets Grid Row */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { title: "Live Flowing Vehicles", value: liveStats?.totalVehicles ?? 0, desc: "Active on Grid", icon: Activity, color: "text-blue-400" },
                    { title: "Average Waiting Index", value: `${liveStats?.avgWaitingTime ?? 0}s`, desc: "Delay Per Light", icon: Clock, color: "text-amber-400" },
                    { title: "Connected IoT Devices", value: iotDevices.filter(d => d.status === "online").length, desc: "All Nodes Active", icon: Radio, color: "text-emerald-400" },
                    { title: "Cumulative Processed", value: cumulativeVehicles.toLocaleString(), desc: "Processed Vehicles", icon: Gauge, color: "text-purple-400" }
                  ].map((wid, i) => (
                    <div key={i} className="rounded-2xl glass-panel border border-slate-900 p-5 text-left flex justify-between items-start">
                      <div>
                        <span className="font-mono text-[9px] text-slate-500 uppercase tracking-widest">{wid.title}</span>
                        <h4 className="font-display font-black text-2xl sm:text-3xl text-slate-100 mt-2 leading-none">{wid.value}</h4>
                        <p className="font-mono text-[9px] text-slate-400 mt-2">{wid.desc}</p>
                      </div>
                      <div className="w-8 h-8 rounded-lg bg-slate-950/60 border border-slate-900 flex items-center justify-center">
                        <wid.icon className={`h-4.5 w-4.5 ${wid.color}`} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Left columns (Map) + Right columns (Gemini AI Insights) */}
                <SmartMap intersections={intersections} onTriggerEmergency={handleTriggerEmergency} />

                {/* Selected Node Preview Area (Downtown A default) */}
                {intersections.length > 0 && (
                  <div className="rounded-2xl glass-panel border border-slate-900 p-5">
                    <TrafficLightSim 
                      intersection={intersections[0]} 
                      onTriggerEmergency={handleTriggerEmergency} 
                      onTriggerManualOverride={handleTriggerManualOverride}
                    />
                  </div>
                )}

                {/* Gemini holographic insights panel inside dashboard view */}
                <GeminiInsights />
              </motion.div>
            )}

            {activeTab === "map" && (
              <motion.div
                key="map"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                <div className="text-left">
                  <span className="text-[10px] font-mono text-emerald-400 tracking-wider">RADER DETECTOR GRAPH</span>
                  <h2 className="font-display font-extrabold text-xl text-slate-100">Live Grid Command Map</h2>
                  <p className="text-xs font-mono text-slate-500 mt-1">Direct map node interface. Manage individual intersection overrides.</p>
                </div>
                <SmartMap intersections={intersections} onTriggerEmergency={handleTriggerEmergency} />
              </motion.div>
            )}

            {activeTab === "signals" && (
              <motion.div
                key="signals"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6 text-left"
              >
                <div>
                  <span className="text-[10px] font-mono text-emerald-400 tracking-wider">CASCADE ARRAYS</span>
                  <h2 className="font-display font-bold text-lg text-slate-100">Intersection Signal Controllers</h2>
                  <p className="text-xs font-mono text-slate-500 mt-1">Status cards auditing green light timers and current active traffic lanes.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {intersections.map(inter => (
                    <div key={inter.id} className="rounded-2xl glass-panel border border-slate-900 p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start mb-4 border-b border-slate-900 pb-3">
                          <div>
                            <span className="font-mono text-[10px] text-slate-500">Node {inter.id}</span>
                            <h3 className="font-display font-bold text-sm text-slate-200 mt-0.5">{inter.name}</h3>
                          </div>
                          <span className={`px-2 py-0.5 font-mono text-[9px] rounded-full font-bold uppercase ${
                            inter.signalState === "green" ? "bg-emerald-500/10 text-emerald-400" : inter.signalState === "yellow" ? "bg-amber-500/10 text-amber-400" : "bg-red-500/10 text-red-400"
                          }`}>{inter.signalState} mode</span>
                        </div>

                        {/* Directions details */}
                        <div className="grid grid-cols-2 gap-3 mb-4">
                          <div className={`p-3 rounded-xl border ${inter.activeDirection === "NS" ? "bg-emerald-500/5 border-emerald-500/15" : "bg-slate-900/20 border-slate-800"}`}>
                            <p className="font-mono text-[10px] text-slate-400">North-South (Timer)</p>
                            <h4 className="font-display font-black text-xl text-slate-100 mt-1">{inter.directions.NS.timer}s</h4>
                            <p className="font-mono text-[9px] text-slate-500 mt-1.5">Density: {inter.directions.NS.density}%</p>
                          </div>
                          
                          <div className={`p-3 rounded-xl border ${inter.activeDirection === "EW" ? "bg-emerald-500/5 border-emerald-500/15" : "bg-slate-900/20 border-slate-800"}`}>
                            <p className="font-mono text-[10px] text-slate-400">East-West (Timer)</p>
                            <h4 className="font-display font-black text-xl text-slate-100 mt-1">{inter.directions.EW.timer}s</h4>
                            <p className="font-mono text-[9px] text-slate-500 mt-1.5">Density: {inter.directions.EW.density}%</p>
                          </div>
                        </div>
                      </div>

                      {/* Trigger bypass buttons */}
                      <button
                        onClick={() => handleTriggerEmergency(inter.id, "ambulance")}
                        className="w-full py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-red-500/20 rounded-xl font-mono text-[10px] text-slate-300 font-bold tracking-wider transition uppercase flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShieldAlert className="h-4 w-4 text-red-500" />
                        Trigger Priority Override
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === "devices" && (
              <motion.div
                key="devices"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <DevicePanel devices={iotDevices} onToggleDevice={handleToggleDevice} />
              </motion.div>
            )}

            {activeTab === "cameras" && (
              <motion.div
                key="cameras"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6 text-left"
              >
                <div>
                  <span className="text-[10px] font-mono text-emerald-400 tracking-wider">THERMAL RADAR LOOP</span>
                  <h2 className="font-display font-bold text-lg text-slate-100">Simulated CCTV Feeds</h2>
                  <p className="text-xs font-mono text-slate-500 mt-1">Real-time camera optical streams capturing license plates and measuring optical densities.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {intersections.map(inter => (
                    <div key={inter.id} className="rounded-2xl glass-panel border border-slate-900 p-4 flex flex-col justify-between overflow-hidden relative">
                      
                      {/* Visual screen */}
                      <div className="relative h-48 bg-slate-950 border border-slate-900 rounded-xl overflow-hidden flex items-center justify-center mb-4">
                        
                        {/* CCTV styling gridlines */}
                        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(16,185,129,0.06)_1px,transparent_1px)] bg-[size:100%_4px] pointer-events-none z-10" />
                        
                        {/* Overlay text */}
                        <div className="absolute top-3 left-3 font-mono text-[9px] text-emerald-400 space-y-0.5 z-10 bg-slate-950/80 px-2 py-1 rounded border border-emerald-500/10">
                          <p>CAM-{inter.id} • OPTICAL HD</p>
                          <p>DENSITY: {inter.density}%</p>
                        </div>
                        
                        <div className="absolute top-3 right-3 font-mono text-[9px] text-slate-500 z-10 bg-slate-950/80 px-2 py-1 rounded">
                          {new Date().toISOString().slice(0, 10)} {new Date().toLocaleTimeString()}
                        </div>

                        {/* Visual cars loop (drawn like a CCTV grid) */}
                        <div className="relative z-0 flex flex-col items-center justify-center gap-1 font-mono text-[10px] text-slate-600">
                          <Video className="h-8 w-8 text-emerald-400 animate-pulse mb-2" />
                          <p className="uppercase text-slate-300 font-bold">LANE TRACKING ACTIVE</p>
                          <p className="text-[9px]">{inter.vehicleCount} VEHICLES DETECTED • OPTICAL LOCK</p>
                        </div>

                        {/* Flashing camera status */}
                        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 font-mono text-[9px] text-emerald-400 z-10">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span>● REC</span>
                        </div>
                      </div>

                      <div>
                        <h3 className="font-display font-bold text-xs text-slate-200">{inter.name}</h3>
                        <p className="font-mono text-[9px] text-slate-500 mt-1">Hardware Interface: Raspberry Pi Gate-A • Latency: 12ms</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === "emergency" && (
              <motion.div
                key="emergency"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6 text-left"
              >
                <div>
                  <span className="text-[10px] font-mono text-emerald-400 tracking-wider">COMMAND PRIORITY GATEWAY</span>
                  <h2 className="font-display font-bold text-lg text-slate-100">Emergency Priority Overrides</h2>
                  <p className="text-xs font-mono text-slate-500 mt-1">Lock horizontal or vertical corridors green to route emergency vehicles instantly.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {intersections.map(inter => (
                    <div key={inter.id} className="rounded-2xl glass-panel border border-slate-900 p-5 flex flex-col justify-between">
                      <div>
                        <h3 className="font-display font-bold text-sm text-slate-200">{inter.name}</h3>
                        <p className="font-mono text-[9px] text-slate-500 mt-1">Manage emergency corridor routing overrides.</p>
                        
                        <div className="bg-slate-950/80 border border-slate-900/60 p-4 rounded-xl mt-4 space-y-1.5 font-mono text-xs">
                          <p className="text-slate-400">Active Direction: <span className="text-slate-200 font-bold">{inter.activeDirection}</span></p>
                          <p className="text-slate-400">Current Queue Wait: <span className="text-slate-200 font-bold">{inter.vehicleCount} vehicles</span></p>
                          <p className="text-slate-400">Status: <span className={inter.emergencyStatusActive ? "text-red-400 font-bold" : "text-slate-500"}>
                            {inter.emergencyStatusActive ? "OVERRIDDEN" : "IDLE / AUTO"}
                          </span></p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 mt-5">
                        <button
                          onClick={() => handleTriggerEmergency(inter.id, "ambulance")}
                          className="p-2 py-2.5 bg-red-950/35 border border-red-500/20 hover:bg-red-900/30 hover:border-red-500/50 rounded-xl text-[9px] font-mono text-red-400 font-bold transition flex flex-col items-center gap-1 cursor-pointer"
                        >
                          <Volume2 className="h-4 w-4" />
                          Ambulance
                        </button>
                        <button
                          onClick={() => handleTriggerEmergency(inter.id, "fire_truck")}
                          className="p-2 py-2.5 bg-orange-950/35 border border-orange-500/20 hover:bg-orange-900/30 hover:border-orange-500/50 rounded-xl text-[9px] font-mono text-orange-400 font-bold transition flex flex-col items-center gap-1 cursor-pointer"
                        >
                          <AlertTriangle className="h-4 w-4" />
                          Fire Truck
                        </button>
                        <button
                          onClick={() => handleTriggerEmergency(inter.id, "police")}
                          className="p-2 py-2.5 bg-blue-950/35 border border-blue-500/20 hover:bg-blue-900/30 hover:border-blue-500/50 rounded-xl text-[9px] font-mono text-blue-400 font-bold transition flex flex-col items-center gap-1 cursor-pointer"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Police
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === "analytics" && analyticsData && (
              <motion.div
                key="analytics"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <AnalyticsPanel analyticsData={analyticsData} />
              </motion.div>
            )}

            {activeTab === "reports" && (
              <motion.div
                key="reports"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <ReportsPanel reports={reports} />
              </motion.div>
            )}

            {activeTab === "settings" && aiSettings && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <SettingsPanel settings={aiSettings} onSaveSettings={handleSaveSettings} />
              </motion.div>
            )}

            {activeTab === "profile" && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6 text-left"
              >
                <div>
                  <span className="text-[10px] font-mono text-emerald-400 tracking-wider">MUNICIPAL DESK</span>
                  <h2 className="font-display font-extrabold text-xl text-slate-100">Operator Profile</h2>
                  <p className="text-xs font-mono text-slate-500 mt-1">Audit security credentials and active sessions for the current urban corridor authority.</p>
                </div>

                <div className="rounded-2xl glass-panel border border-slate-900 p-6 max-w-xl space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                      <Cpu className="h-8 w-8 text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="font-display font-extrabold text-base text-slate-100">Director Parmeshwar</h3>
                      <p className="font-mono text-xs text-slate-400 mt-0.5">Municipal Traffic Control Authority</p>
                      <p className="font-mono text-[9px] text-emerald-400 tracking-widest uppercase mt-1">ACTIVE DUTY CLEARANCE</p>
                    </div>
                  </div>

                  <div className="space-y-3 font-mono text-xs text-slate-400 border-t border-slate-900 pt-5">
                    <div className="flex justify-between py-1.5 border-b border-slate-900">
                      <span>Assigned Sector:</span>
                      <span className="text-slate-200 font-semibold">Downtown Sector A - Broadway Core</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-900">
                      <span>Auth Clearance Level:</span>
                      <span className="text-slate-200 font-semibold">LVL 5 Executive Chief Coordinator</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-900">
                      <span>Active MQTT Pairing Key:</span>
                      <span className="text-slate-200">SMART-CITY-99X</span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span>Session Expiry:</span>
                      <span className="text-slate-200">2026-07-05 (12 hours remaining)</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </main>

    </div>
  );
}
