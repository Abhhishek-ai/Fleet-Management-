"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { routePolyline } from "./mock-data/route-polyline";
import { shipments } from "./mock-data/shipments";
import { vehicles } from "./mock-data/vehicles";

// Generate detour path (bypass around Jaipur/NCR corridor)
export const alternateRoutePolyline: [number, number][] = routePolyline.map((coords, idx) => {
  // Offset waypoints between index 5 (Ajmer) and index 13 (Dharuhera) to visually display detour
  if (idx >= 5 && idx <= 13) {
    return [coords[0] + 0.18, coords[1] - 0.22] as [number, number];
  }
  return coords;
});

export interface Trip {
  id: string;
  shipmentId: string;
  vehicleId: string;
  origin: string;
  destination: string;
  status: "Pickup" | "In Transit" | "Delivered";
  currentPosition: [number, number];
  routeIndex: number;
  startedAt: number;
  
  // Extended telemetry details (Phase 4)
  riskLevel: "Normal" | "At Risk" | "High Risk";
  originalETA: string; // HH:MM format
  currentETA: string;  // HH:MM format
  deliveryDeadline: string; // HH:MM format
  alternateRouteAvailable: boolean;
  isPaused: boolean;
  useAlternatePath: boolean;
}

export interface Alert {
  id: string;
  tripId: string;
  vehicleId: string;
  type: "delay" | "deviation" | "breakdown";
  message: string;
  predictedDelayMinutes: number;
  createdAt: number;
  resolved: boolean;
  alternateCost?: number;     // INR
  alternateETADelta?: number; // Minutes saved
}

interface TripContextType {
  trips: Trip[];
  alerts: Alert[];
  dispatchTrips: (assignments: { shipmentId: string; vehicleId: string }[]) => void;
  triggerDisruption: (tripId: string) => void;
  approveReroute: (alertId: string) => void;
  resetTrips: () => void;
}

const TripContext = createContext<TripContextType | undefined>(undefined);

// Helper to format time strings
const formatTimeOffset = (minsOffset: number) => {
  const d = new Date();
  d.setMinutes(d.getMinutes() + minsOffset);
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
};

