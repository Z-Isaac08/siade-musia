import { motion } from 'framer-motion';
import { Palmtree as Palette, Plus, Search, Trash2, Clock, MapPin } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useTours } from '../stores/useTours';

export default function ToursPage() {
  const { tours, fetchTours, isLoading, deleteTour } = useTours();

  useEffect(() => {
    fetchTours();
  }, [fetchTours]);

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* 🚀 Header Section */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-3xl font-display font-black text-white uppercase tracking-tighter italic">
            PARCOURS <span className="text-cyber-cyan">THÉMATIQUES</span>
          </h2>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-display font-bold">
            Expériences MUSIA // Curated Tours
          </p>
        </div>
        <div className="flex gap-4">
          <Button variant="primary" size="sm">
            <Plus size={14} className="mr-2" />
            Nouveau Parcours
          </Button>
        </div>
      </div>

      {/* 🧾 Tours Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tours.map(tour => (
          <motion.div
            key={tour.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-cyber overflow-hidden border border-white/5 flex flex-col group hover:border-cyber-cyan/30 transition-all"
          >
            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div className="p-3 bg-cyber-cyan/10 rounded-cyber border border-cyber-cyan/20 text-cyber-cyan">
                  <Palette size={20} />
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">
                    Durée Estimée
                  </p>
                  <p className="text-sm font-display font-black text-cyber-cyan">
                    {tour.estimated_duration} MIN
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-display font-black text-white uppercase tracking-tight">
                  {tour.name}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                  {tour.description}
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <p className="text-[9px] uppercase font-black text-slate-500 tracking-widest flex items-center gap-1">
                  <MapPin size={10} /> Étapes du parcours ({tour.artworks.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {tour.artworks.slice(0, 3).map((ta, idx) => (
                    <span key={ta.id} className="px-2 py-1 bg-white/5 rounded text-[9px] text-white/70 uppercase font-bold border border-white/5">
                      {idx + 1}. {ta.artwork.title}
                    </span>
                  ))}
                  {tour.artworks.length > 3 && (
                    <span className="px-2 py-1 bg-white/5 rounded text-[9px] text-slate-500 uppercase font-bold">
                      +{tour.artworks.length - 3} PLUS
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-auto p-4 border-t border-white/5 bg-black/20 flex justify-between items-center">
              <Button variant="outline" size="sm" className="h-8 text-[10px]">
                Éditer le parcours
              </Button>
              <button 
                onClick={() => deleteTour(tour.id)}
                className="p-2 text-slate-600 hover:text-cyber-red transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </motion.div>
        ))}

        {tours.length === 0 && (
          <div className="col-span-full py-20 flex flex-col items-center justify-center border border-dashed border-white/10 rounded-cyber opacity-30">
            <Palette size={48} className="text-slate-600 mb-4" />
            <p className="text-xs uppercase font-black tracking-widest">Aucun parcours créé</p>
          </div>
        )}
      </div>
    </div>
  );
}
