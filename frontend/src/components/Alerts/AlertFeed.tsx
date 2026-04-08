import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ShieldCheck, Cpu } from 'lucide-react';
import { useAlerts, type Alert } from '../../stores/useAlerts';

/**
 * AlertFeed - PGC Incident Monitoring (Categorized)
 * Color-coded by severity + Categorized by icon (SECURITY vs HEALTH).
 */
export default function AlertFeed() {
  const { alerts, isLoading, resolveAlert } = useAlerts();

  if (isLoading && alerts.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 border border-white/5 bg-black/10 rounded">
        <div className="w-4 h-4 border-2 border-slate-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-3 max-h-[300px] overflow-auto pr-2 scrollbar-hide">
      <AnimatePresence mode="popLayout">
        {alerts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center h-32 text-slate-600 text-[10px] uppercase font-black tracking-widest border border-dashed border-white/5 rounded"
          >
            <CheckCircle2 size={24} className="mb-2 opacity-20" />
            Aucun incident actif
          </motion.div>
        ) : (
          alerts.map(alert => (
            <motion.div
              key={alert.id}
              layout
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className={`
                group relative p-3 rounded-cyber border flex items-start gap-3 transition-all
                ${getAlertStyles(alert.level)}
              `}
            >
              <div className="mt-0.5 shrink-0">{getCategoryIcon(alert)}</div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 overflow-hidden mb-0.5">
                  <span className="text-[10px] font-display font-black uppercase tracking-widest text-white/90 truncate">
                    {alert.robot_id} <span className="text-white/30 px-1">//</span> 
                    <span className={alert.category === 'SECURITY' ? 'text-cyber-cyan' : 'text-slate-500'}>
                      {alert.category}
                    </span>
                  </span>
                  <span className="text-[8px] text-white/50 uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity">
                    {new Date(alert.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-white/80 line-clamp-2">
                  {alert.message}
                </p>
              </div>

              <button
                onClick={() => resolveAlert(alert.id)}
                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/10 rounded transition-all text-white/40 hover:text-white"
                title="Acquitter l'alerte"
              >
                <CheckCircle2 size={14} />
              </button>
            </motion.div>
          ))
        )}
      </AnimatePresence>
    </div>
  );
}

function getCategoryIcon(alert: Alert) {
  const isSecurity = alert.category === 'SECURITY';
  const Icon = isSecurity ? ShieldCheck : Cpu;
  const colorClass = isSecurity 
    ? (alert.level === 'CRITICAL' ? 'text-cyber-red' : 'text-cyber-cyan')
    : 'text-slate-400';

  return <Icon size={16} className={colorClass} />;
}

function getAlertStyles(level: string) {
  switch (level) {
    case 'CRITICAL':
      return 'bg-red-500/10 border-red-500/20 shadow-[inset_0_0_10px_rgba(239,68,68,0.1)]';
    case 'ERROR':
      return 'bg-orange-500/10 border-orange-500/20';
    case 'WARNING':
      return 'bg-amber-400/10 border-amber-400/20';
    default:
      return 'bg-cyan-400/10 border-cyan-400/20';
  }
}

