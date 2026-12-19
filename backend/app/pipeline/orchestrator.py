from datetime import datetime, timezone
import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models import Ingredient, ScanRecord
from app.pipeline.explainer import generate_explanation
from app.pipeline.image_prep import preprocess_label_image
from app.pipeline.matcher import IngredientMatcher
from app.pipeline.ocr_engine import extract_text_from_image
from app.pipeline.parser import parse_label_text
from app.pipeline.rule_engine import evaluate_ingredients
from app.schemas.ingredient import RiskRating
from app.schemas.profile import UserProfile
from app.schemas.report import ComparisonResponse, PipelineStepStatus, ScanReport


def _persist_scan(db: Session, report: ScanReport) -> None:
    record = ScanRecord(
        id=report.report_id,
        product_name=report.product_name,
        category=report.category,
        raw_text=report.raw_text,
        report_json=report.model_dump(mode="json"),
    )
    db.add(record)
    db.commit()


def run_text_analysis_pipeline(
    db: Session,
    product_name: str,
    raw_text: str,
    category_hint: str,
    profile: UserProfile,
    ocr_engine_used: str = "manual_text",
    initial_steps: list[PipelineStepStatus] | None = None,
    persist: bool = True,
) -> ScanReport:
    """Execute label parsing, matching, deterministic rule evaluation, and explanation."""
    steps = list(initial_steps or [])
    if not initial_steps:
        steps.append(
            PipelineStepStatus(
                step="manual_text_input",
                status="completed",
                detail="Accepted pasted ingredient/label text.",
            )
        )

    parsed = parse_label_text(raw_text, category_hint=category_hint)
    steps.append(
        PipelineStepStatus(
            step="label_parser",
            status="completed",
            detail=f"Detected category '{parsed.category}' and extracted {len(parsed.ingredients)} ingredients.",
        )
    )

    db_ingredients = list(db.scalars(select(Ingredient)).all())
    matcher = IngredientMatcher(db_ingredients)
    matches = [matcher.match(ing) for ing in parsed.ingredients]
    matched_count = sum(1 for m in matches if m.ingredient is not None)
    steps.append(
        PipelineStepStatus(
            step="ingredient_matching",
            status="completed",
            detail=f"Matched {matched_count}/{len(parsed.ingredients)} ingredients against curated evidence DB.",
        )
    )

    rule_output = evaluate_ingredients(
        raw_ingredients=parsed.ingredients,
        matches=matches,
        profile=profile,
        product_category=parsed.category,
        nutrition=parsed.nutrition,
    )
    steps.append(
        PipelineStepStatus(
            step="rule_engine",
            status="completed",
            detail=f"Deterministic assessment assigned overall rating '{rule_output.overall_rating.value}'.",
        )
    )

    explanation, precautions, expl_engine = generate_explanation(
        product_name=product_name,
        category=parsed.category,
        rule_output=rule_output,
        profile=profile,
        nutrition=parsed.nutrition,
        allergen_warnings=parsed.allergen_warnings,
    )
    steps.append(
        PipelineStepStatus(
            step="explanation_generation",
            status="completed" if expl_engine.startswith("ollama") else "fallback",
            detail=f"Generated plain-language summary via {expl_engine}.",
        )
    )

    report = ScanReport(
        report_id=f"scan_{uuid.uuid4().hex[:12]}",
        product_name=product_name,
        category=parsed.category,
        overall_rating=rule_output.overall_rating,
        overall_rating_description=rule_output.overall_rating_description,
        overall_color=rule_output.overall_color,
        ocr_engine_used=ocr_engine_used,
        explanation_engine_used=expl_engine,
        raw_text=raw_text,
        extracted_ingredients=parsed.ingredients,
        allergen_warnings=parsed.allergen_warnings,
        nutrition_highlights=parsed.nutrition,
        skin_concerns=rule_output.skin_concerns,
        ingredients=rule_output.assessments,
        plain_language_explanation=explanation,
        precautions=precautions,
        profile_applied=profile,
        pipeline_steps=steps,
        created_at=datetime.now(timezone.utc),
    )

    if persist:
        _persist_scan(db, report)
    return report


