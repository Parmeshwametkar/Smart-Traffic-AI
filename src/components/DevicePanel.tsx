import React from "react";
import { motion } from "motion/react";
import { IoTDevice } from "../types";
import { Radio, Battery, Signal, Zap, AlertTriangle, RefreshCw, Network, HardDrive } from "lucide-react";

interface DevicePanelProps {
  devices: IoTDevice[];
  onToggleDevice: (deviceId: string) => void;
}

export default function DevicePanel({ devices, onToggleDevice }: DevicePanelProps) {
  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex justify-between items-start">
        <div>
          <span className="text-[10px] font-mono text-emerald-400 tracking-wider">MQTT SYSTEM INTEGRITY</span>
          <h2 className="font-display font-bold text-lg text-slate-100">IoT Device Management</h2>
          <p className="text-xs font-mono text-slate-500 mt-1">Live hardware nodes, latency registers, and battery cells transmitting over MQTT Core broker.</p>
        </div>
        <div className="glass-panel-light border border-slate-800 rounded-xl px-3 py-1.5 flex items-center gap-2">
          <Network className="h-4 w-4 text-blue-400 animate-pulse" />
          <span className="font-mono text-[10px] text-slate-300">BROKER: Connected (0.0.0.0:1883)</span>
        </div>
      </div>

      {/* Grid of Devices */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {devices.map((dev) => {
          const isOnline = dev.status === "online";
          
          return (
            <motion.div
              key={dev.id}
              layout
              className={`rounded-2xl glass-panel border p-4 flex flex-col justify-between transition-colors ${
                isOnline ? "border-slate-900" : "border-red-500/20 bg-red-950/5"
              }`}
            >
              <div>
                {/* Header info */}
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="font-mono text-[9px] text-slate-500">{dev.id} • {dev.type}</span>
                    <h3 className="font-display font-bold text-sm text-slate-200 mt-0.5 leading-tight">{dev.name}</h3>
                  </div>
                  
                  {/* Status Indicator Dot */}
                  <span className="relative flex h-2 w-2">
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                      isOnline ? "bg-emerald-400" : "bg-red-400"
                    }`} />
                    <span className={`relative inline-flex rounded-full h-2 w-2 ${
                      isOnline ? "bg-emerald-500" : "bg-red-500"
                    }`} />
                  </span>
                </div>

                {/* Battery and Signal strength row */}
                <div className="flex items-center gap-4 mb-4 font-mono text-[10px] text-slate-400">
                  {/* Battery */}
                  <div className="flex items-center gap-1">
                    <Battery className="h-3.5 w-3.5 text-slate-500" />
                    <span>{dev.battery !== null ? `${dev.battery}%` : "AC Power"}</span>
                  </div>

                  {/* Signal */}
                  <div className="flex items-center gap-1">
                    <Signal className="h-3.5 w-3.5 text-slate-500" />
                    <span>{dev.signal}%</span>
                  </div>

                  {/* Latency */}
                  <div className="flex items-center gap-1">
                    <Zap className="h-3.5 w-3.5 text-slate-500" />
                    <span className={dev.latency > 100 ? "text-amber-400" : "text-emerald-400"}>
                      {dev.latency}ms
                    </span>
                  </div>
                </div>
              </div>

              {/* Toggle and Sync row */}
              <div className="border-t border-slate-900/60 pt-3 flex justify-between items-center">
                <span className="font-mono text-[8px] text-slate-500 uppercase truncate max-w-[110px]">
                  Updated {new Date(dev.lastUpdated).toLocaleTimeString()}
                </span>

                <button
                  onClick={() => onToggleDevice(dev.id)}
                  className={`p-1.5 px-3 rounded-lg font-mono text-[9px] font-bold border transition cursor-pointer flex items-center gap-1 ${
                    isOnline 
                      ? "bg-slate-900 border-slate-800 hover:border-red-500/30 text-slate-400 hover:text-red-400" 
                      : "bg-emerald-500 border-transparent text-slate-950 hover:bg-emerald-400"
                  }`}
                >
                  <RefreshCw className="h-3 w-3 animate-spin" style={{ animationDuration: isOnline ? "10s" : "0.5s" }} />
                  {isOnline ? "TOGGLE OUT" : "RECONNECT"}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Network Topology Visualizer */}
      <div className="rounded-2xl glass-panel border border-slate-900 p-5">
        <h3 className="font-display font-bold text-sm text-slate-200 mb-4 flex items-center gap-2">
          <HardDrive className="h-4.5 w-4.5 text-blue-400" />
          IoT Network Topology
        </h3>
        
        {/* Visual Line of packets */}
        <div className="bg-slate-950/80 border border-slate-900 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center">
              <Radio className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <p className="font-display font-bold text-xs text-slate-200">Edge Gateway Clusters</p>
              <p className="font-mono text-[9px] text-slate-500">IEEE 802.15.4 Mesh Network</p>
            </div>
          </div>
          
          {/* Animated line indicator */}
          <div className="flex-1 w-full md:w-auto h-[2px] bg-slate-800 relative overflow-hidden">
            <motion.div 
              className="absolute h-full w-20 bg-emerald-400"
              animate={{ x: ["-100%", "500%"] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center">
              <Network className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <p className="font-display font-bold text-xs text-slate-200">MQTT Core Message Broker</p>
              <p className="font-mono text-[9px] text-slate-500">Mosquitto / MQTT-SN</p>
            </div>
          </div>

          <div className="flex-1 w-full md:w-auto h-[2px] bg-slate-800 relative overflow-hidden">
            <motion.div 
              className="absolute h-full w-20 bg-blue-400"
              animate={{ x: ["-100%", "500%"] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center">
              <HardDrive className="h-5 w-5 text-purple-400" />
            </div>
            <div>
              <p className="font-display font-bold text-xs text-slate-200">Smart Traffic AI Cloud Database</p>
              <p className="font-mono text-[9px] text-slate-500">PostgreSQL / In-Memory State</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
