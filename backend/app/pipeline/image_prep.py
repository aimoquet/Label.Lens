from dataclasses import dataclass, field

import cv2
import numpy as np


class UnreadableLabelError(ValueError):
    """Raised when an uploaded image is blurry, corrupted, or too low-contrast to read."""


@dataclass
class PreprocessedImage:
    """Container for OpenCV-enhanced label image and preprocessing diagnostics."""

    enhanced_bgr: np.ndarray
    gray: np.ndarray
    blur_score: float
    deskew_angle: float
    operations_applied: list[str] = field(default_factory=list)


def _compute_blur_score(gray: np.ndarray) -> float:
    return float(cv2.Laplacian(gray, cv2.CV_64F).var())


def _auto_crop_margins(gray: np.ndarray) -> tuple[np.ndarray, bool]:
    """Trim uniform outer borders while keeping at least 60% of the image area."""
    h, w = gray.shape
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    _, thresh = cv2.threshold(blurred, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    coords = cv2.findNonZero(thresh)
    if coords is None:
        return gray, False

    x, y, bw, bh = cv2.boundingRect(coords)
    area_ratio = (bw * bh) / float(max(h * w, 1))
    if area_ratio < 0.25 or area_ratio > 0.98:
        return gray, False

    pad_x = max(8, int(bw * 0.03))
    pad_y = max(8, int(bh * 0.03))
    x0 = max(0, x - pad_x)
    y0 = max(0, y - pad_y)
    x1 = min(w, x + bw + pad_x)
    y1 = min(h, y + bh + pad_y)
    return gray[y0:y1, x0:x1], True


def _deskew_image(gray: np.ndarray) -> tuple[np.ndarray, float]:
    """Estimate text skew angle and rotate gently when skew is within [-20, 20] degrees."""
    inverted = cv2.bitwise_not(gray)
    _, thresh = cv2.threshold(inverted, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    coords = np.column_stack(np.where(thresh > 0))
    if len(coords) < 100:
        return gray, 0.0

    angle = cv2.minAreaRect(coords)[-1]
    if angle < -45:
        angle = -(90 + angle)
    else:
        angle = -angle

    # Ignore tiny jitter or large false-positive rotations
    if abs(angle) < 1.0 or abs(angle) > 20.0:
        return gray, 0.0

    h, w = gray.shape
    center = (w // 2, h // 2)
    matrix = cv2.getRotationMatrix2D(center, angle, 1.0)
    rotated = cv2.warpAffine(
        gray,
        matrix,
        (w, h),
        flags=cv2.INTER_CUBIC,
        borderMode=cv2.BORDER_REPLICATE,
    )
    return rotated, round(float(angle), 2)


def preprocess_label_image(image_bytes: bytes, min_blur_score: float = 20.0) -> PreprocessedImage:
    """Decode, validate readability, crop, deskew, denoise, and enhance label contrast."""
    if not image_bytes:
        raise UnreadableLabelError("Uploaded file is empty. Please upload a clear photo of the label.")

    np_buffer = np.frombuffer(image_bytes, dtype=np.uint8)
    bgr = cv2.imdecode(np_buffer, cv2.IMREAD_COLOR)
    if bgr is None or bgr.size == 0:
        raise UnreadableLabelError(
            "Could not decode image file. Please upload a valid PNG, JPG, or WEBP photo."
        )

    h, w = bgr.shape[:2]
    if min(h, w) < 150:
        raise UnreadableLabelError(
            "Image resolution is too small to read label text reliably. Please retake a closer photo."
        )

    operations: list[str] = []
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)

    # Upscale smaller photos before sharpness/OCR checks for cleaner text edges
    if w < 900:
        scale = min(2.0, 900.0 / float(w))
        gray = cv2.resize(gray, None, fx=scale, fy=scale, interpolation=cv2.INTER_CUBIC)
        operations.append(f"upscale_{scale:.2f}x")

    blur_score = _compute_blur_score(gray)
    if blur_score < min_blur_score:
        raise UnreadableLabelError(
            f"The label image appears blurry (sharpness score {blur_score:.1f}). "
            "Please retake the photo in bright light, hold steady, and frame the ingredients list closely, "
            "or use the manual 'Paste ingredients' option."
        )

    cropped, did_crop = _auto_crop_margins(gray)
    if did_crop:
        gray = cropped
        operations.append("auto_crop")

    deskewed, angle = _deskew_image(gray)
    if angle != 0.0:
        gray = deskewed
        operations.append(f"deskew_{angle}deg")

    denoised = cv2.fastNlMeansDenoising(gray, None, h=8, templateWindowSize=7, searchWindowSize=21)
    operations.append("denoise")

    clahe = cv2.createCLAHE(clipLimit=2.2, tileGridSize=(8, 8))
    contrasted = clahe.apply(denoised)
    operations.append("clahe_contrast")

    enhanced_bgr = cv2.cvtColor(contrasted, cv2.COLOR_GRAY2BGR)
    return PreprocessedImage(
        enhanced_bgr=enhanced_bgr,
        gray=contrasted,
        blur_score=round(blur_score, 2),
        deskew_angle=angle,
        operations_applied=operations,
    )
