import { CRAFTSMANSHIP_STAGES } from '../../data/craftsmanship';
import { setCraftsmanshipStage } from '../../animations/scrollController';
import { useViewportLayout } from '../../config/responsiveLayout';
import { useScrollUI } from '../../hooks/useScrollProgress';

export function CraftsmanshipSection() {
  const { craftsmanshipStage } = useScrollUI();
  const { layoutMode } = useViewportLayout();
  const isPortraitMobile = layoutMode === 'mobile-portrait';
  const isLandscapeCompact = layoutMode === 'landscape-compact';
  const currentStage = CRAFTSMANSHIP_STAGES[craftsmanshipStage] ?? CRAFTSMANSHIP_STAGES[0];

  if (isPortraitMobile) {
    return (
      <section
        id="craftsmanship"
        data-scene-id="craftsmanship"
        className="relative min-h-[245svh] px-4 sm:px-6 pointer-events-none scroll-mt-16"
      >
        <div className="sticky top-0 h-[100dvh] flex flex-col justify-between pt-[74px] pb-4">
          {/* Top Header */}
          <div className="mx-auto w-full max-w-2xl pointer-events-auto">
            <div className="rounded-2xl border border-[#1a1a1a]/10 bg-white/92 px-4 py-3 sm:px-6 sm:py-4 backdrop-blur-md shadow-sm">
              <span className="font-mono-tech text-[10px] tracking-[0.22em] uppercase text-[#a67c52]">
                10 · Industrial Timber Craftsmanship
              </span>
              <h2 className="mt-1 font-display text-[clamp(1.65rem,6.5vw,2.5rem)] font-medium leading-[1.04] text-[#1a1a1a]">
                From Raw Form to{' '}
                <span className="italic text-[#a67c52]">Industrial Precision.</span>
              </h2>
            </div>
          </div>

          {/* Open Center 3D Joinery Stage */}
          <div aria-hidden="true" className="flex-1 min-h-[34dvh]" />

          {/* Bottom Interactive Stage Scroller */}
          <div className="mx-auto w-full max-w-2xl pointer-events-auto">
            <div className="rounded-2xl border border-[#1a1a1a]/10 bg-white/94 p-4 sm:p-5 backdrop-blur-md shadow-[0_18px_50px_rgba(26,26,26,0.08)]">
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {CRAFTSMANSHIP_STAGES.map((stage, idx) => {
                  const active = idx === craftsmanshipStage;
                  return (
                    <button
                      key={stage.stepNumber}
                      type="button"
                      onClick={() => setCraftsmanshipStage(idx)}
                      className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs transition cursor-pointer ${
                        active
                          ? 'border-[#54351f] bg-[#54351f] text-white font-medium shadow-xs'
                          : 'border-[#1a1a1a]/12 bg-[#f8f7f4] text-[#1a1a1a]/80 hover:border-[#a67c52]'
                      }`}
                    >
                      <span className="font-mono-tech text-[10px] opacity-80">
                        {stage.stepNumber}
                      </span>
                      <span>{stage.title}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 border-t border-[#1a1a1a]/8 pt-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-lg font-medium text-[#1a1a1a]">
                    {currentStage.title}
                  </span>
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#a67c52]">
                    {currentStage.subtitle}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#4a453e]">
                  {currentStage.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="craftsmanship"
      data-scene-id="craftsmanship"
      className={`relative px-4 sm:px-6 lg:px-8 pointer-events-none scroll-mt-16 ${
        isLandscapeCompact ? 'min-h-[205svh]' : 'min-h-[255vh]'
      }`}
    >
      <div className="sticky top-0 h-[100dvh] flex items-center pt-14">
        <div className="mx-auto w-full max-w-7xl grid grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className={`${isLandscapeCompact ? 'col-span-6' : 'col-span-6'} pointer-events-auto`}>
            <div
              className={`rounded-3xl border border-[#1a1a1a]/10 bg-white/92 backdrop-blur-md shadow-[0_24px_60px_rgba(26,26,26,0.07)] ${
                isLandscapeCompact ? 'p-4' : 'p-6 xl:p-9'
              }`}
            >
              <span className="font-mono-tech text-[11px] tracking-[0.24em] uppercase text-[#a67c52]">
                10 · Industrial Timber Craftsmanship Journey
              </span>

              <h2 className={`font-display font-medium text-[#1a1a1a] ${isLandscapeCompact ? 'mt-1.5 text-2xl' : 'mt-3 text-4xl xl:text-5xl'}`}>
                From Raw Form to{' '}
                <span className="italic text-[#a67c52]">Industrial Precision.</span>
              </h2>

              {!isLandscapeCompact && (
                <p className="mt-3 text-xs xl:text-sm text-[#5a544c] leading-relaxed">
                  A conceptual timeline tracing how timber progresses from initial selection
                  to finished industrial wooden products. Click or scroll through each stage.
                </p>
              )}

              <div className={isLandscapeCompact ? 'mt-3 flex gap-1.5 overflow-x-auto no-scrollbar pb-1' : 'mt-5 space-y-2'}>
                {CRAFTSMANSHIP_STAGES.map((stage, idx) => {
                  const active = idx === craftsmanshipStage;
                  return isLandscapeCompact ? (
                    <button
                      key={stage.stepNumber}
                      type="button"
                      onClick={() => setCraftsmanshipStage(idx)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs cursor-pointer ${
                        active
                          ? 'border-[#54351f] bg-[#54351f] text-white'
                          : 'border-[#1a1a1a]/12 bg-[#f8f7f4] text-[#1a1a1a]'
                      }`}
                    >
                      <span>{stage.stepNumber}</span>
                      <span>{stage.title}</span>
                    </button>
                  ) : (
                    <button
                      key={stage.stepNumber}
                      type="button"
                      onClick={() => setCraftsmanshipStage(idx)}
                      className={`w-full rounded-2xl border p-3 text-left transition cursor-pointer ${
                        active
                          ? 'border-[#a67c52] bg-[#f8f7f4] shadow-sm'
                          : 'border-[#1a1a1a]/8 bg-white hover:border-[#a67c52]/45'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <span className="font-mono-tech text-xs font-medium text-[#a67c52]">
                            {stage.stepNumber}
                          </span>
                          <span className="font-medium text-sm text-[#1a1a1a]">
                            {stage.title}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#54351f] hidden xl:inline">
                          {stage.subtitle}
                        </span>
                      </div>
                      {active && (
                        <p className="mt-1.5 pl-7 text-xs leading-relaxed text-[#4a453e]">
                          {stage.description}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              {isLandscapeCompact && (
                <p className="mt-2.5 text-xs text-[#4a453e]">
                  <strong className="text-[#1a1a1a]">{currentStage.title}:</strong> {currentStage.description}
                </p>
              )}
            </div>
          </div>

          <div className="col-span-6" />
        </div>
      </div>
    </section>
  );
}