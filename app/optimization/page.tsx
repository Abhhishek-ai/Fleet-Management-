"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { shipments as initialShipments } from "@/lib/mock-data/shipments";
import { vehicles as initialVehicles } from "@/lib/mock-data/vehicles";
import { runOptimization, OptimizationResult } from "@/lib/optimization";
import { useRouter } from "next/navigation";
import { useTrips } from "@/lib/trip-context";
import {
  Cpu,
  Play,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  TrendingDown,
  TrendingUp,
  Coins,
  Package,
  Truck,
  UserCheck,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  Info
} from "lucide-react";

export default function OptimizationCenter() {
  const router = useRouter();
  const { dispatchTrips } = useTrips();
  const [objective, setObjective] = useState<"Balanced" | "Lowest Cost" | "Fastest" | "Eco">("Balanced");
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [progressStep, setProgressStep] = useState(0);
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [expandedShipments, setExpandedShipments] = useState<Record<string, boolean>>({});
  const [showDispatchModal, setShowDispatchModal] = useState(false);

  // Compute top section metrics
  const pendingCount = initialShipments.filter((s) => s.status === "Pending Allocation").length;
  const availableCount = initialVehicles.filter((v) => v.status === "Available").length;
  const availableDrivers = 10; // Hardcoded per requirement

  // Loading status messages
  const loadingMessages = [
    "FILTERING PENDING SHIPMENT ALLOCATIONS...",
    "SCANNING AVAILABLE MOTOR VEHICLE COORDINATES...",
    "EVALUATING ROUTE CONSOLIDATION COMBINATIONS...",
    "RUNNING DETERMINISTIC SCORING MATRIX...",
    "OPTIMIZATION MATRICES SUCCESSFULLY SOLVED."
  ];

  // Rotate through loading messages during optimization
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isOptimizing) {
      setProgressStep(0);
      interval = setInterval(() => {
        setProgressStep((prev) => {
          if (prev < loadingMessages.length - 1) {
            return prev + 1;
          } else {
            clearInterval(interval);
            setIsOptimizing(false);
            // Run the actual optimization logic and store results
            const optResult = runOptimization(initialShipments, initialVehicles, objective);
            setResult(optResult);
            return prev;
          }
        });
      }, 350); // total ~1.4 seconds fake delay
    }
    return () => clearInterval(interval);
  }, [isOptimizing]);

  const handleStartOptimization = () => {
    setResult(null);
    setExpandedShipments({});
    setIsOptimizing(true);
  };

  const toggleExpand = (shipmentId: string) => {
    setExpandedShipments((prev) => ({
      ...prev,
      [shipmentId]: !prev[shipmentId],
    }));
  };

  const formatINR = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Page Title / Subheader */}
      <div className="flex flex-col gap-1 border-b border-card-border pb-4 select-none">
        <h2 className="text-xl font-bold font-mono tracking-wider text-slate-100 uppercase flex items-center gap-2">
          <Cpu className="w-5 h-5 text-blue-500" />
          Optimization Center
        </h2>
        <p className="text-xs text-slate-500 font-sans">
          Coordinate resource assignments, consolidate payloads, and compute lowest-cost corridor dispatches dynamically.
        </p>
      </div>

      {/* Top section: KPI State Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 select-none">
        <div className="bg-card-bg border border-card-border p-4 flex items-center gap-4">
          <div className="h-10 w-10 border border-amber-500/20 bg-amber-950/20 flex items-center justify-center text-amber-500">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase block tracking-wider">
              Pending Shipments
            </span>
            <span className="text-2xl font-bold font-mono-num text-amber-400">
              {pendingCount}
            </span>
          </div>
        </div>

        <div className="bg-card-bg border border-card-border p-4 flex items-center gap-4">
          <div className="h-10 w-10 border border-emerald-500/20 bg-emerald-950/20 flex items-center justify-center text-emerald-500">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase block tracking-wider">
              Available Vehicles
            </span>
            <span className="text-2xl font-bold font-mono-num text-emerald-400">
              {availableCount}
            </span>
          </div>
        </div>

        <div className="bg-card-bg border border-card-border p-4 flex items-center gap-4">
          <div className="h-10 w-10 border border-blue-500/20 bg-blue-950/20 flex items-center justify-center text-blue-500">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase block tracking-wider">
              Available Drivers
            </span>
            <span className="text-2xl font-bold font-mono-num text-blue-400">
              {availableDrivers}
            </span>
          </div>
        </div>
      </div>

      {/* Objective Selector & Run Trigger */}
      <div className="bg-card-bg border border-card-border p-6 space-y-6">
        <div className="space-y-3">
          <h3 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider block select-none">
            Choose Solver Optimization Objective
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {(["Balanced", "Lowest Cost", "Fastest", "Eco"] as const).map((opt) => (
              <button
                key={opt}
                onClick={() => !isOptimizing && setObjective(opt)}
                className={`text-left p-4 border transition-all duration-150 relative select-none rounded-none group ${
                  objective === opt
                    ? "bg-blue-950/15 border-blue-500 text-slate-100"
                    : "bg-[#090D17]/40 border-card-border text-slate-500 hover:border-slate-800 hover:text-slate-400"
                } ${isOptimizing ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
              >
                <div className="text-xs font-bold font-mono uppercase tracking-wide">
                  {opt}
                </div>
                <div className="text-[10px] font-sans mt-2 leading-relaxed">
                  {opt === "Balanced" && "Default optimization balance of costs, transit speeds, and empty miles."}
                  {opt === "Lowest Cost" && "Consolidate maximum loads and assign closest fuel-saving vehicles."}
                  {opt === "Fastest" && "Minimize empty positioning transit km and favor express highway paths."}
                  {opt === "Eco" && "Prioritize Electric Vans / CNG fleets and minimize carbon emissions."}
                </div>
                {objective === opt && (
                  <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-blue-400" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Action Button & Loading Status */}
        <div className="flex flex-col items-center justify-between gap-4 pt-4 border-t border-slate-900 sm:flex-row">
          <div className="flex items-center gap-2 select-none">
            <Info className="w-4 h-4 text-slate-600 shrink-0" />
            <span className="text-[10px] font-sans text-slate-500 leading-normal">
              Optimizer uses current GPS locations and capacity loads to construct assignments. No backend queries are run.
            </span>
          </div>

          <button
            onClick={handleStartOptimization}
            disabled={isOptimizing}
            className={`w-full sm:w-auto px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 rounded-none transition-all select-none ${
              isOptimizing
                ? "bg-[#090D16] border border-card-border text-slate-500 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-500 text-slate-100 hover:shadow-lg cursor-pointer"
            }`}
          >
            <Play className={`w-4 h-4 ${isOptimizing ? "animate-spin text-slate-600" : ""}`} />
            {isOptimizing ? "Solving Matrix..." : "Run Optimization"}
          </button>
        </div>
      </div>

      {/* Solver Running Loader View */}
      <AnimatePresence>
        {isOptimizing && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-card-bg border border-card-border p-8 flex flex-col items-center justify-center gap-4 text-center min-h-[220px]"
          >
            {/* Spinning Radar Loading Icon */}
            <div className="relative w-12 h-12 flex items-center justify-center">
              <div className="absolute w-full h-full border-2 border-dashed border-blue-500/20 rounded-full animate-spin duration-7000" />
              <div className="absolute w-8 h-8 border-2 border-blue-500/40 rounded-full animate-ping duration-1500" />
              <Cpu className="w-5 h-5 text-blue-500" />
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-mono tracking-widest text-slate-500 uppercase">
                SOLVER ENGINE PROCESSOR ACTIVE
              </div>
              <div className="text-xs font-mono font-bold text-blue-400 tracking-wider">
                {loadingMessages[progressStep]}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Optimization Results Panel */}
      <AnimatePresence>
        {result && !isOptimizing && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Headline Statistics bar */}
            <div className="bg-[#0A0F1D]/80 border border-card-border px-6 py-3 font-mono text-[10px] text-slate-400 flex flex-wrap gap-x-8 gap-y-2 uppercase select-none items-center">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                Shipments Analyzed: <strong className="text-slate-200">{result.shipmentsAnalyzed}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                Vehicles Considered: <strong className="text-slate-200">{result.vehiclesConsidered}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                Feasible Combinations: <strong className="text-slate-200">{result.feasibleCombinations}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Loads Consolidated: <strong className="text-emerald-400">{result.loadsConsolidated}</strong>
              </span>
            </div>

            {/* Savings and Before vs After comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Savings Card */}
              <div className="bg-card-bg border border-card-border p-6 flex flex-col justify-between items-center text-center gap-4 select-none lg:col-span-1">
                <div className="space-y-1">
                  <Sparkles className="w-6 h-6 text-emerald-400 mx-auto" />
                  <h3 className="text-xs font-bold font-mono text-slate-500 uppercase tracking-widest">
                    ESTIMATED ROUTE SAVINGS
                  </h3>
                </div>
                <div className="space-y-1">
                  <span className="text-4xl font-bold font-mono-num text-emerald-400 tracking-tight">
                    {formatINR(result.estimatedSavingsINR)}
                  </span>
                  <div className="text-[10px] font-sans text-slate-500">
                    Reduced empty transit miles & load matching consolidation
                  </div>
                </div>
                <div className="w-full bg-emerald-950/10 border border-emerald-900/40 p-2.5 text-[9px] font-mono text-emerald-400 uppercase tracking-wider">
                  Objective Assigned: {objective}
                </div>
              </div>

              {/* Comparison Widget */}
              <div className="bg-card-bg border border-card-border p-6 lg:col-span-2 select-none space-y-4">
                <h3 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider border-b border-slate-900 pb-2">
                  Operational Metrics Comparison
                </h3>

                <div className="grid grid-cols-5 gap-4 items-center font-mono text-xs text-slate-500">
                  <div className="col-span-2">METRIC</div>
                  <div className="text-center">BEFORE</div>
                  <div className="text-center text-slate-400">AFTER</div>
                  <div className="text-right">DELTA</div>
                </div>

                <div className="space-y-3.5 pt-1">
                  {/* Fleet Utilization */}
                  <div className="grid grid-cols-5 gap-4 items-center">
                    <div className="col-span-2 text-xs font-bold text-slate-300">Fleet Utilization %</div>
                    <div className="text-center font-mono-num text-xs text-slate-500">{result.before.utilization}%</div>
                    <div className="text-center font-mono-num text-xs font-bold text-emerald-400">{result.after.utilization}%</div>
                    <div className="text-right font-mono text-[10px] font-bold text-emerald-400 flex items-center justify-end gap-1">
                      <TrendingUp className="w-3.5 h-3.5" />
                      +{result.after.utilization - result.before.utilization}%
                    </div>
                  </div>

                  {/* Empty Kilometers */}
                  <div className="grid grid-cols-5 gap-4 items-center">
                    <div className="col-span-2 text-xs font-bold text-slate-300">Empty Positioning (Km)</div>
                    <div className="text-center font-mono-num text-xs text-slate-500">{result.before.emptyKm} km</div>
                    <div className="text-center font-mono-num text-xs font-bold text-emerald-400">{result.after.emptyKm} km</div>
                    <div className="text-right font-mono text-[10px] font-bold text-emerald-400 flex items-center justify-end gap-1">
                      <TrendingDown className="w-3.5 h-3.5" />
                      -{Math.round(((result.before.emptyKm - result.after.emptyKm) / result.before.emptyKm) * 100)}%
                    </div>
                  </div>

                  {/* Cost */}
                  <div className="grid grid-cols-5 gap-4 items-center">
                    <div className="col-span-2 text-xs font-bold text-slate-300">Transit Budget</div>
                    <div className="text-center font-mono-num text-xs text-slate-500">{formatINR(result.before.estimatedCost)}</div>
                    <div className="text-center font-mono-num text-xs font-bold text-emerald-400">{formatINR(result.after.estimatedCost)}</div>
                    <div className="text-right font-mono text-[10px] font-bold text-emerald-400 flex items-center justify-end gap-1">
                      <TrendingDown className="w-3.5 h-3.5" />
                      -{Math.round(((result.before.estimatedCost - result.after.estimatedCost) / result.before.estimatedCost) * 100)}%
                    </div>
                  </div>

                  {/* Vehicles Used */}
                  <div className="grid grid-cols-5 gap-4 items-center">
                    <div className="col-span-2 text-xs font-bold text-slate-300">Vehicles Dispatched</div>
                    <div className="text-center font-mono-num text-xs text-slate-500">{result.before.vehiclesUsed} units</div>
                    <div className="text-center font-mono-num text-xs font-bold text-emerald-400">{result.after.vehiclesUsed} units</div>
                    <div className="text-right font-mono text-[10px] font-bold text-emerald-400 flex items-center justify-end gap-1">
                      <TrendingDown className="w-3.5 h-3.5" />
                      -{(result.before.vehiclesUsed - result.after.vehiclesUsed)} units
                    </div>
                  </div>

                  {/* Late Shipments */}
                  <div className="grid grid-cols-5 gap-4 items-center">
                    <div className="col-span-2 text-xs font-bold text-slate-300">Estimated Late SLA</div>
                    <div className="text-center font-mono-num text-xs text-slate-500">{result.before.lateShipments} delays</div>
                    <div className="text-center font-mono-num text-xs font-bold text-emerald-400">{result.after.lateShipments} delays</div>
                    <div className="text-right font-mono text-[10px] font-bold text-emerald-400 flex items-center justify-end gap-1">
                      <TrendingDown className="w-3.5 h-3.5" />
                      -{result.before.lateShipments}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Assignments List */}
            <div className="bg-card-bg border border-card-border flex flex-col">
              {/* Header */}
              <div className="h-11 border-b border-card-border px-4 flex items-center bg-[#0A0F1D]/50 justify-between select-none">
                <span className="text-xs font-bold font-mono tracking-wider text-slate-200 uppercase">
                  Proposed Allocation Assignments ({result.assignments.length})
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  DETERMINISTIC ASSIGNMENT RESULTS
                </span>
              </div>

              {/* Rows */}
              <div className="divide-y divide-card-border">
                {result.assignments.map((assignment) => {
                  const isExpanded = !!expandedShipments[assignment.shipmentId];
                  const shipment = initialShipments.find((s) => s.id === assignment.shipmentId);
                  const vehicle = initialVehicles.find((v) => v.id === assignment.vehicleId);

                  return (
                    <div key={assignment.shipmentId} className="flex flex-col">
                      {/* Top main assignment summary */}
                      <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        {/* Shipment Info */}
                        <div className="flex items-center gap-4">
                          <div className="text-xs font-bold font-mono text-blue-400 bg-blue-950/20 px-2 py-0.5 border border-blue-900/40">
                            {assignment.shipmentId}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-200">
                              {shipment?.customerName}
                            </div>
                            <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1.5 mt-0.5 select-none">
                              <span>{shipment?.origin}</span>
                              <ArrowRight className="w-3 h-3 text-slate-600" />
                              <span>{shipment?.destination}</span>
                              <span className="text-slate-600">|</span>
                              <span>{shipment?.weightTons} Tons</span>
                            </div>
                          </div>
                        </div>

                        {/* Mapping Vector */}
                        <div className="hidden md:flex items-center justify-center px-4 select-none">
                          <span className="text-[10px] font-mono text-slate-500 uppercase bg-[#090D16] px-2 py-0.5 border border-card-border flex items-center gap-2">
                            <span>MATCH VEC</span>
                            <ArrowRight className="w-3.5 h-3.5 text-blue-500" />
                          </span>
                        </div>

                        {/* Allocated Vehicle */}
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <div className="text-xs font-bold text-slate-200 font-mono">
                              {assignment.vehicleId}
                            </div>
                            <div className="text-[10px] font-mono text-slate-400 mt-0.5 select-none">
                              {vehicle?.registrationNumber} ({vehicle?.type})
                            </div>
                          </div>
                          <div className="h-8 w-8 border border-emerald-500/20 bg-emerald-950/20 flex items-center justify-center text-emerald-400 font-bold font-mono text-xs select-none">
                            OK
                          </div>
                        </div>

                        {/* Expansion Trigger */}
                        <div className="flex items-center">
                          <button
                            onClick={() => toggleExpand(assignment.shipmentId)}
                            className="w-full md:w-auto px-3 py-1.5 border border-card-border bg-[#090D17]/40 hover:bg-[#0E1424] text-[10px] font-mono text-slate-400 flex items-center justify-center gap-1 cursor-pointer select-none"
                          >
                            <span>Decision Logs</span>
                            {isExpanded ? (
                              <ChevronUp className="w-3 h-3 text-slate-500" />
                            ) : (
                              <ChevronDown className="w-3 h-3 text-slate-500" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Expandable Decision Logs Checkboxes */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden bg-[#070A11]/60 border-t border-card-border"
                          >
                            <div className="p-4 pl-8 space-y-2 font-mono text-[10.5px]">
                              <div className="text-slate-500 uppercase tracking-widest text-[9px] mb-2 font-bold select-none">
                                MATCH DECISION LOGS / CONSTRAINTS CHECKLIST:
                              </div>
                              {assignment.reasons.map((reason, index) => (
                                <div key={index} className="flex items-start gap-2.5 text-slate-300">
                                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                                  <span>{reason}</span>
                                </div>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Final Action: Dispatch Trigger */}
            <div className="pt-4 flex justify-end">
              <button
                onClick={() => {
                  if (result) {
                    dispatchTrips(result.assignments);
                    setShowDispatchModal(true);
                  }
                }}
                className="w-full sm:w-auto px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-slate-100 font-mono text-xs font-bold uppercase tracking-widest cursor-pointer hover:shadow-lg transition-all"
              >
                Approve & Dispatch Allocation
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Dispatch Modal */}
      <AnimatePresence>
        {showDispatchModal && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm select-none">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-card-bg border border-card-border max-w-md w-full p-6 space-y-6"
            >
              <div className="flex items-center gap-3 border-b border-card-border pb-3 text-emerald-400">
                <Check className="w-6 h-6 border border-emerald-500/30 bg-emerald-950/20 p-0.5 rounded-full" />
                <h4 className="text-sm font-bold font-mono tracking-wider uppercase">
                  Dispatch Protocols Success
                </h4>
              </div>

              <p className="text-xs text-slate-300 font-sans leading-relaxed">
                Optimization assignments have been written into the live telemetry queue. <strong className="text-emerald-400 font-mono-num">{result?.assignments.length} trips</strong> have been successfully dispatched in <strong className="text-amber-400">"Pickup"</strong> status and assigned to their respective units.
              </p>

              <div className="bg-[#070A11] border border-card-border p-3 font-mono text-[9px] text-slate-500">
                INFO: Live telemetry is now tracing coordinate paths. Active vehicles are loading and will begin moving in transit shortly.
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => {
                    setShowDispatchModal(false);
                    router.push("/trips");
                  }}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-slate-100 font-mono text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                >
                  Acknowledge & Route to Active Feed
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
