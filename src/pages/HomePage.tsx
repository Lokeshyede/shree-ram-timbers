import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { registerScrollController, scrollToScene } from '../animations/scrollController';
import { TIMBER_MAP } from '../config/timberConfig';
import { HeroSection } from '../components/sections/HeroSection';
import { AboutSection } from '../components/sections/AboutSection';
import { TimberCollectionSection } from '../components/sections/TimberCollectionSection';
import { AssemblyStorySections } from '../components/sections/AssemblyStorySections';
import { CraftsmanshipSection } from '../components/sections/CraftsmanshipSection';
import { ShowroomSection } from '../components/sections/ShowroomSection';
import { CatalogueSection } from '../components/products/CatalogueSection';
import { GallerySection } from '../components/sections/GallerySection';
import { ContactSection } from '../components/contact/ContactSection';
import { ProductInspectorModal } from '../components/products/ProductInspectorModal';
import { SectionDivider } from '../components/motion/SectionDivider';
import { Footer } from '../components/layout/Footer';
import type { ProductItem, SceneId, WoodSpeciesId } from '../types';

interface HomePageProps {
  initialInterest?: string;
  onInspectorStateChange: (open: boolean) => void;
}

export default function HomePage({
  initialInterest = '',
  onInspectorStateChange,
}: HomePageProps) {
  const location = useLocation();
  const [inspectedProduct, setInspectedProduct] = useState<ProductItem | null>(null);
  const [quoteInterest, setQuoteInterest] = useState<string>(initialInterest);

  useEffect(() => {
    if (initialInterest) {
      setQuoteInterest(initialInterest);
    }
  }, [initialInterest]);

  useEffect(() => {
    const state = location.state as { scrollTo?: SceneId } | null;
    if (!state?.scrollTo && window.scrollY <= 5) {
      try {
        const nav = performance.getEntriesByType?.('navigation')?.[0] as
          | PerformanceNavigationTiming
          | undefined;
        if (nav?.type === 'reload') {
          const saved = Number(sessionStorage.getItem('shreeram_scroll_y') || '0');
          if (Number.isFinite(saved) && saved > 80) {
            window.scrollTo(0, saved);
          }
        }
      } catch {
        // ignore
      }
    }

    const cleanup = registerScrollController();
    if (state?.scrollTo) {
      window.setTimeout(() => scrollToScene(state.scrollTo!), 80);
    }
    return cleanup;
  }, [location.state]);

  useEffect(() => {
    onInspectorStateChange(Boolean(inspectedProduct));
  }, [inspectedProduct, onInspectorStateChange]);

  const handleEnquireProduct = (product: ProductItem, speciesOverride?: WoodSpeciesId) => {
    const sp = TIMBER_MAP[speciesOverride ?? product.species];
    setQuoteInterest(`${product.name} (${sp.name})`);
    scrollToScene('contact');
  };

  const handleEnquireSpecies = (species: WoodSpeciesId) => {
    const sp = TIMBER_MAP[species];
    setQuoteInterest(`Timber Species: ${sp.name}`);
  };

  return (
    <main className="relative z-10">
      <HeroSection />
      <AboutSection />
      <SectionDivider label="Timber & Material Showcase" />
      <TimberCollectionSection onEnquireSpecies={handleEnquireSpecies} />
      <SectionDivider label="Continuous Timber-to-Product Assemblies" />
      <AssemblyStorySections
        onInspectProduct={setInspectedProduct}
        onEnquireProduct={handleEnquireProduct}
      />
      <SectionDivider label="Conceptual Craftsmanship" />
      <CraftsmanshipSection />
      <ShowroomSection
        onInspectProduct={setInspectedProduct}
        onEnquireProduct={handleEnquireProduct}
      />
      <CatalogueSection
        onInspectProduct={setInspectedProduct}
        onEnquireProduct={handleEnquireProduct}
      />
      <GallerySection />
      <ContactSection prefillInterest={quoteInterest} />
      <Footer />

      <ProductInspectorModal
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
        onEnquire={handleEnquireProduct}
      />
    </main>
  );
}
