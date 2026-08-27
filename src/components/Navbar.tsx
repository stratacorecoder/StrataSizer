import React, { useState } from 'react';
import { motion } from 'framer-motion';
import StrataSizerMark from './StrataSizerMark';
import ScrambleText from './ScrambleText';

type NavLink =
  | { id: string; label: string; kind: 'scroll'; target: string }
  | { id: string; label: string; kind: 'page'; page: 'pricing' };

interface NavbarProps {
  entranceComplete: boolean;
  activePage?: 'landing' | 'pricing';
  onNavigate?: (target: number | string) => void;
  onOpenPricing?: () => void;
  onGoHome?: (section?: string) => void;
  onOpenEstimator?: () => void;
}

const NAV_LINKS: NavLink[] = [
  { id: 'about', label: 'About', kind: 'scroll', target: 'about' },
  { id: 'metrics', label: 'Metrics', kind: 'scroll', target: 'metrics' },
  { id: 'pricing', label: 'Pricing', kind: 'page', page: 'pricing' },
];

export const Navbar: React.FC<NavbarProps> = ({
  entranceComplete,
  activePage = 'landing',
  onNavigate,
  onOpenPricing,
  onGoHome,
  onOpenEstimator,
}) => {
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const [ctaHovered, setCtaHovered] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const goHome = (section?: string) => {
    if (onGoHome) onGoHome(section);
    else if (section && onNavigate) onNavigate(section);
    else if (onNavigate) onNavigate(0);
    setMobileOpen(false);
  };

  const handleLink = (link: NavLink) => {
    if (link.kind === 'page') {
      if (activePage === 'pricing') {
        setMobileOpen(false);
        return;
      }
      onOpenPricing?.();
      setMobileOpen(false);
      return;
    }

    if (activePage === 'pricing') {
      goHome(link.target);
      return;
    }

    if (onNavigate) onNavigate(link.target);
    else document.getElementById(link.target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setMobileOpen(false);
  };

  const handleLogo = () => {
    if (activePage === 'pricing') {
      goHome();
      return;
    }
    if (onNavigate) onNavigate(0);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
    setMobileOpen(false);
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{
        opacity: entranceComplete ? 1 : 0,
        y: entranceComplete ? 0 : -12,
      }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 left-0 right-0 z-50 pointer-events-none"
    >
      {/* Soft top vignette so nav sits in the scene */}
      <div
        className="absolute inset-x-0 top-0 h-28 pointer-events-none"
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.28) 55%, transparent 100%)',
        }}
      />

      <div className="relative pointer-events-auto mx-auto max-w-7xl px-5 sm:px-8 h-[4.25rem] sm:h-[4.75rem] flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleLogo}
          className="group flex items-center gap-2.5 sm:gap-3 select-none cursor-pointer"
          aria-label="StrataSizer home"
        >
          <StrataSizerMark
            forceMode="dark"
            className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-[0_0_18px_rgba(240,124,35,0.4)]"
          />
          <span
            className="leading-none tracking-[-0.03em]"
            style={{ fontFamily: 'Outfit, "Space Mono", sans-serif' }}
          >
            <span className="text-[1.125rem] sm:text-[1.25rem] font-semibold text-white/95">
              Strata
            </span>
            <span className="text-[1.125rem] sm:text-[1.25rem] font-semibold text-sea">
              Sizer
            </span>
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
          {NAV_LINKS.map((link) => {
            const isActive =
              (link.kind === 'page' && activePage === 'pricing') ||
              (link.kind === 'scroll' && activePage === 'landing' && hoveredLink === link.id);

            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLink(link)}
                onMouseEnter={() => setHoveredLink(link.id)}
                onMouseLeave={() => setHoveredLink(null)}
                className={`relative px-4 py-2 text-[length:var(--lp-nav)] tracking-[0.08em] uppercase transition-colors cursor-pointer ${
                  link.kind === 'page' && activePage === 'pricing'
                    ? 'text-white'
                    : 'text-white/55 hover:text-white'
                }`}
                style={{ fontFamily: 'Outfit, "Space Mono", sans-serif' }}
                aria-current={link.kind === 'page' && activePage === 'pricing' ? 'page' : undefined}
              >
                <ScrambleText
                  text={link.label}
                  isHovered={hoveredLink === link.id || (link.kind === 'page' && activePage === 'pricing')}
                />
                <span
                  className={`absolute left-4 right-4 bottom-1 h-px bg-sea transition-opacity duration-300 ${
                    isActive || hoveredLink === link.id || (link.kind === 'page' && activePage === 'pricing')
                      ? 'opacity-100'
                      : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            className="md:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] backdrop-blur-md"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <span
              className={`block w-4 h-px bg-white transition-transform ${
                mobileOpen ? 'translate-y-[3.5px] rotate-45' : ''
              }`}
            />
            <span className={`block w-4 h-px bg-white transition-opacity ${mobileOpen ? 'opacity-0' : ''}`} />
            <span
              className={`block w-4 h-px bg-white transition-transform ${
                mobileOpen ? '-translate-y-[3.5px] -rotate-45' : ''
              }`}
            />
          </button>

          <motion.button
            type="button"
            onClick={onOpenEstimator}
            onMouseEnter={() => setCtaHovered(true)}
            onMouseLeave={() => setCtaHovered(false)}
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            className="group relative h-11 sm:h-12 px-5 sm:px-7 overflow-hidden rounded-full cursor-pointer select-none"
            style={{ fontFamily: 'Outfit, "Space Mono", sans-serif' }}
          >
            {/* Subtle orange outer glow */}
            <span
              className="absolute -inset-[1px] rounded-full transition-opacity duration-300"
              style={{
                opacity: ctaHovered ? 0.95 : 0.7,
                background:
                  'radial-gradient(120% 100% at 50% 50%, rgba(240,124,35,0.45), rgba(240,124,35,0.08) 55%, transparent 75%)',
                filter: 'blur(6px)',
              }}
              aria-hidden
            />

            {/* Liquid glass body */}
            <span
              className="absolute inset-0 rounded-full transition-[box-shadow,background] duration-300"
              style={{
                background: ctaHovered
                  ? 'linear-gradient(180deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.16) 45%, rgba(255,255,255,0.1) 100%)'
                  : 'linear-gradient(180deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.12) 48%, rgba(255,255,255,0.08) 100%)',
                backdropFilter: 'blur(18px) saturate(1.35)',
                WebkitBackdropFilter: 'blur(18px) saturate(1.35)',
                boxShadow: ctaHovered
                  ? [
                      'inset 0 1.5px 0 rgba(255,255,255,0.75)',
                      'inset 0 -1.5px 0 rgba(0,0,0,0.18)',
                      'inset 0 0 0 1px rgba(255,255,255,0.28)',
                      '0 10px 28px rgba(0,0,0,0.35)',
                      '0 0 28px rgba(240,124,35,0.28)',
                    ].join(', ')
                  : [
                      'inset 0 1.5px 0 rgba(255,255,255,0.7)',
                      'inset 0 -1.5px 0 rgba(0,0,0,0.16)',
                      'inset 0 0 0 1px rgba(255,255,255,0.22)',
                      '0 8px 22px rgba(0,0,0,0.32)',
                      '0 0 20px rgba(240,124,35,0.18)',
                    ].join(', '),
              }}
              aria-hidden
            />

            {/* Specular top ridge */}
            <span
              className="absolute left-[12%] right-[12%] top-[3px] h-[38%] rounded-full pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0.55), rgba(255,255,255,0.05) 70%, transparent)',
              }}
              aria-hidden
            />

            {/* Soft orange tint wash */}
            <span
              className="absolute inset-0 rounded-full pointer-events-none mix-blend-soft-light transition-opacity duration-300"
              style={{
                opacity: ctaHovered ? 0.55 : 0.35,
                background:
                  'radial-gradient(90% 80% at 30% 20%, rgba(255,180,100,0.45), transparent 60%)',
              }}
              aria-hidden
            />

            <span className="relative z-10 flex items-center gap-2 text-[length:var(--lp-cta)] sm:text-[0.875rem] font-semibold tracking-[0.03em] text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]">
              <ScrambleText text="Open Estimator" isHovered={ctaHovered} />
              <span
                className={`text-[#ffc08a] transition-transform duration-300 ${
                  ctaHovered ? 'translate-x-0.5' : ''
                }`}
                aria-hidden
              >
                →
              </span>
            </span>
          </motion.button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden pointer-events-auto mx-5 mb-3 rounded-2xl border border-white/10 bg-black/75 backdrop-blur-xl overflow-hidden">
          <nav className="flex flex-col py-2">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLink(link)}
                className={`px-5 py-3.5 text-left text-[length:var(--lp-nav)] tracking-[0.06em] uppercase transition-colors ${
                  link.kind === 'page' && activePage === 'pricing'
                    ? 'text-white bg-white/[0.04]'
                    : 'text-white/70 hover:text-white hover:bg-white/[0.04]'
                }`}
                style={{ fontFamily: 'Outfit, "Space Mono", sans-serif' }}
              >
                {link.label}
              </button>
            ))}
          </nav>
        </div>
      )}
    </motion.header>
  );
};

export default Navbar;
