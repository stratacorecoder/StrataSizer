import React from 'react';

/** Custom StrataSizer illustrations (project-owned, open for reuse). */

export const IllustWelcome: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 480 320" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} role="img" aria-label="EV charging network illustration">
    <defs>
      <linearGradient id="obSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1a120c" />
        <stop offset="100%" stopColor="#0a0a0a" />
      </linearGradient>
      <linearGradient id="obGlow" x1="0.5" y1="0" x2="0.5" y2="1">
        <stop offset="0%" stopColor="#f07c23" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#f07c23" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="obCar" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#2a2a2a" />
        <stop offset="100%" stopColor="#151515" />
      </linearGradient>
    </defs>
    <rect width="480" height="320" rx="8" fill="url(#obSky)" />
    <ellipse cx="240" cy="280" rx="180" ry="40" fill="url(#obGlow)" />
    {/* Road */}
    <path d="M0 250h480v70H0z" fill="#121212" />
    <path d="M40 275h60M140 275h60M240 275h60M340 275h60" stroke="#3a3a3a" strokeWidth="4" strokeLinecap="round" />
    {/* Charger pedestal */}
    <rect x="318" y="120" width="52" height="130" rx="4" fill="#1c1c1c" stroke="#f07c23" strokeWidth="2" />
    <rect x="330" y="136" width="28" height="40" rx="6" fill="#0a0a0a" stroke="#ff8f3d" strokeWidth="1.5" />
    <circle cx="344" cy="198" r="8" fill="#f07c23" />
    <path d="M344 206v24" stroke="#f07c23" strokeWidth="3" strokeLinecap="round" />
    {/* Cable */}
    <path d="M344 230c20 18 40 28 58 20" stroke="#f07c23" strokeWidth="4" strokeLinecap="round" fill="none" />
    {/* EV car */}
    <path d="M70 210h170c18 0 28 8 34 18l18 28c4 6 2 14-6 14H78c-10 0-14-8-10-16l12-28c4-10 12-16 22-16z" fill="url(#obCar)" stroke="#f07c23" strokeWidth="1.5" />
    <path d="M110 210v-28c0-10 8-18 18-18h70c10 0 18 8 18 18v28" fill="#222" stroke="#ff8f3d" strokeWidth="1.2" />
    <circle cx="120" cy="270" r="16" fill="#0a0a0a" stroke="#a8a29e" strokeWidth="3" />
    <circle cx="230" cy="270" r="16" fill="#0a0a0a" stroke="#a8a29e" strokeWidth="3" />
    {/* Bolt badge */}
    <circle cx="400" cy="70" r="28" fill="#f07c23" opacity="0.2" />
    <path d="M410 52l-22 28h12l-8 24 26-32h-14l12-20z" fill="#f07c23" />
    {/* Floating metric chips */}
    <rect x="48" y="48" width="100" height="36" rx="6" fill="#1a1a1a" stroke="#f07c23" strokeOpacity="0.4" />
    <text x="98" y="71" textAnchor="middle" fill="#ffd7b0" fontFamily="system-ui,sans-serif" fontSize="13" fontWeight="700">ROI Model</text>
    <rect x="160" y="56" width="88" height="28" rx="5" fill="#1a1a1a" stroke="#ffffff" strokeOpacity="0.12" />
    <text x="204" y="74" textAnchor="middle" fill="#a8a29e" fontFamily="system-ui,sans-serif" fontSize="11" fontWeight="600">5-Year PH</text>
  </svg>
);

export const IllustSite: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 480 320" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} role="img" aria-label="Site location map illustration">
    <rect width="480" height="320" rx="8" fill="#0f0f0f" />
    <circle cx="240" cy="160" r="110" fill="#f07c23" fillOpacity="0.08" />
    <circle cx="240" cy="160" r="70" fill="#f07c23" fillOpacity="0.12" stroke="#f07c23" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="6 8" />
    {/* Map pins */}
    <g transform="translate(160 90)">
      <path d="M40 0c22 0 40 18 40 40 0 30-40 70-40 70S0 70 0 40C0 18 18 0 40 0z" fill="#f07c23" />
      <circle cx="40" cy="38" r="14" fill="#0a0a0a" />
    </g>
    <g transform="translate(280 130)" opacity="0.55">
      <path d="M28 0c15 0 28 12 28 28 0 22-28 50-28 50S0 50 0 28C0 12 13 0 28 0z" fill="#ff8f3d" />
      <circle cx="28" cy="26" r="10" fill="#0a0a0a" />
    </g>
    <g transform="translate(100 150)" opacity="0.4">
      <path d="M24 0c13 0 24 11 24 24 0 18-24 42-24 42S0 42 0 24C0 11 11 0 24 0z" fill="#d35400" />
      <circle cx="24" cy="22" r="8" fill="#0a0a0a" />
    </g>
    {/* Building silhouettes */}
    <rect x="48" y="220" width="40" height="60" rx="4" fill="#1c1c1c" stroke="#3a3a3a" />
    <rect x="100" y="200" width="50" height="80" rx="4" fill="#1c1c1c" stroke="#3a3a3a" />
    <rect x="340" y="210" width="45" height="70" rx="4" fill="#1c1c1c" stroke="#3a3a3a" />
    <rect x="395" y="230" width="35" height="50" rx="4" fill="#1c1c1c" stroke="#3a3a3a" />
    <rect x="58" y="232" width="8" height="10" fill="#f07c23" opacity="0.7" />
    <rect x="72" y="232" width="8" height="10" fill="#f07c23" opacity="0.4" />
    <rect x="112" y="214" width="10" height="12" fill="#ff8f3d" opacity="0.6" />
    <text x="240" y="300" textAnchor="middle" fill="#a8a29e" fontFamily="system-ui,sans-serif" fontSize="12" fontWeight="600">Mall · Highway · Condo · Office · Hub</text>
  </svg>
);

