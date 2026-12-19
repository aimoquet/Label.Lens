const DISCLAIMER =
  "Educational risk assessment, not a medical diagnosis or a measured damage score.";
const RISK_BASIS =
  "Potential risk based on ingredient evidence, quantity and frequency.";

const RATING_DESC = {
  "Low concern": "no significant concern identified under assessed conditions",
  "Moderate concern":
    "possible concern depending on quantity, frequency or individual sensitivity",
  "High concern": "significant documented concern requiring attention",
  "Insufficient data": "not enough information to assess reliably",
};

const RATING_COLOR = {
  "Low concern": "green",
  "Moderate concern": "amber",
  "High concern": "red",
  "Insufficient data": "gray",
};

export const DEMO_CHIPS_REPORT = {
  report_id: "demo_chips_01",
  product_name: "Masala Crunch Potato Chips (Demo)",
  category: "food",
  overall_rating: "High concern",
  overall_rating_description: RATING_DESC["High concern"],
  overall_color: "red",
  disclaimer: DISCLAIMER,
  risk_basis_note: RISK_BASIS,
  ocr_engine_used: "demo_preload",
  explanation_engine_used: "template",
  raw_text:
    "Ingredients: Potatoes, Edible Vegetable Oil (Palm Oil), Salt, Sugar, Spices, Monosodium Glutamate (E621), Tartrazine (E102), Artificial Flavour, Milk Solids.\nNutrition Facts: Serving size 30g, Calories 162 kcal, Total Sugar 2.5 g, Added Sugar 1.5 g, Sodium 440 mg, Saturated Fat 6.0 g, Trans Fat 0.2 g.\nContains: Milk solids. May contain traces of soy and peanuts.",
  extracted_ingredients: [
    "Potatoes",
    "Edible Vegetable Oil (Palm Oil)",
    "Salt",
    "Sugar",
    "Spices",
    "Monosodium Glutamate (E621)",
    "Tartrazine (E102)",
    "Artificial Flavour",
    "Milk Solids",
  ],
  allergen_warnings: [
    "Contains: Milk solids. May contain traces of soy and peanuts.",
  ],
  nutrition_highlights: {
    sugar_g: 2.5,
    added_sugar_g: 1.5,
    sodium_mg: 440,
    saturated_fat_g: 6.0,
    trans_fat_g: 0.2,
    calories_kcal: 162,
    serving_size: "30g",
    flags: [
      "Elevated sodium (440mg)",
      "High saturated fat (6g)",
      "Contains trans fat (0.2g)",
    ],
  },
  skin_concerns: null,
  ingredients: [
    {
      raw_name: "Potatoes",
      matched_name: "Potatoes",
      matched_via: "exact",
      match_score: 1.0,
      category: "food",
      function: "Starchy vegetable base",
      concern:
        "Whole food ingredient with low intrinsic concern; nutritional impact depends on frying oil, salt, and acrylamide formation at high heat.",
      base_rating: "Low concern",
      rating: "Low concern",
      rating_description: RATING_DESC["Low concern"],
      color: "green",
      why_flagged:
        "Rated Low concern based on Open Food Facts: Whole food ingredient with low intrinsic concern.",
      evidence_source: "Open Food Facts",
      confidence: "High",
      needs_verification: true,
      profile_triggers: [],
      skin_concern_tags: [],
      nutrition_tags: [],
    },
    {
      raw_name: "Edible Vegetable Oil (Palm Oil)",
      matched_name: "Palm Oil",
      matched_via: "synonym",
      match_score: 0.98,
      category: "food",
      function: "Cooking and frying fat",
      concern:
        "High in saturated palmitic acid; frequent consumption of fried snacks rich in palm oil can increase saturated fat intake.",
      base_rating: "Moderate concern",
      rating: "Moderate concern",
      rating_description: RATING_DESC["Moderate concern"],
      color: "amber",
      why_flagged:
        "High in saturated palmitic acid; frequent consumption of fried snacks rich in palm oil can increase saturated fat intake.",
      evidence_source: "Open Food Facts / FSSAI",
      confidence: "Moderate",
      needs_verification: true,
      profile_triggers: [],
      skin_concern_tags: [],
      nutrition_tags: ["saturated_fat"],
    },
    {
      raw_name: "Salt",
      matched_name: "Sodium",
      matched_via: "synonym",
      match_score: 0.98,
      category: "food",
      function: "Flavor enhancer and preservative",
      concern:
        "Excess dietary sodium contributes to elevated blood pressure and cardiovascular strain over time.",
      base_rating: "Moderate concern",
      rating: "Moderate concern",
      rating_description: RATING_DESC["Moderate concern"],
      color: "amber",
      why_flagged:
        "Excess dietary sodium contributes to elevated blood pressure and cardiovascular strain over time.",
      evidence_source: "WHO / FSSAI",
      confidence: "High",
      needs_verification: true,
      profile_triggers: [],
      skin_concern_tags: [],
      nutrition_tags: ["high_sodium"],
    },
    {
      raw_name: "Sugar",
      matched_name: "Sugar",
      matched_via: "exact",
      match_score: 1.0,
      category: "food",
      function: "Sweetener and texture agent",
      concern:
        "Frequent high intake of free and added sugars is associated with weight gain, dental caries, and elevated cardiometabolic risk.",
      base_rating: "Moderate concern",
      rating: "Moderate concern",
      rating_description: RATING_DESC["Moderate concern"],
      color: "amber",
      why_flagged:
        "Frequent high intake of free and added sugars is associated with weight gain, dental caries, and elevated cardiometabolic risk.",
      evidence_source: "WHO / FSSAI",
      confidence: "High",
      needs_verification: true,
      profile_triggers: [],
      skin_concern_tags: [],
      nutrition_tags: ["added_sugar"],
    },
    {
      raw_name: "Monosodium Glutamate (E621)",
      matched_name: "Monosodium Glutamate",
      matched_via: "exact",
      match_score: 1.0,
      category: "food",
      function: "Umami flavor enhancer",
      concern:
        "Generally permitted within regulatory limits, though sensitive individuals occasionally report transient headache or flushing at high doses.",
      base_rating: "Moderate concern",
      rating: "Moderate concern",
      rating_description: RATING_DESC["Moderate concern"],
      color: "amber",
      why_flagged:
        "Generally permitted within regulatory limits, though sensitive individuals occasionally report transient headache or flushing at high doses.",
      evidence_source: "FSSAI / PubChem",
      confidence: "Moderate",
      needs_verification: true,
      profile_triggers: [],
      skin_concern_tags: [],
      nutrition_tags: ["high_sodium", "additive"],
    },
    {
      raw_name: "Tartrazine (E102)",
      matched_name: "Tartrazine",
      matched_via: "exact",
      match_score: 1.0,
      category: "food",
      function: "Synthetic yellow food dye",
      concern:
        "Synthetic azo dye associated with hypersensitivity reactions in aspirin-sensitive individuals and attention/activity concerns in some children.",
      base_rating: "High concern",
      rating: "High concern",
      rating_description: RATING_DESC["High concern"],
      color: "red",
      why_flagged:
        "Synthetic azo dye associated with hypersensitivity reactions in aspirin-sensitive individuals and attention/activity concerns in some children.",
      evidence_source: "FSSAI / EFSA",
      confidence: "High",
      needs_verification: true,
      profile_triggers: [],
      skin_concern_tags: ["irritant"],
      nutrition_tags: ["artificial_colour"],
    },
    {
      raw_name: "Artificial Flavour",
      matched_name: "Artificial Flavour",
      matched_via: "exact",
      match_score: 1.0,
      category: "food",
      function: "Synthetic aroma and taste blend",
      concern:
        "Proprietary blend of synthetic flavor chemicals; exact chemical makeup is not disclosed on labels, limiting full transparency.",
      base_rating: "Moderate concern",
      rating: "Moderate concern",
      rating_description: RATING_DESC["Moderate concern"],
      color: "amber",
      why_flagged:
        "Proprietary blend of synthetic flavor chemicals; exact chemical makeup is not disclosed on labels, limiting full transparency.",
      evidence_source: "Open Food Facts / FSSAI",
      confidence: "Low",
      needs_verification: true,
      profile_triggers: [],
      skin_concern_tags: [],
      nutrition_tags: ["additive"],
    },
    {
      raw_name: "Milk Solids",
      matched_name: "Milk Solids",
      matched_via: "exact",
      match_score: 1.0,
      category: "food",
      function: "Dairy flavoring and protein source",
      concern:
        "Major food allergen (milk proteins) and source of lactose for lactose-intolerant consumers.",
      base_rating: "Low concern",
      rating: "Low concern",
      rating_description: RATING_DESC["Low concern"],
      color: "green",
      why_flagged:
        "Rated Low concern based on FSSAI / Open Food Facts: Major food allergen (milk proteins) and source of lactose for lactose-intolerant consumers.",
      evidence_source: "FSSAI / Open Food Facts",
      confidence: "High",
      needs_verification: true,
      profile_triggers: [],
      skin_concern_tags: [],
      nutrition_tags: ["allergen_milk"],
    },
  ],
  plain_language_explanation:
    "Masala Crunch Potato Chips is rated High concern because it contains synthetic colorant Tartrazine (E102) and trace trans fat (0.2 g), alongside elevated sodium (440 mg per 30 g) and saturated fat (6 g). Occasional small servings carry lower cumulative risk than daily large portions.",
  precautions: [
    "Keep portions small and avoid frequent daily snacking due to sodium, saturated fat, and trace trans fat.",
    "Avoid if sensitive to azo food dyes (Tartrazine/E102) or dairy/milk allergens.",
  ],
  profile_applied: {
    skin_type: "normal",
    allergies: [],
    frequency: "daily",
    quantity: "moderate",
  },
  pipeline_steps: [],
  created_at: new Date().toISOString(),
};

