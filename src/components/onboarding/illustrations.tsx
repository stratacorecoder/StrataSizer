import React from 'react';
import stratasizeBg from '@/assets/bg/stratasize_bg.png';

/** Custom StrataSizer illustrations (project-owned, open for reuse). */

export const IllustWelcome: React.FC<{ className?: string }> = ({ className = '' }) => (
  <img
    src={stratasizeBg}
    alt="EV charging site at night with holographic ROI analytics"
    className={`aspect-[3/2] object-cover object-center ${className}`}
  />
);

export const IllustSite: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 480 320" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} role="img" aria-label="Site use-case map with location presets">
    <defs>
      <linearGradient id="obSiteSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#16100c" />
        <stop offset="100%" stopColor="#080808" />
      </linearGradient>
      <radialGradient id="obSiteGlow" cx="50%" cy="48%" r="42%">
        <stop offset="0%" stopColor="#f07c23" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#f07c23" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="obSiteDisc" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2a2420" />
        <stop offset="100%" stopColor="#12110f" />
      </linearGradient>
      <linearGradient id="obSitePin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffb067" />
        <stop offset="100%" stopColor="#e06814" />
      </linearGradient>
    </defs>

    <rect width="480" height="320" rx="8" fill="url(#obSiteSky)" />
    <ellipse cx="240" cy="168" rx="170" ry="88" fill="url(#obSiteGlow)" />

    <ellipse cx="240" cy="198" rx="148" ry="58" fill="#0a0a0a" />
    <ellipse cx="240" cy="188" rx="148" ry="58" fill="url(#obSiteDisc)" stroke="#f07c23" strokeWidth="2" />
    <ellipse cx="240" cy="188" rx="118" ry="42" fill="none" stroke="#f07c23" strokeOpacity="0.2" />
    <path d="M120 188h240M240 146v84M168 164l144 48M312 164L168 212" stroke="#f07c23" strokeOpacity="0.22" strokeWidth="1.2" />
    {[
      [176, 176], [240, 168], [300, 180], [208, 200], [272, 196], [240, 208],
    ].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r="2.4" fill="#f07c23" />
    ))}

    <g opacity="0.55">
      <ellipse cx="240" cy="92" rx="150" ry="36" fill="none" stroke="#f07c23" strokeWidth="1.2" strokeDasharray="3 7" />
      <ellipse cx="240" cy="80" rx="168" ry="44" fill="none" stroke="#f07c23" strokeWidth="0.9" strokeDasharray="2 8" opacity="0.6" />
    </g>

    {[
      { x: 156, y: 148, w: 28, h: 42 },
      { x: 292, y: 142, w: 34, h: 50 },
      { x: 318, y: 168, w: 22, h: 32 },
      { x: 132, y: 170, w: 24, h: 36 },
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="2" fill="#1a1a1a" stroke="#3a3a3a" />
        <rect x={b.x + 4} y={b.y + 6} width="5" height="5" fill="#f07c23" opacity="0.85" />
        <rect x={b.x + 12} y={b.y + 6} width="5" height="5" fill="#f07c23" opacity="0.45" />
        <rect x={b.x + 4} y={b.y + 16} width="5" height="5" fill="#ff8f3d" opacity="0.7" />
        <rect x={b.x + 12} y={b.y + 16} width="5" height="5" fill="#f07c23" opacity="0.35" />
      </g>
    ))}

    <g transform="translate(218 96)">
      <path d="M22 0c12.2 0 22 9.8 22 22 0 16.5-22 38-22 38S0 38.5 0 22C0 9.8 9.8 0 22 0z" fill="url(#obSitePin)" />
      <circle cx="22" cy="21" r="8" fill="#0a0a0a" />
      <circle cx="22" cy="58" r="6" fill="#f07c23" opacity="0.35" />
    </g>
    <g transform="translate(168 128)" opacity="0.75">
      <path d="M14 0c7.7 0 14 6.3 14 14 0 10.5-14 24-14 24S0 24.5 0 14C0 6.3 6.3 0 14 0z" fill="#ff8f3d" />
      <circle cx="14" cy="13" r="5" fill="#0a0a0a" />
    </g>
    <g transform="translate(286 138)" opacity="0.7">
      <path d="M13 0c7.2 0 13 5.8 13 13 0 9.8-13 22-13 22S0 22.8 0 13C0 5.8 5.8 0 13 0z" fill="#d35400" />
      <circle cx="13" cy="12" r="4.5" fill="#0a0a0a" />
    </g>

    {[
      { x: 48, label: 'Mall' },
      { x: 128, label: 'Highway' },
      { x: 220, label: 'Condo' },
      { x: 304, label: 'Office' },
      { x: 388, label: 'Hub' },
    ].map((t) => (
      <g key={t.label}>
        <rect x={t.x} y="276" width="68" height="24" rx="6" fill="#161616" stroke="#f07c23" strokeOpacity="0.35" />
        <text x={t.x + 34} y="292" textAnchor="middle" fill="#e7e5e4" fontFamily="system-ui,sans-serif" fontSize="10" fontWeight="700">
          {t.label}
        </text>
      </g>
    ))}
  </svg>
);

