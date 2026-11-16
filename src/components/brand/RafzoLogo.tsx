import React from 'react';

interface RafzoLogoProps {
  className?: string;
  variant?: 'light' | 'dark' | 'auto';
  showSubtitle?: boolean;
}

export const RafzoLogo: React.FC<RafzoLogoProps> = ({
  className = 'h-10',
  variant = 'dark',
  showSubtitle = false,
}) => {
  const isDark = variant === 'dark';

  return (
    <div className={`inline-flex flex-col select-none ${className}`}>
      <div className="relative flex items-center">
        {/* Glow backdrop effect */}
        <div className="absolute -inset-2 bg-gradient-to-r from-blue-600/30 via-cyan-400/25 to-blue-500/10 blur-xl opacity-75 group-hover:opacity-100 transition-opacity pointer-events-none" />

        <svg
          viewBox="0 0 240 70"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-10 w-auto overflow-visible"
        >
          <defs>
            {/* Primary vibrant blue-to-cyan gradient matching Figma */}
            <linearGradient id="rafzoPrimaryGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00F0FF" />
              <stop offset="45%" stopColor="#0077FE" />
              <stop offset="100%" stopColor="#0055DD" />
            </linearGradient>

            {/* Neon glowing rim gradient */}
            <linearGradient id="rafzoOrbitGlow" x1="10%" y1="20%" x2="90%" y2="80%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#0066FF" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#00D2FF" stopOpacity="0.4" />
            </linearGradient>

            <filter id="neonFilter" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3.5" floodColor="#0066FF" floodOpacity="0.55" />
              <feDropShadow dx="0" dy="0" stdDeviation="1.5" floodColor="#00F0FF" floodOpacity="0.6" />
            </filter>
          </defs>

          {/* Electronic Orbit Ring behind/around ZO as in Figma */}
          <ellipse
            cx="175"
            cy="36"
            rx="56"
            ry="22"
            transform="rotate(-14 175 36)"
            stroke="url(#rafzoOrbitGlow)"
            strokeWidth="3.2"
            fill="none"
            strokeDasharray="140 10 50 15"
            filter="url(#neonFilter)"
          />

          {/* "Rafzo" stylized cursive text path representation */}
          <g filter="url(#neonFilter)">
            <text
              x="8"
              y="48"
              fontFamily="'Brush Script MT', 'Outfit', 'Segoe UI', cursive, sans-serif"
              fontSize="48"
              fontStyle="italic"
              fontWeight="900"
              fill="url(#rafzoPrimaryGradient)"
              letterSpacing="0.5px"
            >
              Rafzo
            </text>
          </g>

          {/* Dynamic speed underline stroke */}
          <path
            d="M 65 57 C 95 62, 140 60, 195 53"
            stroke="url(#rafzoPrimaryGradient)"
            strokeWidth="3.5"
            strokeLinecap="round"
            filter="url(#neonFilter)"
          />
        </svg>

        {/* Small tech badge */}
        <span className="ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-cyan-400 border border-cyan-500/20 shadow-sm">
          TECH
        </span>
      </div>

      {showSubtitle && (
        <span
          className={`text-[10px] tracking-[0.25em] uppercase font-semibold pl-1.5 ${
            isDark ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          Electronics E-Commerce
        </span>
      )}
    </div>
  );
};
