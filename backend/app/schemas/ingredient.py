from enum import Enum

from pydantic import BaseModel, Field


class RiskRating(str, Enum):
    LOW = "Low concern"
    MODERATE = "Moderate concern"
    HIGH = "High concern"
    INSUFFICIENT = "Insufficient data"


RATING_DESCRIPTIONS: dict[RiskRating, str] = {
    RiskRating.LOW: "no significant concern identified under assessed conditions",
    RiskRating.MODERATE: "possible concern depending on quantity, frequency or individual sensitivity",
    RiskRating.HIGH: "significant documented concern requiring attention",
    RiskRating.INSUFFICIENT: "not enough information to assess reliably",
}

RATING_COLORS: dict[RiskRating, str] = {
    RiskRating.LOW: "green",
    RiskRating.MODERATE: "amber",
    RiskRating.HIGH: "red",
    RiskRating.INSUFFICIENT: "gray",
}


class IngredientEvidence(BaseModel):
    """Structured evidence record for a single ingredient."""

    name: str
    synonyms: list[str] = Field(default_factory=list)
    category: str
    function: str
    concern: str
    rating: RiskRating
    conditions_where_it_matters: list[str] = Field(default_factory=list)
    evidence_source: str
    confidence: str
    needs_verification: bool = True
    skin_concern_tags: list[str] = Field(default_factory=list)
    nutrition_tags: list[str] = Field(default_factory=list)


class IngredientAssessment(BaseModel):
    """Rule-engine output for one extracted ingredient on a product label."""

    raw_name: str
    matched_name: str | None = None
    matched_via: str = "unmatched"  # exact | synonym | semantic | unmatched
    match_score: float = 0.0
    category: str = "unknown"
    function: str = "Not established in curated database"
    concern: str = "Not enough verified evidence in the curated database to assess reliably."
    base_rating: RiskRating = RiskRating.INSUFFICIENT
    rating: RiskRating = RiskRating.INSUFFICIENT
    rating_description: str = RATING_DESCRIPTIONS[RiskRating.INSUFFICIENT]
    color: str = RATING_COLORS[RiskRating.INSUFFICIENT]
    why_flagged: str = "No significant flag or insufficient evidence."
    evidence_source: str = "Not available in curated dataset"
    confidence: str = "Low"
    needs_verification: bool = True
    profile_triggers: list[str] = Field(default_factory=list)
    skin_concern_tags: list[str] = Field(default_factory=list)
    nutrition_tags: list[str] = Field(default_factory=list)