export const DEMO_MOISTURIZER_REPORT = {
  report_id: "demo_moisturizer_01",
  product_name: "HydraGlow Daily Moisturizer (Demo)",
  category: "skincare",
  overall_rating: "High concern",
  overall_rating_description: RATING_DESC["High concern"],
  overall_color: "red",
  disclaimer: DISCLAIMER,
  risk_basis_note: RISK_BASIS,
  ocr_engine_used: "demo_preload",
  explanation_engine_used: "template",
  raw_text:
    "Ingredients: Aqua, Glycerin, Niacinamide, Cetearyl Alcohol, Isopropyl Myristate, Fragrance (Parfum), Retinol, Methylparaben, Tocopherol, Phenoxyethanol.\nDirections: Apply to clean face daily. Patch test recommended before first use. For external use only.",
  extracted_ingredients: [
    "Aqua",
    "Glycerin",
    "Niacinamide",
    "Cetearyl Alcohol",
    "Isopropyl Myristate",
    "Fragrance (Parfum)",
    "Retinol",
    "Methylparaben",
    "Tocopherol",
    "Phenoxyethanol",
  ],
  allergen_warnings: [
    "Directions: Apply to clean face daily. Patch test recommended before first use. For external use only.",
  ],
  nutrition_highlights: null,
  skin_concerns: {
    irritants: ["Fragrance", "Retinol"],
    fragrance_allergens: ["Fragrance"],
    comedogenic_triggers: ["Isopropyl Myristate"],
    drying_agents: [],
    active_cautions: ["Retinol"],
  },
  ingredients: [
    {
      raw_name: "Aqua",
      matched_name: "Aqua",
      matched_via: "exact",
      match_score: 1.0,
      category: "skincare",
      function: "Primary solvent and hydration base",
      concern: "Inert carrier solvent with no significant toxicity concern.",
      base_rating: "Low concern",
      rating: "Low concern",
      rating_description: RATING_DESC["Low concern"],
      color: "green",
      why_flagged: "Rated Low concern based on CosIng / PubChem.",
      evidence_source: "CosIng / PubChem",
      confidence: "High",
      needs_verification: true,
      profile_triggers: [],
      skin_concern_tags: [],
      nutrition_tags: [],
    },
    {
      raw_name: "Glycerin",
      matched_name: "Glycerin",
      matched_via: "exact",
      match_score: 1.0,
      category: "both",
      function: "Humectant moisturizer",
      concern:
        "Well-tolerated humectant that draws moisture into the skin barrier; non-comedogenic for most skin types.",
      base_rating: "Low concern",
      rating: "Low concern",
      rating_description: RATING_DESC["Low concern"],
      color: "green",
      why_flagged: "Rated Low concern based on CosIng / PubChem.",
      evidence_source: "CosIng / PubChem",
      confidence: "High",
      needs_verification: true,
      profile_triggers: [],
      skin_concern_tags: [],
      nutrition_tags: [],
    },
    {
      raw_name: "Niacinamide",
      matched_name: "Niacinamide",
      matched_via: "exact",
      match_score: 1.0,
      category: "skincare",
      function: "Barrier-supporting and oil-balancing active",
      concern:
        "Well-tolerated by most skin types at 2-5%; high concentrations (>10%) may occasionally cause flushing or irritation in sensitive skin.",
      base_rating: "Low concern",
      rating: "Low concern",
      rating_description: RATING_DESC["Low concern"],
      color: "green",
      why_flagged: "Rated Low concern based on CosIng / PubChem.",
      evidence_source: "CosIng / PubChem",
      confidence: "High",
      needs_verification: true,
      profile_triggers: [],
      skin_concern_tags: [],
      nutrition_tags: [],
    },
    {
      raw_name: "Isopropyl Myristate",
      matched_name: "Isopropyl Myristate",
      matched_via: "exact",
      match_score: 1.0,
      category: "skincare",
      function: "Fast-spreading emollient ester",
      concern:
        "Classic comedogenic ester well known to clog pores and trigger breakouts in oily or acne-prone skin.",
      base_rating: "Moderate concern",
      rating: "Moderate concern",
      rating_description: RATING_DESC["Moderate concern"],
      color: "amber",
      why_flagged:
        "Classic comedogenic ester well known to clog pores and trigger breakouts in oily or acne-prone skin.",
      evidence_source: "CosIng / PubChem",
      confidence: "High",
      needs_verification: true,
      profile_triggers: [],
      skin_concern_tags: ["comedogenic"],
      nutrition_tags: [],
    },
    {
      raw_name: "Fragrance (Parfum)",
      matched_name: "Fragrance",
      matched_via: "exact",
      match_score: 1.0,
      category: "skincare",
      function: "Scenting blend",
      concern:
        "Undisclosed mixture of aromatic chemicals; common cause of allergic contact dermatitis and stinging on sensitive skin.",
      base_rating: "Moderate concern",
      rating: "High concern",
      rating_description: RATING_DESC["High concern"],
      color: "red",
      why_flagged:
        "Undisclosed mixture of aromatic chemicals; common cause of allergic contact dermatitis and stinging on sensitive skin. Personalization factors: Sensitive skin profile: elevated risk of stinging, redness, or barrier irritation.",
      evidence_source: "CosIng / EU SCCS",
      confidence: "High",
      needs_verification: true,
      profile_triggers: [
        "Sensitive skin profile: elevated risk of stinging, redness, or barrier irritation",
      ],
      skin_concern_tags: ["fragrance_allergen", "irritant"],
      nutrition_tags: [],
    },
    {
      raw_name: "Retinol",
      matched_name: "Retinol",
      matched_via: "exact",
      match_score: 1.0,
      category: "skincare",
      function: "Cell-turnover and anti-aging active",
      concern:
        "Effective vitamin A derivative that commonly causes dryness, peeling, redness, and photosensitivity—especially with frequent use or sensitive skin; avoid during pregnancy.",
      base_rating: "Moderate concern",
      rating: "High concern",
      rating_description: RATING_DESC["High concern"],
      color: "red",
      why_flagged:
        "Effective vitamin A derivative that commonly causes dryness, peeling, redness, and photosensitivity. Personalization factors: Sensitive skin profile: elevated risk of stinging, redness, or barrier irritation.",
      evidence_source: "CosIng / EU SCCS",
      confidence: "High",
      needs_verification: true,
      profile_triggers: [
        "Sensitive skin profile: elevated risk of stinging, redness, or barrier irritation",
      ],
      skin_concern_tags: ["strong_active", "irritant"],
      nutrition_tags: [],
    },
    {
      raw_name: "Methylparaben",
      matched_name: "Methylparaben",
      matched_via: "exact",
      match_score: 1.0,
      category: "skincare",
      function: "Broad-spectrum preservative",
      concern:
        "Permitted within EU/CosIng concentration limits (up to 0.4% single ester); weak estrogenic activity observed in vitro prompts consumer preference for paraben-free options.",
      base_rating: "Moderate concern",
      rating: "High concern",
      rating_description: RATING_DESC["High concern"],
      color: "red",
      why_flagged:
        "Permitted within EU/CosIng concentration limits; weak estrogenic activity observed in vitro. Personalization factors: Sensitive skin profile: elevated risk of stinging, redness, or barrier irritation.",
      evidence_source: "CosIng / EU SCCS",
      confidence: "Moderate",
      needs_verification: true,
      profile_triggers: [
        "Sensitive skin profile: elevated risk of stinging, redness, or barrier irritation",
      ],
      skin_concern_tags: ["preservative_sensitizer"],
      nutrition_tags: [],
    },
  ],
  plain_language_explanation:
    "For a sensitive skin profile, HydraGlow Daily Moisturizer is assessed as High concern due to added Fragrance (Parfum), Retinol, and Methylparaben, plus comedogenic Isopropyl Myristate. Try changing the skin type or frequency below to see how the rule engine adjusts.",
  precautions: [
    "Perform a 24-hour patch test on a small area before full facial application.",
    "Use broad-spectrum sunscreen during the day because retinol increases sun sensitivity.",
  ],
  profile_applied: {
    skin_type: "sensitive",
    allergies: [],
    frequency: "daily",
    quantity: "moderate",
  },
  pipeline_steps: [],
  created_at: new Date().toISOString(),
};

