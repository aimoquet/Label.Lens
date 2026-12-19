import RatingBadge from "./RatingBadge";

const VERDICT_CONFIG = {
  "Low concern": {
    tone: "pass",
    headline: "Suitable for You",
    subline: "No significant ingredient concerns were flagged for your profile.",
  },
  "Moderate concern": {
    tone: "caution",
    headline: "Use With Caution",
    subline: "Some ingredients may matter depending on quantity, frequency, or sensitivity.",
  },
  "High concern": {
    tone: "stop",
    headline: "Not Suitable for You",
    subline: "Flagged ingredients carry documented concerns or conflict with your profile.",
  },
  "Insufficient data": {
    tone: "unknown",
    headline: "Cannot Confirm Suitability",
    subline: "Too few ingredients matched our evidence database to confirm reliably.",
  },
};

export default function SuitabilityVerdict({ report }) {
  const cfg = VERDICT_CONFIG[report.overall_rating] || VERDICT_CONFIG["Insufficient data"];

  const highItems = (report.ingredients || []).filter((i) => i.rating === "High concern");
  const modItems = (report.ingredients || []).filter((i) => i.rating === "Moderate concern");
  const topReasons = [...highItems, ...modItems].slice(0, 3);

  return (
    <div className={`rounded-3xl border border-line tint-${cfg.tone} p-6 sm:p-8 space-y-5 animate-reveal`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="eyebrow capitalize">{report.category}</span>
            <span className="text-xs text-inkSoft">· {report.product_name}</span>
          </div>
          <h1 className={`font-display text-3xl sm:text-4xl v-${cfg.tone}`}>{cfg.headline}</h1>
          <p className="text-sm text-inkSoft max-w-xl">{cfg.subline}</p>
        </div>
        <RatingBadge rating={report.overall_rating} size="lg" />
      </div>

      {topReasons.length > 0 && (
        <div className="rounded-2xl bg-surface border border-line p-4 space-y-2">
          <p className="eyebrow">Key reasons at a glance</p>
          <ul className="space-y-2 text-sm text-inkSoft">
            {topReasons.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span
                  className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                    item.rating === "High concern" ? "dot-stop" : "dot-caution"
                  }`}
                  aria-hidden="true"
                />
                <span>
                  <strong className="font-semibold text-ink">
                    {item.matched_name || item.raw_name}:
                  </strong>{" "}
                  {(item.profile_triggers && item.profile_triggers[0]) || item.concern}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {(report.nutrition_highlights?.flags || []).length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {report.nutrition_highlights.flags.map((flag, i) => (
            <span key={i} className="pill tint-caution v-caution border-transparent">
              {flag}
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-inkSoft">
        <span>{report.disclaimer}</span>
        <span>{report.risk_basis_note}</span>
      </div>
    </div>
  );
}
