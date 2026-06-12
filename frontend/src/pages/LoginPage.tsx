import { motion } from 'framer-motion';
import { Bot, KeyRound, Palmtree as Palette, User as UserIcon } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../stores/useAuth';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(username, password);
      // 🚀 Redirect to dashboard on success
      navigate('/');
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-brand-950 overflow-hidden font-sans">
      {/* 🏙️ Left Panel: Cyber Visual (Industrial Datacenter Style) */}
      <div className="hidden lg:flex relative items-center justify-center bg-slate-900 overflow-hidden border-r border-white/5">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(34,211,238,0.05),transparent)] pointer-events-none" />

        {/* Animated Tech Orbs/Grid background placeholder */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <svg width="100%" height="100%">
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 text-center space-y-6 max-w-md px-12"
        >
          <div className="flex justify-center mb-12">
            <div className="relative group">
              <div className="absolute -inset-1 bg-linear-to-r from-cyber-cyan to-cyber-amber rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative p-8 bg-brand-900 ring-1 ring-white/10 rounded-full leading-none flex items-center justify-center">
                <Bot
                  size={64}
                  strokeWidth={1}
                  className="text-cyber-cyan drop-shadow-[0_0_15px_rgba(212,175,55,0.5)]"
                />
              </div>
              <div className="absolute -bottom-2 -right-2 p-3 bg-cyber-cyan rounded-full border-4 border-brand-900 shadow-xl">
                <Palette size={16} className="text-brand-950" />
              </div>
            </div>
          </div>
          <h1 className="text-4xl font-display font-black tracking-tighter text-white uppercase italic">
            MUSIA <span className="text-cyber-cyan">GUIDE</span>
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed tracking-wide font-display font-medium">
            PLATEFORME D'EXPÉRIENCE CULTURELLE ET DE MÉDIATION ROBOTISÉE AUGMENTÉE PAR L'IA.
          </p>
          <div className="pt-8 flex justify-center gap-8">
            <div className="text-center">
              <p className="text-cyber-cyan font-display font-black text-xl">V1.0</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest">Protocol</p>
            </div>
            <div className="w-px h-10 bg-white/10" />
            <div className="text-center">
              <p className="text-white font-display font-black text-xl">NFT-SEC</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest">Encryption</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* 🛠️ Right Panel: High-Tech Login Form */}
      <div className="flex items-center justify-center p-8 bg-brand-950">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-sm space-y-8"
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-cyber-cyan mb-1">
              <Bot size={14} />
              <span className="text-[10px] font-display font-black uppercase tracking-[0.3em]">
                Curator Authentication
              </span>
            </div>
            <h2 className="text-2xl font-display font-black text-white uppercase tracking-tight">
              Accès Conservateur
            </h2>
            <p className="text-slate-500 text-xs tracking-wide">
              Veuillez entrer vos identifiants d'accès au portail MUSIA.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <Input
                label="Identifiant"
                placeholder="Nom d'utilisateur"
                icon={<UserIcon size={18} />}
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
              />
              <Input
                label="Clé d'Accès"
                type="password"
                placeholder="••••••••"
                icon={<KeyRound size={18} />}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                error={error || undefined}
              />
            </div>

            <Button type="submit" className="w-full h-12" isLoading={isLoading}>
              Initialiser la Session
            </Button>
          </form>

          <div className="pt-8 text-center">
            <p className="text-[9px] text-slate-600 uppercase tracking-[0.4em] font-display">
              MUSIA CULTURAL TECH © 2026
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
