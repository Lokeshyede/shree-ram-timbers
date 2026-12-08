import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { TIMBER_MAP, TIMBER_SPECIES } from '../config/timberConfig';
import { MagneticButton } from '../components/motion/MagneticButton';
import { ProductStage3D } from '../components/products/ProductStage3D';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import type { WoodSpeciesId } from '../types';

export default function ProductDetailPage({
  onRequestQuote,
}: {
  onRequestQuote: (interest: string) => void;
}) {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const reducedMotion = usePrefersReducedMotion();

  const product = PRODUCTS.find((p) => p.slug === slug) ?? PRODUCTS[0];
  const [species, setSpecies] = useState<WoodSpeciesId>(product.species);
  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(!reducedMotion);

  useEffect(() => {
    window.scrollTo(0, 0);
    setSpecies(product.species);
    setExploded(false);
    setAutoRotate(!reducedMotion);
  }, [product, reducedMotion]);

  const handleQuote = () => {
    const sp = TIMBER_MAP[species];
    onRequestQuote(`${product.name} (${sp.name})`);
    navigate('/', { state: { scrollTo: 'contact' } });
  };

  return (
    <div className="relative z-20 min-h-screen bg-white pt-22 sm:pt-24 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/"
          className="inline-flex min-h-[40px] items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#54351f] hover:text-[#a67c52]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to 3D Experience
        </Link>

        <div className="mt-6 sm:mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Interactive White Studio 3D Inspector Canvas */}
          <div className="lg:col-span-7 rounded-3xl border border-[#1a1a1a]/10 bg-[#f8f7f4] overflow-hidden shadow-[0_20px_60px_rgba(26,26,26,0.06)]">
            <ProductStage3D
              product={product}
              species={species}
              exploded={exploded}
              autoRotate={autoRotate}
              onToggleExploded={() => setExploded((v) => !v)}
              onToggleAutoRotate={() => setAutoRotate((v) => !v)}
              containerClassName="h-[42dvh] min-h-[300px] sm:h-[460px] lg:h-[520px]"
            />
          </div>

          {/* Product Details */}
          <div className="lg:col-span-5 rounded-3xl border border-[#1a1a1a]/10 bg-[#f8f7f4] p-6 sm:p-9 shadow-[0_20px_50px_rgba(26,26,26,0.05)]">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#a67c52]">
              {product.category} · Conceptual Sample Design
            </span>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-medium text-[#1a1a1a]">
              {product.name}
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#4a453e]">
              {product.description}
            </p>

            {/* Wood Species Switcher */}
            <div className="mt-6">
              <span className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#6b655d]">
                Timber Tone Preview
              </span>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {TIMBER_SPECIES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSpecies(s.id)}
                    className={`inline-flex min-h-[38px] items-center gap-2 rounded-full px-3.5 py-1.5 text-xs cursor-pointer transition ${
                      species === s.id
                        ? 'bg-[#54351f] text-white font-medium'
                        : 'border border-[#1a1a1a]/12 bg-white text-[#1a1a1a] hover:border-[#a67c52]'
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

            <div className="mt-6 space-y-2.5 border-t border-[#1a1a1a]/10 pt-5 text-xs sm:text-sm text-[#4a453e]">
              <div>
                <strong className="text-[#1a1a1a]">Dimensions:</strong> {product.dimensionsLabel}
              </div>
              <div>
                <strong className="text-[#1a1a1a]">Finish:</strong> {product.finishNote}
              </div>
            </div>

            <ul className="mt-5 space-y-2">
              {product.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs text-[#5a544c]">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#a67c52]" />
                  {h}
                </li>
              ))}
            </ul>

            <MagneticButton
              onClick={handleQuote}
              className="mt-8 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#54351f] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#3f2716]"
            >
              Request Custom Quote
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>
          </div>
        </div>
      </div>
    </div>
  );
}