export const DEMO_COMPARE_A_REPORT = {
  report_id: "demo_compare_a_01",
  product_name: "CalmBarrier Ceramide Cream (Demo A)",
  category: "skincare",
  overall_rating: "Low concern",
  overall_rating_description: RATING_DESC["Low concern"],
  overall_color: "green",
  disclaimer: DISCLAIMER,
  risk_basis_note: RISK_BASIS,
  ocr_engine_used: "demo_preload",
  explanation_engine_used: "template",
  raw_text:
    "Ingredients: Aqua, Glycerin, Ceramides, Squalane, Panthenol, Niacinamide, Butylene Glycol, Centella Asiatica Extract, Tocopherol, Ethylhexylglycerin.",
  extracted_ingredients: [
    "Aqua",
    "Glycerin",
    "Ceramides",
    "Squalane",
    "Panthenol",
    "Niacinamide",
    "Butylene Glycol",
    "Centella Asiatica Extract",
    "Tocopherol",
    "Ethylhexylglycerin",
  ],
  allergen_warnings: [],
  nutrition_highlights: null,
  skin_concerns: {
    irritants: [],
    fragrance_allergens: [],
    comedogenic_triggers: [],
    drying_agents: [],
    active_cautions: [],
  },
  ingredients: [
    "Aqua",
    "Glycerin",
    "Ceramides",
    "Squalane",
    "Panthenol",
    "Niacinamide",
    "Butylene Glycol",
    "Centella Asiatica Extract",
    "Tocopherol",
    "Ethylhexylglycerin",
  ].map((name) => ({
    raw_name: name,
    matched_name: name,
    matched_via: "exact",
    match_score: 1.0,
    category: "skincare",
    function: "Barrier-supporting humectant/emollient",
    concern: "Well-tolerated soothing ingredient with low sensitization risk.",
    base_rating: "Low concern",
    rating: "Low concern",
    rating_description: RATING_DESC["Low concern"],
    color: "green",
    why_flagged: "Rated Low concern based on CosIng.",
    evidence_source: "CosIng",
    confidence: "High",
    needs_verification: true,
    profile_triggers: [],
    skin_concern_tags: [],
    nutrition_tags: [],
  })),
  plain_language_explanation:
    "CalmBarrier Ceramide Cream contains barrier-repairing ceramides, squalane, panthenol, and centella without fragrance, harsh surfactants, or drying alcohols.",
  precautions: ["Verify batch-specific packaging if you have rare botanical allergies."],
  profile_applied: {
    skin_type: "sensitive",
    allergies: [],
    frequency: "daily",
    quantity: "moderate",
  },
  pipeline_steps: [],
  created_at: new Date().toISOString(),
};

