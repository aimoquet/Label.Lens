import json
from pathlib import Path

from app.db.models import Ingredient
from app.db.seed import normalize_ingredient_key
from app.pipeline.matcher import MatchResult
from app.pipeline.rule_engine import evaluate_ingredients
from app.schemas.ingredient import RiskRating
from app.schemas.profile import UserProfile
from app.schemas.report import NutritionHighlights


def _make_ingredient(
    name: str,
    rating: str,
    category: str = "skincare",
    synonyms: list[str] | None = None,
    skin_tags: list[str] | None = None,
    nutrition_tags: list[str] | None = None,
) -> Ingredient:
    return Ingredient(
        name=name,
        normalized_name=normalize_ingredient_key(name),
        synonyms=synonyms or [],
        category=category,
        function="Test function",
        concern=f"Test concern for {name}",
        rating=rating,
        conditions_where_it_matters=[],
        evidence_source="CosIng / PubChem",
        confidence="High",
        needs_verification=True,
        skin_concern_tags=skin_tags or [],
        nutrition_tags=nutrition_tags or [],
    )


def test_unmatched_ingredient_returns_insufficient_data():
    matches = [MatchResult(ingredient=None, matched_via="unmatched", score=0.0)]
    output = evaluate_ingredients(
        raw_ingredients=["RareBotanicalExtractXYZ"],
        matches=matches,
        profile=UserProfile(),
        product_category="skincare",
    )
    assert output.overall_rating == RiskRating.INSUFFICIENT
    assert output.assessments[0].rating == RiskRating.INSUFFICIENT
    assert output.assessments[0].color == "gray"
    assert "Not available" in output.assessments[0].evidence_source


def test_allergy_profile_escalates_even_low_concern_to_high():
    glycerin = _make_ingredient("Glycerin", RiskRating.LOW.value, category="skincare")
    matches = [MatchResult(ingredient=glycerin, matched_via="exact", score=1.0)]

    output = evaluate_ingredients(
        raw_ingredients=["Glycerin"],
        matches=matches,
        profile=UserProfile(allergies=["glycerin"]),
        product_category="skincare",
    )
    assert output.assessments[0].rating == RiskRating.HIGH
    assert output.assessments[0].color == "red"
    assert output.overall_rating == RiskRating.HIGH
    assert any("allergy" in trig.lower() for trig in output.assessments[0].profile_triggers)


def test_oily_skin_escalates_comedogenic_ingredient():
    ipm = _make_ingredient(
        "Isopropyl Myristate",
        RiskRating.MODERATE.value,
        category="skincare",
        skin_tags=["comedogenic"],
    )
    matches = [MatchResult(ingredient=ipm, matched_via="exact", score=1.0)]

    normal_out = evaluate_ingredients(
        raw_ingredients=["Isopropyl Myristate"],
        matches=matches,
        profile=UserProfile(skin_type="normal"),
        product_category="skincare",
    )
    oily_out = evaluate_ingredients(
        raw_ingredients=["Isopropyl Myristate"],
        matches=matches,
        profile=UserProfile(skin_type="oily"),
        product_category="skincare",
    )

    assert normal_out.assessments[0].rating == RiskRating.MODERATE
    assert oily_out.assessments[0].rating == RiskRating.HIGH
    assert any("comedogenic" in t.lower() for t in oily_out.assessments[0].profile_triggers)


def test_sensitive_skin_escalates_fragrance_and_populates_skin_concerns():
    fragrance = _make_ingredient(
        "Fragrance",
        RiskRating.MODERATE.value,
        category="skincare",
        synonyms=["Parfum"],
        skin_tags=["fragrance_allergen", "irritant"],
    )
    matches = [MatchResult(ingredient=fragrance, matched_via="synonym", score=0.98)]

    output = evaluate_ingredients(
        raw_ingredients=["Parfum"],
        matches=matches,
        profile=UserProfile(skin_type="sensitive"),
        product_category="skincare",
    )
    assert output.assessments[0].rating == RiskRating.HIGH
    assert output.skin_concerns is not None
    assert "Fragrance" in output.skin_concerns.fragrance_allergens
    assert "Fragrance" in output.skin_concerns.irritants


def test_high_exposure_frequency_and_quantity_escalates_cumulative_food_risk():
    sugar = _make_ingredient(
        "Sugar",
        RiskRating.MODERATE.value,
        category="food",
        nutrition_tags=["added_sugar"],
    )
    matches = [MatchResult(ingredient=sugar, matched_via="exact", score=1.0)]

    moderate_use = evaluate_ingredients(
        raw_ingredients=["Sugar"],
        matches=matches,
        profile=UserProfile(frequency="weekly", quantity="small"),
        product_category="food",
    )
    heavy_use = evaluate_ingredients(
        raw_ingredients=["Sugar"],
        matches=matches,
        profile=UserProfile(frequency="multiple_daily", quantity="large"),
        product_category="food",
    )

    assert moderate_use.assessments[0].rating == RiskRating.MODERATE
    assert heavy_use.assessments[0].rating == RiskRating.HIGH


def test_trans_fat_nutrition_forces_high_overall_rating():
    potatoes = _make_ingredient("Potatoes", RiskRating.LOW.value, category="food")
    matches = [MatchResult(ingredient=potatoes, matched_via="exact", score=1.0)]
    nutrition = NutritionHighlights(trans_fat_g=0.5, flags=["Contains trans fat (0.5g)"])

    output = evaluate_ingredients(
        raw_ingredients=["Potatoes"],
        matches=matches,
        profile=UserProfile(),
        product_category="food",
        nutrition=nutrition,
    )
    assert output.overall_rating == RiskRating.HIGH


def test_seed_dataset_integrity_and_verification_flags():
    seed_path = Path(__file__).resolve().parents[1] / "app" / "db" / "seed_ingredients.json"
    items = json.loads(seed_path.read_text(encoding="utf-8"))
    assert 60 <= len(items) <= 80
    valid_ratings = {r.value for r in RiskRating}
    for item in items:
        assert item["needs_verification"] is True
        assert item["rating"] in valid_ratings
        assert item["evidence_source"]
