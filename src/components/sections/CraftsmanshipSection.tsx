import { CRAFTSMANSHIP_STAGES } from '../../data/craftsmanship';
import { setCraftsmanshipStage } from '../../animations/scrollController';
import { useScrollUI } from '../../hooks/useScrollProgress';

export function CraftsmanshipSection() {
  const { craftsmanshipStage } = useScrollUI();

  return (
    <section
      id="craftsmanship"
      data-scene-id="craftsmanship"
      className="relative min-h-[210vh] px-4 sm:px-6 lg:px-8 pointer-events-none"
    >
      <div className="sticky top-0 h-screen flex items-center">
        <div className="mx-auto w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 pointer-events-auto">
            <div className="rounded-3xl border border-[#1a1a1a]/10 bg-white/90 p-6 sm:p-9 backdrop-blur-md shadow-[0_24px_60px_rgba(26,26,26,0.07)]">
              <span className="font-mono-tech text-[11px] tracking-[0.24em] uppercase text-[#a67c52]">
                09 · Conceptual Craftsmanship Journey
              </span>

              <h2 className="mt-3 font-display text-3xl sm:text-5xl font-medium text-[#1a1a1a]">
                From Raw Form to{' '}
                <span className="italic text-[#a67c52]">Refined Joinery.</span>
              </h2>

              <p className="mt-3 text-xs sm:text-sm text-[#5a544c] leading-relaxed">
                A conceptual timeline tracing how timber progresses from initial selection
                to finished architectural presence. Click or scroll through each stage.
              </p>

              <div className="mt-6 space-y-2.5">
                {CRAFTSMANSHIP_STAGES.map((stage, idx) => {
                  const active = idx === craftsmanshipStage;
                  return (
                    <button
                      key={stage.stepNumber}
                      type="button"
                      onClick={() => setCraftsmanshipStage(idx)}
                      className={`w-full rounded-2xl border p-3.5 text-left transition cursor-pointer ${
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
                        <span className="text-[11px] text-[#54351f] hidden sm:inline">
                          {stage.subtitle}
                        </span>
                      </div>
                      {active && (
                        <p className="mt-2 pl-7 text-xs leading-relaxed text-[#4a453e]">
                          {stage.description}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-6" />
        </div>
      </div>
    </section>
  );
}
