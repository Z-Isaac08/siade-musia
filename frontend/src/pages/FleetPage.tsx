import { motion } from 'framer-motion';
import { Bot, RefreshCw, Search, Settings, Wifi } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useRobots } from '../stores/useRobots';

/**
 * 📦 FleetPage - PGC Force Management
 * A high-tech repository of all registered surveillance units.
 * Features health status tracking, battery analytics, and maintenance filtering.
 */
export default function FleetPage() {
  const { robots, fetchRobots, isLoading } = useRobots();

  useEffect(() => {
    fetchRobots();
  }, [fetchRobots]);

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* 🚀 Header Section */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-3xl font-display font-black text-white uppercase tracking-tighter italic">
            GESTION DE <span className="text-cyber-cyan">FLOTTE</span>
          </h2>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-display font-bold">
            Protocol SIADE-V1 // Unit Repository
          </p>
        </div>
        <div className="flex gap-4">
          <div className="hidden md:block w-64">
            <Input placeholder="Rechercher unité (MS-...)" icon={<Search size={14} />} />
          </div>
          <Button variant="outline" size="sm" onClick={() => fetchRobots()} isLoading={isLoading}>
            <RefreshCw size={14} className="mr-2" />
            Sync
          </Button>
        </div>
      </div>

      {/* 📊 Fleet Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard label="Unités Totales" value={robots.length} sub="Synchronized" />
        <StatCard
          label="En Ligne"
          value={robots.filter(r => r.status === 'active').length}
          sub="Operational"
          color="text-cyber-cyan"
        />
        <StatCard
          label="Maintenances"
          value={robots.filter(r => r.status === 'maintenance').length}
          sub="Offline"
          color="text-amber-500"
        />
        <StatCard
          label="Batterie Moyenne"
          value={`${Math.round(robots.reduce((a, b) => a + b.battery_level, 0) / (robots.length || 1))}%`}
          sub="Fleet Health"
        />
      </div>

      {/* 🧾 Fleet Registry (Table) */}
      <div className="glass rounded-cyber overflow-hidden border border-white/5 bg-slate-900/20">
        <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
          <h3 className="text-[10px] uppercase font-display font-black tracking-widest text-slate-400">
            Registre Actif
          </h3>
          <span className="text-[8px] text-slate-600 uppercase tracking-tighter italic">
            V1.0.2 System Database
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-black/10">
                <th className="p-4 text-[9px] uppercase font-black text-slate-500 tracking-widest">
                  Identifiant
                </th>
                <th className="p-4 text-[9px] uppercase font-black text-slate-500 tracking-widest">
                  Modèle / Type
                </th>
                <th className="p-4 text-[9px] uppercase font-black text-slate-500 tracking-widest">
                  Status Protocole
                </th>
                <th className="p-4 text-[9px] uppercase font-black text-slate-500 tracking-widest">
                  Énergie
                </th>
                <th className="p-4 text-[9px] uppercase font-black text-slate-500 tracking-widest">
                  Lien Télémétrie
                </th>
                <th className="p-4 text-[9px] uppercase font-black text-slate-500 tracking-widest">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {robots.map(robot => (
                <motion.tr
                  key={robot.id}
                  whileHover={{ backgroundColor: 'rgba(255,255,255,0.02)' }}
                  className="group transition-colors"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white/5 rounded border border-white/5 text-cyber-cyan group-hover:cyber-glow transition-all">
                        <Bot size={16} />
                      </div>
                      <div>
                        <p className="text-xs font-display font-black text-white">{robot.id}</p>
                        <p className="text-[9px] text-slate-500 uppercase">{robot.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <p className="text-[10px] text-slate-400 font-mono italic">{robot.model}</p>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-1.5 h-1.5 rounded-full ${robot.status === 'active' ? 'bg-cyber-cyan animate-pulse' : 'bg-slate-600'}`}
                      />
                      <span
                        className={`text-[10px] font-black uppercase tracking-wider ${robot.status === 'active' ? 'text-cyber-cyan' : 'text-slate-500'}`}
                      >
                        {robot.status}
                      </span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden border border-white/5">
                        <div
                          className={`h-full ${robot.battery_level < 20 ? 'bg-red-500' : 'bg-cyber-cyan'}`}
                          style={{ width: `${robot.battery_level}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-slate-300">
                        {robot.battery_level}%
                      </span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2 text-slate-500">
                      <Wifi
                        size={12}
                        className={robot.status === 'active' ? 'text-emerald-500' : ''}
                      />
                      <span className="text-[9px] uppercase font-bold tracking-tighter">
                        SEC_LINK_STABLE
                      </span>
                    </div>
                  </td>
                  <td className="p-4">
                    <button className="p-2 text-slate-500 hover:text-white hover:bg-white/5 rounded transition-all">
                      <Settings size={14} />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, color = 'text-white' }: any) {
  return (
    <div className="glass p-4 rounded-cyber border-white/5 space-y-1 bg-linear-to-br from-white/2 to-transparent">
      <p className="text-[9px] uppercase font-display font-black text-slate-500 tracking-widest">
        {label}
      </p>
      <p className={`text-2xl font-display font-black tracking-tighter italic ${color}`}>{value}</p>
      <p className="text-[8px] text-slate-600 uppercase tracking-wider">{sub}</p>
    </div>
  );
}
