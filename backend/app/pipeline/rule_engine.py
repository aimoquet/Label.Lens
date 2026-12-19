from dataclasses import dataclass

from app.db.models import Ingredient
from app.pipeline.matcher import MatchResult
from app.schemas.ingredient import (
    IngredientAssessment,
    RATING_COLORS,
    RATING_DESCRIPTIONS,
    RiskRating,
)
from app.schemas.profile import UserProfile
from app.schemas.report import NutritionHighlights, SkinConcernsSummary

RATING_RANK: dict[RiskRating, int] = {
    RiskRating.INSUFFICIENT: 0,
    RiskRating.LOW: 1,
    RiskRating.MODERATE: 2,
    RiskRating.HIGH: 3,
}

CUMULATIVE_TAGS = {
    "added_sugar",
    "high_sodium",
    "trans_fat",
    "saturated_fat",
    "artificial_sweetener",
    "artificial_colour",
    "preservative",
    "preservative_sensitizer",
    "strong_active",
    "drying_alcohol",
    "harsh_surfactant",
}


@dataclass
class RuleEngineOutput:
    assessments: list[IngredientAssessment]
    overall_rating: RiskRating
    overall_rating_description: str
    overall_color: str
    skin_concerns: SkinConcernsSummary | None


def _escalate(rating: RiskRating) -> RiskRating:
    if rating == RiskRating.LOW:
        return RiskRating.MODERATE
    if rating == RiskRating.MODERATE:
        return RiskRating.HIGH
    return rating


def _check_allergy_match(raw_name: str, db_item: Ingredient | None, allergies: list[str]) -> str | None:
    if not allergies:
        return None

    haystack_parts = [raw_name.lower()]
    if db_item is not None:
        haystack_parts.append(db_item.name.lower())
        haystack_parts.extend(s.lower() for s in (db_item.synonyms or []))
        haystack_parts.extend(t.lower() for t in (db_item.skin_concern_tags or []))
        haystack_parts.extend(t.lower() for t in (db_item.nutrition_tags or []))
    haystack = " ".join(haystack_parts)

    for allergy in allergies:
        clean = allergy.strip().lower()
        if clean and clean in haystack:
            return allergy.strip()
    return None


def _evaluate_single_ingredient(
    raw_name: str,
    match: MatchResult,
    profile: UserProfile,
    product_category: str,
) -> IngredientAssessment:
    matched_allergy = _check_allergy_match(raw_name, match.ingredient, profile.allergies)

    if match.ingredient is None:
        triggers = []
        rating = RiskRating.INSUFFICIENT
        why_flagged = "Not found in curated ingredient evidence dataset; rated Insufficient data."
        if matched_allergy:
            rating = RiskRating.HIGH
            triggers.append(f"Matches your allergy profile: {matched_allergy}")
            why_flagged = (
                f"Flagged as High concern because '{raw_name}' matches your listed allergy '{matched_allergy}'."
            )

        return IngredientAssessment(
            raw_name=raw_name,
            matched_name=None,
            matched_via="unmatched",
            match_score=0.0,
            category=product_category,
            function="Not established in curated database",
            concern="Not enough verified evidence in the curated database to assess reliably.",
            base_rating=RiskRating.INSUFFICIENT,
            rating=rating,
            rating_description=RATING_DESCRIPTIONS[rating],
            color=RATING_COLORS[rating],
            why_flagged=why_flagged,
            evidence_source="User allergy profile" if matched_allergy else "Not available in curated dataset",
            confidence="Low",
            needs_verification=True,
            profile_triggers=triggers,
        )

    item = match.ingredient
    base_rating = RiskRating(item.rating)
    effective_rating = base_rating
    triggers: list[str] = []

    skin_tags = set(item.skin_concern_tags or [])
    nutr_tags = set(item.nutrition_tags or [])
    all_tags = skin_tags | nutr_tags

    # 1. User allergy rule
    if matched_allergy:
        effective_rating = RiskRating.HIGH
        triggers.append(f"Matches declared allergy/sensitivity: '{matched_allergy}'")

    # 2. Skin-type rules (when skincare/cosmetic or dual-use ingredient)
    if product_category == "skincare" or item.category in ("skincare", "both"):
        if profile.skin_type == "sensitive" and skin_tags & {
            "irritant",
            "fragrance_allergen",
            "drying_alcohol",
            "strong_active",
            "preservative_sensitizer",
            "harsh_surfactant",
        }:
            effective_rating = _escalate(effective_rating)
            triggers.append("Sensitive skin profile: elevated risk of stinging, redness, or barrier irritation")

        if profile.skin_type == "oily" and "comedogenic" in skin_tags:
            effective_rating = _escalate(effective_rating)
            triggers.append("Oily/acne-prone profile: comedogenic ingredient may contribute to clogged pores")

        if profile.skin_type == "dry" and skin_tags & {"drying_alcohol", "harsh_surfactant", "strong_active"}:
            effective_rating = _escalate(effective_rating)
            triggers.append("Dry skin profile: surfactant, drying alcohol, or exfoliating active may worsen dryness")

        if profile.skin_type == "combination" and skin_tags & {"comedogenic", "harsh_surfactant"}:
            if effective_rating == RiskRating.LOW:
                effective_rating = RiskRating.MODERATE
            triggers.append("Combination skin profile: may trigger T-zone congestion or dry-zone tightness")

    # 3. Frequency & quantity exposure rules
    high_exposure = (
        (profile.frequency == "multiple_daily" and profile.quantity in ("moderate", "large"))
        or (profile.frequency == "daily" and profile.quantity == "large")
    )
    low_exposure = profile.frequency == "rarely" and profile.quantity == "small"

    if high_exposure and (all_tags & CUMULATIVE_TAGS or base_rating == RiskRating.MODERATE):
        effective_rating = _escalate(effective_rating)
        triggers.append(
            f"Higher exposure ({profile.frequency.replace('_', ' ')}, {profile.quantity} quantity) increases cumulative potential risk"
        )
    elif low_exposure and effective_rating != RiskRating.LOW:
        triggers.append(
            "Lower exposure (rarely, small quantity) reduces cumulative risk, though listed evidence still applies"
        )

    # 4. Transparent 'Why was this flagged?' explanation
    if effective_rating == RiskRating.LOW and not triggers:
        why_flagged = (
            f"Rated Low concern based on {item.evidence_source}: {item.concern}"
        )
    else:
        reason_parts = [item.concern]
        if triggers:
            reason_parts.append("Personalization factors: " + "; ".join(triggers) + ".")
        why_flagged = " ".join(reason_parts)

    return IngredientAssessment(
        raw_name=raw_name,
        matched_name=item.name,
        matched_via=match.matched_via,
        match_score=match.score,
        category=item.category,
        function=item.function,
        concern=item.concern,
        base_rating=base_rating,
        rating=effective_rating,
        rating_description=RATING_DESCRIPTIONS[effective_rating],
        color=RATING_COLORS[effective_rating],
        why_flagged=why_flagged,
        evidence_source=item.evidence_source,
        confidence=item.confidence,
        needs_verification=item.needs_verification,
        profile_triggers=triggers,
        skin_concern_tags=sorted(skin_tags),
        nutrition_tags=sorted(nutr_tags),
    )


