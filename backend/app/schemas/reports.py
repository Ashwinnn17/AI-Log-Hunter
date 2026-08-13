"""
Pydantic schemas for the reports feature.
"""
from pydantic import BaseModel
from typing import List, Optional


class ReportMeta(BaseModel):
    """
    Metadata for a single generated report.
    Reports are auto-created when a search or AI-search is executed.
    """
    id: str
    title: str
    description: str
    createdAt: str
    type: str
    status: str
    event_count: int
    query_description: Optional[str] = None


class ReportsListResponse(BaseModel):
    """Response for GET /reports — list of all available reports."""
    reports: List[ReportMeta]
    total: int
