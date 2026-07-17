"""
Pydantic schemas for the upload feature.
Defines the response model returned after a successful file upload.
"""
from pydantic import BaseModel
from typing import List, Optional


class SampleEvent(BaseModel):
    """
    A condensed view of a single normalized event.
    Only key fields are included for the upload summary preview.
    """
    timestamp: Optional[str] = None
    event_id: Optional[int] = None
    computer: Optional[str] = None
    username: Optional[str] = None
    process_name: Optional[str] = None


class UploadResponse(BaseModel):
    """
    Response returned after a successful file upload and parse.
    """
    status: str
    filename: str
    events_imported: int
    events_indexed: int
    index_name: str
    log_type: str
    sample_events: List[SampleEvent]


class UploadErrorResponse(BaseModel):
    """
    Response returned when a file upload fails validation.
    """
    status: str = "error"
    detail: str
