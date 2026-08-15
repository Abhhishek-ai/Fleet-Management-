"use client";

import { useEffect, useState } from "react";
import { Server, Zap, AlertTriangle, Wifi } from "lucide-react";

export default function Header() {
  const [time, setTime] = useState<string>("");
  const [date, setDate] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Adjust to IST timezone or local display
      setTime(
        now.toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
      setDate(
        now
          .toLocaleDateString("en-US", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
          .toUpperCase()
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-16 border-b border-card-border bg-[#0B0F19] px-6 flex items-center justify-between shrink-0 select-none">
      {/* Title */}
      <div className="flex items-center gap-4">
        <h1 className="text-sm font-bold tracking-widest text-slate-100 uppercase font-mono">
          Smart Fleet OS // Tactical Dashboard
        </h1>
      </div>

      {/* Telemetry & Time */}
      <div className="flex items-center gap-6">
        {/* System Diagnostics */}
        <div className="hidden md:flex items-center gap-4 border-r border-card-border pr-6">
          <div className="flex items-center gap-1.5">
            <Wifi className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-[10px] font-mono text-slate-500 uppercase">Comms:</span>
            <span className="text-[10px] font-mono text-emerald-400 font-medium">Active</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-[10px] font-mono text-slate-500 uppercase">Optimizer:</span>
            <span className="text-[10px] font-mono text-amber-400 font-medium">Ready</span>
          </div>

          <div className="flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[10px] font-mono text-slate-500 uppercase">Alert Feed:</span>
            <span className="text-[10px] font-mono text-emerald-400 font-medium">Nominal</span>
          </div>
        </div>

        {/* Live Clock */}
        <div className="flex items-center gap-3 font-mono">
          <div className="flex flex-col items-end">
            <span className="text-[9px] text-slate-500 tracking-wider font-light">SYSTEM TIME (IST)</span>
            <span className="text-[10px] text-slate-300 font-medium tracking-wide">
              {date || "15 AUG 2026"}
            </span>
          </div>
          <div className="h-9 w-[90px] border border-card-border bg-[#070A10] flex items-center justify-center text-xs font-bold text-blue-400 tracking-widest font-mono-num">
            {time || "--:--:--"}
          </div>
        </div>
      </div>
    </header>
  );
}
