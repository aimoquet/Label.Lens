import { useState } from "react";
import { Plus, X } from "lucide-react";

const SKIN_TYPES = [
  { value: "normal", label: "Normal" },
  { value: "oily", label: "Oily" },
  { value: "dry", label: "Dry" },
  { value: "combination", label: "Combination" },
  { value: "sensitive", label: "Sensitive" },
];

const FREQUENCIES = [
  { value: "rarely", label: "Rarely" },
  { value: "weekly", label: "Weekly" },
  { value: "daily", label: "Daily" },
  { value: "multiple_daily", label: "2+ / day" },
];

const QUANTITIES = [
  { value: "small", label: "Small" },
  { value: "moderate", label: "Normal" },
  { value: "large", label: "Heavy" },
];

const QUICK_ALLERGENS = ["fragrance", "milk", "peanuts", "soy", "parabens", "gluten"];

function ChipGroup({ options, value, onSelect, ariaLabel }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={ariaLabel}>
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(opt.value)}
            className={`pill ${
              active
                ? "border-forest bg-forest text-ivory font-semibold shadow-card"
                : "border-line bg-chip text-ink hover:border-forest"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export default function QuickProfileBar({
  profile,
  onChange,
  loading = false,
  title = "Your profile",
}) {
  const [customAllergy, setCustomAllergy] = useState("");
  const [showFoodPrefs, setShowFoodPrefs] = useState(false);

  const toggleAllergy = (term) => {
    const clean = term.trim().toLowerCase();
    if (!clean) return;
    const exists = (profile.allergies || []).some((a) => a.toLowerCase() === clean);
    const nextAllergies = exists
      ? (profile.allergies || []).filter((a) => a.toLowerCase() !== clean)
      : [...(profile.allergies || []), clean];
    onChange({ ...profile, allergies: nextAllergies });
  };

  const handleAddCustom = () => {
    const clean = customAllergy.trim().toLowerCase();
    if (!clean) return;
    if (!(profile.allergies || []).some((a) => a.toLowerCase() === clean)) {
      onChange({ ...profile, allergies: [...(profile.allergies || []), clean] });
    }
    setCustomAllergy("");
  };

  return (
    <section className="panel p-5 sm:p-6 space-y-5" aria-label="Personalization profile">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="eyebrow">{title}</p>
        <div className="flex items-center gap-3">
          {loading && (
            <span className="text-[11px] font-medium text-terracotta animate-pulse">
              Recalculating your verdict…
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowFoodPrefs((p) => !p)}
            className="text-[11px] font-semibold text-inkSoft hover:text-terracotta underline underline-offset-4 decoration-line transition-colors"
          >
            {showFoodPrefs ? "Hide food preferences" : "Food preferences"}
          </button>
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-semibold text-ink">Skincare · skin type</p>
        <ChipGroup
          ariaLabel="Skin type"
          options={SKIN_TYPES}
          value={profile.skin_type}
          onSelect={(v) => onChange({ ...profile, skin_type: v })}
        />
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-semibold text-ink">
          Food &amp; skincare · allergies and ingredients to avoid
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_ALLERGENS.map((item) => {
            const active = (profile.allergies || []).some((a) => a.toLowerCase() === item);
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => toggleAllergy(item)}
                className={`pill ${
                  active
                    ? "tint-stop v-stop border-transparent font-semibold"
                    : "border-line bg-chip text-inkSoft hover:border-terracotta hover:text-terracotta"
                }`}
              >
                {active ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                <span>{item}</span>
              </button>
            );
          })}
          {(profile.allergies || [])
            .filter((a) => !QUICK_ALLERGENS.includes(a.toLowerCase()))
            .map((extra) => (
              <span
                key={extra}
                className="pill tint-stop v-stop border-transparent font-semibold"
              >
                <span>{extra}</span>
                <button
                  type="button"
                  onClick={() => toggleAllergy(extra)}
                  aria-label={`Remove ${extra}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
        </div>
        <div className="flex gap-2 max-w-md">
          <input
            type="text"
            value={customAllergy}
            onChange={(e) => setCustomAllergy(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddCustom();
              }
            }}
            placeholder="Add anything else to avoid — e.g. retinol, nuts"
            aria-label="Add an ingredient to avoid"
            className="field flex-1 min-w-0"
          />
          <button type="button" onClick={handleAddCustom} className="btn-quiet shrink-0 px-4 py-2">
            Add
          </button>
        </div>
      </div>

      {showFoodPrefs && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-5 border-t border-line animate-fadeUp">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-ink">How often you use or eat it</p>
            <ChipGroup
              ariaLabel="Usage frequency"
              options={FREQUENCIES}
              value={profile.frequency}
              onSelect={(v) => onChange({ ...profile, frequency: v })}
            />
          </div>
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-ink">Typical portion or application</p>
            <ChipGroup
              ariaLabel="Usage quantity"
              options={QUANTITIES}
              value={profile.quantity}
              onSelect={(v) => onChange({ ...profile, quantity: v })}
            />
          </div>
        </div>
      )}
    </section>
  );
}
