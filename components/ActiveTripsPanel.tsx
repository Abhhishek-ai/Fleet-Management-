"use client";

import { Trip } from "@/lib/trip-context";
import { shipments, Shipment } from "@/lib/mock-data/shipments";
import { vehicles, Vehicle } from "@/lib/mock-data/vehicles";
import { Navigation, Clock, Truck } from "lucide-react";

interface ActiveTripsPanelProps {
  trips: Trip[];
  selectedVehicleId: string | null;
  onSelectVehicle: (id: string) => void;
}

export default function ActiveTripsPanel({
  trips,
  selectedVehicleId,
  onSelectVehicle,
}: ActiveTripsPanelProps) {
  // Helper to map vehicle to shipment details
  const getShipmentDetails = (shipmentId: string | null): Shipment | undefined => {
    if (!shipmentId) return undefined;
    return shipments.find((s) => s.id === shipmentId);
  };

  // Helper to map vehicleId to registration and driver
  const getVehicleDetails = (vehicleId: string): Vehicle | undefined => {
    return vehicles.find((v) => v.id === vehicleId);
  };

  // Calculate progress based on routeIndex (total 16 waypoints: index 0 to 15)
  const getTripProgress = (trip: Trip): { pct: number; eta: string; currentLoc: string } => {
    if (trip.status === "Pickup") {
      return { pct: 0, eta: "Loading Cargo", currentLoc: `${trip.origin} Terminal` };
    }
    
    if (trip.status === "Delivered") {
      return { pct: 100, eta: "Arrived", currentLoc: `${trip.destination} Terminal` };
    }

    const totalWaypoints = 16;
    const progressPct = Math.round((trip.routeIndex / (totalWaypoints - 1)) * 100);
    const waypointsRemaining = totalWaypoints - 1 - trip.routeIndex;
    const etaMins = waypointsRemaining * 2; // 2 min per remaining waypoint

    let etaText = `${etaMins} mins`;
    if (etaMins > 60) {
      const hrs = Math.floor(etaMins / 60);
      const mins = etaMins % 60;
      etaText = `${hrs}h ${mins}m`;
    }

    // Determine approximate current city location based on routeIndex
    let currentLoc = "En-Route";
    if (trip.routeIndex <= 3) currentLoc = "Near Bilara";
    else if (trip.routeIndex <= 5) currentLoc = "Near Ajmer";
    else if (trip.routeIndex <= 7) currentLoc = "Near Kishangarh";
    else if (trip.routeIndex <= 9) currentLoc = "Jaipur Area";
    else if (trip.routeIndex <= 11) currentLoc = "Near Kotputli";
    else if (trip.routeIndex <= 13) currentLoc = "Near Dharuhera";
    else currentLoc = "Gurgaon NCR";

    return {
      pct: progressPct,
      eta: etaText,
      currentLoc,
    };
  };

  return (
    <div className="w-full h-full bg-card-bg border border-card-border flex flex-col select-none">
      {/* Panel Header */}
      <div className="h-11 border-b border-card-border px-4 flex items-center justify-between bg-[#0A0F1D]/50 shrink-0">
        <div className="flex items-center gap-2">
          <Navigation className="w-4 h-4 text-blue-400" />
          <h2 className="text-xs font-bold font-mono tracking-wider text-slate-200 uppercase">
            Active Trips Grid ({trips.length})
          </h2>
        </div>
        <div className="text-[10px] font-mono text-slate-500">
          REAL-TIME TELEMETRY
        </div>
      </div>

      {/* Trips list */}
      <div className="flex-1 overflow-y-auto divide-y divide-card-border">
        {trips.length === 0 ? (
          <div className="h-full flex items-center justify-center p-6 text-slate-500 font-mono text-xs">
            NO ACTIVE TRIPS RECORDED
          </div>
        ) : (
          trips.map((trip) => {
            const shipment = getShipmentDetails(trip.shipmentId);
            const vehicle = getVehicleDetails(trip.vehicleId);
            const { pct, eta, currentLoc } = getTripProgress(trip);
            const isSelected = selectedVehicleId === trip.vehicleId;

            // Status Badge Color coding
            let statusColor = "text-blue-400 border-blue-800/40 bg-blue-950/30";
            if (trip.status === "Pickup") {
              statusColor = "text-amber-400 border-amber-800/40 bg-amber-950/30";
            } else if (trip.status === "Delivered") {
              statusColor = "text-emerald-400 border-emerald-800/40 bg-emerald-950/30";
            }

            return (
              <div
                key={trip.id}
                onClick={() => onSelectVehicle(trip.vehicleId)}
                className={`p-4 transition-all duration-150 cursor-pointer flex flex-col gap-3 group select-none ${
                  isSelected
                    ? "bg-blue-950/10 border-l-2 border-blue-500"
                    : "hover:bg-slate-900/30 border-l-2 border-transparent"
                }`}
              >
                {/* Vehicle and Shipment Header */}
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold font-mono text-slate-200 group-hover:text-blue-400 transition-colors">
                        {trip.vehicleId}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {vehicle?.registrationNumber || "RJ19XX1234"}
                      </span>
                    </div>
                    <div className="text-[10px] font-sans text-slate-400 mt-0.5">
                      Driver: <span className="text-slate-300 font-medium">{vehicle?.currentDriver || "Unassigned"}</span>
                    </div>
                  </div>
                  
                  {/* Shipment Status Tag */}
                  <div className="flex flex-col items-end gap-1">
                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 border ${statusColor}`}>
                      {trip.status}
                    </span>
                    <span className="text-[8px] font-mono text-slate-500 uppercase">
                      ID: {trip.id} // {shipment?.priority || "HIGH"} PRIORITY
                    </span>
                  </div>
                </div>

                {/* Logistics Route Details */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex-1">
                    <span className="text-slate-500 text-[10px] font-mono block uppercase">Origin</span>
                    <span className="text-slate-300 font-semibold">{trip.origin}</span>
                  </div>
                  
                  <div className="flex flex-col items-center px-4 flex-1 text-center">
                    <div className="w-full border-t border-dashed border-card-border relative my-1.5">
                      <Truck className={`w-3 h-3 text-blue-500 absolute -top-1.5 left-[calc(50%-6px)] bg-card-bg px-0.5 ${
                        trip.status === "In Transit" ? "animate-pulse" : ""
                      }`} />
                    </div>
                    <span className="text-[9px] font-mono text-blue-400 uppercase tracking-widest leading-none">
                      {currentLoc}
                    </span>
                  </div>

                  <div className="flex-1 text-right">
                    <span className="text-slate-500 text-[10px] font-mono block uppercase">Destination</span>
                    <span className="text-slate-300 font-semibold">{trip.destination}</span>
                  </div>
                </div>

                {/* Progress bar and ETA details */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <div className="flex items-center gap-1 text-slate-400">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>ETA:</span>
                      <span className="text-slate-200 font-bold">{eta}</span>
                    </div>
                    <div className="text-slate-400">
                      <span>LOAD: </span>
                      <span className="text-slate-200">{shipment?.weightTons || 12.0} TONS</span>
                    </div>
                  </div>

                  {/* Progress Line */}
                  <div className="w-full h-1 bg-[#090D16] border border-card-border relative">
                    <div
                      className="h-full bg-blue-500 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[8px] font-mono text-slate-600">
                    <span>{pct}% COMPLETE</span>
                    <span>CORRIDOR LINK</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
