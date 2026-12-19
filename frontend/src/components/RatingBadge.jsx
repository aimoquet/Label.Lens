const STYLES = {
  "Low concern": { tone: "pass", label: "Low concern" },
  "Moderate concern": { tone: "caution", label: "Moderate concern" },
  "High concern": { tone: "stop", label: "High concern" },
  "Insufficient data": { tone: "unknown", label: "Insufficient data" },
};

export function ratingTone(rating) {
  return (STYLES[rating] || STYLES["Insufficient data"]).tone;
}

export default function RatingBadge({ rating, size = "md", subtle = false }) {
  const { tone, label } = STYLES[rating] || STYLES["Insufficient data"];
  const padding = size === "lg" ? "px-4 py-1.5 text-sm" : "px-3 py-1 text-xs";

  return (
    <span
      className={`pill ${padding} font-semibold tint-${tone} v-${tone} ${
        subtle ? "border-transparent" : `border-line`
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full dot-${tone}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
