import { useState } from 'react';
import { Play, Square, Save, Map as MapIcon } from 'lucide-react';
import { useRosbridge } from '../providers/RosbridgeProvider';
import { robotService } from '../services/robot.service';

export default function SlamPage() {
  const { isConnected } = useRosbridge();
  const [slamStatus, setSlamStatus] = useState<'idle' | 'running' | 'saving'>('idle');
  const [savedMap, setSavedMap] = useState<string | null>(null);

  const startSlam = async () => {
    try {
      setSlamStatus('running');
      await robotService.startSlam();
    } catch (e) {
      console.error(e);
      setSlamStatus('idle');
    }
  };

  const stopSlam = async () => {
    try {
      await robotService.stopSlam();
      setSlamStatus('idle');
    } catch (e) {
      console.error(e);
    }
  };

  const saveMap = async () => {
    try {
      setSlamStatus('saving');
      const data = await robotService.saveMap();
      if (data.success) {
        setSavedMap(data.data.mapName);
      }
      setSlamStatus('idle');
    } catch (e) {
      console.error(e);
      setSlamStatus('idle');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700 h-full flex flex-col">
      <div className="flex items-center justify-between shrink-0">
        <h2 className="text-3xl font-display font-black text-white uppercase tracking-tighter italic">
          CARTOGRAPHIE <span className="text-cyber-cyan">SLAM</span>
        </h2>
        <div className="flex items-center gap-4">
          <div className="text-right glass px-4 py-2 rounded-cyber">
            <p className="text-[8px] text-slate-500 uppercase tracking-widest font-display font-bold">Lien ROS</p>
            <p className={`text-xs font-display font-black uppercase tracking-widest ${isConnected ? 'text-emerald-400' : 'text-cyber-red'}`}>
              {isConnected ? 'Connecté' : 'Hors Ligne'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        <div className="lg:col-span-2 glass rounded-cyber overflow-hidden border border-cyber-cyan/10 relative flex items-center justify-center bg-black/40">
           {/* Placeholder for MVP map visualizer */}
           <div className="absolute inset-0 grid-bg opacity-20"></div>
           
           <div className="text-center space-y-4 z-10">
             <MapIcon size={48} className="mx-auto text-slate-500 opacity-50" />
             <p className="text-xs text-cyber-cyan uppercase font-display font-black tracking-widest">
               {slamStatus === 'running' ? 'Acquisition en cours...' : 'Rendu de la carte...'}
             </p>
             <p className="text-[10px] text-slate-500 uppercase">
               (Dans le MVP, cette vue recevra le flux /map via roslibjs)
             </p>
           </div>
        </div>

        <div className="glass p-6 rounded-cyber space-y-6 flex flex-col">
          <h3 className="text-xs font-display font-black text-slate-400 uppercase tracking-[0.2em]">
            Contrôle SLAM
          </h3>
          
          <div className="space-y-4">
            <button 
              onClick={startSlam}
              disabled={slamStatus === 'running'}
              className="w-full py-4 bg-emerald-500/10 border border-emerald-500/30 rounded-cyber hover:bg-emerald-500/20 disabled:opacity-50 flex items-center justify-center gap-3 transition-all group"
            >
              <Play size={18} className="text-emerald-400 group-hover:scale-110 transition-transform" />
              <span className="text-emerald-400 font-display font-bold uppercase tracking-widest text-sm">Démarrer SLAM</span>
            </button>
            
            <button 
              onClick={stopSlam}
              disabled={slamStatus === 'idle'}
              className="w-full py-4 bg-cyber-red/10 border border-cyber-red/30 rounded-cyber hover:bg-cyber-red/20 disabled:opacity-50 flex items-center justify-center gap-3 transition-all group"
            >
              <Square size={18} className="text-cyber-red group-hover:scale-110 transition-transform" />
              <span className="text-cyber-red font-display font-bold uppercase tracking-widest text-sm">Arrêter SLAM</span>
            </button>

            <button 
              onClick={saveMap}
              disabled={slamStatus === 'saving'}
              className="w-full py-4 bg-cyber-cyan/10 border border-cyber-cyan/30 rounded-cyber hover:bg-cyber-cyan/20 disabled:opacity-50 flex items-center justify-center gap-3 transition-all group"
            >
              <Save size={18} className="text-cyber-cyan group-hover:scale-110 transition-transform" />
              <span className="text-cyber-cyan font-display font-bold uppercase tracking-widest text-sm">
                {slamStatus === 'saving' ? 'Sauvegarde...' : 'Sauvegarder Carte'}
              </span>
            </button>
          </div>

          {savedMap && (
             <div className="mt-8 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-cyber animate-in fade-in zoom-in">
                <p className="text-[10px] text-emerald-400 uppercase tracking-widest mb-1">Dernière carte sauvée</p>
                <p className="text-xs text-white font-mono break-all">{savedMap}</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
