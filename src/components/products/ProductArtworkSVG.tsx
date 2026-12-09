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

      {modelType === 'packaging-box' && (
        <g>
          <rect x="65" y="102" width="270" height="22" rx="4" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="65" y="102" width="270" height="22" rx="4" fill={`url(#grain-${species}-${modelType})`} />
          <rect x="82" y="124" width="236" height="12" fill={spec.grainColor} />
          <rect x="88" y="136" width="16" height="90" rx="2" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="296" y="136" width="16" height="90" rx="2" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="104" y="186" width="192" height="10" rx="2" fill={spec.grainColor} />
        </g>
      )}

      {modelType === 'industrial-crate' && (
        <g>
          <rect x="65" y="80" width="270" height="22" rx="4" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="85" y="110" width="230" height="8" fill={spec.grainColor} />
          <rect x="95" y="120" width="210" height="8" fill={spec.grainColor} />
          <rect x="105" y="130" width="190" height="8" fill={spec.grainColor} />
          <rect x="115" y="140" width="170" height="8" fill={spec.grainColor} />
          <rect x="125" y="150" width="150" height="8" fill={spec.grainColor} />
          <rect x="135" y="160" width="130" height="8" fill={spec.grainColor} />
          <rect x="80" y="180" width="240" height="12" rx="3" fill={spec.grainColor} />
          <rect x="70" y="200" width="260" height="12" rx="3" fill={spec.grainColor} />
        </g>
      )}

      {modelType === 'wooden-pallet' && (
        <g>
          {/* Industrial 3-stringer heavy-duty pallet */}
          <rect x="76" y="84" width="248" height="16" rx="2" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="76" y="106" width="248" height="14" rx="2" fill={spec.grainColor} />
          <rect x="76" y="126" width="248" height="14" rx="2" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="76" y="146" width="248" height="14" rx="2" fill={spec.grainColor} />
          <rect x="76" y="166" width="248" height="16" rx="2" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="88" y="182" width="24" height="28" rx="2" fill={spec.grainColor} />
          <rect x="188" y="182" width="24" height="28" rx="2" fill={spec.grainColor} />
          <rect x="288" y="182" width="24" height="28" rx="2" fill={spec.grainColor} />
          <rect x="76" y="210" width="248" height="14" rx="2" fill={spec.grainColor} />
        </g>
      )}

      {modelType === 'door-frame' && (
        <g>
          {/* Three-sided Indian Chaukhat (jambs + horned head, open threshold) */}
          <rect x="108" y="38" width="184" height="22" rx="2" fill={spec.grainColor} />
          <rect x="128" y="60" width="22" height="168" rx="2" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="250" y="60" width="22" height="168" rx="2" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="150" y="60" width="6" height="168" fill={spec.baseColor} fillOpacity="0.55" />
          <rect x="244" y="60" width="6" height="168" fill={spec.baseColor} fillOpacity="0.55" />
          <rect x="115" y="92" width="13" height="8" rx="1" fill="#6b5c4d" />
          <rect x="115" y="176" width="13" height="8" rx="1" fill="#6b5c4d" />
          <rect x="272" y="92" width="13" height="8" rx="1" fill="#6b5c4d" />
          <rect x="272" y="176" width="13" height="8" rx="1" fill="#6b5c4d" />
        </g>
      )}

      {modelType === 'window-frame' && (
        <g>
          <rect x="120" y="40" width="160" height="140" rx="3" fill={spec.grainColor} />
          <rect x="135" y="55" width="130" height="112" rx="2" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="150" y="70" width="100" height="82" rx="2" fill={spec.baseColor} stroke={spec.grainColor} strokeWidth="3" />
          <rect x="180" y="70" width="20" height="82" rx="2" fill={spec.grainColor} />
          <rect x="135" y="170" width="130" height="10" rx="2" fill={spec.grainColor} />
        </g>
      )}

      {modelType === 'custom-packaging' && (
        <g>
          <rect x="65" y="100" width="270" height="22" rx="4" fill={`url(#grad-${species}-${modelType})`} />
          <rect x="85" y="130" width="230" height="8" fill={spec.grainColor} />
          <rect x="95" y="140" width="210" height="8" fill={spec.grainColor} />
          <rect x="105" y="150" width="190" height="8" fill={spec.grainColor} />
          <rect x="115" y="160" width="170" height="8" fill={spec.grainColor} />
          <rect x="125" y="170" width="150" height="8" fill={spec.grainColor} />
          <line x1="65" y1="200" x2="335" y2="200" stroke={spec.grainColor} strokeWidth="2" strokeDasharray="8 4" />
          <circle cx="130" cy="180" r="8" fill="#c79e65" />
          <circle cx="270" cy="180" r="8" fill="#c79e65" />
        </g>
      )}

    </svg>
  );
}