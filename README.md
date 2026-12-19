# LabelLens

> **Know what goes on your body.**

An open-source multimodal AI web app for decoding packaged food and skincare/cosmetic labels. Built for **ACM-W India — "Unleash the Weights: Open Source AI" (Beyond Text: Multimodal AI)**.

---

## Core Principles (Hard Rules)

1. **Deterministic Risk, LLM Explanation Only:** The LLM **never** decides whether an ingredient is safe or dangerous. All risk ratings come from a curated evidence database plus a transparent rule engine. The open-weight LLM only translates those findings into plain language (with an automatic template fallback if Ollama is offline).
2. **No Measured Bodily Damage Claims:** Reports frame findings strictly as *"Potential risk based on ingredient evidence, quantity and frequency"*, accompanied by: *"Educational risk assessment, not a medical diagnosis or a measured damage score."*
3. **Full Evidence Transparency:** Every flagged ingredient shows why it was flagged (`"Why was this flagged?"`) and its source name (`Open Food Facts`, `PubChem`, `FSSAI`, `CosIng`, `EU SCCS`, `WHO`, `EFSA`, or `IARC`). Unmatched ingredients are rated **`Insufficient data`**. Curated seed entries carry `"needs_verification": true` and display an **`evidence under review`** tag.
4. **100% Open-Source / Open-Weight:** Runs locally with zero paid APIs.

---

## Risk Ratings

- **Low concern** (Green): no significant concern identified under assessed conditions
- **Moderate concern** (Amber): possible concern depending on quantity, frequency or individual sensitivity
- **High concern** (Red): significant documented concern requiring attention
- **Insufficient data** (Gray): not enough information to assess reliably

---

## Pipeline

```text
Image Upload
  -> OpenCV Preprocessing (blur check, auto-crop, deskew, denoise, CLAHE contrast)
  -> OCR (PaddleOCR primary -> Tesseract fallback)
  -> Label Parser (food vs. skincare detection, ingredients, nutrition table, allergen/warning notices)
  -> Ingredient Matcher (exact, synonym/INS/E-number, Sentence Transformers, fuzzy fallback)
  -> Deterministic Rule Engine (evidence DB + skin type, allergies, frequency, quantity)
  -> Open-Weight LLM Explanation (Ollama Qwen/Llama -> deterministic template fallback)
  -> Personalized Safety Report
```

---

## Tech Stack

- **Frontend:** React (Vite) + Tailwind CSS + React Router + Lucide Icons (editorial ivory / forest / terracotta design system with Playfair Display + Inter)
- **Backend:** Python + FastAPI + SQLAlchemy (SQLite for local dev, PostgreSQL for production)
- **Image & OCR:** OpenCV (`opencv-python-headless`), PaddleOCR / Tesseract (`pytesseract`)
- **Semantic Matching:** Sentence Transformers (`all-MiniLM-L6-v2`)
- **Local LLM:** Ollama (`qwen2.5:3b` or `llama3.2:3b`)

---

## Local Setup

### 1. Prerequisites
- Python 3.10–3.12
- Node.js 20+ and npm
- [Tesseract OCR](https://github.com/tesseract-ocr/tesseract) installed on your system (required if PaddleOCR is not installed)
- Optional: [Ollama](https://ollama.com/) for local open-weight LLM explanations

### 2. Pull the Ollama Open-Weight Model (Optional)
```powershell
ollama pull qwen2.5:3b
# Or alternatively:
# ollama pull llama3.2:3b
ollama serve
```
*(If Ollama is not running, LabelLens AI automatically uses template-based explanations so every feature continues to work.)*

### 3. Configure Environment
```powershell
copy .env.example backend\.env
```
By default, `backend\.env` uses SQLite (`sqlite:///./labellens.db`). To use PostgreSQL, set `DATABASE_URL` to your Postgres connection string.

### 4. Start the Backend (FastAPI)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
- Interactive OpenAPI docs: `http://localhost:8000/docs`
- On startup, FastAPI automatically creates tables and seeds 78 curated food & skincare ingredients from `app/db/seed_ingredients.json`.
- Optional primary OCR: if running Python 3.10–3.12 and you want PaddleOCR instead of Tesseract, install `paddlepaddle` and `paddleocr` (see commented lines in `backend/requirements.txt`).

### 5. Start the Frontend (React + Vite)
```powershell
cd frontend
npm install
npm run dev
```
- Open `http://localhost:5173`.

---

## Docker Compose Setup

Run PostgreSQL + FastAPI (with Tesseract OCR) + Nginx-served React frontend:
```powershell
docker compose up --build
```
- Frontend: `http://localhost:3000`
- Backend OpenAPI Docs: `http://localhost:8000/docs`

To also run Ollama inside Docker:
```powershell
docker compose --profile ollama up --build
docker compose exec ollama ollama pull qwen2.5:3b
```
*(When running containerized Ollama, set `OLLAMA_BASE_URL=http://ollama:11434`.)*

---

## Running Tests

```powershell
cd backend
pytest -v
```
Tests cover:
- Deterministic rule engine (`backend/tests/test_rule_engine.py`): unmatched `Insufficient data`, allergy escalation, skin-type triggers (`oily`, `sensitive`), frequency/quantity modifiers, trans fat nutrition override, and seed dataset verification flags.
- Label parser (`backend/tests/test_parser.py`): food vs. skincare detection, parenthetical ingredient splitting, nutrition extraction, and allergen notices.

---

## API Endpoints

- `GET /api/health` — DB, seeded ingredient count, OCR backend, and Ollama status
- `GET /api/ingredients/{name}` — Evidence lookup (supports synonyms like `SLS`, `E621`, `Parfum`)
- `POST /api/scan` — Multipart image upload + optional `profile_json` → personalized `ScanReport` (returns `422 UNREADABLE_LABEL` on blurry/unreadable photos)
- `POST /api/analyze-text` — Manual pasted ingredients/label text → personalized `ScanReport`
- `POST /api/compare` — Compare two product reports or IDs under a `UserProfile`
- `GET /api/demo` — Preloaded demo payloads (chips packet, moisturizer, two-product comparison)

---

## Known Limitations

1. **Curated Seed Scope & Verification:** The initial database covers 78 common food and skincare ingredients. Unlisted ingredients receive `"Insufficient data"`. Every seeded entry is flagged `"needs_verification": true` (`evidence under review` in the UI) pending domain expert sign-off.
2. **Missing Concentration Percentages:** Consumer labels rarely state exact ingredient percentages (except active drugs), so risk assessments reflect presence, order-independent evidence, and user frequency/quantity rather than exact dosage.
3. **OCR Sensitivity:** Curved bottles, glossy reflections, wrinkled pouches, or low light can degrade OCR accuracy. OpenCV rejects severely blurry images and suggests retaking or using the **Paste Ingredients** fallback.
4. **Serving Size vs. Per-100g Nutrition:** Nutrition flags check extracted label numbers directly without normalizing across differing serving sizes.
5. **Template Explanation Fallback:** When Ollama is unavailable, explanations use structured deterministic templates that prioritize clarity and accuracy over conversational variety.
