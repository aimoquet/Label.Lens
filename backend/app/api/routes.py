import json

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy import func, select, text
from sqlalchemy.orm import Session

from app.config import settings
from app.data.demo_samples import DEMO_PAYLOADS
from app.db.database import get_db
from app.db.models import Ingredient, ScanRecord
from app.pipeline.explainer import is_ollama_reachable
from app.pipeline.image_prep import UnreadableLabelError
from app.pipeline.matcher import IngredientMatcher
from app.pipeline.orchestrator import (
    compare_products_pipeline,
    run_image_scan_pipeline,
    run_text_analysis_pipeline,
)
from app.schemas.ingredient import IngredientEvidence, RiskRating
from app.schemas.profile import UserProfile
from app.schemas.report import (
    CompareRequest,
    ComparisonResponse,
    HealthResponse,
    ScanReport,
    TextAnalyzeRequest,
)

router = APIRouter(tags=["LabelLens API"])


@router.get("/health", response_model=HealthResponse, summary="Health & subsystem readiness check")
def health_check(db: Session = Depends(get_db)) -> HealthResponse:
    db_ok = False
    ingredient_count = 0
    try:
        db.execute(text("SELECT 1"))
        db_ok = True
        ingredient_count = db.scalar(select(func.count()).select_from(Ingredient)) or 0
    except Exception:
        db_ok = False

    return HealthResponse(
        status="ok" if db_ok else "degraded",
        app_name=settings.app_name,
        version=settings.app_version,
        database_connected=db_ok,
        ingredients_seeded=ingredient_count,
        ocr_backend=settings.ocr_engine,
        ollama_reachable=is_ollama_reachable(),
    )


@router.get(
    "/ingredients/{name}",
    response_model=IngredientEvidence,
    summary="Look up structured evidence for a single ingredient",
)
def get_ingredient_evidence(name: str, db: Session = Depends(get_db)) -> IngredientEvidence:
    all_records = list(db.scalars(select(Ingredient)).all())
    matcher = IngredientMatcher(all_records)
    hit = matcher.match(name)

    if hit.ingredient is None:
        return IngredientEvidence(
            name=name.strip(),
            synonyms=[],
            category="unknown",
            function="Not established in curated database",
            concern="No verified entry found in the curated evidence dataset.",
            rating=RiskRating.INSUFFICIENT,
            conditions_where_it_matters=[],
            evidence_source="Not available in curated dataset",
            confidence="Low",
            needs_verification=True,
        )

    record = hit.ingredient
    return IngredientEvidence(
        name=record.name,
        synonyms=record.synonyms or [],
        category=record.category,
        function=record.function,
        concern=record.concern,
        rating=RiskRating(record.rating),
        conditions_where_it_matters=record.conditions_where_it_matters or [],
        evidence_source=record.evidence_source,
        confidence=record.confidence,
        needs_verification=record.needs_verification,
        skin_concern_tags=record.skin_concern_tags or [],
        nutrition_tags=record.nutrition_tags or [],
    )


@router.post(
    "/scan",
    response_model=ScanReport,
    summary="Upload a product label image and generate a personalized safety report",
)
async def scan_product_label(
    file: UploadFile = File(...),
    product_name: str = Form("Scanned Product"),
    category_hint: str = Form("auto"),
    profile_json: str = Form("{}"),
    db: Session = Depends(get_db),
) -> ScanReport:
    try:
        profile = UserProfile.model_validate(json.loads(profile_json or "{}"))
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Invalid profile_json: {exc}") from exc

    image_bytes = await file.read()
    try:
        return run_image_scan_pipeline(
            db=db,
            image_bytes=image_bytes,
            product_name=product_name,
            category_hint=category_hint,
            profile=profile,
        )
    except UnreadableLabelError as exc:
        raise HTTPException(
            status_code=422,
            detail={
                "code": "UNREADABLE_LABEL",
                "message": str(exc),
                "suggestion": "Please retake the photo in bright, even lighting or use the manual 'Paste ingredients' option.",
            },
        ) from exc


