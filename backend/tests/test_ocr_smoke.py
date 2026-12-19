from io import BytesIO

from PIL import Image, ImageDraw, ImageFont

from app.pipeline.image_prep import preprocess_label_image
from app.pipeline.ocr_engine import extract_text_from_image
from app.pipeline.parser import parse_label_text


def test_real_image_ocr_pipeline_reads_synthetic_label():
    img = Image.new("RGB", (900, 320), color=(255, 255, 255))
    draw = ImageDraw.Draw(img)
    font = ImageFont.load_default(size=26)
    draw.text(
        (30, 40),
        "Ingredients: Aqua, Glycerin, Fragrance (Parfum),\nIsopropyl Myristate, Retinol",
        fill=(15, 15, 15),
        font=font,
    )

    buf = BytesIO()
    img.save(buf, format="PNG")

    preprocessed = preprocess_label_image(buf.getvalue())
    ocr_result = extract_text_from_image(preprocessed)
    parsed = parse_label_text(ocr_result.text)

    assert ocr_result.engine_used in ("paddleocr", "rapidocr_paddle", "tesseract")
    assert parsed.category == "skincare"
    assert len(parsed.ingredients) >= 3
