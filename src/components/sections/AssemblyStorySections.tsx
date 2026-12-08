import { ArrowRight, Eye } from 'lucide-react';
import { scrollToScene } from '../../animations/scrollController';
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
  heightClass?: string;
}

const ASSEMBLY_CHAPTERS: AssemblyChapterConfig[] = [
  {
    id: 'table',
    indexLabel: '04',
    eyebrow: 'Timber to Wooden Table',
    heading: 'Crafted from',
    accentWord: 'Nature.',
    description:
      'Watch loose timber billets separate in space, rotate into vertical legs, interlock with H-stretcher rails, and join under solid chamfered tabletop planks.',
    stages: [
      'Separate raw timber planks & billets',
      'Exploded spatial arrangement',
      'Vertical leg orientation & corner lock',
      'Apron & H-stretcher alignment',
      'Seamless multi-plank tabletop join',
    ],
    productId: 'prod-dining-table',
    align: 'left',
    heightClass: 'min-h-[210vh]',
  },
  {
    id: 'chair',
    indexLabel: '05',
    eyebrow: 'Table to Wooden Chair',
    heading: 'Designed for',
    accentWord: 'Everyday Elegance.',
    description:
      'As the dining table disassembles into floating timber components, individual pieces reconfigure smoothly into slender legs, contoured seat planks, and tall backrest slats.',
    stages: [
      'Controlled component transition',
      'Tapered front legs & angled rear stiles',
      'Perimeter seat frame & slatted deck',
      'Sculpted ergonomic backrest rails',
    ],
    productId: 'prod-dining-chair',
    align: 'right',
    heightClass: 'min-h-[195vh]',
  },
  {
    id: 'door',
    indexLabel: '06',
    eyebrow: 'Wooden Door Assembly',
    heading: 'Open the Door to',
    accentWord: 'Timeless Quality.',
    description:
      'Timber stiles rise vertically as outer jamb frames assemble, twin raised solid panels slide into grooves, brass hardware locks in, and the door swings open to reveal what comes next.',
    stages: [
      'Vertical stile alignment & jamb frame',
      'Twin raised beveled panel insertion',
      'Decorative molding & brass hardware',
      'Smooth hinge swing transition',
    ],
    productId: 'prod-panel-door',
    align: 'left',
    heightClass: 'min-h-[195vh]',
  },
  {
    id: 'bed',
    indexLabel: '07',
    eyebrow: 'Wooden Bed Assembly',
    heading: 'Built for Comfort.',
    accentWord: 'Made to Last.',
    description:
      'Heavy corner posts anchor side rails and a central load spine before twelve individual timber slats cascade smoothly into place beneath a paneled headboard.',
    stages: [
      'Corner posts & longitudinal side rails',
      'Central spine beam & center support',
      'Twelve staggered timber slats',
      'Paneled headboard & low footboard',
    ],
    productId: 'prod-platform-bed',
    align: 'left',
    heightClass: 'min-h-[195vh]',
  },
  {
    id: 'wardrobe',
    indexLabel: '08',
    eyebrow: 'Wardrobe & Cabinet',
    heading: 'Precision in',
    accentWord: 'Every Detail.',
    description:
      'Tall gable side panels rise to meet plinth and top cornice before interior shelves, hanging bar, lower drawers, and fluted doors swing open for inspection.',
    stages: [
      'Rising side gables, plinth & cornice',
      'Interior shelving & hanging rail',
      'Twin pull-out drawer boxes',
      'Fluted door mount & open reveal',
    ],
    productId: 'prod-fluted-wardrobe',
    align: 'right',
    disclaimer: 'Sample concept design pending custom wardrobe specifications.',
    heightClass: 'min-h-[195vh]',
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
  return (
    <>
      {ASSEMBLY_CHAPTERS.map((ch) => {
        const linkedProduct = PRODUCTS.find((p) => p.id === ch.productId) ?? PRODUCTS[0];
        const isRight = ch.align === 'right';

        return (
          <section
            key={ch.id}
            id={ch.id}
            data-scene-id={ch.id}
            className={`relative ${ch.heightClass ?? 'min-h-[190vh]'} px-4 sm:px-6 lg:px-8 pointer-events-none`}
          >
            <div className="sticky top-0 h-screen flex items-end pb-10 sm:items-center sm:pb-0">
              <div className="mx-auto w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {isRight && <div className="hidden lg:block lg:col-span-7" />}

                <div className="lg:col-span-5 pointer-events-auto">
                  <div className="rounded-3xl border border-[#1a1a1a]/10 bg-white/88 p-6 sm:p-8 backdrop-blur-md shadow-[0_24px_64px_rgba(26,26,26,0.07)]">
                    <span className="font-mono-tech text-[11px] tracking-[0.24em] uppercase text-[#a67c52]">
                      {ch.indexLabel} · {ch.eyebrow}
                    </span>

                    <h2 className="mt-3 font-display text-3xl sm:text-5xl font-medium leading-[1.04] text-[#1a1a1a]">
                      {ch.heading}{' '}
                      <span className="italic text-[#a67c52]">{ch.accentWord}</span>
                    </h2>

                    <p className="mt-4 text-xs sm:text-sm leading-relaxed text-[#3d3832]">
                      {ch.description}
                    </p>

                    <div className="mt-5 space-y-1.5 border-t border-[#1a1a1a]/10 pt-4">
                      {ch.stages.map((st, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2.5 text-xs text-[#5a544c]"
                        >
                          <span className="font-mono-tech text-[10px] font-medium text-[#a67c52]">
                            0{idx + 1}
                          </span>
                          <span>{st}</span>
                        </div>
                      ))}
                    </div>

                    {ch.disclaimer && (
                      <p className="mt-4 rounded-xl border border-[#a67c52]/25 bg-[#f8f7f4] px-3.5 py-2 text-[11px] text-[#54351f]">
                        {ch.disclaimer}
                      </p>
                    )}

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <MagneticButton
                        onClick={() => onInspectProduct(linkedProduct)}
                        className="inline-flex items-center gap-2 rounded-full bg-[#54351f] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-[#3f2716]"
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
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#1a1a1a]/18 bg-[#f8f7f4] px-4 py-2.5 text-xs uppercase tracking-[0.12em] text-[#1a1a1a] hover:border-[#54351f] hover:text-[#54351f] cursor-pointer"
                      >
                        Enquire
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {!isRight && <div className="hidden lg:block lg:col-span-7" />}
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
