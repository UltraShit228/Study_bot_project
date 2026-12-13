"""Application settings loaded from the project-root .env file."""
import os
from pathlib import Path
from dotenv import load_dotenv

# Resolve .env independently of the directory from which Python is launched.
PROJECT_ROOT = Path(__file__).resolve().parents[2]
load_dotenv(PROJECT_ROOT / ".env")

class Settings:
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./studybot.db")
    # This fallback is for local coursework only. Set a unique SECRET_KEY in .env.
    SECRET_KEY: str = os.getenv("SECRET_KEY", "dev-only-change-this-secret-key")
    ALGORITHM: str = os.getenv("JWT_ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))
    CORS_ORIGINS: list[str] = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://127.0.0.1:5500,http://localhost:5500"
        ).split(",")
        if origin.strip()
    ]

settings = Settings()
