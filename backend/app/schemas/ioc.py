"""
Pydantic schemas for the IOC Extraction feature.
Defines request and response models for POST /ai/iocs.
"""
from pydantic import BaseModel
from typing import List


class IOCRequest(BaseModel):
    """
    Request body for POST /ai/iocs.
    Accepts the raw list of matched events from a prior search.
    """
    events: List[dict]


class IOCResponse(BaseModel):
    """
    Response returned to the frontend.
    Each field is a deduplicated list of extracted indicators.
    Empty lists are returned when no indicators of that type are found.
    """
    executables:    List[str]
    ip_addresses:   List[str]
    domains:        List[str]
    urls:           List[str]
    hashes:         List[str]
    registry_keys:  List[str]
    file_paths:     List[str]
