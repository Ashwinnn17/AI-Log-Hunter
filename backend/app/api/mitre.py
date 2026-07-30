"""
MITRE ATT&CK API Endpoint.
POST /ai/mitre — Accepts search results and returns deterministic ATT&CK technique mappings.
"""
import logging

from fastapi import APIRouter, HTTPException, status
from app.schemas.mitre import MitreRequest, MitreResponse
from app.services.mitre_service import map_events_to_mitre

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post(
    "/ai/mitre",
    response_model=MitreResponse,
    status_code=status.HTTP_200_OK,
    summary="MITRE ATT&CK Mapping",
    description=(
        "Accepts a list of matched search events and returns deterministic "
        "MITRE ATT&CK technique mappings based on process names, event IDs, "
        "and command-line patterns. Does not use the LLM."
    ),
    tags=["MITRE ATT&CK"],
)
async def mitre_mapping(request: MitreRequest):
    """
    POST /ai/mitre.
    Flow: Search Results → MitreService (deterministic lookup) → Techniques list
    """
    logger.info(f"[MITRE API] Received {len(request.events)} event(s) for MITRE mapping.")

    if not request.events:
        logger.info("[MITRE API] Empty event list — returning empty techniques list.")
        return MitreResponse(techniques=[])

    try:
        result: MitreResponse = map_events_to_mitre(request.events)
    except Exception as e:
        logger.error(f"[MITRE API] Unexpected error during mapping: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred during MITRE ATT&CK mapping.",
        ) from None

    logger.info(f"[MITRE API] Returning {len(result.techniques)} technique(s).")
    return result
