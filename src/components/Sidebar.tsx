import React from "react";
import { 
  LayoutDashboard, Map, TrafficCone, Radio, Video, AlertOctagon, 
  BarChart3, FileText, Settings, User, Cpu, AlertTriangle, Menu, X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export type SidebarTab = 
  | "dashboard"
  | "map"
  | "signals"
  | "devices"
  | "cameras"
  | "emergency"
  | "analytics"
  | "reports"
  | "settings"
  | "profile";

interface SidebarProps {
  activeTab: SidebarTab;
  setActiveTab: (tab: SidebarTab) => void;
  emergencyActive: boolean;
  onlineDevicesCount: number;
}

export default function Sidebar({ activeTab, setActiveTab, emergencyActive, onlineDevicesCount }: SidebarProps) {
  const [isOpen, setIsOpen] = React.useState(true);

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "map", label: "Interactive Map", icon: Map },
    { id: "signals", label: "Traffic Lights", icon: TrafficCone },
    { id: "devices", label: "IoT Devices", icon: Radio, badge: onlineDevicesCount.toString(), badgeColor: "bg-emerald-500/15 text-emerald-400" },
    { id: "cameras", label: "Camera Feeds", icon: Video },
    { id: "emergency", label: "Emergency Control", icon: AlertOctagon, badge: emergencyActive ? "ALERT" : undefined, badgeColor: "bg-red-500 text-white animate-pulse" },
    { id: "analytics", label: "AI Analytics", icon: BarChart3 },
    { id: "reports", label: "Reports", icon: FileText },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <>
      {/* Mobile Header Menu Trigger */}
      <div className="md:hidden flex items-center justify-between bg-slate-950/80 border-b border-slate-900 px-4 py-3 sticky top-0 z-40 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Cpu className="h-5 w-5 text-emerald-400 animate-pulse" />
          <span className="font-display font-extrabold text-sm text-white uppercase tracking-wider">SMART CITY HUB</span>
        </div>
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="p-1 rounded bg-slate-900 text-slate-300 border border-slate-800"
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={{ x: -280, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -280, opacity: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 25 }}
            className={`fixed md:relative z-30 top-[53px] md:top-0 left-0 bottom-0 w-64 glass-panel border-r border-slate-900 flex flex-col justify-between p-4 flex-shrink-0 text-white min-h-[calc(100vh-53px)] md:min-h-screen`}
          >
            {/* Upper Section */}
            <div className="flex flex-col gap-6">
              {/* Brand Logo (hidden on mobile header double-up) */}
              <div className="hidden md:flex items-center gap-3 px-2">
                <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 border border-emerald-500/40">
                  <Cpu className="h-4.5 w-4.5 text-emerald-400" />
                  <span className="absolute -top-0.5 -right-0.5 flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                  </span>
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm tracking-wide">Smart Traffic AI</h3>
                  <p className="font-mono text-[8px] text-slate-400 tracking-wider">COMMAND CENTER</p>
                </div>
              </div>

              {/* Navigation Links */}
              <nav className="flex flex-col gap-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id as SidebarTab);
                        // Auto collapse on mobile
                        if (window.innerWidth < 768) {
                          setIsOpen(false);
                        }
                      }}
                      className={`relative flex items-center justify-between px-3.5 py-3 rounded-xl font-display text-xs font-medium tracking-wide transition duration-200 text-left cursor-pointer group ${
                        isActive 
                          ? "bg-slate-900 text-emerald-400 border border-emerald-500/10 shadow-md shadow-emerald-500/5 font-semibold" 
                          : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`h-4.5 w-4.5 transition-colors ${
                          isActive ? "text-emerald-400" : "text-slate-500 group-hover:text-slate-400"
                        }`} />
                        <span>{item.label}</span>
                      </div>
                      
                      {item.badge && (
                        <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full ${item.badgeColor || "bg-slate-800 text-slate-300"}`}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Admin Profile Row */}
            <div className="border-t border-slate-900 pt-4 mt-6">
              <button 
                onClick={() => {
                  setActiveTab("profile");
                  if (window.innerWidth < 768) {
                    setIsOpen(false);
                  }
                }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-left w-full cursor-pointer transition ${
                  activeTab === "profile" ? "bg-slate-900 border border-emerald-500/10 text-emerald-400" : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                  <User className="h-4 w-4 text-emerald-400" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">Director PM</h4>
                  <p className="font-mono text-[8px] text-slate-500">Security Access LVL 5</p>
                </div>
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
