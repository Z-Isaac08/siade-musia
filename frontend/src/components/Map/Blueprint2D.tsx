import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import type { Robot } from '../../stores/useRobots';

interface Blueprint2DProps {
  robots: Robot[];
  onRobotClick?: (robot: Robot) => void;
}

/**
 * Blueprint2D - PGC Datacenter Floor Plan
 * An interactive SVG visualization inspired by the "High Security Datacenter" layout.
 * Maps coordinates (0-10) to a responsive industrial grid.
 */
export default function Blueprint2D({ robots, onRobotClick }: Blueprint2DProps) {
  // Conversion: 1 unit in system = 40px in SVG
  const mapWidth = 400;
  const mapHeight = 300;

  return (
    <div className="relative w-full h-full flex items-center justify-center p-4 bg-slate-900/40 rounded-cyber border border-white/5 overflow-hidden">
      {/* Blueprint Grid Background */}
      <svg
        viewBox={`0 0 ${mapWidth} ${mapHeight}`}
        className="w-full h-full max-w-2xl text-slate-800"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="smallGrid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.5" />
          </pattern>
          <linearGradient id="rackGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
        </defs>

        <rect width="100%" height="100%" fill="url(#smallGrid)" className="opacity-30" />

        {/* 🏢 Datacenter Racks (A & B Rows) */}
        {/* Row A */}
        {Array.from({ length: 6 }).map((_, i) => (
          <g key={`rack-a-${i}`} transform={`translate(${60 + i * 50}, 60)`}>
            <rect
              width="30"
              height="80"
              rx="2"
              fill="url(#rackGrad)"
              stroke="#334155"
              strokeWidth="1"
            />
            <text
              x="15"
              y="-10"
              textAnchor="middle"
              className="text-[6px] fill-slate-500 font-black uppercase"
            >
              A{i + 1}
            </text>
          </g>
        ))}

        {/* Row B */}
        {Array.from({ length: 6 }).map((_, i) => (
          <g key={`rack-b-${i}`} transform={`translate(${60 + i * 50}, 160)`}>
            <rect
              width="30"
              height="80"
              rx="2"
              fill="url(#rackGrad)"
              stroke="#334155"
              strokeWidth="1"
            />
            <text
              x="15"
              y="95"
              textAnchor="middle"
              className="text-[6px] fill-slate-500 font-black uppercase"
            >
              B{i + 1}
            </text>
          </g>
        ))}

        {/* 🚪 Entrance (Biometric Mantrap) */}
        <path
          d="M 180 280 L 220 280 L 220 300 L 180 300 Z"
          fill="#0f172a"
          stroke="#22d3ee"
          strokeWidth="1.5"
          className="cyber-glow"
        />
        <text
          x="200"
          y="270"
          textAnchor="middle"
          className="text-[8px] fill-cyan-400 font-bold uppercase tracking-widest"
        >
          Entry
        </text>

        {/* 🤖 Active Robots Mapping */}
        {robots.map(robot => {
          // Scale logical coordinates (0-10) to SVG viewbox (400x300)
          const svgX = robot.x * 40; 
          const svgY = robot.y * 30;

          return (
            <motion.g
              key={robot.id}
              initial={{ scale: 0, x: svgX, y: svgY }}
              animate={{
                scale: 1,
                x: svgX,
                y: svgY,
              }}
              transition={{ ease: "linear", duration: 1.0 }}
              whileHover={{ scale: 1.2, transition: { duration: 0.2 } }}
              onClick={() => onRobotClick?.(robot)}
              className="cursor-pointer group"
            >
              {/* Pulse Effect */}
              <circle
                r="8"
                fill="currentColor"
                className={`
                  opacity-20 animate-ping
                  ${robot.status === 'active' ? 'text-cyan-400' : ''}
                  ${robot.status === 'charging' ? 'text-yellow-400' : ''}
                  ${robot.status === 'maintenance' ? 'text-amber-500' : ''}
                `}
              />

              {/* Robot Icon Marker */}
              <circle
                r="5"
                fill="currentColor"
                className={`
                  shadow-lg
                  ${robot.status === 'active' ? 'text-cyber-cyan' : ''}
                  ${robot.status === 'charging' ? 'text-yellow-400' : ''}
                  ${robot.status === 'maintenance' ? 'text-amber-600' : ''}
                `}
              />

              {/* Label */}
              <g transform="translate(8, -8)">
                <rect width="42" height="12" rx="2" fill="#020617" className="stroke-white/10" opacity="0.8" />
                <text x="4" y="9" className="text-[6px] fill-white font-bold uppercase tracking-tighter">
                  {robot.id}
                </text>
              </g>
            </motion.g>
          );
        })}
      </svg>

      {/* 📟 Legend Overlay (French) */}
      <div className="absolute bottom-4 right-4 glass p-2 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyber-cyan cyber-glow" />
          <span className="text-[8px] text-slate-400 uppercase font-black tracking-widest">
            Flotte Active
          </span>
        </div>
        <div className="flex items-center gap-2 text-yellow-400">
          <Zap size={10} />
          <span className="text-[8px] uppercase font-black tracking-widest">En Charge</span>
        </div>
        <div className="flex items-center gap-2 text-amber-600">
          <div className="w-2 h-2 rounded-full bg-amber-600" />
          <span className="text-[8px] uppercase font-black tracking-widest">En Maintenance</span>
        </div>
      </div>
    </div>
  );
}