export const DEMO_COMPARE_B_REPORT = {
  report_id: "demo_compare_b_01",
  product_name: "GlowFresh Scented Lotion (Demo B)",
  category: "skincare",
  overall_rating: "High concern",
  overall_rating_description: RATING_DESC["High concern"],
  overall_color: "red",
  disclaimer: DISCLAIMER,
  risk_basis_note: RISK_BASIS,
  ocr_engine_used: "demo_preload",
  explanation_engine_used: "template",
  raw_text:
    "Ingredients: Aqua, Glycerin, Alcohol Denat., Fragrance (Parfum), Limonene, Linalool, Coconut Oil, Isopropyl Myristate, Propylparaben, Sodium Lauryl Sulfate.",
  extracted_ingredients: [
    "Aqua",
    "Glycerin",
    "Alcohol Denat.",
    "Fragrance (Parfum)",
    "Limonene",
    "Linalool",
    "Coconut Oil",
    "Isopropyl Myristate",
    "Propylparaben",
    "Sodium Lauryl Sulfate",
  ],
  allergen_warnings: [],
  nutrition_highlights: null,
  skin_concerns: {
    irritants: ["Alcohol Denat.", "Fragrance", "Limonene", "Linalool", "Sodium Lauryl Sulfate"],
    fragrance_allergens: ["Fragrance", "Limonene", "Linalool"],
    comedogenic_triggers: ["Coconut Oil", "Isopropyl Myristate"],
    drying_agents: ["Alcohol Denat.", "Sodium Lauryl Sulfate"],
    active_cautions: [],
  },
  ingredients: [
    {
      raw_name: "Aqua",
      matched_name: "Aqua",
      matched_via: "exact",
      match_score: 1.0,
      category: "skincare",
      function: "Solvent",
      concern: "Inert water carrier.",
      base_rating: "Low concern",
      rating: "Low concern",
      rating_description: RATING_DESC["Low concern"],
      color: "green",
      why_flagged: "Rated Low concern based on CosIng.",
      evidence_source: "CosIng",
      confidence: "High",
      needs_verification: true,
      profile_triggers: [],
      skin_concern_tags: [],
      nutrition_tags: [],
    },
    {
      raw_name: "Alcohol Denat.",
      matched_name: "Alcohol Denat.",
      matched_via: "exact",
      match_score: 1.0,
      category: "skincare",
      function: "Quick-dry solvent",
      concern: "Can strip surface lipids and increase dryness or stinging on sensitive/dry skin.",
      base_rating: "Moderate concern",
      rating: "High concern",
      rating_description: RATING_DESC["High concern"],
      color: "red",
      why_flagged: "Sensitive skin profile: elevated risk of barrier dryness or stinging.",
      evidence_source: "CosIng / PubChem",
      confidence: "High",
      needs_verification: true,
      profile_triggers: ["Sensitive skin profile: elevated risk of stinging or dryness"],
      skin_concern_tags: ["drying_alcohol", "irritant"],
      nutrition_tags: [],
    },
    {
      raw_name: "Fragrance (Parfum)",
      matched_name: "Fragrance",
      matched_via: "exact",
      match_score: 1.0,
      category: "skincare",
      function: "Scenting blend",
      concern: "Common cause of allergic contact dermatitis on sensitive skin.",
      base_rating: "Moderate concern",
      rating: "High concern",
      rating_description: RATING_DESC["High concern"],
      color: "red",
      why_flagged: "Sensitive skin profile: fragrance allergen trigger.",
      evidence_source: "CosIng / EU SCCS",
      confidence: "High",
      needs_verification: true,
      profile_triggers: ["Sensitive skin profile: fragrance allergen"],
      skin_concern_tags: ["fragrance_allergen", "irritant"],
      nutrition_tags: [],
    },
    {
      raw_name: "Isopropyl Myristate",
      matched_name: "Isopropyl Myristate",
      matched_via: "exact",
      match_score: 1.0,
      category: "skincare",
      function: "Emollient ester",
      concern: "Comedogenic ester likely to clog pores on oily/acne-prone skin.",
      base_rating: "Moderate concern",
      rating: "Moderate concern",
      rating_description: RATING_DESC["Moderate concern"],
      color: "amber",
      why_flagged: "Comedogenic ester noted in CosIng / PubChem.",
      evidence_source: "CosIng / PubChem",
      confidence: "High",
      needs_verification: true,
      profile_triggers: [],
      skin_concern_tags: ["comedogenic"],
      nutrition_tags: [],
    },
    {
      raw_name: "Sodium Lauryl Sulfate",
      matched_name: "Sodium Lauryl Sulfate",
      matched_via: "exact",
      match_score: 1.0,
      category: "skincare",
      function: "Anionic surfactant",
      concern: "Strong surfactant that can strip skin barrier lipids.",
      base_rating: "High concern",
      rating: "High concern",
      rating_description: RATING_DESC["High concern"],
      color: "red",
      why_flagged: "Documented barrier irritant in CosIng / PubChem.",
      evidence_source: "CosIng / PubChem",
      confidence: "High",
      needs_verification: true,
      profile_triggers: ["Sensitive skin profile: harsh surfactant irritant"],
      skin_concern_tags: ["irritant", "harsh_surfactant"],
      nutrition_tags: [],
    },
  ],
  plain_language_explanation:
    "GlowFresh Scented Lotion combines Alcohol Denat., Fragrance, Sodium Lauryl Sulfate, and comedogenic oils, triggering multiple irritation and pore-clogging flags.",
  precautions: ["Perform a 24-hour patch test or choose fragrance-free alternatives for sensitive skin."],
  profile_applied: {
    skin_type: "sensitive",
    allergies: [],
    frequency: "daily",
    quantity: "moderate",
  },
  pipeline_steps: [],
  created_at: new Date().toISOString(),
};

