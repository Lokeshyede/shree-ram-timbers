import { ArrowRight, Eye, MapPin } from 'lucide-react';
import { PRODUCTS, SHOWROOM_HOTSPOTS } from '../../data/products';
import { scrollToScene, setShowroomFocusIndex } from '../../animations/scrollController';
import { useViewportLayout } from '../../config/responsiveLayout';
import { useScrollUI } from '../../hooks/useScrollProgress';
import { MagneticButton } from '../motion/MagneticButton';
import type { ProductItem } from '../../types';

interface ShowroomSectionProps {
  onInspectProduct: (product: ProductItem) => void;
  onEnquireProduct: (product: ProductItem) => void;
}

export function ShowroomSection({
  onInspectProduct,
  onEnquireProduct,
}: ShowroomSectionProps) {
  const { showroomFocusIndex } = useScrollUI();
  const { layoutMode } = useViewportLayout();
  const isPortraitMobile = layoutMode === 'mobile-portrait';
  const isLandscapeCompact = layoutMode === 'landscape-compact';
  const activeHotspot =
    SHOWROOM_HOTSPOTS[showroomFocusIndex] ?? SHOWROOM_HOTSPOTS[0];
  const linkedProduct =
    PRODUCTS.find((p) => p.id === activeHotspot.productId) ?? PRODUCTS[0];

  if (isPortraitMobile) {
    return (
      <section
        id="showroom"
        data-scene-id="showroom"
        className="relative min-h-[240svh] px-4 sm:px-6 pointer-events-none scroll-mt-16"
      >
        <div className="sticky top-0 h-[100dvh] flex flex-col justify-between pt-[74px] pb-4">
          {/* Top Showroom Header */}
          <div className="mx-auto w-full max-w-2xl pointer-events-auto">
            <div className="rounded-2xl border border-[#1a1a1a]/10 bg-white/92 px-4 py-3 sm:px-6 backdrop-blur-md shadow-sm">
              <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[#a67c52]">
                11 · White Studio 3D Showroom
              </span>
              <h2 className="mt-0.5 font-display text-[clamp(1.6rem,6.2vw,2.4rem)] font-medium leading-tight text-[#1a1a1a]">
                All Creations in One Space
              </h2>
            </div>
          </div>

          {/* Open Middle 3D Showroom Window */}
          <div aria-hidden="true" className="flex-1 min-h-[36dvh]" />

          {/* Bottom Interactive Hotspot Swipe Row + Compact Spotlight */}
          <div className="mx-auto w-full max-w-2xl space-y-2.5 pointer-events-auto">
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {SHOWROOM_HOTSPOTS.map((spot, idx) => {
                const selected = idx === showroomFocusIndex;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setShowroomFocusIndex(idx)}
                    className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition cursor-pointer backdrop-blur-md ${
                      selected
                        ? 'bg-[#54351f] text-white font-medium shadow-md'
                        : 'border border-[#1a1a1a]/12 bg-white/92 text-[#1a1a1a]/85 hover:border-[#a67c52]'
                    }`}
                  >
                    <MapPin className="h-3 w-3" />
                    <span>{spot.title}</span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl border border-[#1a1a1a]/10 bg-white/94 p-4 backdrop-blur-md shadow-[0_18px_45px_rgba(26,26,26,0.08)]">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl sm:text-2xl text-[#1a1a1a]">
                  {activeHotspot.title}
                </h3>
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#a67c52]">
                  {activeHotspot.category}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#4a453e] leading-relaxed line-clamp-2">
                {activeHotspot.summary}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <MagneticButton
                  onClick={() => onInspectProduct(linkedProduct)}
                  className="inline-flex min-h-[42px] flex-1 sm:flex-none items-center justify-center gap-2 rounded-full bg-[#54351f] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-[#3f2716]"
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
                  className="inline-flex min-h-[42px] flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-full border border-[#1a1a1a]/18 bg-[#f8f7f4] px-4 py-2 text-xs uppercase tracking-[0.12em] text-[#1a1a1a] hover:border-[#54351f] hover:text-[#54351f] cursor-pointer"
                >
                  Enquire
                  <ArrowRight className="h-3.5 w-3.5" />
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
      id="showroom"
      data-scene-id="showroom"
      className={`relative px-4 sm:px-6 lg:px-8 pointer-events-none scroll-mt-16 ${
        isLandscapeCompact ? 'min-h-[195svh]' : 'min-h-[245vh]'
      }`}
    >
      <div
        className={`sticky top-0 h-[100dvh] flex flex-col justify-between ${
          isLandscapeCompact ? 'pt-16 pb-3' : 'pt-20 pb-8'
        }`}
      >
        {/* Top Showroom Header */}
        <div className="mx-auto w-full max-w-7xl flex items-end justify-between gap-4 pointer-events-auto">
          <div
            className={`rounded-2xl border border-[#1a1a1a]/10 bg-white/90 backdrop-blur-md shadow-sm ${
              isLandscapeCompact ? 'px-4 py-2' : 'px-6 py-3.5'
            }`}
          >
            <span className="font-mono-tech text-[10px] sm:text-[11px] tracking-[0.24em] uppercase text-[#a67c52]">
              11 · White Studio 3D Showroom · Conceptual Visualization
            </span>
            <h2
              className={`font-display font-medium text-[#1a1a1a] ${
                isLandscapeCompact ? 'mt-0.5 text-xl' : 'mt-1 text-3xl xl:text-5xl'
              }`}
            >
              All Creations in One Architectural Space
            </h2>
          </div>

          {!isLandscapeCompact && (
            <span className="hidden xl:inline-block rounded-full border border-[#1a1a1a]/10 bg-white/90 px-4 py-2 text-[11px] text-[#5a544c] backdrop-blur-md shadow-xs">
              Click any 3D industrial product or hotspot below to spotlight &amp; inspect
            </span>
          )}
        </div>

        {/* Bottom Interactive Showroom Dock & Active Hotspot Details */}
        <div className="mx-auto w-full max-w-7xl grid grid-cols-12 gap-4 items-end pointer-events-auto">
          <div className="col-span-7 flex flex-wrap gap-2">
            {SHOWROOM_HOTSPOTS.map((spot, idx) => {
              const selected = idx === showroomFocusIndex;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setShowroomFocusIndex(idx)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition cursor-pointer backdrop-blur-md ${
                    selected
                      ? 'bg-[#54351f] text-white font-medium shadow-md'
                      : 'border border-[#1a1a1a]/12 bg-white/90 text-[#1a1a1a]/85 hover:border-[#a67c52]'
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{spot.title}</span>
                </button>
              );
            })}
          </div>

          <div
            className={`col-span-5 rounded-3xl border border-[#1a1a1a]/10 bg-white/94 backdrop-blur-md shadow-[0_20px_50px_rgba(26,26,26,0.08)] ${
              isLandscapeCompact ? 'p-3.5' : 'p-5 xl:p-6'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#a67c52]">
                {activeHotspot.category}
              </span>
              {!isLandscapeCompact && (
                <span className="text-[10px] uppercase tracking-[0.14em] text-[#6b655d]">
                  Sample Visualization
                </span>
              )}
            </div>

            <h3 className={`font-display text-[#1a1a1a] ${isLandscapeCompact ? 'mt-0.5 text-lg' : 'mt-1 text-2xl xl:text-3xl'}`}>
              {activeHotspot.title}
            </h3>
            {!isLandscapeCompact && (
              <p className="mt-1.5 text-xs xl:text-sm text-[#4a453e] leading-relaxed">
                {activeHotspot.summary}
              </p>
            )}

            <div className={`flex flex-wrap items-center gap-2.5 ${isLandscapeCompact ? 'mt-2' : 'mt-4'}`}>
              <MagneticButton
                onClick={() => onInspectProduct(linkedProduct)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#54351f] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-[#3f2716]"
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
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#1a1a1a]/18 bg-[#f8f7f4] px-4 py-1.5 text-xs uppercase tracking-[0.12em] text-[#1a1a1a] hover:border-[#54351f] hover:text-[#54351f] cursor-pointer"
              >
                Enquire
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
