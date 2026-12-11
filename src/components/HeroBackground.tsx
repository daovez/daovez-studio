export default function HeroBackground() {
  return (
    <div className="hero-background" aria-hidden="true">
      <div className="light-breath">
        <svg className="hero-light" viewBox="150 200 400 440" fill="none" focusable="false">
          <defs>
            {/* Coordinates follow the lightning in the original 2340 × 840 logo. */}
            <path id="hero-bolt" d="M353 220H380L492 421Q498 434 484 434H366V620H339L220 408V353H353Z" />
            <radialGradient id="bolt-color" cx="43%" cy="44%" r="65%">
              <stop stopColor="var(--bolt-core)" />
              <stop offset=".15" stopColor="var(--bolt-core-edge)" />
              <stop offset=".3" stopColor="var(--bolt-mid)" />
              <stop offset=".43" stopColor="var(--bolt-electric)" />
              <stop offset=".7" stopColor="var(--bolt-blue)" />
              <stop offset="1" stopColor="var(--bolt-deep)" />
            </radialGradient>
            <radialGradient id="bolt-radiance" cx="43%" cy="44%" r="48%">
              <stop stopColor="var(--bolt-core)" stopOpacity=".95" />
              <stop offset=".24" stopColor="var(--bolt-core-edge)" stopOpacity=".75" />
              <stop offset=".58" stopColor="var(--bolt-mid)" stopOpacity=".3" />
              <stop offset="1" stopColor="var(--bolt-electric)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="bolt-fade" x1="0" y1="220" x2="0" y2="620" gradientUnits="userSpaceOnUse">
              <stop stopColor="white" stopOpacity="0" />
              <stop offset=".12" stopColor="white" stopOpacity=".2" />
              <stop offset=".26" stopColor="white" stopOpacity=".65" />
              <stop offset=".42" stopColor="white" />
              <stop offset=".6" stopColor="white" stopOpacity=".75" />
              <stop offset=".8" stopColor="white" stopOpacity=".24" />
              <stop offset="1" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id="bolt-extremities" maskUnits="userSpaceOnUse" x="100" y="140" width="500" height="560">
              {/* Fade the light field without clipping its softened silhouette. */}
              <rect x="100" y="140" width="500" height="560" fill="url(#bolt-fade)" />
            </mask>
            <filter id="bolt-ambient" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="36" /></filter>
            <filter id="bolt-bloom" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16" /></filter>
            <filter id="bolt-soft-edge" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" /></filter>
            <filter id="bolt-grain" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="2.4" numOctaves="3" seed="12" stitchTiles="stitch" />
              <feColorMatrix type="matrix" values="0 0 0 0 .22  0 0 0 0 .43  0 0 0 0 1  0 0 0 .28 0" />
              <feComposite in2="SourceGraphic" operator="in" />
              <feGaussianBlur stdDeviation=".15" />
            </filter>
            <pattern id="bolt-micropixels" width="2" height="2.7" patternUnits="userSpaceOnUse">
              <rect x=".2" y=".3" width=".45" height=".45" fill="var(--bolt-electric)" opacity=".8" />
              <rect x="1.1" y="1.6" width=".3" height=".3" fill="var(--bolt-mid)" opacity=".45" />
            </pattern>
            <filter id="bolt-edge-band" x="-20%" y="-20%" width="140%" height="140%">
              <feMorphology in="SourceAlpha" operator="dilate" radius="5" result="outer" />
              <feMorphology in="SourceAlpha" operator="erode" radius="2" result="inner" />
              <feComposite in="outer" in2="inner" operator="out" result="edge" />
              <feGaussianBlur in="edge" stdDeviation="1.2" />
            </filter>
            <mask id="bolt-pixel-edge" maskUnits="userSpaceOnUse" x="150" y="200" width="400" height="440">
              <use href="#hero-bolt" fill="white" filter="url(#bolt-edge-band)" />
            </mask>
          </defs>
          <use href="#hero-bolt" fill="var(--bolt-ambient)" filter="url(#bolt-ambient)" opacity=".7" />
          <g mask="url(#bolt-extremities)">
            <use href="#hero-bolt" fill="url(#bolt-color)" filter="url(#bolt-bloom)" opacity=".9" />
            <use href="#hero-bolt" fill="url(#bolt-color)" filter="url(#bolt-soft-edge)" opacity=".9" />
            <use href="#hero-bolt" fill="url(#bolt-radiance)" filter="url(#bolt-bloom)" style={{ mixBlendMode: 'screen' }} />
            <use href="#hero-bolt" fill="white" filter="url(#bolt-grain)" opacity=".1" />
            <rect x="150" y="200" width="400" height="440" fill="url(#bolt-micropixels)" mask="url(#bolt-pixel-edge)" />
          </g>
        </svg>
      </div>
    </div>
  )
}
