"use client";

import { useState } from "react";
import { useTrips } from "@/lib/trip-context";
import { shipments } from "@/lib/mock-data/shipments";
import { vehicles } from "@/lib/mock-data/vehicles";
import { Search, MapPin, Truck, Check, Calendar, Clock, User } from "lucide-react";

export default function CustomerTrackingPage() {
  const { trips } = useTrips();
  const [searchId, setSearchId] = useState("SH-1042"); // Pre-filled default
  const [shipmentId, setShipmentId] = useState("SH-1042");

  // Lookup the shipment in mock shipments or context trips
  const currentShipment = shipments.find((s) => s.id === shipmentId);
  const activeTrip = trips.find((t) => t.shipmentId === shipmentId);

  // Determine current status & progress metrics
  let status: "Pending Allocation" | "Pickup" | "In Transit" | "Delivered" = "Pending Allocation";
  let eta = "Awaiting dispatch allocation";
  let vehicleReg = "Unassigned";
  let driverAssigned = false;
  let origin = currentShipment?.origin || "Jodhpur";
  let destination = currentShipment?.destination || "Delhi";
  let weight = currentShipment?.weightTons || 8.5;

  if (activeTrip) {
    status = activeTrip.status;
    
    // Calculate current ETA text
    const totalWaypoints = 16;
    const remainingMins = (totalWaypoints - 1 - activeTrip.routeIndex) * 2;
    
    if (activeTrip.status === "Pickup") {
      eta = "Stationed (Loading cargo)";
    } else if (activeTrip.status === "Delivered") {
      eta = "Delivered (Arrived)";
    } else {
      eta = activeTrip.currentETA || `${remainingMins} mins`;
    }

    const vehicle = vehicles.find((v) => v.id === activeTrip.vehicleId);
    vehicleReg = vehicle?.registrationNumber || "RJ19XX1234";
    driverAssigned = !!vehicle?.currentDriver;
  } else if (currentShipment) {
    // If not in context trips, fall back to initial shipment status
    status = currentShipment.status === "Vehicle Assigned" ? "Pickup" : currentShipment.status;
    
    if (status === "In Transit") {
      eta = "18:30 (Scheduled)";
      vehicleReg = "RJ19GA2002";
      driverAssigned = true;
    } else if (status === "Delivered") {
      eta = "Delivered (Arrived)";
      vehicleReg = "RJ19GA1001";
      driverAssigned = true;
    }
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchId.trim()) {
      setShipmentId(searchId.trim().toUpperCase());
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-slate-50 text-slate-800 p-4 md:p-8 flex flex-col items-center justify-start select-none">
      {/* Tracker Main Card */}
      <div className="w-full max-w-2xl bg-white border border-slate-200 shadow-sm p-6 md:p-8 space-y-6">
        
        {/* Customer Header */}
        <div className="border-b border-slate-100 pb-4 text-center sm:text-left">
          <span className="text-[10px] font-mono font-bold tracking-widest text-blue-600 uppercase block mb-1">
            Smart Fleet OS // Courier Track & Trace
          </span>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 font-sans">
            Track Your Shipment
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Check live shipment status, vehicle assignments, and delivery schedules.
          </p>
        </div>

        {/* Search input form */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Enter Shipment ID (e.g. SH-1042)"
              className="w-full pl-10 pr-4 py-3 bg-slate-100 border border-slate-200 text-slate-800 text-xs rounded-none focus:outline-none focus:border-blue-500 font-mono transition-colors"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold uppercase tracking-wider rounded-none cursor-pointer transition-colors"
          >
            Track
          </button>
        </form>

        {/* Suggestion Help */}
        <div className="text-[10px] font-sans text-slate-400 flex items-center gap-1.5 select-none -mt-3">
          <span>Suggest:</span>
          <button 
            type="button" 
            onClick={() => { setSearchId("SH-1042"); setShipmentId("SH-1042"); }}
            className="font-mono text-blue-600 hover:underline cursor-pointer"
          >
            SH-1042
          </button>
          <span>|</span>
          <button 
            type="button" 
            onClick={() => { setSearchId("SH-1047"); setShipmentId("SH-1047"); }}
            className="font-mono text-blue-600 hover:underline cursor-pointer"
          >
            SH-1047
          </button>
          <span>(Consolidated)</span>
        </div>

        {/* Result Info Card */}
        {currentShipment ? (
          <div className="space-y-6 pt-4 border-t border-slate-100">
            {/* Header info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase">Shipment ID</span>
                <div className="text-sm font-bold font-mono text-slate-900">{shipmentId}</div>
              </div>

              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase">Customer Profile</span>
                <div className="text-xs font-semibold text-slate-700 font-sans">{currentShipment.customerName}</div>
              </div>

              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase">Current Status</span>
                <div className="mt-0.5">
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 border ${
                    status === "Delivered"
                      ? "text-emerald-600 bg-emerald-50 border-emerald-200"
                      : status === "In Transit"
                      ? "text-blue-600 bg-blue-50 border-blue-200"
                      : status === "Pickup"
                      ? "text-amber-600 bg-amber-50 border-amber-200"
                      : "text-slate-500 bg-slate-100 border-slate-200"
                  }`}>
                    {status === "Pickup" ? "LOADING" : status.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            {/* Stepper Progress Bar */}
            <div className="py-2">
              <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-2.5">
                <span className={status !== "Pending Allocation" ? "text-blue-600 font-bold" : ""}>1. REGISTRATION</span>
                <span className={(status === "In Transit" || status === "Delivered") ? "text-blue-600 font-bold" : ""}>2. IN TRANSIT</span>
                <span className={status === "Delivered" ? "text-emerald-600 font-bold" : ""}>3. ARRIVED</span>
              </div>
              
              {/* Stepper line */}
              <div className="w-full h-1.5 bg-slate-200 relative rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-500 rounded-full"
                  style={{
                    width:
                      status === "Delivered"
                        ? "100%"
                        : status === "In Transit"
                        ? "50%"
                        : status === "Pickup"
                        ? "15%"
                        : "0%",
                  }}
                />
              </div>
            </div>

            {/* Stepper details checklist */}
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className={`h-5 w-5 rounded-full flex items-center justify-center shrink-0 text-white ${
                  status !== "Pending Allocation" ? "bg-blue-600" : "bg-slate-200"
                }`}>
                  <Check className="w-3 h-3" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Cargo Loaded & Cleared</h4>
                  <p className="text-[10px] text-slate-400 font-sans mt-0.5">
                    Shipment loaded at {origin} terminal. Weight verified: {weight} Tons.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className={`h-5 w-5 rounded-full flex items-center justify-center shrink-0 text-white ${
                  (status === "In Transit" || status === "Delivered") ? "bg-blue-600" : "bg-slate-200"
                }`}>
                  <Check className="w-3 h-3" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Dispatch Transit</h4>
                  <p className="text-[10px] text-slate-400 font-sans mt-0.5">
                    Route coordinates tracing Jodhpur ➔ Delhi corridor.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className={`h-5 w-5 rounded-full flex items-center justify-center shrink-0 text-white ${
                  status === "Delivered" ? "bg-emerald-600" : "bg-slate-200"
                }`}>
                  <Check className="w-3 h-3" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Corridor Arrival</h4>
                  <p className="text-[10px] text-slate-400 font-sans mt-0.5">
                    Offloaded at {destination} final terminal facility.
                  </p>
                </div>
              </div>
            </div>

            {/* Logistics Stepper details row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 border border-slate-200/60 p-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <span className="text-[9px] font-mono text-slate-400 uppercase block">ETA Schedule</span>
                  <span className="text-xs font-bold text-slate-700 font-mono-num">{eta}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <span className="text-[9px] font-mono text-slate-400 uppercase block">Vehicle Unit</span>
                  <span className="text-xs font-bold text-slate-700 font-mono">{vehicleReg}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <span className="text-[9px] font-mono text-slate-400 uppercase block">Crew Cleared</span>
                  <span className="text-xs font-bold text-slate-700">
                    {driverAssigned ? "✓ Yes (Active)" : "Pending"}
                  </span>
                </div>
              </div>
            </div>

          </div>
        ) : (
          <div className="border border-red-200 bg-red-50 text-red-700 p-6 text-center font-mono text-xs select-none">
            ERROR: SHIPMENT ID "{shipmentId}" NOT FOUND IN TELEMETRY DATABASE
          </div>
        )}
      </div>
    </div>
  );
}
