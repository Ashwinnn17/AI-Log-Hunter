"""
Pydantic schemas for the analytics endpoint.
"""
from pydantic import BaseModel
from typing import List


class NameCountItem(BaseModel):
    """A generic name/count pair used across multiple chart datasets."""
    name: str
    count: int


class TimeSeriesItem(BaseModel):
    """A single data point in the events-over-time chart."""
    time: str
    events: int
    alerts: int


class SeverityItem(BaseModel):
    """A single slice in the severity distribution donut chart."""
    name: str
    value: int
    fill: str


class AnalyticsResponse(BaseModel):
    """
    Full analytics response returned by GET /analytics.
    Mirrors the shape of analyticsData in the frontend mockData.js.
    """
    eventIdDistribution: List[NameCountItem]
    topProcesses: List[NameCountItem]
    topUsers: List[NameCountItem]
    mitreTechniques: List[NameCountItem]
    eventsOverTime: List[TimeSeriesItem]
    severityDistribution: List[SeverityItem]
    total_events: int
