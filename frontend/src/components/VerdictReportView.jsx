import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Camera, ChevronDown, GitCompare, Info } from "lucide-react";
import IngredientCard from "./IngredientCard";
import { NutritionHighlightsPanel, SkinConcernsPanel } from "./NutritionHighlights";
import ProductArt from "./ProductArt";
import QuickProfileBar from "./QuickProfileBar";
import { PHOTOS } from "../data/photos";
import RatingBadge from "./RatingBadge";

const VERDICT_META = {
  "Low concern": {
    tone: "pass",
    headline: "Suitable for You",
    subline: "No significant ingredient concerns were flagged for your current profile.",
  },
  "Moderate concern": {
    tone: "caution",
    headline: "Use With Caution",
    subline: "Some ingredients may matter depending on portion, frequency, and your sensitivity.",
  },
  "High concern": {
    tone: "stop",
    headline: "Not Suitable for You",
    subline: "This product contains ingredients that conflict with your profile or carry documented high concern.",
  },
  "Insufficient data": {
    tone: "unknown",
    headline: "Cannot Confirm Suitability",
    subline: "Too few ingredients matched our evidence set to give you a reliable verdict.",
  },
};

const SEVERITY_ORDER = {
  "High concern": 0,
  "Moderate concern": 1,
  "Insufficient data": 2,
  "Low concern": 3,
};

const FILTERS = [
  { key: "All", label: "All" },
  { key: "Flagged", label: "Flagged" },
  { key: "High concern", label: "High" },
  { key: "Moderate concern", label: "Moderate" },
  { key: "Low concern", label: "No concern" },
  { key: "Insufficient data", label: "Unknown" },
];

function StatBlock({ value, label, tone }) {
  return (
    <div className="text-center px-2">
      <p className={`font-display text-3xl sm:text-4xl ${tone ? `v-${tone}` : "text-ink"}`}>{value}</p>
      <p className="text-[10px] uppercase tracking-[0.16em] text-inkSoft mt-1 leading-tight">{label}</p>
    </div>
  );
}

/**
 * Report visual: the user's uploaded photo when present, otherwise a curated
 * category photograph. Falls back to the vector art only if the asset fails.
 */
function ReportVisual({ report, photo }) {
  const [assetFailed, setAssetFailed] = useState(false);
  const artKind =
    report.category === "food" ? "chips" : report.category === "skincare" ? "moisturizer" : "serum";
  const categoryPhoto =
    report.category === "food"
      ? PHOTOS.catFood
      : report.category === "skincare"
      ? PHOTOS.catSkincare
      : PHOTOS.bandSkincare;

  if (photo) {
    return (
      <img
        src={photo}
        alt={`Label photograph for ${report.product_name}`}
        className="w-full h-full object-cover"
      />
    );
  }
  if (!assetFailed) {
    return (
      <img
        src={categoryPhoto}
        alt={`${report.category} product photography`}
        className="w-full h-full object-cover"
        onError={() => setAssetFailed(true)}
      />
    );
  }
  return <ProductArt kind={artKind} className="w-full h-full" />;
}

function KeyFinding({ item }) {
  const tone = item.rating === "High concern" ? "stop" : "caution";
  return (
    <article className={`rounded-3xl border border-line tint-${tone} p-5 space-y-3`}>
      <div className="flex items-start justify-between gap-3">
        <h4 className="font-display text-lg text-ink leading-snug">
          {item.matched_name || item.raw_name}
        </h4>
        <span className={`pill border-transparent tint-${tone} v-${tone} font-semibold shrink-0`}>
          {item.rating === "High concern" ? "High concern" : "Moderate concern"}
        </span>
      </div>
      <p className="text-sm text-inkSoft leading-relaxed">{item.concern}</p>
      {(item.profile_triggers || []).length > 0 ? (
        <p className="text-xs text-ink leading-relaxed">
          <span className="font-semibold">For your profile · </span>
          {item.profile_triggers.join(" · ")}
        </p>
      ) : (
        <p className="text-xs text-inkSoft">
          Not specific to your profile — flagged on general ingredient evidence.
        </p>
      )}
      <p className="text-[11px] text-inkSoft border-t border-line pt-2.5">
        Evidence · <span className="text-ink font-medium">{item.evidence_source}</span>
        {item.needs_verification ? " · evidence under review" : ""}
        {item.confidence ? ` · ${item.confidence} confidence` : ""}
      </p>
    </article>
  );
}

