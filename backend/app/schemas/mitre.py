"""
Pydantic schemas for the MITRE ATT&CK Mapping feature.
Defines request and response models for POST /ai/mitre.
"""
from pydantic import BaseModel
from typing import List, Literal


class MitreRequest(BaseModel):
    """
    Request body for POST /ai/mitre.
    Accepts the raw list of matched events from a prior search.
    """
    events: List[dict]


class MitreTechnique(BaseModel):
    """
    A single identified MITRE ATT&CK technique.
    """
    id: str
    name: str
    tactic: str
    confidence: Literal["High", "Medium", "Low"]


class MitreResponse(BaseModel):
    """
    Response returned to the frontend.
    techniques is an empty list when no mappings are found.
    """
    techniques: List[MitreTechnique]