export const IllustChargers: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 480 320" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} role="img" aria-label="AC, DC Fast, and Ultra charger mix">
    <defs>
      <linearGradient id="obChgSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1a120c" />
        <stop offset="55%" stopColor="#0c0c0c" />
        <stop offset="100%" stopColor="#080808" />
      </linearGradient>
      <radialGradient id="obChgGlow" cx="50%" cy="78%" r="55%">
        <stop offset="0%" stopColor="#f07c23" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#f07c23" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="obChgBody" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#2a2a2a" />
        <stop offset="100%" stopColor="#121212" />
      </linearGradient>
      <filter id="obChgSoft" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="4" />
      </filter>
    </defs>

    <rect width="480" height="320" rx="8" fill="url(#obChgSky)" />
    <ellipse cx="240" cy="268" rx="200" ry="46" fill="url(#obChgGlow)" />
    <path d="M0 250h480v70H0z" fill="#101010" />
    <path d="M36 268h56M124 268h56M212 268h56M300 268h56M388 268h56" stroke="#2a2a2a" strokeWidth="3" strokeLinecap="round" />
    <path d="M40 250h400" stroke="#f07c23" strokeOpacity="0.35" strokeWidth="1.5" />

    {[
      { x: 48, label: 'AC L2', sub: '11 kW', accent: '#f07c23', h: 128, w: 86 },
      { x: 197, label: 'DC Fast', sub: '50 kW', accent: '#ff8f3d', h: 148, w: 90 },
      { x: 346, label: 'Ultra', sub: '120 kW', accent: '#ffb067', h: 168, w: 94 },
    ].map((c) => {
      const top = 236 - c.h;
      const mid = c.x + c.w / 2;
      return (
        <g key={c.label}>
          <ellipse cx={mid} cy="248" rx={c.w * 0.42} ry="8" fill={c.accent} opacity="0.18" filter="url(#obChgSoft)" />
          <rect x={c.x + 10} y={top + 10} width={c.w - 20} height={c.h - 10} rx="6" fill="#0a0a0a" opacity="0.45" />
          <rect x={c.x} y={top} width={c.w} height={c.h} rx="8" fill="url(#obChgBody)" stroke={c.accent} strokeWidth="1.75" />
          <rect x={c.x + 8} y={top + 8} width={c.w - 16} height="10" rx="3" fill={c.accent} opacity="0.85" />
          <rect x={c.x + 16} y={top + 28} width={c.w - 32} height="52" rx="8" fill="#080808" stroke={c.accent} strokeOpacity="0.55" />
          <path
            d={`M${mid} ${top + 40}l-9 16h9l-6 16 16-20h-9l8-12z`}
            fill={c.accent}
          />
          <circle cx={mid} cy={top + 98} r="7" fill={c.accent} />
          <path
            d={`M${mid} ${top + 105} C${mid + 18} ${top + 124}, ${mid + 28} ${top + 138}, ${mid + 22} 236`}
            stroke={c.accent}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx={mid + 22} cy="236" r="5" fill={c.accent} />
          <rect x={c.x + 22} y={top + c.h - 28} width={c.w - 44} height="8" rx="4" fill={c.accent} opacity="0.35" />
          <text x={mid} y="286" textAnchor="middle" fill="#f5f5f4" fontFamily="system-ui,sans-serif" fontSize="13" fontWeight="700">
            {c.label}
          </text>
          <text x={mid} y="304" textAnchor="middle" fill="#a8a29e" fontFamily="system-ui,sans-serif" fontSize="11">
            {c.sub}
          </text>
        </g>
      );
    })}
  </svg>
);

