import { ArrowRight, Eye } from 'lucide-react';
import { scrollToScene, scrollToSceneProgress } from '../../animations/scrollController';
import { rangeProgress } from '../../animations/assemblyTimeline';
import { useViewportLayout } from '../../config/responsiveLayout';
import { useScrollUI } from '../../hooks/useScrollProgress';
import { PRODUCTS } from '../../data/products';
import type { ProductItem, SceneId } from '../../types';
import { MagneticButton } from '../motion/MagneticButton';

interface AssemblyChapterConfig {
  id: SceneId;
  indexLabel: string;
  eyebrow: string;
  heading: string;
  accentWord: string;
  description: string;
  stages: string[];
  productId: string;
  align: 'left' | 'right';
  disclaimer?: string;
  desktopHeightClass?: string;
}

const ASSEMBLY_CHAPTERS: AssemblyChapterConfig[] = [
  {
    id: 'table',
    indexLabel: '04',
    eyebrow: 'Timber to Wooden Table',
    heading: 'Crafted from',
    accentWord: 'Nature.',
    description:
      'Loose timber billets separate in space, rotate into vertical legs, interlock with H-stretcher rails, and join under solid chamfered tabletop planks.',
    stages: [
      'Separate planks & billets',
      'Exploded arrangement',
      'Vertical leg lock',
      'Apron & H-stretcher join',
      'Chamfered tabletop',
    ],
    productId: 'prod-dining-table',
    align: 'left',
    desktopHeightClass: 'min-h-[250vh]',
  },
  {
    id: 'chair',
    indexLabel: '05',
    eyebrow: 'Table to Wooden Chair',
    heading: 'Designed for',
    accentWord: 'Everyday Elegance.',
    description:
      'Components reconfigure smoothly into slender tapered legs, contoured seat planks, and ergonomic backrest slats.',
    stages: [
      'Component transition',
      'Tapered front & rear legs',
      'Slatted seat frame',
      'Ergonomic backrest rails',
    ],
    productId: 'prod-dining-chair',
    align: 'right',
    desktopHeightClass: 'min-h-[245vh]',
  },
  {
    id: 'door',
    indexLabel: '06',
    eyebrow: 'Wooden Door Assembly',
    heading: 'Open the Door to',
    accentWord: 'Timeless Quality.',
    description:
      'Timber stiles rise as outer jamb frames assemble, twin raised solid panels slide into grooves, brass hardware locks in, and the door swings open.',
    stages: [
      'Jamb frame & stiles',
      'Raised panel insertion',
      'Brass lockset hardware',
      'Smooth door swing reveal',
    ],
    productId: 'prod-panel-door',
    align: 'left',
    desktopHeightClass: 'min-h-[245vh]',
  },
  {
    id: 'bed',
    indexLabel: '07',
    eyebrow: 'Wooden Bed Assembly',
    heading: 'Built for Comfort.',
    accentWord: 'Made to Last.',
    description:
      'Heavy corner posts anchor side rails and a central load spine before twelve timber slats cascade cleanly beneath a paneled headboard.',
    stages: [
      'Corner posts & side rails',
      'Central spine beam',
      '12 cascading timber slats',
      'Headboard & footboard',
    ],
    productId: 'prod-platform-bed',
    align: 'left',
    desktopHeightClass: 'min-h-[245vh]',
  },
  {
    id: 'wardrobe',
    indexLabel: '08',
    eyebrow: 'Wardrobe & Cabinet',
    heading: 'Precision in',
    accentWord: 'Every Detail.',
    description:
      'Tall gable panels rise to meet plinth and top cornice before shelves, hanging rail, twin drawers, and fluted doors swing open.',
    stages: [
      'Side gables & cornice',
      'Shelves & brass rail',
      'Twin base drawers',
      'Fluted door reveal',
    ],
    productId: 'prod-fluted-wardrobe',
    align: 'right',
    disclaimer: 'Sample concept design pending custom wardrobe specifications.',
    desktopHeightClass: 'min-h-[245vh]',
  },
];

interface AssemblyStorySectionsProps {
  onInspectProduct: (product: ProductItem) => void;
  onEnquireProduct: (product: ProductItem) => void;
}

