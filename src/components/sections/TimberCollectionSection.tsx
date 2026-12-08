import { ArrowRight, Sparkles } from 'lucide-react';
import { TIMBER_SPECIES } from '../../config/timberConfig';
import { useViewportLayout } from '../../config/responsiveLayout';
import {
  scrollToScene,
  setActiveSpeciesIndex,
  setHoveredSpeciesIndex,
} from '../../animations/scrollController';
import { useScrollUI } from '../../hooks/useScrollProgress';
import { MagneticButton } from '../motion/MagneticButton';
import type { WoodSpeciesId } from '../../types';

interface TimberCollectionSectionProps {
  onEnquireSpecies: (species: WoodSpeciesId) => void;
}

export function TimberCollectionSection({
  onEnquireSpecies,
}: TimberCollectionSectionProps) {
  const { selectedSpeciesIndex } = useScrollUI();
  const { layoutMode } = useViewportLayout();
  const isPortraitMobile = layoutMode === 'mobile-portrait';
  const isLandscapeCompact = layoutMode === 'landscape-compact';
  const active = TIMBER_SPECIES[selectedSpeciesIndex] ?? TIMBER_SPECIES[0];

  const handleEnquire = () => {
    onEnquireSpecies(active.id);
    scrollToScene('contact');
  };

  if (isPortraitMobile) {
    return (
      <section
        id="collection"
        data-scene-id="collection"
        className="relative min-h-[155svh] px-4 sm:px-6 pointer-events-none scroll-mt-16"
      >
        <div className="sticky top-0 h-[100dvh] flex flex-col justify-between pt-[74px] pb-4">
          {/* Top Zone: Chapter Header & Active Species */}
          <div className="mx-auto w-full max-w-2xl pointer-events-auto">
            <div className="rounded-2xl border border-[#1a1a1a]/10 bg-white/92 px-4 py-3 sm:px-6 sm:py-4 backdrop-blur-md shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[#a67c52]">
                  03 · Timber Collection
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#a67c52]/30 bg-[#f8f7f4] px-2.5 py-0.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#54351f]">
                  <Sparkles className="h-2.5 w-2.5 text-[#a67c52]" />
                  {active.tag}
                </span>
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <h2 className="font-display text-[clamp(1.7rem,7vw,2.5rem)] font-medium leading-tight text-[#1a1a1a]">
                  {active.name}
                </h2>
                <span className="font-mono-tech text-[10px] tracking-[0.12em] uppercase text-[#a67c52] shrink-0">
                  {active.toneName}
                </span>
              </div>
            </div>
          </div>

          {/* Open Center 3D Stage Window for Interactive Timber Blocks */}
          <div aria-hidden="true" className="flex-1 min-h-[34dvh]" />

          {/* Bottom Zone: Touch-friendly Species Tabs + Info + CTA */}
          <div className="mx-auto w-full max-w-2xl pointer-events-auto">
            <div className="rounded-2xl border border-[#1a1a1a]/10 bg-white/94 p-4 sm:p-5 backdrop-blur-md shadow-[0_18px_50px_rgba(26,26,26,0.08)]">
              <div
                className="flex gap-2 overflow-x-auto no-scrollbar pb-1"
                role="tablist"
                aria-label="Timber Species"
              >
                {TIMBER_SPECIES.map((spec, idx) => {
                  const selected = idx === selectedSpeciesIndex;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveSpeciesIndex(idx)}
                      className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium tracking-[0.08em] uppercase transition cursor-pointer ${
                        selected
                          ? 'bg-[#54351f] text-white shadow-sm'
                          : 'border border-[#1a1a1a]/12 bg-[#f8f7f4] text-[#1a1a1a]/80 hover:border-[#a67c52]'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-black/15"
                        style={{ backgroundColor: spec.baseColor }}
                      />
                      {spec.name}
                    </button>
                  );
                })}
              </div>

              <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[#3d3832] line-clamp-2">
                {active.summary}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <MagneticButton
                  onClick={handleEnquire}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#54351f] px-5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-[#3f2716]"
                >
                  Enquire About {active.name}
                  <ArrowRight className="h-3.5 w-3.5" />
                </MagneticButton>
                <span className="text-[10px] text-[#6b655d]">
                  Tap 3D wood blocks to inspect
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="collection"
      data-scene-id="collection"
      className={`relative px-4 sm:px-6 lg:px-8 pointer-events-none scroll-mt-16 ${
        isLandscapeCompact ? 'min-h-[160svh]' : 'min-h-[210vh]'
      }`}
    >
      <div className="sticky top-0 h-[100dvh] flex items-center pt-14">
        <div className="mx-auto w-full max-w-7xl grid grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className={`${isLandscapeCompact ? 'col-span-6' : 'col-span-6'}`} />

          <div className={`${isLandscapeCompact ? 'col-span-6' : 'col-span-6'} pointer-events-auto`}>
            <div
              className={`rounded-3xl border border-[#1a1a1a]/10 bg-white/92 backdrop-blur-md shadow-[0_24px_60px_rgba(26,26,26,0.07)] ${
                isLandscapeCompact ? 'p-4' : 'p-6 xl:p-9'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-tech text-[11px] tracking-[0.24em] uppercase text-[#a67c52]">
                  03 · Timber Collection
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#a67c52]/30 bg-[#f8f7f4] px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#54351f]">
                  <Sparkles className="h-3 w-3 text-[#a67c52]" />
                  {active.tag} · Pending Confirmation
                </span>
              </div>

              {/* Species Switcher Pills */}
              <div
                className={`flex gap-2 overflow-x-auto no-scrollbar sm:flex-wrap ${isLandscapeCompact ? 'mt-2.5' : 'mt-5'}`}
                role="tablist"
                aria-label="Timber Species"
              >
                {TIMBER_SPECIES.map((spec, idx) => {
                  const selected = idx === selectedSpeciesIndex;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveSpeciesIndex(idx)}
                      onMouseEnter={() => setHoveredSpeciesIndex(idx)}
                      onMouseLeave={() => setHoveredSpeciesIndex(null)}
                      className={`inline-flex min-h-[38px] shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium tracking-[0.1em] uppercase transition cursor-pointer ${
                        selected
                          ? 'bg-[#54351f] text-white shadow-sm'
                          : 'border border-[#1a1a1a]/12 bg-[#f8f7f4] text-[#1a1a1a]/80 hover:border-[#a67c52]'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-black/15"
                        style={{ backgroundColor: spec.baseColor }}
                      />
                      {spec.name}
                    </button>
                  );
                })}
              </div>

              <div className={isLandscapeCompact ? 'mt-2.5' : 'mt-5'}>
                <h2 className={`font-display font-medium text-[#1a1a1a] ${isLandscapeCompact ? 'text-2xl' : 'text-4xl xl:text-5xl'}`}>
                  {active.name}
                </h2>
                <p className="mt-1 font-mono-tech text-xs tracking-[0.16em] uppercase text-[#a67c52]">
                  Tone Profile: {active.toneName}
                </p>
                <p className={`leading-relaxed text-[#3d3832] ${isLandscapeCompact ? 'mt-1.5 text-xs line-clamp-2' : 'mt-3 text-sm xl:text-base'}`}>
                  {active.summary}
                </p>

                {!isLandscapeCompact && (
                  <ul className="mt-4 space-y-2 border-t border-[#1a1a1a]/10 pt-4">
                    {active.sampleNotes.map((note, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs xl:text-sm text-[#5a544c]"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#a67c52]" />
                        {note}
                      </li>
                    ))}
                  </ul>
                )}

                <div className={`flex flex-wrap items-center gap-3 ${isLandscapeCompact ? 'mt-3' : 'mt-6'}`}>
                  <MagneticButton
                    onClick={handleEnquire}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#54351f] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#3f2716]"
                  >
                    Enquire About {active.name}
                    <ArrowRight className="h-4 w-4" />
                  </MagneticButton>
                  {!isLandscapeCompact && (
                    <span className="text-[11px] text-[#6b655d]">
                      Click or hover 3D blocks to inspect grain &amp; end-rings
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
