import { motion } from 'framer-motion';
import { LibraryBig, Plus, Search, Trash2, Tag, User } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useArtworks } from '../stores/useArtworks';

export default function ArtworksPage() {
  const { artworks, fetchArtworks, isLoading, deleteArtwork } = useArtworks();

  useEffect(() => {
    fetchArtworks();
  }, [fetchArtworks]);

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* 🚀 Header Section */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-3xl font-display font-black text-white uppercase tracking-tighter italic">
            INVENTAIRE DES <span className="text-cyber-cyan">ŒUVRES</span>
          </h2>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-display font-bold">
            Catalogue MUSIA // Museum Collection
          </p>
        </div>
        <div className="flex gap-4">
          <div className="hidden md:block w-64">
            <Input placeholder="Rechercher une œuvre..." icon={<Search size={14} />} />
          </div>
          <Button variant="primary" size="sm">
            <Plus size={14} className="mr-2" />
            Ajouter une Œuvre
          </Button>
        </div>
      </div>

      {/* 🧾 Artworks Registry (Table) */}
      <div className="glass rounded-cyber overflow-hidden border border-white/5 bg-slate-900/20">
        <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
          <h3 className="text-[10px] uppercase font-display font-black tracking-widest text-slate-400">
            Catalogue Principal
          </h3>
          <span className="text-[8px] text-slate-600 uppercase tracking-tighter italic">
            {artworks.length} Œuvres Enregistrées
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-black/10">
                <th className="p-4 text-[9px] uppercase font-black text-slate-500 tracking-widest">
                  Titre / Artiste
                </th>
                <th className="p-4 text-[9px] uppercase font-black text-slate-500 tracking-widest">
                  Tag RFID
                </th>
                <th className="p-4 text-[9px] uppercase font-black text-slate-500 tracking-widest">
                  Position
                </th>
                <th className="p-4 text-[9px] uppercase font-black text-slate-500 tracking-widest">
                  Narrations
                </th>
                <th className="p-4 text-[9px] uppercase font-black text-slate-500 tracking-widest">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {artworks.map(artwork => (
                <motion.tr
                  key={artwork.id}
                  whileHover={{ backgroundColor: 'rgba(212,175,55,0.02)' }}
                  className="group transition-colors"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white/5 rounded border border-white/5 text-cyber-cyan group-hover:cyber-glow transition-all">
                        <LibraryBig size={16} />
                      </div>
                      <div>
                        <p className="text-xs font-display font-black text-white">{artwork.title}</p>
                        <p className="text-[9px] text-slate-500 uppercase flex items-center gap-1">
                          <User size={10} /> {artwork.artist || 'Artiste Inconnu'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2 text-slate-400">
                      <Tag size={12} className="text-cyber-cyan" />
                      <span className="text-[10px] font-mono">{artwork.rfid_tag || 'NON_ASSIGNE'}</span>
                    </div>
                  </td>
                  <td className="p-4 text-[10px] text-slate-400 font-mono italic">
                    {artwork.pos_x && artwork.pos_y ? `X:${artwork.pos_x} Y:${artwork.pos_y}` : '--'}
                  </td>
                  <td className="p-4">
                    <div className="flex gap-1">
                      {['Standard', 'Kids', 'Expert'].map(v => (
                        <span key={v} className="px-1.5 py-0.5 bg-white/5 rounded text-[8px] text-slate-500 uppercase font-bold">
                          {v}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => deleteArtwork(artwork.id)}
                      className="p-2 text-slate-500 hover:text-cyber-red hover:bg-cyber-red/5 rounded transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </motion.tr>
              ))}
              {artworks.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-slate-600 text-xs uppercase font-black tracking-widest opacity-50">
                    Aucune œuvre dans le catalogue
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
