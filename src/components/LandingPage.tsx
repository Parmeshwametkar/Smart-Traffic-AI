import React from "react";
import { motion } from "motion/react";
import { ShieldCheck, Cpu, ArrowRight, Gauge, Activity, AlertTriangle } from "lucide-react";

interface LandingPageProps {
  onStartMonitoring: () => void;
}

export default function LandingPage({ onStartMonitoring }: LandingPageProps) {
  // Floating particle circles for smart city sensor grid feeling
  const sensors = Array.from({ length: 15 });

  return (
    <div className="relative min-h-screen bg-slate-950 text-white overflow-hidden font-sans flex flex-col justify-between">
      {/* City Network Mesh Background */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_top_right,rgba(34,197,94,0.1),transparent_50%),radial-gradient(circle_at_bottom_left,rgba(59,130,246,0.1),transparent_50%)]" />
      
      {/* Animated road lanes running through background */}
      <div className="absolute inset-0 z-0 opacity-15 pointer-events-none">
        <div className="absolute top-1/4 left-0 w-full h-[3px] bg-emerald-500/40" />
        <div className="absolute top-2/4 left-0 w-full h-[3px] bg-blue-500/40" />
        <div className="absolute top-3/4 left-0 w-full h-[3px] bg-amber-500/40" />
        
        {/* Moving digital pulses (cars) in background */}
        <motion.div 
          className="absolute h-2 w-12 bg-emerald-400 rounded-full blur-[2px]"
          animate={{ x: ["-10vw", "110vw"] }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          style={{ top: "25%" }}
        />
        <motion.div 
          className="absolute h-2 w-12 bg-blue-400 rounded-full blur-[2px]"
          animate={{ x: ["-10vw", "110vw"] }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear", delay: 2 }}
          style={{ top: "50%" }}
        />
        <motion.div 
          className="absolute h-2 w-12 bg-amber-400 rounded-full blur-[2px]"
          animate={{ x: ["-10vw", "110vw"] }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear", delay: 4 }}
          style={{ top: "75%" }}
        />
      </div>

      {/* Floating Sensor Nodes */}
      <div className="absolute inset-0 pointer-events-none z-0">
        {sensors.map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: Math.random() * 6 + 4,
              height: Math.random() * 6 + 4,
              backgroundColor: i % 2 === 0 ? "#10B981" : "#3B82F6",
              top: `${Math.random() * 80 + 10}%`,
              left: `${Math.random() * 90 + 5}%`,
            }}
            animate={{
              opacity: [0.2, 0.8, 0.2],
              scale: [1, 1.4, 1],
            }}
            transition={{
              duration: 3 + Math.random() * 3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Header */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/20 border border-emerald-500/40">
            <Cpu className="h-5 w-5 text-emerald-400 animate-pulse" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </div>
          <div>
            <h1 className="font-display font-bold text-lg tracking-wide uppercase">
              Smart Traffic <span className="text-emerald-400">AI</span>
            </h1>
            <p className="font-mono text-[9px] text-slate-400 tracking-widest">IoT CITY PLATFORM</p>
          </div>
        </div>

        <button 
          onClick={onStartMonitoring}
          className="hidden md:flex items-center gap-1.5 font-mono text-xs bg-slate-900 border border-slate-800 hover:border-emerald-500/40 px-4 py-2 rounded-lg transition duration-300 hover:bg-slate-800"
        >
          Access Terminal <ArrowRight className="h-3 w-3 text-emerald-400" />
        </button>
      </header>

      {/* Main Hero */}
      <main className="relative z-10 w-full max-w-7xl mx-auto px-6 py-8 flex-1 flex flex-col justify-center items-center text-center">
        {/* Tagline Badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-emerald-500/20 text-xs font-mono text-emerald-400 mb-6 glass-panel-light"
        >
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          ADAPTIVE DEEP REINFORCEMENT LEARNING LOGIC ACTIVE
        </motion.div>

        {/* Hero Title */}
        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="font-display font-extrabold text-4xl sm:text-6xl lg:text-7xl tracking-tight leading-tight max-w-4xl"
        >
          AI Powered <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-400 to-blue-500">Smart Traffic</span> Management
        </motion.h2>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-slate-400 text-base sm:text-lg max-w-2xl mt-6 leading-relaxed font-sans"
        >
          Optimize urban flow, minimize idle times, and reduce carbon emissions using distributed IoT sensors, machine learning predictors, and dynamic micro-timing corridors.
        </motion.p>

        {/* CTA Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 mt-10 w-full justify-center px-4"
        >
          <button
            onClick={onStartMonitoring}
            className="px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 font-display font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 hover:scale-105 active:scale-95 transition duration-300 flex items-center justify-center gap-2 cursor-pointer"
          >
            Launch Command Center <ArrowRight className="h-5 w-5" />
          </button>
          
          <button
            onClick={onStartMonitoring}
            className="px-8 py-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 font-display font-semibold hover:bg-slate-800/60 active:scale-95 transition duration-300 flex items-center justify-center gap-2 cursor-pointer"
          >
            Explore Node Analytics
          </button>
        </motion.div>

        {/* Live Vector Skyline representation with traffic signals */}
        <motion.div 
          className="w-full max-w-5xl mt-16 relative overflow-hidden h-40 border-b border-slate-800 flex items-end justify-between px-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          transition={{ duration: 1.2, delay: 0.4 }}
        >
          {/* Skyline Silhouettes */}
          <div className="w-16 h-28 bg-slate-900 rounded-t-md opacity-25" />
          <div className="w-24 h-36 bg-slate-900 rounded-t-md opacity-35" />
          <div className="w-20 h-24 bg-slate-900 rounded-t-md opacity-20" />
          <div className="w-28 h-32 bg-slate-900 rounded-t-lg opacity-40 flex flex-wrap gap-1 p-2">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="w-2 h-2 rounded bg-amber-400/20" />
            ))}
          </div>
          <div className="w-16 h-16 bg-slate-900 rounded-t-md opacity-25" />
          <div className="w-24 h-40 bg-slate-900 rounded-t-md opacity-50 flex flex-wrap gap-1.5 p-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="w-3 h-3 rounded bg-blue-400/20" />
            ))}
          </div>
          <div className="w-20 h-28 bg-slate-900 rounded-t-md opacity-30" />
          <div className="w-32 h-36 bg-slate-900 rounded-t-md opacity-45 flex flex-wrap gap-2 p-2">
            {Array.from({ length: 16 }).map((_, i) => (
              <div key={i} className="w-2.5 h-2.5 rounded bg-emerald-400/10" />
            ))}
          </div>
          
          {/* Floating HUD Signal Overlay */}
          <div className="absolute left-1/2 top-4 -translate-x-1/2 glass-panel border border-emerald-500/20 px-4 py-2 rounded-lg flex items-center gap-3">
            <div className="flex flex-col gap-1 items-center">
              <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse shadow-lg shadow-red-500/50" />
              <span className="w-3 h-3 rounded-full bg-slate-800" />
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
            <div className="font-mono text-[10px] text-left text-slate-400">
              <p className="text-emerald-400 font-bold">SIGNAL ADAPT ENGINE</p>
              <p>Opt: REDUCED DELAY</p>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Statistics Section */}
      <section className="relative z-10 w-full max-w-7xl mx-auto px-6 py-12 border-t border-slate-900 bg-slate-950/60 backdrop-blur-md">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { value: "100+", label: "Connected Signals", desc: "IoT Controllers", icon: Cpu, color: "text-emerald-400" },
            { value: "5400+", label: "Vehicles Processed", desc: "Per Day", icon: Activity, color: "text-blue-400" },
            { value: "99.8%", label: "Detection Accuracy", desc: "Loop & CV Sensors", icon: ShieldCheck, color: "text-teal-400" },
            { value: "40%", label: "Reduced Waiting Time", desc: "Congestion Drop", icon: Gauge, color: "text-amber-400" }
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="text-center md:text-left flex flex-col items-center md:items-start"
            >
              <div className="flex items-center gap-2 mb-2">
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
                <span className="font-display font-black text-2xl sm:text-4xl text-white tracking-tight">{stat.value}</span>
              </div>
              <h4 className="text-xs font-semibold text-slate-300 tracking-wide uppercase">{stat.label}</h4>
              <p className="text-[10px] font-mono text-slate-500 uppercase">{stat.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-6 border-t border-slate-900 bg-slate-950 text-center text-slate-500 text-xs font-mono">
        SMART CITY HUB CONTROL MODULE V4.2 • DESIGNED ACCORDING TO FEDERAL TRANSIT STANDARDS
      </footer>
    </div>
  );
}
