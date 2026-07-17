"""
Pydantic schemas for the AI Investigation Summary feature.
Defines request and response models for POST /ai/investigation.
"""
from pydantic import BaseModel
from typing import List, Literal, Optional


class EventSummary(BaseModel):
    """
    Compact representation of a single event sent to Ollama.
    Only security-relevant fields are included to keep the prompt small.
    """
    timestamp: Optional[str] = None
    computer: Optional[str] = None
    provider: Optional[str] = None
    event_id: Optional[int] = None
    username: Optional[str] = None
    process_name: Optional[str] = None
    parent_process: Optional[str] = None
    command_line: Optional[str] = None


class InvestigationRequest(BaseModel):
    """
    Request body for POST /ai/investigation.
    Accepts the raw list of matched events from a previous search.
    """
    events: List[dict]


class InvestigationResponse(BaseModel):
    """
    Response returned to the frontend containing the AI-generated summary.
    """
    summary: str
    risk_level: Literal["Low", "Medium", "High"]
