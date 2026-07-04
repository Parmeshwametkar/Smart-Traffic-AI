import React, { useState } from "react";
import { motion } from "motion/react";
import { DailyReport } from "../types";
import { FileText, Download, FileSpreadsheet, Sparkles, CheckCircle, RefreshCw } from "lucide-react";

interface ReportsPanelProps {
  reports: DailyReport[];
}

export default function ReportsPanel({ reports }: ReportsPanelProps) {
  const [exportingType, setExportingType] = useState<"pdf" | "excel" | null>(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  const handleExport = (type: "pdf" | "excel") => {
    setExportingType(type);
    setExportSuccess(false);
    
    // Simulate compilation delay
    setTimeout(() => {
      setExportingType(null);
      setExportSuccess(true);
      
      // Trigger raw text/CSV download automatically to be a fully working integration!
      if (type === "excel") {
        const headers = "Date,Total Vehicles,Peak Hour,Peak Count,Signal Efficiency %,CO2 Reduction %,Delay Reduced %\n";
        const rows = reports.map(r => 
          `${r.date},${r.totalVehicles},${r.peakHour},${r.peakCount},${r.signalEfficiency}%,${r.co2Reduction}%,${r.delayReduced}%`
        ).join("\n");
        
        const blob = new Blob([headers + rows], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `smart_traffic_ai_report_${new Date().toISOString().slice(0,10)}.csv`;
        a.click();
      } else {
        // PDF Simulation: Download standard plain formatted summary text
        const content = `SMART TRAFFIC AI - EXECUTIVE REPORT\nGenerated on: ${new Date().toLocaleString()}\n\n` +
          reports.map(r => 
            `Date: ${r.date}\nTotal Volume: ${r.totalVehicles}\nPeak Hour: ${r.peakHour} (Count: ${r.peakCount})\nEfficiency Index: ${r.signalEfficiency}%\nCO2 Reduction: ${r.co2Reduction}%\nDelay Cleared: ${r.delayReduced}%\n--------------------\n`
          ).join("\n");
        
        const blob = new Blob([content], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `smart_traffic_ai_executive_summary_${new Date().toISOString().slice(0,10)}.txt`;
        a.click();
      }

      // Clear success badge after 3s
      setTimeout(() => setExportSuccess(false), 3000);
    }, 1500);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-[10px] font-mono text-emerald-400 tracking-wider">MUNICIPAL EXPORTS</span>
          <h2 className="font-display font-bold text-lg text-slate-100">Performance Reporting</h2>
          <p className="text-xs font-mono text-slate-500 mt-1">Compiled historical logs auditing system throughput and municipal efficiency.</p>
        </div>
        
        {/* Export Buttons */}
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => handleExport("pdf")}
            disabled={exportingType !== null}
            className="flex items-center justify-center gap-2 bg-slate-900 border border-slate-800 hover:border-emerald-500/30 px-4 py-2.5 rounded-xl font-mono text-xs text-slate-300 transition cursor-pointer w-full sm:w-auto"
          >
            {exportingType === "pdf" ? (
              <RefreshCw className="h-4 w-4 animate-spin text-emerald-400" />
            ) : (
              <FileText className="h-4 w-4 text-emerald-400" />
            )}
            {exportingType === "pdf" ? "COMPILING PDF..." : "EXPORT EXECUTIVE PDF"}
          </button>

          <button
            onClick={() => handleExport("excel")}
            disabled={exportingType !== null}
            className="flex items-center justify-center gap-2 bg-slate-900 border border-slate-800 hover:border-blue-500/30 px-4 py-2.5 rounded-xl font-mono text-xs text-slate-300 transition cursor-pointer w-full sm:w-auto"
          >
            {exportingType === "excel" ? (
              <RefreshCw className="h-4 w-4 animate-spin text-blue-400" />
            ) : (
              <FileSpreadsheet className="h-4 w-4 text-blue-400" />
            )}
            {exportingType === "excel" ? "COMPILING CSV..." : "EXPORT EXCEL (CSV)"}
          </button>
        </div>
      </div>

      {/* Success Banner */}
      {exportSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 flex items-center gap-3"
        >
          <CheckCircle className="h-5 w-5 text-emerald-400" />
          <div>
            <h4 className="font-display font-bold text-xs text-slate-200">Export Complete</h4>
            <p className="text-[10px] font-mono text-slate-400 mt-0.5">Municipal payload compiled successfully. Download initiated to local disk storage.</p>
          </div>
        </motion.div>
      )}

      {/* Reports Table Panel */}
      <div className="rounded-2xl glass-panel border border-slate-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-mono text-xs text-slate-400">
            <thead>
              <tr className="bg-slate-950/60 border-b border-slate-900 text-slate-500 uppercase tracking-wider font-semibold text-[10px]">
                <th className="py-4 px-5">Observation Date</th>
                <th className="py-4 px-5">Total Daily Volume</th>
                <th className="py-4 px-5">Peak Hour</th>
                <th className="py-4 px-5">Peak Count</th>
                <th className="py-4 px-5">Signal Efficiency</th>
                <th className="py-4 px-5">CO₂ Offset</th>
                <th className="py-4 px-5">Delay Reduction</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((rep, idx) => (
                <tr 
                  key={rep.date} 
                  className={`border-b border-slate-900/60 hover:bg-slate-900/10 transition-colors ${
                    idx % 2 === 0 ? "bg-transparent" : "bg-slate-950/20"
                  }`}
                >
                  <td className="py-4 px-5 text-slate-200 font-bold">{rep.date}</td>
                  <td className="py-4 px-5 text-slate-300 font-semibold">{rep.totalVehicles.toLocaleString()}</td>
                  <td className="py-4 px-5">{rep.peakHour}</td>
                  <td className="py-4 px-5 text-slate-300">{rep.peakCount.toLocaleString()}</td>
                  <td className="py-4 px-5">
                    <span className="text-emerald-400 font-bold">{rep.signalEfficiency}%</span>
                  </td>
                  <td className="py-4 px-5">
                    <span className="text-teal-400">{rep.co2Reduction}%</span>
                  </td>
                  <td className="py-4 px-5 text-blue-400 font-semibold">{rep.delayReduced}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Smart City Insights block */}
      <div className="rounded-2xl glass-panel border border-slate-900 p-5 flex flex-col md:flex-row items-center justify-between gap-5 bg-gradient-to-r from-emerald-500/5 to-transparent">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-emerald-400 animate-pulse" />
          </div>
          <div className="text-left">
            <h4 className="font-display font-bold text-xs text-slate-200">Environmental Savings Report</h4>
            <p className="font-mono text-[10px] text-slate-500 mt-1 max-w-lg">
              Dynamic adaptive cascades have prevented an estimated 10.4 Metric Tons of CO₂ from entering the local atmosphere by shortening average queuing wait thresholds by 37.1% over the past 5 observation dates.
            </p>
          </div>
        </div>
        <button 
          onClick={() => handleExport("pdf")}
          className="p-2.5 px-5 bg-emerald-500 text-slate-950 font-display font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition cursor-pointer whitespace-nowrap"
        >
          Download Environmental PDF
        </button>
      </div>

    </div>
  );
}
