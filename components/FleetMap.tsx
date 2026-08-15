"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import { vehicles, Vehicle } from "@/lib/mock-data/vehicles";
import { routePolyline } from "@/lib/mock-data/route-polyline";
import { useTrips, Trip, alternateRoutePolyline } from "@/lib/trip-context";

// Map Control Component to programmatically center/pan
function ChangeView({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, zoom, { animate: true, duration: 1.5 });
    }
  }, [center, zoom, map]);
  return null;
}

// Custom DivIcon for static vehicles
const getVehicleMarkerIcon = (status: Vehicle["status"]) => {
  let color = "#10B981"; // Default Available: Green
  let pulseClass = "";

  switch (status) {
    case "Available":
      color = "#10B981";
      break;
    case "On Trip":
      color = "#3B82F6";
      pulseClass = "pulse-blue";
      break;
    case "Idle":
      color = "#F59E0B";
      break;
    case "Maintenance":
      color = "#F97316";
      break;
    case "Offline":
      color = "#EF4444";
      break;
  }

  return L.divIcon({
    className: "custom-div-icon",
    html: `<div class="custom-dot-marker ${pulseClass}" style="background-color: ${color}; width: 12px; height: 12px;"></div>`,
    iconSize: [12, 12],
    iconAnchor: [6, 6],
    popupAnchor: [0, -6],
  });
};

