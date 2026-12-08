import { useRef } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Rotate3D } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TIMBER_MAP } from '../../config/timberConfig';
import { ProductArtworkSVG } from './ProductArtworkSVG';
import type { ProductItem } from '../../types';

interface ProductCardProps {
  product: ProductItem;
  index: number;
  onInspect: (product: ProductItem) => void;
  onEnquire: (product: ProductItem) => void;
}

export function ProductCard({
  product,
  index,
  onInspect,
  onEnquire,
}: ProductCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const spec = TIMBER_MAP[product.species];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.innerWidth < 768 || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -5;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 5;
    cardRef.current.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.06, 0.25) }}
      className="group"
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="flex h-full flex-col overflow-hidden rounded-3xl border border-[#1a1a1a]/10 bg-white transition-all duration-200 ease-out shadow-[0_12px_36px_rgba(26,26,26,0.05)] hover:border-[#a67c52]/60 hover:shadow-[0_20px_50px_rgba(26,26,26,0.09)]"
      >
        {/* Artwork Preview with Animated Mask Reveal */}
        <div className="relative aspect-[16/11] overflow-hidden bg-[#f8f7f4]">
          <motion.div
            initial={{ clipPath: 'inset(100% 0 0 0)' }}
            whileInView={{ clipPath: 'inset(0% 0 0 0)' }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full transition-transform duration-500 group-hover:scale-105"
          >
            <ProductArtworkSVG modelType={product.modelType} species={product.species} />
          </motion.div>

          <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
            <span className="rounded-full border border-[#1a1a1a]/10 bg-white/90 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#54351f] backdrop-blur-xs">
              {product.category}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onInspect(product)}
            className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#1a1a1a]/12 bg-white/92 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#1a1a1a] backdrop-blur-md transition hover:bg-[#54351f] hover:text-white hover:border-[#54351f] shadow-sm cursor-pointer"
          >
            <Rotate3D className="h-3.5 w-3.5" />
            360° View
          </button>
        </div>

        {/* Card Content */}
        <div className="flex flex-1 flex-col justify-between p-6">
          <div>
            <div className="flex items-center gap-2 text-[11px] text-[#a67c52]">
              <span
                className="h-2 w-2 rounded-full border border-black/15"
                style={{ backgroundColor: spec.baseColor }}
              />
              <span className="font-mono-tech uppercase tracking-[0.14em]">
                {spec.name} · Sample Design
              </span>
            </div>

            <h3 className="mt-2 font-display text-2xl sm:text-3xl font-medium text-[#1a1a1a]">
              {product.name}
            </h3>

            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#5a544c]">
              {product.shortTagline}
            </p>

            <div className="mt-4 space-y-1 border-t border-[#1a1a1a]/8 pt-3 text-[11px] text-[#6b655d]">
              <div>{product.dimensionsLabel}</div>
              <div>{product.finishNote}</div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 pt-2">
            <Link
              to={`/products/${product.slug}`}
              className="inline-flex min-h-[42px] items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#54351f] hover:text-[#a67c52]"
            >
              View Details
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => onEnquire(product)}
              className="min-h-[42px] rounded-full bg-[#54351f] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-white transition hover:bg-[#3f2716] cursor-pointer"
            >
              Enquire
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
