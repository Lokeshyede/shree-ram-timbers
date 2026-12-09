import { useState } from 'react';
import { motion } from 'motion/react';
import { PRODUCTS } from '../../data/products';
import { scrollToScene } from '../../animations/scrollController';
import { ProductCard } from './ProductCard';
import { EditorialReveal } from '../motion/EditorialReveal';
import type { ProductCategory, ProductItem } from '../../types';

const CATEGORIES: ProductCategory[] = [
  'All',
  'Timber',
  'Packaging Boxes',
  'Industrial Crates',
  'Pallets',
  'Door Frames',
  'Window Frames',
  'Custom Packaging',
];

interface CatalogueSectionProps {
  onInspectProduct: (product: ProductItem) => void;
  onEnquireProduct: (product: ProductItem) => void;
}

export function CatalogueSection({
  onInspectProduct,
  onEnquireProduct,
}: CatalogueSectionProps) {
  const [category, setCategory] = useState<ProductCategory>('All');

  const filtered =
    category === 'All'
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === category);

  return (
    <section
      id="catalogue"
      data-scene-id="catalogue"
      className="relative z-10 border-t border-[#1a1a1a]/8 bg-white py-20 sm:py-28 px-4 sm:px-6 lg:px-8 scroll-mt-16"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <EditorialReveal>
            <span className="font-mono-tech text-[11px] tracking-[0.24em] uppercase text-[#a67c52]">
              12 · Product Catalogue
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl lg:text-6xl font-medium text-[#1a1a1a]">
              Timber &amp; Industrial Packaging{' '}
              <span className="italic text-[#a67c52]">Collection.</span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#5a544c]">
              Browse sample conceptual designs across raw timber profiles, industrial wooden packaging,
              door frames, and custom packaging solutions. Inspect any piece in interactive 360° 3D
              or request a custom quote.
            </p>
          </EditorialReveal>

          {/* Category Filter Pills — horizontally scrollable on small mobile, wrapping on larger screens */}
          <div
            className="flex gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap"
            role="tablist"
            aria-label="Product Categories"
          >
            {CATEGORIES.map((cat) => {
              const active = cat === category;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`min-h-[42px] shrink-0 rounded-full px-4 py-2 text-xs uppercase tracking-[0.12em] transition cursor-pointer ${
                    active
                      ? 'bg-[#54351f] text-white font-medium shadow-xs'
                      : 'border border-[#1a1a1a]/12 bg-[#f8f7f4] text-[#1a1a1a]/80 hover:border-[#a67c52]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          layout
          className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
        >
          {filtered.map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              index={idx}
              onInspect={onInspectProduct}
              onEnquire={(item) => {
                onEnquireProduct(item);
                scrollToScene('contact');
              }}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}