function escalate(rating) {
  if (rating === "Low concern") return "Moderate concern";
  if (rating === "Moderate concern") return "High concern";
  return rating;
}

/**
 * Deterministic offline fallback so Demo Mode personalizes reports even if the FastAPI backend is stopped.
 */
export function recalculateReportOffline(report, profile) {
  const highExposure =
    (profile.frequency === "multiple_daily" && profile.quantity !== "small") ||
    (profile.frequency === "daily" && profile.quantity === "large");

  const updatedIngredients = (report.ingredients || []).map((item) => {
    let rating = item.base_rating || item.rating;
    const triggers = [];
    const tags = new Set([...(item.skin_concern_tags || []), ...(item.nutrition_tags || [])]);
    const haystack = `${item.raw_name} ${item.matched_name || ""} ${[...tags].join(" ")}`.toLowerCase();

    for (const allergy of profile.allergies || []) {
      const term = allergy.trim().toLowerCase();
      if (term && haystack.includes(term)) {
        rating = "High concern";
        triggers.push(`Matches declared allergy/sensitivity: '${allergy}'`);
      }
    }

    if (report.category === "skincare" || item.category === "both") {
      if (
        profile.skin_type === "sensitive" &&
        ["irritant", "fragrance_allergen", "drying_alcohol", "strong_active", "preservative_sensitizer", "harsh_surfactant"].some((t) =>
          tags.has(t)
        )
      ) {
        rating = escalate(rating);
        triggers.push("Sensitive skin profile: elevated irritation potential");
      }
      if (profile.skin_type === "oily" && tags.has("comedogenic")) {
        rating = escalate(rating);
        triggers.push("Oily/acne-prone profile: comedogenic trigger");
      }
      if (
        profile.skin_type === "dry" &&
        ["drying_alcohol", "harsh_surfactant", "strong_active"].some((t) => tags.has(t))
      ) {
        rating = escalate(rating);
        triggers.push("Dry skin profile: barrier-drying risk");
      }
    }

    if (highExposure && (item.base_rating === "Moderate concern" || tags.size > 0)) {
      rating = escalate(rating);
      triggers.push(`Higher exposure (${profile.frequency.replace("_", " ")}, ${profile.quantity}) increases cumulative risk`);
    }

    return {
      ...item,
      rating,
      rating_description: RATING_DESC[rating] || item.rating_description,
      color: RATING_COLOR[rating] || item.color,
      profile_triggers: triggers,
      why_flagged:
        triggers.length > 0
          ? `${item.concern} Personalization factors: ${triggers.join("; ")}.`
          : item.concern,
    };
  });

  const ratings = updatedIngredients.map((i) => i.rating);
  let overall = "Low concern";
  if (ratings.includes("High concern")) overall = "High concern";
  else if (ratings.includes("Moderate concern")) overall = "Moderate concern";
  else if (ratings.every((r) => r === "Insufficient data")) overall = "Insufficient data";

  return {
    ...report,
    overall_rating: overall,
    overall_rating_description: RATING_DESC[overall],
    overall_color: RATING_COLOR[overall],
    ingredients: updatedIngredients,
    profile_applied: profile,
    plain_language_explanation: `Updated offline for profile (skin type: ${profile.skin_type}, usage: ${profile.frequency.replace("_", " ")}, quantity: ${profile.quantity}). ${report.product_name} is assessed as ${overall}.`,
  };
}

