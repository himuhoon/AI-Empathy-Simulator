import os
from pathlib import Path
from dotenv import load_dotenv

try:
    from pydantic_settings import BaseSettings
except ImportError:
    # Fallback for older pydantic versions
    from pydantic import BaseSettings

# Load .env file if it exists
env_path = Path(__file__).parent / ".env"
load_dotenv(env_path)


class Settings(BaseSettings):
    """Runtime configuration for the empathy simulator backend."""

    app_name: str = "AI Empathy Simulator"
    host: str = "127.0.0.1"
    port: int = 8000

    # Feature flags
    enable_voice: bool = False  # voice emotion stubbed in v1
    enable_face: bool = False   # face emotion stubbed in v1

    # Groq API integration (required - no fallbacks)
    use_groq: bool = True
    groq_api_key: str | None = None  # Set via EMPATHY_GROQ_API_KEY env var or .env file

    class Config:
        env_prefix = "EMPATHY_"


settings = Settings()


