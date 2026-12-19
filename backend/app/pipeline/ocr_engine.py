from dataclasses import dataclass, field
import logging
import os
import re

import numpy as np
from PIL import Image

from app.config import settings
from app.pipeline.image_prep import PreprocessedImage, UnreadableLabelError

logger = logging.getLogger(__name__)

_paddle_ocr_instance = None
_paddle_load_attempted = False
_rapid_ocr_instance = None
_rapid_load_attempted = False


@dataclass
class OCRResult:
    text: str
    mean_confidence: float
    engine_used: str
    lines: list[str] = field(default_factory=list)


def _get_paddle_ocr():
    """Lazily initialize PaddleOCR once if available in the Python environment."""
    global _paddle_ocr_instance, _paddle_load_attempted
    if _paddle_load_attempted:
        return _paddle_ocr_instance

    _paddle_load_attempted = True
    try:
        from paddleocr import PaddleOCR  # type: ignore

        _paddle_ocr_instance = PaddleOCR(use_angle_cls=True, lang="en", show_log=False)
    except Exception as exc:
        logger.info("PaddleOCR unavailable (%s); trying RapidOCR/Tesseract.", exc)
        _paddle_ocr_instance = None
    return _paddle_ocr_instance


def _get_rapid_ocr():
    """Lazily initialize RapidOCR (PaddleOCR ONNX models, pure-Python wheel)."""
    global _rapid_ocr_instance, _rapid_load_attempted
    if _rapid_load_attempted:
        return _rapid_ocr_instance

    _rapid_load_attempted = True
    try:
        from rapidocr_onnxruntime import RapidOCR  # type: ignore

        _rapid_ocr_instance = RapidOCR()
    except Exception as exc:
        logger.info("RapidOCR unavailable (%s); trying Tesseract.", exc)
        _rapid_ocr_instance = None
    return _rapid_ocr_instance


def _run_paddle(image_bgr: np.ndarray) -> OCRResult | None:
    ocr = _get_paddle_ocr()
    if ocr is None:
        return None

    result = ocr.ocr(image_bgr, cls=True)
    lines: list[str] = []
    confidences: list[float] = []

    if result and isinstance(result, list):
        for page in result:
            if not page:
                continue
            for item in page:
                if len(item) >= 2 and isinstance(item[1], (list, tuple)) and len(item[1]) >= 2:
                    text_part = str(item[1][0]).strip()
                    conf_part = float(item[1][1])
                    if text_part:
                        lines.append(text_part)
                        confidences.append(conf_part)

    joined = "\n".join(lines).strip()
    if not joined:
        return None

    mean_conf = sum(confidences) / len(confidences) if confidences else 0.0
    return OCRResult(
        text=joined,
        mean_confidence=round(mean_conf, 3),
        engine_used="paddleocr",
        lines=lines,
    )


def _run_rapid(image_bgr: np.ndarray) -> OCRResult | None:
    ocr = _get_rapid_ocr()
    if ocr is None:
        return None

    try:
        result, _ = ocr(image_bgr)
    except Exception as exc:
        logger.warning("RapidOCR execution failed: %s", exc)
        return None

    if not result:
        return None

    lines: list[str] = []
    confidences: list[float] = []
    for item in result:
        if len(item) >= 3:
            text_part = str(item[1]).strip()
            try:
                conf_part = float(item[2])
            except (TypeError, ValueError):
                conf_part = 0.8
            if text_part:
                lines.append(text_part)
                confidences.append(conf_part)

    joined = "\n".join(lines).strip()
    if not joined:
        return None

    mean_conf = sum(confidences) / len(confidences) if confidences else 0.0
    return OCRResult(
        text=joined,
        mean_confidence=round(mean_conf, 3),
        engine_used="rapidocr_paddle",
        lines=lines,
    )


def _run_tesseract(gray: np.ndarray) -> OCRResult | None:
    try:
        import pytesseract
    except ImportError as exc:
        logger.warning("pytesseract package missing: %s", exc)
        return None

    for candidate in (
        r"C:\Program Files\Tesseract-OCR\tesseract.exe",
        os.path.expandvars(r"%LOCALAPPDATA%\Programs\Tesseract-OCR\tesseract.exe"),
    ):
        if os.path.exists(candidate):
            pytesseract.pytesseract.tesseract_cmd = candidate
            break

    pil_img = Image.fromarray(gray)
    try:
        raw_text = pytesseract.image_to_string(pil_img, config="--oem 3 --psm 6")
        data = pytesseract.image_to_data(
            pil_img, output_type=pytesseract.Output.DICT, config="--oem 3 --psm 6"
        )
    except Exception as exc:
        logger.warning("Tesseract execution failed: %s", exc)
        return None

    confs = []
    for c in data.get("conf", []):
        try:
            val = float(c)
            if val >= 0:
                confs.append(val / 100.0)
        except (TypeError, ValueError):
            continue

    lines = [line.strip() for line in raw_text.splitlines() if line.strip()]
    joined = "\n".join(lines).strip()
    if not joined:
        return None

    mean_conf = sum(confs) / len(confs) if confs else 0.0
    return OCRResult(
        text=joined,
        mean_confidence=round(mean_conf, 3),
        engine_used="tesseract",
        lines=lines,
    )


def extract_text_from_image(preprocessed: PreprocessedImage) -> OCRResult:
    """Run PaddleOCR / RapidOCR first (when configured/installed), falling back to Tesseract."""
    preference = settings.ocr_engine.lower().strip()
    result: OCRResult | None = None

    if preference in ("auto", "paddle"):
        result = _run_paddle(preprocessed.enhanced_bgr)
        if result is None:
            result = _run_rapid(preprocessed.enhanced_bgr)

    if result is None and preference in ("auto", "paddle", "tesseract"):
        result = _run_tesseract(preprocessed.gray)

    if result is None:
        raise UnreadableLabelError(
            "Unable to extract readable text from this image. "
            "Please try a closer, well-lit photo of the ingredients list, or paste the ingredients manually."
        )

    alnum_count = len(re.findall(r"[A-Za-z0-9]", result.text))
    if alnum_count < 8:
        raise UnreadableLabelError(
            "The extracted text was too faint or sparse. Please retake the photo closer to the ingredients panel, "
            "or paste the ingredients manually."
        )

    return result
