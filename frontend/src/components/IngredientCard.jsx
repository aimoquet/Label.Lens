import { useState } from "react";
import { ChevronDown } from "lucide-react";
import RatingBadge, { ratingTone } from "./RatingBadge";

export default function IngredientCard({ item }) {
  const flagged = item.rating === "High concern" || item.rating === "Moderate concern";
  const [expanded, setExpanded] = useState(false);
  const tone = ratingTone(item.rating);
  const showMismatch =
    item.matched_name &&
    item.matched_name.toLowerCase() !== item.raw_name.toLowerCase();

  return (
    <article className="border-b border-line last:border-b-0 py-4 first:pt-0 last:pb-0">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`w-2 h-2 rounded-full dot-${tone} mt-1 shrink-0`} aria-hidden="true" />
            <h4 className="font-display text-base sm:text-lg text-ink truncate">
              {item.raw_name}
            </h4>
            {showMismatch && (
              <span className="pill border-line bg-chip text-inkSoft text-[10px]">
                matched · {item.matched_name}
              </span>
            )}
          </div>
          <p className="text-xs text-inkSoft">{item.function}</p>
        </div>
        <RatingBadge rating={item.rating} subtle />
      </div>

      <p className="mt-2.5 text-sm text-inkSoft leading-relaxed">{item.concern}</p>

      {(item.profile_triggers || []).length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {item.profile_triggers.map((trigger, i) => (
            <span key={i} className="pill tint-caution v-caution border-transparent">
              {trigger}
            </span>
          ))}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[11px] text-inkSoft">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>
            Evidence · <span className="text-ink font-medium">{item.evidence_source}</span>
          </span>
          <span>
            Confidence · <span className="text-ink font-medium">{item.confidence}</span>
          </span>
          {item.needs_verification && (
            <span title="Curated seed evidence is pending domain review.">evidence under review</span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className={`inline-flex items-center gap-1 font-semibold transition-colors ${
            flagged ? "text-terracotta hover:text-terracotta-deep" : "text-inkSoft hover:text-ink"
          }`}
        >
          <span>{expanded ? "Hide details" : "Why it matters"}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {expanded && (
        <div className="mt-3 rounded-2xl bg-raised px-4 py-3.5 text-xs text-inkSoft leading-relaxed space-y-1.5 animate-fadeUp">
          <p className="font-semibold text-ink">How this was assessed</p>
          <p>{item.why_flagged}</p>
          <p>
            Rating basis: <span className="text-ink font-medium">{item.rating}</span> —{" "}
            {item.rating_description}
          </p>
        </div>
      )}
    </article>
  );
}