export default function VerdictReportView({
  report,
  profile,
  onProfileChange,
  updatingProfile = false,
  imagePreviewUrl = "",
  onScanAnother,
}) {
  const [showFullBreakdown, setShowFullBreakdown] = useState(false);
  const [filterRating, setFilterRating] = useState("All");

  const meta = VERDICT_META[report.overall_rating] || VERDICT_META["Insufficient data"];

  const sortedIngredients = useMemo(
    () =>
      [...(report.ingredients || [])].sort(
        (a, b) => (SEVERITY_ORDER[a.rating] ?? 4) - (SEVERITY_ORDER[b.rating] ?? 4)
      ),
    [report]
  );

  const flaggedItems = sortedIngredients.filter(
    (i) => i.rating === "High concern" || i.rating === "Moderate concern"
  );
  const topFindings = flaggedItems.slice(0, 3);

  const counts = sortedIngredients.reduce((acc, item) => {
    acc[item.rating] = (acc[item.rating] || 0) + 1;
    return acc;
  }, {});

  const total = Math.max(sortedIngredients.length, 1);
  const pct = {
    "High concern": ((counts["High concern"] || 0) / total) * 100,
    "Moderate concern": ((counts["Moderate concern"] || 0) / total) * 100,
    "Low concern": ((counts["Low concern"] || 0) / total) * 100,
    "Insufficient data": ((counts["Insufficient data"] || 0) / total) * 100,
  };

  const filteredIngredients =
    filterRating === "All"
      ? sortedIngredients
      : filterRating === "Flagged"
      ? flaggedItems
      : sortedIngredients.filter((item) => item.rating === filterRating);

  const filterCount = (opt) =>
    opt === "All"
      ? sortedIngredients.length
      : opt === "Flagged"
      ? flaggedItems.length
      : counts[opt] || 0;

  const photo = imagePreviewUrl || report.thumbnail || "";

  return (
    <div className="space-y-10">
      {/* ── Editorial verdict header ───────────────────────────── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-4 animate-fadeUp">
          <div className="rounded-3xl border border-line bg-raised overflow-hidden shadow-card aspect-[4/5] max-w-xs">
            <ReportVisual report={report} photo={photo} />
          </div>
        </div>

        <div className="lg:col-span-8 space-y-6">
          <div className="space-y-2 animate-fadeUp" style={{ animationDelay: "80ms" }}>
            <div className="flex flex-wrap items-center gap-3">
              <span className="eyebrow">{report.category === "food" ? "Food & drink" : report.category === "skincare" ? "Skincare" : "Uncategorised"}</span>
              <span className="text-line hidden sm:inline" aria-hidden="true">·</span>
              <span className="text-xs text-inkSoft">
                {new Date(report.created_at || Date.now()).toLocaleDateString(undefined, {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl text-ink tracking-tight leading-tight">
              {report.product_name}
            </h1>
          </div>

          <div className={`animate-reveal rounded-3xl border border-line tint-${meta.tone} px-6 py-7 space-y-3`}>
            <p className="eyebrow">Your verdict</p>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className={`font-display text-3xl sm:text-[42px] leading-tight v-${meta.tone}`}>
                {meta.headline}
              </h2>
              <RatingBadge rating={report.overall_rating} size="lg" />
            </div>
            <p className="text-sm text-inkSoft leading-relaxed max-w-xl">{meta.subline}</p>
          </div>

          <div className="grid grid-cols-4 gap-2 rounded-3xl border border-line bg-surface shadow-card py-6 animate-fadeUp" style={{ animationDelay: "160ms" }}>
            <StatBlock value={sortedIngredients.length} label="Analysed" />
            <StatBlock value={counts["High concern"] || 0} label="High concern" tone="stop" />
            <StatBlock value={counts["Moderate concern"] || 0} label="Moderate" tone="caution" />
            <StatBlock value={counts["Low concern"] || 0} label="No concern" tone="pass" />
          </div>

          <div className="space-y-2 animate-fadeUp" style={{ animationDelay: "220ms" }}>
            <div className="flex items-center justify-between text-[11px] text-inkSoft">
              <span className="uppercase tracking-[0.16em]">Ingredient mix</span>
              <span>
                {(counts["Insufficient data"] || 0) > 0
                  ? `${counts["Insufficient data"]} without verified evidence`
                  : "All ingredients matched evidence"}
              </span>
            </div>
            <div className="flex h-2 rounded-full overflow-hidden bg-raised">
              {pct["High concern"] > 0 && <div className="dot-stop" style={{ width: `${pct["High concern"]}%` }} />}
              {pct["Moderate concern"] > 0 && <div className="dot-caution" style={{ width: `${pct["Moderate concern"]}%` }} />}
              {pct["Low concern"] > 0 && <div className="dot-pass" style={{ width: `${pct["Low concern"]}%` }} />}
              {pct["Insufficient data"] > 0 && <div className="dot-unknown" style={{ width: `${pct["Insufficient data"]}%` }} />}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 animate-fadeUp" style={{ animationDelay: "280ms" }}>
            {onScanAnother ? (
              <button type="button" onClick={onScanAnother} className="btn-forest">
                <Camera className="w-4 h-4" />
                Scan another product
              </button>
            ) : (
              <Link to="/scan" className="btn-forest">
                <Camera className="w-4 h-4" />
                Scan another product
              </Link>
            )}
            <Link to="/compare" state={{ reportA: report }} className="btn-quiet">
              <GitCompare className="w-4 h-4" />
              Compare this product
            </Link>
          </div>
        </div>
      </section>

      {/* ── What you should know ────────────────────────────────── */}
      <section className="space-y-6 animate-fadeUp" style={{ animationDelay: "120ms" }}>
        <div className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
          <h2 className="font-display text-2xl sm:text-3xl text-ink">What you should know</h2>
          <span className="eyebrow hidden sm:block">The three findings that matter most</span>
        </div>

        {topFindings.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {topFindings.map((item, idx) => (
              <KeyFinding key={`${item.raw_name}-${idx}`} item={item} />
            ))}
          </div>
        ) : (
          <p className="text-sm sm:text-base text-inkSoft leading-relaxed max-w-3xl">
            {report.plain_language_explanation}
          </p>
        )}

        {topFindings.length > 0 && (
          <p className="text-sm text-inkSoft leading-relaxed max-w-3xl">
            {report.plain_language_explanation}
          </p>
        )}

        {(report.allergen_warnings || []).length > 0 && (
          <div className="rounded-3xl border border-line tint-caution px-5 py-4">
            <p className="eyebrow mb-2">Label warnings</p>
            <p className="text-sm v-caution leading-relaxed">
              {report.allergen_warnings.join(" · ")}
            </p>
          </div>
        )}

        {(report.nutrition_highlights?.flags || []).length > 0 && (
          <div className="flex flex-wrap gap-2">
            {report.nutrition_highlights.flags.map((flag, i) => (
              <span key={i} className="pill tint-caution v-caution border-transparent">
                {flag}
              </span>
            ))}
          </div>
        )}

        {(report.precautions || []).length > 0 && (
          <div className="rounded-3xl border border-line bg-surface shadow-card px-5 py-4 flex items-start gap-3">
            <Info className="w-4 h-4 text-terracotta shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm text-inkSoft leading-relaxed">
              <span className="font-semibold text-ink">Practical tip · </span>
              {report.precautions[0]}
            </p>
          </div>
        )}
      </section>

      {/* ── Live personalization ────────────────────────────────── */}
      <QuickProfileBar
        profile={profile}
        onChange={onProfileChange}
        loading={updatingProfile}
        title="Change your preferences — the verdict updates instantly"
      />

      {/* ── Detailed panels ─────────────────────────────────────── */}
      {(report.nutrition_highlights || report.skin_concerns) && (
        <section className="panel p-6 sm:p-8 space-y-10 animate-fadeUp" style={{ animationDelay: "160ms" }}>
          {report.nutrition_highlights && <NutritionHighlightsPanel nutrition={report.nutrition_highlights} />}
          {report.skin_concerns && <SkinConcernsPanel skinConcerns={report.skin_concerns} />}
        </section>
      )}

      {/* ── Full ingredient breakdown ───────────────────────────── */}
      <section className="panel overflow-hidden">
        <button
          type="button"
          onClick={() => setShowFullBreakdown((prev) => !prev)}
          aria-expanded={showFullBreakdown}
          className="w-full flex items-center justify-between gap-4 px-6 sm:px-8 py-6 text-left hover:bg-raised transition-colors"
        >
          <div>
            <h2 className="font-display text-xl sm:text-2xl text-ink">
              Full ingredient breakdown
            </h2>
            <p className="text-xs text-inkSoft mt-1">
              Every ingredient, its concern level, and the evidence behind it — including items we
              could not verify.
            </p>
          </div>
          <ChevronDown
            className={`w-5 h-5 text-inkSoft shrink-0 transition-transform duration-300 ${
              showFullBreakdown ? "rotate-180" : ""
            }`}
          />
        </button>

        {showFullBreakdown && (
          <div className="px-6 sm:px-8 pb-8 space-y-6 animate-fadeUp">
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setFilterRating(opt.key)}
                  aria-pressed={filterRating === opt.key}
                  className={`pill ${
                    filterRating === opt.key
                      ? "border-forest bg-forest text-ivory font-semibold"
                      : "border-line bg-chip text-inkSoft hover:border-forest hover:text-ink"
                  }`}
                >
                  {opt.label} ({filterCount(opt.key)})
                </button>
              ))}
            </div>

            <div className="divide-y divide-line">
              {filteredIngredients.map((item, idx) => (
                <IngredientCard key={`${item.raw_name}-${idx}`} item={item} />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ── Trust footer ────────────────────────────────────────── */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[11px] text-inkSoft leading-relaxed border-t border-line pt-6">
        <p>{report.disclaimer}</p>
        <p className="sm:text-right">{report.risk_basis_note}</p>
      </section>
    </div>
  );
}