export function TripProvider({ children }: { children: React.ReactNode }) {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);

  // Telemetry Engine Interval to advance vehicle positions over time
  useEffect(() => {
    const interval = setInterval(() => {
      setTrips((prevTrips) => {
        let changed = false;
        
        const nextTrips = prevTrips.map((trip) => {
          // If paused, don't advance coordinates
          if (trip.isPaused) {
            return trip;
          }

          // Use appropriate polyline source
          const polySource = trip.useAlternatePath ? alternateRoutePolyline : routePolyline;

          // 1. Pickup state transition
          if (trip.status === "Pickup") {
            const elapsed = Date.now() - trip.startedAt;
            if (elapsed >= 2000) {
              changed = true;
              return {
                ...trip,
                status: "In Transit" as const,
                routeIndex: 0,
                currentPosition: polySource[0],
              };
            }
            return trip;
          }

          // 2. In Transit state
          if (trip.status === "In Transit") {
            const nextIndex = trip.routeIndex + 1;
            
            if (nextIndex >= polySource.length) {
              changed = true;
              return {
                ...trip,
                status: "Delivered" as const,
                routeIndex: polySource.length - 1,
                currentPosition: polySource[polySource.length - 1],
              };
            } else {
              changed = true;
              return {
                ...trip,
                routeIndex: nextIndex,
                currentPosition: polySource[nextIndex],
              };
            }
          }

          return trip;
        });

        return changed ? nextTrips : prevTrips;
      });
    }, 800); // Ticks every 800ms

    return () => clearInterval(interval);
  }, []);

  const dispatchTrips = (assignments: { shipmentId: string; vehicleId: string }[]) => {
    const timeNow = Date.now();
    
    const newTrips: Trip[] = assignments.map((assign, index) => {
      const shipment = shipments.find((s) => s.id === assign.shipmentId);
      const origin = shipment ? shipment.origin : "Jodhpur";
      const destination = shipment ? shipment.destination : "Delhi";

      // SLA Timing: 32 mins to traverse 16 waypoints. Set SLA deadline at 40 mins
      const originalETA = formatTimeOffset(32);
      const deliveryDeadline = formatTimeOffset(40);

      return {
        id: `TRIP-${2040 + trips.length + index + 1}`,
        shipmentId: assign.shipmentId,
        vehicleId: assign.vehicleId,
        origin,
        destination,
        status: "Pickup" as const,
        currentPosition: routePolyline[0],
        routeIndex: 0,
        startedAt: timeNow,
        riskLevel: "Normal",
        originalETA,
        currentETA: originalETA,
        deliveryDeadline,
        alternateRouteAvailable: false,
        isPaused: false,
        useAlternatePath: false,
      };
    });

    setTrips((prev) => [...prev, ...newTrips]);
  };

  // Trigger Highway Blockage Disruption (Presenter Controlled)
  const triggerDisruption = (tripId: string) => {
    setTrips((prevTrips) =>
      prevTrips.map((trip) => {
        if (trip.id !== tripId) return trip;
        
        // Calculate delayed ETA (add 95 minutes delay)
        // Original mins remaining = (16 - routeIndex) * 2
        const minsRemaining = (16 - trip.routeIndex) * 2;
        const delayedETA = formatTimeOffset(minsRemaining + 95);

        return {
          ...trip,
          isPaused: true,
          riskLevel: "High Risk",
          currentETA: delayedETA,
        };
      })
    );

    // Look up details for Alert message
    const targetTrip = trips.find((t) => t.id === tripId);
    const vehicleId = targetTrip ? targetTrip.vehicleId : "Unknown";

    const alertId = `ALT-${100 + alerts.length + 1}`;
    const newAlert: Alert = {
      id: alertId,
      tripId,
      vehicleId,
      type: "delay",
      message: `Unit ${vehicleId} is stationary. Heavy highway blockages detected near Jaipur Bypass corridor (NH-48). Engine idle exceeded threshold.`,
      predictedDelayMinutes: 95,
      createdAt: Date.now(),
      resolved: false,
    };

    setAlerts((prev) => [newAlert, ...prev]);

    // Simulate 2 seconds diagnostic routing delay
    setTimeout(() => {
      // 1. Enable Rerouting option on the trip
      setTrips((prevTrips) =>
        prevTrips.map((t) => (t.id === tripId ? { ...t, alternateRouteAvailable: true } : t))
      );
      
      // 2. Append recommendation factors to the Alert
      setAlerts((prevAlerts) =>
        prevAlerts.map((a) =>
          a.id === alertId
            ? { ...a, alternateCost: 350, alternateETADelta: 30 } // saves 30 minutes, cost +₹350
            : a
        )
      );
    }, 2000);
  };

  // Approve Reroute suggestion
  const approveReroute = (alertId: string) => {
    const alert = alerts.find((a) => a.id === alertId);
    if (!alert) return;

    // Update alert status
    setAlerts((prevAlerts) =>
      prevAlerts.map((a) => (a.id === alertId ? { ...a, resolved: true } : a))
    );

    // Update trip details
    setTrips((prevTrips) =>
      prevTrips.map((trip) => {
        if (trip.id !== alert.tripId) return trip;

        // Calculate improved ETA: subtract the saved 30 minutes
        const currentMinsRemaining = (16 - trip.routeIndex) * 2;
        const improvedETA = formatTimeOffset(currentMinsRemaining + 95 - 30); // saves 30 mins

        return {
          ...trip,
          riskLevel: "Normal",
          isPaused: false,
          useAlternatePath: true,
          alternateRouteAvailable: false,
          currentETA: improvedETA,
        };
      })
    );
  };

  const resetTrips = () => {
    setTrips([]);
    setAlerts([]);
  };

  return (
    <TripContext.Provider
      value={{
        trips,
        alerts,
        dispatchTrips,
        triggerDisruption,
        approveReroute,
        resetTrips,
      }}
    >
      {children}
    </TripContext.Provider>
  );
}

export function useTrips() {
  const context = useContext(TripContext);
  if (!context) {
    throw new Error("useTrips must be used within a TripProvider");
  }
  return context;
}