def _summarize_skin_concerns(assessments: list[IngredientAssessment]) -> SkinConcernsSummary:
    irritants: list[str] = []
    fragrance: list[str] = []
    comedogenic: list[str] = []
    drying: list[str] = []
    actives: list[str] = []

    for item in assessments:
        label = item.matched_name or item.raw_name
        tags = set(item.skin_concern_tags)
        if "irritant" in tags and label not in irritants:
            irritants.append(label)
        if "fragrance_allergen" in tags and label not in fragrance:
            fragrance.append(label)
        if "comedogenic" in tags and label not in comedogenic:
            comedogenic.append(label)
        if "drying_alcohol" in tags and label not in drying:
            drying.append(label)
        if "strong_active" in tags and label not in actives:
            actives.append(label)

    return SkinConcernsSummary(
        irritants=irritants,
        fragrance_allergens=fragrance,
        comedogenic_triggers=comedogenic,
        drying_agents=drying,
        active_cautions=actives,
    )


def _compute_overall_rating(
    assessments: list[IngredientAssessment],
    nutrition: NutritionHighlights | None,
) -> RiskRating:
    if not assessments:
        return RiskRating.INSUFFICIENT

    ratings = [a.rating for a in assessments]
    if RiskRating.HIGH in ratings:
        return RiskRating.HIGH

    moderate_count = sum(1 for r in ratings if r == RiskRating.MODERATE)
    low_count = sum(1 for r in ratings if r == RiskRating.LOW)
    insufficient_count = sum(1 for r in ratings if r == RiskRating.INSUFFICIENT)

    if nutrition and nutrition.trans_fat_g is not None and nutrition.trans_fat_g > 0:
        return RiskRating.HIGH

    if moderate_count >= 2 or (moderate_count == 1 and nutrition and len(nutrition.flags) > 0):
        return RiskRating.MODERATE

    if moderate_count == 1:
        return RiskRating.MODERATE

    if low_count == 0 and insufficient_count > 0:
        return RiskRating.INSUFFICIENT

    # If majority of ingredients are unverified/unmatched and none are flagged higher
    if insufficient_count > low_count and low_count == 0:
        return RiskRating.INSUFFICIENT

    return RiskRating.LOW


def evaluate_ingredients(
    raw_ingredients: list[str],
    matches: list[MatchResult],
    profile: UserProfile,
    product_category: str,
    nutrition: NutritionHighlights | None = None,
) -> RuleEngineOutput:
    """Apply deterministic evidence + profile rules without any LLM involvement."""
    assessments = [
        _evaluate_single_ingredient(raw_name, match, profile, product_category)
        for raw_name, match in zip(raw_ingredients, matches)
    ]

    overall = _compute_overall_rating(assessments, nutrition)
    skin_concerns = _summarize_skin_concerns(assessments) if product_category == "skincare" else None

    return RuleEngineOutput(
        assessments=assessments,
        overall_rating=overall,
        overall_rating_description=RATING_DESCRIPTIONS[overall],
        overall_color=RATING_COLORS[overall],
        skin_concerns=skin_concerns,
    )
