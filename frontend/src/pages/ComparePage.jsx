import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import {
  analyzePastedText,
  compareProductsApi,
  getSavedHistory,
  getSavedProfile,
  saveProfile,
} from "../api/client";
import IngredientCard from "../components/IngredientCard";
import QuickProfileBar from "../components/QuickProfileBar";
import RatingBadge, { ratingTone } from "../components/RatingBadge";
import { PHOTOS } from "../data/photos";
import {
  compareReportsOffline,
  DEMO_CHIPS_REPORT,
  DEMO_COMPARE_A_REPORT,
  DEMO_COMPARE_B_REPORT,
  DEMO_MOISTURIZER_REPORT,
} from "../data/demoData";

const DEMO_POOL = [
  DEMO_COMPARE_A_REPORT,
  DEMO_COMPARE_B_REPORT,
  DEMO_MOISTURIZER_REPORT,
  DEMO_CHIPS_REPORT,
];

function ProductSelector({
  label,
  options,
  selectedId,
  onSelectId,
  customMode,
  onToggleCustom,
  customName,
  onCustomName,
  customText,
  onCustomText,
}) {
  return (
    <div className="panel p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl text-ink">{label}</h2>
        <button
          type="button"
          onClick={onToggleCustom}
          className="text-[11px] font-semibold text-inkSoft hover:text-terracotta underline underline-offset-4 transition-colors"
        >
          {customMode ? "Choose from my scans" : "Paste ingredients instead"}
        </button>
      </div>

      {customMode ? (
        <div className="space-y-3">
          <input
            type="text"
            value={customName}
            onChange={(e) => onCustomName(e.target.value)}
            placeholder="Product name"
            aria-label={`${label} name`}
            className="field"
          />
          <textarea
            rows={4}
            value={customText}
            onChange={(e) => onCustomText(e.target.value)}
            placeholder="Paste the ingredient list…"
            aria-label={`${label} ingredients`}
            className="field"
          />
        </div>
      ) : (
        <select
          value={selectedId}
          onChange={(e) => onSelectId(e.target.value)}
          aria-label={`${label} selection`}
          className="field"
        >
          {options.map((opt) => (
            <option key={opt.report_id} value={opt.report_id}>
              {opt.product_name} — {opt.category}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

function ConcernList({ title, items }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="space-y-1.5">
      <p className="text-[11px] uppercase tracking-[0.14em] text-inkSoft">{title}</p>
      <div className="flex flex-wrap gap-1.5">
        {items.slice(0, 6).map((name, i) => (
          <span key={`${name}-${i}`} className="pill tint-caution v-caution border-transparent">
            {name}
          </span>
        ))}
        {items.length > 6 && (
          <span className="pill border-line bg-chip text-inkSoft">+{items.length - 6} more</span>
        )}
      </div>
    </div>
  );
}

function ProductColumn({ tag, rep, breakdown, winner, photo, photoAlt }) {
  const [openLedger, setOpenLedger] = useState(false);
  const tone = ratingTone(rep.overall_rating);

  return (
    <section
      className={`rounded-3xl border bg-surface p-6 sm:p-7 space-y-6 transition-colors duration-300 ${
        winner ? "border-terracotta shadow-lift" : "border-line shadow-card"
      }`}
    >
      <div className="h-36 sm:h-44 overflow-hidden rounded-2xl bg-raised">
        <img
          src={photo}
          alt={photoAlt || `${rep.product_name} product photo`}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover"
        />
      </div>

      <header className="space-y-3 border-b border-line pb-4">
        <div className="flex items-center justify-between gap-3">
          <span className="eyebrow">{tag}</span>
          {winner && (
            <span className="pill bg-terracotta text-ivory border-transparent font-semibold">
              Better match for you
            </span>
          )}
        </div>
        <h3 className="font-display text-xl sm:text-2xl text-ink leading-snug">{rep.product_name}</h3>
        <div className="flex items-center justify-between gap-3">
          <span className={`text-xs font-medium v-${tone} capitalize`}>{rep.category}</span>
          <RatingBadge rating={rep.overall_rating} subtle />
        </div>
      </header>

      <div className="grid grid-cols-4 gap-2 rounded-2xl bg-raised py-4">
        {[
          { label: "Analysed", value: rep.ingredients?.length || 0 },
          { label: "High", value: breakdown["High concern"] || 0 },
          { label: "Moderate", value: breakdown["Moderate concern"] || 0 },
          { label: "Clear", value: breakdown["Low concern"] || 0 },
        ].map((s) => (
          <div key={s.label} className="text-center">
            <p className="font-display text-2xl text-ink">{s.value}</p>
            <p className="text-[9px] uppercase tracking-[0.14em] text-inkSoft">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <ConcernList title="Potential irritants" items={rep.skin_concerns?.irritants} />
        <ConcernList title="Fragrance allergens" items={rep.skin_concerns?.fragrance_allergens} />
        <ConcernList title="Label allergen warnings" items={rep.allergen_warnings} />
        <ConcernList title="Nutrition flags" items={rep.nutrition_highlights?.flags} />
      </div>

      <div className="border-t border-line pt-4">
        <button
          type="button"
          onClick={() => setOpenLedger((prev) => !prev)}
          aria-expanded={openLedger}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-inkSoft hover:text-terracotta transition-colors"
        >
          {openLedger ? "Hide ingredient ledger" : "Show ingredient ledger"}
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-200 ${openLedger ? "rotate-180" : ""}`}
          />
        </button>
        {openLedger && (
          <div className="mt-4 divide-y divide-line animate-fadeUp">
            {(rep.ingredients || []).map((item, i) => (
              <IngredientCard key={`${tag}-${i}`} item={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default function ComparePage() {
  const location = useLocation();
  const [historyItems] = useState(() => getSavedHistory());

  const mergedOptions = [
    ...historyItems,
    ...DEMO_POOL.filter((d) => !historyItems.some((h) => h.report_id === d.report_id)),
  ];

  const [selectedA, setSelectedA] = useState(
    () => location.state?.reportA?.report_id || DEMO_COMPARE_A_REPORT.report_id
  );
  const [selectedB, setSelectedB] = useState(
    () => location.state?.reportB?.report_id || DEMO_COMPARE_B_REPORT.report_id
  );

  const [customA, setCustomA] = useState(false);
  const [customB, setCustomB] = useState(false);
  const [customNameA, setCustomNameA] = useState("Product A");
  const [customTextA, setCustomTextA] = useState("");
  const [customNameB, setCustomNameB] = useState("Product B");
  const [customTextB, setCustomTextB] = useState("");

  const [profile, setProfile] = useState(() => getSavedProfile());
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const resolveProductReport = async (
    isCustom,
    selectedId,
    cName,
    cText,
    stateOverride
  ) => {
    if (isCustom) {
      if (cText.trim().length < 3) {
        throw new Error(`Please paste ingredients for ${cName || "the product"}.`);
      }
      return analyzePastedText({
        productName: cName || "Custom Product",
        categoryHint: "auto",
        rawText: cText,
        profile,
      });
    }
    if (stateOverride && stateOverride.report_id === selectedId) {
      return stateOverride;
    }
    return mergedOptions.find((item) => item.report_id === selectedId) || DEMO_COMPARE_A_REPORT;
  };

  const runComparison = async (activeProfile = profile) => {
    setError("");
    setLoading(true);
    saveProfile(activeProfile);

    try {
      const reportA = await resolveProductReport(
        customA,
        selectedA,
        customNameA,
        customTextA,
        location.state?.reportA
      );
      const reportB = await resolveProductReport(
        customB,
        selectedB,
        customNameB,
        customTextB,
        location.state?.reportB
      );

      try {
        const result = await compareProductsApi({
          report_a: reportA,
          report_b: reportB,
          profile: activeProfile,
        });
        setComparison(result);
      } catch {
        // Offline demo fallback if the backend is not running.
        setComparison(compareReportsOffline(reportA, reportB, activeProfile));
      }
    } catch (err) {
      setError(err.message || "Unable to run comparison.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runComparison(profile);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const winnerName =
    comparison?.recommended_for_profile === "product_a"
      ? comparison.product_a.product_name
      : comparison?.recommended_for_profile === "product_b"
      ? comparison.product_b.product_name
      : null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <header className="space-y-3 animate-fadeUp">
        <p className="eyebrow">Compare products</p>
        <h1 className="font-display text-3xl sm:text-5xl text-ink tracking-tight leading-tight">
          Which one suits you better?
        </h1>
        <p className="text-sm text-inkSoft max-w-xl leading-relaxed">
          Put two products side by side — ingredient concerns, personal suitability, allergens, and
          irritants — and see which is the better match for your profile.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <ProductSelector
          label="Product A"
          options={mergedOptions}
          selectedId={selectedA}
          onSelectId={setSelectedA}
          customMode={customA}
          onToggleCustom={() => setCustomA((p) => !p)}
          customName={customNameA}
          onCustomName={setCustomNameA}
          customText={customTextA}
          onCustomText={setCustomTextA}
        />
        <ProductSelector
          label="Product B"
          options={mergedOptions}
          selectedId={selectedB}
          onSelectId={setSelectedB}
          customMode={customB}
          onToggleCustom={() => setCustomB((p) => !p)}
          customName={customNameB}
          onCustomName={setCustomNameB}
          customText={customTextB}
          onCustomText={setCustomTextB}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => runComparison(profile)} disabled={loading} className="btn-forest">
          {loading ? "Comparing…" : "Compare these products"}
        </button>
        {loading && <span className="text-xs text-inkSoft animate-pulse">Re-evaluating for your profile…</span>}
      </div>

      <QuickProfileBar
        profile={profile}
        onChange={(next) => {
          setProfile(next);
          runComparison(next);
        }}
        loading={loading}
        title="Change your profile — the comparison updates instantly"
      />

      {error && (
        <div className="rounded-3xl border border-line tint-stop px-5 py-4 text-sm v-stop" role="alert">
          {error}
        </div>
      )}

      {loading && !comparison && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="skeleton h-64 rounded-3xl" />
          <div className="skeleton h-64 rounded-3xl" />
        </div>
      )}

      {comparison && (
        <div className="space-y-10 animate-fadeUp">
          <section className="rounded-3xl border border-line bg-forest text-ivory p-7 sm:p-9 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.22em] text-sage/90">The verdict</p>
            <h2 className="font-display text-2xl sm:text-4xl leading-tight">
              {winnerName ? `${winnerName} is the better match for you.` : "Both products suit you about equally."}
            </h2>
            <p className="text-sm text-sage/90 leading-relaxed max-w-2xl">
              {comparison.recommendation_reason}
            </p>
            <p className="text-[11px] text-sage/70 border-t border-sage/20 pt-4">
              {comparison.disclaimer}
            </p>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ProductColumn
              tag="Product A"
              rep={comparison.product_a}
              breakdown={comparison.rating_breakdown_a}
              winner={comparison.recommended_for_profile === "product_a"}
              photo={
                comparison.product_a.category === "food"
                  ? PHOTOS.catFood
                  : comparison.product_a.category === "skincare"
                  ? PHOTOS.catSkincare
                  : PHOTOS.bandSkincare
              }
              photoAlt="Product A label photography"
            />
            <ProductColumn
              tag="Product B"
              rep={comparison.product_b}
              breakdown={comparison.rating_breakdown_b}
              winner={comparison.recommended_for_profile === "product_b"}
              photo={
                comparison.product_b.category === "food"
                  ? PHOTOS.sampleCereal
                  : comparison.product_b.category === "skincare"
                  ? PHOTOS.sampleSerum
                  : PHOTOS.sampleSunscreen
              }
              photoAlt="Product B label photography"
            />
          </div>

          <section className="panel p-7 sm:p-9 space-y-6">
            <h3 className="font-display text-xl sm:text-2xl text-ink">Ingredient overlap</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  title: `Shared (${comparison.shared_ingredients.length})`,
                  body: comparison.shared_ingredients.join(", ") || "None",
                },
                {
                  title: `Only in ${comparison.product_a.product_name} (${comparison.unique_to_a.length})`,
                  body: comparison.unique_to_a.join(", ") || "None",
                },
                {
                  title: `Only in ${comparison.product_b.product_name} (${comparison.unique_to_b.length})`,
                  body: comparison.unique_to_b.join(", ") || "None",
                },
              ].map((block) => (
                <div key={block.title} className="space-y-2 border-t border-line pt-4">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-inkSoft">{block.title}</p>
                  <p className="text-sm text-ink leading-relaxed">{block.body}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
