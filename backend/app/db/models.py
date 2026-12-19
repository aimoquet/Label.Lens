from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class Ingredient(Base):
    """Curated evidence entry for a food or cosmetic ingredient."""

    __tablename__ = "ingredients"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(200), unique=True, index=True, nullable=False)
    normalized_name: Mapped[str] = mapped_column(String(200), index=True, nullable=False)
    synonyms: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    category: Mapped[str] = mapped_column(String(50), index=True, nullable=False)  # food | skincare | both
    function: Mapped[str] = mapped_column(String(255), nullable=False)
    concern: Mapped[str] = mapped_column(Text, nullable=False)
    rating: Mapped[str] = mapped_column(String(50), nullable=False)
    conditions_where_it_matters: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    evidence_source: Mapped[str] = mapped_column(String(255), nullable=False)
    confidence: Mapped[str] = mapped_column(String(50), nullable=False)  # High | Moderate | Low
    needs_verification: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    skin_concern_tags: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    nutrition_tags: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)


class ScanRecord(Base):
    """Persisted scan report for server-side lookup and product comparison."""

    __tablename__ = "scan_records"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    product_name: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(50), nullable=False)
    raw_text: Mapped[str] = mapped_column(Text, default="", nullable=False)
    report_json: Mapped[dict] = mapped_column(JSON, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