export const IllustChargers: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 480 320" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} role="img" aria-label="Charger hardware mix illustration">
    <rect width="480" height="320" rx="8" fill="#0f0f0f" />
    {/* Three charger types */}
    {[
      { x: 60, label: 'AC L2', sub: '11 kW', color: '#f07c23' },
      { x: 190, label: 'DC Fast', sub: '50 kW', color: '#ff8f3d' },
      { x: 320, label: 'Ultra', sub: '120 kW', color: '#d35400' },
    ].map((c) => (
      <g key={c.label} transform={`translate(${c.x} 70)`}>
        <rect x="0" y="40" width="100" height="150" rx="5" fill="#161616" stroke={c.color} strokeWidth="2" />
        <rect x="18" y="58" width="64" height="48" rx="8" fill="#0a0a0a" stroke={c.color} strokeOpacity="0.5" />
        <path d={`M50 70l-10 18h10l-6 16 18-22h-10l8-12z`} fill={c.color} />
        <circle cx="50" cy="140" r="10" fill={c.color} />
        <path d="M50 150v28" stroke={c.color} strokeWidth="4" strokeLinecap="round" />
        <text x="50" y="210" textAnchor="middle" fill="#f5f5f4" fontFamily="system-ui,sans-serif" fontSize="13" fontWeight="700">{c.label}</text>
        <text x="50" y="228" textAnchor="middle" fill="#a8a29e" fontFamily="system-ui,sans-serif" fontSize="11">{c.sub}</text>
      </g>
    ))}
  </svg>
);

export const IllustMoney: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 480 320" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} role="img" aria-label="Tariffs and financials illustration">
    <rect width="480" height="320" rx="8" fill="#0f0f0f" />
    {/* Coin stack */}
    <ellipse cx="140" cy="230" rx="70" ry="18" fill="#d35400" opacity="0.35" />
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <ellipse cx="140" cy={200 - i * 22} rx="58" ry="16" fill="#f07c23" />
        <ellipse cx="140" cy={194 - i * 22} rx="58" ry="16" fill="#ff8f3d" />
        <text x="140" y={200 - i * 22} textAnchor="middle" dominantBaseline="middle" fill="#0a0a0a" fontFamily="system-ui,sans-serif" fontSize="14" fontWeight="800">₱</text>
      </g>
    ))}
    {/* Chart card */}
    <rect x="250" y="70" width="180" height="180" rx="6" fill="#161616" stroke="#ffffff" strokeOpacity="0.1" />
    <text x="270" y="98" fill="#a8a29e" fontFamily="system-ui,sans-serif" fontSize="11" fontWeight="600">MARGIN / kWh</text>
    <path d="M280 200 L310 170 L340 180 L370 130 L400 110" stroke="#f07c23" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <circle cx="400" cy="110" r="6" fill="#ff8f3d" />
    <rect x="270" y="220" width="70" height="10" rx="5" fill="#f07c23" opacity="0.8" />
    <rect x="350" y="220" width="50" height="10" rx="5" fill="#ffffff" opacity="0.15" />
  </svg>
);

export const IllustResults: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 480 320" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} role="img" aria-label="ROI results dashboard illustration">
    <rect width="480" height="320" rx="8" fill="#0f0f0f" />
    {/* KPI tiles */}
    {[
      { x: 40, label: 'CAPEX', val: '₱2.4M' },
      { x: 170, label: 'PAYBACK', val: '18 mos' },
      { x: 300, label: '5-YR ROI', val: '320%' },
    ].map((k) => (
      <g key={k.label} transform={`translate(${k.x} 48)`}>
        <rect width="120" height="72" rx="5" fill="#161616" stroke="#f07c23" strokeOpacity="0.35" />
        <text x="16" y="28" fill="#a8a29e" fontFamily="system-ui,sans-serif" fontSize="10" fontWeight="600">{k.label}</text>
        <text x="16" y="52" fill="#f07c23" fontFamily="system-ui,sans-serif" fontSize="18" fontWeight="800">{k.val}</text>
      </g>
    ))}
    {/* Area chart */}
    <rect x="40" y="150" width="400" height="130" rx="6" fill="#161616" stroke="#ffffff" strokeOpacity="0.08" />
    <path
      d="M60 250 C100 240, 140 220, 180 200 S260 150, 300 160 S380 120, 420 110 V260 H60 Z"
      fill="#f07c23"
      fillOpacity="0.2"
    />
    <path
      d="M60 250 C100 240, 140 220, 180 200 S260 150, 300 160 S380 120, 420 110"
      stroke="#f07c23"
      strokeWidth="3"
      fill="none"
      strokeLinecap="round"
    />
  </svg>
);
