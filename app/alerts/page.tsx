"use client";

import { useState } from "react";
import { useTrips, Alert } from "@/lib/trip-context";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  TrendingDown,
  Navigation,
  Loader2,
  Trash2,
  MapPin,
  Clock,
  Coins
} from "lucide-react";

const formatTimeOffset = (minsOffset: number) => {
  const d = new Date();
  d.setMinutes(d.getMinutes() + minsOffset);
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
};

export default function AlertsPage() {
  const { alerts, trips, approveReroute, resetTrips } = useTrips();
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const unresolved = alerts.filter((a) => !a.resolved);
  const resolved = alerts.filter((a) => a.resolved);

  const handleApproveReroute = (alert: Alert) => {
    approveReroute(alert.id);
    
    // Find the saved eta offset details if any
    const minsSaved = alert.alternateETADelta || 30;
    setSuccessToast(`Reroute Approved! Unit ${alert.vehicleId} bypassed blockage. ETA improved by ${minsSaved} mins.`);
    
    setTimeout(() => {
      setSuccessToast(null);
    }, 4000);
  };

  const getAlertIcon = (type: Alert["type"]) => {
    switch (type) {
      case "delay":
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case "deviation":
        return <Navigation className="w-5 h-5 text-amber-500" />;
      case "breakdown":
        return <Loader2 className="w-5 h-5 text-red-600 animate-spin" />;
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto select-none">
      {/* Title */}
      <div className="flex flex-col gap-1 border-b border-card-border pb-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-bold font-mono tracking-wider text-slate-100 uppercase flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-500 animate-pulse" />
            Alerts & Disruption Desk
          </h2>
          <p className="text-xs text-slate-500 font-sans mt-0.5">
            Monitor corridor exceptions, delay forecasts, and execute re-optimization bypass dispatches.
          </p>
        </div>
        
        {/* Reset tool for presenters */}
        {(unresolved.length > 0 || resolved.length > 0) && (
          <button
            onClick={resetTrips}
            className="mt-3 md:mt-0 px-3 py-1.5 border border-dashed border-red-900/60 bg-red-950/20 hover:bg-red-950/40 text-[10px] font-mono text-red-400 flex items-center justify-center gap-1.5 cursor-pointer rounded-none"
            title="Reset active simulation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            RESET TELEMETRY SIMULATOR
          </button>
        )}
      </div>

      {/* Success Notification Toast */}
      <AnimatePresence>
        {successToast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-emerald-950/30 border border-emerald-500/40 text-emerald-400 p-4 font-mono text-xs flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Unresolved Exceptions Section */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest block select-none">
          Active exceptions ({unresolved.length})
        </h3>

        {unresolved.length === 0 ? (
          <div className="border border-card-border bg-[#0B0F19]/40 p-12 text-center text-slate-500 font-mono text-xs select-none">
            NOMINAL STATE: NO ACTIVE INCIDENTS REPORTED
          </div>
        ) : (
          <div className="space-y-4">
            {unresolved.map((alert) => {
              const trip = trips.find((t) => t.id === alert.tripId);
              const hasRecommendation = alert.alternateCost !== undefined;

              return (
                <div
                  key={alert.id}
                  className="bg-card-bg border border-card-border border-l-4 border-l-red-500 p-5 flex flex-col gap-4"
                >
                  {/* Alert Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex gap-3">
                      <div className="h-9 w-9 border border-red-500/20 bg-red-950/20 flex items-center justify-center shrink-0">
                        {getAlertIcon(alert.type)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold font-mono text-slate-200">
                            EXCEPTION ON {alert.tripId}
                          </span>
                          <span className="text-[9px] font-mono px-1 py-0.2 bg-red-950/40 text-red-400 border border-red-900/30 uppercase font-semibold">
                            CRITICAL
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 mt-1.5 leading-relaxed font-sans">
                          {alert.message}
                        </p>
                      </div>
                    </div>
                    <span className="text-[9px] font-mono text-slate-500 tracking-wider">
                      ID: {alert.id}
                    </span>
                  </div>

                  {/* Prediction Warning Box */}
                  <div className="bg-red-950/10 border border-red-900/30 p-3 flex items-start gap-2.5 select-none">
                    <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-bold text-red-400 uppercase tracking-wide block">
                        Impact Forecast Warning
                      </span>
                      <span className="text-[10.5px] font-sans text-slate-300 block leading-relaxed">
                        Predicted delay of <strong className="font-mono-num">{alert.predictedDelayMinutes} minutes</strong>. 
                        Target delivery SLA ({trip?.deliveryDeadline}) will be violated (predicted arrival: {trip?.currentETA}).
                      </span>
                    </div>
                  </div>

                  {/* Recommendation / Reroute Action */}
                  <div className="pt-2 border-t border-slate-900 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    {/* Alternate Options Details */}
                    {!hasRecommendation ? (
                      <div className="flex items-center gap-2 text-blue-400 font-mono text-[10px] animate-pulse">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>COMPUTING SYSTEM DETOUR OPTIMIZATION ROUTE...</span>
                      </div>
                    ) : (
                      <div className="space-y-1 flex-1">
                        <span className="text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-widest block select-none">
                          ⚡ RECOMMENDED BYPASS DETOUR FOUND
                        </span>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-mono text-slate-400">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-500" />
                            New ETA: <strong className="text-slate-200">{formatTimeOffset((16 - (trip?.routeIndex || 0)) * 2 + 65)}</strong> (Saves {alert.alternateETADelta}m)
                          </span>
                          <span className="flex items-center gap-1">
                            <Coins className="w-3 h-3 text-slate-500" />
                            Additional toll/transit cost: <strong className="text-emerald-400">₹{alert.alternateCost}</strong>
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 sm:justify-end shrink-0">
                      <button
                        onClick={() => handleApproveReroute(alert)}
                        disabled={!hasRecommendation}
                        className={`px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-wider rounded-none select-none transition-all duration-150 cursor-pointer ${
                          hasRecommendation
                            ? "bg-emerald-600 hover:bg-emerald-500 text-slate-100"
                            : "bg-[#090D16] border border-card-border text-slate-600 cursor-not-allowed"
                        }`}
                      >
                        Approve Reroute
                      </button>
                      <button
                        disabled={!hasRecommendation}
                        className="px-4 py-2 border border-card-border bg-[#090D17]/40 hover:bg-slate-900/60 font-mono text-[10px] text-slate-400 uppercase cursor-pointer rounded-none"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Resolved exceptions (collapsible / greyed) */}
      <AnimatePresence>
        {resolved.length > 0 && (
          <div className="pt-6 space-y-4">
            <h3 className="text-xs font-bold font-mono text-slate-500 uppercase tracking-widest block select-none">
              Resolved exceptions ({resolved.length})
            </h3>
            
            <div className="space-y-3 opacity-40">
              {resolved.map((alert) => (
                <div
                  key={alert.id}
                  className="bg-card-bg border border-card-border p-4 flex items-center justify-between text-slate-400"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <div className="font-mono text-xs font-bold uppercase">
                      {alert.id} // TRIP {alert.tripId} RESOLVED
                    </div>
                  </div>
                  <span className="text-[10px] font-sans text-slate-500">
                    Bypass reroute deployed successfully.
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
