import { useState } from "react";
import { Plus, X } from "lucide-react";

const SKIN_TYPES = [
  { value: "normal", label: "Normal" },
  { value: "oily", label: "Oily / Acne-prone" },
  { value: "dry", label: "Dry" },
  { value: "combination", label: "Combination" },
  { value: "sensitive", label: "Sensitive" },
];

const FREQUENCIES = [
  { value: "rarely", label: "Rarely" },
  { value: "weekly", label: "Weekly" },
  { value: "daily", label: "Daily" },
  { value: "multiple_daily", label: "Multiple times daily" },
];

const QUANTITIES = [
  { value: "small", label: "Small" },
  { value: "moderate", label: "Moderate" },
  { value: "large", label: "Large" },
];

const QUICK_ALLERGENS = ["fragrance", "milk", "peanuts", "soy", "parabens", "gluten", "salicylic"];

export default function ProfileForm({
  profile,
  onChange,
  onApply,
  applyLabel = "Re-evaluate with profile",
  loading = false,
}) {
  const [allergyInput, setAllergyInput] = useState("");

  const addAllergy = (term) => {
    const clean = term.trim().toLowerCase();
    if (!clean) return;
    if ((profile.allergies || []).some((a) => a.toLowerCase() === clean)) {
      setAllergyInput("");
      return;
    }
    onChange({ ...profile, allergies: [...(profile.allergies || []), clean] });
    setAllergyInput("");
  };

  const removeAllergy = (term) => {
    onChange({
      ...profile,
      allergies: (profile.allergies || []).filter((a) => a !== term),
    });
  };

  return (
    <section className="panel p-6 space-y-5" aria-label="Personalization profile">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-lg text-ink">Personalization profile</h3>
        <span className="text-[11px] text-inkSoft">
          Tailors rule-engine ratings to your skin, allergies, and exposure
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: "Skin type",
            key: "skin_type",
            options: SKIN_TYPES,
          },
          {
            label: "Usage / intake frequency",
            key: "frequency",
            options: FREQUENCIES,
          },
          {
            label: "Portion / application amount",
            key: "quantity",
            options: QUANTITIES,
          },
        ].map((field) => (
          <label key={field.key} className="block space-y-1.5">
            <span className="text-xs font-semibold text-ink">{field.label}</span>
            <select
              value={profile[field.key]}
              onChange={(e) => onChange({ ...profile, [field.key]: e.target.value })}
              className="field"
            >
              {field.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>

      <div className="space-y-2.5">
        <label className="block text-xs font-semibold text-ink">
          Allergies or ingredients to avoid
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={allergyInput}
            onChange={(e) => setAllergyInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addAllergy(allergyInput);
              }
            }}
            placeholder="Type an allergen (e.g., fragrance, milk, nuts)"
            className="field flex-1"
          />
          <button type="button" onClick={() => addAllergy(allergyInput)} className="btn-quiet shrink-0">
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] text-inkSoft mr-1">Quick add:</span>
          {QUICK_ALLERGENS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => addAllergy(item)}
              className="pill border-line bg-chip text-inkSoft hover:border-terracotta hover:text-terracotta"
            >
              + {item}
            </button>
          ))}
        </div>

        {(profile.allergies || []).length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {profile.allergies.map((allergy) => (
              <span key={allergy} className="pill tint-stop v-stop border-transparent font-medium">
                <span>{allergy}</span>
                <button
                  type="button"
                  onClick={() => removeAllergy(allergy)}
                  aria-label={`Remove ${allergy}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {onApply && (
        <div className="flex justify-end">
          <button type="button" disabled={loading} onClick={() => onApply(profile)} className="btn-forest">
            {loading ? "Updating…" : applyLabel}
          </button>
        </div>
      )}
    </section>
  );
}
