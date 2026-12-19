from dataclasses import dataclass, field
import re
from typing import Literal

from app.schemas.report import NutritionHighlights

FOOD_CUES = {
    "nutrition facts": 3,
    "nutrition information": 3,
    "serving size": 3,
    "calories": 2,
    "energy": 1,
    "kcal": 2,
    "carbohydrate": 2,
    "added sugar": 2,
    "sugars": 2,
    "sodium": 2,
    "trans fat": 3,
    "saturated fat": 2,
    "cholesterol": 2,
    "protein": 2,
    "dietary fiber": 2,
    "fssai": 3,
    "edible vegetable oil": 3,
    "palm oil": 2,
    "wheat flour": 2,
    "sugar": 1,
    "salt": 1,
    "spices": 2,
    "flavour": 2,
    "flavor": 2,
    "ins ": 2,
    "e3": 1,
    "e4": 1,
    "e6": 1,
}

SKINCARE_CUES = {
    "aqua": 3,
    "water (aqua)": 3,
    "parfum": 3,
    "fragrance": 2,
    "glycerin": 2,
    "niacinamide": 3,
    "salicylic acid": 3,
    "glycolic acid": 3,
    "lactic acid": 2,
    "retinol": 3,
    "hyaluronic acid": 3,
    "tocopherol": 2,
    "phenoxyethanol": 3,
    "cetearyl alcohol": 3,
    "cetyl alcohol": 3,
    "dimethicone": 3,
    "sodium lauryl sulfate": 3,
    "sodium laureth sulfate": 3,
    "cocamidopropyl betaine": 3,
    "alcohol denat": 3,
    "isopropyl myristate": 3,
    "external use only": 3,
    "apply to": 2,
    "patch test": 3,
    "dermatologically": 2,
    "inci": 3,
    "moisturizer": 2,
    "cleanser": 2,
    "serum": 2,
    "sunscreen": 2,
}

STOP_SECTION_HEADERS = (
    r"nutrition(?:al)?\s*(?:facts|information)",
    r"directions(?:\s*for\s*use)?",
    r"how\s*to\s*use",
    r"warnings?",
    r"cautions?",
    r"allergen\s*(?:advice|information|warning)",
    r"contains\s*:",
    r"may\s*contain",
    r"storage",
    r"manufactured\s*by",
    r"marketed\s*by",
    r"best\s*before",
    r"net\s*(?:wt|weight|vol|volume)",
    r"for\s*external\s*use",
)


@dataclass
class ParsedLabel:
    category: Literal["food", "skincare", "unknown"]
    ingredients: list[str] = field(default_factory=list)
    nutrition: NutritionHighlights | None = None
    allergen_warnings: list[str] = field(default_factory=list)


def detect_category(raw_text: str, hint: str = "auto") -> Literal["food", "skincare", "unknown"]:
    """Determine whether label text belongs to food or skincare/cosmetics."""
    if hint in ("food", "skincare"):
        return hint  # type: ignore[return-value]

    lower = raw_text.lower()
    food_score = sum(weight for cue, weight in FOOD_CUES.items() if cue in lower)
    skincare_score = sum(weight for cue, weight in SKINCARE_CUES.items() if cue in lower)

    if food_score == 0 and skincare_score == 0:
        return "unknown"
    if food_score > skincare_score:
        return "food"
    if skincare_score > food_score:
        return "skincare"
    return "food"


def _split_top_level_ingredients(text: str) -> list[str]:
    """Split on commas, semicolons, bullets, or newlines without breaking parentheticals."""
    tokens: list[str] = []
    current: list[str] = []
    depth = 0

    normalized = text.replace("•", ",").replace(";", ",").replace("\n", ", ")
    for ch in normalized:
        if ch in "([":
            depth += 1
            current.append(ch)
        elif ch in ")]":
            depth = max(0, depth - 1)
            current.append(ch)
        elif ch == "," and depth == 0:
            part = "".join(current).strip()
            if part:
                tokens.append(part)
            current = []
        else:
            current.append(ch)

    tail = "".join(current).strip()
    if tail:
        tokens.append(tail)
    return tokens


def _clean_ingredient_token(token: str) -> str:
    cleaned = re.sub(r"\s+", " ", token).strip(" .:-•*")
    # Strip trailing percentage or bracketed count unless it is part of a chemical code
    cleaned = re.sub(r"\s*\(\s*\d+(?:\.\d+)?\s*%\s*\)$", "", cleaned)
    cleaned = re.sub(r"\s+\d+(?:\.\d+)?\s*%$", "", cleaned)
    cleaned = re.sub(r"^(?:and|or)\s+", "", cleaned, flags=re.IGNORECASE)
    return cleaned.strip(" .:-")


