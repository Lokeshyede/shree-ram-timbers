import { TIMBER_MAP } from '../../config/timberConfig';
import type { ModelType, WoodSpeciesId } from '../../types';

interface ProductArtworkSVGProps {
  modelType: ModelType;
  species: WoodSpeciesId;
  className?: string;
}

/**
 * Clean warm-white studio architectural illustration of each wooden product
 * styled in its active timber species palette.
 */
export function ProductArtworkSVG({
  modelType,
  species,
  className = '',
}: ProductArtworkSVGProps) {
  const spec = TIMBER_MAP[species];

  return (
    <svg
      viewBox="0 0 400 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-full ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`grad-${species}-${modelType}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={spec.sapwoodColor} />
          <stop offset="52%" stopColor={spec.baseColor} />
          <stop offset="100%" stopColor={spec.grainColor} />
        </linearGradient>
        <pattern
          id={`grain-${species}-${modelType}`}
          width="44"
          height="14"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 7 Q11 2 22 7 T44 7"
            stroke={spec.grainColor}
            strokeOpacity="0.32"
            strokeWidth="1.2"
            fill="none"
          />
        </pattern>
      </defs>

      <rect width="400" height="280" fill="#f8f7f4" />
      <ellipse cx="200" cy="232" rx="122" ry="12" fill="#1a1a1a" fillOpacity="0.06" />
      <line x1="40" y1="230" x2="360" y2="230" stroke="#a67c52" strokeOpacity="0.24" />

      {modelType === 'timber-block' && (
        <g>
          <rect x="70" y="78" width="250" height="36" rx="5" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="70" y="78" width="250" height="36" rx="5" fill={`url(#grain-${species}-${modelType})`} />
          <rect x="92" y="124" width="235" height="36" rx="5" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="92" y="124" width="235" height="36" rx="5" fill={`url(#grain-${species}-${modelType})`} />
          <rect x="80" y="170" width="240" height="36" rx="5" fill={`url(#grad-${species}-${modelType})`} />
          <circle cx="320" cy="96" r="14" fill={spec.sapwoodColor} stroke={spec.grainColor} strokeWidth="2" />
          <circle cx="320" cy="96" r="7" fill="none" stroke={spec.grainColor} strokeWidth="1.5" />
        </g>
      )}

      {modelType === 'table' && (
        <g>
          <rect x="65" y="102" width="270" height="22" rx="4" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="65" y="102" width="270" height="22" rx="4" fill={`url(#grain-${species}-${modelType})`} />
          <rect x="82" y="124" width="236" height="12" fill={spec.grainColor} />
          <rect x="88" y="136" width="16" height="90" rx="2" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="296" y="136" width="16" height="90" rx="2" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="104" y="186" width="192" height="10" rx="2" fill={spec.grainColor} />
        </g>
      )}

      {modelType === 'chair' && (
        <g>
          <rect x="150" y="54" width="14" height="172" rx="3" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="236" y="54" width="14" height="172" rx="3" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="164" y="64" width="72" height="18" rx="3" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="164" y="92" width="72" height="14" rx="2" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="136" y="138" width="128" height="16" rx="4" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="142" y="154" width="14" height="72" rx="2" fill={spec.grainColor} />
          <rect x="244" y="154" width="14" height="72" rx="2" fill={spec.grainColor} />
        </g>
      )}

      {modelType === 'door' && (
        <g>
          <rect x="134" y="34" width="132" height="196" rx="3" fill={spec.grainColor} />
          <rect x="146" y="46" width="108" height="182" rx="2" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="146" y="46" width="108" height="182" rx="2" fill={`url(#grain-${species}-${modelType})`} />
          <rect x="164" y="62" width="72" height="66" rx="3" fill={spec.baseColor} stroke={spec.grainColor} strokeWidth="3" />
          <rect x="164" y="142" width="72" height="68" rx="3" fill={spec.baseColor} stroke={spec.grainColor} strokeWidth="3" />
          <circle cx="242" cy="136" r="5" fill="#c79e65" />
        </g>
      )}

      {modelType === 'bed' && (
        <g>
          <rect x="74" y="68" width="16" height="158" rx="3" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="310" y="132" width="16" height="94" rx="3" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="90" y="76" width="135" height="68" rx="3" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="90" y="76" width="135" height="68" rx="3" fill={`url(#grain-${species}-${modelType})`} />
          <rect x="84" y="146" width="234" height="24" rx="4" fill={`url(#grad-${species}-${modelType})`} />
          <line x1="90" y1="158" x2="310" y2="158" stroke="#f8f7f4" strokeOpacity="0.45" strokeDasharray="8 6" />
        </g>
      )}

      {modelType === 'wardrobe' && (
        <g>
          <rect x="122" y="38" width="156" height="188" rx="4" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="122" y="38" width="156" height="188" rx="4" fill={`url(#grain-${species}-${modelType})`} />
          <line x1="200" y1="46" x2="200" y2="184" stroke={spec.grainColor} strokeWidth="2.5" />
          <line x1="128" y1="184" x2="272" y2="184" stroke={spec.grainColor} strokeWidth="2.5" />
          <circle cx="190" cy="118" r="4" fill="#d4af7a" />
          <circle cx="210" cy="118" r="4" fill="#d4af7a" />
          <rect x="150" y="198" width="26" height="5" rx="2" fill="#d4af7a" />
          <rect x="224" y="198" width="26" height="5" rx="2" fill="#d4af7a" />
        </g>
      )}

      {modelType === 'shelf' && (
        <g>
          <rect x="128" y="42" width="12" height="184" rx="2" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="260" y="42" width="12" height="184" rx="2" fill={`url(#grad-${species}-${modelType})`} />
          {[62, 108, 154, 200].map((y) => (
            <rect
              key={y}
              x="126"
              y={y}
              width="148"
              height="10"
              rx="2"
              fill={`url(#grad-${species}-${modelType})`}
            />
          ))}
        </g>
      )}
    </svg>
  );
}
