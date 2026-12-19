from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.ingredient import IngredientAssessment, RiskRating
from app.schemas.profile import UserProfile

EDUCATIONAL_DISCLAIMER = (
    "Educational risk assessment, not a medical diagnosis or a measured damage score."
)
RISK_BASIS_NOTE = (
    "Potential risk based on ingredient evidence, quantity and frequency."
)


class PipelineStepStatus(BaseModel):
    step: str
    status: Literal["completed", "fallback", "skipped", "failed"]
    detail: str = ""


class NutritionHighlights(BaseModel):
    sugar_g: float | None = None
    added_sugar_g: float | None = None
    sodium_mg: float | None = None
    saturated_fat_g: float | None = None
    trans_fat_g: float | None = None
    calories_kcal: float | None = None
    serving_size: str | None = None
    flags: list[str] = Field(default_factory=list)


class SkinConcernsSummary(BaseModel):
    irritants: list[str] = Field(default_factory=list)
    fragrance_allergens: list[str] = Field(default_factory=list)
    comedogenic_triggers: list[str] = Field(default_factory=list)
    drying_agents: list[str] = Field(default_factory=list)
    active_cautions: list[str] = Field(default_factory=list)


class ScanReport(BaseModel):
    report_id: str
    product_name: str = "Scanned Product"
    category: Literal["food", "skincare", "unknown"]
    overall_rating: RiskRating
    overall_rating_description: str
    overall_color: str
    disclaimer: str = EDUCATIONAL_DISCLAIMER
    risk_basis_note: str = RISK_BASIS_NOTE
    ocr_engine_used: str = "none"
    explanation_engine_used: str = "template"
    raw_text: str = ""
    extracted_ingredients: list[str] = Field(default_factory=list)
    allergen_warnings: list[str] = Field(default_factory=list)
    nutrition_highlights: NutritionHighlights | None = None
    skin_concerns: SkinConcernsSummary | None = None
    ingredients: list[IngredientAssessment] = Field(default_factory=list)
    plain_language_explanation: str
    precautions: list[str] = Field(default_factory=list)
    profile_applied: UserProfile = Field(default_factory=UserProfile)
    pipeline_steps: list[PipelineStepStatus] = Field(default_factory=list)
    created_at: datetime


class TextAnalyzeRequest(BaseModel):
    product_name: str = Field(default="Manual Label Entry", max_length=200)
    category_hint: Literal["auto", "food", "skincare"] = "auto"
    raw_text: str = Field(..., min_length=2, description="Pasted ingredient list or label text.")
    profile: UserProfile = Field(default_factory=UserProfile)


class CompareRequest(BaseModel):
    report_id_a: str | None = None
    report_id_b: str | None = None
    report_a: ScanReport | None = None
    report_b: ScanReport | None = None
    profile: UserProfile = Field(default_factory=UserProfile)


class ComparisonResponse(BaseModel):
    product_a: ScanReport
    product_b: ScanReport
    recommended_for_profile: Literal["product_a", "product_b", "tie"]
    recommendation_reason: str
    shared_ingredients: list[str] = Field(default_factory=list)
    unique_to_a: list[str] = Field(default_factory=list)
    unique_to_b: list[str] = Field(default_factory=list)
    rating_breakdown_a: dict[str, int] = Field(default_factory=dict)
    rating_breakdown_b: dict[str, int] = Field(default_factory=dict)
    disclaimer: str = EDUCATIONAL_DISCLAIMER


class HealthResponse(BaseModel):
    status: str
    app_name: str
    version: str
    database_connected: bool
    ingredients_seeded: int
    ocr_backend: str
    ollama_reachable: bool
