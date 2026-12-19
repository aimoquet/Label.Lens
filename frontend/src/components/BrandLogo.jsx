export default function BrandLogo({ className = "w-10 h-10" }) {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Rounded geometric label tag backing */}
      <rect x="3" y="5" width="28" height="34" rx="7" className="fill-forest" />
      {/* Tag punch hole & label lines */}
      <circle cx="11" cy="12.5" r="2.2" className="fill-sage" />
      <rect x="9" y="18.5" width="12" height="2.4" rx="1.2" className="fill-ivory/80" />
      <rect x="9" y="23.5" width="9" height="2.4" rx="1.2" className="fill-ivory/50" />
      <rect x="9" y="28.5" width="11" height="2.4" rx="1.2" className="fill-ivory/50" />

      {/* Optical lens ring overlapping label */}
      <circle
        cx="27"
        cy="25"
        r="11.5"
        className="fill-ivory stroke-terracotta"
        strokeWidth="3"
      />
      {/* Precision check / clarity leaf inside lens */}
      <path
        d="M22.5 25.2L25.6 28.3L31.8 22.1"
        className="stroke-forest"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lens handle */}
      <path
        d="M35.5 33.5L40.5 38.5"
        className="stroke-terracotta"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
