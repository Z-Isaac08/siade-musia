import { useState, useMemo } from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAlerts, type Alert } from '../stores/useAlerts';

export default function AlertsPage() {
  const { alerts, resolveAlert } = useAlerts();
  const [severityFilter, setSeverityFilter] = useState<Alert['level'] | 'ALL'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<Alert['category'] | 'ALL'>('ALL');

  const filteredAlerts = useMemo(() => {
    return alerts.filter(a => {
      const matchSeverity = severityFilter === 'ALL' || a.level === severityFilter;
      const matchCategory = categoryFilter === 'ALL' || a.category === categoryFilter;
      return matchSeverity && matchCategory;
    });
  }, [alerts, severityFilter, categoryFilter]);

  return (
    <div className="space-y-6">
      {/* 📟 Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-display font-bold text-white tracking-tight uppercase">
            Journal des <span className="text-cyber-cyan">Incidents</span>
          </h2>
          <p className="text-xs text-slate-500 font-display uppercase tracking-widest mt-1">
            Traçabilité complète des alertes // SIADE-V1.0
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* 🛡️ Category Filter */}
          <div className="flex bg-black/40 border border-white/5 rounded-cyber p-1">
            {['ALL', 'SECURITY', 'HEALTH'].map(c => (
              <button
                key={c}
                onClick={() => setCategoryFilter(c as any)}
                className={`
                  px-3 py-1 rounded-cyber text-[9px] font-display font-bold uppercase tracking-widest transition-all
                  ${categoryFilter === c ? 'bg-cyber-cyan/20 text-cyber-cyan' : 'text-slate-500 hover:text-slate-300'}
                `}
              >
                {c === 'ALL' ? 'Tout' : c === 'SECURITY' ? 'Sécurité' : 'Santé'}
              </button>
            ))}
          </div>

          {/* 🧬 Severity Filter Tab */}
          <div className="flex bg-slate-900 border border-white/5 rounded-cyber p-1">
            {['ALL', 'CRITICAL', 'ERROR', 'WARNING', 'INFO'].map(s => (
              <button
                key={s}
                onClick={() => setSeverityFilter(s as any)}
                className={`
                  px-4 py-1.5 rounded-cyber text-[10px] font-display font-bold uppercase tracking-wider transition-all
                  ${
                    severityFilter === s
                      ? 'bg-white/10 text-white shadow-lg'
                      : 'text-slate-500 hover:text-slate-300'
                  }
                `}
              >
                {s === 'ALL' ? 'Tous Niveaux' : s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 📊 Alerts Table */}
      <div className="bg-slate-900/50 border border-white/5 rounded-cyber overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/5 bg-black/20 text-[10px] font-display font-black text-slate-500 uppercase tracking-widest">
              <th className="px-6 py-4">Status / Catégorie</th>
              <th className="px-6 py-4">Sévérité</th>
              <th className="px-6 py-4">Unité / Source</th>
              <th className="px-6 py-4">Description Incident</th>
              <th className="px-6 py-4">Horodatage</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredAlerts.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-12 text-center text-slate-600 font-display uppercase tracking-widest text-xs font-black"
                >
                  Aucun incident enregistré dans cette catégorie.
                </td>
              </tr>
            ) : (
              filteredAlerts.map(alert => (
                <motion.tr
                  key={alert.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-white/5 transition-colors group text-xs text-slate-300"
                >
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      {alert.is_resolved ? (
                        <div className="flex items-center gap-2 text-emerald-500">
                          <CheckCircle2 size={12} />
                          <span className="text-[8px] font-bold uppercase">Résolu</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-cyber-cyan animate-pulse">
                          <Activity size={12} className="animate-spin duration-[4s]" />
                          <span className="text-[8px] font-bold uppercase">Actif</span>
                        </div>
                      )}
                      <div className="text-[9px] text-slate-500 font-display font-black uppercase flex items-center gap-1">
                         {alert.category === 'SECURITY' ? <ShieldAlert size={10} className="text-cyber-cyan" /> : <Info size={10} className="text-slate-500" />}
                         {alert.category}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <SeverityBadge severity={alert.level} />
                  </td>
                  <td className="px-6 py-4 font-display font-black text-white">{alert.robot_id}</td>
                  <td className="px-6 py-4 italic font-medium leading-relaxed">{alert.message}</td>
                  <td className="px-6 py-4 text-slate-500 font-mono">
                    {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {!alert.is_resolved && (
                      <button
                        onClick={() => resolveAlert(alert.id)}
                        className="px-3 py-1 bg-cyber-cyan/10 border border-cyber-cyan/20 text-cyber-cyan rounded-cyber hover:bg-cyber-cyan/20 transition-all font-display text-[9px] font-bold uppercase"
                      >
                        Acquitter
                      </button>
                    )}
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SeverityBadge({ severity }: { severity: Alert['level'] }) {
  const config = {
    CRITICAL: { icon: ShieldAlert, color: 'text-rose-500 bg-rose-500/10 border-rose-500/20' },
    ERROR: { icon: AlertTriangle, color: 'text-orange-500 bg-orange-500/10 border-orange-500/20' },
    WARNING: { icon: AlertTriangle, color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' },
    INFO: { icon: Info, color: 'text-sky-500 bg-sky-500/10 border-sky-500/20' },
  }[severity];

  const Icon = config.icon;

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-cyber border ${config.color}`}
    >
      <Icon size={12} />
      <span className="text-[9px] font-display font-bold uppercase tracking-wider">{severity}</span>
    </div>
  );
}

function Activity({ size, className }: { size: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  );
}
