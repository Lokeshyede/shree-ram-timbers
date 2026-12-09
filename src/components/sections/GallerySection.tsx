import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { GALLERY_ITEMS } from '../../data/gallery';
import { TIMBER_MAP } from '../../config/timberConfig';
import { useViewportLayout } from '../../config/responsiveLayout';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { EditorialReveal } from '../motion/EditorialReveal';
import type { GalleryItem } from '../../types';

gsap.registerPlugin(ScrollTrigger);

function GalleryArtwork({ item }: { item: GalleryItem }) {
  const spec = TIMBER_MAP[item.species];

  return (
    <svg
      viewBox="0 0 480 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`gal-${item.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={spec.sapwoodColor} />
          <stop offset="55%" stopColor={spec.baseColor} />
          <stop offset="100%" stopColor={spec.grainColor} />
        </linearGradient>
      </defs>
      <rect width="480" height="340" fill="#ffffff" />
      <ellipse cx="240" cy="296" rx="150" ry="12" fill="#1a1a1a" fillOpacity="0.06" />

      {item.visualVariant === 'endgrain' && (
        <g>
          {[140, 114, 90, 68, 46, 26, 10].map((r, idx) => (
            <circle
              key={r}
              cx="240"
              cy="170"
              r={r}
              fill={idx === 0 ? spec.sapwoodColor : 'none'}
              fillOpacity={idx === 0 ? 0.16 : 0}
              stroke={idx % 2 === 0 ? spec.baseColor : spec.grainColor}
              strokeOpacity={0.78 - idx * 0.05}
              strokeWidth={idx === 0 ? 4 : 2.2}
            />
          ))}
          <line x1="240" y1="170" x2="345" y2="105" stroke={spec.grainColor} strokeWidth="2.5" />
          <line x1="240" y1="170" x2="155" y2="235" stroke={spec.grainColor} strokeWidth="1.8" />
        </g>
      )}

      {item.visualVariant === 'teak-planks' && (
        <g>
          {[42, 104, 166, 228].map((y, idx) => (
            <g key={y}>
              <rect
                x={36 + idx * 14}
                y={y}
                width={380 - idx * 18}
                height="48"
                rx="6"
                fill={`url(#gal-${item.id})`}
                fillOpacity={0.94 - idx * 0.06}
              />
              <path
                d={`M${46 + idx * 14} ${y + 24} Q 220 ${y + 12 + idx * 4} ${396} ${y + 24}`}
                stroke={spec.grainColor}
                strokeOpacity="0.45"
                strokeWidth="2"
              />
            </g>
          ))}
        </g>
      )}

      {item.visualVariant === 'box-joinery' && (
        <g>
          <rect x="64" y="88" width="352" height="34" rx="4" fill={`url(#gal-${item.id})`} />
          <rect x="86" y="136" width="308" height="24" rx="3" fill={spec.grainColor} />
          <rect x="96" y="160" width="32" height="126" rx="3" fill={`url(#gal-${item.id})`} />
          <rect x="352" y="160" width="32" height="126" rx="3" fill={`url(#gal-${item.id})`} />
          <rect x="136" y="250" width="208" height="26" rx="3" fill={spec.grainColor} />
          <line x1="240" y1="54" x2="240" y2="136" stroke="#a67c52" strokeOpacity="0.45" strokeDasharray="5 5" />
        </g>
      )}

      {item.visualVariant === 'chaukhat-mortise' && (
        <g>
          {/* Three-sided Indian Door Frame (Chaukhat) — no door leaf */}
          <rect x="122" y="42" width="236" height="28" rx="3" fill={spec.grainColor} />
          <rect x="148" y="70" width="26" height="222" rx="3" fill={`url(#gal-${item.id})`} />
          <rect x="306" y="70" width="26" height="222" rx="3" fill={`url(#gal-${item.id})`} />
          <rect x="174" y="70" width="8" height="222" fill={spec.baseColor} fillOpacity="0.6" />
          <rect x="298" y="70" width="8" height="222" fill={spec.baseColor} fillOpacity="0.6" />
          <rect x="132" y="110" width="16" height="10" rx="2" fill="#6b5c4d" />
          <rect x="132" y="236" width="16" height="10" rx="2" fill="#6b5c4d" />
          <rect x="332" y="110" width="16" height="10" rx="2" fill="#6b5c4d" />
          <rect x="332" y="236" width="16" height="10" rx="2" fill="#6b5c4d" />
        </g>
      )}

      {item.visualVariant === 'crate-slats' && (
        <g>
          <rect x="64" y="64" width="26" height="212" rx="3" fill={spec.grainColor} />
          <rect x="390" y="64" width="26" height="212" rx="3" fill={spec.grainColor} />
          {[76, 126, 176, 226].map((y) => (
            <rect
              key={y}
              x="54"
              y={y}
              width="372"
              height="30"
              rx="4"
              fill={`url(#gal-${item.id})`}
              fillOpacity={0.94}
            />
          ))}
        </g>
      )}

      {item.visualVariant === 'custom-bracing' && (
        <g>
          <rect x="92" y="52" width="296" height="236" rx="4" stroke={spec.grainColor} strokeWidth="22" fill="none" />
          <line x1="108" y1="68" x2="372" y2="272" stroke={`url(#gal-${item.id})`} strokeWidth="20" strokeLinecap="round" />
          <line x1="372" y1="68" x2="108" y2="272" stroke={spec.grainColor} strokeWidth="20" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

export function GallerySection() {
  const reducedMotion = usePrefersReducedMotion();
  const { layoutMode } = useViewportLayout();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const isDesktopSplit = layoutMode === 'desktop-split';

  useEffect(() => {
    if (!isDesktopSplit || reducedMotion || !sectionRef.current || !trackRef.current) {
      if (trackRef.current) trackRef.current.style.transform = '';
      return;
    }

    const ctx = gsap.context(() => {
      const track = trackRef.current!;

      gsap.to(track, {
        x: () => -Math.max(0, track.scrollWidth - window.innerWidth + 140),
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [isDesktopSplit, reducedMotion]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight')
        setLightboxIdx((i) => (i === null ? null : (i + 1) % GALLERY_ITEMS.length));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
        );
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx]);

  const useHorizontal = isDesktopSplit && !reducedMotion;
  const activeLightbox = lightboxIdx !== null ? GALLERY_ITEMS[lightboxIdx] : null;

  return (
    <section
      ref={sectionRef}
      id="gallery"
      data-scene-id="gallery"
      className={`relative z-10 border-t border-[#1a1a1a]/8 bg-[#f8f7f4] scroll-mt-16 ${
        useHorizontal ? 'min-h-[240vh]' : 'py-16 sm:py-24'
      }`}
    >
      <div
        className={
          useHorizontal
            ? 'sticky top-0 h-screen flex flex-col justify-center overflow-hidden px-6 lg:px-10'
            : 'mx-auto max-w-7xl px-4 sm:px-6'
        }
      >
        <div className="mx-auto w-full max-w-7xl mb-8 sm:mb-10">
          <EditorialReveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="font-mono-tech text-[11px] tracking-[0.24em] uppercase text-[#a67c52]">
                  12 · Visual &amp; Texture Gallery
                </span>
                <h2 className="mt-2 font-display text-4xl sm:text-6xl font-medium text-[#1a1a1a]">
                  Material Studies &amp;{' '}
                  <span className="italic text-[#a67c52]">Craft Details.</span>
                </h2>
              </div>
              <p className="text-xs text-[#5a544c] max-w-sm">
                Conceptual demonstration studies showcasing grain structure, joinery profiles,
                and silhouettes prior to yard photography updates.
              </p>
            </div>
          </EditorialReveal>
        </div>

        <div
          ref={trackRef}
          className={
            useHorizontal
              ? 'flex gap-8 will-change-transform pl-[calc(max(0px,(100vw-80rem)/2))]'
              : 'grid grid-cols-1 sm:grid-cols-2 gap-6'
          }
        >
          {GALLERY_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className={`group relative text-left overflow-hidden rounded-3xl border border-[#1a1a1a]/10 bg-white shadow-[0_14px_40px_rgba(26,26,26,0.06)] transition hover:border-[#a67c52] cursor-pointer ${
                useHorizontal ? 'w-[390px] lg:w-[440px] shrink-0' : 'w-full'
              }`}
            >
              <div className="aspect-[16/11] overflow-hidden bg-white">
                <GalleryArtwork item={item} />
              </div>

              <div className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#1a1a1a]/12 bg-white/90 text-[#1a1a1a] opacity-85 transition group-hover:opacity-100 shadow-xs">
                <Maximize2 className="h-4 w-4" />
              </div>

              <div className="p-5 sm:p-6 border-t border-[#1a1a1a]/8">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#a67c52]">
                  {item.category}
                </span>
                <h3 className="mt-1 font-display text-2xl text-[#1a1a1a]">{item.title}</h3>
                <p className="mt-1.5 text-xs text-[#5a544c] leading-relaxed">
                  {item.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Fullscreen Accessible Lightbox (Clean White Gallery Backdrop) */}
      {activeLightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightbox.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#f8f7f4]/92 p-3 sm:p-5 overflow-y-auto backdrop-blur-xl"
        >
          <button
            type="button"
            aria-label="Close lightbox"
            onClick={() => setLightboxIdx(null)}
            className="fixed right-3 top-3 sm:right-5 sm:top-5 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[#1a1a1a]/15 bg-white text-[#1a1a1a] hover:border-[#54351f] cursor-pointer shadow-sm"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            aria-label="Previous image"
            onClick={() =>
              setLightboxIdx((i) =>
                i === null ? null : (i - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
              )
            }
            className="hidden md:flex absolute left-6 h-11 w-11 items-center justify-center rounded-full border border-[#1a1a1a]/15 bg-white text-[#1a1a1a] hover:border-[#54351f] cursor-pointer shadow-sm"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="max-w-4xl w-full max-h-[90dvh] overflow-y-auto rounded-3xl border border-[#1a1a1a]/12 bg-white shadow-[0_28px_80px_rgba(26,26,26,0.12)]">
            <div className="aspect-[16/10] w-full">
              <GalleryArtwork item={activeLightbox} />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#1a1a1a]/8 p-4 sm:p-6">
              <div>
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#a67c52]">
                  {activeLightbox.category}
                </span>
                <h3 className="mt-1 font-display text-2xl sm:text-3xl text-[#1a1a1a]">
                  {activeLightbox.title}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#5a544c]">{activeLightbox.caption}</p>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                <div className="flex md:hidden items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setLightboxIdx((i) =>
                        i === null ? null : (i - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
                      )
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#1a1a1a]/15 bg-[#f8f7f4] text-[#1a1a1a]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      setLightboxIdx((i) => (i === null ? null : (i + 1) % GALLERY_ITEMS.length))
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#1a1a1a]/15 bg-[#f8f7f4] text-[#1a1a1a]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
                <span className="font-mono-tech text-xs text-[#54351f]">
                  {(lightboxIdx ?? 0) + 1} / {GALLERY_ITEMS.length}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-label="Next image"
            onClick={() =>
              setLightboxIdx((i) => (i === null ? null : (i + 1) % GALLERY_ITEMS.length))
            }
            className="hidden md:flex absolute right-6 h-11 w-11 items-center justify-center rounded-full border border-[#1a1a1a]/15 bg-white text-[#1a1a1a] hover:border-[#54351f] cursor-pointer shadow-sm"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </section>
  );
}
