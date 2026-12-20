from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application configuration loaded from environment variables or .env."""

    app_name: str = "LabelLens AI"
    app_version: str = "0.1.0"
    database_url: str = "sqlite:///./labellens.db"
    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "qwen2.5:3b"
    ollama_timeout_seconds: float = 20.0
    ocr_engine: str = "auto"  # auto | paddle | tesseract
    sentence_transformer_model: str = "all-MiniLM-L6-v2"
    # Comma-separated allowed origins.
    # In production set CORS_ORIGINS to your Vercel domain(s), e.g.:
    #   https://labellens.vercel.app,https://labellens-git-master.vercel.app
    cors_origins: str = (
        "http://localhost:5173,http://127.0.0.1:5173,"
        "http://localhost:3000,https://labellens.vercel.app"
    )

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()
