import { ArrowDown, ArrowRight, Compass } from 'lucide-react';
import { scrollToScene } from '../../animations/scrollController';
import { MagneticButton } from '../motion/MagneticButton';
import { EditorialReveal } from '../motion/EditorialReveal';

export function HeroSection() {
  return (
    <section
      id="hero"
      data-scene-id="hero"
      className="relative min-h-[112vh] flex flex-col justify-between pt-28 pb-14 px-4 sm:px-6 lg:px-8 pointer-events-none"
    >
      <div className="mx-auto w-full max-w-7xl my-auto">
        <div className="max-w-3xl pointer-events-auto">
          <EditorialReveal>
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#1a1a1a]/10 bg-white/85 px-4 py-1.5 backdrop-blur-md shadow-xs mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-[#a67c52]" />
              <span className="font-mono-tech text-[11px] tracking-[0.24em] uppercase text-[#54351f]">
                01 · Raw Timber Showroom
              </span>
            </div>
          </EditorialReveal>

          <EditorialReveal delay={0.08}>
            <h1 className="font-display text-5xl sm:text-7xl lg:text-[5.5rem] font-medium leading-[0.96] tracking-tight text-[#1a1a1a]">
              From Nature to{' '}
              <span className="italic text-[#a67c52]">Masterpiece.</span>
            </h1>
          </EditorialReveal>

          <EditorialReveal delay={0.16}>
            <p className="mt-6 text-lg sm:text-2xl font-normal tracking-wide text-[#3d3832] max-w-xl">
              Premium Timber. Timeless Craftsmanship.
            </p>
            <p className="mt-3 text-sm sm:text-base text-[#5a544c] max-w-lg leading-relaxed rounded-2xl bg-white/65 px-3 py-2 backdrop-blur-[2px] -ml-3">
              Scroll to witness raw forest timber section into architectural planks and
              continuously assemble into tables, seating, doors, beds, and bespoke cabinetry.
            </p>
          </EditorialReveal>

          <EditorialReveal delay={0.24}>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <MagneticButton
                onClick={() => scrollToScene('catalogue')}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#54351f] px-7 py-3.5 text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-white shadow-[0_12px_28px_rgba(84,53,31,0.22)] hover:bg-[#3f2716]"
              >
                Explore Products
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>

              <MagneticButton
                onClick={() => scrollToScene('contact')}
                className="inline-flex items-center gap-2.5 rounded-full border border-[#1a1a1a]/18 bg-white/90 px-7 py-3.5 text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-[#1a1a1a] backdrop-blur-md hover:border-[#54351f] hover:text-[#54351f]"
              >
                Get a Quote
              </MagneticButton>

              <button
                type="button"
                onClick={() => scrollToScene('showroom')}
                className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase text-[#54351f] hover:text-[#a67c52] px-2 py-2 cursor-pointer"
              >
                <Compass className="h-4 w-4 text-[#a67c52]" />
                Skip to 3D Showroom
              </button>
            </div>
          </EditorialReveal>
        </div>
      </div>

      {/* Scroll Invitation */}
      <div className="mx-auto w-full max-w-7xl flex items-center justify-between text-xs text-[#5a544c]">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#1a1a1a]/15 bg-white/85 shadow-xs animate-bounce">
            <ArrowDown className="h-3.5 w-3.5 text-[#54351f]" />
          </span>
          <span className="font-mono-tech uppercase tracking-[0.22em]">
            Scroll to begin timber transformation
          </span>
        </div>
        <span className="hidden sm:inline font-mono-tech uppercase tracking-[0.2em] text-[#a67c52]">
          White Studio 3D · Continuous Scroll
        </span>
      </div>
    </section>
  );
}
