import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquareQuote, Bot, User } from 'lucide-react';
import { useInteractions } from '../../stores/useInteractions';

export default function InteractionFeed() {
  const { interactions, isLoading } = useInteractions();

  if (isLoading && interactions.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 border border-white/5 bg-black/10 rounded">
        <div className="w-4 h-4 border-2 border-cyber-cyan/20 border-t-cyber-cyan rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4 max-h-[400px] overflow-auto pr-2 scrollbar-hide">
      <AnimatePresence mode="popLayout">
        {interactions.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center h-32 text-slate-600 text-[10px] uppercase font-black tracking-widest border border-dashed border-white/5 rounded"
          >
            <MessageSquareQuote size={24} className="mb-2 opacity-20" />
            Aucune interaction récente
          </motion.div>
        ) : (
          interactions.map(interaction => (
            <motion.div
              key={interaction.id}
              layout
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="group relative p-4 rounded-cyber border border-white/5 bg-white/2 flex flex-col gap-3 transition-all hover:border-cyber-cyan/20"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1 bg-white/5 rounded text-cyber-cyan">
                    <User size={12} />
                  </div>
                  <span className="text-[10px] font-display font-black uppercase tracking-widest text-white/50">
                    Visiteur <span className="text-white/20 px-1">//</span> {interaction.robot_id}
                  </span>
                </div>
                <span className="text-[8px] text-white/30 uppercase tracking-tighter">
                  {new Date(interaction.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>

              <div className="space-y-2">
                <p className="text-xs text-white/90 italic font-medium leading-relaxed">
                  "{interaction.visitor_question}"
                </p>

                {interaction.ai_response && (
                  <div className="flex gap-3 pt-2 border-t border-white/5">
                    <div className="shrink-0 pt-1">
                      <Bot size={14} className="text-cyber-cyan" />
                    </div>
                    <p className="text-[11px] leading-relaxed text-cyber-cyan/80">
                      {interaction.ai_response}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          ))
        )}
      </AnimatePresence>
    </div>
  );
}