export const IllustMoney: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 480 320" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} role="img" aria-label="Tariffs and margin illustration">
    <defs>
      <linearGradient id="obMonSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1a120c" />
        <stop offset="100%" stopColor="#0a0a0a" />
      </linearGradient>
      <linearGradient id="obMonCoin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffb067" />
        <stop offset="45%" stopColor="#f07c23" />
        <stop offset="100%" stopColor="#c45a12" />
      </linearGradient>
      <linearGradient id="obMonCoinTop" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffd4a3" />
        <stop offset="100%" stopColor="#ff8f3d" />
      </linearGradient>
      <linearGradient id="obMonArea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f07c23" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#f07c23" stopOpacity="0" />
      </linearGradient>
      <filter id="obMonGlow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
    </defs>

    <rect width="480" height="320" rx="8" fill="url(#obMonSky)" />
    <ellipse cx="132" cy="248" rx="90" ry="28" fill="#f07c23" opacity="0.16" filter="url(#obMonGlow)" />

    {[0, 1, 2, 3, 4].map((i) => {
      const cy = 214 - i * 20;
      return (
        <g key={i}>
          <ellipse cx="132" cy={cy + 9} rx="54" ry="15" fill="#9a3f0c" />
          <ellipse cx="132" cy={cy} rx="54" ry="15" fill="url(#obMonCoin)" />
          <ellipse cx="132" cy={cy - 6} rx="54" ry="15" fill="url(#obMonCoinTop)" />
          <ellipse cx="132" cy={cy - 6} rx="40" ry="10" fill="none" stroke="#c45a12" strokeOpacity="0.35" />
          <text
            x="132"
            y={cy - 4}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#1a0c04"
            fontFamily="system-ui,sans-serif"
            fontSize="13"
            fontWeight="800"
          >
            ₱
          </text>
        </g>
      );
    })}

    <rect x="248" y="52" width="196" height="216" rx="10" fill="#14110e" stroke="#f07c23" strokeOpacity="0.28" />
    <rect x="248" y="52" width="196" height="8" rx="4" fill="#f07c23" opacity="0.85" />
    <text x="264" y="86" fill="#a8a29e" fontFamily="system-ui,sans-serif" fontSize="10" fontWeight="700" letterSpacing="0.12em">
      MARGIN / kWh
    </text>
    <text x="264" y="112" fill="#f07c23" fontFamily="system-ui,sans-serif" fontSize="22" fontWeight="800">
      ₱6.40
    </text>
    <text x="348" y="112" fill="#22c55e" fontFamily="system-ui,sans-serif" fontSize="11" fontWeight="700">
      +18%
    </text>

    <path d="M268 168h156M268 188h156M268 208h156" stroke="#ffffff" strokeOpacity="0.06" />
    <path d="M268 220 L292 198 L316 206 L340 176 L364 158 L388 132 L412 124 V220 Z" fill="url(#obMonArea)" />
    <path
      d="M268 220 L292 198 L316 206 L340 176 L364 158 L388 132 L412 124"
      stroke="#ff8f3d"
      strokeWidth="2.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <circle cx="412" cy="124" r="5.5" fill="#ffd4a3" stroke="#f07c23" strokeWidth="2" />

    <rect x="264" y="236" width="72" height="14" rx="7" fill="#f07c23" />
    <text x="300" y="246" textAnchor="middle" dominantBaseline="middle" fill="#0a0a0a" fontFamily="system-ui,sans-serif" fontSize="9" fontWeight="800">
      REALIZED
    </text>
    <rect x="344" y="236" width="84" height="14" rx="7" fill="#ffffff" fillOpacity="0.08" />
    <text x="386" y="246" textAnchor="middle" dominantBaseline="middle" fill="#a8a29e" fontFamily="system-ui,sans-serif" fontSize="9" fontWeight="700">
      FORECAST
    </text>
  </svg>
);

