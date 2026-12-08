import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { X, Layers, ArrowRight, RotateCw } from 'lucide-react';
import * as THREE from 'three';
import { TIMBER_SPECIES } from '../../config/timberConfig';
import { GLBModelWrapper } from '../../models/GLBModelWrapper';
import { WoodPlank } from '../../models/WoodPlank';
import { WoodenTable } from '../../models/WoodenTable';
import { WoodenChair } from '../../models/WoodenChair';
import { WoodenDoor } from '../../models/WoodenDoor';
import { WoodenBed } from '../../models/WoodenBed';
import { WoodenWardrobe } from '../../models/WoodenWardrobe';
import { WoodenShelf } from '../../models/WoodenShelf';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { ProductItem, WoodSpeciesId } from '../../types';

interface ProductInspectorModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onEnquire: (product: ProductItem, species: WoodSpeciesId) => void;
}

function ProceduralProductModel({
  product,
  species,
  exploded,
}: {
  product: ProductItem;
  species: WoodSpeciesId;
  exploded: boolean;
}) {
  const explosion = exploded ? 0.52 : 0;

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
      return <WoodenTable species={species} assemblyProgress={1} explosionFactor={explosion} position={[0, -0.5, 0]} />;
    case 'chair':
      return <WoodenChair species={species} assemblyProgress={1} explosionFactor={explosion} position={[0, -0.7, 0]} scale={1.45} />;
    case 'door':
      return <WoodenDoor species={species} assemblyProgress={1} openProgress={exploded ? 0.42 : 0.08} explosionFactor={explosion * 0.65} position={[0, -1.0, 0]} />;
    case 'bed':
      return <WoodenBed species={species} assemblyProgress={1} explosionFactor={explosion} position={[0, -0.5, 0]} scale={0.85} />;
    case 'wardrobe':
      return <WoodenWardrobe species={species} assemblyProgress={1} doorOpen={exploded ? 0.8 : 0.25} explosionFactor={explosion * 0.6} position={[0, -1.0, 0]} />;
    case 'shelf':
      return <WoodenShelf species={species} position={[0, -0.9, 0]} />;
  }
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#f8f7f4]/88 p-4 backdrop-blur-xl"
    >
      <div className="relative grid w-full max-w-5xl grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl border border-[#1a1a1a]/12 bg-white shadow-[0_32px_90px_rgba(26,26,26,0.14)]">
        <button
          type="button"
          aria-label="Close 3D Inspector"
          onClick={onClose}
          className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#1a1a1a]/12 bg-[#f8f7f4] text-[#1a1a1a] hover:border-[#54351f] hover:text-[#54351f] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* On-Demand Interactive White Studio 3D Viewport */}
        <div className="relative h-80 sm:h-96 lg:h-[540px] lg:col-span-7 bg-[radial-gradient(circle_at_center,#ffffff_0%,#f8f7f4_100%)]">
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [2.8, 1.75, 3.7], fov: 42 }}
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
                <ProceduralProductModel
                  product={product}
                  species={species}
                  exploded={exploded}
                />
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

          <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <span className="rounded-full border border-[#1a1a1a]/10 bg-white/90 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#54351f] shadow-xs">
              Drag 360° · Scroll to zoom
            </span>
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium shadow-xs cursor-pointer ${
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
                className="inline-flex items-center gap-1.5 rounded-full border border-[#1a1a1a]/15 bg-white px-4 py-1.5 text-xs font-medium text-[#1a1a1a] shadow-xs hover:border-[#54351f] cursor-pointer"
              >
                <Layers className="h-3.5 w-3.5 text-[#a67c52]" />
                {exploded ? 'Assembled View' : 'Exploded View'}
              </button>
            </div>
          </div>
        </div>

        {/* Details & Wood Species Preview Controls */}
        <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-8 bg-white">
          <div>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#a67c52]">
              {product.category} · Sample Concept
            </span>
            <h3 className="mt-2 font-display text-3xl sm:text-4xl text-[#1a1a1a]">
              {product.name}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#4a453e]">
              {product.description}
            </p>

            {/* Wood Finish Swatches */}
            <div className="mt-5">
              <span className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#6b655d]">
                Preview Timber Tone (Sample)
              </span>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {TIMBER_SPECIES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSpecies(s.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs cursor-pointer transition ${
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

            <div className="mt-5 space-y-2 border-t border-[#1a1a1a]/10 pt-4 text-xs text-[#5a544c]">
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
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#54351f] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#3f2716] cursor-pointer"
          >
            Enquire About This Piece
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
