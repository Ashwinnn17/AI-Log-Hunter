"""
Pydantic schemas for AI-powered threat hunting queries.
Defines request/response models for POST /ai/search.
"""
from pydantic import BaseModel
from typing import Optional


class AISearchRequest(BaseModel):
    """
    The natural language query sent by the user.
    """
    query: str


class AIExtractedFilters(BaseModel):
    """
    Structured JSON returned by Ollama.
    """
    process_name: Optional[str] = None
    event_id: Optional[int] = None
    username: Optional[str] = None
    computer: Optional[str] = None
    provider: Optional[str] = None
    time_range: Optional[str] = None


class AISearchResponse(BaseModel):
    """
    Response returned to the client containing the extracted JSON filters.
    """
    process_name: Optional[str] = None
    event_id: Optional[int] = None
    username: Optional[str] = None
    computer: Optional[str] = None
    provider: Optional[str] = None
    time_range: Optional[str] = None
