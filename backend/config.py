import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Circular OS API"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    
    # Database connection:
    # Set DATABASE_URL or SUPABASE_DB_URL in .env to connect to PostgreSQL/Supabase
    # Example: postgresql://postgres.xxxx:pass@aws-0-ap-south-1.pooler.supabase.com:6543/postgres
    # Defaults to local SQLite if PostgreSQL is not specified
    DATABASE_URL: str = os.getenv("DATABASE_URL", os.getenv("SUPABASE_DB_URL", "sqlite:///./circularos.db"))
    
    # Upload storage directory
    UPLOAD_DIR: str = os.path.join(os.path.dirname(os.path.abspath(__file__)), "uploads")
    
    # CORS origins
    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://localhost:8000",
        "*"
    ]

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()

# Ensure upload directory exists
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
