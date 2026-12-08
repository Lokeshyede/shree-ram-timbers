import { ArrowRight, Sparkles } from 'lucide-react';
import { TIMBER_SPECIES } from '../../config/timberConfig';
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
  const active = TIMBER_SPECIES[selectedSpeciesIndex] ?? TIMBER_SPECIES[0];

  const handleEnquire = () => {
    onEnquireSpecies(active.id);
    scrollToScene('contact');
  };

  return (
    <section
      id="collection"
      data-scene-id="collection"
      className="relative min-h-[210vh] px-4 sm:px-6 lg:px-8 pointer-events-none"
    >
      <div className="sticky top-0 h-screen flex items-center">
        <div className="mx-auto w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="hidden lg:block lg:col-span-6" />

          <div className="lg:col-span-6 pointer-events-auto">
            <div className="rounded-3xl border border-[#1a1a1a]/10 bg-white/88 p-6 sm:p-9 backdrop-blur-md shadow-[0_24px_60px_rgba(26,26,26,0.07)]">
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
              <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Timber Species">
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
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium tracking-[0.1em] uppercase transition cursor-pointer ${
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

              <div className="mt-6">
                <h2 className="font-display text-4xl sm:text-5xl font-medium text-[#1a1a1a]">
                  {active.name}
                </h2>
                <p className="mt-1 font-mono-tech text-xs tracking-[0.16em] uppercase text-[#a67c52]">
                  Tone Profile: {active.toneName}
                </p>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#3d3832]">
                  {active.summary}
                </p>

                <ul className="mt-5 space-y-2 border-t border-[#1a1a1a]/10 pt-4">
                  {active.sampleNotes.map((note, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-[#5a544c]"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#a67c52]" />
                      {note}
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <MagneticButton
                    onClick={handleEnquire}
                    className="inline-flex items-center gap-2 rounded-full bg-[#54351f] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#3f2716]"
                  >
                    Enquire About {active.name}
                    <ArrowRight className="h-4 w-4" />
                  </MagneticButton>
                  <span className="text-[11px] text-[#6b655d]">
                    Click or hover 3D blocks to inspect grain &amp; end-rings
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
