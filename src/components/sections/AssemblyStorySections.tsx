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
    id: 'packaging-box',
    indexLabel: '04',
    eyebrow: 'Timber to Packaging Box',
    heading: 'Engineered for',
    accentWord: 'Heavy-Duty Transport.',
    description:
      'Reinforced wooden planks and structural beams assemble into a heavy-duty packaging box with base stringers for forklift handling, corner posts for stacking strength, and a secure removable lid.',
    stages: [
      'Organized raw timber kit',
      'Skids & base floor lock in',
      'Front, rear & side walls',
      'Corner posts & exterior battens',
      'Open hollow box inspection',
      'Lid lowers & finished showcase',
    ],
    productId: 'prod-packaging-box',
    align: 'left',
    desktopHeightClass: 'min-h-[250vh]',
  },
  {
    id: 'industrial-crate',
    indexLabel: '05',
    eyebrow: 'Packaging Box to Crate',
    heading: 'Designed for',
    accentWord: 'Ventilated Storage.',
    description:
      'Components reconfigure into an open-slatted industrial crate with precision-spaced slats for airflow, reinforced corner posts, and a stackable frame for warehouse efficiency.',
    stages: [
      'Organized raw timber kit',
      'Base skids & floor planks',
      'Corner posts & collar rails',
      'Front & rear ventilated slats',
      'Left & right slats complete crate',
    ],
    productId: 'prod-industrial-crate',
    align: 'right',
    desktopHeightClass: 'min-h-[245vh]',
  },
  {
    id: 'wooden-pallet',
    indexLabel: '06',
    eyebrow: 'Wooden Pallet Assembly',
    heading: 'Built for',
    accentWord: 'Material Handling.',
    description:
      'Three longitudinal stringers position for 4-way forklift entry, bottom deck boards seat at outer edges, and top deck boards populate sequentially to form a high-capacity pallet deck.',
    stages: [
      'Organized raw timber boards',
      'Bottom skids seat on floor',
      '3 perpendicular stringers align',
      '5 flat inner top deck boards',
      'Chamfered lead edges finish deck',
    ],
    productId: 'prod-wooden-pallet',
    align: 'left',
    desktopHeightClass: 'min-h-[245vh]',
  },
  {
    id: 'door-frame',
    indexLabel: '07',
    eyebrow: 'Door Frame (Chaukhat) Assembly',
    heading: 'Precision in',
    accentWord: 'Traditional Joinery.',
    description:
      'Two vertical jambs with holdfast recesses rise upright, the horizontal head member engages mortise-and-tenon joints, and rebate strips seat for door shutter seating.',
    stages: [
      'Raw milled Chaukhat members',
      'Left & right jambs align',
      'Stepped shutter rebate pocket',
      'Horned horizontal head locks on',
      'Masonry holdfasts & 3-sided frame',
    ],
    productId: 'prod-door-frame',
    align: 'left',
    desktopHeightClass: 'min-h-[245vh]',
  },
  {
    id: 'window-frame',
    indexLabel: '08',
    eyebrow: 'Window Frame Assembly',
    heading: 'Crafted for',
    accentWord: 'Architectural Glazing.',
    description:
      'Sill positions with drainage slots, jambs rise with rebate grooves, head locks in, and optional central mullion divides the frame for multi-pane glazing.',
    stages: [
      'Raw frame components',
      'Horned sill & drip lip',
      'Rebated side jambs & mullion',
      'Top horned head closure',
      'Sill weep blocks & finished frame',
    ],
    productId: 'prod-window-frame',
    align: 'right',
    desktopHeightClass: 'min-h-[245vh]',
  },
  {
    id: 'custom-packaging',
    indexLabel: '09',
    eyebrow: 'Custom Industrial Packaging',
    heading: 'Engineered for',
    accentWord: 'Specialized Requirements.',
    description:
      'Modular components demonstrate configurable base frames, internal reinforcements, panel systems, diagonal bracing, and integrated lifting points for forklift and crane handling.',
    stages: [
      'Raw machinery crate timber',
      'Skids, fork sleeves & deck',
      'Posts, collar & hollow walls',
      'Vertical stiffener & X-bracing',
      'Removable lid & crane hoist lugs',
    ],
    productId: 'prod-custom-packaging',
    align: 'left',
    disclaimer: 'Sample concept design pending custom engineering specifications.',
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
              Math.floor(rangeProgress(activeSceneProgress, 0.02, 0.94) * ch.stages.length)
            )
          : 0;

        if (isPortraitMobile) {
          return (
            <section
              key={ch.id}
              id={ch.id}
              data-scene-id={ch.id}
              className="relative min-h-[272svh] px-4 sm:px-6 pointer-events-none scroll-mt-16"
            >
              <div className="sticky top-0 h-[100dvh] flex flex-col justify-between pt-[78px] pb-4">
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
                          0.05 + (idx / Math.max(1, ch.stages.length - 1)) * 0.89;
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