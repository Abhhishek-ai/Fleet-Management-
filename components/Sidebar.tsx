"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Map,
  Truck,
  Package,
  Cpu,
  Navigation,
  AlertTriangle,
  BarChart3,
  Users,
  Shield,
  Activity
} from "lucide-react";

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  disabled?: boolean;
}

import { useTrips } from "@/lib/trip-context";

export default function Sidebar() {
  const pathname = usePathname();
  const { alerts } = useTrips();
  const unresolvedAlertsCount = alerts.filter((a) => !a.resolved).length;

  const navItems: NavItem[] = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Live Map", href: "/map", icon: Map, disabled: true },
    { name: "Vehicles", href: "/vehicles", icon: Truck, disabled: true },
    { name: "Shipments", href: "/shipments", icon: Package, disabled: true },
    { name: "Optimization Center", href: "/optimization", icon: Cpu },
    { name: "Active Trips", href: "/trips", icon: Navigation },
    { name: "Alerts", href: "/alerts", icon: AlertTriangle },
    { name: "Analytics", href: "/analytics", icon: BarChart3 },
    { name: "Customer Tracking", href: "/track", icon: Users },
  ];

  return (
    <aside className="w-68 border-r border-card-border bg-[#0B0F19] flex flex-col h-screen sticky top-0 shrink-0 select-none">
      {/* Sidebar Header / Logo */}
      <div className="h-16 border-b border-card-border flex items-center px-6 gap-3 shrink-0">
        <div className="h-7 w-7 border border-blue-500/30 flex items-center justify-center bg-blue-950/20 text-blue-400 font-bold text-xs font-mono tracking-tighter">
          SF
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-bold tracking-wider text-slate-100 font-sans uppercase">
            Smart Fleet OS
          </span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">
              Mission Control
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto">
        <div className="px-3 mb-2 text-[10px] font-semibold text-slate-500 uppercase tracking-wider font-mono">
          Operations
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          
          if (item.disabled) {
            return (
              <div
                key={item.name}
                className="flex items-center justify-between px-3 py-2.5 text-xs font-medium text-slate-600 rounded-none border border-transparent cursor-not-allowed select-none group"
                title={`${item.name} (Coming in later phase)`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-slate-700" />
                  <span className="font-sans font-normal tracking-wide text-slate-500">{item.name}</span>
                </div>
                <span className="text-[9px] font-mono px-1 py-0.2 border border-slate-800 bg-slate-900/50 text-slate-600 uppercase font-light">
                  Lock
                </span>
              </div>
            );
          }

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center justify-between px-3 py-2.5 text-xs font-medium transition-all duration-150 border-l-2 rounded-none ${
                isActive
                  ? "bg-blue-950/20 border-blue-500 text-blue-400 font-semibold"
                  : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? "text-blue-400" : "text-slate-400"}`} />
                <span className="font-sans tracking-wide">{item.name}</span>
              </div>
              {item.name === "Alerts" && unresolvedAlertsCount > 0 && (
                <span className="h-4 min-w-4 px-1.5 rounded-full bg-red-600 text-white font-mono text-[9px] font-bold flex items-center justify-center animate-pulse leading-none">
                  {unresolvedAlertsCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Sidebar Footer / System Status */}
      <div className="p-4 border-t border-card-border bg-[#090D17] text-[10px] font-mono text-slate-400 space-y-2 shrink-0">
        <div className="flex justify-between items-center">
          <span className="text-slate-500 uppercase">SYS SECURE</span>
          <div className="flex items-center gap-1 text-emerald-400">
            <Shield className="w-3 h-3" />
            <span>AES-256</span>
          </div>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-500 uppercase">SERVER RT</span>
          <div className="flex items-center gap-1 text-blue-400">
            <Activity className="w-3 h-3" />
            <span>99.98%</span>
          </div>
        </div>
        <div className="pt-2 border-t border-slate-900 text-center text-slate-600 text-[9px]">
          v1.0.0-PROTOTYPE
        </div>
      </div>
    </aside>
  );
}
