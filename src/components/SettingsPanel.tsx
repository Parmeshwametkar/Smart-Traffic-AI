import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { AISettings } from "../types";
import { Settings, Save, CheckCircle, Sliders, RefreshCw, Eye, EyeOff } from "lucide-react";

interface SettingsPanelProps {
  settings: AISettings;
  onSaveSettings: (newSettings: AISettings) => Promise<boolean>;
}

export default function SettingsPanel({ settings, onSaveSettings }: SettingsPanelProps) {
  const [formData, setFormData] = useState<AISettings>(settings);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showKey, setShowKey] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setFormData(settings);
  }, [settings]);

  const toggleShowKey = (key: string) => {
    setShowKey(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleChange = (path: string, value: any) => {
    setFormData(prev => {
      const keys = path.split(".");
      if (keys.length === 2) {
        return {
          ...prev,
          [keys[0]]: {
            ...(prev[keys[0]] as any),
            [keys[1]]: value
          }
        };
      }
      return {
        ...prev,
        [path]: value
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);
    
    const success = await onSaveSettings(formData);
    setIsSaving(false);
    if (success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 text-left">
      {/* Title */}
      <div className="flex justify-between items-start border-b border-slate-900 pb-4">
        <div>
          <span className="text-[10px] font-mono text-emerald-400 tracking-wider">SYSTEM METRICS</span>
          <h2 className="font-display font-bold text-lg text-slate-100">AI Timing Rules & Configuration</h2>
          <p className="text-xs font-mono text-slate-500 mt-1">Calibrate neural decision nodes, sensor loops, and secure API bridges.</p>
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-xs px-5 py-2.5 rounded-xl shadow-lg shadow-emerald-500/10 transition cursor-pointer"
        >
          {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {isSaving ? "SAVING INTEGRITY..." : "COMMIT CHANGES"}
        </button>
      </div>

      {saveSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 flex items-center gap-3"
        >
          <CheckCircle className="h-5 w-5 text-emerald-400" />
          <div>
            <h4 className="font-display font-bold text-xs text-slate-200">System State Committed</h4>
            <p className="text-[10px] font-mono text-slate-400 mt-0.5">IoT Gateway state synced with in-memory Express optimization rules successfully.</p>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Signal Timing Calibration */}
        <div className="rounded-2xl glass-panel border border-slate-900 p-5 space-y-4">
          <h3 className="font-display font-bold text-sm text-slate-200 flex items-center gap-2">
            <Sliders className="h-4.5 w-4.5 text-emerald-400" />
            Signal Micro-Timings (Adaptive Thresholds)
          </h3>

          {/* Low Density Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between font-mono text-xs text-slate-400">
              <span>Low Traffic Green Light:</span>
              <span className="text-slate-200 font-bold">{formData.signalTimingRules.lowDensity}s</span>
            </div>
            <input 
              type="range" 
              min="5" 
              max="30" 
              value={formData.signalTimingRules.lowDensity} 
              onChange={(e) => handleChange("signalTimingRules.lowDensity", Number(e.target.value))}
              className="w-full accent-emerald-500 h-1.5 bg-slate-900 rounded-lg cursor-pointer"
            />
            <p className="text-[10px] font-mono text-slate-500">Suggested green duration for lanes with &lt; 30% vehicle capacity.</p>
          </div>

          {/* Medium Density Slider */}
          <div className="space-y-1.5 pt-2">
            <div className="flex justify-between font-mono text-xs text-slate-400">
              <span>Moderate Traffic Green Light:</span>
              <span className="text-slate-200 font-bold">{formData.signalTimingRules.mediumDensity}s</span>
            </div>
            <input 
              type="range" 
              min="20" 
              max="50" 
              value={formData.signalTimingRules.mediumDensity} 
              onChange={(e) => handleChange("signalTimingRules.mediumDensity", Number(e.target.value))}
              className="w-full accent-blue-500 h-1.5 bg-slate-900 rounded-lg cursor-pointer"
            />
            <p className="text-[10px] font-mono text-slate-500">Suggested green duration for lanes with 30% - 70% traffic density.</p>
          </div>

          {/* High Density Slider */}
          <div className="space-y-1.5 pt-2">
            <div className="flex justify-between font-mono text-xs text-slate-400">
              <span>Heavy Peak Congestion Green Light:</span>
              <span className="text-slate-200 font-bold">{formData.signalTimingRules.highDensity}s</span>
            </div>
            <input 
              type="range" 
              min="40" 
              max="120" 
              value={formData.signalTimingRules.highDensity} 
              onChange={(e) => handleChange("signalTimingRules.highDensity", Number(e.target.value))}
              className="w-full accent-orange-500 h-1.5 bg-slate-900 rounded-lg cursor-pointer"
            />
            <p className="text-[10px] font-mono text-slate-500">Suggested green duration for congested lanes with &gt; 70% capacity.</p>
          </div>
        </div>

        {/* AI Calibration Offset & Devices */}
        <div className="rounded-2xl glass-panel border border-slate-900 p-5 space-y-4">
          <h3 className="font-display font-bold text-sm text-slate-200 flex items-center gap-2">
            <Settings className="h-4.5 w-4.5 text-blue-400" />
            AI Calibration Coefficients
          </h3>

          {/* AI Trigger Threshold */}
          <div className="space-y-1.5">
            <div className="flex justify-between font-mono text-xs text-slate-400">
              <span>Emergency Corridor Lock Trigger:</span>
              <span className="text-slate-200 font-bold">{formData.aiThreshold}% Density</span>
            </div>
            <input 
              type="range" 
              min="60" 
              max="95" 
              value={formData.aiThreshold} 
              onChange={(e) => handleChange("aiThreshold", Number(e.target.value))}
              className="w-full accent-blue-500 h-1.5 bg-slate-900 rounded-lg cursor-pointer"
            />
            <p className="text-[10px] font-mono text-slate-500">The congestion coefficient which locks the cascade and halts cycling to flush queues.</p>
          </div>

          {/* Calibration scale multiplier */}
          <div className="space-y-1.5 pt-2">
            <div className="flex justify-between font-mono text-xs text-slate-400">
              <span>Sensor Loop Calibration Offset:</span>
              <span className="text-slate-200 font-bold">x {formData.sensorCalibration}</span>
            </div>
            <input 
              type="range" 
              min="0.5" 
              max="2.0" 
              step="0.1" 
              value={formData.sensorCalibration} 
              onChange={(e) => handleChange("sensorCalibration", Number(e.target.value))}
              className="w-full accent-emerald-500 h-1.5 bg-slate-900 rounded-lg cursor-pointer"
            />
            <p className="text-[10px] font-mono text-slate-500">Mathematical multiplier filtering inductive loop noise ratios.</p>
          </div>

          {/* MQTT Pairing Credentials */}
          <div className="space-y-1.5 pt-2">
            <label className="block font-mono text-xs text-slate-400">Smart City Node Pairing Code:</label>
            <input 
              type="text" 
              value={formData.devicePairingCode}
              onChange={(e) => handleChange("devicePairingCode", e.target.value)}
              className="w-full bg-slate-950 border border-slate-900 focus:border-emerald-500/40 outline-none rounded-xl p-2 px-3.5 font-mono text-xs text-slate-200 transition"
              placeholder="e.g. SMART-CITY-99X"
            />
          </div>
        </div>

      </div>

      {/* Secret Keys Panel */}
      <div className="rounded-2xl glass-panel border border-slate-900 p-5 space-y-4">
        <h3 className="font-display font-bold text-sm text-slate-200">Municipal API Bridge Secret Configurations</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Gemini Key */}
          <div className="space-y-1.5">
            <label className="block font-mono text-xs text-slate-400">Municipal Coordinator API Key (Gemini API Secret Proxy):</label>
            <div className="relative">
              <input 
                type={showKey.gemini ? "text" : "password"}
                value={formData.apiKeys.gemini}
                onChange={(e) => handleChange("apiKeys.gemini", e.target.value)}
                className="w-full bg-slate-950 border border-slate-900 focus:border-emerald-500/40 outline-none rounded-xl p-2.5 pr-10 font-mono text-xs text-slate-200 transition"
                placeholder="Managed in Settings > Secrets (Leave empty for default smart fallback)"
              />
              <button 
                type="button"
                onClick={() => toggleShowKey("gemini")}
                className="absolute right-2.5 top-2.5 text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                {showKey.gemini ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
              </button>
            </div>
          </div>

          {/* MQTT Secret Key */}
          <div className="space-y-1.5">
            <label className="block font-mono text-xs text-slate-400">Core Broker Encryption Salt (MQTT Secret Key):</label>
            <div className="relative">
              <input 
                type={showKey.mqtt ? "text" : "password"}
                value={formData.apiKeys.mqtt}
                onChange={(e) => handleChange("apiKeys.mqtt", e.target.value)}
                className="w-full bg-slate-950 border border-slate-900 focus:border-emerald-500/40 outline-none rounded-xl p-2.5 pr-10 font-mono text-xs text-slate-200 transition"
                placeholder="Enter SHA256 MQTT Salt"
              />
              <button 
                type="button"
                onClick={() => toggleShowKey("mqtt")}
                className="absolute right-2.5 top-2.5 text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                {showKey.mqtt ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
