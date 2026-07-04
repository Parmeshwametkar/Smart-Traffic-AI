import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Intersection } from "../types";
import { MapPin, Activity, AlertCircle, Compass, Wind, Users, ShieldAlert, Zap, Radio } from "lucide-react";

interface SmartMapProps {
  intersections: Intersection[];
  onTriggerEmergency: (intersectionId: string, vehicleType: 'ambulance' | 'fire_truck' | 'police') => void;
}

export default function SmartMap({ intersections, onTriggerEmergency }: SmartMapProps) {
  const [selectedInter, setSelectedInter] = useState<Intersection | null>(null);

  // Position multipliers to place intersections beautifully on our 2D radar plane
  const mapPositions: Record<string, { x: number; y: number; gridPos: string }> = {
    A: { x: 45, y: 35, gridPos: "Center Hub" },
    B: { x: 75, y: 25, gridPos: "Sector 3 (North-East)" },
    C: { x: 22, y: 55, gridPos: "Sector 1 (Medical Zone)" },
    D: { x: 65, y: 75, gridPos: "Sector 4 (Industrial South)" }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 2D Tactical Vector Map Panel */}
      <div className="lg:col-span-2 relative h-[500px] rounded-2xl glass-panel border border-slate-900 overflow-hidden flex flex-col justify-between p-4">
        {/* Radar Map Background & gridlines */}
        <div className="absolute inset-0 z-0 opacity-25 bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.15),transparent_60%)] pointer-events-none">
          {/* Concentric radar circles */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border border-slate-700/40 rounded-full animate-pulse-slow" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 border border-slate-800/40 rounded-full" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-slate-900/60 rounded-full" />
          
          {/* Coordinate grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:30px_30px]" />
        </div>

        {/* HUD Overlay Top */}
        <div className="relative z-10 flex justify-between items-start pointer-events-none">
          <div className="glass-panel-light px-3 py-1.5 rounded-lg border border-slate-800 flex items-center gap-2">
            <Compass className="h-4 w-4 text-blue-400 animate-spin" style={{ animationDuration: "12s" }} />
            <span className="font-mono text-[10px] text-slate-300 tracking-wider">HUD COORDINATES: 40.7128° N, 74.0060° W</span>
          </div>
          <div className="glass-panel-light px-3 py-1.5 rounded-lg border border-slate-800 font-mono text-[10px] text-emerald-400">
            SYSTEM STATUS: REALTIME RECEPTOR ACTIVE
          </div>
        </div>

        {/* Interactive Highway Tracks Layout */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" xmlns="http://www.w3.org/2000/svg">
          {/* Main roads connecting points */}
          {/* Broadway NS (Main artery) */}
          <line x1="22%" y1="0%" x2="22%" y2="100%" stroke="rgba(71, 85, 105, 0.25)" strokeWidth="12" />
          <line x1="22%" y1="0%" x2="22%" y2="100%" stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="5,5" />

          {/* East-West Broadway intersect A & B */}
          <line x1="0%" y1="35%" x2="100%" y2="35%" stroke="rgba(71, 85, 105, 0.25)" strokeWidth="12" />
          <line x1="0%" y1="35%" x2="100%" y2="35%" stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="5,5" />

          {/* NS Highway (Intersection B and D) */}
          <line x1="65%" y1="0%" x2="65%" y2="100%" stroke="rgba(71, 85, 105, 0.25)" strokeWidth="12" />
          <line x1="65%" y1="0%" x2="65%" y2="100%" stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="5,5" />

          <line x1="0%" y1="75%" x2="100%" y2="75%" stroke="rgba(71, 85, 105, 0.25)" strokeWidth="12" />
          <line x1="0%" y1="75%" x2="100%" y2="75%" stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="5,5" />
        </svg>

        {/* Intersection Markers */}
        <div className="absolute inset-0 z-10 pointer-events-auto">
          {intersections.map((inter) => {
            const pos = mapPositions[inter.id] || { x: 50, y: 50 };
            const isActiveEW = inter.activeDirection === "EW";
            const signalColor = inter.signalState === "green" 
              ? "bg-emerald-500" 
              : inter.signalState === "yellow" 
              ? "bg-amber-500" 
              : "bg-red-500";
            
            const isEmergency = inter.emergencyStatusActive;

            return (
              <div
                key={inter.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                onClick={() => setSelectedInter(inter)}
              >
                {/* Outer Ring Pulser */}
                <span className={`absolute -inset-4 rounded-full opacity-35 animate-ping ${isEmergency ? "bg-red-600" : "bg-blue-500"}`} />
                
                {/* Node Anchor point */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 shadow-lg transition-transform duration-300 group-hover:scale-125 ${
                  selectedInter?.id === inter.id 
                    ? "bg-slate-900 border-emerald-400 glow-green" 
                    : "bg-slate-950 border-slate-700"
                }`}>
                  <span className="font-display text-xs font-black text-slate-100">{inter.id}</span>
                </div>

                {/* Micro timing tag directly on map */}
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-950/95 border border-slate-800 px-2 py-0.5 rounded shadow text-[9px] font-mono flex items-center gap-1 whitespace-nowrap">
                  <span className={`w-1.5 h-1.5 rounded-full ${signalColor} ${inter.signalState === "green" ? "animate-pulse" : ""}`} />
                  <span className="text-slate-300 font-bold">{inter.directions[inter.activeDirection].timer}s</span>
                  <span className="text-slate-500">({inter.density}%)</span>
                </div>

                {/* Emergency Tag */}
                {isEmergency && (
                  <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-red-600 text-white font-display font-extrabold text-[8px] tracking-wider px-1.5 py-0.5 rounded animate-bounce shadow">
                    EMERGENCY
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* HUD Map Controls */}
        <div className="relative z-10 flex justify-between items-end">
          <div className="text-slate-500 font-mono text-[9px]">
            GRID SECTORS: 4/4 SYNCHRONIZED
          </div>
          <div className="flex gap-2">
            <button className="p-1 px-2.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400 hover:text-emerald-400 hover:border-emerald-500/30 transition">
              FILTER: ALL SENSORS
            </button>
            <button className="p-1 px-2.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400 hover:text-blue-400 hover:border-blue-500/30 transition">
              OPTIMIZE GRID
            </button>
          </div>
        </div>
      </div>

      {/* Selected Intersection Sidebar Detailed Card */}
      <div className="relative rounded-2xl glass-panel border border-slate-900 p-5 flex flex-col justify-between overflow-hidden">
        <AnimatePresence mode="wait">
          {selectedInter ? (
            <motion.div
              key={selectedInter.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="flex-1 flex flex-col justify-between"
            >
              <div>
                {/* Node Heading */}
                <div className="flex justify-between items-start border-b border-slate-900 pb-4 mb-4">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 tracking-wider">INTERSECTION NODE {selectedInter.id}</span>
                    <h3 className="font-display font-bold text-base text-slate-100 leading-tight mt-1">{selectedInter.name}</h3>
                    <p className="font-mono text-[9px] text-slate-500 mt-1">{mapPositions[selectedInter.id]?.gridPos}</p>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center">
                    <MapPin className="h-4.5 w-4.5 text-emerald-400" />
                  </div>
                </div>

                {/* Adaptive Micro Timers Details */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {/* NS Dir card */}
                  <div className={`p-3 rounded-xl border ${selectedInter.activeDirection === "NS" ? "bg-emerald-500/5 border-emerald-500/20" : "bg-slate-900/40 border-slate-800"}`}>
                    <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 mb-1">
                      <span>North-South</span>
                      {selectedInter.activeDirection === "NS" && (
                        <span className={`px-1.5 py-0.2 rounded-full text-[8px] font-bold ${
                          selectedInter.signalState === "green" ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"
                        }`}>{selectedInter.signalState.toUpperCase()}</span>
                      )}
                    </div>
                    <div className="font-display font-black text-xl text-slate-100">
                      {selectedInter.directions.NS.timer}s
                    </div>
                    <div className="flex justify-between items-center text-[9px] font-mono text-slate-500 mt-1.5 border-t border-slate-800/60 pt-1.5">
                      <span>Density:</span>
                      <span className="text-slate-300 font-semibold">{selectedInter.directions.NS.density}%</span>
                    </div>
                  </div>

                  {/* EW Dir card */}
                  <div className={`p-3 rounded-xl border ${selectedInter.activeDirection === "EW" ? "bg-emerald-500/5 border-emerald-500/20" : "bg-slate-900/40 border-slate-800"}`}>
                    <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 mb-1">
                      <span>East-West</span>
                      {selectedInter.activeDirection === "EW" && (
                        <span className={`px-1.5 py-0.2 rounded-full text-[8px] font-bold ${
                          selectedInter.signalState === "green" ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"
                        }`}>{selectedInter.signalState.toUpperCase()}</span>
                      )}
                    </div>
                    <div className="font-display font-black text-xl text-slate-100">
                      {selectedInter.directions.EW.timer}s
                    </div>
                    <div className="flex justify-between items-center text-[9px] font-mono text-slate-500 mt-1.5 border-t border-slate-800/60 pt-1.5">
                      <span>Density:</span>
                      <span className="text-slate-300 font-semibold">{selectedInter.directions.EW.density}%</span>
                    </div>
                  </div>
                </div>

                {/* Telemetry Stats */}
                <div className="space-y-2 text-xs font-mono text-slate-400 mb-6">
                  <div className="flex justify-between py-1.5 border-b border-slate-900">
                    <span>Average Density:</span>
                    <span className="text-slate-200 font-semibold">{selectedInter.density}%</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-900">
                    <span>Active Vehicle Count:</span>
                    <span className="text-slate-200 font-semibold">{selectedInter.vehicleCount} vehicles</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-900">
                    <span>Estimated CO₂ Level:</span>
                    <span className="text-amber-400 font-semibold">{selectedInter.co2Level} ppm</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-900">
                    <span>Sensor Ring Health:</span>
                    <span className="text-emerald-400 font-semibold">{selectedInter.sensorHealth}%</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span>Emergency Priority:</span>
                    <span className={selectedInter.emergencyStatusActive ? "text-red-500 font-bold animate-pulse" : "text-slate-500"}>
                      {selectedInter.emergencyStatusActive ? `${selectedInter.emergencyStatus.toUpperCase()} ACTIVE` : "IDLE"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Emergency dispatch override buttons */}
              <div>
                <h4 className="text-[10px] font-mono text-slate-500 uppercase mb-2">Simulate Emergency Corridor Override</h4>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => onTriggerEmergency(selectedInter.id, "ambulance")}
                    className="p-2 py-2.5 bg-red-950/35 border border-red-500/20 hover:bg-red-900/30 hover:border-red-500/50 rounded-xl text-[9px] font-mono text-red-400 font-bold tracking-wide transition flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <ShieldAlert className="h-4 w-4 text-red-400" />
                    Ambulance
                  </button>
                  <button
                    onClick={() => onTriggerEmergency(selectedInter.id, "fire_truck")}
                    className="p-2 py-2.5 bg-orange-950/35 border border-orange-500/20 hover:bg-orange-900/30 hover:border-orange-500/50 rounded-xl text-[9px] font-mono text-orange-400 font-bold tracking-wide transition flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <Wind className="h-4 w-4 text-orange-400" />
                    Fire Engine
                  </button>
                  <button
                    onClick={() => onTriggerEmergency(selectedInter.id, "police")}
                    className="p-2 py-2.5 bg-blue-950/35 border border-blue-500/20 hover:bg-blue-900/30 hover:border-blue-500/50 rounded-xl text-[9px] font-mono text-blue-400 font-bold tracking-wide transition flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <Users className="h-4 w-4 text-blue-400" />
                    Police Patrol
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="h-full flex flex-col justify-center items-center text-center py-12">
              <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mb-4">
                <Radio className="h-5 w-5 text-slate-500 animate-pulse" />
              </div>
              <h3 className="font-display font-semibold text-sm text-slate-300">Select an Intersection</h3>
              <p className="text-xs font-sans text-slate-500 mt-2 max-w-xs">
                Click any flashing intersection nodes on the radar grid to load deep real-time sensor loops and deploy emergency corridor priority controls.
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