export function compareReportsOffline(reportA, reportB, profile) {
  const evalA = recalculateReportOffline(reportA, profile);
  const evalB = recalculateReportOffline(reportB, profile);

  const namesA = new Set(evalA.ingredients.map((i) => i.matched_name || i.raw_name));
  const namesB = new Set(evalB.ingredients.map((i) => i.matched_name || i.raw_name));

  const penalty = (rep) =>
    rep.ingredients.reduce((sum, i) => {
      const base =
        i.rating === "High concern"
          ? 5
          : i.rating === "Moderate concern"
          ? 2
          : i.rating === "Insufficient data"
          ? 1
          : 0;
      return sum + base + (i.profile_triggers?.length || 0) * 2;
    }, 0);

  const penA = penalty(evalA);
  const penB = penalty(evalB);
  const recommended =
    penA < penB ? "product_a" : penB < penA ? "product_b" : "tie";

  const breakdown = (rep) =>
    rep.ingredients.reduce(
      (acc, i) => {
        acc[i.rating] = (acc[i.rating] || 0) + 1;
        return acc;
      },
      {
        "Low concern": 0,
        "Moderate concern": 0,
        "High concern": 0,
        "Insufficient data": 0,
      }
    );

  return {
    product_a: evalA,
    product_b: evalB,
    recommended_for_profile: recommended,
    recommendation_reason:
      recommended === "product_a"
        ? `${evalA.product_name} (${evalA.overall_rating}) has fewer flagged concerns and profile triggers than ${evalB.product_name} (${evalB.overall_rating}).`
        : recommended === "product_b"
        ? `${evalB.product_name} (${evalB.overall_rating}) has fewer flagged concerns and profile triggers than ${evalA.product_name} (${evalA.overall_rating}).`
        : "Both products show comparable potential risk under your current profile.",
    shared_ingredients: [...namesA].filter((n) => namesB.has(n)).sort(),
    unique_to_a: [...namesA].filter((n) => !namesB.has(n)).sort(),
    unique_to_b: [...namesB].filter((n) => !namesA.has(n)).sort(),
    rating_breakdown_a: breakdown(evalA),
    rating_breakdown_b: breakdown(evalB),
    disclaimer: DISCLAIMER,
  };
}

