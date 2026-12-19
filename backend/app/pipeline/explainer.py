import json
import logging

import httpx

from app.config import settings
from app.pipeline.rule_engine import RuleEngineOutput
from app.schemas.ingredient import RiskRating
from app.schemas.profile import UserProfile
from app.schemas.report import NutritionHighlights

logger = logging.getLogger(__name__)


def is_ollama_reachable() -> bool:
    """Check whether local Ollama server responds to /api/tags."""
    try:
        with httpx.Client(timeout=1.5) as client:
            resp = client.get(f"{settings.ollama_base_url.rstrip('/')}/api/tags")
            return resp.status_code == 200
    except Exception:
        return False


def _template_explanation(
    product_name: str,
    category: str,
    rule_output: RuleEngineOutput,
    profile: UserProfile,
    nutrition: NutritionHighlights | None,
    allergen_warnings: list[str],
) -> tuple[str, list[str]]:
    """Generate a deterministic, plain-language summary and precaution list without an LLM."""
    high_items = [a for a in rule_output.assessments if a.rating == RiskRating.HIGH]
    mod_items = [a for a in rule_output.assessments if a.rating == RiskRating.MODERATE]
    insuff_items = [a for a in rule_output.assessments if a.rating == RiskRating.INSUFFICIENT]

    parts: list[str] = [
        f"Based on the curated ingredient evidence and your selected profile "
        f"(skin type: {profile.skin_type}, usage: {profile.frequency.replace('_', ' ')}, "
        f"quantity: {profile.quantity}), {product_name} ({category}) is assessed as "
        f"{rule_output.overall_rating.value} ({rule_output.overall_rating_description})."
    ]

    if high_items:
        names = ", ".join(a.matched_name or a.raw_name for a in high_items[:5])
        parts.append(
            f"High-concern flags were triggered for: {names}. Check the 'Why was this flagged?' "
            "panels below to review the documented concerns and source references."
        )
    if mod_items:
        names = ", ".join(a.matched_name or a.raw_name for a in mod_items[:5])
        parts.append(
            f"Moderate-concern ingredients include {names}, whose potential risk depends on "
            "serving size, frequency of exposure, and personal sensitivity."
        )
    if nutrition and nutrition.flags:
        parts.append("Nutrition highlights flagged: " + "; ".join(nutrition.flags) + ".")
    if insuff_items:
        parts.append(
            f"{len(insuff_items)} ingredient(s) did not match the curated evidence dataset "
            "and remain rated 'Insufficient data'."
        )

    parts.append(
        "This assessment reflects potential risk based on ingredient evidence, quantity and frequency — "
        "not a measured bodily damage score."
    )

    precautions: list[str] = []
    if high_items:
        precautions.append(
            "Review high-concern ingredients carefully and consider alternatives if used frequently."
        )
    if category == "skincare":
        if profile.skin_type in ("sensitive", "dry") or (
            rule_output.skin_concerns
            and (
                rule_output.skin_concerns.irritants
                or rule_output.skin_concerns.fragrance_allergens
                or rule_output.skin_concerns.active_cautions
            )
        ):
            precautions.append(
                "Perform a 24-hour patch test on a small area (such as the inner forearm) before full facial use."
            )
        if rule_output.skin_concerns and rule_output.skin_concerns.active_cautions:
            precautions.append(
                "When using exfoliating acids or retinol, apply broad-spectrum sunscreen during the day and avoid over-layering strong actives."
            )
    elif category == "food":
        if nutrition and nutrition.flags:
            precautions.append(
                "Keep portion sizes moderate and balance sodium, added sugars, and saturated/trans fats across the day."
            )
    if allergen_warnings:
        precautions.append("Label allergen/warning notice: " + " | ".join(allergen_warnings[:2]))
    if not precautions:
        precautions.append(
            "Check packaging for batch-specific allergen updates and adjust usage frequency based on personal tolerance."
        )

    return " ".join(parts), precautions


def generate_explanation(
    product_name: str,
    category: str,
    rule_output: RuleEngineOutput,
    profile: UserProfile,
    nutrition: NutritionHighlights | None,
    allergen_warnings: list[str],
) -> tuple[str, list[str], str]:
    """
    Explain rule-engine findings in simple language using Ollama (if running),
    falling back to deterministic templates if Ollama is unavailable.
    The LLM NEVER assigns or overrides risk ratings.
    """
    fallback_text, fallback_precautions = _template_explanation(
        product_name, category, rule_output, profile, nutrition, allergen_warnings
    )

    structured_findings = {
        "product_name": product_name,
        "category": category,
        "fixed_overall_rating": rule_output.overall_rating.value,
        "profile": profile.model_dump(),
        "nutrition_flags": nutrition.flags if nutrition else [],
        "allergen_warnings": allergen_warnings,
        "flagged_ingredients": [
            {
                "name": a.matched_name or a.raw_name,
                "fixed_rating": a.rating.value,
                "function": a.function,
                "concern": a.concern,
                "source": a.evidence_source,
                "profile_triggers": a.profile_triggers,
            }
            for a in rule_output.assessments
            if a.rating in (RiskRating.HIGH, RiskRating.MODERATE)
        ],
        "insufficient_data_count": sum(
            1 for a in rule_output.assessments if a.rating == RiskRating.INSUFFICIENT
        ),
    }

    prompt = (
        "You are an educational label explainer for LabelLens AI. "
        "STRICT RULES:\n"
        "1. Do NOT invent, change, or question the fixed_overall_rating or fixed_rating values.\n"
        "2. Do NOT claim exact amounts of bodily damage or give a medical diagnosis.\n"
        "3. Frame findings as potential risk based on ingredient evidence, quantity, and frequency.\n"
        "4. Do NOT invent citations; only reference sources provided in the JSON.\n"
        "5. Return valid JSON with exactly two keys: "
        '"explanation" (string, 2-4 concise plain-language sentences) and '
        '"precautions" (array of 2-4 short actionable strings).\n\n'
        f"STRUCTURED FINDINGS JSON:\n{json.dumps(structured_findings, indent=2)}"
    )

    try:
        with httpx.Client(timeout=settings.ollama_timeout_seconds) as client:
            resp = client.post(
                f"{settings.ollama_base_url.rstrip('/')}/api/generate",
                json={
                    "model": settings.ollama_model,
                    "prompt": prompt,
                    "stream": False,
                    "format": "json",
                    "options": {"temperature": 0.2},
                },
            )
            if resp.status_code != 200:
                return fallback_text, fallback_precautions, "template"

            payload = resp.json()
            raw_response = payload.get("response", "").strip()
            parsed = json.loads(raw_response)
            explanation = str(parsed.get("explanation", "")).strip()
            precautions = [str(p).strip() for p in parsed.get("precautions", []) if str(p).strip()]
            if explanation and precautions:
                return explanation, precautions[:5], f"ollama:{settings.ollama_model}"
    except Exception as exc:
        logger.info("Ollama unavailable or returned non-JSON (%s); using template explanation.", exc)

    return fallback_text, fallback_precautions, "template"
