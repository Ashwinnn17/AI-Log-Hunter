"""
IOC Extraction API Endpoint.
POST /ai/iocs — Accepts search results and returns extracted Indicators of Compromise.
"""
import logging

from fastapi import APIRouter, HTTPException, status
from app.schemas.ioc import IOCRequest, IOCResponse
from app.services.ioc_service import extract_iocs

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post(
    "/ai/iocs",
    response_model=IOCResponse,
    status_code=status.HTTP_200_OK,
    summary="IOC Extraction",
    description=(
        "Accepts a list of matched search events and deterministically extracts "
        "Indicators of Compromise: executables, IPs, domains, URLs, hashes, "
        "registry keys, and file paths. Does not use the LLM."
    ),
    tags=["IOC Extraction"],
)
async def extract_ioc(request: IOCRequest):
    """
    POST /ai/iocs.
    Flow: Search Results → IOCService (regex + field inspection) → IOCResponse
    """
    logger.info(f"[IOC API] Received {len(request.events)} event(s) for IOC extraction.")

    if not request.events:
        logger.info("[IOC API] Empty event list — returning empty IOC response.")
        return IOCResponse(
            executables=[], ip_addresses=[], domains=[],
            urls=[], hashes=[], registry_keys=[], file_paths=[]
        )

    try:
        result: IOCResponse = extract_iocs(request.events)
    except Exception as e:
        logger.error(f"[IOC API] Unexpected error during extraction: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred during IOC extraction.",
        ) from None

    logger.info(
        f"[IOC API] Extraction complete — "
        f"exe={len(result.executables)}, ip={len(result.ip_addresses)}, "
        f"domain={len(result.domains)}, url={len(result.urls)}, "
        f"hash={len(result.hashes)}, reg={len(result.registry_keys)}, "
        f"path={len(result.file_paths)}"
    )
    return result
