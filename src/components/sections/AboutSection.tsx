import { useViewportLayout } from '../../config/responsiveLayout';
import { EditorialReveal } from '../motion/EditorialReveal';

export function AboutSection() {
  const { layoutMode } = useViewportLayout();
  const isPortraitMobile = layoutMode === 'mobile-portrait';
  const isLandscapeCompact = layoutMode === 'landscape-compact';

  if (isPortraitMobile) {
    return (
      <section
        id="about"
        data-scene-id="about"
        className="relative min-h-[215svh] px-4 sm:px-6 pointer-events-none scroll-mt-16"
      >
        <div className="sticky top-0 h-[100dvh] flex flex-col justify-between pt-[74px] pb-4">
          {/* Top Zone: Heading Above 3D Scene */}
          <div className="mx-auto w-full max-w-2xl pointer-events-auto">
            <div className="rounded-2xl border border-[#1a1a1a]/10 bg-[#f8f7f4]/92 px-4 py-3.5 sm:px-6 sm:py-4 backdrop-blur-md shadow-sm">
              <span className="font-mono-tech text-[10px] tracking-[0.22em] uppercase text-[#a67c52]">
                02 · Nature to Timber
              </span>
              <h2 className="mt-1 font-display text-[clamp(1.65rem,6.5vw,2.6rem)] font-medium leading-[1.04] text-[#1a1a1a]">
                Rooted in Nature.{' '}
                <span className="italic text-[#a67c52]">Defined by Quality.</span>
              </h2>
            </div>
          </div>

          {/* Open Middle 3D Stage */}
          <div aria-hidden="true" className="flex-1 min-h-[34dvh]" />

          {/* Bottom Zone: Description & Pillars Below 3D Scene */}
          <div className="mx-auto w-full max-w-2xl pointer-events-auto">
            <div className="rounded-2xl border border-[#1a1a1a]/10 bg-white/92 p-4 sm:p-5 backdrop-blur-md shadow-[0_16px_45px_rgba(26,26,26,0.06)]">
              <p className="text-xs sm:text-sm leading-relaxed text-[#3d3832]">
                <strong className="font-semibold text-[#1a1a1a]">SHREERAM TIMBERS</strong>{' '}
                processes natural wood where raw forest logs reveal grain geometry and section cleanly
                into structural planks for industrial packaging, door frames, and architectural applications.
              </p>

              <div className="mt-3 grid grid-cols-3 gap-2.5 border-t border-[#1a1a1a]/10 pt-3">
                <div>
                  <span className="block font-display text-base sm:text-lg font-medium text-[#54351f]">Grain</span>
                  <span className="block text-[11px] leading-tight text-[#5a544c]">
                    Aligned structural figure
                  </span>
                </div>
                <div>
                  <span className="block font-display text-base sm:text-lg font-medium text-[#54351f]">Form</span>
                  <span className="block text-[11px] leading-tight text-[#5a544c]">
                    Precision sections
                  </span>
                </div>
                <div>
                  <span className="block font-display text-base sm:text-lg font-medium text-[#54351f]">Function</span>
                  <span className="block text-[11px] leading-tight text-[#5a544c]">
                    Industrial reliability
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="about"
      data-scene-id="about"
      className={`relative px-4 sm:px-6 lg:px-8 pointer-events-none scroll-mt-16 ${
        isLandscapeCompact ? 'min-h-[190svh]' : 'min-h-[240vh]'
      }`}
    >
      <div className="sticky top-0 h-[100dvh] flex items-center pt-14">
        <div className="mx-auto w-full max-w-7xl grid grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className={`${isLandscapeCompact ? 'col-span-6' : 'col-span-5'} pointer-events-auto`}>
            <div
              className={`rounded-3xl border border-[#1a1a1a]/10 bg-[#f8f7f4]/92 backdrop-blur-md shadow-[0_24px_60px_rgba(26,26,26,0.06)] ${
                isLandscapeCompact ? 'p-4' : 'p-7 xl:p-10'
              }`}
            >
              <EditorialReveal>
                <span className="font-mono-tech text-[11px] tracking-[0.24em] uppercase text-[#a67c52]">
                  02 · Nature to Timber
                </span>
                <h2
                  className={`font-display font-medium leading-[1.03] text-[#1a1a1a] ${
                    isLandscapeCompact ? 'mt-1.5 text-2xl' : 'mt-4 text-4xl xl:text-6xl'
                  }`}
                >
                  Rooted in Nature.{' '}
                  <span className="italic text-[#a67c52]">Defined by Quality.</span>
                </h2>
              </EditorialReveal>

              <EditorialReveal delay={0.1}>
                <p className={`leading-relaxed text-[#3d3832] ${isLandscapeCompact ? 'mt-2 text-xs' : 'mt-5 text-sm xl:text-base'}`}>
                  <strong className="font-semibold text-[#1a1a1a]">SHREERAM TIMBERS</strong>{' '}
                  brings focus to the enduring character of natural wood—where raw forest logs
                  reveal their internal grain geometry, warm tonal variation, and structural
                  potential for industrial and architectural applications.
                </p>
                {!isLandscapeCompact && (
                  <p className="mt-4 text-sm xl:text-base leading-relaxed text-[#5a544c]">
                    From thoughtfully sectioned timber cants and seasoned planks to precision
                    door frames and industrial packaging solutions, each piece celebrates natural
                    grain alignment, structural integrity, and honest functional form.
                  </p>
                )}
              </EditorialReveal>

              {!isLandscapeCompact && (
                <EditorialReveal delay={0.16}>
                  <div className="mt-6 grid grid-cols-3 gap-4 border-t border-[#1a1a1a]/10 pt-5">
                    <div>
                      <span className="block font-display text-xl font-medium text-[#54351f]">Grain</span>
                      <span className="mt-1 block text-xs text-[#5a544c]">
                        Aligned longitudinal figure
                      </span>
                    </div>
                    <div>
                      <span className="block font-display text-xl font-medium text-[#54351f]">Form</span>
                      <span className="mt-1 block text-xs text-[#5a544c]">
                        Precision plank sections
                      </span>
                    </div>
                    <div>
                      <span className="block font-display text-xl font-medium text-[#54351f]">Function</span>
                      <span className="mt-1 block text-xs text-[#5a544c]">
                        Industrial & architectural reliability
                      </span>
                    </div>
                  </div>
                </EditorialReveal>
              )}
            </div>
          </div>

          <div className={`${isLandscapeCompact ? 'col-span-6' : 'col-span-7'}`} />
        </div>
      </div>
    </section>
  );
}