def extract_ingredient_list(raw_text: str) -> list[str]:
    """Extract and clean individual ingredient names from raw label text."""
    text = raw_text.strip()
    if not text:
        return []

    # Look for explicit Ingredients/Composition header
    header_match = re.search(
        r"(?:active\s+ingredients|key\s+ingredients|ingredients|composition)\s*[:\-]?\s*(.+)",
        text,
        flags=re.IGNORECASE | re.DOTALL,
    )
    candidate_block = header_match.group(1) if header_match else text

    stop_pattern = re.compile(
        r"\b(?:" + "|".join(STOP_SECTION_HEADERS) + r")\b",
        flags=re.IGNORECASE,
    )
    stop_match = stop_pattern.search(candidate_block)
    if stop_match and stop_match.start() > 10:
        candidate_block = candidate_block[: stop_match.start()]

    raw_tokens = _split_top_level_ingredients(candidate_block)
    cleaned_list: list[str] = []
    seen_lower: set[str] = set()

    for token in raw_tokens:
        cleaned = _clean_ingredient_token(token)
        if not cleaned or len(cleaned) < 2:
            continue
        # Skip obvious nutrition-line leftovers
        if re.match(r"^(?:calories|energy|protein|total fat|carbohydrate|serving size)\b", cleaned, re.I):
            continue
        if re.fullmatch(r"[\d.\s%mgkcal]+", cleaned, flags=re.IGNORECASE):
            continue

        key = cleaned.lower()
        if key not in seen_lower:
            seen_lower.add(key)
            cleaned_list.append(cleaned)

    return cleaned_list


def _extract_float(pattern: str, text: str) -> float | None:
    match = re.search(pattern, text, flags=re.IGNORECASE)
    if not match:
        return None
    try:
        return float(match.group(1))
    except (ValueError, IndexError):
        return None


def extract_nutrition_highlights(raw_text: str) -> NutritionHighlights | None:
    """Parse key nutrition metrics (sugar, sodium, saturated/trans fat, calories) from label text."""
    serving_match = re.search(
        r"serving\s*size\s*[:\-]?\s*([^\n\r;]+)",
        raw_text,
        flags=re.IGNORECASE,
    )
    serving_size = serving_match.group(1).strip() if serving_match else None

    calories = _extract_float(r"(?:calories|energy)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(?:kcal)?", raw_text)
    total_sugar = _extract_float(r"(?:total\s+)?sugars?\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*g\b", raw_text)
    added_sugar = _extract_float(r"(?:added\s+sugars?|includes\s+added\s+sugars?)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*g\b", raw_text)
    sodium_mg = _extract_float(r"sodium\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*mg\b", raw_text)
    if sodium_mg is None:
        sodium_g = _extract_float(r"sodium\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*g\b", raw_text)
        if sodium_g is not None:
            sodium_mg = round(sodium_g * 1000.0, 1)

    saturated_fat = _extract_float(r"saturated\s+fat\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*g\b", raw_text)
    trans_fat = _extract_float(r"trans\s+fat\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*g\b", raw_text)

    if all(
        val is None
        for val in (serving_size, calories, total_sugar, added_sugar, sodium_mg, saturated_fat, trans_fat)
    ):
        return None

    flags: list[str] = []
    if added_sugar is not None and added_sugar >= 10.0:
        flags.append(f"High added sugar ({added_sugar:g}g per serving/listed portion)")
    elif total_sugar is not None and total_sugar >= 15.0:
        flags.append(f"High total sugar ({total_sugar:g}g per serving/listed portion)")

    if sodium_mg is not None and sodium_mg >= 400.0:
        flags.append(f"Elevated sodium ({sodium_mg:g}mg)")

    if saturated_fat is not None and saturated_fat >= 5.0:
        flags.append(f"High saturated fat ({saturated_fat:g}g)")

    if trans_fat is not None and trans_fat > 0.0:
        flags.append(f"Contains trans fat ({trans_fat:g}g)")

    return NutritionHighlights(
        sugar_g=total_sugar,
        added_sugar_g=added_sugar,
        sodium_mg=sodium_mg,
        saturated_fat_g=saturated_fat,
        trans_fat_g=trans_fat,
        calories_kcal=calories,
        serving_size=serving_size,
        flags=flags,
    )


def extract_allergen_warnings(raw_text: str) -> list[str]:
    """Capture explicit allergen, warning, and caution statements printed on the label."""
    warnings: list[str] = []
    seen: set[str] = set()

    for line in raw_text.splitlines():
        clean_line = line.strip()
        if not clean_line:
            continue
        if re.search(
            r"\b(?:contains|may\s+contain|allergen|warning|caution|for\s+external\s+use|patch\s+test|sunburn\s+alert)\b",
            clean_line,
            flags=re.IGNORECASE,
        ):
            key = clean_line.lower()
            if key not in seen:
                seen.add(key)
                warnings.append(clean_line)

    # Also catch inline "Contains: ..." if single-paragraph pasted text
    inline_matches = re.findall(
        r"((?:contains|may\s+contain|warning|caution)\s*[:\-]\s*[^.\n]+)",
        raw_text,
        flags=re.IGNORECASE,
    )
    for match in inline_matches:
        clean_match = match.strip()
        if clean_match.lower() not in seen:
            seen.add(clean_match.lower())
            warnings.append(clean_match)

    return warnings


def parse_label_text(raw_text: str, category_hint: str = "auto") -> ParsedLabel:
    """Parse raw OCR or pasted label text into structured category, ingredients, nutrition, and warnings."""
    category = detect_category(raw_text, hint=category_hint)
    ingredients = extract_ingredient_list(raw_text)
    nutrition = extract_nutrition_highlights(raw_text) if category != "skincare" else None
    allergen_warnings = extract_allergen_warnings(raw_text)

    return ParsedLabel(
        category=category,
        ingredients=ingredients,
        nutrition=nutrition,
        allergen_warnings=allergen_warnings,
    )
