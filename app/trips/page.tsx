"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useTrips } from "@/lib/trip-context";
import ActiveTripsPanel from "@/components/ActiveTripsPanel";
import { Compass, Sparkles } from "lucide-react";

// Dynamically import FleetMap with SSR disabled to prevent Leaflet window compilation errors
const FleetMap = dynamic(() => import("@/components/FleetMap"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full min-h-[450px] bg-card-bg border border-card-border flex items-center justify-center font-mono text-xs text-slate-500">
      LOADING TACTICAL FEED MAP...
    </div>
  ),
});

export default function ActiveTripsPage() {
  const { trips, triggerDisruption } = useTrips();
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);

  // Compute metrics from trips context
  const activeCount = trips.filter((t) => t.status === "In Transit").length;
  const pickupCount = trips.filter((t) => t.status === "Pickup").length;
  const deliveredCount = trips.filter((t) => t.status === "Delivered").length;
  const atRiskCount = trips.filter((t) => t.riskLevel !== "Normal").length;

  const inTransitTrips = trips.filter((t) => t.status === "In Transit");

  return (
    <div className="space-y-6">
      {/* Page Title / Subheader */}
      <div className="flex flex-col gap-1 border-b border-card-border pb-4 select-none">
        <h2 className="text-xl font-bold font-mono tracking-wider text-slate-100 uppercase flex items-center gap-2">
          <Compass className="w-5 h-5 text-blue-500" />
          Active Telemetry Feeds
        </h2>
        <p className="text-xs text-slate-500 font-sans">
          Real-time GPS mapping & corridor transit logs for dispatched shipment dispatches.
        </p>
      </div>

      {/* Presenter Demo Controls Panel */}
      <div className="border border-dashed border-red-500/30 bg-red-950/5 p-4 rounded-none select-none">
        <div className="flex items-center gap-2 text-red-400 font-mono text-[10px] font-bold uppercase tracking-wider mb-1.5">
          <span>⚠️ Presenter Simulation Toolkit (Highway Blockage Injection)</span>
        </div>
        <p className="text-[10px] text-slate-400 font-sans mb-3 leading-relaxed">
          Use these controls to inject real-time highway blockages near the Jaipur bypass to test the system's pro-active rerouting alert engine.
        </p>
        <div className="flex flex-wrap gap-3">
          {inTransitTrips.length === 0 ? (
            <span className="text-[10px] font-mono text-slate-500 italic">
              No active dispatches currently "In Transit". Dispatch dispatches from the Optimization Center first to activate simulation triggers.
            </span>
          ) : (
            inTransitTrips.map((trip) => (
              <div
                key={trip.id}
                className="flex items-center gap-3 bg-[#0B0F19] border border-card-border px-3 py-2 text-xs"
              >
                <span className="font-mono text-slate-300 font-bold">
                  {trip.id} ({trip.vehicleId})
                </span>
                <button
                  onClick={() => triggerDisruption(trip.id)}
                  disabled={trip.riskLevel === "High Risk"}
                  className={`px-3 py-1 font-mono text-[9px] uppercase font-bold tracking-wider border rounded-none transition-all duration-150 cursor-pointer ${
                    trip.riskLevel === "High Risk"
                      ? "border-red-900/40 bg-red-950/20 text-red-500/60 cursor-not-allowed"
                      : "border-red-500/40 bg-red-950/30 text-red-400 hover:bg-red-500 hover:text-white"
                  }`}
                >
                  {trip.riskLevel === "High Risk" ? "Blockage Active" : "Trigger Highway Blockage"}
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 select-none">
        {/* In Transit */}
        <div className="bg-card-bg border border-card-border border-l-4 border-l-blue-500 p-4 flex flex-col justify-between h-20">
          <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider">
            In Transit
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono-num text-blue-400">
              {activeCount}
            </span>
            <span className="text-[9px] font-mono text-blue-500 animate-pulse">MOVING COORDS</span>
          </div>
        </div>

        {/* Pickup Buffer */}
        <div className="bg-card-bg border border-card-border border-l-4 border-l-amber-500 p-4 flex flex-col justify-between h-20">
          <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider">
            Pickup / Loading
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono-num text-amber-400">
              {pickupCount}
            </span>
            <span className="text-[9px] font-mono text-amber-500">CARGO LOADING</span>
          </div>
        </div>

        {/* Delivered */}
        <div className="bg-card-bg border border-card-border border-l-4 border-l-emerald-500 p-4 flex flex-col justify-between h-20">
          <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider">
            Delivered SLA
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono-num text-emerald-400">
              {deliveredCount}
            </span>
            <span className="text-[9px] font-mono text-emerald-500 font-semibold">ARRIVED CLOSED</span>
          </div>
        </div>

        {/* At Risk */}
        <div className="bg-card-bg border border-card-border border-l-4 border-l-red-500 p-4 flex flex-col justify-between h-20">
          <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider">
            Disruptions / At Risk
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono-num text-red-400">
              {atRiskCount}
            </span>
            <span className="text-[9px] font-mono text-red-500">CRITICAL REPORTED</span>
          </div>
        </div>
      </div>

      {/* Main Grid Splits: Map (60%) and Telemetry (40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Tactical Map */}
        <div className="lg:col-span-3 h-[500px] flex flex-col bg-card-bg border border-card-border">
          <div className="h-11 border-b border-card-border px-4 flex items-center justify-between bg-[#0A0F1D]/50 select-none">
            <span className="text-xs font-bold font-mono tracking-wider text-slate-200 uppercase">
              TACTICAL RADAR POSITIONING MAP
            </span>
            <div className="flex items-center gap-4 text-[10px] font-mono text-slate-500">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                <span>PICKUP</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-blue-500" />
                <span>TRANSIT</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span>DELIV</span>
              </div>
            </div>
          </div>
          <div className="flex-1 overflow-hidden">
            <FleetMap
              selectedVehicleId={selectedVehicleId}
              onSelectVehicle={setSelectedVehicleId}
            />
          </div>
        </div>

        {/* Trips Telemetry Panel */}
        <div className="lg:col-span-2 h-[500px] overflow-hidden">
          <ActiveTripsPanel
            trips={trips}
            selectedVehicleId={selectedVehicleId}
            onSelectVehicle={setSelectedVehicleId}
          />
        </div>
      </div>
    </div>
  );
}
