"""
Pydantic schemas for the threat hunting search feature.
Defines the request model and response models for searching Elasticsearch.
"""
from pydantic import BaseModel, Field
from typing import List, Optional


class TimeRange(BaseModel):
    """
    Time range filter for search queries.
    Uses ISO 8601 formatted datetime strings.
    """
    from_time: Optional[str] = Field(None, alias="from")
    to_time: Optional[str] = Field(None, alias="to")


class SearchRequest(BaseModel):
    """
    The search filters provided by the frontend.
    All fields are optional. If a field is missing or None, it will not be filtered on.
    """
    process_name: Optional[str] = None
    event_id: Optional[int] = None
    username: Optional[str] = None
    computer: Optional[str] = None
    provider: Optional[str] = None
    time_range: Optional[TimeRange] = None


class EventModel(BaseModel):
    """
    A single event returned in the search results.
    Matches the normalized fields used during ingestion.
    """
    timestamp: Optional[str] = None
    computer: Optional[str] = None
    provider: Optional[str] = None
    event_id: Optional[int] = None
    username: Optional[str] = None
    process_name: Optional[str] = None
    parent_process: Optional[str] = None
    command_line: Optional[str] = None
    image: Optional[str] = None
    process_id: Optional[str] = None
    parent_process_id: Optional[str] = None
    source_ip: Optional[str] = None
    destination_ip: Optional[str] = None
    hash_sha256: Optional[str] = None
    log_type: Optional[str] = None


class SearchResponse(BaseModel):
    """
    Response returned to the frontend containing search results and metadata.
    """
    total_results: int
    query_time_ms: int
    events: List[EventModel]
    message: Optional[str] = None
