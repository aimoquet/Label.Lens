export function NutritionHighlightsPanel({ nutrition }) {
  if (!nutrition) return null;

  const metrics = [
    { label: "Sugar", value: nutrition.sugar_g != null ? `${nutrition.sugar_g} g` : "—" },
    { label: "Added sugar", value: nutrition.added_sugar_g != null ? `${nutrition.added_sugar_g} g` : "—" },
    { label: "Sodium", value: nutrition.sodium_mg != null ? `${nutrition.sodium_mg} mg` : "—" },
    { label: "Sat. fat", value: nutrition.saturated_fat_g != null ? `${nutrition.saturated_fat_g} g` : "—" },
    { label: "Trans fat", value: nutrition.trans_fat != null ? `${nutrition.trans_fat_g} g` : "—" },
    { label: "Calories", value: nutrition.calories_kcal != null ? `${nutrition.calories_kcal} kcal` : "—" },
  ];

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-xl text-ink">Nutrition highlights</h3>
        {nutrition.serving_size && (
          <span className="text-xs text-inkSoft">Per serving · {nutrition.serving_size}</span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-line rounded-2xl overflow-hidden border border-line">
        {metrics.map((m) => (
          <div key={m.label} className="bg-surface px-3 py-4 text-center">
            <p className="text-[10px] uppercase tracking-[0.14em] text-inkSoft">{m.label}</p>
            <p className="font-display text-lg text-ink mt-1">{m.value}</p>
          </div>
        ))}
      </div>

      {nutrition.flags && nutrition.flags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {nutrition.flags.map((flag, idx) => (
            <span key={idx} className="pill tint-caution v-caution border-transparent">
              {flag}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}

const SKIN_GROUPS = [
  { label: "Potential irritants", items: "irritants" },
  { label: "Fragrance allergens", items: "fragrance_allergens" },
  { label: "Comedogenic triggers", items: "comedogenic_triggers" },
  { label: "Drying agents", items: "drying_agents" },
  { label: "Strong actives — use caution", items: "active_cautions" },
];

export function SkinConcernsPanel({ skinConcerns }) {
  if (!skinConcerns) return null;

  const hasAny = SKIN_GROUPS.some((g) => (skinConcerns[g.items] || []).length > 0);

  return (
    <section className="space-y-4">
      <h3 className="font-display text-xl text-ink">Skincare concerns</h3>

      {!hasAny ? (
        <p className="text-sm text-inkSoft leading-relaxed border border-line rounded-2xl bg-surface px-4 py-3.5">
          No common irritants, fragrance allergens, or pore-clogging triggers were flagged among the
          matched ingredients.
        </p>
      ) : (
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-4">
          {SKIN_GROUPS.map((g) => {
            const items = skinConcerns[g.items] || [];
            return (
              <div key={g.label} className="border-b border-line pb-3">
                <dt className="text-[11px] uppercase tracking-[0.14em] text-inkSoft">{g.label}</dt>
                <dd className="mt-1.5 text-sm text-ink">
                  {items.length > 0 ? items.join(" · ") : <span className="text-inkSoft">None flagged</span>}
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </section>
  );
}
