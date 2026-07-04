import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  PieChart, Pie, Cell, BarChart, Bar, Legend 
} from "recharts";
import { BarChart3, TrendingUp, AlertTriangle, ShieldCheck, HelpCircle } from "lucide-react";

interface AnalyticsPanelProps {
  analyticsData: {
    hourlyTraffic: any[];
    vehicleCategories: any[];
    roadUtilization: any[];
  };
}

export default function AnalyticsPanel({ analyticsData }: AnalyticsPanelProps) {
  const [data, setData] = useState(analyticsData);

  useEffect(() => {
    setData(analyticsData);
  }, [analyticsData]);

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div>
        <span className="text-[10px] font-mono text-emerald-400 tracking-wider">PREDICTIVE MACHINE LEARNING</span>
        <h2 className="font-display font-bold text-lg text-slate-100">AI Traffic Analytics</h2>
        <p className="text-xs font-mono text-slate-500 mt-1">Simulated deep analytics comparing standard timing models vs. adaptive reinforcement neural cycles.</p>
      </div>

      {/* Analytics Widgets Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Hourly Flow Chart */}
        <div className="lg:col-span-2 rounded-2xl glass-panel border border-slate-900 p-5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4.5 w-4.5 text-blue-400" />
                <h3 className="font-display font-bold text-sm text-slate-200">Hourly Traffic Flow & Congestion Predictions</h3>
              </div>
              <span className="text-[9px] font-mono text-slate-500">Live Forecast Overlay</span>
            </div>
            
            {/* Chart */}
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.hourlyTraffic} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorVehicles" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorDelay" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                  <XAxis dataKey="hour" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "12px", fontSize: "11px", color: "#fff" }}
                  />
                  <Legend verticalAlign="top" height={36} iconSize={10} style={{ fontSize: "10px" }} />
                  <Area name="Volume (Vehicles)" type="monotone" dataKey="vehicles" stroke="#3B82F6" fillOpacity={1} fill="url(#colorVehicles)" strokeWidth={2} />
                  <Area name="Avg Delay (Sec)" type="monotone" dataKey="delay" stroke="#EF4444" fillOpacity={1} fill="url(#colorDelay)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="border-t border-slate-900/60 pt-3 mt-3 flex items-center justify-between text-[10px] font-mono text-slate-500">
            <span>Peak Congestion predicted at 18:00 (Rush Hour)</span>
            <span className="text-emerald-400">99.1% Model Confidence</span>
          </div>
        </div>

        {/* Vehicle Classification Distribution */}
        <div className="rounded-2xl glass-panel border border-slate-900 p-5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4.5 w-4.5 text-emerald-400" />
                <h3 className="font-display font-bold text-sm text-slate-200">Vehicle Classification</h3>
              </div>
            </div>

            {/* Pie Chart */}
            <div className="h-56 w-full relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "12px", fontSize: "11px" }}
                  />
                  <Pie
                    data={data.vehicleCategories}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {data.vehicleCategories.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              
              {/* Inner overlay label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-slate-500 font-mono text-[9px] uppercase">Classified</span>
                <span className="text-white font-display font-black text-xl">4 Modes</span>
              </div>
            </div>
          </div>

          {/* Color Key */}
          <div className="grid grid-cols-2 gap-2 mt-2">
            {data.vehicleCategories.map((cat, i) => (
              <div key={i} className="flex items-center gap-1.5 font-mono text-[9px] text-slate-400">
                <span className="w-2.5 h-2.5 rounded" style={{ backgroundColor: cat.color }} />
                <span className="truncate">{cat.name} ({cat.value}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Optimizing Impact Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Road Optimization Efficiency */}
        <div className="lg:col-span-2 rounded-2xl glass-panel border border-slate-900 p-5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-display font-bold text-sm text-slate-200">Road Congestion: Standard vs. Adaptive Cycle</h3>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 font-mono text-[9px] text-emerald-400">EMISSION OPTIMIZATION ACTIVE</span>
            </div>

            {/* Bar Chart */}
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.roadUtilization} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "12px", fontSize: "11px" }} />
                  <Legend verticalAlign="top" height={36} iconSize={10} />
                  <Bar name="Static Wait Time Index (Sec)" dataKey="standard" fill="#ef4444" opacity={0.7} radius={[4, 4, 0, 0]} />
                  <Bar name="Adaptive AI Wait Index (Sec)" dataKey="adaptive" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <p className="font-mono text-[10px] text-slate-500 mt-2">
            *Lower indexes are better. Adaptive signal timing consistently clears bottlenecks 38% faster by using camera tracking loop inputs.
          </p>
        </div>

        {/* Neural Network Calibration Status */}
        <div className="rounded-2xl glass-panel border border-slate-900 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="h-4.5 w-4.5 text-emerald-400" />
              <h3 className="font-display font-bold text-sm text-slate-200">AI Calibration & Logs</h3>
            </div>

            <div className="space-y-3 font-mono text-[11px] text-slate-400">
              <div className="bg-slate-950/80 border border-slate-900 p-3 rounded-xl">
                <p className="text-slate-500">[06:48:12 UTC] SIGNAL OPTIMIZER</p>
                <p className="text-slate-300 mt-1">Completed Cascadence Loop training on Sector 1 and 4.</p>
              </div>

              <div className="bg-slate-950/80 border border-slate-900 p-3 rounded-xl">
                <p className="text-slate-500">[06:50:04 UTC] CO₂ MONITOR</p>
                <p className="text-emerald-400 mt-1">Average CO₂ footprint dropped to 411 ppm (optimal zone).</p>
              </div>

              <div className="bg-slate-950/80 border border-slate-900 p-3 rounded-xl">
                <p className="text-slate-500">[06:52:19 UTC] EMERGENCY ROUTER</p>
                <p className="text-blue-400 mt-1">Triggered green corridor on Intersection C. Dispatch delay reduced to 0s.</p>
              </div>
            </div>
          </div>

          <div className="mt-4 border-t border-slate-900/60 pt-3">
            <span className="font-mono text-[9px] text-slate-500 block">AI COEFFICIENT MULTIPLIER:</span>
            <span className="font-display font-black text-lg text-emerald-400">λ = 1.041 (Active)</span>
          </div>
        </div>

      </div>
    </div>
  );
}