export const IllustResults: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 480 320" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} role="img" aria-label="ROI results dashboard illustration">
    <defs>
      <linearGradient id="obResSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1a120c" />
        <stop offset="100%" stopColor="#0a0a0a" />
      </linearGradient>
      <linearGradient id="obResArea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f07c23" stopOpacity="0.42" />
        <stop offset="100%" stopColor="#f07c23" stopOpacity="0" />
      </linearGradient>
      <clipPath id="obResClip">
        <rect x="40" y="148" width="400" height="136" rx="10" />
      </clipPath>
    </defs>

    <rect width="480" height="320" rx="8" fill="url(#obResSky)" />

    {[
      { x: 40, label: 'CAPEX', val: '₱2.4M' },
      { x: 180, label: 'PAYBACK', val: '18 mos' },
      { x: 320, label: '5-YR ROI', val: '320%' },
    ].map((k) => (
      <g key={k.label}>
        <rect x={k.x} y="36" width="120" height="88" rx="10" fill="#14110e" stroke="#f07c23" strokeOpacity="0.32" />
        <rect x={k.x} y="36" width="120" height="6" rx="3" fill="#f07c23" opacity="0.9" />
        <text x={k.x + 14} y="66" fill="#a8a29e" fontFamily="system-ui,sans-serif" fontSize="10" fontWeight="700" letterSpacing="0.1em">
          {k.label}
        </text>
        <text x={k.x + 14} y="98" fill="#f07c23" fontFamily="system-ui,sans-serif" fontSize="20" fontWeight="800">
          {k.val}
        </text>
      </g>
    ))}

    <rect x="40" y="148" width="400" height="136" rx="10" fill="#14110e" stroke="#ffffff" strokeOpacity="0.08" />
    <text x="56" y="172" fill="#a8a29e" fontFamily="system-ui,sans-serif" fontSize="10" fontWeight="700" letterSpacing="0.1em">
      CUMULATIVE CASH FLOW
    </text>

    <g clipPath="url(#obResClip)">
      <path d="M56 214h368M56 236h368M56 258h368" stroke="#ffffff" strokeOpacity="0.05" />
      <path d="M56 268 C96 258, 136 242, 176 224 S256 186, 296 192 S376 158, 424 148 V276 H56 Z" fill="url(#obResArea)" />
      <path
        d="M56 268 C96 258, 136 242, 176 224 S256 186, 296 192 S376 158, 424 148"
        stroke="#ff8f3d"
        strokeWidth="2.75"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="424" cy="148" r="5" fill="#ffd4a3" stroke="#f07c23" strokeWidth="2" />
    </g>

    <text x="56" y="270" fill="#78716c" fontFamily="system-ui,sans-serif" fontSize="9" fontWeight="600">
      Y1
    </text>
    <text x="228" y="270" textAnchor="middle" fill="#78716c" fontFamily="system-ui,sans-serif" fontSize="9" fontWeight="600">
      Y3
    </text>
    <text x="424" y="270" textAnchor="end" fill="#78716c" fontFamily="system-ui,sans-serif" fontSize="9" fontWeight="600">
      Y5
    </text>
  </svg>
);
