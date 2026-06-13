import { AlertCircle, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, StopCircle } from 'lucide-react';
import { useEffect } from 'react';
import { useRobot } from '../stores/useRobot';

export default function RobotPage() {
  const { moveRobot, stopRobot, fetchRobotStatus, getAllRobots, error, isLoading } = useRobot();

  useEffect(() => {
    fetchRobotStatus('musia_001');
  }, [fetchRobotStatus]);

  const robots = getAllRobots();
  const selectedRobot = robots[0];

  const sendCommand = (linear_x: number, angular_z: number) => {
    moveRobot(linear_x, angular_z).catch(console.error);
  };

  const handleStop = () => {
    stopRobot().catch(console.error);
  };

  const isConnected = !error && selectedRobot;

  return (
    <div className="space-y-6 animate-in fade-in duration-700 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <h2 className="text-3xl font-display font-black text-white uppercase tracking-tighter italic">
          TÉLÉOPÉRATION <span className="text-cyber-cyan">MANUELLE</span>
        </h2>
        <div className="flex items-center gap-4">
          <div className="text-right glass px-4 py-2 rounded-cyber">
            <p className="text-[8px] text-slate-500 uppercase tracking-widest font-display font-bold">
              Lien Robot
            </p>
            <p
              className={`text-xs font-display font-black uppercase tracking-widest ${
                isConnected ? 'text-emerald-400' : 'text-cyber-red'
              }`}
            >
              {isConnected ? 'Connecté' : 'Hors Ligne'}
            </p>
          </div>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="glass p-4 rounded-cyber border border-cyber-red/20 bg-cyber-red/5 flex gap-3">
          <AlertCircle size={16} className="text-cyber-red flex-shrink-0 mt-0.5" />
          <p className="text-sm text-cyber-red">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-0">
        {/* Controls */}
        <div className="glass p-8 rounded-cyber flex flex-col items-center justify-center space-y-8 relative overflow-hidden border border-cyber-cyan/10">
          <h3 className="text-sm font-display font-black text-cyber-cyan uppercase tracking-[0.2em] relative z-10">
            Contrôle de Navigation
          </h3>

          <div className="grid grid-cols-3 gap-4 relative z-10">
            <div />
            <button
              onMouseDown={() => sendCommand(0.5, 0)}
              onMouseUp={handleStop}
              onMouseLeave={handleStop}
              disabled={isLoading}
              className="w-20 h-20 bg-black/40 border border-white/10 rounded-xl hover:border-cyber-cyan hover:bg-cyber-cyan/10 hover:shadow-[0_0_20px_rgba(34,211,238,0.3)] transition-all flex items-center justify-center group active:scale-95 disabled:opacity-50"
            >
              <ArrowUp size={32} className="text-white group-hover:text-cyber-cyan" />
            </button>
            <div />

            <button
              onMouseDown={() => sendCommand(0, 1.0)}
              onMouseUp={handleStop}
              onMouseLeave={handleStop}
              disabled={isLoading}
              className="w-20 h-20 bg-black/40 border border-white/10 rounded-xl hover:border-cyber-cyan hover:bg-cyber-cyan/10 hover:shadow-[0_0_20px_rgba(34,211,238,0.3)] transition-all flex items-center justify-center group active:scale-95 disabled:opacity-50"
            >
              <ArrowLeft size={32} className="text-white group-hover:text-cyber-cyan" />
            </button>
            <button
              onClick={handleStop}
              disabled={isLoading}
              className="w-20 h-20 bg-cyber-red/10 border border-cyber-red/30 rounded-xl hover:bg-cyber-red/20 transition-all flex items-center justify-center group active:scale-95 shadow-[inset_0_0_20px_rgba(255,51,102,0.1)] disabled:opacity-50"
            >
              <StopCircle size={32} className="text-cyber-red" />
            </button>
            <button
              onMouseDown={() => sendCommand(0, -1.0)}
              onMouseUp={handleStop}
              onMouseLeave={handleStop}
              disabled={isLoading}
              className="w-20 h-20 bg-black/40 border border-white/10 rounded-xl hover:border-cyber-cyan hover:bg-cyber-cyan/10 hover:shadow-[0_0_20px_rgba(34,211,238,0.3)] transition-all flex items-center justify-center group active:scale-95 disabled:opacity-50"
            >
              <ArrowRight size={32} className="text-white group-hover:text-cyber-cyan" />
            </button>

            <div />
            <button
              onMouseDown={() => sendCommand(-0.5, 0)}
              onMouseUp={handleStop}
              onMouseLeave={handleStop}
              disabled={isLoading}
              className="w-20 h-20 bg-black/40 border border-white/10 rounded-xl hover:border-cyber-cyan hover:bg-cyber-cyan/10 hover:shadow-[0_0_20px_rgba(34,211,238,0.3)] transition-all flex items-center justify-center group active:scale-95 disabled:opacity-50"
            >
              <ArrowDown size={32} className="text-white group-hover:text-cyber-cyan" />
            </button>
            <div />
          </div>
        </div>

        {/* Status panel */}
        <div className="glass p-6 rounded-cyber border border-white/5 space-y-4">
          <h3 className="text-sm font-display font-black text-slate-300 uppercase tracking-widest">
            Statut du Robot
          </h3>
          {selectedRobot ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-slate-500 uppercase tracking-widest font-bold">ID</p>
                  <p className="text-white font-mono">{selectedRobot.id}</p>
                </div>
                <div>
                  <p className="text-slate-500 uppercase tracking-widest font-bold">Batterie</p>
                  <p className="text-emerald-400 font-mono">{selectedRobot.battery.toFixed(1)}%</p>
                </div>
                <div>
                  <p className="text-slate-500 uppercase tracking-widest font-bold">Position X</p>
                  <p className="text-cyber-cyan font-mono">{selectedRobot.x.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-slate-500 uppercase tracking-widest font-bold">Position Y</p>
                  <p className="text-cyber-cyan font-mono">{selectedRobot.y.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-slate-500 uppercase tracking-widest font-bold">Vitesse Lin.</p>
                  <p className="text-slate-300 font-mono">
                    {selectedRobot.linearVel.toFixed(2)} m/s
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 uppercase tracking-widest font-bold">Vitesse Ang.</p>
                  <p className="text-slate-300 font-mono">
                    {selectedRobot.angularVel.toFixed(2)} rad/s
                  </p>
                </div>
              </div>

              {/* Telemetry */}
              <div className="glass p-6 rounded-cyber space-y-4 mt-4">
                <h3 className="text-xs font-display font-black text-slate-400 uppercase tracking-[0.2em]">
                  Télémétrie en direct
                </h3>
                <div className="space-y-3">
                  <div className="p-4 bg-black/20 rounded border border-white/5 font-mono text-xs text-cyber-cyan">
                    <p>Batterie: {selectedRobot.battery.toFixed(1)}%</p>
                  </div>
                  <div className="p-4 bg-black/20 rounded border border-white/5 font-mono text-xs text-cyber-cyan max-h-40 overflow-auto">
                    <p>Odometry:</p>
                    <pre>
                      {JSON.stringify(
                        {
                          x: selectedRobot.x,
                          y: selectedRobot.y,
                          linearVel: selectedRobot.linearVel,
                          angularVel: selectedRobot.angularVel,
                        },
                        null,
                        2
                      )}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-slate-400 text-xs">Aucun robot disponible</p>
          )}
        </div>
      </div>
    </div>
  );
}
