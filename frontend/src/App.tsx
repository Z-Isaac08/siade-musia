import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router';
import { Zap, ShieldAlert } from 'lucide-react';
import { AuthGuard } from './components/Auth/AuthGuard';
import DashboardLayout from './layouts/DashboardLayout';
import LoginPage from './pages/LoginPage';
import Blueprint2D from './components/Map/Blueprint2D';
import AlertFeed from './components/Alerts/AlertFeed';
import FleetPage from './pages/FleetPage';
import AlertsPage from './pages/AlertsPage';
import { useRobots } from './stores/useRobots';
import { useAlerts } from './stores/useAlerts';
import { cn } from './components/ui/Button';

import { useWebSocket } from './hooks/useWebSocket';

/**
 * 🛰️ Dashboard Overview (Version Française - WSS Enabled)
 * Le centre de commandement central affichant le plan d'étage en direct
 * et la santé de la flotte en temps réel (Robots + Alertes).
 */
function DashboardOverview() {
  const { robots, fetchRobots, isLoading, selectRobot, selectedRobot } = useRobots();
  const { fetchAlerts } = useAlerts();
  
  // 🛰️ Real-time Hub Activation
  useWebSocket();

  useEffect(() => {
    // 🛰️ Synchronisation Initiale (One-time fetch)
    fetchRobots();
    fetchAlerts();
  }, [fetchRobots, fetchAlerts]);

  return (
    <div className="space-y-6 animate-in fade-in duration-700 h-full flex flex-col">
      {/* 📟 Header Section */}
      <div className="flex items-center justify-between shrink-0">
        <div className="space-y-1">
          <h2 className="text-3xl font-display font-black text-white uppercase tracking-tighter italic">
            CENTRE DE <span className="text-cyber-cyan">SURVEILLANCE</span>
          </h2>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-display font-bold">
            Protocol SIADE-V1 // Couche sécurisée active
          </p>
        </div>
        <div className="text-right glass px-4 py-2 rounded-cyber">
          <p className="text-[8px] text-slate-500 uppercase tracking-widest font-display font-bold">
            Localisation
          </p>
          <p className="text-xs text-cyber-cyan font-display font-black uppercase tracking-widest">
            Alpha-Sector-01 / Datacenter
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        {/* 📐 Live Blueprint: Interactive Datacenter Map */}
        <div className="lg:col-span-2 relative glass rounded-cyber overflow-hidden border border-cyber-cyan/10 h-full">
          <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-cyber-cyan animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
            <span className="text-[10px] font-display font-black text-white uppercase tracking-widest">
              Suivi de l'étage en direct
            </span>
          </div>

          {isLoading && robots.length === 0 ? (
            <div className="h-full flex items-center justify-center bg-brand-900/40">
              <div className="text-center space-y-4">
                <div className="w-12 h-12 border-4 border-cyber-cyan/20 border-t-cyber-cyan rounded-full animate-spin mx-auto" />
                <p className="text-[10px] text-cyber-cyan uppercase font-black tracking-widest">
                  Initialisation Télémétrie...
                </p>
              </div>
            </div>
          ) : (
            <Blueprint2D robots={robots} onRobotClick={r => selectRobot(r)} />
          )}
        </div>

        {/* 🛠️ Side Panels: Details & Alerts */}
        <div className="space-y-6 flex flex-col h-full min-h-0">
          {/* 🤖 Robot Detail Panel */}
          <div className="glass p-6 rounded-cyber space-y-6 shrink-0 transition-all duration-300">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-display font-black text-cyan-400 uppercase tracking-[0.2em]">
                Unité Trackée
              </h3>
              {selectedRobot && (
                <div className="px-2 py-0.5 bg-cyan-400/10 border border-cyan-400/20 rounded text-[9px] text-cyan-400 font-bold uppercase transition-all">
                  Lien Actif
                </div>
              )}
            </div>

            {selectedRobot ? (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/5 rounded-cyber border border-white/5">
                    <Zap
                      size={24}
                      className={
                        selectedRobot.status === 'active' ? 'text-cyber-cyan' : 'text-slate-500'
                      }
                    />
                  </div>
                  <div>
                    <p className="text-xl font-display font-black text-white leading-tight">
                      {selectedRobot.id}
                    </p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest">
                      {selectedRobot.name}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-black/20 rounded border border-white/5">
                    <p className="text-[9px] text-slate-500 uppercase mb-1">Batterie</p>
                    <p className={cn(
                      "text-lg font-display font-bold",
                      selectedRobot.battery_level < 20 ? "text-cyber-red animate-pulse" : "text-white"
                    )}>
                      {selectedRobot.battery_level}%
                    </p>
                  </div>
                  <div className="p-3 bg-black/20 rounded border border-white/5">
                    <p className="text-[9px] text-slate-500 uppercase mb-1">Statut</p>
                    <p className="text-xs font-black uppercase text-cyber-cyan">
                      {selectedRobot.status}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-6 bg-black/10 rounded border border-dashed border-white/5 opacity-50">
                <Zap size={16} className="text-slate-600 mb-2" />
                <p className="text-[9px] text-slate-500 uppercase tracking-widest leading-relaxed">
                  Sélect. unité sur le plan
                </p>
              </div>
            )}
          </div>

          {/* 🚨 Alert Feed Panel */}
          <div className="flex-1 glass p-6 rounded-cyber border border-amber-500/10 flex flex-col min-h-0 overflow-hidden group">
            <div className="flex items-center justify-between mb-4 shrink-0">
              <div className="flex items-center gap-2">
                <ShieldAlert size={14} className="text-amber-500" />
                <h3 className="text-xs font-display font-black text-amber-500 uppercase tracking-widest">
                  Flux Incidents
                </h3>
              </div>
            </div>
            <div className="flex-1 overflow-hidden">
               <AlertFeed />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        {/* 🔐 Territoire Admin & Opérateur */}
        <Route element={<AuthGuard><DashboardLayout /></AuthGuard>}>
          <Route index element={<DashboardOverview />} />
          <Route path="/fleet" element={<FleetPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="/settings" element={<div className="text-white p-8">Paramètres Système...</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
