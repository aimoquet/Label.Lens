from app.schemas.profile import UserProfile

DEMO_CHIPS_TEXT = (
    "Ingredients: Potatoes, Edible Vegetable Oil (Palm Oil), Salt, Sugar, Spices, "
    "Monosodium Glutamate (E621), Tartrazine (E102), Artificial Flavour, Milk Solids.\n"
    "Nutrition Facts: Serving size 30g, Calories 162 kcal, Total Sugar 2.5 g, "
    "Added Sugar 1.5 g, Sodium 440 mg, Saturated Fat 6.0 g, Trans Fat 0.2 g.\n"
    "Contains: Milk solids. May contain traces of soy and peanuts."
)

DEMO_MOISTURIZER_TEXT = (
    "Ingredients: Aqua, Glycerin, Niacinamide, Cetearyl Alcohol, Isopropyl Myristate, "
    "Fragrance (Parfum), Retinol, Methylparaben, Tocopherol, Phenoxyethanol.\n"
    "Directions: Apply to clean face daily. Patch test recommended before first use. "
    "For external use only."
)

DEMO_COMPARE_A_TEXT = (
    "Ingredients: Aqua, Glycerin, Ceramides, Squalane, Panthenol, Niacinamide, "
    "Butylene Glycol, Centella Asiatica Extract, Tocopherol, Ethylhexylglycerin."
)

DEMO_COMPARE_B_TEXT = (
    "Ingredients: Aqua, Glycerin, Alcohol Denat., Fragrance (Parfum), Limonene, Linalool, "
    "Coconut Oil, Isopropyl Myristate, Propylparaben, Sodium Lauryl Sulfate."
)

DEMO_PAYLOADS = {
    "chips": {
        "product_name": "Masala Crunch Potato Chips (Demo)",
        "category_hint": "food",
        "raw_text": DEMO_CHIPS_TEXT,
        "profile": UserProfile(skin_type="normal", allergies=[], frequency="daily", quantity="moderate"),
    },
    "moisturizer": {
        "product_name": "HydraGlow Daily Moisturizer (Demo)",
        "category_hint": "skincare",
        "raw_text": DEMO_MOISTURIZER_TEXT,
        "profile": UserProfile(skin_type="sensitive", allergies=[], frequency="daily", quantity="moderate"),
    },
    "compare_a": {
        "product_name": "CalmBarrier Ceramide Cream (Demo A)",
        "category_hint": "skincare",
        "raw_text": DEMO_COMPARE_A_TEXT,
        "profile": UserProfile(skin_type="sensitive", allergies=[], frequency="daily", quantity="moderate"),
    },
    "compare_b": {
        "product_name": "GlowFresh Scented Lotion (Demo B)",
        "category_hint": "skincare",
        "raw_text": DEMO_COMPARE_B_TEXT,
        "profile": UserProfile(skin_type="sensitive", allergies=[], frequency="daily", quantity="moderate"),
    },
}
