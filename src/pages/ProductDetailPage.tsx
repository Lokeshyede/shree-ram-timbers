import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { ArrowLeft, ArrowRight, Layers, RotateCw } from 'lucide-react';
import * as THREE from 'three';
import { PRODUCTS } from '../data/products';
import { TIMBER_MAP, TIMBER_SPECIES } from '../config/timberConfig';
import { GLBModelWrapper } from '../models/GLBModelWrapper';
import { WoodPlank } from '../models/WoodPlank';
import { WoodenTable } from '../models/WoodenTable';
import { WoodenChair } from '../models/WoodenChair';
import { WoodenDoor } from '../models/WoodenDoor';
import { WoodenBed } from '../models/WoodenBed';
import { WoodenWardrobe } from '../models/WoodenWardrobe';
import { WoodenShelf } from '../models/WoodenShelf';
import { MagneticButton } from '../components/motion/MagneticButton';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import type { ProductItem, WoodSpeciesId } from '../types';

function DetailModel({
  product,
  species,
  exploded,
}: {
  product: ProductItem;
  species: WoodSpeciesId;
  exploded: boolean;
}) {
  const exp = exploded ? 0.52 : 0;
  switch (product.modelType) {
    case 'timber-block':
      return (
        <group>
          <WoodPlank species={species} dimensions={[2.3, 0.2, 0.45]} position={[0, exploded ? 0.45 : 0.24, 0]} />
          <WoodPlank species={species} dimensions={[2.3, 0.14, 0.42]} position={[0, 0, exploded ? 0.45 : 0]} />
          <WoodPlank species={species} dimensions={[2.3, 0.14, 0.42]} position={[0, exploded ? -0.45 : -0.18, 0]} />
        </group>
      );
    case 'table':
      return <WoodenTable species={species} assemblyProgress={1} explosionFactor={exp} position={[0, -0.5, 0]} />;
    case 'chair':
      return <WoodenChair species={species} assemblyProgress={1} explosionFactor={exp} position={[0, -0.7, 0]} scale={1.45} />;
    case 'door':
      return <WoodenDoor species={species} assemblyProgress={1} openProgress={exploded ? 0.42 : 0.08} explosionFactor={exp * 0.65} position={[0, -1.0, 0]} />;
    case 'bed':
      return <WoodenBed species={species} assemblyProgress={1} explosionFactor={exp} position={[0, -0.5, 0]} scale={0.85} />;
    case 'wardrobe':
      return <WoodenWardrobe species={species} assemblyProgress={1} doorOpen={exploded ? 0.8 : 0.25} explosionFactor={exp * 0.6} position={[0, -1.0, 0]} />;
    case 'shelf':
      return <WoodenShelf species={species} position={[0, -0.9, 0]} />;
  }
}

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
    <div className="relative z-20 min-h-screen bg-white pt-24 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#54351f] hover:text-[#a67c52]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to 3D Experience
        </Link>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive White Studio 3D Inspector Canvas */}
          <div className="lg:col-span-7 relative h-[380px] sm:h-[520px] rounded-3xl border border-[#1a1a1a]/10 bg-[#f8f7f4] overflow-hidden shadow-[0_20px_60px_rgba(26,26,26,0.06)]">
            <Canvas
              shadows
              dpr={[1, 2]}
              camera={{ position: [2.9, 1.85, 3.9], fov: 42 }}
              gl={{ toneMapping: THREE.ACESFilmicToneMapping }}
            >
              <color attach="background" args={['#f8f7f4']} />
              <ambientLight intensity={0.85} color="#ffffff" />
              <directionalLight position={[4, 7, 5]} intensity={2.0} castShadow color="#fff8ef" />
              <directionalLight position={[-4, 3, -4]} intensity={0.85} color="#eef3f7" />

              <Environment resolution={128}>
                <Lightformer form="rect" intensity={1.6} color="#ffffff" scale={[8, 4, 1]} position={[0, 5, -3]} />
                <Lightformer form="rect" intensity={1.0} color="#fff2de" scale={[5, 4, 1]} position={[5, 2, 2]} />
              </Environment>

              <GLBModelWrapper
                glbPath={product.glbPath}
                fallback={
                  <DetailModel product={product} species={species} exploded={exploded} />
                }
              />

              <ContactShadows
                position={[0, -0.98, 0]}
                opacity={0.32}
                scale={9}
                blur={2.4}
                far={3.5}
                color="#3a2414"
              />

              <OrbitControls
                enableDamping
                dampingFactor={0.07}
                autoRotate={autoRotate && !reducedMotion}
                autoRotateSpeed={1.2}
                minDistance={2.2}
                maxDistance={8}
              />
            </Canvas>

            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
              <span className="rounded-full border border-[#1a1a1a]/10 bg-white/92 px-3.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#54351f] shadow-xs">
                Drag 360° · Scroll to zoom
              </span>
              <div className="pointer-events-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium shadow-xs cursor-pointer ${
                    autoRotate
                      ? 'border-[#54351f] bg-[#54351f] text-white'
                      : 'border-[#1a1a1a]/15 bg-white text-[#1a1a1a] hover:border-[#a67c52]'
                  }`}
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  360° Spin
                </button>
                <button
                  type="button"
                  onClick={() => setExploded((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#1a1a1a]/15 bg-white px-4 py-2 text-xs font-medium text-[#1a1a1a] shadow-xs hover:border-[#54351f] cursor-pointer"
                >
                  <Layers className="h-3.5 w-3.5 text-[#a67c52]" />
                  {exploded ? 'Assembled View' : 'Exploded View'}
                </button>
              </div>
            </div>
          </div>

          {/* Product Details */}
          <div className="lg:col-span-5 rounded-3xl border border-[#1a1a1a]/10 bg-[#f8f7f4] p-7 sm:p-9 shadow-[0_20px_50px_rgba(26,26,26,0.05)]">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#a67c52]">
              {product.category} · Conceptual Sample Design
            </span>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl font-medium text-[#1a1a1a]">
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
                    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs cursor-pointer transition ${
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
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-[#54351f] px-6 py-4 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#3f2716]"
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
