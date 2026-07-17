"""
Configuration settings for the FastAPI backend.
"""
from typing import List


class Settings:
    """
    Application settings and configurations.
    """
    PROJECT_NAME: str = "AI Threat Hunting Platform"
    VERSION: str = "1.0.0"
    
    # CORS settings
    # Allowing localhost:5173 (default Vite port) as requested
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]

    # AI Configuration
    OLLAMA_URL: str = "http://localhost:11434"
    MODEL_NAME: str = "llama3.1:8b"
    AI_TIMEOUT: float = 60.0


# Instantiate settings to be used across the app
settings = Settings()
