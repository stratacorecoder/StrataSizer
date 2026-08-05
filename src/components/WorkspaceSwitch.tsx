import React, { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import type { WorkspaceId } from '../types/engineeringSizer';

const OPTIONS: {
  id: WorkspaceId;
  title: string;
  subtitle: string;
}[] = [
  { id: 'client', title: 'Business Case', subtitle: 'Profit & payback' },
  { id: 'engineering', title: 'Site Sizing', subtitle: 'Power fit' },
];

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface Props {
  workspace: WorkspaceId;
  onWorkspaceChange: (w: WorkspaceId) => void;
}

/** Workspace toggle with GSAP sliding glass pill. */
export const WorkspaceSwitch: React.FC<Props> = ({ workspace, onWorkspaceChange }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const readyRef = useRef(false);
  const prevWorkspace = useRef(workspace);

  const activeIndex = Math.max(
    0,
    OPTIONS.findIndex((o) => o.id === workspace)
  );

  const syncPill = (animate: boolean) => {
    const track = trackRef.current;
    const pill = pillRef.current;
    const btn = btnRefs.current[activeIndex];
    if (!track || !pill || !btn) return;

    const trackBox = track.getBoundingClientRect();
    const btnBox = btn.getBoundingClientRect();
    const shouldAnimate =
      animate && readyRef.current && !prefersReducedMotion();

    const vars = {
      x: btnBox.left - trackBox.left,
      y: btnBox.top - trackBox.top,
      width: btnBox.width,
      height: btnBox.height,
      duration: shouldAnimate ? 0.5 : 0,
      ease: 'power3.inOut',
      overwrite: 'auto' as const,
    };

    if (shouldAnimate) {
      gsap.to(pill, {
        ...vars,
        boxShadow:
          'inset 0 1px 0 0 rgba(255,255,255,0.28), 0 0 20px rgba(240,124,35,0.25)',
      });
      gsap.to(pill, {
        boxShadow:
          'inset 0 1px 0 0 rgba(255,255,255,0.22), 0 2px 10px rgba(0,0,0,0.28)',
        duration: 0.35,
        delay: 0.35,
        ease: 'power2.out',
      });
    } else {
      gsap.set(pill, vars);
    }

    readyRef.current = true;
  };

  useLayoutEffect(() => {
    const changed = prevWorkspace.current !== workspace;
    prevWorkspace.current = workspace;
    // Double rAF so layout is settled before measuring
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => syncPill(changed));
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspace]);

  useEffect(() => {
    const onResize = () => syncPill(false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspace]);

  return (
    <div
      ref={trackRef}
      className="vs-workspace-switch relative inline-flex w-full sm:w-auto items-stretch gap-0.5 p-1 rounded-2xl"
      role="tablist"
      aria-label="Workspace"
    >
      <div
        ref={pillRef}
        className="vs-workspace-pill pointer-events-none absolute top-0 left-0 z-0 rounded-xl"
        aria-hidden
      />

      {OPTIONS.map((opt, index) => {
        const active = workspace === opt.id;
        return (
          <button
            key={opt.id}
            ref={(el) => {
              btnRefs.current[index] = el;
            }}
            type="button"
            role="tab"
            className={`vs-workspace-btn relative z-10 flex-1 sm:flex-none px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-[13px] sm:text-sm font-semibold leading-snug transition-colors duration-300 ${
              active ? 'text-ink' : 'text-ink-soft hover:text-ink'
            }`}
            onClick={() => onWorkspaceChange(opt.id)}
            aria-pressed={active}
          >
            <span className="flex flex-col items-center gap-0.5 leading-tight">
              <span>{opt.title}</span>
              <span
                className={`text-[10px] font-normal ${
                  active ? 'text-ink-soft' : 'text-ink-soft/80'
                }`}
              >
                {opt.subtitle}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
};
