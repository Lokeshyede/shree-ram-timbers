import { scrollToScene } from '../../animations/scrollController';
import { businessConfig } from '../../config/businessConfig';

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[#1a1a1a]/10 bg-[#f8f7f4] px-4 sm:px-6 lg:px-8 py-12">
      <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="font-display text-xl font-semibold tracking-[0.16em] text-[#1a1a1a]">
            {businessConfig.brandName}
          </span>
          <p className="mt-1 text-xs text-[#54351f] font-medium">
            {businessConfig.tagline}
          </p>
          <p className="mt-2 text-[11px] text-[#6b655d] max-w-md">
            Industrial timber processing, wooden packaging boxes, door frames (Chaukhat),
            and custom wooden packaging solutions for commercial, industrial, and construction requirements.
          </p>
        </div>

        <div className="flex flex-wrap gap-5 text-xs font-medium uppercase tracking-[0.14em] text-[#54351f]">
          <button
            type="button"
            onClick={() => scrollToScene('hero')}
            className="hover:text-[#a67c52] cursor-pointer"
          >
            Back to Top
          </button>
          <button
            type="button"
            onClick={() => scrollToScene('collection')}
            className="hover:text-[#a67c52] cursor-pointer"
          >
            Timber Collection
          </button>
          <button
            type="button"
            onClick={() => scrollToScene('showroom')}
            className="hover:text-[#a67c52] cursor-pointer"
          >
            3D Showroom
          </button>
          <button
            type="button"
            onClick={() => scrollToScene('catalogue')}
            className="hover:text-[#a67c52] cursor-pointer"
          >
            Product Catalogue
          </button>
          <button
            type="button"
            onClick={() => scrollToScene('contact')}
            className="hover:text-[#a67c52] cursor-pointer"
          >
            Get a Quote
          </button>
        </div>
      </div>
    </footer>
  );
}