import os
from dotenv import load_dotenv

load_dotenv("../.env")

class Settings:
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./studybot.db")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "change-me-in-production")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

settings = Settings()
