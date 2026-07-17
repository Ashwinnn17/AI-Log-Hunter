"""
Investigation API Endpoint.
POST /ai/investigation — Accepts search results and returns an AI-generated summary.
"""
import logging

from fastapi import APIRouter, HTTPException, status
from app.schemas.investigation import InvestigationRequest, InvestigationResponse
from app.services.ai.investigation_service import generate_investigation_summary

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post(
    "/ai/investigation",
    response_model=InvestigationResponse,
    status_code=status.HTTP_200_OK,
    summary="AI Investigation Summary",
    description=(
        "Accepts a list of matched search events and returns an AI-generated "
        "investigation summary with a risk level (Low / Medium / High)."
    ),
    tags=["AI Investigation"],
)
async def investigation_summary(request: InvestigationRequest):
    """
    POST /ai/investigation.
    Flow: Search Results → InvestigationService → Ollama → Summary + Risk Level
    """
    logger.info(f"[Investigation API] Received {len(request.events)} event(s) for analysis.")

    if len(request.events) == 0:
        logger.info("[Investigation API] Empty event list — returning default low-risk response.")
        return InvestigationResponse(
            summary="No events were provided. Run a search first to generate an investigation summary.",
            risk_level="Low",
        )

    try:
        result = await generate_investigation_summary(request.events)
    except ValueError as e:
        logger.error(f"[Investigation API] Service error: {e}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(e),
        ) from None
    except Exception as e:
        logger.error(f"[Investigation API] Unexpected error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred during investigation analysis.",
        ) from None

    logger.info(
        f"[Investigation API] Returning summary. Risk Level: {result.risk_level}."
    )
    return result
