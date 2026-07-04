import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Intersection } from "../types";
import { Play, Pause, AlertTriangle, ShieldAlert, CheckCircle, Cpu, ShieldCheck, TrendingDown, Sparkles } from "lucide-react";

interface TrafficLightSimProps {
  intersection: Intersection;
  onTriggerEmergency: (intersectionId: string, vehicleType: 'ambulance' | 'fire_truck' | 'police') => void;
  onTriggerManualOverride: (intersectionId: string, overrideType: 'NS_GREEN' | 'EW_GREEN' | 'ALL_RED' | 'AUTO') => void;
}

interface SimulatedVehicle {
  id: number;
  type: 'sedan' | 'bus' | 'truck' | 'emergency';
  direction: 'NS' | 'EW';
  offset: number; // percentage progress along the road
  speed: number;
  lane: 1 | 2; // lane 1 or lane 2
}

export default function TrafficLightSim({ intersection, onTriggerEmergency, onTriggerManualOverride }: TrafficLightSimProps) {
  const [isPaused, setIsPaused] = useState(false);
  const [vehicles, setVehicles] = useState<SimulatedVehicle[]>([]);

  // Generate random vehicles continuously
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      // Spawn probability based on current density
      const density = intersection.directions[Math.random() > 0.5 ? 'NS' : 'EW'].density;
      if (Math.random() * 100 > 100 - (density * 0.5)) {
        const direction = Math.random() > 0.5 ? 'NS' : 'EW';
        const isEmergency = intersection.emergencyStatusActive && intersection.activeDirection === direction && Math.random() > 0.5;
        
        const type: SimulatedVehicle['type'] = isEmergency 
          ? 'emergency' 
          : Math.random() > 0.8 
          ? 'truck' 
          : Math.random() > 0.65 
          ? 'bus' 
          : 'sedan';

        const newVehicle: SimulatedVehicle = {
          id: Date.now() + Math.random(),
          type,
          direction,
          offset: -10, // start off-screen
          speed: type === 'emergency' ? 2.5 : type === 'bus' ? 0.9 : type === 'truck' ? 0.8 : 1.2,
          lane: Math.random() > 0.5 ? 1 : 2
        };

        setVehicles(prev => {
          // Cap total vehicles in simulation for performance
          if (prev.length > 25) {
            return [...prev.slice(1), newVehicle];
          }
          return [...prev, newVehicle];
        });
      }
    }, 400);

    return () => clearInterval(interval);
  }, [intersection, isPaused]);

  // Handle vehicle movement tick
  useEffect(() => {
    if (isPaused) return;

    const animationFrame = setInterval(() => {
      setVehicles(prev => {
        return prev.map(veh => {
          let nextOffset = veh.offset + veh.speed;
          
          // Stop line detection
          // Stop line is around 40% offset. Intersection core is from 40% to 60%.
          const signal = intersection.activeDirection === veh.direction ? intersection.signalState : 'red';
          const isCoreActive = intersection.activeDirection === veh.direction;

          // If signal is red, and vehicle is approaching the stop line (between 30% and 39%)
          if (signal === 'red' && veh.offset >= 25 && veh.offset < 36) {
            // Decelerate or stop at line
            nextOffset = Math.min(36, veh.offset + (veh.speed * 0.1));
          } else if (signal === 'yellow' && veh.offset >= 20 && veh.offset < 36) {
            // Speed up to cross, or slow down
            if (veh.type === 'emergency') {
              nextOffset = veh.offset + veh.speed;
            } else {
              nextOffset = veh.offset + (veh.speed * 0.4);
            }
          }

          // Emergency vehicle overrides red light check
          if (veh.type === 'emergency') {
            nextOffset = veh.offset + veh.speed;
          }

          return {
            ...veh,
            offset: nextOffset
          };
        }).filter(veh => veh.offset < 110); // remove when offscreen
      });
    }, 30);

    return () => clearInterval(animationFrame);
  }, [intersection, isPaused]);

  const activeTimer = intersection.directions[intersection.activeDirection].timer;
  const isEmergency = intersection.emergencyStatusActive;

  const getStartingTime = (density: number) => {
    if (density < 10) return 15;
    if (density < 30) return 15;
    if (density < 70) return 35;
    return 60;
  };

  const nsStartingTime = getStartingTime(intersection.directions.NS.density);
  const ewStartingTime = getStartingTime(intersection.directions.EW.density);

  return (
    <div className="flex flex-col gap-5">
      {/* Simulation Controller Top */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-900 pb-4">
        <div>
          <span className="text-[10px] font-mono text-emerald-400 tracking-wider">LIVE NODE PREVIEW</span>
          <h2 className="font-display font-bold text-lg text-slate-100">{intersection.name}</h2>
          <p className="text-xs font-mono text-slate-500 mt-1">Adaptive Controller: {intersection.activeDirection} active direction</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl px-4 py-2 font-mono text-xs text-slate-300 transition cursor-pointer"
          >
            {isPaused ? <Play className="h-4 w-4 text-emerald-400" /> : <Pause className="h-4 w-4 text-amber-500" />}
            {isPaused ? "RESUME" : "PAUSE ENGINE"}
          </button>
          
          <button
            onClick={() => onTriggerEmergency(intersection.id, "ambulance")}
            disabled={isEmergency}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 font-display font-bold text-xs transition cursor-pointer ${
              isEmergency 
                ? "bg-red-500/15 border border-red-500/40 text-red-400 animate-pulse" 
                : "bg-red-500 hover:bg-red-600 border border-transparent text-slate-950"
            }`}
          >
            <ShieldAlert className="h-4 w-4" />
            {isEmergency ? "CORRIDOR ENGAGED" : "FORCE CORRIDOR"}
          </button>
        </div>
      </div>

      {/* Grid: 2D Intersection Render + Timing Hud */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* SVG Road Simulation Area (lg:col-span-2) */}
        <div className="lg:col-span-2 relative h-[420px] bg-slate-950 rounded-2xl border border-slate-900 overflow-hidden shadow-inner">
          
          {/* SVG canvas */}
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            {/* Background grass/terrain */}
            <rect width="100%" height="100%" fill="#0b0f19" />

            {/* Asphalt Roads (Horizontal & Vertical) */}
            {/* Vertical Road */}
            <rect x="38%" y="0" width="24%" height="100%" fill="#141923" />
            
            {/* Horizontal Road */}
            <rect x="0" y="38%" width="100%" height="24%" fill="#141923" />

            {/* Road borders and markings */}
            {/* Vertical road markings */}
            <line x1="38%" y1="0" x2="38%" y2="100%" stroke="#2a3243" strokeWidth="2" />
            <line x1="62%" y1="0" x2="62%" y2="100%" stroke="#2a3243" strokeWidth="2" />
            <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="8,8" opacity="0.4" />
            
            {/* Horizontal road markings */}
            <line x1="0" y1="38%" x2="100%" y2="38%" stroke="#2a3243" strokeWidth="2" />
            <line x1="0" y1="62%" x2="100%" y2="62%" stroke="#2a3243" strokeWidth="2" />
            <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="8,8" opacity="0.4" />

            {/* Stop Lines */}
            {/* North stop line */}
            <line x1="38%" y1="36%" x2="50%" y2="36%" stroke="#fff" strokeWidth="3" opacity="0.8" />
            {/* South stop line */}
            <line x1="50%" y1="64%" x2="62%" y2="64%" stroke="#fff" strokeWidth="3" opacity="0.8" />
            {/* West stop line */}
            <line x1="36%" y1="50%" x2="36%" y2="62%" stroke="#fff" strokeWidth="3" opacity="0.8" />
            {/* East stop line */}
            <line x1="64%" y1="38%" x2="64%" y2="50%" stroke="#fff" strokeWidth="3" opacity="0.8" />

            {/* Crosswalk markings */}
            {/* West crosswalk */}
            <line x1="33%" y1="38%" x2="33%" y2="62%" stroke="#fff" strokeWidth="6" strokeDasharray="4,6" opacity="0.15" />
            {/* East crosswalk */}
            <line x1="67%" y1="38%" x2="67%" y2="62%" stroke="#fff" strokeWidth="6" strokeDasharray="4,6" opacity="0.15" />
            {/* North crosswalk */}
            <line x1="38%" y1="33%" x2="62%" y2="33%" stroke="#fff" strokeWidth="6" strokeDasharray="4,6" opacity="0.15" />
            {/* South crosswalk */}
            <line x1="38%" y1="67%" x2="62%" y2="67%" stroke="#fff" strokeWidth="6" strokeDasharray="4,6" opacity="0.15" />

            {/* Intersection Core Grid overlay */}
            <rect x="38%" y="38%" width="24%" height="24%" fill="rgba(34, 197, 94, 0.02)" />

            {/* Animated vehicles */}
            {vehicles.map(veh => {
              // Map percentage offsets (0-100) to actual coordinate bounds
              let cx = 0;
              let cy = 0;
              let width = 12;
              let height = 8;
              let fillColor = "#3b82f6";

              if (veh.type === 'bus') {
                width = 24;
                height = 10;
                fillColor = "#10b981";
              } else if (veh.type === 'truck') {
                width = 26;
                height = 11;
                fillColor = "#f59e0b";
              } else if (veh.type === 'emergency') {
                width = 16;
                height = 9;
                fillColor = "#ef4444";
              }

              if (veh.direction === 'NS') {
                // Vertical lane placement
                // Lane 1 moves top-to-bottom, lane 2 moves bottom-to-top
                if (veh.lane === 1) {
                  cx = 44; // vertical left lane
                  cy = veh.offset;
                } else {
                  cx = 56; // vertical right lane
                  cy = 100 - veh.offset; // reverse
                }
              } else {
                // Horizontal lane placement
                // Lane 1 moves left-to-right, lane 2 moves right-to-left
                if (veh.lane === 1) {
                  cx = veh.offset;
                  cy = 56; // horizontal bottom lane
                } else {
                  cx = 100 - veh.offset; // reverse
                  cy = 44; // horizontal top lane
                }
              }

              return (
                <g key={veh.id}>
                  {/* Vehicle Body Rectangle */}
                  <rect
                    x={`${cx}%`}
                    y={`${cy}%`}
                    width={veh.direction === 'NS' ? height : width}
                    height={veh.direction === 'NS' ? width : height}
                    rx="3"
                    fill={fillColor}
                    transform="translate(-6, -4)"
                    className="transition-all duration-75"
                  />
                  {/* Flashing Light if Emergency vehicle */}
                  {veh.type === 'emergency' && (
                    <circle
                      cx={`${cx}%`}
                      cy={`${cy}%`}
                      r="12"
                      fill="rgba(239, 68, 68, 0.4)"
                      className="animate-ping"
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* Micro Traffic Light Poles overlaid on the 4 corner islands for perfect clarity */}
          
          {/* North Signal (controls NS traffic, top-left corner) */}
          <div className="absolute top-[24%] left-[32%] flex flex-col gap-0.5 items-center bg-slate-950/95 border border-slate-800 p-1 rounded-lg shadow-lg">
            <span className="text-[7px] font-mono font-bold text-slate-500 leading-none mb-0.5">N-S</span>
            <span className={`w-3 h-3 rounded-full border transition-all duration-300 ${
              intersection.activeDirection === "EW" || (intersection.activeDirection === "NS" && intersection.signalState === "red") || intersection.manualState === "ALL_RED"
                ? "bg-red-500 shadow-[0_0_10px_#ef4444] border-red-400" 
                : "bg-slate-900 border-slate-950/40"
            }`} />
            <span className={`w-3 h-3 rounded-full border transition-all duration-300 ${
              intersection.activeDirection === "NS" && intersection.signalState === "yellow"
                ? "bg-amber-400 shadow-[0_0_10px_#fbbf24] border-amber-300 animate-pulse" 
                : "bg-slate-900 border-slate-950/40"
            }`} />
            <span className={`w-3 h-3 rounded-full border transition-all duration-300 ${
              intersection.activeDirection === "NS" && intersection.signalState === "green"
                ? "bg-emerald-500 shadow-[0_0_10px_#10b981] border-emerald-400" 
                : "bg-slate-900 border-slate-950/40"
            }`} />
          </div>

          {/* South Signal (controls NS traffic, bottom-right corner) */}
          <div className="absolute top-[66%] left-[64%] flex flex-col gap-0.5 items-center bg-slate-950/95 border border-slate-800 p-1 rounded-lg shadow-lg">
            <span className="text-[7px] font-mono font-bold text-slate-500 leading-none mb-0.5">N-S</span>
            <span className={`w-3 h-3 rounded-full border transition-all duration-300 ${
              intersection.activeDirection === "EW" || (intersection.activeDirection === "NS" && intersection.signalState === "red") || intersection.manualState === "ALL_RED"
                ? "bg-red-500 shadow-[0_0_10px_#ef4444] border-red-400" 
                : "bg-slate-900 border-slate-950/40"
            }`} />
            <span className={`w-3 h-3 rounded-full border transition-all duration-300 ${
              intersection.activeDirection === "NS" && intersection.signalState === "yellow"
                ? "bg-amber-400 shadow-[0_0_10px_#fbbf24] border-amber-300 animate-pulse" 
                : "bg-slate-900 border-slate-950/40"
            }`} />
            <span className={`w-3 h-3 rounded-full border transition-all duration-300 ${
              intersection.activeDirection === "NS" && intersection.signalState === "green"
                ? "bg-emerald-500 shadow-[0_0_10px_#10b981] border-emerald-400" 
                : "bg-slate-900 border-slate-950/40"
            }`} />
          </div>

          {/* West Signal (controls EW traffic, bottom-left corner) */}
          <div className="absolute top-[66%] left-[32%] flex flex-col gap-0.5 items-center bg-slate-950/95 border border-slate-800 p-1 rounded-lg shadow-lg">
            <span className="text-[7px] font-mono font-bold text-slate-500 leading-none mb-0.5">E-W</span>
            <span className={`w-3 h-3 rounded-full border transition-all duration-300 ${
              intersection.activeDirection === "NS" || (intersection.activeDirection === "EW" && intersection.signalState === "red") || intersection.manualState === "ALL_RED"
                ? "bg-red-500 shadow-[0_0_10px_#ef4444] border-red-400" 
                : "bg-slate-900 border-slate-950/40"
            }`} />
            <span className={`w-3 h-3 rounded-full border transition-all duration-300 ${
              intersection.activeDirection === "EW" && intersection.signalState === "yellow"
                ? "bg-amber-400 shadow-[0_0_10px_#fbbf24] border-amber-300 animate-pulse" 
                : "bg-slate-900 border-slate-950/40"
            }`} />
            <span className={`w-3 h-3 rounded-full border transition-all duration-300 ${
              intersection.activeDirection === "EW" && intersection.signalState === "green"
                ? "bg-emerald-500 shadow-[0_0_10px_#10b981] border-emerald-400" 
                : "bg-slate-900 border-slate-950/40"
            }`} />
          </div>

          {/* East Signal (controls EW traffic, top-right corner) */}
          <div className="absolute top-[24%] left-[64%] flex flex-col gap-0.5 items-center bg-slate-950/95 border border-slate-800 p-1 rounded-lg shadow-lg">
            <span className="text-[7px] font-mono font-bold text-slate-500 leading-none mb-0.5">E-W</span>
            <span className={`w-3 h-3 rounded-full border transition-all duration-300 ${
              intersection.activeDirection === "NS" || (intersection.activeDirection === "EW" && intersection.signalState === "red") || intersection.manualState === "ALL_RED"
                ? "bg-red-500 shadow-[0_0_10px_#ef4444] border-red-400" 
                : "bg-slate-900 border-slate-950/40"
            }`} />
            <span className={`w-3 h-3 rounded-full border transition-all duration-300 ${
              intersection.activeDirection === "EW" && intersection.signalState === "yellow"
                ? "bg-amber-400 shadow-[0_0_10px_#fbbf24] border-amber-300 animate-pulse" 
                : "bg-slate-900 border-slate-950/40"
            }`} />
            <span className={`w-3 h-3 rounded-full border transition-all duration-300 ${
              intersection.activeDirection === "EW" && intersection.signalState === "green"
                ? "bg-emerald-500 shadow-[0_0_10px_#10b981] border-emerald-400" 
                : "bg-slate-900 border-slate-950/40"
            }`} />
          </div>

          {/* Floating Emergency Warning Overlay */}
          {isEmergency && (
            <div className="absolute top-4 left-4 right-4 glass-panel border border-red-500/30 p-3 rounded-xl flex items-center gap-3 animate-pulse">
              <div className="w-8 h-8 rounded-lg bg-red-500/15 flex items-center justify-center">
                <AlertTriangle className="h-5 w-5 text-red-500 animate-bounce" />
              </div>
              <div className="flex-1 text-left">
                <h4 className="font-display font-bold text-xs text-red-400">Emergency Corridor Activated</h4>
                <p className="font-mono text-[9px] text-slate-400">Green corridor assigned for {intersection.emergencyStatus.toUpperCase()} override.</p>
              </div>
            </div>
          )}
        </div>

        {/* AI Optimization HUD Panel (lg:col-span-1) */}
        <div className="flex flex-col gap-4">
          {/* Signal Control HUD Panel */}
          <div className="rounded-2xl glass-panel border border-slate-900 p-5 flex flex-col justify-between flex-1">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Cpu className="h-4.5 w-4.5 text-emerald-400 animate-pulse" />
                <h3 className="font-display font-bold text-sm text-slate-200">Adaptive Signal Timing</h3>
              </div>

              {/* Holographic Dual Signal Indicator Widget */}
              <div className="bg-slate-950/85 border border-slate-900 rounded-2xl p-4 mb-4">
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-center border-b border-slate-900/60 pb-1.5">
                    <span className="font-mono text-[9px] text-slate-500 uppercase tracking-widest">REAL-TIME SIGNAL STATUS</span>
                    <span className="font-mono text-[9px] text-emerald-400 flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-emerald-500 animate-ping" />
                      {intersection.isManualMode ? "MANUAL OVERRIDE" : "AI ADAPTIVE"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {/* NS Traffic Light */}
                    <div className="flex flex-col items-center p-2.5 rounded-xl bg-slate-900/30 border border-slate-900/50 relative overflow-hidden">
                      {intersection.activeDirection === "NS" && !intersection.isManualMode && (
                        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-emerald-500 to-teal-500" />
                      )}
                      <span className="font-mono text-[9px] font-bold text-slate-400 mb-2 tracking-wide">N-S CORRIDOR</span>
                      
                      {/* Realistic Traffic Light Body */}
                      <div className="w-10 bg-slate-950 border border-slate-900 rounded-3xl p-1.5 flex flex-col gap-1.5 items-center shadow-inner">
                        {/* Red Light */}
                        <div className={`w-6.5 h-6.5 rounded-full flex items-center justify-center transition-all duration-300 ${
                          intersection.manualState === "ALL_RED" || intersection.activeDirection === "EW" || (intersection.activeDirection === "NS" && intersection.signalState === "red")
                            ? "bg-red-500 shadow-[0_0_12px_#ef4444] border border-red-400/60 text-white font-black"
                            : "bg-red-950/20 border border-red-950/10 text-slate-700"
                        }`}>
                          <span className="font-mono text-[8px]">
                            {intersection.manualState === "ALL_RED" ? "!!" : intersection.activeDirection === "EW" ? (intersection.isManualMode ? "∞" : activeTimer) : (intersection.signalState === "red" ? activeTimer : "")}
                          </span>
                        </div>
                        {/* Yellow Light */}
                        <div className={`w-6.5 h-6.5 rounded-full flex items-center justify-center transition-all duration-300 ${
                          intersection.activeDirection === "NS" && intersection.signalState === "yellow" && !intersection.isManualMode
                            ? "bg-amber-400 shadow-[0_0_12px_#fbbf24] border border-amber-300/60 text-slate-950 font-black"
                            : "bg-amber-950/20 border border-amber-950/10 text-slate-700"
                        }`}>
                          <span className="font-mono text-[8px]">
                            {intersection.activeDirection === "NS" && intersection.signalState === "yellow" && !intersection.isManualMode ? activeTimer : ""}
                          </span>
                        </div>
                        {/* Green Light */}
                        <div className={`w-6.5 h-6.5 rounded-full flex items-center justify-center transition-all duration-300 ${
                          intersection.manualState === "NS_GREEN" || (intersection.activeDirection === "NS" && intersection.signalState === "green" && intersection.manualState !== "ALL_RED")
                            ? "bg-emerald-500 shadow-[0_0_12px_#10b981] border border-emerald-400/60 text-slate-950 font-black"
                            : "bg-emerald-950/20 border border-emerald-950/10 text-slate-700"
                        }`}>
                          <span className="font-mono text-[8px]">
                            {intersection.manualState === "NS_GREEN" ? "∞" : intersection.activeDirection === "NS" && intersection.signalState === "green" ? (intersection.isManualMode ? "∞" : activeTimer) : ""}
                          </span>
                        </div>
                      </div>

                      <span className={`text-[8px] font-mono font-bold mt-2 ${
                        intersection.manualState === "ALL_RED"
                          ? "text-red-500"
                          : intersection.activeDirection === "NS"
                          ? (intersection.signalState === "green" ? "text-emerald-400" : intersection.signalState === "yellow" ? "text-amber-400" : "text-red-400")
                          : "text-red-500"
                      }`}>
                        {intersection.manualState === "ALL_RED" ? "STOP / RED" : intersection.activeDirection === "NS" ? intersection.signalState.toUpperCase() : "STOP / RED"}
                      </span>

                      {/* Attractive visual progress bar/track for active timer */}
                      <div className="w-full bg-slate-950/90 rounded-full h-1.5 mt-2.5 overflow-hidden border border-slate-900/60">
                        <div 
                          className={`h-full transition-all duration-300 rounded-full ${
                            intersection.activeDirection === "NS" && intersection.signalState === "green" ? "bg-emerald-500 shadow-[0_0_8px_#10b981]" :
                            intersection.activeDirection === "NS" && intersection.signalState === "yellow" ? "bg-amber-400 shadow-[0_0_8px_#fbbf24]" :
                            "bg-red-500/40"
                          }`}
                          style={{ 
                            width: intersection.activeDirection === "NS" 
                              ? `${Math.max(2, Math.min(100, (activeTimer / nsStartingTime) * 100))}%` 
                              : "100%" 
                          }}
                        />
                      </div>
                    </div>

                    {/* EW Traffic Light */}
                    <div className="flex flex-col items-center p-2.5 rounded-xl bg-slate-900/30 border border-slate-900/50 relative overflow-hidden">
                      {intersection.activeDirection === "EW" && !intersection.isManualMode && (
                        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-emerald-500 to-teal-500" />
                      )}
                      <span className="font-mono text-[9px] font-bold text-slate-400 mb-2 tracking-wide">E-W CORRIDOR</span>
                      
                      {/* Realistic Traffic Light Body */}
                      <div className="w-10 bg-slate-950 border border-slate-900 rounded-3xl p-1.5 flex flex-col gap-1.5 items-center shadow-inner">
                        {/* Red Light */}
                        <div className={`w-6.5 h-6.5 rounded-full flex items-center justify-center transition-all duration-300 ${
                          intersection.manualState === "ALL_RED" || intersection.activeDirection === "NS" || (intersection.activeDirection === "EW" && intersection.signalState === "red")
                            ? "bg-red-500 shadow-[0_0_12px_#ef4444] border border-red-400/60 text-white font-black"
                            : "bg-red-950/20 border border-red-950/10 text-slate-700"
                        }`}>
                          <span className="font-mono text-[8px]">
                            {intersection.manualState === "ALL_RED" ? "!!" : intersection.activeDirection === "NS" ? (intersection.isManualMode ? "∞" : activeTimer) : (intersection.signalState === "red" ? activeTimer : "")}
                          </span>
                        </div>
                        {/* Yellow Light */}
                        <div className={`w-6.5 h-6.5 rounded-full flex items-center justify-center transition-all duration-300 ${
                          intersection.activeDirection === "EW" && intersection.signalState === "yellow" && !intersection.isManualMode
                            ? "bg-amber-400 shadow-[0_0_12px_#fbbf24] border border-amber-300/60 text-slate-950 font-black"
                            : "bg-amber-950/20 border border-amber-950/10 text-slate-700"
                        }`}>
                          <span className="font-mono text-[8px]">
                            {intersection.activeDirection === "EW" && intersection.signalState === "yellow" && !intersection.isManualMode ? activeTimer : ""}
                          </span>
                        </div>
                        {/* Green Light */}
                        <div className={`w-6.5 h-6.5 rounded-full flex items-center justify-center transition-all duration-300 ${
                          intersection.manualState === "EW_GREEN" || (intersection.activeDirection === "EW" && intersection.signalState === "green" && intersection.manualState !== "ALL_RED")
                            ? "bg-emerald-500 shadow-[0_0_12px_#10b981] border border-emerald-400/60 text-slate-950 font-black"
                            : "bg-emerald-950/20 border border-emerald-950/10 text-slate-700"
                        }`}>
                          <span className="font-mono text-[8px]">
                            {intersection.manualState === "EW_GREEN" ? "∞" : intersection.activeDirection === "EW" && intersection.signalState === "green" ? (intersection.isManualMode ? "∞" : activeTimer) : ""}
                          </span>
                        </div>
                      </div>

                      <span className={`text-[8px] font-mono font-bold mt-2 ${
                        intersection.manualState === "ALL_RED"
                          ? "text-red-500"
                          : intersection.activeDirection === "EW"
                          ? (intersection.signalState === "green" ? "text-emerald-400" : intersection.signalState === "yellow" ? "text-amber-400" : "text-red-400")
                          : "text-red-500"
                      }`}>
                        {intersection.manualState === "ALL_RED" ? "STOP / RED" : intersection.activeDirection === "EW" ? intersection.signalState.toUpperCase() : "STOP / RED"}
                      </span>

                      {/* Attractive visual progress bar/track for active timer */}
                      <div className="w-full bg-slate-950/90 rounded-full h-1.5 mt-2.5 overflow-hidden border border-slate-900/60">
                        <div 
                          className={`h-full transition-all duration-300 rounded-full ${
                            intersection.activeDirection === "EW" && intersection.signalState === "green" ? "bg-emerald-500 shadow-[0_0_8px_#10b981]" :
                            intersection.activeDirection === "EW" && intersection.signalState === "yellow" ? "bg-amber-400 shadow-[0_0_8px_#fbbf24]" :
                            "bg-red-500/40"
                          }`}
                          style={{ 
                            width: intersection.activeDirection === "EW" 
                              ? `${Math.max(2, Math.min(100, (activeTimer / ewStartingTime) * 100))}%` 
                              : "100%" 
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Traffic Safety & Accident Prevention Hub */}
              <div className="bg-slate-950/70 border border-slate-900 rounded-2xl p-4 mb-4 relative overflow-hidden text-left">
                {/* Glowing subtle background pulse */}
                <div className="absolute -right-12 -bottom-12 w-32 h-32 rounded-full border border-emerald-500/5 pointer-events-none animate-pulse" />
                
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    <span className="font-mono text-[9px] text-slate-300 font-bold tracking-wider uppercase">SAFETY & ACCIDENT ANALYZER</span>
                  </div>
                  {intersection.collisionRisk === "minimal" ? (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 font-mono text-[8px] text-emerald-400 font-bold uppercase animate-pulse">
                      SECURE FLOW
                    </span>
                  ) : intersection.collisionRisk === "low" ? (
                    <span className="px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/30 font-mono text-[8px] text-blue-400 font-bold uppercase">
                      STABLE FLOW
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 font-mono text-[8px] text-amber-400 font-bold uppercase animate-bounce">
                      ELEVATED RISK
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="p-2.5 rounded-xl bg-slate-900/40 border border-slate-900/60 text-left">
                    <span className="text-[9px] font-mono text-slate-500 block uppercase">Safety Index Rating</span>
                    <span className="font-display font-black text-base text-slate-100 mt-1 block leading-none">
                      {intersection.safetyIndex ?? 98.6}%
                    </span>
                    <span className="text-[8px] font-mono text-emerald-400 mt-1 flex items-center gap-0.5">
                      <Sparkles className="h-2 w-2" /> Optimal Zone
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-900/40 border border-slate-900/60 text-left">
                    <span className="text-[9px] font-mono text-slate-500 block uppercase">Accident Reduction</span>
                    <span className="font-display font-black text-base text-emerald-400 mt-1 block leading-none">
                      -{intersection.accidentRateReduction ?? 45.8}%
                    </span>
                    <span className="text-[8px] font-mono text-slate-500 mt-1 block">vs Legacy Cycles</span>
                  </div>
                </div>

                {/* Accident Risk Is Stabilized message */}
                <div className="bg-slate-900/20 border border-slate-900/40 rounded-xl p-2.5 font-mono text-[10px] text-slate-400 flex items-start gap-2">
                  <TrendingDown className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-200 font-bold uppercase text-[9px] block">COLLISION ANOMALY PROFILE</span>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">
                      {intersection.isManualMode 
                        ? "Manual overrides cause timing anomalies. Collision safety coefficient is currently compromised." 
                        : "AI Safe-Cycle active. Traffic conflict patterns are perfectly balanced. Near-miss rates remain locked flat."}
                    </p>
                  </div>
                </div>

                {/* Near Miss Log Counter */}
                <div className="mt-3 flex justify-between items-center text-[10px] font-mono text-slate-500 border-t border-slate-900/60 pt-2.5">
                  <span>Near-Miss Conflicts (24h):</span>
                  <span className={`font-bold ${intersection.nearMissCount === 0 ? "text-emerald-400" : intersection.nearMissCount && intersection.nearMissCount > 3 ? "text-amber-400" : "text-slate-300"}`}>
                    {intersection.nearMissCount ?? 1} incident{(intersection.nearMissCount ?? 1) === 1 ? "" : "s"}
                  </span>
                </div>
              </div>

              {/* Interactive Signal Override Control Board */}
              <div className="bg-slate-950/60 border border-slate-900 rounded-2xl p-4 mb-4">
                <span className="font-mono text-[9px] text-slate-500 uppercase tracking-widest block mb-2.5">COMMAND OVERRIDE BOARD</span>
                
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onTriggerManualOverride(intersection.id, "NS_GREEN")}
                    className={`px-2.5 py-2 rounded-xl font-mono text-[10px] font-bold border transition-all duration-200 flex flex-col items-center gap-1 cursor-pointer ${
                      intersection.isManualMode && intersection.manualState === "NS_GREEN"
                        ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400 shadow-md shadow-emerald-500/10"
                        : "bg-slate-900/40 border-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500" />
                    FORCE N-S GREEN
                  </button>

                  <button
                    onClick={() => onTriggerManualOverride(intersection.id, "EW_GREEN")}
                    className={`px-2.5 py-2 rounded-xl font-mono text-[10px] font-bold border transition-all duration-200 flex flex-col items-center gap-1 cursor-pointer ${
                      intersection.isManualMode && intersection.manualState === "EW_GREEN"
                        ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400 shadow-md shadow-emerald-500/10"
                        : "bg-slate-900/40 border-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500" />
                    FORCE E-W GREEN
                  </button>

                  <button
                    onClick={() => onTriggerManualOverride(intersection.id, "ALL_RED")}
                    className={`px-2.5 py-2 rounded-xl font-mono text-[10px] font-bold border transition-all duration-200 flex flex-col items-center gap-1 cursor-pointer col-span-1 ${
                      intersection.isManualMode && intersection.manualState === "ALL_RED"
                        ? "bg-red-500/10 border-red-500/50 text-red-400 shadow-md shadow-red-500/10"
                        : "bg-slate-900/40 border-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-sm shadow-red-500 animate-pulse" />
                    ALL-RED FREEZE
                  </button>

                  <button
                    onClick={() => onTriggerManualOverride(intersection.id, "AUTO")}
                    className={`px-2.5 py-2 rounded-xl font-mono text-[10px] font-bold border transition-all duration-200 flex flex-col items-center gap-1 cursor-pointer col-span-1 ${
                      !intersection.isManualMode
                        ? "bg-blue-500/10 border-blue-500/50 text-blue-400 shadow-md shadow-blue-500/10"
                        : "bg-slate-900/40 border-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-sm shadow-blue-500" />
                    AI ADAPTIVE CYCLING
                  </button>
                </div>
              </div>

              {/* Adaptive Density Readouts */}
              <div className="space-y-3 font-mono text-xs mb-4">
                <div>
                  <div className="flex justify-between mb-1 text-slate-400">
                    <span>NS Lane Density:</span>
                    <span className="text-slate-200 font-bold">{intersection.directions.NS.density}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 transition-all duration-500" 
                      style={{ width: `${intersection.directions.NS.density}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-1 text-slate-400">
                    <span>EW Lane Density:</span>
                    <span className="text-slate-200 font-bold">{intersection.directions.EW.density}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-teal-500 transition-all duration-500" 
                      style={{ width: `${intersection.directions.EW.density}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Foot note explaining rule matching */}
            <div className="bg-slate-950/60 border border-slate-900/60 rounded-xl p-3 text-[10px] text-slate-500 leading-relaxed font-mono">
              <p className="text-emerald-400 font-bold mb-1">AUTOMATED RULE MATCH:</p>
              {intersection.directions[intersection.activeDirection].density > 70 ? (
                <span>High Density Detected ({intersection.directions[intersection.activeDirection].density}%). Dynamic green signal optimized to 60s to flush wait queue.</span>
              ) : intersection.directions[intersection.activeDirection].density > 30 ? (
                <span>Medium Density ({intersection.directions[intersection.activeDirection].density}%). Cycles green timing at standard 35s core.</span>
              ) : (
                <span>Low Density ({intersection.directions[intersection.activeDirection].density}%). Green signal pacing shortened to 15s to save overall grid delay.</span>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
