"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { vehicles } from "@/lib/mock-data/vehicles";
import ActiveTripsPanel from "@/components/ActiveTripsPanel";
import { AlertCircle, CheckCircle2, TrendingUp, Info } from "lucide-react";

import { useTrips, Trip } from "@/lib/trip-context";
import { shipments } from "@/lib/mock-data/shipments";

// Dynamically import FleetMap with SSR disabled to prevent Leaflet window compilation errors
const FleetMap = dynamic(() => import("@/components/FleetMap"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full min-h-[450px] bg-card-bg border border-card-border flex items-center justify-center font-mono text-xs text-slate-500">
      INITIALIZING RADAR SYSTEM FEED...
    </div>
  ),
});

export default function Dashboard() {
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const { trips } = useTrips();

  // Filter out vehicles that are on trip according to mock data
  const activeTripsVehicles = vehicles.filter((v) => v.status === "On Trip");

  // Map vehicles to Trip format if global context is empty
  const displayTrips: Trip[] = trips.length > 0
    ? trips
    : activeTripsVehicles.map((vehicle, idx) => {
        const shipment = shipments.find((s) => s.id === vehicle.currentShipmentId);
        return {
          id: `TRIP-MOCK-${idx + 1}`,
          shipmentId: vehicle.currentShipmentId || "SH-1041",
          vehicleId: vehicle.id,
          origin: shipment?.origin || "Jodhpur",
          destination: shipment?.destination || "Jaipur",
          status: "In Transit" as const,
          currentPosition: [vehicle.currentLat, vehicle.currentLng] as [number, number],
          routeIndex: idx * 4 + 2, // Arbitrary progress positioning
          startedAt: Date.now(),
          riskLevel: "Normal" as const,
          originalETA: "18:00",
          currentETA: "18:00",
          deliveryDeadline: "18:40",
          alternateRouteAvailable: false,
          isPaused: false,
          useAlternatePath: false,
        };
      });

  // Calculate live KPI metrics
  const totalVehicles = vehicles.length;
  
  // Real active dispatches (In Transit or Pickup) from context or fallback
  const activeTripsCount = trips.length > 0
    ? trips.filter((t) => t.status === "In Transit" || t.status === "Pickup").length
    : activeTripsVehicles.length;

  const availableCount = vehicles.filter((v) => v.status === "Available").length;
  const idleCount = vehicles.filter((v) => v.status === "Idle").length;
  const maintenanceCount = vehicles.filter((v) => v.status === "Maintenance").length;

  const fleetUtilization = Math.round((activeTripsCount / totalVehicles) * 100);
  const onTimeDeliveryRate = 94; // Hardcoded per requirements
  const { alerts } = useTrips();
  const activeAlertsCount = alerts.filter((a) => !a.resolved).length;

  return (
    <div className="space-y-6">
      {/* Top Row: KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {/* Total Vehicles */}
        <div className="bg-card-bg border border-card-border border-l-4 border-l-slate-500 p-4 flex flex-col justify-between h-24">
          <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider">
            Total Fleet Size
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono-num tracking-tight text-slate-100">
              {totalVehicles}
            </span>
            <span className="text-[9px] font-mono text-slate-500">UNIT ACTIVE</span>
          </div>
        </div>

        {/* Active Trips */}
        <div className="bg-card-bg border border-card-border border-l-4 border-l-blue-500 p-4 flex flex-col justify-between h-24">
          <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider">
            Active Trips
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono-num tracking-tight text-blue-400">
              {activeTripsCount}
            </span>
            <span className="text-[9px] font-mono text-blue-500 animate-pulse">LIVE ENGAGED</span>
          </div>
        </div>

        {/* Available Vehicles */}
        <div className="bg-card-bg border border-card-border border-l-4 border-l-emerald-500 p-4 flex flex-col justify-between h-24">
          <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider">
            Available Fleet
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono-num tracking-tight text-emerald-400">
              {availableCount}
            </span>
            <span className="text-[9px] font-mono text-emerald-500">STANDBY READY</span>
          </div>
        </div>

        {/* Idle Vehicles */}
        <div className="bg-card-bg border border-card-border border-l-4 border-l-amber-500 p-4 flex flex-col justify-between h-24">
          <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider">
            Idle Warning
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono-num tracking-tight text-amber-400">
              {idleCount}
            </span>
            <span className="text-[9px] font-mono text-amber-500">UNPRODUCTIVE</span>
          </div>
        </div>

        {/* Maintenance */}
        <div className="bg-card-bg border border-card-border border-l-4 border-l-orange-500 p-4 flex flex-col justify-between h-24 col-span-2 md:col-span-1">
          <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider">
            In Maintenance
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono-num tracking-tight text-orange-400">
              {maintenanceCount}
            </span>
            <span className="text-[9px] font-mono text-orange-500">BAY SERVICING</span>
          </div>
        </div>
      </div>

      {/* Second Row: Secondary Tactical Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Fleet Utilization */}
        <div className="bg-card-bg border border-card-border p-4 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider block">
              Fleet Utilization
            </span>
            <div className="text-xl font-bold font-mono-num text-slate-100 flex items-center gap-2">
              {fleetUtilization}%
              <span className="text-xs font-normal text-slate-500 font-sans">
                ({activeTripsCount} of {totalVehicles} units)
              </span>
            </div>
          </div>
          <TrendingUp className="w-8 h-8 text-blue-500/20" />
        </div>

        {/* On-Time Delivery */}
        <div className="bg-card-bg border border-card-border p-4 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider block">
              On-Time Delivery Rate
            </span>
            <div className="text-xl font-bold font-mono-num text-slate-100 flex items-center gap-2">
              {onTimeDeliveryRate}%
              <span className="text-xs font-normal text-slate-500 font-sans">
                Target: 95.0%
              </span>
            </div>
          </div>
          <CheckCircle2 className="w-8 h-8 text-emerald-500/20" />
        </div>

        {/* Active Alerts */}
        <div className="bg-card-bg border border-card-border p-4 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider block">
              Active Alerts Feed
            </span>
            <div className="text-xl font-bold font-mono-num text-emerald-400 flex items-center gap-2">
              {activeAlertsCount}
              <span className="text-xs font-normal text-slate-500 font-sans">
                No active threats detected
              </span>
            </div>
          </div>
          <AlertCircle className="w-8 h-8 text-emerald-500/20" />
        </div>
      </div>

      {/* Main Section: Map and Active List Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Tactical Live Map (60% width) */}
        <div className="lg:col-span-3 h-[500px] flex flex-col bg-card-bg border border-card-border">
          <div className="h-11 border-b border-card-border px-4 flex items-center justify-between bg-[#0A0F1D]/50">
            <span className="text-xs font-bold font-mono tracking-wider text-slate-200 uppercase">
              RADAR TRACKING FEED
            </span>
            <div className="flex items-center gap-4 text-[10px] font-mono text-slate-500">
              <div className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span>AVBL</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-blue-500" />
                <span>ON TRIP</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                <span>IDLE</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-orange-500" />
                <span>MAINT</span>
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

        {/* Active Trips telemetry panel (40% width) */}
        <div className="lg:col-span-2 h-[500px] overflow-hidden">
          <ActiveTripsPanel
            trips={displayTrips}
            selectedVehicleId={selectedVehicleId}
            onSelectVehicle={setSelectedVehicleId}
          />
        </div>
      </div>
    </div>
  );
}
