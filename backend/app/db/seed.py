import json
from pathlib import Path
import re

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models import Ingredient

SEED_FILE = Path(__file__).resolve().parent / "seed_ingredients.json"


def normalize_ingredient_key(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", value.lower()).strip()


def seed_database(db: Session) -> int:
    """Idempotently load curated ingredients from seed_ingredients.json into the database."""
    if not SEED_FILE.exists():
        return 0

    raw_items = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    existing = {
        item.name: item for item in db.scalars(select(Ingredient)).all()
    }

    inserted = 0
    for entry in raw_items:
        name = entry["name"]
        normalized = normalize_ingredient_key(name)
        if name in existing:
            record = existing[name]
            record.normalized_name = normalized
            record.synonyms = entry.get("synonyms", [])
            record.category = entry["category"]
            record.function = entry["function"]
            record.concern = entry["concern"]
            record.rating = entry["rating"]
            record.conditions_where_it_matters = entry.get("conditions_where_it_matters", [])
            record.evidence_source = entry["evidence_source"]
            record.confidence = entry["confidence"]
            record.needs_verification = bool(entry.get("needs_verification", True))
            record.skin_concern_tags = entry.get("skin_concern_tags", [])
            record.nutrition_tags = entry.get("nutrition_tags", [])
        else:
            db.add(
                Ingredient(
                    name=name,
                    normalized_name=normalized,
                    synonyms=entry.get("synonyms", []),
                    category=entry["category"],
                    function=entry["function"],
                    concern=entry["concern"],
                    rating=entry["rating"],
                    conditions_where_it_matters=entry.get("conditions_where_it_matters", []),
                    evidence_source=entry["evidence_source"],
                    confidence=entry["confidence"],
                    needs_verification=bool(entry.get("needs_verification", True)),
                    skin_concern_tags=entry.get("skin_concern_tags", []),
                    nutrition_tags=entry.get("nutrition_tags", []),
                )
            )
            inserted += 1

    db.commit()
    return inserted
