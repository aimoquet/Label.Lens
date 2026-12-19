from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router as api_router
from app.config import settings
from app.db.database import SessionLocal, init_db
from app.db.seed import seed_database


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    with SessionLocal() as db:
        seed_database(db)
    yield


app = FastAPI(
    title="LabelLens AI API",
    description=(
        "Scan it. Understand it. Choose wisely. "
        "Evidence-backed food and skincare label analysis using open-source OCR, "
        "deterministic rule-engine risk assessment, and local open-weight LLM explanations."
    ),
    version=settings.app_version,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api")


@app.get("/", tags=["Root"])
def root() -> dict[str, str]:
    return {
        "name": settings.app_name,
        "tagline": "Scan it. Understand it. Choose wisely.",
        "docs": "/docs",
        "health": "/api/health",
    }
