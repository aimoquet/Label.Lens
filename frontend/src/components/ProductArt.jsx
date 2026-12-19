/**
 * Original editorial product artwork drawn as inline SVG so it ships with the
 * bundle, inherits the light/dark theme tokens, and stays crisp at any size.
 * Used wherever the premium layout calls for product "photography".
 */

function ArtSvg({ children, className = "" }) {
  return (
    <svg
      viewBox="0 0 160 160"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect x="0" y="0" width="160" height="160" rx="20" className="fill-raised" />
      <ellipse cx="80" cy="138" rx="46" ry="9" className="fill-forest/15" />
      {children}
    </svg>
  );
}

function MoisturizerJar() {
  return (
    <>
      <rect x="52" y="26" width="56" height="20" rx="9" className="fill-forest" />
      <rect x="49" y="43" width="62" height="8" rx="4" className="fill-terracotta" />
      <rect x="46" y="48" width="68" height="86" rx="16" className="fill-ivory stroke-line" strokeWidth="2" />
      <rect x="46" y="76" width="68" height="34" className="fill-sage" />
      <rect x="56" y="85" width="34" height="4.5" rx="2.2" className="fill-forest/80" />
      <rect x="56" y="94" width="24" height="4.5" rx="2.2" className="fill-terracotta" />
      <circle cx="97" cy="90" r="5" className="fill-terracotta/80" />
      <rect x="60" y="58" width="40" height="3" rx="1.5" className="fill-forest/40" />
      <rect x="66" y="64" width="28" height="3" rx="1.5" className="fill-forest/25" />
    </>
  );
}

function ChipsBag() {
  return (
    <>
      <rect x="46" y="22" width="68" height="14" rx="7" className="fill-forest" />
      <path
        d="M50 36 L110 36 Q120 36 120 48 L120 122 Q120 136 106 136 L54 136 Q40 136 40 122 L40 48 Q40 36 50 36 Z"
        className="fill-ivory stroke-line"
        strokeWidth="2"
      />
      <ellipse cx="80" cy="86" rx="27" ry="23" className="fill-sage stroke-forest/60" strokeWidth="2" />
      <rect x="64" y="78" width="32" height="5" rx="2.5" className="fill-forest" />
      <rect x="70" y="88" width="20" height="4" rx="2" className="fill-terracotta" />
      <ellipse cx="60" cy="118" rx="9" ry="6" className="fill-terracotta/70" />
      <ellipse cx="82" cy="122" rx="10" ry="6" className="fill-terracotta/55" />
      <ellipse cx="102" cy="117" rx="8" ry="5" className="fill-terracotta/70" />
    </>
  );
}

function SerumBottle() {
  return (
    <>
      <rect x="71" y="18" width="18" height="16" rx="4" className="fill-forest" />
      <rect x="67" y="33" width="26" height="9" rx="4" className="fill-terracotta" />
      <rect x="58" y="42" width="44" height="92" rx="14" className="fill-ivory stroke-line" strokeWidth="2" />
      <rect x="64" y="70" width="32" height="58" rx="10" className="fill-sage/90" />
      <rect x="66" y="52" width="28" height="3" rx="1.5" className="fill-forest/40" />
      <rect x="70" y="58" width="20" height="3" rx="1.5" className="fill-forest/25" />
      <rect x="70" y="84" width="20" height="4" rx="2" className="fill-forest" />
      <circle cx="80" cy="98" r="7" className="fill-terracotta/80" />
      <path d="M78 98 L80 100 L84 95" className="stroke-ivory" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  );
}

function ScanLens() {
  return (
    <>
      <g transform="rotate(-6 80 80)">
        <rect x="34" y="34" width="72" height="92" rx="10" className="fill-ivory stroke-line" strokeWidth="2" />
        <rect x="44" y="48" width="42" height="5" rx="2.5" className="fill-forest/70" />
        <rect x="44" y="60" width="52" height="4" rx="2" className="fill-forest/30" />
        <rect x="44" y="70" width="46" height="4" rx="2" className="fill-forest/30" />
        <rect x="44" y="80" width="50" height="4" rx="2" className="fill-forest/30" />
        <rect x="44" y="90" width="38" height="4" rx="2" className="fill-terracotta/70" />
      </g>
      <circle cx="104" cy="98" r="26" className="fill-ivory/85 stroke-terracotta" strokeWidth="4" />
      <path d="M122 116 L138 132" className="stroke-terracotta" strokeWidth="6" strokeLinecap="round" />
      <path d="M94 98 L101 105 L114 91" className="stroke-forest" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  );
}

const ART = {
  moisturizer: MoisturizerJar,
  chips: ChipsBag,
  serum: SerumBottle,
  lens: ScanLens,
};

export default function ProductArt({ kind = "lens", className = "w-full h-40" }) {
  const Piece = ART[kind] || ART.lens;
  return (
    <ArtSvg className={className}>
      <Piece />
    </ArtSvg>
  );
}