def run_image_scan_pipeline(
    db: Session,
    image_bytes: bytes,
    product_name: str,
    category_hint: str,
    profile: UserProfile,
) -> ScanReport:
    """Execute full image-to-report pipeline: OpenCV -> OCR -> Parse -> Match -> Rules -> Explain."""
    steps: list[PipelineStepStatus] = []

    preprocessed = preprocess_label_image(image_bytes)
    steps.append(
        PipelineStepStatus(
            step="opencv_preprocess",
            status="completed",
            detail=(
                f"Sharpness {preprocessed.blur_score}, deskew {preprocessed.deskew_angle} deg, "
                f"ops: {', '.join(preprocessed.operations_applied)}"
            ),
        )
    )

    ocr_result = extract_text_from_image(preprocessed)
    steps.append(
        PipelineStepStatus(
            step="ocr_extraction",
            status="completed" if ocr_result.engine_used == "paddleocr" else "fallback",
            detail=f"Extracted text via {ocr_result.engine_used} (confidence {ocr_result.mean_confidence:.2f}).",
        )
    )

    return run_text_analysis_pipeline(
        db=db,
        product_name=product_name,
        raw_text=ocr_result.text,
        category_hint=category_hint,
        profile=profile,
        ocr_engine_used=ocr_result.engine_used,
        initial_steps=steps,
        persist=True,
    )


def _rating_breakdown(report: ScanReport) -> dict[str, int]:
    counts = {
        RiskRating.LOW.value: 0,
        RiskRating.MODERATE.value: 0,
        RiskRating.HIGH.value: 0,
        RiskRating.INSUFFICIENT.value: 0,
    }
    for item in report.ingredients:
        counts[item.rating.value] = counts.get(item.rating.value, 0) + 1
    return counts


def _suitability_penalty(report: ScanReport) -> int:
    penalty = 0
    for item in report.ingredients:
        if item.rating == RiskRating.HIGH:
            penalty += 5
        elif item.rating == RiskRating.MODERATE:
            penalty += 2
        elif item.rating == RiskRating.INSUFFICIENT:
            penalty += 1
        penalty += len(item.profile_triggers) * 2
    if report.nutrition_highlights:
        penalty += len(report.nutrition_highlights.flags) * 2
    return penalty


def compare_products_pipeline(
    db: Session,
    report_a: ScanReport,
    report_b: ScanReport,
    profile: UserProfile,
) -> ComparisonResponse:
    """Re-evaluate two products under the given profile and produce a deterministic comparison."""
    text_a = report_a.raw_text or ("Ingredients: " + ", ".join(report_a.extracted_ingredients))
    text_b = report_b.raw_text or ("Ingredients: " + ", ".join(report_b.extracted_ingredients))

    eval_a = run_text_analysis_pipeline(
        db=db,
        product_name=report_a.product_name,
        raw_text=text_a,
        category_hint=report_a.category if report_a.category in ("food", "skincare") else "auto",
        profile=profile,
        ocr_engine_used=report_a.ocr_engine_used,
        persist=False,
    )
    eval_b = run_text_analysis_pipeline(
        db=db,
        product_name=report_b.product_name,
        raw_text=text_b,
        category_hint=report_b.category if report_b.category in ("food", "skincare") else "auto",
        profile=profile,
        ocr_engine_used=report_b.ocr_engine_used,
        persist=False,
    )

    names_a = {a.matched_name or a.raw_name for a in eval_a.ingredients}
    names_b = {b.matched_name or b.raw_name for b in eval_b.ingredients}

    shared = sorted(names_a & names_b)
    unique_a = sorted(names_a - names_b)
    unique_b = sorted(names_b - names_a)

    breakdown_a = _rating_breakdown(eval_a)
    breakdown_b = _rating_breakdown(eval_b)

    penalty_a = _suitability_penalty(eval_a)
    penalty_b = _suitability_penalty(eval_b)

    if penalty_a < penalty_b:
        recommended = "product_a"
        reason = (
            f"{eval_a.product_name} ({eval_a.overall_rating.value}) has fewer flagged concerns "
            f"and profile triggers for your settings (skin type: {profile.skin_type}, "
            f"usage: {profile.frequency.replace('_', ' ')}) than {eval_b.product_name} "
            f"({eval_b.overall_rating.value})."
        )
    elif penalty_b < penalty_a:
        recommended = "product_b"
        reason = (
            f"{eval_b.product_name} ({eval_b.overall_rating.value}) has fewer flagged concerns "
            f"and profile triggers for your settings (skin type: {profile.skin_type}, "
            f"usage: {profile.frequency.replace('_', ' ')}) than {eval_a.product_name} "
            f"({eval_a.overall_rating.value})."
        )
    else:
        recommended = "tie"
        reason = (
            f"Both {eval_a.product_name} and {eval_b.product_name} show comparable potential risk "
            "under your selected profile; review individual flagged ingredients below."
        )

    return ComparisonResponse(
        product_a=eval_a,
        product_b=eval_b,
        recommended_for_profile=recommended,
        recommendation_reason=reason,
        shared_ingredients=shared,
        unique_to_a=unique_a,
        unique_to_b=unique_b,
        rating_breakdown_a=breakdown_a,
        rating_breakdown_b=breakdown_b,
    )

