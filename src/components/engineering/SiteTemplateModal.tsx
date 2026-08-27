import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  Building2,
  Briefcase,
  Hotel,
  MapPinned,
  Route,
  Truck,
  Landmark,
  Home,
  Check,
  LayoutTemplate,
  PenLine,
  X,
} from 'lucide-react';
import type { EngineeringStarterId } from '../../types/engineeringSizer';
import type { EngineeringSiteTemplateId } from '../../constants/engineeringSiteTemplates';
import {
  ENGINEERING_SITE_TEMPLATES,
  type EngineeringSiteTemplate,
} from '../../constants/engineeringSiteTemplates';
import { CHARGER_PRODUCT_CATALOG } from '../../constants/productCatalog';

gsap.registerPlugin(useGSAP);

type TabId = 'template' | 'manual';

const ICONS: Record<EngineeringSiteTemplateId, React.ComponentType<{ className?: string }>> = {
  retail_mall: Building2,
  workplace: Briefcase,
  hotel_destination: Hotel,
  urban_public: MapPinned,
  highway_corridor: Route,
  fleet_hub: Truck,
  lgu_civic: Landmark,
  multifamily: Home,
};

function chargerLabel(line: { productId: string; qty: number }): string {
  const product = CHARGER_PRODUCT_CATALOG.find((p) => p.id === line.productId);
  const name = product
    ? `${product.classification} ${product.outputKw}`
    : line.productId;
  return `${line.qty}× ${name}`;
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface Props {
  onApply: (id: EngineeringStarterId) => void;
  onDismiss: () => void;
}

export const SiteTemplateModal: React.FC<Props> = ({ onApply, onDismiss }) => {
  const [tab, setTab] = useState<TabId>('template');
  const [selectedId, setSelectedId] = useState<EngineeringSiteTemplateId>(
    ENGINEERING_SITE_TEMPLATES[0].id
  );
  const [exiting, setExiting] = useState(false);
  const exitingRef = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const tabReady = useRef(false);
  const selected: EngineeringSiteTemplate =
    ENGINEERING_SITE_TEMPLATES.find((t) => t.id === selectedId) ?? ENGINEERING_SITE_TEMPLATES[0];

  const { contextSafe } = useGSAP(
    () => {
      const reduced = prefersReducedMotion();
      const fromY = window.matchMedia('(min-width: 640px)').matches ? 24 : 36;

      if (reduced) {
        gsap.set([scrimRef.current, panelRef.current], { autoAlpha: 1, y: 0, scale: 1 });
        return;
      }

      gsap.set(scrimRef.current, { autoAlpha: 0 });
      gsap.set(panelRef.current, { autoAlpha: 0, y: fromY, scale: 0.98 });

      const tl = gsap.timeline();
      tl.to(scrimRef.current, { autoAlpha: 1, duration: 0.28, ease: 'power2.out' }).to(
        panelRef.current,
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.42, ease: 'power2.out' },
        '-=0.14'
      );

      const cards = rootRef.current?.querySelectorAll('.eng-starter-choice');
      if (cards?.length) {
        tl.fromTo(
          cards,
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.32, stagger: 0.04, ease: 'power2.out' },
          '-=0.22'
        );
      }

      panelRef.current?.focus();
    },
    { scope: rootRef }
  );

  useGSAP(
    () => {
      if (!tabReady.current) {
        tabReady.current = true;
        return;
      }
      if (prefersReducedMotion() || !bodyRef.current) return;
      gsap.fromTo(
        bodyRef.current,
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.28, ease: 'power2.out' }
      );
      const cards = bodyRef.current.querySelectorAll('.eng-starter-choice');
      if (cards.length) {
        gsap.fromTo(
          cards,
          { autoAlpha: 0, y: 8 },
          { autoAlpha: 1, y: 0, duration: 0.28, stagger: 0.035, ease: 'power2.out', delay: 0.04 }
        );
      }
    },
    { dependencies: [tab], scope: rootRef, revertOnUpdate: true }
  );

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const active = rootRef.current?.querySelector('.eng-starter-choice.is-active');
      if (!active) return;
      gsap.fromTo(active, { scale: 0.98 }, { scale: 1, duration: 0.28, ease: 'back.out(1.4)' });
    },
    { dependencies: [selectedId], scope: rootRef }
  );

  const finish = contextSafe((action: () => void) => {
    if (exitingRef.current) return;
    if (prefersReducedMotion()) {
      action();
      return;
    }
    exitingRef.current = true;
    setExiting(true);
    const tl = gsap.timeline({ onComplete: action });
    tl.to(
      panelRef.current,
      { autoAlpha: 0, y: 16, scale: 0.98, duration: 0.22, ease: 'power2.in' },
      0
    ).to(scrimRef.current, { autoAlpha: 0, duration: 0.2, ease: 'power2.in' }, 0.04);
  });

  useGSAP(
    () => {
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') finish(onDismiss);
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    },
    { dependencies: [finish, onDismiss] }
  );

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="eng-starter-title"
    >
      <div
        ref={scrimRef}
        className="absolute inset-0 bg-black/75 backdrop-blur-md"
        onClick={() => finish(onDismiss)}
      />

      <div
        ref={panelRef}
        tabIndex={-1}
        className="eng-starter-modal relative w-full max-w-3xl max-h-[min(920px,100dvh)] overflow-y-auto rounded-t-md sm:rounded-md border border-white/10 shadow-2xl outline-none"
        style={{
          background: 'linear-gradient(165deg, #1a1612 0%, #101010 45%, #16120e 100%)',
        }}
      >
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-sea-deep via-sea to-sea-bright" />

        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 pt-6 pb-3">
          <div className="min-w-0">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-sea mb-2">
              Site Sizing
            </p>
            <h2 id="eng-starter-title" className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              How do you want to start?
            </h2>
            <p className="text-base sm:text-lg text-stone-300 mt-3 leading-relaxed max-w-xl">
              Load a Philippine market template, or enter the site by hand. You can change every
              number later.
            </p>
          </div>
          <button
            type="button"
            onClick={() => finish(onDismiss)}
            className="inline-flex items-center justify-center rounded-md border border-white/20 bg-white/5 text-white hover:bg-white/10 shrink-0 min-h-11 min-w-11"
            aria-label="Close starting point"
            disabled={exiting}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 sm:px-6 pb-2">
          <div className="vs-segment max-w-lg" role="tablist" aria-label="Starting point">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'template'}
              className={`vs-segment-btn min-h-12 text-base ${tab === 'template' ? 'vs-segment-btn-active' : ''}`}
              onClick={() => setTab('template')}
            >
              <span className="inline-flex items-center justify-center gap-2">
                <LayoutTemplate className="w-5 h-5" />
                Use a template
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'manual'}
              className={`vs-segment-btn min-h-12 text-base ${tab === 'manual' ? 'vs-segment-btn-active' : ''}`}
              onClick={() => setTab('manual')}
            >
              <span className="inline-flex items-center justify-center gap-2">
                <PenLine className="w-5 h-5" />
                Enter manually
              </span>
            </button>
          </div>
        </div>

        <div ref={bodyRef}>
          {tab === 'template' ? (
            <div className="px-5 sm:px-6 pt-3 pb-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ENGINEERING_SITE_TEMPLATES.map((tpl) => {
                  const Icon = ICONS[tpl.id];
                  const active = selectedId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setSelectedId(tpl.id)}
                      className={`eng-starter-card eng-starter-choice min-h-[6.5rem] ${active ? 'is-active' : ''}`}
                      aria-pressed={active}
                    >
                      <div className="flex items-start gap-3">
                        <span className={`eng-starter-card-icon ${active ? 'is-active' : ''}`}>
                          <Icon className="w-5 h-5" />
                        </span>
                        <div className="min-w-0 text-left">
                          <div className="flex items-center gap-2">
                            <span className="text-base font-semibold leading-snug">
                              {tpl.name}
                            </span>
                            {active && <Check className="w-5 h-5 shrink-0" />}
                          </div>
                          <p className="eng-starter-card-desc text-sm leading-relaxed mt-1.5 line-clamp-2">
                            {tpl.description}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="eng-starter-detail rounded-xl px-4 py-4 space-y-2">
                <p className="text-lg font-semibold text-white">{selected.name}</p>
                <p className="text-base text-stone-300 leading-relaxed">{selected.description}</p>
                <p className="text-sm sm:text-base text-stone-400">
                  {selected.locationHint} · {selected.serviceCapacityKva} kVA ·{' '}
                  {selected.chargers.map(chargerLabel).join(', ')}
                </p>
                <p className="text-sm text-stone-400 leading-relaxed">{selected.sourceNote}</p>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  className="vs-btn-primary min-h-11"
                  disabled={exiting}
                  onClick={() => finish(() => onApply(selected.id))}
                >
                  Apply template
                </button>
              </div>
            </div>
          ) : (
            <div className="px-5 sm:px-6 pt-3 pb-6 space-y-4">
              <div className="eng-starter-detail rounded-xl px-4 py-4 space-y-2">
                <p className="text-lg font-semibold text-white">Blank engineering study</p>
                <p className="text-base text-stone-300 leading-relaxed">
                  Starts at 300 kVA, three-phase, with one 30 kW DC charger. Enter the nameplate,
                  building loads, and charger counts yourself.
                </p>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  className="vs-btn-primary min-h-11"
                  disabled={exiting}
                  onClick={() => finish(() => onApply('manual'))}
                >
                  Start with a blank site
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
