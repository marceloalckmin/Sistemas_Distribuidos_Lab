from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql+psycopg://app:app@localhost:5432/app"
    CORS_ORIGINS: str = "http://localhost:5173, http://127.0.0.1:5173"


settings = Settings()

DATABASE_URL = settings.DATABASE_URL
CORS_ORIGINS = list[str] = settings.CORS_ORIGINS.split(", ")