@router.post(
    "/analyze-text",
    response_model=ScanReport,
    summary="Analyze manually pasted ingredient or nutrition label text",
)
def analyze_pasted_text(
    payload: TextAnalyzeRequest,
    db: Session = Depends(get_db),
) -> ScanReport:
    return run_text_analysis_pipeline(
        db=db,
        product_name=payload.product_name,
        raw_text=payload.raw_text,
        category_hint=payload.category_hint,
        profile=payload.profile,
    )


@router.post(
    "/compare",
    response_model=ComparisonResponse,
    summary="Compare two scanned or pasted products for a user profile",
)
def compare_products(
    payload: CompareRequest,
    db: Session = Depends(get_db),
) -> ComparisonResponse:
    report_a = payload.report_a
    report_b = payload.report_b

    if report_a is None and payload.report_id_a:
        rec_a = db.get(ScanRecord, payload.report_id_a)
        if rec_a is not None:
            report_a = ScanReport.model_validate(rec_a.report_json)

    if report_b is None and payload.report_id_b:
        rec_b = db.get(ScanRecord, payload.report_id_b)
        if rec_b is not None:
            report_b = ScanReport.model_validate(rec_b.report_json)

    if report_a is None or report_b is None:
        raise HTTPException(
            status_code=400,
            detail="Please provide two valid reports (report_a/report_b or stored report_id_a/report_id_b).",
        )

    return compare_products_pipeline(
        db=db,
        report_a=report_a,
        report_b=report_b,
        profile=payload.profile,
    )


@router.get(
    "/demo",
    summary="Return 3 preloaded demo scenarios (chips packet, moisturizer, two-product comparison)",
)
def get_demo_scenarios(db: Session = Depends(get_db)) -> dict:
    chips_cfg = DEMO_PAYLOADS["chips"]
    moisturizer_cfg = DEMO_PAYLOADS["moisturizer"]
    comp_a_cfg = DEMO_PAYLOADS["compare_a"]
    comp_b_cfg = DEMO_PAYLOADS["compare_b"]

    chips_report = run_text_analysis_pipeline(
        db=db,
        product_name=chips_cfg["product_name"],
        raw_text=chips_cfg["raw_text"],
        category_hint=chips_cfg["category_hint"],
        profile=chips_cfg["profile"],
        ocr_engine_used="demo_preload",
        persist=False,
    )
    moisturizer_report = run_text_analysis_pipeline(
        db=db,
        product_name=moisturizer_cfg["product_name"],
        raw_text=moisturizer_cfg["raw_text"],
        category_hint=moisturizer_cfg["category_hint"],
        profile=moisturizer_cfg["profile"],
        ocr_engine_used="demo_preload",
        persist=False,
    )
    comp_a_report = run_text_analysis_pipeline(
        db=db,
        product_name=comp_a_cfg["product_name"],
        raw_text=comp_a_cfg["raw_text"],
        category_hint=comp_a_cfg["category_hint"],
        profile=comp_a_cfg["profile"],
        ocr_engine_used="demo_preload",
        persist=False,
    )
    comp_b_report = run_text_analysis_pipeline(
        db=db,
        product_name=comp_b_cfg["product_name"],
        raw_text=comp_b_cfg["raw_text"],
        category_hint=comp_b_cfg["category_hint"],
        profile=comp_b_cfg["profile"],
        ocr_engine_used="demo_preload",
        persist=False,
    )
    comparison = compare_products_pipeline(
        db=db,
        report_a=comp_a_report,
        report_b=comp_b_report,
        profile=comp_a_cfg["profile"],
    )

    return {
        "chips": chips_report.model_dump(mode="json"),
        "moisturizer": moisturizer_report.model_dump(mode="json"),
        "comparison": comparison.model_dump(mode="json"),
    }