export function AssemblyStorySections({
  onInspectProduct,
  onEnquireProduct,
}: AssemblyStorySectionsProps) {
  const { layoutMode } = useViewportLayout();
  const { activeScene, activeSceneProgress } = useScrollUI();
  const isPortraitMobile = layoutMode === 'mobile-portrait';
  const isLandscapeCompact = layoutMode === 'landscape-compact';

  return (
    <>
      {ASSEMBLY_CHAPTERS.map((ch) => {
        const linkedProduct =
          PRODUCTS.find((p) => p.id === ch.productId) ?? PRODUCTS[0];
        const isRight = ch.align === 'right';
        const isChapterActive = activeScene === ch.id;
        const activeStageIdx = isChapterActive
          ? Math.min(
              ch.stages.length - 1,
              Math.floor(rangeProgress(activeSceneProgress, 0.04, 0.84) * ch.stages.length)
            )
          : 0;

        if (isPortraitMobile) {
          return (
            <section
              key={ch.id}
              id={ch.id}
              data-scene-id={ch.id}
              className="relative min-h-[245svh] px-4 sm:px-6 pointer-events-none scroll-mt-16"
            >
              <div className="sticky top-0 h-[100dvh] flex flex-col justify-between pt-[74px] pb-4">
                {/* Top Zone: Chapter Header Above 3D Assembly */}
                <div className="mx-auto w-full max-w-2xl pointer-events-auto">
                  <div className="rounded-2xl border border-[#1a1a1a]/10 bg-white/92 px-4 py-3 sm:px-6 sm:py-4 backdrop-blur-md shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[#a67c52]">
                        {ch.indexLabel} · {ch.eyebrow}
                      </span>
                      <span className="rounded-full bg-[#f8f7f4] border border-[#a67c52]/25 px-2.5 py-0.5 font-mono-tech text-[10px] font-medium text-[#54351f]">
                        Stage 0{activeStageIdx + 1}/0{ch.stages.length}
                      </span>
                    </div>

                    <h2 className="mt-1 font-display text-[clamp(1.65rem,6.5vw,2.5rem)] font-medium leading-[1.03] text-[#1a1a1a]">
                      {ch.heading}{' '}
                      <span className="italic text-[#a67c52]">{ch.accentWord}</span>
                    </h2>
                  </div>
                </div>

                {/* Open Center 3D Assembly Window */}
                <div aria-hidden="true" className="flex-1 min-h-[36dvh]" />

                {/* Bottom Zone: Active Stages Strip, Info & Touch CTAs */}
                <div className="mx-auto w-full max-w-2xl pointer-events-auto">
                  <div className="rounded-2xl border border-[#1a1a1a]/10 bg-white/94 p-4 sm:p-5 backdrop-blur-md shadow-[0_18px_50px_rgba(26,26,26,0.08)]">
                    <p className="text-xs sm:text-sm leading-relaxed text-[#3d3832] line-clamp-2">
                      {ch.description}
                    </p>

                    <div className="mt-2.5 flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                      {ch.stages.map((st, idx) => {
                        const isStageActive = idx === activeStageIdx;
                        const targetStageP =
                          0.06 + (idx / Math.max(1, ch.stages.length - 1)) * 0.76;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => scrollToSceneProgress(ch.id, targetStageP)}
                            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] transition cursor-pointer ${
                              isStageActive
                                ? 'border-[#54351f] bg-[#54351f] text-white font-medium'
                                : 'border-[#1a1a1a]/10 bg-[#f8f7f4] text-[#5a544c]'
                            }`}
                          >
                            <span className="font-mono-tech opacity-80">
                              0{idx + 1}
                            </span>
                            <span>{st}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <MagneticButton
                        onClick={() => onInspectProduct(linkedProduct)}
                        className="inline-flex min-h-[42px] flex-1 sm:flex-none items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#54351f] px-3.5 sm:px-5 py-2 text-[11px] sm:text-xs font-medium uppercase tracking-[0.1em] text-white hover:bg-[#3f2716]"
                      >
                        <Eye className="h-3.5 w-3.5 shrink-0" />
                        Inspect 360°
                      </MagneticButton>

                      <button
                        type="button"
                        onClick={() => {
                          onEnquireProduct(linkedProduct);
                          scrollToScene('contact');
                        }}
                        className="inline-flex min-h-[42px] flex-1 sm:flex-none items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#1a1a1a]/18 bg-[#f8f7f4] px-3.5 sm:px-4 py-2 text-[11px] sm:text-xs uppercase tracking-[0.1em] text-[#1a1a1a] hover:border-[#54351f] hover:text-[#54351f] cursor-pointer"
                      >
                        Enquire
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          );
        }

        return (
          <section
            key={ch.id}
            id={ch.id}
            data-scene-id={ch.id}
            className={`relative px-4 sm:px-6 lg:px-8 pointer-events-none scroll-mt-16 ${
              isLandscapeCompact
                ? 'min-h-[195svh]'
                : ch.desktopHeightClass ?? 'min-h-[245vh]'
            }`}
          >
            <div className="sticky top-0 h-[100dvh] flex items-center pt-14">
              <div className="mx-auto w-full max-w-7xl grid grid-cols-12 gap-6 lg:gap-8 items-center">
                {isRight && (
                  <div className={isLandscapeCompact ? 'col-span-6' : 'col-span-7'} />
                )}

                <div
                  className={`${
                    isLandscapeCompact ? 'col-span-6' : 'col-span-5'
                  } pointer-events-auto`}
                >
                  <div
                    className={`rounded-3xl border border-[#1a1a1a]/10 bg-white/92 backdrop-blur-md shadow-[0_24px_64px_rgba(26,26,26,0.07)] ${
                      isLandscapeCompact ? 'p-4' : 'p-6 xl:p-8'
                    }`}
                  >
                    <span className="font-mono-tech text-[11px] tracking-[0.24em] uppercase text-[#a67c52]">
                      {ch.indexLabel} · {ch.eyebrow}
                    </span>

                    <h2
                      className={`font-display font-medium leading-[1.04] text-[#1a1a1a] ${
                        isLandscapeCompact ? 'mt-1.5 text-2xl' : 'mt-3 text-4xl xl:text-5xl'
                      }`}
                    >
                      {ch.heading}{' '}
                      <span className="italic text-[#a67c52]">{ch.accentWord}</span>
                    </h2>

                    <p
                      className={`leading-relaxed text-[#3d3832] ${
                        isLandscapeCompact ? 'mt-2 text-xs line-clamp-2' : 'mt-4 text-sm'
                      }`}
                    >
                      {ch.description}
                    </p>

                    {!isLandscapeCompact && (
                      <div className="mt-5 space-y-1 border-t border-[#1a1a1a]/10 pt-4">
                        {ch.stages.map((st, idx) => {
                          const targetStageP =
                            0.06 + (idx / Math.max(1, ch.stages.length - 1)) * 0.76;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => scrollToSceneProgress(ch.id, targetStageP)}
                              className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1 text-left text-xs transition cursor-pointer hover:bg-[#f8f7f4] ${
                                idx === activeStageIdx && isChapterActive
                                  ? 'text-[#1a1a1a] font-medium bg-[#f8f7f4]'
                                  : 'text-[#5a544c]'
                              }`}
                            >
                              <span className="font-mono-tech text-[10px] font-medium text-[#a67c52]">
                                0{idx + 1}
                              </span>
                              <span>{st}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {ch.disclaimer && !isLandscapeCompact && (
                      <p className="mt-4 rounded-xl border border-[#a67c52]/25 bg-[#f8f7f4] px-3.5 py-2 text-[11px] text-[#54351f]">
                        {ch.disclaimer}
                      </p>
                    )}

                    <div className={`flex flex-wrap items-center gap-3 ${isLandscapeCompact ? 'mt-3' : 'mt-6'}`}>
                      <MagneticButton
                        onClick={() => onInspectProduct(linkedProduct)}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#54351f] px-5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-[#3f2716]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Inspect 360°
                      </MagneticButton>

                      <button
                        type="button"
                        onClick={() => {
                          onEnquireProduct(linkedProduct);
                          scrollToScene('contact');
                        }}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#1a1a1a]/18 bg-[#f8f7f4] px-4 py-2 text-xs uppercase tracking-[0.12em] text-[#1a1a1a] hover:border-[#54351f] hover:text-[#54351f] cursor-pointer"
                      >
                        Enquire
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {!isRight && (
                  <div className={isLandscapeCompact ? 'col-span-6' : 'col-span-7'} />
                )}
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
