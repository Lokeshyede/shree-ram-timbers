import { ArrowDown, ArrowRight, Compass } from 'lucide-react';
import { scrollToScene } from '../../animations/scrollController';
import { useViewportLayout } from '../../config/responsiveLayout';
import { MagneticButton } from '../motion/MagneticButton';
import { EditorialReveal } from '../motion/EditorialReveal';

export function HeroSection() {
  const { layoutMode } = useViewportLayout();
  const isPortraitMobile = layoutMode === 'mobile-portrait';
  const isLandscapeCompact = layoutMode === 'landscape-compact';

  if (isPortraitMobile) {
    return (
      <section
        id="hero"
        data-scene-id="hero"
        className="relative min-h-[104dvh] flex flex-col justify-between pt-[76px] pb-5 px-4 sm:px-6 pointer-events-none scroll-mt-16"
      >
        {/* Top Zone: Headline & Tagline above the 3D Stage */}
        <div className="mx-auto w-full max-w-2xl pointer-events-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#1a1a1a]/10 bg-white/90 px-3.5 py-1 backdrop-blur-md shadow-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-[#a67c52]" />
            <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[#54351f]">
              01 · Raw Timber Showcase
            </span>
          </div>

          <h1 className="mt-2.5 font-display text-[clamp(2rem,8.5vw,3.4rem)] font-medium leading-[0.98] tracking-tight text-[#1a1a1a]">
            Strong Foundations.{' '}
            <span className="italic text-[#a67c52]">Reliable Solutions.</span>
          </h1>

          <p className="mt-1.5 text-xs sm:text-base font-normal tracking-wide text-[#3d3832]">
            Quality Timber. Precision Craftsmanship. Reliable Packaging.
          </p>
        </div>

        {/* Dedicated Open Center 3D Stage Window */}
        <div
          aria-hidden="true"
          className="flex-1 min-h-[35dvh] w-full"
        />

        {/* Bottom Zone: Description, CTAs & Scroll Cue below the 3D Scene */}
        <div className="mx-auto w-full max-w-2xl pointer-events-auto space-y-3">
          <p className="rounded-2xl border border-[#1a1a1a]/8 bg-white/94 px-3.5 py-2 text-[11px] sm:text-sm text-[#4a453e] leading-relaxed backdrop-blur-md shadow-xs">
            Scroll to watch raw timber transform into industrial wooden packaging boxes, crates, pallets, and precision door frames.
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <MagneticButton
              onClick={() => scrollToScene('catalogue')}
              className="inline-flex min-h-[42px] flex-1 sm:flex-none items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#54351f] px-4 py-2 text-[11px] sm:text-xs font-medium tracking-[0.1em] uppercase text-white shadow-[0_10px_24px_rgba(84,53,31,0.22)] hover:bg-[#3f2716]"
            >
              Explore Products
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </MagneticButton>

            <MagneticButton
              onClick={() => scrollToScene('contact')}
              className="inline-flex min-h-[42px] flex-1 sm:flex-none items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#1a1a1a]/18 bg-white/94 px-4 py-2 text-[11px] sm:text-xs font-medium tracking-[0.1em] uppercase text-[#1a1a1a] backdrop-blur-md hover:border-[#54351f]"
            >
              Get a Quote
            </MagneticButton>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px] text-[#5a544c] pt-1">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#1a1a1a]/15 bg-white/90 shadow-xs animate-bounce">
                <ArrowDown className="h-3 w-3 text-[#54351f]" />
              </span>
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em]">
                Scroll to animate
              </span>
            </div>

            <button
              type="button"
              onClick={() => scrollToScene('showroom')}
              className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-medium uppercase tracking-[0.14em] text-[#54351f] hover:text-[#a67c52] py-1 cursor-pointer"
            >
              <Compass className="h-3.5 w-3.5 text-[#a67c52]" />
              3D Showroom
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="hero"
      data-scene-id="hero"
      className={`relative flex flex-col justify-between px-4 sm:px-6 lg:px-8 pointer-events-none scroll-mt-16 ${
        isLandscapeCompact ? 'min-h-[104dvh] pt-[68px] pb-4' : 'min-h-[110vh] pt-28 pb-14'
      }`}
    >
      <div className="mx-auto w-full max-w-7xl my-auto">
        <div
          className={`pointer-events-auto ${
            isLandscapeCompact ? 'max-w-[52%]' : 'lg:max-w-[46%] xl:max-w-xl'
          }`}
        >
          <EditorialReveal>
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#1a1a1a]/10 bg-white/88 px-4 py-1.5 backdrop-blur-md shadow-xs mb-4 sm:mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-[#a67c52]" />
              <span className="font-mono-tech text-[11px] tracking-[0.24em] uppercase text-[#54351f]">
                01 · Raw Timber Showcase
              </span>
            </div>
          </EditorialReveal>

          <EditorialReveal delay={0.08}>
            <h1
              className={`font-display font-medium leading-[0.96] tracking-tight text-[#1a1a1a] ${
                isLandscapeCompact
                  ? 'text-3xl sm:text-4xl'
                  : 'text-5xl sm:text-6xl lg:text-[4.4rem] xl:text-[5.25rem]'
              }`}
            >
              Strong Foundations.{' '}
              <span className="italic text-[#a67c52]">Reliable Solutions.</span>
            </h1>
          </EditorialReveal>

          <EditorialReveal delay={0.16}>
            <p
              className={`font-normal tracking-wide text-[#3d3832] max-w-xl ${
                isLandscapeCompact ? 'mt-2 text-sm' : 'mt-5 text-lg xl:text-2xl'
              }`}
            >
              Quality Timber. Precision Craftsmanship. Reliable Packaging.
            </p>
            {!isLandscapeCompact && (
              <p className="mt-3 text-sm xl:text-base text-[#5a544c] max-w-lg leading-relaxed rounded-2xl bg-white/80 px-3.5 py-2.5 backdrop-blur-xs -ml-3.5">
                Scroll to witness raw timber section into planks and continuously assemble into industrial packaging boxes, crates, pallets, and precision door frames.
              </p>
            )}
          </EditorialReveal>

          <EditorialReveal delay={0.24}>
            <div className={`flex flex-wrap items-center gap-3 sm:gap-4 ${isLandscapeCompact ? 'mt-4' : 'mt-8'}`}>
              <MagneticButton
                onClick={() => scrollToScene('catalogue')}
                className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full bg-[#54351f] px-6 py-3 text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-white shadow-[0_12px_28px_rgba(84,53,31,0.22)] hover:bg-[#3f2716]"
              >
                Explore Products
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>

              <MagneticButton
                onClick={() => scrollToScene('contact')}
                className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-[#1a1a1a]/18 bg-white/92 px-6 py-3 text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-[#1a1a1a] backdrop-blur-md hover:border-[#54351f] hover:text-[#54351f]"
              >
                Get a Quote
              </MagneticButton>

              {!isLandscapeCompact && (
                <button
                  type="button"
                  onClick={() => scrollToScene('showroom')}
                  className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase text-[#54351f] hover:text-[#a67c52] px-2 py-2 cursor-pointer"
                >
                  <Compass className="h-4 w-4 text-[#a67c52]" />
                  Skip to 3D Showroom
                </button>
              )}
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
        <span className="hidden md:inline font-mono-tech uppercase tracking-[0.2em] text-[#a67c52]">
          White Studio 3D · Continuous Scroll
        </span>
      </div>
    </section>
  );
}