// Custom DivIcon for moving trips
const getTripMarkerIcon = (status: Trip["status"], riskLevel: Trip["riskLevel"]) => {
  let glowColor = "#3B82F6"; // In Transit: Blue
  let pulseClass = "";

  if (status === "Pickup") {
    glowColor = "#F59E0B"; // Pickup: Amber
  } else if (status === "Delivered") {
    glowColor = "#10B981"; // Delivered: Green
  }

  if (riskLevel === "High Risk") {
    glowColor = "#EF4444"; // High Risk: Red
    pulseClass = "pulse-red-critical";
  }

  return L.divIcon({
    className: "moving-trip-marker",
    html: `<div class="moving-trip-glow ${pulseClass}" style="background-color: ${glowColor};"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -9],
  });
};

interface FleetMapProps {
  selectedVehicleId: string | null;
  onSelectVehicle: (id: string) => void;
}

export default function FleetMap({ selectedVehicleId, onSelectVehicle }: FleetMapProps) {
  const [isMounted, setIsMounted] = useState(false);
  const { trips } = useTrips();

  // Internal map positioning state
  const [center, setCenter] = useState<[number, number]>([27.4, 75.2]);
  const [zoom, setZoom] = useState<number>(7);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Update map coordinates when a vehicle/trip is selected
  useEffect(() => {
    if (!selectedVehicleId) return;

    // Check if there is an active moving trip first
    const activeTrip = trips.find((t) => t.vehicleId === selectedVehicleId);
    if (activeTrip) {
      setCenter(activeTrip.currentPosition);
      setZoom(9);
    } else {
      // Find static vehicle
      const staticVehicle = vehicles.find((v) => v.id === selectedVehicleId);
      if (staticVehicle) {
        setCenter([staticVehicle.currentLat, staticVehicle.currentLng]);
        setZoom(9);
      }
    }
  }, [selectedVehicleId, trips]);

  if (!isMounted) {
    return (
      <div className="h-full w-full bg-[#080C14] border border-card-border flex items-center justify-center font-mono text-xs text-slate-500">
        LOADING TACTICAL FEED MAP...
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[450px] relative border border-card-border">
      {/* Map Header Overlay */}
      <div className="absolute top-3 left-3 z-[1000] bg-[#0F1626]/90 border border-card-border px-3 py-1.5 font-mono text-[10px] text-slate-400 pointer-events-none select-none flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
        <span>RADAR SCAN: 15 MOTOR VEHICLES + {trips.length} ACTIVE DISPATCHES</span>
      </div>

      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: "100%", width: "100%" }}
        zoomControl={true}
        attributionControl={false}
      >
        {/* Helper to center view */}
        <ChangeView center={center} zoom={zoom} />

        {/* CartoDB Dark Matter tile layer */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />

        {/* Jodhpur -> Jaipur -> Delhi polyline corridor */}
        <Polyline
          positions={routePolyline}
          pathOptions={{
            color: "#3B82F6",
            weight: 2,
            dashArray: "4, 6",
            opacity: 0.4,
          }}
        />

        {/* Suggested Detour (Amber, before approval) */}
        {trips.some((t) => t.alternateRouteAvailable) && (
          <Polyline
            positions={alternateRoutePolyline}
            pathOptions={{
              color: "#F59E0B",
              weight: 2.5,
              dashArray: "3, 5",
              opacity: 0.8,
            }}
          />
        )}

        {/* Active detoured path (Green, after approval) */}
        {trips.some((t) => t.useAlternatePath) && (
          <Polyline
            positions={alternateRoutePolyline}
            pathOptions={{
              color: "#10B981",
              weight: 2.5,
              dashArray: "4, 4",
              opacity: 0.7,
            }}
          />
        )}

        {/* Render Moving Trip Markers on top */}
        {trips.map((trip) => (
          <Marker
            key={`trip-marker-${trip.id}`}
            position={trip.currentPosition}
            icon={getTripMarkerIcon(trip.status, trip.riskLevel)}
            eventHandlers={{
              click: () => onSelectVehicle(trip.vehicleId),
            }}
          >
            <Popup>
              <div className="font-mono text-xs space-y-2 py-1 select-none">
                <div className="flex items-center justify-between border-b border-card-border pb-1.5 mb-1">
                  <span className="font-bold text-blue-400">{trip.id}</span>
                  <span
                    className="text-[9px] px-1 py-0.2 uppercase border font-semibold"
                    style={{
                      borderColor:
                        trip.status === "Pickup"
                          ? "#F59E0B"
                          : trip.status === "In Transit"
                          ? "#3B82F6"
                          : "#10B981",
                      color:
                        trip.status === "Pickup"
                          ? "#F59E0B"
                          : trip.status === "In Transit"
                          ? "#3B82F6"
                          : "#10B981",
                      backgroundColor:
                        trip.status === "Pickup"
                          ? "rgba(245, 158, 11, 0.1)"
                          : trip.status === "In Transit"
                          ? "rgba(59, 130, 246, 0.1)"
                          : "rgba(16, 185, 129, 0.1)",
                    }}
                  >
                    {trip.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-slate-400">
                  <span>Shipment:</span>
                  <span className="text-slate-300 font-sans">{trip.shipmentId}</span>
                  
                  <span>Vehicle ID:</span>
                  <span className="text-slate-300">{trip.vehicleId}</span>
                  
                  <span>Route:</span>
                  <span className="text-slate-300 font-sans">{trip.origin} ➔ {trip.destination}</span>
                </div>

                <div className="text-[9px] text-slate-500 pt-1 text-right italic font-sans">
                  Coords: {trip.currentPosition[0].toFixed(4)}, {trip.currentPosition[1].toFixed(4)}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Render Static Vehicle Markers */}
        {vehicles.map((vehicle) => (
          <Marker
            key={`vehicle-marker-${vehicle.id}`}
            position={[vehicle.currentLat, vehicle.currentLng]}
            icon={getVehicleMarkerIcon(vehicle.status)}
            eventHandlers={{
              click: () => onSelectVehicle(vehicle.id),
            }}
          >
            <Popup>
              <div className="font-mono text-xs space-y-2 py-1 select-none">
                <div className="flex items-center justify-between border-b border-card-border pb-1.5 mb-1">
                  <span className="font-bold text-slate-200">{vehicle.id} // {vehicle.registrationNumber}</span>
                  <span
                    className="text-[9px] px-1 py-0.2 uppercase border font-semibold"
                    style={{
                      borderColor:
                        vehicle.status === "Available"
                          ? "#10B981"
                          : vehicle.status === "On Trip"
                          ? "#3B82F6"
                          : vehicle.status === "Idle"
                          ? "#F59E0B"
                          : vehicle.status === "Maintenance"
                          ? "#F97316"
                          : "#EF4444",
                      color:
                        vehicle.status === "Available"
                          ? "#10B981"
                          : vehicle.status === "On Trip"
                          ? "#3B82F6"
                          : vehicle.status === "Idle"
                          ? "#F59E0B"
                          : vehicle.status === "Maintenance"
                          ? "#F97316"
                          : "#EF4444",
                      backgroundColor:
                        vehicle.status === "Available"
                          ? "rgba(16, 185, 129, 0.1)"
                          : vehicle.status === "On Trip"
                          ? "rgba(59, 130, 246, 0.1)"
                          : vehicle.status === "Idle"
                          ? "rgba(245, 158, 11, 0.1)"
                          : vehicle.status === "Maintenance"
                          ? "rgba(249, 115, 22, 0.1)"
                          : "rgba(239, 68, 68, 0.1)",
                    }}
                  >
                    {vehicle.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-slate-400">
                  <span>Type:</span>
                  <span className="text-slate-300 font-sans">{vehicle.type} ({vehicle.capacityTons}T)</span>
                  
                  <span>Fuel:</span>
                  <span className="text-slate-300">{vehicle.fuelType}</span>
                  
                  <span>Driver:</span>
                  <span className="text-slate-300 font-sans">{vehicle.currentDriver || "Unassigned"}</span>

                  <span>Shipment ID:</span>
                  <span className="text-blue-400">{vehicle.currentShipmentId || "None"}</span>
                </div>

                <div className="text-[10px] text-slate-500 pt-1 text-right italic font-sans">
                  Coords: {vehicle.currentLat.toFixed(4)}, {vehicle.currentLng.toFixed(4)}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
