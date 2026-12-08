import { EditorialReveal } from '../motion/EditorialReveal';

export function AboutSection() {
  return (
    <section
      id="about"
      data-scene-id="about"
      className="relative min-h-[165vh] px-4 sm:px-6 lg:px-8 pointer-events-none"
    >
      <div className="sticky top-0 h-screen flex items-center">
        <div className="mx-auto w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 pointer-events-auto">
            <div className="rounded-3xl border border-[#1a1a1a]/10 bg-[#f8f7f4]/88 p-7 sm:p-10 backdrop-blur-md shadow-[0_24px_60px_rgba(26,26,26,0.06)]">
              <EditorialReveal>
                <span className="font-mono-tech text-[11px] tracking-[0.24em] uppercase text-[#a67c52]">
                  02 · Nature to Timber
                </span>
                <h2 className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.03] text-[#1a1a1a]">
                  Rooted in Nature.{' '}
                  <span className="italic text-[#a67c52]">Defined by Quality.</span>
                </h2>
              </EditorialReveal>

              <EditorialReveal delay={0.1}>
                <p className="mt-6 text-sm sm:text-base leading-relaxed text-[#3d3832]">
                  <strong className="font-semibold text-[#1a1a1a]">SHREERAM TIMBERS</strong>{' '}
                  brings focus to the enduring character of natural wood—where raw forest logs
                  reveal their internal grain geometry, warm tonal variation, and architectural
                  potential.
                </p>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#5a544c]">
                  From thoughtfully sectioned timber cants and seasoned planks to bespoke
                  interior concepts, each piece celebrates natural grain alignment, tactile
                  finish, and honest structural form.
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.16}>
                <div className="mt-7 grid grid-cols-3 gap-4 border-t border-[#1a1a1a]/10 pt-6">
                  <div>
                    <span className="block font-display text-xl font-medium text-[#54351f]">Grain</span>
                    <span className="mt-1 block text-xs text-[#5a544c]">
                      Aligned longitudinal figure
                    </span>
                  </div>
                  <div>
                    <span className="block font-display text-xl font-medium text-[#54351f]">Form</span>
                    <span className="mt-1 block text-xs text-[#5a544c]">
                      Architectural plank sections
                    </span>
                  </div>
                  <div>
                    <span className="block font-display text-xl font-medium text-[#54351f]">Finish</span>
                    <span className="mt-1 block text-xs text-[#5a544c]">
                      Warm tactile clarity
                    </span>
                  </div>
                </div>
              </EditorialReveal>
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-6" />
        </div>
      </div>
    </section>
  );
}
