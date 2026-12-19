from typing import Literal

from pydantic import BaseModel, Field

SkinType = Literal["normal", "oily", "dry", "combination", "sensitive"]
UsageFrequency = Literal["rarely", "weekly", "daily", "multiple_daily"]
UsageQuantity = Literal["small", "moderate", "large"]


class UserProfile(BaseModel):
    """Optional personalization profile that modulates rule-engine risk assessment."""

    skin_type: SkinType = Field(default="normal", description="User skin profile for cosmetic/skincare checks.")
    allergies: list[str] = Field(
        default_factory=list,
        description="Known allergen keywords or ingredient sensitivities (e.g., fragrance, nuts, parabens).",
    )
    frequency: UsageFrequency = Field(
        default="daily",
        description="How often the product is consumed or applied.",
    )
    quantity: UsageQuantity = Field(
        default="moderate",
        description="Typical serving size or application amount.",
    )
