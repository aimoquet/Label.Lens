from app.pipeline.parser import parse_label_text


def test_parse_food_label_extracts_ingredients_nutrition_and_allergens():
    sample = (
        "Ingredients: Potatoes, Edible Vegetable Oil (Palm Oil), Salt, "
        "Monosodium Glutamate (E621), Sugar.\n"
        "Nutrition Facts: Serving size 30g, Calories 160 kcal, Total Sugar 3 g, "
        "Added Sugar 2 g, Sodium 450 mg, Saturated Fat 5.5 g, Trans Fat 0.2 g.\n"
        "Contains: Milk solids."
    )
    parsed = parse_label_text(sample)

    assert parsed.category == "food"
    assert "Potatoes" in parsed.ingredients
    assert "Edible Vegetable Oil (Palm Oil)" in parsed.ingredients
    assert "Monosodium Glutamate (E621)" in parsed.ingredients
    assert parsed.nutrition is not None
    assert parsed.nutrition.calories_kcal == 160.0
    assert parsed.nutrition.sodium_mg == 450.0
    assert parsed.nutrition.trans_fat_g == 0.2
    assert len(parsed.nutrition.flags) >= 2
    assert any("Milk solids" in w for w in parsed.allergen_warnings)


def test_parse_skincare_label_detects_skincare_and_preserves_inci():
    sample = (
        "Ingredients: Aqua (Water), Glycerin, Niacinamide, Fragrance (Parfum), "
        "Sodium Lauryl Sulfate, Retinol.\n"
        "Directions: Apply once daily. For external use only. Patch test advised."
    )
    parsed = parse_label_text(sample)

    assert parsed.category == "skincare"
    assert parsed.nutrition is None
    assert "Fragrance (Parfum)" in parsed.ingredients
    assert "Sodium Lauryl Sulfate" in parsed.ingredients
    assert len(parsed.allergen_warnings) >= 1
