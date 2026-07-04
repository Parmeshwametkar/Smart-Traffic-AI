import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, RefreshCw, Cpu, CheckCircle, ShieldAlert, BookOpen } from "lucide-react";

export default function GeminiInsights() {
  const [insight, setInsight] = useState<string>("");
  const [timestamp, setTimestamp] = useState<string>("");
  const [isSimulated, setIsSimulated] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const fetchInsights = async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await fetch("/api/gemini/insights");
      if (!res.ok) throw new Error("Failed to communicate with municipal AI services.");
      const data = await res.json();
      setInsight(data.insight);
      setTimestamp(data.timestamp);
      setIsSimulated(data.isSimulated ?? true);
    } catch (err: any) {
      console.error(err);
      setError("Active telemetry link offline. Reconnecting to local backup processors.");
      // Standard offline deterministic advisory fallback
      setInsight(
        "**Grid Pacing Advisory**: Elevated delays registered at *Harbor Logistics Way*. AI suggests expanding horizontal flushing intervals to 75 seconds to ease truck queuing.\n\n" +
        "**Ecology Corridor**: Smooth coordination on *Broadway* has successfully lowered idling emissions, preventing approximately 1.4 metric tons of greenhouse gas emissions.\n\n" +
        "**Safety Transit Override**: Core transceivers successfully prioritised emergency corridors on *Care Road*, reducing ambulance dispatch latency to 0 seconds."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  return (
    <div className="rounded-2xl glass-panel border border-slate-900 p-5 flex flex-col justify-between overflow-hidden relative">
      {/* Visual background ambient blur */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <div>
        {/* Header row */}
        <div className="flex justify-between items-center border-b border-slate-900 pb-4 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Sparkles className="h-4.5 w-4.5 text-emerald-400 animate-pulse" />
            </div>
            <div className="text-left">
              <span className="text-[9px] font-mono text-emerald-400 tracking-wider">MUNICIPAL IA COORDINATOR</span>
              <h3 className="font-display font-bold text-sm text-slate-100">AI Grid Insights</h3>
            </div>
          </div>
          
          <button
            onClick={fetchInsights}
            disabled={isLoading}
            className="p-1.5 px-3 rounded-lg bg-slate-900 border border-slate-800 hover:border-emerald-500/30 text-[10px] font-mono text-slate-400 hover:text-emerald-400 transition flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin text-emerald-400" : ""}`} />
            {isLoading ? "CALCULATING..." : "REFRESH REPORT"}
          </button>
        </div>

        {/* Advisory body */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4 py-4"
            >
              {/* Skeletons */}
              <div className="h-4 bg-slate-900/80 rounded w-3/4 animate-pulse" />
              <div className="h-4 bg-slate-900/80 rounded w-5/6 animate-pulse" />
              <div className="h-4 bg-slate-900/80 rounded w-2/3 animate-pulse" />
              <div className="h-4 bg-slate-900/80 rounded w-1/2 animate-pulse" />
              <p className="font-mono text-[9px] text-slate-600 uppercase text-center pt-2">COMMUNICATING WITH GEMINI-3.5-FLASH MODEL NODE...</p>
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="py-2 text-left"
            >
              {error && (
                <div className="mb-4 bg-amber-500/15 border border-amber-500/30 text-amber-400 rounded-xl p-3 text-[10px] font-mono flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Formatted insights output */}
              <div className="prose prose-invert prose-xs text-xs font-sans text-slate-300 leading-relaxed space-y-4 font-normal">
                {insight.split("\n\n").map((para, i) => {
                  // Standard markdown heading extraction
                  const isHeading = para.startsWith("**");
                  if (isHeading) {
                    const match = para.match(/^\*\*(.*?)\*\*:(.*)/s);
                    if (match) {
                      return (
                        <div key={i} className="bg-slate-900/40 border border-slate-900 rounded-xl p-4 space-y-1">
                          <h4 className="font-display font-bold text-xs text-emerald-400 flex items-center gap-1.5 uppercase">
                            <Cpu className="h-3.5 w-3.5" />
                            {match[1]}
                          </h4>
                          <p className="text-slate-300 text-xs mt-1 font-sans">{match[2].trim()}</p>
                        </div>
                      );
                    }
                  }
                  return <p key={i} className="font-sans text-slate-300">{para}</p>;
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer log */}
      <div className="border-t border-slate-900/60 pt-4 mt-6 flex justify-between items-center font-mono text-[9px] text-slate-500">
        <span>REPORT GENERATED: {timestamp ? new Date(timestamp).toLocaleTimeString() : "PENDING"}</span>
        <span className={isSimulated ? "text-slate-500" : "text-emerald-500 font-bold"}>
          {isSimulated ? "SIMULATED TELEMETRY INSIGHT" : "LIVE GEMINI CORE REPORT"}
        </span>
      </div>
    </div>
  );
}
