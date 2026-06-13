import { motion } from 'framer-motion';
import type { Artwork } from '../../stores/useArtworks';
import type { RobotState } from '../../stores/useRobot';

interface Blueprint2DProps {
  robots: RobotState[];
  artworks: Artwork[];
  onRobotClick?: (robot: RobotState) => void;
  onArtworkClick?: (artwork: Artwork) => void;
}

// Patrol waypoints for each sector (SVG coordinates)
const PATROL_PATHS: Record<string, { x: number; y: number }[]> = {
  // Sector A (North): rect starts at translate(40,40), size 320x60
  musia_001: [
    { x: 60, y: 55 },
    { x: 340, y: 55 },
    { x: 340, y: 90 },
    { x: 60, y: 90 },
  ],
  // Sector B (South): rect starts at translate(40,200), size 320x60
  musia_002: [
    { x: 60, y: 215 },
    { x: 340, y: 215 },
    { x: 340, y: 250 },
    { x: 60, y: 250 },
  ],
};

const STEP_DURATION = 3; // seconds per leg

function PatrollingRobot({ robot, onClick }: { robot: RobotState; onClick?: () => void }) {
  const waypoints = PATROL_PATHS[robot.id];

  if (!waypoints) return null;

  // Build keyframe arrays from waypoints (loop back to start)
  const xs = [...waypoints.map(p => p.x), waypoints[0].x];
  const ys = [...waypoints.map(p => p.y), waypoints[0].y];

  const totalLegs = xs.length - 1;
  const totalDuration = STEP_DURATION * totalLegs;

  const color = robot.battery > 50 ? '#22d3ee' : robot.battery > 20 ? '#facc15' : '#ef4444';

  return (
    <motion.g
      // Start at first waypoint immediately
      initial={{ x: waypoints[0].x, y: waypoints[0].y }}
      animate={{ x: xs, y: ys }}
      transition={{
        duration: totalDuration,
        ease: 'linear',
        repeat: Infinity,
        repeatType: 'loop',
        // Each keyframe gets equal time
        times: xs.map((_, i) => i / (xs.length - 1)),
      }}
      whileHover={{ scale: 1.3 }}
      onClick={onClick}
      className="cursor-pointer"
    >
      {/* Ping halo */}
      <motion.circle
        r="10"
        fill={color}
        opacity={0.15}
        animate={{ r: [8, 16, 8], opacity: [0.2, 0, 0.2] }}
        transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
      />
      {/* Body */}
      <circle r="6" fill={color} opacity={0.9} />
      <circle r="3" fill="#020617" />

      {/* Label badge */}
      <g transform="translate(9, -10)">
        <rect
          width="44"
          height="13"
          rx="3"
          fill="#020617"
          stroke={color}
          strokeWidth="0.8"
          opacity="0.9"
        />
        <text
          x="5"
          y="9"
          style={{
            fontSize: '6px',
            fill: color,
            fontWeight: 'bold',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          {robot.id}
        </text>
      </g>
    </motion.g>
  );
}

export default function Blueprint2D({
  robots,
  artworks,
  onRobotClick,
  onArtworkClick,
}: Blueprint2DProps) {
  const mapWidth = 400;
  const mapHeight = 300;

  return (
    <div
      className="relative w-full h-full flex items-center justify-center p-4
                    bg-slate-900/40 rounded-cyber border border-white/5 overflow-hidden"
    >
      <svg
        viewBox={`0 0 ${mapWidth} ${mapHeight}`}
        className="w-full h-full max-w-2xl text-slate-800"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="smallGrid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.5" />
          </pattern>
          <linearGradient id="galleryGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>

          {/* Glow filters for artwork dots */}
          <filter id="glowBrown" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glowGreen" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Grid */}
        <rect width="100%" height="100%" fill="url(#smallGrid)" opacity="0.3" />

        {/* ── Sector A – North ── */}
        <g transform="translate(40, 40)">
          <rect
            width="320"
            height="60"
            rx="4"
            fill="url(#galleryGrad)"
            stroke="#334155"
            strokeWidth="1"
            opacity="0.6"
          />
          <text
            x="160"
            y="-8"
            textAnchor="middle"
            style={{
              fontSize: '7px',
              fill: '#64748b',
              fontWeight: 900,
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
            }}
          >
            Secteur Masques et Statues (A)
          </text>
          {/* Patrol route dashes */}
          <rect
            x="20"
            y="15"
            width="280"
            height="30"
            rx="3"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="0.6"
            strokeDasharray="4 3"
            opacity="0.25"
          />
        </g>

        {/* ── Sector B – South ── */}
        <g transform="translate(40, 200)">
          <rect
            width="320"
            height="60"
            rx="4"
            fill="url(#galleryGrad)"
            stroke="#334155"
            strokeWidth="1"
            opacity="0.6"
          />
          <text
            x="160"
            y="75"
            textAnchor="middle"
            style={{
              fontSize: '7px',
              fill: '#64748b',
              fontWeight: 900,
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
            }}
          >
            Secteur Histoire et Archéologie (B)
          </text>
          {/* Patrol route dashes */}
          <rect
            x="20"
            y="15"
            width="280"
            height="30"
            rx="3"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="0.6"
            strokeDasharray="4 3"
            opacity="0.25"
          />
        </g>

        {/* ── Museum Entrance ── */}
        <path
          d="M 180 285 L 220 285 L 220 300 L 180 300 Z"
          fill="#0f172a"
          stroke="#d4af37"
          strokeWidth="1.5"
        />
        <text
          x="200"
          y="278"
          textAnchor="middle"
          style={{
            fontSize: '7px',
            fill: '#d4af37',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          }}
        >
          Entrée Principale
        </text>

        {/* ── Artwork Dots ── */}
        {artworks.map(artwork => {
          const svgX = (artwork.positionX ?? 0) * 40;
          const svgY = (artwork.positionY ?? 0) * 30;

          const isMaskOrStatue =
            artwork.title.toLowerCase().includes('masque') ||
            artwork.title.toLowerCase().includes('statue');

          const dotColor = isMaskOrStatue ? '#b45309' : '#22c55e';
          const glowId = isMaskOrStatue ? 'glowBrown' : 'glowGreen';
          const ringColor = isMaskOrStatue ? '#92400e' : '#15803d';

          return (
            <motion.g
              key={artwork.id}
              initial={{ x: svgX, y: svgY, opacity: 0, scale: 0 }}
              animate={{ x: svgX, y: svgY, opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              onClick={() => onArtworkClick?.(artwork)}
              className="cursor-pointer group"
            >
              {/* Outer halo ring */}
              <circle r="9" fill={ringColor} opacity="0.18" />
              {/* Main dot */}
              <circle r="5" fill={dotColor} filter={`url(#${glowId})`} opacity="0.95" />
              {/* White center spark */}
              <circle r="1.5" fill="white" opacity="0.7" />
              {/* Label */}
              <text
                x="10"
                y="4"
                style={{
                  fontSize: '5px',
                  fill: 'rgba(255,255,255,0.55)',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                {artwork.title}
              </text>
            </motion.g>
          );
        })}

        {/* ── Patrolling Robots ── */}
        {robots.map(robot => (
          <PatrollingRobot key={robot.id} robot={robot} onClick={() => onRobotClick?.(robot)} />
        ))}
      </svg>

      {/* Legend */}
      <div className="absolute bottom-4 right-4 glass p-3 flex flex-col gap-2 border-green-500/20">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#b45309] shadow-[0_0_6px_#b45309]" />
          <span className="text-[8px] text-slate-300 uppercase font-black tracking-widest">
            Artefacts Bois / Masques
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#22c55e] shadow-[0_0_6px_#22c55e]" />
          <span className="text-[8px] text-slate-300 uppercase font-black tracking-widest">
            Textiles / Nature
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-[8px] text-slate-400 uppercase font-black tracking-widest">
            Guide MUSIA (En Ronde)
          </span>
        </div>
        <div className="flex items-center gap-2 pt-1 border-t border-white/10">
          <div className="w-5 h-px bg-cyan-400/40 border-t border-dashed border-cyan-400/40" />
          <span className="text-[8px] text-slate-500 uppercase font-black tracking-widest">
            Chemin de Patrouille
          </span>
        </div>
      </div>
    </div>
  );
}
