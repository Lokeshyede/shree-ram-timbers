import { ArrowRight, Eye, MapPin } from 'lucide-react';
import { PRODUCTS, SHOWROOM_HOTSPOTS } from '../../data/products';
import { scrollToScene, setShowroomFocusIndex } from '../../animations/scrollController';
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
  const activeHotspot = SHOWROOM_HOTSPOTS[showroomFocusIndex] ?? SHOWROOM_HOTSPOTS[0];
  const linkedProduct =
    PRODUCTS.find((p) => p.id === activeHotspot.productId) ?? PRODUCTS[0];

  return (
    <section
      id="showroom"
      data-scene-id="showroom"
      className="relative min-h-[195vh] px-4 sm:px-6 lg:px-8 pointer-events-none"
    >
      <div className="sticky top-0 h-screen flex flex-col justify-between py-24">
        {/* Top Showroom Header */}
        <div className="mx-auto w-full max-w-7xl flex flex-col sm:flex-row sm:items-end justify-between gap-4 pointer-events-auto">
          <div className="rounded-2xl border border-[#1a1a1a]/10 bg-white/88 px-6 py-4 backdrop-blur-md shadow-sm">
            <span className="font-mono-tech text-[11px] tracking-[0.24em] uppercase text-[#a67c52]">
              10 · White Studio 3D Showroom · Conceptual Visualization
            </span>
            <h2 className="mt-1 font-display text-3xl sm:text-5xl font-medium text-[#1a1a1a]">
              All Creations in One Architectural Space
            </h2>
          </div>

          <span className="hidden md:inline-block rounded-full border border-[#1a1a1a]/10 bg-white/88 px-4 py-2 text-[11px] text-[#5a544c] backdrop-blur-md shadow-xs">
            Click any 3D furniture piece or hotspot below to spotlight &amp; inspect
          </span>
        </div>

        {/* Bottom Interactive Showroom Dock & Active Hotspot Details */}
        <div className="mx-auto w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-5 items-end pointer-events-auto">
          {/* Hotspot Selector Chips */}
          <div className="lg:col-span-7 flex flex-wrap gap-2">
            {SHOWROOM_HOTSPOTS.map((spot, idx) => {
              const selected = idx === showroomFocusIndex;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setShowroomFocusIndex(idx)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs transition cursor-pointer backdrop-blur-md ${
                    selected
                      ? 'bg-[#54351f] text-white font-medium shadow-md'
                      : 'border border-[#1a1a1a]/12 bg-white/88 text-[#1a1a1a]/85 hover:border-[#a67c52]'
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{spot.title}</span>
                </button>
              );
            })}
          </div>

          {/* Spotlight Info Card */}
          <div className="lg:col-span-5 rounded-3xl border border-[#1a1a1a]/10 bg-white/92 p-5 sm:p-6 backdrop-blur-md shadow-[0_20px_50px_rgba(26,26,26,0.08)]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#a67c52]">
                {activeHotspot.category}
              </span>
              <span className="text-[10px] uppercase tracking-[0.14em] text-[#6b655d]">
                Sample Visualization
              </span>
            </div>

            <h3 className="mt-1 font-display text-2xl sm:text-3xl text-[#1a1a1a]">
              {activeHotspot.title}
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-[#4a453e] leading-relaxed">
              {activeHotspot.summary}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <MagneticButton
                onClick={() => onInspectProduct(linkedProduct)}
                className="inline-flex items-center gap-2 rounded-full bg-[#54351f] px-5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-[#3f2716]"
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
                className="inline-flex items-center gap-1.5 rounded-full border border-[#1a1a1a]/18 bg-[#f8f7f4] px-4 py-2 text-xs uppercase tracking-[0.12em] text-[#1a1a1a] hover:border-[#54351f] hover:text-[#54351f] cursor-pointer"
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
