import { useEffect, useState } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { TIMBER_SPECIES } from '../../config/timberConfig';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { ProductStage3D } from './ProductStage3D';
import type { ProductItem, WoodSpeciesId } from '../../types';

interface ProductInspectorModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onEnquire: (product: ProductItem, species: WoodSpeciesId) => void;
}

export function ProductInspectorModal({
  product,
  onClose,
  onEnquire,
}: ProductInspectorModalProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [species, setSpecies] = useState<WoodSpeciesId>(product?.species ?? 'teak');
  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(!reducedMotion);

  useEffect(() => {
    if (product) {
      setSpecies(product.species);
      setExploded(false);
      setAutoRotate(!reducedMotion);
    }
  }, [product, reducedMotion]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`360° 3D Product Inspector for ${product.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#f8f7f4]/88 p-3 sm:p-4 overflow-y-auto backdrop-blur-xl"
    >
      <div className="relative grid w-full max-w-5xl max-h-[92dvh] overflow-y-auto grid-cols-1 lg:grid-cols-12 rounded-3xl border border-[#1a1a1a]/12 bg-white shadow-[0_32px_90px_rgba(26,26,26,0.14)]">
        <button
          type="button"
          aria-label="Close 3D Inspector"
          onClick={onClose}
          className="sticky sm:absolute right-3 top-3 sm:right-4 sm:top-4 z-20 ml-auto mt-3 mr-3 sm:m-0 flex h-10 w-10 items-center justify-center rounded-full border border-[#1a1a1a]/12 bg-[#f8f7f4] text-[#1a1a1a] hover:border-[#54351f] hover:text-[#54351f] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* On-Demand Interactive White Studio 3D Viewport */}
        <div className="lg:col-span-7">
          <ProductStage3D
            product={product}
            species={species}
            exploded={exploded}
            autoRotate={autoRotate}
            onToggleExploded={() => setExploded((v) => !v)}
            onToggleAutoRotate={() => setAutoRotate((v) => !v)}
            containerClassName="h-[38dvh] min-h-[240px] sm:h-[380px] lg:h-[540px]"
          />
        </div>

        {/* Details & Wood Species Preview Controls */}
        <div className="lg:col-span-5 flex flex-col justify-between p-5 sm:p-8 bg-white">
          <div>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#a67c52]">
              {product.category} · Sample Concept
            </span>
            <h3 className="mt-1.5 font-display text-2xl sm:text-4xl text-[#1a1a1a]">
              {product.name}
            </h3>
            <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[#4a453e]">
              {product.description}
            </p>

            {/* Wood Finish Swatches */}
            <div className="mt-4">
              <span className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#6b655d]">
                Preview Timber Tone (Sample)
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {TIMBER_SPECIES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSpecies(s.id)}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 py-1 text-xs cursor-pointer transition ${
                      species === s.id
                        ? 'bg-[#54351f] text-white font-medium'
                        : 'border border-[#1a1a1a]/12 bg-[#f8f7f4] text-[#1a1a1a] hover:border-[#a67c52]'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/15"
                      style={{ backgroundColor: s.baseColor }}
                    />
                    {s.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-1.5 border-t border-[#1a1a1a]/10 pt-3.5 text-xs text-[#5a544c]">
              <div>
                <strong className="text-[#1a1a1a]">Proportions:</strong> {product.dimensionsLabel}
              </div>
              <div>
                <strong className="text-[#1a1a1a]">Surface Finish:</strong> {product.finishNote}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onEnquire(product, species);
              onClose();
            }}
            className="mt-5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#54351f] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#3f2716] cursor-pointer"
          >
            Enquire About This Piece
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
