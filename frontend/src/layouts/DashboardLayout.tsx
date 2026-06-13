import {
  Activity,
  Bot,
  LibraryBig,
  LogOut,
  Map,
  Palmtree as Palette,
  Settings,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../stores/useAuth';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-brand-950 text-slate-100 font-sans overflow-hidden">
      {/* 🧭 Sidebar: Industrial Navigation */}
      <aside className="w-64 border-r border-white/5 bg-slate-900/50 flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-cyber-cyan/10 rounded-cyber border border-cyber-cyan/20 cyber-glow">
              <Zap className="text-cyber-cyan" size={20} />
            </div>
            <h1 className="font-display font-black text-xl tracking-tight uppercase">
              MUSIA <span className="text-cyber-cyan font-light italic">Guide</span>
            </h1>
          </div>

          <nav className="space-y-1">
            <NavItem
              icon={Bot}
              label="Flotte de Guides"
              to="/"
              active={location.pathname === '/'}
            />
            <NavItem
              icon={LibraryBig}
              label="Œuvres"
              to="/inventory"
              active={location.pathname === '/inventory'}
            />
            <NavItem
              icon={Palette}
              label="Parcours"
              to="/tours"
              active={location.pathname === '/tours'}
            />
            <NavItem
              icon={Zap}
              label="Téléopération"
              to="/robot"
              active={location.pathname === '/robot'}
            />
            <NavItem
              icon={Map}
              label="Cartographie SLAM"
              to="/robot/slam"
              active={location.pathname === '/robot/slam'}
            />
            <NavItem
              icon={Settings}
              label="Configuration"
              to="/settings"
              active={location.pathname === '/settings'}
            />
          </nav>
        </div>

        <div className="mt-auto p-4 border-t border-white/5 bg-black/20">
          <div className="flex items-center gap-3 px-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-xs font-bold text-cyber-cyan">
              {user?.name?.substring(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-display font-bold text-white truncate uppercase">
                {user?.name}
              </p>
              <p className="text-[9px] text-slate-500 uppercase tracking-widest">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 px-3 py-2 text-xs text-slate-400 hover:text-cyber-red hover:bg-cyber-red/5 rounded-cyber transition-all group"
          >
            <LogOut size={14} className="group-hover:-translate-x-0.5 transition-transform" />
            <span className="font-display uppercase tracking-widest">Déconnexion Système</span>
          </button>
        </div>
      </aside>

      {/* 🖥️ Main Viewport */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* 📟 Global Header / Status Bar */}
        <header className="h-16 border-b border-white/5 bg-brand-950/20 backdrop-blur-md px-8 flex items-center justify-between z-10">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] text-emerald-500 font-display font-black uppercase tracking-wider">
                Serveur en Ligne
              </span>
            </div>
            <div className="flex items-center gap-2 text-slate-500 px-3 py-1 bg-white/5 rounded-full">
              <Activity size={12} />
              <span className="text-[10px] font-display font-black uppercase tracking-wider">
                Passerelle: 127.0.0.1
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="h-4 w-px bg-white/10" />
            <div className="flex items-center gap-2 text-cyber-cyan">
              <ShieldCheck size={16} />
              <span className="text-[10px] font-display font-black uppercase tracking-widest">
                Musée Connecté MUSIA 1.0
              </span>
            </div>
          </div>
        </header>

        {/* 📟 Dynamic Content Viewport */}
        <div className="flex-1 overflow-auto p-8 relative">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none mix-blend-overlay" />
          <div className="relative z-0 h-full">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon: Icon, label, to, active = false }: any) {
  return (
    <Link
      to={to}
      className={`
        flex items-center gap-3 px-4 py-2.5 rounded-cyber text-sm font-display font-bold uppercase tracking-wider transition-all
        ${
          active
            ? 'bg-cyber-cyan/10 text-cyber-cyan shadow-[inset_0_0_10px_rgba(34,211,238,0.1)] border border-cyber-cyan/10'
            : 'text-slate-500 hover:text-slate-100 hover:bg-white/5'
        }
      `}
    >
      <Icon size={18} strokeWidth={active ? 2.5 : 2} />
      <span>{label}</span>
    </Link>
  );
}