/**
 * Additional curated sample products for the photographed sample shelf.
 * These run through the REAL backend pipeline (POST /api/analyze-text) exactly
 * like a photographed scan; they carry only label text, never fake analysis.
 */
export const DEMO_BAR_REPORT = {
  product_name: "Dark Chocolate Bar (Demo)",
  category: "food",
  raw_text:
    "Ingredients: Cocoa Mass, Sugar, Cocoa Butter, Skimmed Milk Powder, Whey Powder (from Milk), Vegetable Fats (Palm, Shea), Emulsifiers (Soya Lecithin (E322), Polyglycerol Polyricinoleate (E476)), Flavourings.\nMay contain traces of nuts and gluten.",
};

export const DEMO_CEREAL_REPORT = {
  product_name: "Wholegrain Breakfast Cereal (Demo)",
  category: "food",
  raw_text:
    "Ingredients: Whole Grain Wheat Flour (68%), Sugar, Barley Malt Extract, Salt, Dextrose, Niacin, Reduced Iron, Zinc Oxide, Vitamin B6 (Pyridoxine Hydrochloride), Thiamin (Vitamin B1), Riboflavin (Vitamin B2), Folic Acid.\nNutrition Facts: Serving size 40g, Calories 150 kcal, Total Sugar 9 g, Added Sugar 8 g, Sodium 210 mg, Saturated Fat 0.5 g, Trans Fat 0 g.",
};

export const DEMO_SUNSCREEN_REPORT = {
  product_name: "Everyday SPF50 Sunscreen (Demo)",
  category: "skincare",
  raw_text:
    "Ingredients: Aqua, Homosalate, Ethylhexyl Salicylate, Butyl Methoxydibenzoylmethane, Octocrylene, Glycerin, Cetearyl Alcohol, Dimethicone, Tocopherol, Phenoxyethanol, Parfum, Limonene.\nDirections: Apply liberally before sun exposure.",
};

export const DEMO_SERUM_REPORT = {
  product_name: "10% Niacinamide Facial Serum (Demo)",
  category: "skincare",
  raw_text:
    "Ingredients: Aqua, Niacinamide, Zinc PCA, Sodium Hyaluronate, Panthenol, Glycerin, Allantoin, Citric Acid, Sodium Benzoate, Phenoxyethanol.\nSuggested use: Apply 3-4 drops to clean skin before moisturiser.",
};
